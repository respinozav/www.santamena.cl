import React from 'react';

const WHATSAPP_NUMBER = '56962447350';
const WHATSAPP_MESSAGE = encodeURIComponent('Hola Santamena, necesito cotizar.');
const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${WHATSAPP_MESSAGE}`;

export const WhatsAppFloat: React.FC = () => {
  return (
    <a
      href={WHATSAPP_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="¿Necesitas cotizar? Escríbenos por WhatsApp"
      className="fixed bottom-5 right-5 z-50 group flex items-center gap-3 focus-visible:outline-none"
    >
      {/* Speech-bubble cloud label */}
      <span className="relative bg-white text-[#0F172A] text-xs font-medium px-3 py-1.5 rounded-full border border-slate-200 shadow-md transition-transform duration-150 group-hover:-translate-x-0.5 whitespace-nowrap">
        ¿Necesitas cotizar?
        <span
          aria-hidden="true"
          className="absolute top-1/2 -right-1 -translate-y-1/2 w-2.5 h-2.5 bg-white border-r border-t border-slate-200 rotate-45"
        />
      </span>

      {/* Round WhatsApp circular button */}
      <span className="w-14 h-14 rounded-full bg-[#25D366] group-hover:bg-[#1EBE5D] text-white shadow-lg shadow-emerald-950/20 flex items-center justify-center transition-transform duration-150 group-hover:scale-105 group-focus-visible:ring-2 group-focus-visible:ring-[#25D366] group-focus-visible:ring-offset-2 shrink-0">
        <svg
          viewBox="0 0 32 32"
          className="w-7 h-7 fill-current"
          aria-hidden="true"
        >
          <path d="M16.004 3.2c-7.07 0-12.8 5.73-12.8 12.8 0 2.256.59 4.458 1.71 6.398L3.1 29.02l6.79-1.78a12.75 12.75 0 0 0 6.114 1.56h.005c7.068 0 12.798-5.73 12.798-12.8 0-3.42-1.332-6.635-3.75-9.053A12.717 12.717 0 0 0 16.004 3.2Zm7.45 18.21c-.314.883-1.832 1.69-2.54 1.797-.648.097-1.468.138-2.37-.15-.546-.173-1.246-.404-2.144-.79-3.77-1.628-6.23-5.43-6.418-5.68-.188-.25-1.532-2.038-1.532-3.888 0-1.85.97-2.76 1.314-3.136.344-.376.752-.47 1.003-.47.25 0 .502.002.722.013.232.011.542-.088.848.647.314.753 1.066 2.6 1.16 2.788.094.188.157.408.031.658-.125.25-.188.408-.376.627-.188.22-.396.49-.565.658-.188.188-.384.392-.165.768.22.376.976 1.61 2.096 2.608 1.44 1.284 2.654 1.682 3.03 1.87.376.188.596.157.815-.094.22-.25.94-1.097 1.191-1.473.25-.376.501-.313.846-.188.344.125 2.192 1.034 2.568 1.222.376.188.627.282.721.439.094.157.094.909-.22 1.792Z" />
        </svg>
      </span>
    </a>
  );
};
