import React from 'react';
import { ArrowRight, Building2, FileSpreadsheet, Mail, MapPin, ShieldAlert } from 'lucide-react';

interface HeroBannerProps {
  onExploreCatalog: () => void;
  onContactSales: () => void;
}

const LOGO_URL = '/assets/aistudio/Gemini_Generated_Image_1iqnj21iqnj21iqn_0ddfb6af.jpeg';

export const HeroBanner: React.FC<HeroBannerProps> = ({
  onExploreCatalog,
  onContactSales,
}) => {
  return (
    <section
      id="inicio"
      className="relative bg-[#0F172A] text-white overflow-hidden border-b border-slate-800"
    >
      {/* Subtle architectural navy tonal backdrop */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-br from-[#0F172A] via-[#132248] to-[#1E3A8A]/85"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Primary B2B Commercial Copy */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="text-xs sm:text-sm font-medium text-rose-300 tracking-wide mb-3">
              Distribuidora de Cigarros, Tabaco, Encendedores y Abarrotes · Santiago, Chile
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight text-white leading-[1.12] text-balance">
              Distribuidora Mayorista de Cigarros, Tabaco, Encendedores y Abarrotes
            </h1>
            <p className="mt-4 text-base sm:text-lg text-slate-200 leading-relaxed max-w-2xl">
              Venta por cajas con stock permanente en cigarros, tabacos, encendedores y abarrotes
              de alta rotación. Despacho directo para almacenes, minimarkets, botillerías y
              comercios en Chile.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={onExploreCatalog}
                className="h-12 px-6 bg-[#E11D48] hover:bg-[#BE123C] text-white text-sm sm:text-base font-semibold rounded-md inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0F172A]"
              >
                <span>Ver Catálogo de Productos</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onContactSales}
                className="h-12 px-6 bg-transparent hover:bg-white/10 text-white border border-white/40 hover:border-white text-sm sm:text-base font-semibold rounded-md inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0F172A]"
              >
                <Mail className="w-4 h-4" aria-hidden="true" />
                <span>Contactar a Ventas</span>
              </button>
            </div>

            {/* Direct Trust Facts Row */}
            <div className="mt-8 pt-6 border-t border-white/15 grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs sm:text-sm text-slate-300">
              <div>
                <p className="font-semibold text-white">Venta Mayorista</p>
                <p className="mt-0.5 text-slate-300">Cajas</p>
              </div>
              <div>
                <p className="font-semibold text-white">Emisión Tributaria</p>
                <p className="mt-0.5 text-slate-300">Afecto IVA 19% y Exento</p>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <p className="font-semibold text-white">Oficina Comercial</p>
                <p className="mt-0.5 text-slate-300">Huérfanos 1044, Of. 85</p>
              </div>
            </div>
          </div>

          {/* Institutional Brand & Operations Card */}
          <div className="lg:col-span-5 flex">
            <div className="w-full bg-white/[0.06] border border-white/15 rounded-xl p-6 sm:p-7 flex flex-col justify-between">
              <div>
                <div className="bg-white rounded-lg p-4 flex items-center justify-center border border-slate-200/80">
                  <img
                    src={LOGO_URL}
                    alt="Logo oficial Santamena"
                    referrerPolicy="no-referrer"
                    className="h-24 sm:h-28 w-auto object-contain"
                  />
                </div>

                <div className="mt-5 space-y-3.5 text-sm">
                  <div className="flex items-start gap-3">
                    <Building2 className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-white">Portal de Pedidos y Cotizaciones</p>
                      <p className="text-slate-300 text-xs mt-0.5 leading-relaxed">
                        Arma tu pedido en línea con cálculo inmediato de productos afectos y exentos de IVA.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-white">Despacho</p>
                      <p className="text-slate-300 text-xs mt-0.5 leading-relaxed">
                        Huérfanos 1044, Oficina 85, Santiago Centro · Coordinación directa vía{' '}
                        <a href="mailto:ventas@santamena.cl" className="underline hover:text-white">
                          ventas@santamena.cl
                        </a>
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <FileSpreadsheet className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-white">Atención a Comercios con RUT</p>
                      <p className="text-slate-300 text-xs mt-0.5 leading-relaxed">
                        Almacenes de barrio, minimarkets, botillerías y abastecedores institucionales.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-white/15 flex items-center gap-2 text-xs text-slate-300">
                <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" aria-hidden="true" />
                <span>
                  Venta de productos de tabaco restringida a mayores de 18 años (Ley N° 19.419).
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
