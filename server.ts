import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { CATEGORIAS_SEED, PRODUCTOS_SEED } from './src/data/catalogData.ts';
import type { ContactoCreatePayload, PedidoCreatePayload, PedidoResponse } from './src/types/catalog.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const BACKEND_URL = (process.env.BACKEND_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');

let orderSequence = 1001;
const recentOrders: PedidoResponse[] = [];

function cleanRut(raw: string): string {
  return raw.replace(/[^0-9kK]/g, '').toUpperCase();
}

function validateRut(raw: string): boolean {
  const cleaned = cleanRut(raw);
  if (cleaned.length < 8 || cleaned.length > 9) return false;
  const body = cleaned.slice(0, -1);
  const dv = cleaned.slice(-1);
  if (!/^\d+$/.test(body)) return false;

  let sum = 0;
  let multiplier = 2;
  for (let i = body.length - 1; i >= 0; i--) {
    sum += Number(body[i]) * multiplier;
    multiplier = multiplier === 7 ? 2 : multiplier + 1;
  }
  const remainder = 11 - (sum % 11);
  const expectedDv = remainder === 11 ? '0' : remainder === 10 ? 'K' : String(remainder);
  return dv === expectedDv;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'santamena-b2b-api', ventas_email: 'ventas@santamena.cl' });
  });

  app.get('/api/catalogo-productos', async (_req, res) => {
    try {
      const upstream = await fetch(`${BACKEND_URL}/api/catalogo-productos`);
      const textBody = await upstream.text();
      res.status(upstream.status);
      res.setHeader('Content-Type', upstream.headers.get('content-type') || 'application/json');
      res.send(textBody);
    } catch {
      res.status(502).json({
        detail: `No se pudo conectar con el backend Python en ${BACKEND_URL}. Verifica que FastAPI esté ejecutándose.`,
      });
    }
  });

  app.get('/api/categorias', (_req, res) => {
    res.json(CATEGORIAS_SEED);
  });

  app.get('/api/productos', (req, res) => {
    const categoria = typeof req.query.categoria === 'string' ? req.query.categoria.toLowerCase() : '';
    const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';

    let filtered = [...PRODUCTOS_SEED];
    if (categoria && categoria !== 'todos') {
      filtered = filtered.filter((p) => p.categoria === categoria);
    }
    if (q) {
      filtered = filtered.filter(
        (p) =>
          p.nombre.toLowerCase().includes(q) ||
          p.codigo_interno.toLowerCase().includes(q) ||
          p.marca.toLowerCase().includes(q) ||
          p.subcategoria.toLowerCase().includes(q)
      );
    }
    res.json(filtered);
  });

  app.post('/api/pedidos', (req, res) => {
    const body = req.body as Partial<PedidoCreatePayload>;

    if (!body.rut_empresa || !validateRut(body.rut_empresa)) {
      res.status(400).json({ detail: 'Ingrese un RUT de empresa o comercio válido (ej: 76.543.210-K).' });
      return;
    }
    if (!body.razon_social || body.razon_social.trim().length < 2) {
      res.status(400).json({ detail: 'Ingrese la Razón Social o nombre del comercio.' });
      return;
    }
    if (!body.correo || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.correo.trim())) {
      res.status(400).json({ detail: 'Ingrese un correo electrónico válido.' });
      return;
    }
    if (!body.telefono || body.telefono.trim().length < 8) {
      res.status(400).json({ detail: 'Ingrese un teléfono de contacto válido.' });
      return;
    }
    if (!Array.isArray(body.items) || body.items.length === 0) {
      res.status(400).json({ detail: 'El pedido debe contener al menos un producto.' });
      return;
    }
    if (body.modalidad_entrega === 'despacho_comercio' && (!body.direccion_despacho || body.direccion_despacho.trim().length < 5)) {
      res.status(400).json({ detail: 'Ingrese la dirección completa de despacho.' });
      return;
    }

    let subtotalAfectoNeto = 0;
    let subtotalExento = 0;
    let totalBultos = 0;
    let containsTobacco = false;

    for (const item of body.items) {
      const catalogItem = PRODUCTOS_SEED.find(
        (p) => p.id === item.producto_id || p.codigo_interno === item.codigo_interno
      );
      if (!catalogItem) {
        res.status(400).json({ detail: `Producto no encontrado en catálogo: ${item.codigo_interno}` });
        return;
      }
      const qty = Math.max(1, Math.min(999, Math.floor(Number(item.cantidad) || 0)));
      if (qty <= 0) {
        res.status(400).json({ detail: `Cantidad inválida para ${catalogItem.codigo_interno}` });
        return;
      }
      if (catalogItem.categoria === 'tabacos') {
        containsTobacco = true;
      }
      const lineTotal = catalogItem.precio_mayorista * qty;
      totalBultos += qty;
      if (catalogItem.es_exento_iva) {
        subtotalExento += lineTotal;
      } else {
        subtotalAfectoNeto += lineTotal;
      }
    }

    if (containsTobacco && !body.confirma_mayoria_edad) {
      res.status(403).json({
        detail: 'Debe confirmar mayoría de edad (+18 años) para solicitar productos de la categoría Tabacos.',
      });
      return;
    }

    const iva19 = Math.round(subtotalAfectoNeto * 0.19);
    const totalPedido = subtotalAfectoNeto + iva19 + subtotalExento;
    const folio = `STM-${new Date().getFullYear()}-${String(orderSequence++).padStart(4, '0')}`;
    const direccionEntrega =
      body.modalidad_entrega === 'retiro_oficina'
        ? 'Retiro en Oficina Central — Huérfanos 1044, Oficina 85, Santiago Centro'
        : `${body.direccion_despacho?.trim()}${body.comuna ? `, ${body.comuna.trim()}` : ''}`;

    const response: PedidoResponse = {
      folio,
      estado: 'RECIBIDO',
      fecha_creacion: new Date().toISOString(),
      rut_empresa: body.rut_empresa.trim(),
      razon_social: body.razon_social.trim(),
      correo: body.correo.trim(),
      modalidad_entrega: body.modalidad_entrega || 'retiro_oficina',
      direccion_entrega: direccionEntrega,
      resumen: {
        subtotal_afecto_neto: subtotalAfectoNeto,
        iva_19: iva19,
        subtotal_exento: subtotalExento,
        total_pedido: totalPedido,
        total_bultos: totalBultos,
      },
      notificacion_enviada_a: 'ventas@santamena.cl',
      mensaje: `Pedido ${folio} registrado correctamente y derivado al equipo comercial de Santamena.`,
    };

    recentOrders.unshift(response);
    if (recentOrders.length > 50) recentOrders.pop();

    res.status(201).json(response);
  });

  app.post('/api/contacto', (req, res) => {
    const body = req.body as Partial<ContactoCreatePayload>;
    if (!body.nombre_contacto || body.nombre_contacto.trim().length < 2) {
      res.status(400).json({ detail: 'Ingrese su nombre o razón social.' });
      return;
    }
    if (!body.correo || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.correo.trim())) {
      res.status(400).json({ detail: 'Ingrese un correo electrónico válido.' });
      return;
    }
    if (!body.mensaje || body.mensaje.trim().length < 8) {
      res.status(400).json({ detail: 'Escriba el detalle de su consulta comercial.' });
      return;
    }

    res.status(201).json({
      id: `CON-${Date.now().toString().slice(-6)}`,
      estado: 'ENVIADO',
      notificacion_enviada_a: 'ventas@santamena.cl',
      mensaje: 'Su consulta fue enviada correctamente a ventas@santamena.cl. Un ejecutivo responderá a la brevedad.',
    });
  });

  if (!IS_PROD) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Santamena B2B portal running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
