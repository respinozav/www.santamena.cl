import type { CartItem, PedidoResumenTributario } from '../types/catalog';

const clpFormatter = new Intl.NumberFormat('es-CL', {
  style: 'currency',
  currency: 'CLP',
  maximumFractionDigits: 0,
});

export function formatCLP(amount: number): string {
  return clpFormatter.format(Math.round(amount));
}

export function cleanRut(raw: string): string {
  return raw.replace(/[^0-9kK]/g, '').toUpperCase();
}

export function formatRut(raw: string): string {
  const cleaned = cleanRut(raw);
  if (cleaned.length <= 1) return cleaned;
  const body = cleaned.slice(0, -1);
  const dv = cleaned.slice(-1);
  const formattedBody = body.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${formattedBody}-${dv}`;
}

export function validateRut(raw: string): boolean {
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

export function calculateOrderTotals(items: CartItem[]): PedidoResumenTributario {
  let subtotalAfectoNeto = 0;
  let subtotalExento = 0;
  let totalBultos = 0;

  for (const item of items) {
    const lineTotal = item.producto.precio_mayorista * item.cantidad;
    totalBultos += item.cantidad;
    if (item.producto.es_exento_iva) {
      subtotalExento += lineTotal;
    } else {
      subtotalAfectoNeto += lineTotal;
    }
  }

  const iva19 = Math.round(subtotalAfectoNeto * 0.19);
  const totalPedido = subtotalAfectoNeto + iva19 + subtotalExento;

  return {
    subtotal_afecto_neto: subtotalAfectoNeto,
    iva_19: iva19,
    subtotal_exento: subtotalExento,
    total_pedido: totalPedido,
    total_bultos: totalBultos,
  };
}
