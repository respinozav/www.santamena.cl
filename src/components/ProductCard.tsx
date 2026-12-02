import React, { useState } from 'react';
import { Package } from 'lucide-react';
import type { CatalogoProducto } from '../types/catalog';

interface ProductCardProps {
  producto: CatalogoProducto;
}

export const ProductCard: React.FC<ProductCardProps> = ({ producto }) => {
  const [imageError, setImageError] = useState(false);
  const hasImage = Boolean(producto.imagen && producto.imagen.trim().length > 0 && !imageError);

  return (
    <article className="group bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col transition-all duration-150 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md">
      <div className="relative w-full aspect-[4/3] bg-[#F8FAFC] border-b border-slate-100 overflow-hidden flex items-center justify-center">
        {hasImage ? (
          <img
            src={`data:image/jpeg;base64,${producto.imagen}`}
            alt={producto.nombre}
            loading="lazy"
            onError={() => setImageError(true)}
            className="w-full h-full object-contain p-3 transition-transform duration-200 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex flex-col items-center justify-center gap-2 text-slate-400 select-none p-4">
            <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center">
              <Package className="w-6 h-6 text-slate-400" aria-hidden="true" />
            </div>
            <span className="text-xs font-medium text-slate-400">Sin imagen disponible</span>
          </div>
        )}
      </div>

      <div className="p-4 flex flex-col gap-1.5 flex-1">
        <span className="inline-flex items-center self-start px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-[#1E3A8A]">
          {producto.categoria}
        </span>
        <h3 className="text-[15px] font-bold text-[#0F172A] leading-snug line-clamp-2">
          {producto.nombre}
        </h3>
      </div>
    </article>
  );
};
