"""
Modelos ORM SQLAlchemy mapeados al esquema PostgreSQL `bdsantamena`
Tablas núcleo: categorias, porcentajes, productos, pedidos, pedido_items, contactos
"""

from datetime import datetime, timezone
from decimal import Decimal
from sqlalchemy import (
    Boolean,
    DateTime,
    ForeignKey,
    Integer,
    Numeric,
    String,
    Text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from database import Base


class CategoriaDB(Base):
    __tablename__ = "categorias"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    slug: Mapped[str] = mapped_column(String(50), unique=True, nullable=False)
    nombre: Mapped[str] = mapped_column(String(120), nullable=False)
    descripcion: Mapped[str] = mapped_column(Text, default="")
    es_exento_iva: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    requiere_mayoria_edad: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)

    productos: Mapped[list["ProductoDB"]] = relationship("ProductoDB", back_populates="categoria_rel")


class PorcentajeDB(Base):
    __tablename__ = "porcentajes"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    nombre: Mapped[str] = mapped_column(String(100), nullable=False)
    margen_mayorista: Mapped[Decimal] = mapped_column(Numeric(5, 2), default=Decimal("0.00"))
    tasa_iva: Mapped[Decimal] = mapped_column(Numeric(5, 4), default=Decimal("0.1900"))
    activo: Mapped[bool] = mapped_column(Boolean, default=True)

    productos: Mapped[list["ProductoDB"]] = relationship("ProductoDB", back_populates="porcentaje_rel")


class ProductoDB(Base):
    __tablename__ = "productos"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    codigo_interno: Mapped[str] = mapped_column(String(40), unique=True, index=True, nullable=False)
    nombre: Mapped[str] = mapped_column(String(200), nullable=False, index=True)
    marca: Mapped[str] = mapped_column(String(100), nullable=False, default="")
    categoria_id: Mapped[int] = mapped_column(ForeignKey("categorias.id"), nullable=False)
    porcentaje_id: Mapped[int | None] = mapped_column(ForeignKey("porcentajes.id"), nullable=True)
    subcategoria: Mapped[str] = mapped_column(String(100), default="General")
    formato: Mapped[str] = mapped_column(String(120), default="Bulto mayorista")
    unidades_por_bulto: Mapped[int] = mapped_column(Integer, default=1)
    costo_base: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False, default=Decimal("0"))
    precio_mayorista: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False)
    stock_disponible: Mapped[int] = mapped_column(Integer, default=0)
    destacado: Mapped[bool] = mapped_column(Boolean, default=False)
    activo: Mapped[bool] = mapped_column(Boolean, default=True)
    visual_type: Mapped[str] = mapped_column(String(40), default="arroz")
    accent_hex: Mapped[str] = mapped_column(String(16), default="#1E3A8A")

    categoria_rel: Mapped["CategoriaDB"] = relationship("CategoriaDB", back_populates="productos")
    porcentaje_rel: Mapped["PorcentajeDB | None"] = relationship("PorcentajeDB", back_populates="productos")


class PedidoDB(Base):
    __tablename__ = "pedidos"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    folio: Mapped[str] = mapped_column(String(40), unique=True, index=True, nullable=False)
    rut_empresa: Mapped[str] = mapped_column(String(20), nullable=False, index=True)
    razon_social: Mapped[str] = mapped_column(String(200), nullable=False)
    telefono: Mapped[str] = mapped_column(String(40), nullable=False)
    correo: Mapped[str] = mapped_column(String(180), nullable=False)
    modalidad_entrega: Mapped[str] = mapped_column(String(40), nullable=False)
    direccion_entrega: Mapped[str] = mapped_column(String(300), nullable=False)
    observaciones: Mapped[str | None] = mapped_column(Text, nullable=True)
    confirma_mayoria_edad: Mapped[bool] = mapped_column(Boolean, default=False)
    subtotal_afecto_neto: Mapped[int] = mapped_column(Integer, default=0)
    iva_19: Mapped[int] = mapped_column(Integer, default=0)
    subtotal_exento: Mapped[int] = mapped_column(Integer, default=0)
    total_pedido: Mapped[int] = mapped_column(Integer, default=0)
    estado: Mapped[str] = mapped_column(String(40), default="RECIBIDO")
    fecha_creacion: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
    )

    items: Mapped[list["PedidoItemDB"]] = relationship(
        "PedidoItemDB",
        back_populates="pedido",
        cascade="all, delete-orphan",
    )


class PedidoItemDB(Base):
    __tablename__ = "pedido_items"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    pedido_id: Mapped[int] = mapped_column(ForeignKey("pedidos.id"), nullable=False)
    producto_id: Mapped[int] = mapped_column(Integer, nullable=False)
    codigo_interno: Mapped[str] = mapped_column(String(40), nullable=False)
    nombre_producto: Mapped[str] = mapped_column(String(200), nullable=False)
    cantidad: Mapped[int] = mapped_column(Integer, nullable=False)
    precio_unitario: Mapped[int] = mapped_column(Integer, nullable=False)
    es_exento_iva: Mapped[bool] = mapped_column(Boolean, default=False)
    subtotal_linea: Mapped[int] = mapped_column(Integer, nullable=False)

    pedido: Mapped["PedidoDB"] = relationship("PedidoDB", back_populates="items")


class ContactoDB(Base):
    __tablename__ = "contactos"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    nombre_contacto: Mapped[str] = mapped_column(String(160), nullable=False)
    razon_social: Mapped[str | None] = mapped_column(String(200), nullable=True)
    rut_empresa: Mapped[str | None] = mapped_column(String(20), nullable=True)
    correo: Mapped[str] = mapped_column(String(180), nullable=False)
    telefono: Mapped[str] = mapped_column(String(40), nullable=False)
    mensaje: Mapped[str] = mapped_column(Text, nullable=False)
    fecha_creacion: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
    )
