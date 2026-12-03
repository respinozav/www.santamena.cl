import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Globe,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Send,
} from 'lucide-react';
import { submitContacto } from '../services/api';
import { formatRut } from '../utils/chile';

export const AboutContactSection: React.FC = () => {
  const [nombreContacto, setNombreContacto] = useState('');
  const [razonSocial, setRazonSocial] = useState('');
  const [rutEmpresa, setRutEmpresa] = useState('');
  const [correo, setCorreo] = useState('');
  const [telefono, setTelefono] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setSubmitting(true);

    try {
      const res = await submitContacto({
        nombre_contacto: nombreContacto.trim(),
        razon_social: razonSocial.trim() || undefined,
        rut_empresa: rutEmpresa.trim() || undefined,
        correo: correo.trim(),
        telefono: telefono.trim(),
        mensaje: mensaje.trim(),
      });
      setSuccessMsg(res.mensaje);
      setNombreContacto('');
      setRazonSocial('');
      setRutEmpresa('');
      setCorreo('');
      setTelefono('');
      setMensaje('');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'No fue posible enviar tu consulta. Intenta nuevamente.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="nosotros" className="py-14 lg:py-18 bg-white border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Corporate Profile & Exact Commercial Address */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-xs font-semibold text-[#1E3A8A] tracking-wide">
                Sobre Santamena
              </p>
              <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight text-balance">
                Distribuidora de Cigarros, Tabaco, Encendedores y Abarrotes en Chile
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
                En <strong>Santamena</strong> somos una distribuidora mayorista especializada en{' '}
                <strong>cigarros, tabaco, encendedores y abarrotes</strong>, ofreciendo
                abastecimiento confiable, venta por cajas y respuesta ágil para almacenes de barrio,
                minimarkets, botillerías y distribuidores.
              </p>
              <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
                Trabajamos con documentación tributaria clara —diferenciando productos afectos a IVA
                y líneas exentas de tabaco— para simplificar la gestión comercial y contable de tu
                negocio.
              </p>
            </div>

            {/* Direct Commercial Info Card */}
            <div className="p-6 bg-[#F8FAFC] border border-slate-200 rounded-lg space-y-4">
              <h3 className="text-sm font-bold text-[#0F172A]">
                Información Comercial y Oficina Central
              </h3>

              <div className="space-y-3.5 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#E11D48] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-[#0F172A]">Dirección Comercial</p>
                    <p className="text-slate-600">
                      Huérfanos 1044, Oficina 85, Santiago Centro, Chile.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#E11D48] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-[#0F172A]">Correo de Ventas</p>
                    <a
                      href="mailto:ventas@santamena.cl"
                      className="text-[#1E3A8A] hover:underline font-medium"
                    >
                      ventas@santamena.cl
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MessageCircle className="w-4 h-4 text-[#25D366] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-[#0F172A]">WhatsApp Ventas</p>
                    <a
                      href="https://wa.me/56962447350"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#1E3A8A] hover:underline font-medium"
                    >
                      +56 9 6244 7350
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Globe className="w-4 h-4 text-[#E11D48] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-[#0F172A]">Sitio Oficial</p>
                    <p className="text-slate-600">www.santamena.cl</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#E11D48] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-[#0F172A]">Horario de Atención Comercial</p>
                    <p className="text-slate-600">Lunes a Viernes · 09:00 a 18:00 hrs</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Direct Commercial Contact Form */}
          <div id="contacto" className="lg:col-span-7">
            <div className="p-6 sm:p-8 bg-[#F8FAFC] border border-slate-200 rounded-xl">
              <h3 className="text-xl font-bold text-[#0F172A]">
                Contacto Comercial Directo
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                ¿Necesitas lista de precios por volumen, apertura de cuenta comercial o consultar
                disponibilidad? Escríbenos directamente a{' '}
                <a href="mailto:ventas@santamena.cl" className="text-[#1E3A8A] font-medium hover:underline">
                  ventas@santamena.cl
                </a>{' '}
                o completa el siguiente formulario.
              </p>

              {successMsg && (
                <div
                  role="status"
                  className="mt-5 p-4 bg-emerald-50 border border-emerald-200 rounded-md flex items-start gap-2.5 text-sm text-emerald-900"
                >
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{successMsg}</span>
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="mt-5 p-4 bg-rose-50 border border-rose-200 rounded-md flex items-start gap-2.5 text-sm text-rose-800"
                >
                  <AlertCircle className="w-5 h-5 text-[#E11D48] shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Nombre y Apellido *
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={nombreContacto}
                      onChange={(e) => setNombreContacto(e.target.value)}
                      placeholder="Ej. Carolina Muñoz"
                      className="w-full h-10 px-3.5 text-sm bg-white border border-slate-300 rounded-md text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#1E3A8A] focus:ring-2 focus:ring-[#1E3A8A]/15"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-business"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Razón Social / Comercio
                    </label>
                    <input
                      id="contact-business"
                      type="text"
                      value={razonSocial}
                      onChange={(e) => setRazonSocial(e.target.value)}
                      placeholder="Minimarket Santa Lucía"
                      className="w-full h-10 px-3.5 text-sm bg-white border border-slate-300 rounded-md text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#1E3A8A] focus:ring-2 focus:ring-[#1E3A8A]/15"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label
                      htmlFor="contact-rut"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      RUT Empresa (opcional)
                    </label>
                    <input
                      id="contact-rut"
                      type="text"
                      value={rutEmpresa}
                      onChange={(e) => setRutEmpresa(formatRut(e.target.value))}
                      placeholder="76.123.456-K"
                      maxLength={12}
                      className="w-full h-10 px-3.5 text-sm font-mono bg-white border border-slate-300 rounded-md text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#1E3A8A] focus:ring-2 focus:ring-[#1E3A8A]/15"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Correo Electrónico *
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={correo}
                      onChange={(e) => setCorreo(e.target.value)}
                      placeholder="contacto@negocio.cl"
                      className="w-full h-10 px-3.5 text-sm bg-white border border-slate-300 rounded-md text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#1E3A8A] focus:ring-2 focus:ring-[#1E3A8A]/15"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Teléfono *
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      required
                      value={telefono}
                      onChange={(e) => setTelefono(e.target.value)}
                      placeholder="+56 9 9123 4567"
                      className="w-full h-10 px-3.5 text-sm bg-white border border-slate-300 rounded-md text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#1E3A8A] focus:ring-2 focus:ring-[#1E3A8A]/15"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Consulta Comercial o Cotización Especial *
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    required
                    value={mensaje}
                    onChange={(e) => setMensaje(e.target.value)}
                    placeholder="Indícanos qué líneas de abarrotes o tabacos necesitas cotizar, volúmenes estimados y comuna de despacho..."
                    className="w-full p-3.5 text-sm bg-white border border-slate-300 rounded-md text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#1E3A8A] focus:ring-2 focus:ring-[#1E3A8A]/15"
                  />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                  <p className="text-xs text-slate-500">
                    Las consultas son recepcionadas directamente en ventas@santamena.cl.
                  </p>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="h-11 px-6 bg-[#E11D48] hover:bg-[#BE123C] disabled:opacity-60 text-white text-sm font-semibold rounded-md inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                        <span>Enviando...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" aria-hidden="true" />
                        <span>Solicitar Cotización</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>

        {/* Preguntas Frecuentes (SEO + Paridad con FAQPage JSON-LD) */}
        <div className="mt-14 pt-10 border-t border-slate-200">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold text-[#1E3A8A] tracking-wide uppercase">
              Preguntas Frecuentes
            </p>
            <h2 className="mt-1 text-xl sm:text-2xl font-bold text-[#0F172A] tracking-tight">
              Compra Mayorista de Tabaco, Cigarros, Encendedores y Abarrotes
            </h2>
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
            <article className="p-5 bg-[#F8FAFC] border border-slate-200 rounded-lg">
              <h3 className="text-sm font-bold text-[#0F172A]">
                ¿Cómo comprar cigarros, tabaco y abarrotes por mayor en Santamena?
              </h3>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                Puedes revisar nuestro catálogo completo en línea, descargar el catálogo en PDF o
                cotizar directamente por el formulario web, correo{' '}
                <a href="mailto:ventas@santamena.cl" className="text-[#1E3A8A] hover:underline">
                  ventas@santamena.cl
                </a>{' '}
                o WhatsApp <strong>+56 9 6244 7350</strong>.
              </p>
            </article>

            <article className="p-5 bg-[#F8FAFC] border border-slate-200 rounded-lg">
              <h3 className="text-sm font-bold text-[#0F172A]">
                ¿Realizan despacho a almacenes, minimarkets y botillerías?
              </h3>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                Sí, somos distribuidora mayorista con despacho a comercios establecidos en Santiago
                y Chile, desde nuestra oficina central en Huérfanos 1044, Oficina 85, Santiago Centro.
              </p>
            </article>

            <article className="p-5 bg-[#F8FAFC] border border-slate-200 rounded-lg">
              <h3 className="text-sm font-bold text-[#0F172A]">
                ¿Cuál es el formato de venta mayorista?
              </h3>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                Trabajamos venta mayorista por cajas en cigarros, tabacos, encendedores y abarrotes,
                con documentación tributaria clara (abarrotes afectos a IVA y tabacos exentos de IVA).
              </p>
            </article>

            <article className="p-5 bg-[#F8FAFC] border border-slate-200 rounded-lg">
              <h3 className="text-sm font-bold text-[#0F172A]">
                ¿Dónde realizar pedidos frecuentes como cliente registrado?
              </h3>
              <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                Nuestros clientes comerciales pueden ingresar directamente al portal de pedidos en{' '}
                <a
                  href="https://pedidos.santamena.cl"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#1E3A8A] hover:underline"
                >
                  pedidos.santamena.cl
                </a>
                .
              </p>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
};
