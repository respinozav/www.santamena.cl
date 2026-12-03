import React from 'react';
import { Mail, MapPin, MessageCircle, ShieldAlert } from 'lucide-react';
import type { ActiveCategoryFilter } from './Navbar';

interface FooterProps {
  onSelectCategory: (category: ActiveCategoryFilter) => void;
}

const LOGO_URL = '/assets/aistudio/Gemini_Generated_Image_1iqnj21iqnj21iqn_0ddfb6af.jpeg';

export const Footer: React.FC<FooterProps> = ({ onSelectCategory }) => {
  const handleNavCategory = (cat: ActiveCategoryFilter) => {
    onSelectCategory(cat);
    const catalogEl = document.getElementById('catalogo');
    if (catalogEl) {
      catalogEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <footer className="bg-[#0F172A] text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10">
          {/* Brand Column */}
          <div className="md:col-span-4 space-y-4">
            <div className="inline-block bg-white rounded-md px-3.5 py-2">
              <img
                src={LOGO_URL}
                alt="Santamena — Distribuidora de Abarrotes y Tabacos"
                referrerPolicy="no-referrer"
                className="h-14 w-auto object-contain"
              />
            </div>
            <p className="text-sm text-slate-300 leading-relaxed max-w-sm">
              <strong>Santamena</strong> — Distribuidora Mayorista de Abarrotes y Tabacos.
              Abastecimiento confiable para almacenes, minimarkets, botillerías y comercios.
            </p>
          </div>

          {/* Quick Category Links */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="text-sm font-bold text-white">Catálogo y Secciones</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => handleNavCategory('todos')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Catálogo Completo
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNavCategory('abarrotes')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Abarrotes Mayoristas
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNavCategory('tabacos')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Tabacos (+18)
                </button>
              </li>
              <li>
                <a href="#nosotros" className="hover:text-white transition-colors">
                  Sobre Santamena
                </a>
              </li>
              <li>
                <a href="#contacto" className="hover:text-white transition-colors">
                  Contacto Comercial
                </a>
              </li>
            </ul>
          </div>

          {/* Contact & Legal Notice */}
          <div className="md:col-span-5 space-y-4">
            <h3 className="text-sm font-bold text-white">Contacto Comercial</h3>
            <div className="space-y-2.5 text-sm">
              <p className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#F43F5E] shrink-0 mt-0.5" aria-hidden="true" />
                <span>Huérfanos 1044, Oficina 85, Santiago Centro, Chile.</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#F43F5E] shrink-0" aria-hidden="true" />
                <a href="mailto:ventas@santamena.cl" className="hover:text-white underline">
                  ventas@santamena.cl
                </a>
              </p>
              <p className="flex items-center gap-2.5">
                <MessageCircle className="w-4 h-4 text-[#25D366] shrink-0" aria-hidden="true" />
                <a
                  href="https://wa.me/56962447350"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white underline"
                >
                  +56 9 6244 7350
                </a>
              </p>
            </div>

            <div className="p-3.5 bg-white/[0.04] border border-white/10 rounded-md flex items-start gap-2.5 text-xs text-slate-300 leading-relaxed">
              <ShieldAlert className="w-4 h-4 text-[#F43F5E] shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                <strong>Advertencia Legal (Chile):</strong> Prohibida la venta de productos de
                tabaco a menores de 18 años conforme a la Ley N° 19.419 y Ley N° 20.660. Fumar es
                perjudicial para la salud.
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Mandatory RAEV Credit */}
        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <p>© {new Date().getFullYear()} Santamena — www.santamena.cl. Todos los derechos reservados.</p>
          <p>
            <a
              href="https://www.raevsi.cl/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              Desarrollado por RAEV Soluciones Informáticas
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
};
