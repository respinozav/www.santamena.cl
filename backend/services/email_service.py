"""
Servicio de notificaciones SMTP hacia ventas@santamena.cl.
Lee credenciales exclusivamente desde variables de entorno.
"""

import logging
import os
import smtplib
from email.message import EmailMessage
from pathlib import Path
from typing import Iterable
from dotenv import load_dotenv

_ENV_PATH = Path(__file__).resolve().parent.parent / ".env"
load_dotenv(dotenv_path=_ENV_PATH)

logger = logging.getLogger("santamena.email")

VENTAS_EMAIL = os.getenv("VENTAS_EMAIL", "ventas@santamena.cl")


def _format_clp(value: int) -> str:
    return f"${value:,}".replace(",", ".")


def _get_smtp_config() -> tuple[str, str, int, str, str, str]:
    ventas_email = os.getenv("VENTAS_EMAIL", "ventas@santamena.cl").strip()
    smtp_host = os.getenv("SMTP_HOST", "").strip()
    smtp_port = int(os.getenv("SMTP_PORT", "587"))
    smtp_user = os.getenv("SMTP_USER", "").strip()
    smtp_password = os.getenv("SMTP_PASSWORD", "").strip()
    smtp_from = os.getenv("SMTP_FROM", smtp_user or "noreply@santamena.cl").strip()
    return ventas_email, smtp_host, smtp_port, smtp_user, smtp_password, smtp_from


def _dispatch_smtp(subject: str, body_text: str, reply_to: str | None = None) -> None:
    ventas_email, smtp_host, smtp_port, smtp_user, smtp_password, smtp_from = _get_smtp_config()

    if not smtp_host or not smtp_user or not smtp_password or smtp_password == "CAMBIAR_PASSWORD_SMTP":
        raise RuntimeError(
            "El servicio de correo SMTP no está configurado (faltan SMTP_HOST, SMTP_USER o SMTP_PASSWORD)."
        )

    msg = EmailMessage()
    msg["Subject"] = subject
    msg["From"] = smtp_from
    msg["To"] = ventas_email
    if reply_to:
        msg["Reply-To"] = reply_to
    msg.set_content(body_text)

    try:
        if smtp_port == 465:
            with smtplib.SMTP_SSL(smtp_host, smtp_port, timeout=15) as server:
                server.login(smtp_user, smtp_password)
                server.send_message(msg)
        else:
            with smtplib.SMTP(smtp_host, smtp_port, timeout=15) as server:
                server.ehlo()
                server.starttls()
                server.ehlo()
                server.login(smtp_user, smtp_password)
                server.send_message(msg)
        logger.info("Correo enviado correctamente a %s (%s)", ventas_email, subject)
    except Exception as exc:
        logger.error("Error enviando correo SMTP a %s: %s", ventas_email, exc)
        raise RuntimeError(f"No se pudo enviar el correo vía SMTP: {exc}") from exc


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
