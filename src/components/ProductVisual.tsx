import React from 'react';
import type { Producto } from '../types/catalog';

interface ProductVisualProps {
  producto: Producto;
}

export const ProductVisual: React.FC<ProductVisualProps> = ({ producto }) => {
  const { visual_type, accent_hex, marca, codigo_interno, formato, es_exento_iva } = producto;

  return (
    <div className="relative w-full aspect-[4/3] bg-[#F8FAFC] border-b border-slate-200/80 overflow-hidden flex items-center justify-center p-4 select-none">
      {/* Subtle architectural catalog background grid */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.45]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, #CBD5E1 1px, transparent 0)',
          backgroundSize: '18px 18px',
        }}
      />

      {/* Top quiet typographic spec line */}
      <div className="absolute top-3 left-3.5 right-3.5 flex items-center justify-between text-[11px] font-mono text-slate-500">
        <span>{codigo_interno}</span>
        <span>{es_exento_iva ? 'EXENTO +18' : 'IVA 19%'}</span>
      </div>

      {/* Bespoke Studio Packaging SVG per wholesale type */}
      <div className="relative z-10 flex items-center justify-center w-full h-full pt-3 pb-4">
        {visual_type === 'aceite' && (
          <svg viewBox="0 0 180 120" className="w-40 h-28 drop-shadow-sm" aria-hidden="true">
            {/* Case outline */}
            <rect x="20" y="34" width="140" height="74" rx="6" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
            {/* 3 wholesale oil bottles */}
            {[42, 78, 114].map((x) => (
              <g key={x} transform={`translate(${x}, 14)`}>
                <rect x="8" y="0" width="8" height="6" rx="1.5" fill={accent_hex} />
                <path d="M6 6 L18 6 L22 18 L22 76 C22 79 20 81 17 81 L7 81 C4 81 2 79 2 76 L2 18 Z" fill="#FEF3C7" stroke={accent_hex} strokeWidth="1.5" />
                <rect x="3" y="32" width="18" height="24" rx="1" fill={accent_hex} />
                <rect x="6" y="38" width="12" height="3" rx="1" fill="#FFFFFF" opacity="0.9" />
                <rect x="6" y="44" width="9" height="2" rx="1" fill="#FFFFFF" opacity="0.65" />
              </g>
            ))}
          </svg>
        )}

        {(visual_type === 'arroz' || visual_type === 'azucar' || visual_type === 'harina') && (
          <svg viewBox="0 0 180 120" className="w-40 h-28 drop-shadow-sm" aria-hidden="true">
            {/* Wholesale bale / manga */}
            <rect x="26" y="24" width="128" height="82" rx="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
            <rect x="34" y="32" width="52" height="66" rx="4" fill="#F8FAFC" stroke={accent_hex} strokeWidth="1.5" />
            <rect x="94" y="32" width="52" height="66" rx="4" fill="#F8FAFC" stroke={accent_hex} strokeWidth="1.5" />
            <rect x="34" y="48" width="52" height="24" fill={accent_hex} />
            <rect x="94" y="48" width="52" height="24" fill={accent_hex} opacity="0.88" />
            <text x="60" y="63" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="700" fontFamily="sans-serif">
              1 KG
            </text>
            <text x="120" y="63" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="700" fontFamily="sans-serif">
              × 10 U
            </text>
          </svg>
        )}

        {visual_type === 'pastas' && (
          <svg viewBox="0 0 180 120" className="w-40 h-28 drop-shadow-sm" aria-hidden="true">
            <rect x="20" y="28" width="140" height="76" rx="6" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
            {[32, 72, 112].map((x) => (
              <g key={x} transform={`translate(${x}, 36)`}>
                <rect x="0" y="0" width="34" height="60" rx="3" fill="#FFF7ED" stroke={accent_hex} strokeWidth="1.5" />
                <line x1="8" y1="8" x2="8" y2="52" stroke="#F59E0B" strokeWidth="1.5" opacity="0.6" />
                <line x1="13" y1="8" x2="13" y2="52" stroke="#F59E0B" strokeWidth="1.5" opacity="0.6" />
                <line x1="18" y1="8" x2="18" y2="52" stroke="#F59E0B" strokeWidth="1.5" opacity="0.6" />
                <line x1="23" y1="8" x2="23" y2="52" stroke="#F59E0B" strokeWidth="1.5" opacity="0.6" />
                <rect x="0" y="20" width="34" height="18" fill={accent_hex} />
                <rect x="6" y="27" width="22" height="3.5" rx="1" fill="#FFFFFF" />
              </g>
            ))}
          </svg>
        )}

        {visual_type === 'conserva' && (
          <svg viewBox="0 0 180 120" className="w-40 h-28 drop-shadow-sm" aria-hidden="true">
            <rect x="24" y="34" width="132" height="70" rx="6" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
            {[46, 94].map((cx) => (
              <g key={cx}>
                <ellipse cx={cx + 20} cy="48" rx="22" ry="8" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.2" />
                <path d={`M ${cx - 2} 48 L ${cx - 2} 84 A 22 8 0 0 0 ${cx + 42} 84 L ${cx + 42} 48`} fill={accent_hex} />
                <ellipse cx={cx + 20} cy="48" rx="22" ry="8" fill="#F1F5F9" stroke="#94A3B8" strokeWidth="1.2" />
                <rect x={cx + 6} y="62" width="28" height="10" rx="1.5" fill="#FFFFFF" opacity="0.92" />
              </g>
            ))}
          </svg>
        )}

        {visual_type === 'salsa' && (
          <svg viewBox="0 0 180 120" className="w-40 h-28 drop-shadow-sm" aria-hidden="true">
            <rect x="24" y="26" width="132" height="78" rx="6" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
            {[38, 76, 114].map((x) => (
              <g key={x} transform={`translate(${x}, 34)`}>
                <path d="M4 0 L24 0 L28 62 L0 62 Z" fill={accent_hex} rx="3" />
                <circle cx="14" cy="28" r="8" fill="#FFFFFF" opacity="0.92" />
                <rect x="6" y="44" width="16" height="4" rx="1" fill="#FFFFFF" opacity="0.8" />
              </g>
            ))}
          </svg>
        )}

        {(visual_type === 'bebida' || visual_type === 'jugo') && (
          <svg viewBox="0 0 180 120" className="w-40 h-28 drop-shadow-sm" aria-hidden="true">
            <rect x="22" y="38" width="136" height="68" rx="6" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
            {[40, 74, 108].map((x) => (
              <g key={x} transform={`translate(${x}, 14)`}>
                <rect x="11" y="0" width="10" height="6" rx="1.5" fill="#0F172A" />
                <path d="M9 6 L23 6 L28 24 L28 80 C28 83 26 85 23 85 L9 85 C6 85 4 83 4 80 L4 24 Z" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="1.4" />
                <rect x="4" y="34" width="24" height="26" fill={accent_hex} />
                <rect x="8" y="43" width="16" height="4" rx="1" fill="#FFFFFF" />
                <rect x="10" y="50" width="12" height="2.5" rx="1" fill="#FFFFFF" opacity="0.7" />
              </g>
            ))}
          </svg>
        )}

        {visual_type === 'cafe' && (
          <svg viewBox="0 0 180 120" className="w-40 h-28 drop-shadow-sm" aria-hidden="true">
            <rect x="28" y="28" width="124" height="76" rx="6" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
            {[46, 98].map((x) => (
              <g key={x} transform={`translate(${x}, 22)`}>
                <rect x="4" y="0" width="28" height="10" rx="2" fill="#E11D48" />
                <rect x="0" y="10" width="36" height="64" rx="5" fill={accent_hex} />
                <rect x="3" y="26" width="30" height="24" rx="2" fill="#FFFFFF" opacity="0.95" />
                <rect x="8" y="34" width="20" height="4" rx="1" fill="#0F172A" />
                <rect x="10" y="41" width="16" height="2.5" rx="1" fill={accent_hex} />
              </g>
            ))}
          </svg>
        )}

        {(visual_type === 'tabaco_carton' || visual_type === 'tabaco_display') && (
          <svg viewBox="0 0 180 120" className="w-44 h-28 drop-shadow-sm" aria-hidden="true">
            {/* Wholesale Cigarette Carton Box */}
            <rect x="16" y="32" width="148" height="58" rx="4" fill="#0F172A" stroke="#1E293B" strokeWidth="1.5" />
            <rect x="16" y="32" width="148" height="18" rx="4" fill={accent_hex} />
            <rect x="26" y="58" width="64" height="22" rx="2" fill="#FFFFFF" opacity="0.95" />
            <text x="58" y="72" textAnchor="middle" fill="#0F172A" fontSize="8" fontWeight="700" fontFamily="monospace">
              {visual_type === 'tabaco_carton' ? 'CARTÓN ×10' : 'DISPLAY ×5'}
            </text>
            <rect x="102" y="58" width="52" height="22" rx="2" fill="#1E293B" stroke="#475569" strokeWidth="1" />
            <text x="128" y="72" textAnchor="middle" fill="#F8FAFC" fontSize="8" fontWeight="600" fontFamily="monospace">
              LEY +18
            </text>
          </svg>
        )}
      </div>

      {/* Bottom brand & wholesale format strip */}
      <div className="absolute bottom-2.5 left-3.5 right-3.5 flex items-center justify-between text-[11px] text-slate-600">
        <span className="font-semibold text-[#0F172A] truncate max-w-[48%]">{marca}</span>
        <span className="truncate max-w-[50%] text-right text-slate-500">{formato}</span>
      </div>
    </div>
  );
};
