"""
Esquemas Pydantic v2 para validación de catálogo, pedidos mayoristas y contacto comercial.
Incluye validación de RUT chileno (Módulo 11).
"""

import re
from typing import Literal
from pydantic import BaseModel, EmailStr, Field, field_validator


def validar_rut_chileno(raw_rut: str) -> str:
    cleaned = re.sub(r"[^0-9kK]", "", raw_rut).upper()
    if len(cleaned) < 8 or len(cleaned) > 9:
        raise ValueError("RUT inválido: debe contener entre 8 y 9 caracteres.")

    cuerpo, dv = cleaned[:-1], cleaned[-1]
    if not cuerpo.isdigit():
        raise ValueError("RUT inválido: el cuerpo debe ser numérico.")

    suma = 0
    multiplicador = 2
    for digito in reversed(cuerpo):
        suma += int(digito) * multiplicador
        multiplicador = 2 if multiplicador == 7 else multiplicador + 1

    resto = 11 - (suma % 11)
    dv_esperado = "0" if resto == 11 else ("K" if resto == 10 else str(resto))
    if dv != dv_esperado:
        raise ValueError("Dígito verificador del RUT no coincide.")

    cuerpo_formateado = f"{int(cuerpo):,}".replace(",", ".")
    return f"{cuerpo_formateado}-{dv}"


class CategoriaOut(BaseModel):
    id: int
    slug: str
    nombre: str
    descripcion: str
    requiere_mayoria_edad: bool
    total_productos: int = 0

    model_config = {"from_attributes": True}


class CatalogoProductoOut(BaseModel):
    id: str
    nombre: str
    categoria: str
    imagen: str | None = None


class ProductoOut(BaseModel):
    id: int
    codigo_interno: str
    nombre: str
    marca: str
    categoria_id: int
    categoria: str
    categoria_nombre: str
    subcategoria: str
    formato: str
    unidades_por_bulto: int
    precio_mayorista: int
    es_exento_iva: bool
    tasa_iva: float
    stock_disponible: int
    destacado: bool
    visual_type: str
    accent_hex: str


class PedidoItemIn(BaseModel):
    producto_id: int = Field(..., ge=1)
    codigo_interno: str = Field(..., min_length=2, max_length=40)
    nombre: str = Field(..., min_length=2, max_length=200)
    cantidad: int = Field(..., ge=1, le=999)
    precio_unitario: int = Field(..., ge=0)
    es_exento_iva: bool = False


class PedidoCreate(BaseModel):
    rut_empresa: str = Field(..., min_length=8, max_length=20)
    razon_social: str = Field(..., min_length=2, max_length=200)
    telefono: str = Field(..., min_length=8, max_length=40)
    correo: EmailStr
    modalidad_entrega: Literal["retiro_oficina", "despacho_comercio"] = "retiro_oficina"
    direccion_despacho: str | None = Field(default=None, max_length=250)
    comuna: str | None = Field(default=None, max_length=100)
    observaciones: str | None = Field(default=None, max_length=600)
    confirma_mayoria_edad: bool = False
    items: list[PedidoItemIn] = Field(..., min_length=1)

    @field_validator("rut_empresa")
    @classmethod
    def check_rut(cls, value: str) -> str:
        return validar_rut_chileno(value)


class PedidoResumenTributario(BaseModel):
    subtotal_afecto_neto: int
    iva_19: int
    subtotal_exento: int
    total_pedido: int
    total_bultos: int


class PedidoOut(BaseModel):
    folio: str
    estado: str
    fecha_creacion: str
    rut_empresa: str
    razon_social: str
    correo: str
    modalidad_entrega: str
    direccion_entrega: str
    resumen: PedidoResumenTributario
    notificacion_enviada_a: str
    mensaje: str


class ContactoCreate(BaseModel):
    nombre_contacto: str = Field(..., min_length=2, max_length=160)
    razon_social: str | None = Field(default=None, max_length=200)
    rut_empresa: str | None = Field(default=None, max_length=20)
    correo: EmailStr
    telefono: str = Field(..., min_length=8, max_length=40)
    mensaje: str = Field(..., min_length=8, max_length=2000)


class ContactoOut(BaseModel):
    id: str
    estado: str
    notificacion_enviada_a: str
    mensaje: str
