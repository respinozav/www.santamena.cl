"""
Router de pedidos mayoristas y contacto comercial.
Persiste solicitudes en `bdsantamena` y despacha notificaciones SMTP a ventas@santamena.cl.
"""

import math
import threading
import time
from datetime import datetime, timezone
from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session, joinedload

from database import get_db
from models import ContactoDB, PedidoDB, PedidoItemDB, ProductoDB
from schemas import (
    ContactoCreate,
    ContactoOut,
    PedidoCreate,
    PedidoOut,
    PedidoResumenTributario,
)
from services.email_service import (
    VENTAS_EMAIL,
    enviar_notificacion_contacto,
    enviar_notificacion_pedido,
)

router = APIRouter(prefix="/api", tags=["Pedidos y Contacto"])

OFICINA_RETIRO = "Retiro en Oficina Central — Huérfanos 1044, Oficina 85, Santiago Centro"

RATE_LIMIT_MAX_EMAILS = 2
RATE_LIMIT_WINDOW_SECONDS = 3600
_rate_limit_lock = threading.Lock()
_contacto_rate_limit: dict[str, list[float]] = {}


def _get_client_ip(request: Request) -> str:
    forwarded_for = request.headers.get("x-forwarded-for", "")
    if forwarded_for:
        first_ip = forwarded_for.split(",")[0].strip()
        if first_ip:
            return first_ip
    real_ip = request.headers.get("x-real-ip", "").strip()
    if real_ip:
        return real_ip
    return request.client.host if request.client else "unknown"


def _check_rate_limit(client_ip: str) -> None:
    now_mono = time.monotonic()
    with _rate_limit_lock:
        recent = [
            ts
            for ts in _contacto_rate_limit.get(client_ip, [])
            if now_mono - ts < RATE_LIMIT_WINDOW_SECONDS
        ]
        if recent:
            _contacto_rate_limit[client_ip] = recent
        else:
            _contacto_rate_limit.pop(client_ip, None)

        if len(recent) >= RATE_LIMIT_MAX_EMAILS:
            remaining_sec = RATE_LIMIT_WINDOW_SECONDS - (now_mono - recent[0])
            remaining_min = max(1, math.ceil(remaining_sec / 60))
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail=(
                    f"Has alcanzado el límite de {RATE_LIMIT_MAX_EMAILS} consultas por hora "
                    f"desde tu conexión. Intenta nuevamente en {remaining_min} minuto(s)."
                ),
            )


def _record_rate_limit(client_ip: str) -> None:
    now_mono = time.monotonic()
    with _rate_limit_lock:
        recent = [
            ts
            for ts in _contacto_rate_limit.get(client_ip, [])
            if now_mono - ts < RATE_LIMIT_WINDOW_SECONDS
        ]
        recent.append(now_mono)
        _contacto_rate_limit[client_ip] = recent


@router.post("/pedidos", response_model=PedidoOut, status_code=status.HTTP_201_CREATED)
def crear_pedido_mayorista(
    payload: PedidoCreate,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
):
    if payload.modalidad_entrega == "despacho_comercio" and (
        not payload.direccion_despacho or len(payload.direccion_despacho.strip()) < 5
    ):
        raise HTTPException(
            status_code=400,
            detail="Debe indicar la dirección completa de despacho para el comercio.",
        )

    codigos = [it.codigo_interno for it in payload.items]
    productos_db = (
        db.query(ProductoDB)
        .options(joinedload(ProductoDB.categoria_rel))
        .filter(ProductoDB.codigo_interno.in_(codigos), ProductoDB.activo.is_(True))
        .all()
    )
    by_code = {p.codigo_interno: p for p in productos_db}

    subtotal_afecto_neto = 0
    subtotal_exento = 0
    total_bultos = 0
    incluye_tabacos = False
    items_preparados: list[dict] = []

    for req_item in payload.items:
        prod = by_code.get(req_item.codigo_interno)
        if not prod:
            raise HTTPException(
                status_code=400,
                detail=f"Producto no disponible en catálogo: {req_item.codigo_interno}",
            )

        es_tabaco = bool(prod.categoria_rel and prod.categoria_rel.requiere_mayoria_edad)
        es_exento = bool(prod.categoria_rel and prod.categoria_rel.es_exento_iva)
        if es_tabaco:
            incluye_tabacos = True

        precio_unit = int(round(float(prod.precio_mayorista)))
        subtotal_linea = precio_unit * req_item.cantidad
        total_bultos += req_item.cantidad

        if es_exento:
            subtotal_exento += subtotal_linea
        else:
            subtotal_afecto_neto += subtotal_linea

        items_preparados.append(
            {
                "producto_id": prod.id,
                "codigo_interno": prod.codigo_interno,
                "nombre": prod.nombre,
                "cantidad": req_item.cantidad,
                "precio_unitario": precio_unit,
                "es_exento_iva": es_exento,
                "subtotal_linea": subtotal_linea,
            }
        )

    if incluye_tabacos and not payload.confirma_mayoria_edad:
        raise HTTPException(
            status_code=403,
            detail="Debe confirmar mayoría de edad (+18 años) para solicitar productos de tabaco.",
        )

    iva_19 = round(subtotal_afecto_neto * 0.19)
    total_pedido = subtotal_afecto_neto + iva_19 + subtotal_exento

    now = datetime.now(timezone.utc)
    direccion_entrega = (
        OFICINA_RETIRO
        if payload.modalidad_entrega == "retiro_oficina"
        else f"{payload.direccion_despacho.strip()}{', ' + payload.comuna.strip() if payload.comuna else ''}"
    )

    pedido_db = PedidoDB(
        folio="TEMP",
        rut_empresa=payload.rut_empresa,
        razon_social=payload.razon_social.strip(),
        telefono=payload.telefono.strip(),
        correo=str(payload.correo),
        modalidad_entrega=payload.modalidad_entrega,
        direccion_entrega=direccion_entrega,
        observaciones=payload.observaciones.strip() if payload.observaciones else None,
        confirma_mayoria_edad=payload.confirma_mayoria_edad,
        subtotal_afecto_neto=subtotal_afecto_neto,
        iva_19=iva_19,
        subtotal_exento=subtotal_exento,
        total_pedido=total_pedido,
        estado="RECIBIDO",
        fecha_creacion=now,
    )
    db.add(pedido_db)
    db.flush()

    pedido_db.folio = f"STM-{now.year}-{pedido_db.id:04d}"

    for it in items_preparados:
        db.add(
            PedidoItemDB(
                pedido_id=pedido_db.id,
                producto_id=it["producto_id"],
                codigo_interno=it["codigo_interno"],
                nombre_producto=it["nombre"],
                cantidad=it["cantidad"],
                precio_unitario=it["precio_unitario"],
                es_exento_iva=it["es_exento_iva"],
                subtotal_linea=it["subtotal_linea"],
            )
        )

    db.commit()

    background_tasks.add_task(
        enviar_notificacion_pedido,
        folio=pedido_db.folio,
        rut_empresa=pedido_db.rut_empresa,
        razon_social=pedido_db.razon_social,
        telefono=pedido_db.telefono,
        correo=pedido_db.correo,
        direccion_entrega=pedido_db.direccion_entrega,
        observaciones=pedido_db.observaciones,
        items=items_preparados,
        subtotal_afecto_neto=subtotal_afecto_neto,
        iva_19=iva_19,
        subtotal_exento=subtotal_exento,
        total_pedido=total_pedido,
    )

    return PedidoOut(
        folio=pedido_db.folio,
        estado=pedido_db.estado,
        fecha_creacion=now.isoformat(),
        rut_empresa=pedido_db.rut_empresa,
        razon_social=pedido_db.razon_social,
        correo=pedido_db.correo,
        modalidad_entrega=pedido_db.modalidad_entrega,
        direccion_entrega=pedido_db.direccion_entrega,
        resumen=PedidoResumenTributario(
            subtotal_afecto_neto=subtotal_afecto_neto,
            iva_19=iva_19,
            subtotal_exento=subtotal_exento,
            total_pedido=total_pedido,
            total_bultos=total_bultos,
        ),
        notificacion_enviada_a=VENTAS_EMAIL,
        mensaje=f"Pedido {pedido_db.folio} registrado correctamente y derivado al equipo comercial de Santamena.",
    )


@router.post("/contacto", response_model=ContactoOut, status_code=status.HTTP_201_CREATED)
def enviar_contacto_comercial(payload: ContactoCreate, request: Request):
    client_ip = _get_client_ip(request)
    _check_rate_limit(client_ip)

    now = datetime.now(timezone.utc)
    contacto_folio = f"CON-{now.strftime('%Y%m%d%H%M%S')}"

    try:
        enviar_notificacion_contacto(
            contacto_id=contacto_folio,
            nombre_contacto=payload.nombre_contacto.strip(),
            razon_social=payload.razon_social.strip() if payload.razon_social else None,
            rut_empresa=payload.rut_empresa.strip() if payload.rut_empresa else None,
            correo=str(payload.correo),
            telefono=payload.telefono.strip(),
            mensaje=payload.mensaje.strip(),
        )
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=str(exc),
        ) from exc

    _record_rate_limit(client_ip)

    return ContactoOut(
        id=contacto_folio,
        estado="ENVIADO",
        notificacion_enviada_a=VENTAS_EMAIL,
        mensaje=f"Su consulta fue enviada correctamente a {VENTAS_EMAIL}. Un ejecutivo responderá a la brevedad.",
    )
