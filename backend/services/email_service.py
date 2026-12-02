"""
Servicio de notificaciones SMTP hacia ventas@santamena.cl.
Lee credenciales exclusivamente desde variables de entorno.
"""

import logging
import os
import smtplib
from email.message import EmailMessage
from typing import Iterable

logger = logging.getLogger("santamena.email")

VENTAS_EMAIL = os.getenv("VENTAS_EMAIL", "ventas@santamena.cl")
SMTP_HOST = os.getenv("SMTP_HOST", "")
SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
SMTP_USER = os.getenv("SMTP_USER", "")
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD", "")
SMTP_FROM = os.getenv("SMTP_FROM", "noreply@santamena.cl")


def _format_clp(value: int) -> str:
    return f"${value:,}".replace(",", ".")


def _dispatch_smtp(subject: str, body_text: str, reply_to: str | None = None) -> None:
    msg = EmailMessage()
    msg["Subject"] = subject
    msg["From"] = SMTP_FROM
    msg["To"] = VENTAS_EMAIL
    if reply_to:
        msg["Reply-To"] = reply_to
    msg.set_content(body_text)

    if not SMTP_HOST or not SMTP_USER or not SMTP_PASSWORD:
        logger.info(
            "SMTP no configurado en entorno actual. Notificación registrada en log:\nAsunto: %s\nDestinatario: %s\n%s",
            subject,
            VENTAS_EMAIL,
            body_text,
        )
        return

    try:
        with smtplib.SMTP(SMTP_HOST, SMTP_PORT, timeout=15) as server:
            server.starttls()
            server.login(SMTP_USER, SMTP_PASSWORD)
            server.send_message(msg)
        logger.info("Correo enviado correctamente a %s (%s)", VENTAS_EMAIL, subject)
    except Exception as exc:
        logger.error("Error enviando correo SMTP a %s: %s", VENTAS_EMAIL, exc)


def enviar_notificacion_pedido(
    folio: str,
    rut_empresa: str,
    razon_social: str,
    telefono: str,
    correo: str,
    direccion_entrega: str,
    observaciones: str | None,
    items: Iterable[dict],
    subtotal_afecto_neto: int,
    iva_19: int,
    subtotal_exento: int,
    total_pedido: int,
) -> None:
    lineas_detalle = [
        f"- [{it['codigo_interno']}] {it['nombre']} | Cant: {it['cantidad']} | "
        f"Unit: {_format_clp(it['precio_unitario'])} | "
        f"{'EXENTO' if it['es_exento_iva'] else 'AFECTO IVA'}"
        for it in items
    ]

    cuerpo = (
        f"NUEVO PEDIDO MAYORISTA — SANTAMENA ({folio})\n"
        f"==================================================\n"
        f"Razón Social : {razon_social}\n"
        f"RUT Empresa  : {rut_empresa}\n"
        f"Teléfono     : {telefono}\n"
        f"Correo       : {correo}\n"
        f"Entrega      : {direccion_entrega}\n"
        f"Observaciones: {observaciones or 'Sin observaciones'}\n\n"
        f"DETALLE DE PRODUCTOS:\n"
        + "\n".join(lineas_detalle)
        + "\n\nRESUMEN TRIBUTARIO:\n"
        f"Subtotal Afecto (Neto): {_format_clp(subtotal_afecto_neto)}\n"
        f"IVA (19%)             : {_format_clp(iva_19)}\n"
        f"Subtotal Exento       : {_format_clp(subtotal_exento)}\n"
        f"TOTAL ESTIMADO        : {_format_clp(total_pedido)}\n"
    )

    _dispatch_smtp(
        subject=f"[Santamena B2B] Nuevo Pedido {folio} — {razon_social}",
        body_text=cuerpo,
        reply_to=correo,
    )


def enviar_notificacion_contacto(
    contacto_id: str,
    nombre_contacto: str,
    razon_social: str | None,
    rut_empresa: str | None,
    correo: str,
    telefono: str,
    mensaje: str,
) -> None:
    cuerpo = (
        f"NUEVA CONSULTA COMERCIAL — SANTAMENA ({contacto_id})\n"
        f"==================================================\n"
        f"Nombre       : {nombre_contacto}\n"
        f"Razón Social : {razon_social or 'No informada'}\n"
        f"RUT Empresa  : {rut_empresa or 'No informado'}\n"
        f"Correo       : {correo}\n"
        f"Teléfono     : {telefono}\n\n"
        f"MENSAJE:\n{mensaje}\n"
    )
    _dispatch_smtp(
        subject=f"[Santamena Web] Consulta Comercial — {razon_social or nombre_contacto}",
        body_text=cuerpo,
        reply_to=correo,
    )
