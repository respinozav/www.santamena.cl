"""
Santamena — Backend B2B API (FastAPI + PostgreSQL bdsantamena)
Distribuidora Mayorista de Abarrotes y Tabacos · Santiago Centro, Chile
"""

import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routers import pedidos, productos

app = FastAPI(
    title="Santamena B2B API",
    description="API mayorista de catálogo, cotizaciones y pedidos para santamena.cl",
    version="1.0.0",
)

allowed_origins = [
    "https://santamena.cl",
    "https://www.santamena.cl",
    "http://santamena.cl",
    "http://www.santamena.cl",
    "http://localhost:3000",
    "http://localhost:5173",
]

extra_origins = os.getenv("CORS_EXTRA_ORIGINS", "")
if extra_origins:
    allowed_origins.extend([o.strip() for o in extra_origins.split(",") if o.strip()])

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)

app.include_router(productos.router)
app.include_router(pedidos.router)


@app.get("/api/health", tags=["Sistema"])
def health_check():
    return {
        "status": "ok",
        "empresa": "Santamena",
        "correo_ventas": "ventas@santamena.cl",
        "oficina": "Huérfanos 1044, Oficina 85, Santiago Centro, Chile",
    }
