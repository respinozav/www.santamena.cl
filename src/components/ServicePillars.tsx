import React from 'react';
import { Boxes, ClipboardCheck, MapPin, TrendingDown } from 'lucide-react';

const PILLARS = [
  {
    icon: Boxes,
    title: 'Stock Permanente en Abarrotes y Tabacos',
    description:
      'Disponibilidad continua en productos de alta rotación para evitar quiebres de góndola en tu comercio.',
  },
  {
    icon: TrendingDown,
    title: 'Precios Mayoristas Competitivos',
    description:
      'Estructura de precios por caja, manga y cartón pensada para proteger la rentabilidad de almacenes y minimarkets.',
  },
  {
    icon: ClipboardCheck,
    title: 'Atención Personalizada y Pedidos Ágiles',
    description:
      'Cotiza en línea en segundos y recibe confirmación directa de nuestro equipo comercial en ventas@santamena.cl.',
  },
  {
    icon: MapPin,
    title: 'Ubicación Estratégica en Santiago Centro',
    description:
      'Oficina central y coordinación de retiros en Huérfanos 1044, Oficina 85, con cobertura a comercios.',
  },
];

export const ServicePillars: React.FC = () => {
  return (
    <section aria-label="Pilares de servicio mayorista" className="bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="p-5 bg-[#F8FAFC] border border-slate-200 rounded-lg flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-md bg-[#0F172A] text-white flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h2 className="text-base font-bold text-[#0F172A] leading-snug">
                    {pillar.title}
                  </h2>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
