import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  FileDown,
  LayoutGrid,
  Layers,
  Loader2,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import type { CatalogoProducto } from '../types/catalog';
import { generateCatalogPdf } from '../utils/catalogPdf';
import { ProductCard } from './ProductCard';

const ITEMS_PER_PAGE = 12;

function getPageNumbers(current: number, total: number): Array<number | 'ellipsis'> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages: Array<number | 'ellipsis'> = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (start > 2) pages.push('ellipsis');
  for (let p = start; p <= end; p++) pages.push(p);
  if (end < total - 1) pages.push('ellipsis');

  pages.push(total);
  return pages;
}

interface CatalogSectionProps {
  productos: CatalogoProducto[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  activeCategory: string;
  onSelectCategory: (category: string) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
}

export const CatalogSection: React.FC<CatalogSectionProps> = ({
  productos,
  loading,
  error,
  onRetry,
  activeCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
}) => {
  const [groupByCategory, setGroupByCategory] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [generatingPdf, setGeneratingPdf] = useState(false);

  const handleDownloadPdf = async () => {
    if (productos.length === 0 || generatingPdf) return;
    setGeneratingPdf(true);
    try {
      await generateCatalogPdf(productos);
    } finally {
      setGeneratingPdf(false);
    }
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [activeCategory, searchQuery, groupByCategory]);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of productos) {
      counts.set(p.categoria, (counts.get(p.categoria) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .sort(([a], [b]) => a.localeCompare(b, 'es'))
      .map(([nombre, count]) => ({ nombre, count }));
  }, [productos]);

  const visibleProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const catFilter = activeCategory.trim().toLowerCase();

    return productos.filter((p) => {
      if (catFilter && catFilter !== 'todos') {
        const prodCat = p.categoria.toLowerCase();
        if (prodCat !== catFilter && !prodCat.includes(catFilter)) {
          return false;
        }
      }
      if (q) {
        const matchesNombre = p.nombre.toLowerCase().includes(q);
        const matchesCategoria = p.categoria.toLowerCase().includes(q);
        if (!matchesNombre && !matchesCategoria) return false;
      }
      return true;
    });
  }, [productos, activeCategory, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(visibleProducts.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
  const paginatedProducts = useMemo(
    () => visibleProducts.slice(startIndex, startIndex + ITEMS_PER_PAGE),
    [visibleProducts, startIndex]
  );

  const groupedProducts = useMemo(() => {
    const groups = new Map<string, CatalogoProducto[]>();
    for (const p of paginatedProducts) {
      const list = groups.get(p.categoria);
      if (list) {
        list.push(p);
      } else {
        groups.set(p.categoria, [p]);
      }
    }
    return Array.from(groups.entries()).sort(([a], [b]) => a.localeCompare(b, 'es'));
  }, [paginatedProducts]);

  const handlePageChange = (page: number) => {
    const next = Math.max(1, Math.min(totalPages, page));
    setCurrentPage(next);
    const el = document.getElementById('catalogo');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleResetFilters = () => {
    onSelectCategory('todos');
    onSearchChange('');
  };

  return (
    <section id="catalogo" className="py-12 lg:py-16 bg-[#F8FAFC]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <p className="text-xs font-semibold text-[#1E3A8A] tracking-wide uppercase">
              Catálogo Público de Productos
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight">
              Productos Disponibles
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Explora nuestro surtido activo por categoría o busca directamente por nombre.
            </p>
          </div>
          <div className="text-sm text-slate-600 tabular-nums shrink-0">
            {visibleProducts.length === 0 ? (
              <>
                Mostrando <strong className="text-[#0F172A]">0</strong> productos
              </>
            ) : (
              <>
                Mostrando{' '}
                <strong className="text-[#0F172A]">
                  {startIndex + 1}–{Math.min(startIndex + ITEMS_PER_PAGE, visibleProducts.length)}
                </strong>{' '}
                de <strong className="text-[#0F172A]">{visibleProducts.length}</strong>{' '}
                {visibleProducts.length === 1 ? 'producto' : 'productos'}
              </>
            )}
          </div>
        </div>

        {/* Search & Grouping Controls */}
        <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 sm:max-w-md">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Buscar producto por nombre..."
              aria-label="Buscar producto por nombre"
              className="w-full h-10 pl-10 pr-9 text-sm bg-white border border-slate-200 rounded-lg text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#1E3A8A] focus:ring-2 focus:ring-[#1E3A8A]/15"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Borrar búsqueda"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={loading || productos.length === 0 || generatingPdf}
              className="h-10 px-4 text-sm font-semibold rounded-lg bg-[#E11D48] hover:bg-[#BE123C] disabled:opacity-50 disabled:pointer-events-none text-white inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {generatingPdf ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Generando PDF...</span>
                </>
              ) : (
                <>
                  <FileDown className="w-4 h-4" aria-hidden="true" />
                  <span>Descargar Catálogo PDF</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setGroupByCategory((prev) => !prev)}
              className={`h-10 px-4 text-sm font-medium rounded-lg border inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                groupByCategory
                  ? 'bg-[#0F172A] text-white border-[#0F172A]'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:text-[#0F172A]'
              }`}
            >
              {groupByCategory ? (
                <>
                  <LayoutGrid className="w-4 h-4" aria-hidden="true" />
                  <span>Vista en grilla</span>
                </>
              ) : (
                <>
                  <Layers className="w-4 h-4" aria-hidden="true" />
                  <span>Agrupar por categoría</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Category Filter Pills */}
        {categories.length > 0 && (
          <div
            className="mt-4 flex items-center gap-2 overflow-x-auto pb-2"
            role="tablist"
            aria-label="Filtrar catálogo por categoría"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeCategory === 'todos'}
              onClick={() => onSelectCategory('todos')}
              className={`h-9 px-3.5 text-sm font-semibold rounded-lg border inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeCategory === 'todos'
                  ? 'bg-[#0F172A] text-white border-[#0F172A]'
                  : 'bg-white text-slate-600 border-slate-200 hover:text-[#0F172A] hover:border-slate-300'
              }`}
            >
              <span>Todas</span>
              <span
                className={`text-xs font-mono tabular-nums ${
                  activeCategory === 'todos' ? 'text-slate-300' : 'text-slate-400'
                }`}
              >
                {productos.length}
              </span>
            </button>

            {categories.map((cat) => {
              const isActive =
                activeCategory.toLowerCase() === cat.nombre.toLowerCase() ||
                (activeCategory !== 'todos' &&
                  cat.nombre.toLowerCase().includes(activeCategory.toLowerCase()));
              return (
                <button
                  key={cat.nombre}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onSelectCategory(cat.nombre)}
                  className={`h-9 px-3.5 text-sm font-semibold rounded-lg border inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#1E3A8A] text-white border-[#1E3A8A]'
                      : 'bg-white text-slate-600 border-slate-200 hover:text-[#0F172A] hover:border-slate-300'
                  }`}
                >
                  <span>{cat.nombre}</span>
                  <span
                    className={`text-xs font-mono tabular-nums ${
                      isActive ? 'text-blue-200' : 'text-slate-400'
                    }`}
                  >
                    {cat.count}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Main Content States */}
        {loading ? (
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden animate-pulse"
              >
                <div className="aspect-[4/3] bg-slate-100" />
                <div className="p-4 space-y-2.5">
                  <div className="h-4 w-20 bg-slate-200 rounded-full" />
                  <div className="h-4 w-full bg-slate-200 rounded" />
                  <div className="h-4 w-2/3 bg-slate-200 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="mt-8 p-8 bg-white border border-slate-200 rounded-xl text-center">
            <p className="text-base font-semibold text-[#0F172A]">{error}</p>
            <button
              type="button"
              onClick={onRetry}
              className="mt-4 h-10 px-4 bg-[#0F172A] hover:bg-[#1E3A8A] text-white text-sm font-semibold rounded-lg inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Reintentar carga del catálogo
            </button>
          </div>
        ) : visibleProducts.length === 0 ? (
          <div className="mt-8 p-10 bg-white border border-slate-200 rounded-xl text-center">
            <p className="text-base font-bold text-[#0F172A]">
              No encontramos productos para tu búsqueda
            </p>
            <p className="mt-1 text-sm text-slate-600">
              Intenta con otro nombre o selecciona otra categoría.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-4 h-10 px-4 bg-[#0F172A] hover:bg-[#1E3A8A] text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
            >
              Limpiar filtros
            </button>
          </div>
        ) : (
          <>
            {groupByCategory ? (
              <div className="mt-6 space-y-10">
                {groupedProducts.map(([categoriaNombre, items]) => (
                  <div key={categoriaNombre}>
                    <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200">
                      <h3 className="text-lg font-bold text-[#0F172A]">{categoriaNombre}</h3>
                      <span className="text-xs font-mono font-semibold text-slate-500 tabular-nums">
                        {items.length} {items.length === 1 ? 'producto' : 'productos'}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
                      {items.map((producto) => (
                        <ProductCard key={producto.id} producto={producto} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
                {paginatedProducts.map((producto) => (
                  <ProductCard key={producto.id} producto={producto} />
                ))}
              </div>
            )}

            {totalPages > 1 && (
              <nav
                aria-label="Paginación del catálogo"
                className="mt-8 pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4"
              >
                <p className="text-xs sm:text-sm text-slate-600 tabular-nums">
                  Página <strong className="text-[#0F172A]">{safePage}</strong> de{' '}
                  <strong className="text-[#0F172A]">{totalPages}</strong>
                </p>

                <div className="flex flex-wrap items-center justify-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handlePageChange(safePage - 1)}
                    disabled={safePage <= 1}
                    className="h-9 px-3 text-sm font-medium rounded-lg border border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:text-[#0F172A] disabled:opacity-40 disabled:pointer-events-none inline-flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    <span>Anterior</span>
                  </button>

                  {getPageNumbers(safePage, totalPages).map((item, idx) =>
                    item === 'ellipsis' ? (
                      <span
                        key={`ellipsis-${idx}`}
                        className="w-9 h-9 inline-flex items-center justify-center text-sm text-slate-400 select-none"
                      >
                        ...
                      </span>
                    ) : (
                      <button
                        key={item}
                        type="button"
                        onClick={() => handlePageChange(item)}
                        aria-current={item === safePage ? 'page' : undefined}
                        className={`min-w-[36px] h-9 px-2.5 text-sm font-semibold rounded-lg border tabular-nums transition-colors cursor-pointer ${
                          item === safePage
                            ? 'bg-[#0F172A] text-white border-[#0F172A]'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:text-[#0F172A]'
                        }`}
                      >
                        {item}
                      </button>
                    )
                  )}

                  <button
                    type="button"
                    onClick={() => handlePageChange(safePage + 1)}
                    disabled={safePage >= totalPages}
                    className="h-9 px-3 text-sm font-medium rounded-lg border border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:text-[#0F172A] disabled:opacity-40 disabled:pointer-events-none inline-flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <span>Siguiente</span>
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </nav>
            )}
          </>
        )}
      </div>
    </section>
  );
};
