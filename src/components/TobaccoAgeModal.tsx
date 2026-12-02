import React, { useEffect } from 'react';
import { ShieldAlert, X } from 'lucide-react';

interface TobaccoAgeModalProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

const LOGO_URL = '/assets/aistudio/Gemini_Generated_Image_1iqnj21iqnj21iqn_0ddfb6af.jpeg';

export const TobaccoAgeModal: React.FC<TobaccoAgeModalProps> = ({
  isOpen,
  onConfirm,
  onCancel,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/75 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="age-gate-title"
    >
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden">
        {/* Top Navy Band */}
        <div className="bg-[#0F172A] px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-white text-sm font-semibold">
            <ShieldAlert className="w-4 h-4 text-[#F43F5E]" aria-hidden="true" />
            <span>Verificación Normativa (+18)</span>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Cerrar verificación"
            className="p-1 text-slate-300 hover:text-white rounded transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6">
          <div className="flex justify-center mb-4">
            <img
              src={LOGO_URL}
              alt="Santamena"
              referrerPolicy="no-referrer"
              className="h-16 w-auto object-contain mix-blend-multiply"
            />
          </div>

          <h2
            id="age-gate-title"
            className="text-xl font-bold text-[#0F172A] text-center text-balance"
          >
            Confirmación de Mayoría de Edad
          </h2>
          <p className="mt-3 text-sm text-slate-600 text-center leading-relaxed">
            De acuerdo con la legislación chilena vigente (<strong>Ley N° 19.419</strong> y{' '}
            <strong>Ley N° 20.660</strong>), el acceso al catálogo y comercialización mayorista
            de productos de tabaco está estrictamente restringido a personas mayores de{' '}
            <strong>18 años</strong> y comercios habilitados.
          </p>

          <div className="mt-5 p-3.5 bg-[#F8FAFC] border border-slate-200 rounded-lg text-xs text-slate-600 leading-relaxed">
            Al continuar, declaro ser mayor de 18 años y representar a un comercio o comprador
            autorizado. El despacho o retiro de tabacos requiere acreditación de edad e identidad.
          </div>

          <div className="mt-6 flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 h-11 px-4 border border-slate-300 hover:border-slate-400 hover:bg-slate-50 text-slate-700 text-sm font-semibold rounded-md transition-colors cursor-pointer"
            >
              Volver a Abarrotes
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className="flex-1 h-11 px-4 bg-[#E11D48] hover:bg-[#BE123C] text-white text-sm font-semibold rounded-md transition-colors cursor-pointer"
            >
              Soy mayor de 18 años
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
