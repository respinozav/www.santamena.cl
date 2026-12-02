import React from 'react';
import { ExternalLink, Mail, MapPin, Search, X } from 'lucide-react';

export type ActiveCategoryFilter = string;

interface NavbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  activeCategory: ActiveCategoryFilter;
  onSelectCategory: (category: ActiveCategoryFilter) => void;
}

const LOGO_URL = '/assets/aistudio/Gemini_Generated_Image_1iqnj21iqnj21iqn_0ddfb6af.jpeg';

export const Navbar: React.FC<NavbarProps> = ({
  searchQuery,
  onSearchChange,
  activeCategory,
  onSelectCategory,
}) => {
  const handleCategoryClick = (cat: ActiveCategoryFilter) => {
    onSelectCategory(cat);
    const catalogEl = document.getElementById('catalogo');
    if (catalogEl) {
      catalogEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white border-b border-slate-200">
      {/* Slim Navy Top Utility Bar (hidden on narrow mobile to keep sticky chrome compact) */}
      <div className="hidden sm:block bg-[#0F172A] text-slate-200 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-8 flex items-center justify-between gap-6">
          <div className="flex items-center gap-4 min-w-0">
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0">
              <MapPin className="w-3.5 h-3.5 text-[#F43F5E]" aria-hidden="true" />
              Huérfanos 1044, Of. 85, Santiago
            </span>
            <span className="text-slate-600" aria-hidden="true">|</span>
            <a
              href="mailto:ventas@santamena.cl"
              className="inline-flex items-center gap-1.5 hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              <Mail className="w-3.5 h-3.5 text-[#F43F5E]" aria-hidden="true" />
              ventas@santamena.cl
            </a>
          </div>
          <div className="hidden md:flex items-center gap-4 text-slate-300 whitespace-nowrap shrink-0">
            <span>Atención Mayorista a Comercios</span>
            <span className="text-slate-600" aria-hidden="true">|</span>
            <a href="#nosotros" className="hover:text-white transition-colors">
              Sobre Santamena
            </a>
            <a href="#contacto" className="hover:text-white transition-colors">
              Contacto
            </a>
          </div>
        </div>
      </div>

      {/* Main White Sticky Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-6">
        {/* Brand Logo */}
        <a
          href="#inicio"
          className="flex items-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] rounded"
          aria-label="Santamena — Inicio"
        >
          <img
            src={LOGO_URL}
            alt="Santamena Distribuidora de Abarrotes y Tabacos"
            referrerPolicy="no-referrer"
            className="h-12 w-auto object-contain mix-blend-multiply"
          />
        </a>

        {/* Real-time Search Input (Desktop & Tablet) */}
        <div className="hidden md:flex flex-1 max-w-md relative">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Buscar producto por nombre..."
            aria-label="Buscar en el catálogo"
            className="w-full h-10 pl-10 pr-9 text-sm bg-[#F8FAFC] border border-slate-200 rounded-md text-[#0F172A] placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-[#1E3A8A] focus:ring-2 focus:ring-[#1E3A8A]/15 transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Limpiar búsqueda"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Quick Category Filter Controls */}
        <nav
          aria-label="Categorías del catálogo"
          className="hidden lg:flex items-center gap-1 p-1 bg-[#F8FAFC] border border-slate-200 rounded-md shrink-0"
        >
          {(
            [
              { id: 'todos', label: 'Todos' },
              { id: 'abarrotes', label: 'Abarrotes' },
              { id: 'tabacos', label: 'Tabacos' },
            ] as const
          ).map((item) => {
            const isActive = activeCategory === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleCategoryClick(item.id)}
                className={`px-3 py-1.5 text-sm font-medium rounded transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer ${
                  isActive
                    ? 'bg-[#0F172A] text-white'
                    : 'text-slate-600 hover:text-[#0F172A] hover:bg-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Primary Actions: Portal de Pedidos & Contact Link */}
        <div className="flex items-center gap-2 shrink-0">
          <a
            href="https://pedidos.santamena.cl"
            target="_blank"
            rel="noopener noreferrer"
            className="h-9 sm:h-10 px-3 sm:px-4 bg-[#0F172A] hover:bg-[#1E3A8A] text-white text-xs sm:text-sm font-semibold rounded-md inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E3A8A] focus-visible:ring-offset-2"
          >
            <span>Pedidos</span>
            <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          </a>
          <a
            href="#contacto"
            className="h-9 sm:h-10 px-3 sm:px-4 bg-[#E11D48] hover:bg-[#BE123C] active:bg-[#9F1239] text-white text-xs sm:text-sm font-semibold rounded-md inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E11D48] focus-visible:ring-offset-2"
          >
            <Mail className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" aria-hidden="true" />
            <span>Cotizar</span>
          </a>
        </div>
      </div>
    </header>
  );
};
