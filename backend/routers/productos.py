"""
Router de catálogo mayorista (productos y categorías) conectado a PostgreSQL `bdsantamena`.
Aplica cálculo automático de precio con tabla `porcentajes` si corresponde.
"""

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func, or_, text
from sqlalchemy.orm import Session, joinedload

from database import get_db
from models import CategoriaDB, ProductoDB
from schemas import CatalogoProductoOut, CategoriaOut, ProductoOut

router = APIRouter(prefix="/api", tags=["Catálogo"])


@router.get("/catalogo-productos", response_model=list[CatalogoProductoOut])
def listar_catalogo_publico(db: Session = Depends(get_db)):
    """
    Devuelve el catálogo público de productos activos desde `bdsantamena.productos`
    y `bdsantamena.categorias` (sin JOIN a `codigo_externo`).
    """
    query = text("""
        SELECT
            p.id,
            p.nombre,
            c.nombre AS categoria,
            p.imagen_url AS imagen
        FROM bdsantamena.productos p
        INNER JOIN bdsantamena.categorias c ON c.id = p.categoria_id
        WHERE p.eliminado_at IS NULL
          AND p.activo = true
          AND c.eliminado_at IS NULL
          AND c.activo = true
        ORDER BY c.nombre ASC, p.nombre ASC
    """)
    rows = db.execute(query).mappings().all()
    return [
        CatalogoProductoOut(
            id=str(row["id"]),
            nombre=row["nombre"],
            categoria=row["categoria"],
            imagen=row["imagen"],
        )
        for row in rows
    ]


def _serialize_producto(prod: ProductoDB) -> ProductoOut:
    categoria = prod.categoria_rel
    porcentaje = prod.porcentaje_rel

    es_exento = bool(categoria.es_exento_iva) if categoria else False
    tasa_iva = 0.0 if es_exento else float(porcentaje.tasa_iva if porcentaje else 0.19)

    precio_final = int(round(float(prod.precio_mayorista)))
    if precio_final <= 0 and prod.costo_base and porcentaje:
        margen = float(porcentaje.margen_mayorista or 0)
        precio_final = int(round(float(prod.costo_base) * (1 + margen / 100.0)))

    return ProductoOut(
        id=prod.id,
        codigo_interno=prod.codigo_interno,
        nombre=prod.nombre,
        marca=prod.marca,
        categoria_id=prod.categoria_id,
        categoria=categoria.slug if categoria else "abarrotes",
        categoria_nombre=categoria.nombre if categoria else "Abarrotes",
        subcategoria=prod.subcategoria,
        formato=prod.formato,
        unidades_por_bulto=prod.unidades_por_bulto,
        precio_mayorista=precio_final,
        es_exento_iva=es_exento,
        tasa_iva=tasa_iva,
        stock_disponible=prod.stock_disponible,
        destacado=prod.destacado,
        visual_type=prod.visual_type,
        accent_hex=prod.accent_hex,
    )


@router.get("/categorias", response_model=list[CategoriaOut])
def listar_categorias(db: Session = Depends(get_db)):
    rows = (
        db.query(
            CategoriaDB,
            func.count(ProductoDB.id).label("total_productos"),
        )
        .outerjoin(
            ProductoDB,
            (ProductoDB.categoria_id == CategoriaDB.id) & (ProductoDB.activo.is_(True)),
        )
        .group_by(CategoriaDB.id)
        .order_by(CategoriaDB.id.asc())
        .all()
    )

    return [
        CategoriaOut(
            id=cat.id,
            slug=cat.slug,
            nombre=cat.nombre,
            descripcion=cat.descripcion or "",
            requiere_mayoria_edad=cat.requiere_mayoria_edad,
            total_productos=total,
        )
        for cat, total in rows
    ]


@router.get("/productos", response_model=list[ProductoOut])
def listar_productos(
    categoria: str | None = Query(default=None, description="Slug de categoría: abarrotes o tabacos"),
    q: str | None = Query(default=None, description="Búsqueda por nombre, marca o código interno"),
    db: Session = Depends(get_db),
):
    query = (
        db.query(ProductoDB)
        .options(joinedload(ProductoDB.categoria_rel), joinedload(ProductoDB.porcentaje_rel))
        .filter(ProductoDB.activo.is_(True))
    )

    if categoria and categoria.lower() != "todos":
        query = query.join(CategoriaDB).filter(CategoriaDB.slug == categoria.lower())

    if q and q.strip():
        patron = f"%{q.strip()}%"
        query = query.filter(
            or_(
                ProductoDB.nombre.ilike(patron),
                ProductoDB.codigo_interno.ilike(patron),
                ProductoDB.marca.ilike(patron),
                ProductoDB.subcategoria.ilike(patron),
            )
        )

    productos = query.order_by(ProductoDB.destacado.desc(), ProductoDB.codigo_interno.asc()).all()
    return [_serialize_producto(p) for p in productos]


@router.get("/productos/{codigo_interno}", response_model=ProductoOut)
def obtener_producto(codigo_interno: str, db: Session = Depends(get_db)):
    prod = (
        db.query(ProductoDB)
        .options(joinedload(ProductoDB.categoria_rel), joinedload(ProductoDB.porcentaje_rel))
        .filter(
            ProductoDB.codigo_interno == codigo_interno.upper(),
            ProductoDB.activo.is_(True),
        )
        .first()
    )
    if not prod:
        raise HTTPException(status_code=404, detail="Producto no encontrado en el catálogo.")
    return _serialize_producto(prod)
