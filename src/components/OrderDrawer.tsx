import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Loader2,
  Minus,
  Plus,
  Printer,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import type { CartItem, ModalidadEntrega, PedidoResponse } from '../types/catalog';
import { calculateOrderTotals, formatCLP, formatRut, validateRut } from '../utils/chile';
import { submitPedido } from '../services/api';

interface OrderDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  isAdultVerified: boolean;
  onUpdateQuantity: (productoId: number, quantity: number) => void;
  onRemoveItem: (productoId: number) => void;
  onClearCart: () => void;
}

export const OrderDrawer: React.FC<OrderDrawerProps> = ({
  isOpen,
  onClose,
  items,
  isAdultVerified,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}) => {
  const [rutEmpresa, setRutEmpresa] = useState('');
  const [razonSocial, setRazonSocial] = useState('');
  const [telefono, setTelefono] = useState('');
  const [correo, setCorreo] = useState('');
  const [modalidadEntrega, setModalidadEntrega] = useState<ModalidadEntrega>('retiro_oficina');
  const [direccionDespacho, setDireccionDespacho] = useState('');
  const [comuna, setComuna] = useState('');
  const [observaciones, setObservaciones] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<PedidoResponse | null>(null);

  const totals = calculateOrderTotals(items);
  const hasTobacco = items.some((i) => i.producto.categoria === 'tabacos');

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleRutChange = (raw: string) => {
    setRutEmpresa(formatRut(raw));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (items.length === 0) {
      setFormError('Agregue al menos un producto antes de enviar su pedido.');
      return;
    }
    if (!validateRut(rutEmpresa)) {
      setFormError('El RUT ingresado no es válido. Verifique el dígito verificador (ej. 76.543.210-K).');
      return;
    }
    if (razonSocial.trim().length < 2) {
      setFormError('Ingrese la Razón Social o nombre de su comercio.');
      return;
    }
    if (telefono.trim().length < 8) {
      setFormError('Ingrese un teléfono de contacto válido.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim())) {
      setFormError('Ingrese un correo electrónico válido para recibir la confirmación.');
      return;
    }
    if (modalidadEntrega === 'despacho_comercio' && direccionDespacho.trim().length < 5) {
      setFormError('Ingrese la dirección completa de despacho para su comercio.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await submitPedido({
        rut_empresa: rutEmpresa.trim(),
        razon_social: razonSocial.trim(),
        telefono: telefono.trim(),
        correo: correo.trim(),
        modalidad_entrega: modalidadEntrega,
        direccion_despacho:
          modalidadEntrega === 'despacho_comercio' ? direccionDespacho.trim() : undefined,
        comuna: modalidadEntrega === 'despacho_comercio' ? comuna.trim() : undefined,
        observaciones: observaciones.trim() || undefined,
        confirma_mayoria_edad: hasTobacco ? isAdultVerified : true,
        items: items.map((item) => ({
          producto_id: item.producto.id,
          codigo_interno: item.producto.codigo_interno,
          nombre: item.producto.nombre,
          cantidad: item.cantidad,
          precio_unitario: item.producto.precio_mayorista,
          es_exento_iva: item.producto.es_exento_iva,
        })),
      });

      setConfirmedOrder(response);
      onClearCart();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Ocurrió un error al enviar el pedido. Intente nuevamente.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartNewOrder = () => {
    setConfirmedOrder(null);
    setFormError(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#0F172A]/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-drawer-title"
    >
      {/* Click outside overlay */}
      <div className="flex-1" onClick={onClose} aria-hidden="true" />

      {/* Slide-over Panel */}
      <aside className="w-full max-w-xl bg-white h-full shadow-2xl flex flex-col border-l border-slate-200">
        {/* Drawer Header */}
        <div className="px-5 py-4 bg-[#0F172A] text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#F43F5E]" aria-hidden="true" />
            <div>
              <h2 id="order-drawer-title" className="text-base font-bold leading-tight">
                {confirmedOrder ? 'Solicitud de Pedido Confirmada' : 'Pedido / Cotización Mayorista'}
              </h2>
              <p className="text-xs text-slate-300">
                {confirmedOrder
                  ? `Folio ${confirmedOrder.folio}`
                  : `${totals.total_bultos} ${totals.total_bultos === 1 ? 'bulto' : 'bultos'} seleccionados`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar panel de pedido"
            className="p-2 text-slate-300 hover:text-white hover:bg-white/10 rounded-md transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {confirmedOrder ? (
            <div className="space-y-5">
              <div className="p-5 bg-[#F8FAFC] border border-slate-200 rounded-lg text-center">
                <CheckCircle2 className="w-11 h-11 text-emerald-600 mx-auto" aria-hidden="true" />
                <h3 className="mt-3 text-lg font-bold text-[#0F172A]">
                  Pedido {confirmedOrder.folio} Recibido
                </h3>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                  {confirmedOrder.mensaje}
                </p>
              </div>

              <div className="border border-slate-200 rounded-lg divide-y divide-slate-200 text-sm">
                <div className="p-4 flex justify-between gap-4">
                  <span className="text-slate-500">Comercio / Razón Social</span>
                  <span className="font-semibold text-[#0F172A] text-right">
                    {confirmedOrder.razon_social}
                  </span>
                </div>
                <div className="p-4 flex justify-between gap-4">
                  <span className="text-slate-500">RUT Empresa</span>
                  <span className="font-mono font-semibold text-[#0F172A]">
                    {confirmedOrder.rut_empresa}
                  </span>
                </div>
                <div className="p-4 flex justify-between gap-4">
                  <span className="text-slate-500">Entrega</span>
                  <span className="font-medium text-[#0F172A] text-right max-w-[65%]">
                    {confirmedOrder.direccion_entrega}
                  </span>
                </div>
                <div className="p-4 flex justify-between gap-4">
                  <span className="text-slate-500">Notificado a Ventas</span>
                  <span className="font-medium text-[#1E3A8A]">
                    {confirmedOrder.notificacion_enviada_a}
                  </span>
                </div>
              </div>

              <div className="p-4 bg-[#F8FAFC] border border-slate-200 rounded-lg space-y-2 text-sm tabular-nums">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal Afecto (Neto)</span>
                  <span>{formatCLP(confirmedOrder.resumen.subtotal_afecto_neto)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>IVA (19%)</span>
                  <span>{formatCLP(confirmedOrder.resumen.iva_19)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal Exento (Tabacos)</span>
                  <span>{formatCLP(confirmedOrder.resumen.subtotal_exento)}</span>
                </div>
                <div className="pt-2 border-t border-slate-200 flex justify-between text-base font-bold text-[#0F172A]">
                  <span>Total Estimado</span>
                  <span>{formatCLP(confirmedOrder.resumen.total_pedido)}</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="flex-1 h-11 px-4 border border-slate-300 hover:bg-slate-50 text-[#0F172A] text-sm font-semibold rounded-md inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Printer className="w-4 h-4" aria-hidden="true" />
                  Imprimir Comprobante
                </button>
                <button
                  type="button"
                  onClick={handleStartNewOrder}
                  className="flex-1 h-11 px-4 bg-[#E11D48] hover:bg-[#BE123C] text-white text-sm font-semibold rounded-md transition-colors cursor-pointer"
                >
                  Seguir en el Catálogo
                </button>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center">
              <div className="w-12 h-12 rounded-lg bg-[#F8FAFC] border border-slate-200 text-slate-400 flex items-center justify-center mx-auto mb-4">
                <ShoppingBag className="w-6 h-6" aria-hidden="true" />
              </div>
              <h3 className="text-base font-bold text-[#0F172A]">Tu pedido está vacío</h3>
              <p className="mt-1.5 text-sm text-slate-600 max-w-xs mx-auto">
                Explora el catálogo de abarrotes y tabacos y agrega los bultos que necesitas para tu
                negocio.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-5 h-10 px-5 bg-[#E11D48] hover:bg-[#BE123C] text-white text-sm font-semibold rounded-md transition-colors cursor-pointer"
              >
                Explorar Catálogo
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Itemized Cart List */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-bold text-[#0F172A]">
                    Detalle de Productos ({items.length})
                  </h3>
                  <button
                    type="button"
                    onClick={onClearCart}
                    className="text-xs font-medium text-slate-500 hover:text-[#E11D48] transition-colors cursor-pointer"
                  >
                    Vaciar pedido
                  </button>
                </div>

                <ul className="divide-y divide-slate-200 border border-slate-200 rounded-lg bg-white">
                  {items.map(({ producto, cantidad }) => (
                    <li key={producto.id} className="p-3.5 flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                          <span className="font-mono font-medium text-[#1E3A8A]">
                            {producto.codigo_interno}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {producto.es_exento_iva ? 'Exento IVA (Tabacos)' : 'Afecto IVA 19%'}
                          </span>
                        </div>
                        <p className="mt-0.5 text-sm font-semibold text-[#0F172A] leading-snug">
                          {producto.nombre}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {formatCLP(producto.precio_mayorista)} × {cantidad} ({producto.formato})
                        </p>
                      </div>

                      <div className="flex flex-col items-end gap-2 shrink-0">
                        <span className="text-sm font-bold text-[#0F172A] tabular-nums">
                          {formatCLP(producto.precio_mayorista * cantidad)}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <div className="flex items-center border border-slate-200 rounded bg-[#F8FAFC] h-8">
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(producto.id, cantidad - 1)}
                              aria-label={`Disminuir ${producto.nombre}`}
                              className="w-7 h-full flex items-center justify-center text-slate-600 hover:text-[#0F172A] cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-7 text-center text-xs font-semibold tabular-nums">
                              {cantidad}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQuantity(producto.id, cantidad + 1)}
                              aria-label={`Aumentar ${producto.nombre}`}
                              className="w-7 h-full flex items-center justify-center text-slate-600 hover:text-[#0F172A] cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(producto.id)}
                            aria-label={`Eliminar ${producto.nombre}`}
                            className="p-1.5 text-slate-400 hover:text-[#E11D48] transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Tax Breakdown Card (Afecto IVA 19% vs Exento Tabacos) */}
              <div className="p-4 bg-[#F8FAFC] border border-slate-200 rounded-lg space-y-2 text-sm tabular-nums">
                <p className="text-xs font-bold text-[#0F172A] mb-2">
                  Desglose Tributario Estimado
                </p>
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal Afecto — Abarrotes (Neto)</span>
                  <span className="font-medium text-[#0F172A]">
                    {formatCLP(totals.subtotal_afecto_neto)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>IVA (19% sobre Abarrotes)</span>
                  <span className="font-medium text-[#0F172A]">{formatCLP(totals.iva_19)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal Exento — Tabacos</span>
                  <span className="font-medium text-[#0F172A]">
                    {formatCLP(totals.subtotal_exento)}
                  </span>
                </div>
                <div className="pt-2.5 mt-1 border-t border-slate-200 flex justify-between text-base font-bold text-[#0F172A]">
                  <span>Total Estimado a Pagar</span>
                  <span className="text-[#E11D48]">{formatCLP(totals.total_pedido)}</span>
                </div>
              </div>

              {/* Wholesale Business Order Form */}
              <form id="wholesale-order-form" onSubmit={handleSubmit} className="space-y-4">
                <h3 className="text-sm font-bold text-[#0F172A] pt-1">
                  Datos de tu Comercio para Cotización / Pedido
                </h3>

                {formError && (
                  <div
                    role="alert"
                    className="p-3 bg-rose-50 border border-rose-200 rounded-md flex items-start gap-2 text-xs text-rose-800"
                  >
                    <AlertCircle className="w-4 h-4 text-[#E11D48] shrink-0 mt-0.5" />
                    <span>{formError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="order-rut"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      RUT Empresa / Comercio *
                    </label>
                    <input
                      id="order-rut"
                      type="text"
                      required
                      value={rutEmpresa}
                      onChange={(e) => handleRutChange(e.target.value)}
                      placeholder="76.543.210-K"
                      maxLength={12}
                      className="w-full h-10 px-3 text-sm font-mono bg-white border border-slate-300 rounded-md text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#1E3A8A] focus:ring-2 focus:ring-[#1E3A8A]/15"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="order-razon"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Razón Social / Nombre Local *
                    </label>
                    <input
                      id="order-razon"
                      type="text"
                      required
                      value={razonSocial}
                      onChange={(e) => setRazonSocial(e.target.value)}
                      placeholder="Comercial Los Andes SpA"
                      className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-md text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#1E3A8A] focus:ring-2 focus:ring-[#1E3A8A]/15"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="order-phone"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Teléfono de Contacto *
                    </label>
                    <input
                      id="order-phone"
                      type="tel"
                      required
                      value={telefono}
                      onChange={(e) => setTelefono(e.target.value)}
                      placeholder="+56 9 8765 4321"
                      className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-md text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#1E3A8A] focus:ring-2 focus:ring-[#1E3A8A]/15"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="order-email"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Correo Electrónico *
                    </label>
                    <input
                      id="order-email"
                      type="email"
                      required
                      value={correo}
                      onChange={(e) => setCorreo(e.target.value)}
                      placeholder="compras@tucomercio.cl"
                      className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-md text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#1E3A8A] focus:ring-2 focus:ring-[#1E3A8A]/15"
                    />
                  </div>
                </div>

                {/* Delivery vs Pickup Selector */}
                <div>
                  <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Modalidad de Entrega *
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setModalidadEntrega('retiro_oficina')}
                      className={`p-3 rounded-md border text-left transition-colors cursor-pointer ${
                        modalidadEntrega === 'retiro_oficina'
                          ? 'bg-[#0F172A] text-white border-[#0F172A]'
                          : 'bg-white text-slate-700 border-slate-300 hover:border-slate-400'
                      }`}
                    >
                      <div className="flex items-center gap-2 text-xs font-bold">
                        <Building2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Retiro en Oficina</span>
                      </div>
                      <p
                        className={`mt-1 text-[11px] ${
                          modalidadEntrega === 'retiro_oficina' ? 'text-slate-300' : 'text-slate-500'
                        }`}
                      >
                        Huérfanos 1044, Of. 85, Santiago
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setModalidadEntrega('despacho_comercio')}
                      className={`p-3 rounded-md border text-left transition-colors cursor-pointer ${
                        modalidadEntrega === 'despacho_comercio'
                          ? 'bg-[#0F172A] text-white border-[#0F172A]'
                          : 'bg-white text-slate-700 border-slate-300 hover:border-slate-400'
                      }`}
                    >
                      <div className="flex items-center gap-2 text-xs font-bold">
                        <Truck className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>Despacho a Comercio</span>
                      </div>
                      <p
                        className={`mt-1 text-[11px] ${
                          modalidadEntrega === 'despacho_comercio'
                            ? 'text-slate-300'
                            : 'text-slate-500'
                        }`}
                      >
                        Coordinación directa según comuna
                      </p>
                    </button>
                  </div>
                </div>

                {modalidadEntrega === 'despacho_comercio' && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="order-address"
                        className="block text-xs font-semibold text-slate-700 mb-1"
                      >
                        Dirección de Despacho *
                      </label>
                      <input
                        id="order-address"
                        type="text"
                        required
                        value={direccionDespacho}
                        onChange={(e) => setDireccionDespacho(e.target.value)}
                        placeholder="Av. Providencia 1234, Local 2"
                        className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-md text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#1E3A8A] focus:ring-2 focus:ring-[#1E3A8A]/15"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="order-comuna"
                        className="block text-xs font-semibold text-slate-700 mb-1"
                      >
                        Comuna *
                      </label>
                      <input
                        id="order-comuna"
                        type="text"
                        required
                        value={comuna}
                        onChange={(e) => setComuna(e.target.value)}
                        placeholder="Santiago"
                        className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-md text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#1E3A8A] focus:ring-2 focus:ring-[#1E3A8A]/15"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="order-notes"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Observaciones / Horario de recepción (opcional)
                  </label>
                  <textarea
                    id="order-notes"
                    rows={2}
                    value={observaciones}
                    onChange={(e) => setObservaciones(e.target.value)}
                    placeholder="Indica horario de atención del local o requerimientos de facturación..."
                    className="w-full p-3 text-sm bg-white border border-slate-300 rounded-md text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#1E3A8A] focus:ring-2 focus:ring-[#1E3A8A]/15"
                  />
                </div>
              </form>
            </div>
          )}
        </div>

        {/* Sticky Footer CTA when items exist and not yet confirmed */}
        {!confirmedOrder && items.length > 0 && (
          <div className="p-4 bg-white border-t border-slate-200 shrink-0">
            <button
              type="submit"
              form="wholesale-order-form"
              disabled={submitting}
              className="w-full h-12 px-5 bg-[#E11D48] hover:bg-[#BE123C] disabled:opacity-60 text-white text-sm font-semibold rounded-md inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Enviando solicitud a ventas@santamena.cl...</span>
                </>
              ) : (
                <span>
                  Enviar Pedido Mayorista · {formatCLP(totals.total_pedido)}
                </span>
              )}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
