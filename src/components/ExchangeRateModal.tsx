import React, { useState } from 'react';
import { X, DollarSign, RefreshCw, Check } from 'lucide-react';
import { ExchangeRateInfo } from '../types/expense';

interface ExchangeRateModalProps {
  isOpen: boolean;
  onClose: () => void;
  rateInfo: ExchangeRateInfo;
  onSaveCustomRate: (rate: number) => void;
  onRefreshLiveRate: () => void;
  isLoading: boolean;
}

export const ExchangeRateModal: React.FC<ExchangeRateModalProps> = ({
  isOpen,
  onClose,
  rateInfo,
  onSaveCustomRate,
  onRefreshLiveRate,
  isLoading,
}) => {
  const [customRate, setCustomRate] = useState<string>(String(rateInfo.rate));

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(customRate);
    if (val > 0) {
      onSaveCustomRate(val);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 relative">
        
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-oca-600 text-white flex items-center justify-center shadow-md shadow-oca-600/30">
              <DollarSign className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-900 dark:text-white">
                Cotización del Dólar
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Ajusta el valor de conversión USD a UYU en Uruguay
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="mt-5 space-y-4">
          
          <div className="p-3.5 bg-oca-50/60 dark:bg-oca-950/40 rounded-2xl border border-oca-200 dark:border-oca-800/60 text-xs space-y-1.5">
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">Origen de datos:</span>
              <span className="font-bold text-oca-700 dark:text-ocacyan-300">{rateInfo.source}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 dark:text-slate-400">Última actualización:</span>
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {new Date(rateInfo.lastUpdated).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
            {rateInfo.compra && rateInfo.venta && (
              <div className="flex justify-between pt-1 border-t border-oca-200 dark:border-oca-800/60">
                <span className="text-slate-500 dark:text-slate-400">Compra / Venta:</span>
                <span className="font-extrabold text-slate-800 dark:text-slate-200">
                  ${rateInfo.compra.toFixed(2)} / ${rateInfo.venta.toFixed(2)}
                </span>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              Valor de 1 USD en Pesos Uruguayos ($ UYU)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-slate-400">$</span>
              <input
                type="number"
                step="0.01"
                min="1"
                required
                value={customRate}
                onChange={(e) => setCustomRate(e.target.value)}
                className="w-full pl-8 pr-4 py-2.5 text-sm font-black bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-oca-500 focus:outline-none dark:text-white"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={onRefreshLiveRate}
              disabled={isLoading}
              className="text-xs font-bold text-oca-600 dark:text-ocacyan-400 hover:underline flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>Consultar en vivo</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-bold bg-oca-600 hover:bg-oca-700 text-white rounded-xl shadow-md shadow-oca-600/30 transition flex items-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                <span>Aplicar</span>
              </button>
            </div>
          </div>

        </form>

      </div>
    </div>
  );
};
