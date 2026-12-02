-- Esquema PostgreSQL para Santamena (`bdsantamena`)
-- Tablas núcleo: categorias, porcentajes, productos, pedidos, pedido_items, contactos

CREATE TABLE IF NOT EXISTS categorias (
    id SERIAL PRIMARY KEY,
    slug VARCHAR(50) UNIQUE NOT NULL,
    nombre VARCHAR(120) NOT NULL,
    descripcion TEXT DEFAULT '',
    es_exento_iva BOOLEAN NOT NULL DEFAULT FALSE,
    requiere_mayoria_edad BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS porcentajes (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    margen_mayorista NUMERIC(5,2) NOT NULL DEFAULT 0.00,
    tasa_iva NUMERIC(5,4) NOT NULL DEFAULT 0.1900,
    activo BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS productos (
    id SERIAL PRIMARY KEY,
    codigo_interno VARCHAR(40) UNIQUE NOT NULL,
    nombre VARCHAR(200) NOT NULL,
    marca VARCHAR(100) NOT NULL DEFAULT '',
    categoria_id INTEGER NOT NULL REFERENCES categorias(id),
    porcentaje_id INTEGER REFERENCES porcentajes(id),
    subcategoria VARCHAR(100) NOT NULL DEFAULT 'General',
    formato VARCHAR(120) NOT NULL DEFAULT 'Bulto mayorista',
    unidades_por_bulto INTEGER NOT NULL DEFAULT 1,
    costo_base NUMERIC(12,2) NOT NULL DEFAULT 0,
    precio_mayorista NUMERIC(12,2) NOT NULL,
    stock_disponible INTEGER NOT NULL DEFAULT 0,
    destacado BOOLEAN NOT NULL DEFAULT FALSE,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    visual_type VARCHAR(40) NOT NULL DEFAULT 'arroz',
    accent_hex VARCHAR(16) NOT NULL DEFAULT '#1E3A8A'
);

CREATE TABLE IF NOT EXISTS pedidos (
    id SERIAL PRIMARY KEY,
    folio VARCHAR(40) UNIQUE NOT NULL,
    rut_empresa VARCHAR(20) NOT NULL,
    razon_social VARCHAR(200) NOT NULL,
    telefono VARCHAR(40) NOT NULL,
    correo VARCHAR(180) NOT NULL,
    modalidad_entrega VARCHAR(40) NOT NULL,
    direccion_entrega VARCHAR(300) NOT NULL,
    observaciones TEXT,
    confirma_mayoria_edad BOOLEAN NOT NULL DEFAULT FALSE,
    subtotal_afecto_neto INTEGER NOT NULL DEFAULT 0,
    iva_19 INTEGER NOT NULL DEFAULT 0,
    subtotal_exento INTEGER NOT NULL DEFAULT 0,
    total_pedido INTEGER NOT NULL DEFAULT 0,
    estado VARCHAR(40) NOT NULL DEFAULT 'RECIBIDO',
    fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pedido_items (
    id SERIAL PRIMARY KEY,
    pedido_id INTEGER NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
    producto_id INTEGER NOT NULL,
    codigo_interno VARCHAR(40) NOT NULL,
    nombre_producto VARCHAR(200) NOT NULL,
    cantidad INTEGER NOT NULL,
    precio_unitario INTEGER NOT NULL,
    es_exento_iva BOOLEAN NOT NULL DEFAULT FALSE,
    subtotal_linea INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS contactos (
    id SERIAL PRIMARY KEY,
    nombre_contacto VARCHAR(160) NOT NULL,
    razon_social VARCHAR(200),
    rut_empresa VARCHAR(20),
    correo VARCHAR(180) NOT NULL,
    telefono VARCHAR(40) NOT NULL,
    mensaje TEXT NOT NULL,
    fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Datos semilla iniciales
INSERT INTO categorias (slug, nombre, descripcion, es_exento_iva, requiere_mayoria_edad) VALUES
('abarrotes', 'Abarrotes', 'Aceites, arroz, bebidas, conservas y despensa mayorista.', FALSE, FALSE),
('tabacos', 'Tabacos', 'Cartones y displays de cigarrillos. Venta restringida +18.', TRUE, TRUE)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO porcentajes (nombre, margen_mayorista, tasa_iva, activo) VALUES
('Abarrotes Estándar (IVA 19%)', 14.00, 0.1900, TRUE),
('Tabacos Mayorista (Exento IVA)', 8.00, 0.0000, TRUE);
