import React, { useState } from 'react';
import { MonthProjection, CurrencyMode, SimulatedExpense } from '../types/expense';
import { formatUYU, formatUSD } from '../utils/calculations';
import { Calendar, ChevronDown, ChevronUp, Sparkles, CreditCard } from 'lucide-react';

interface MonthlyBreakdownProps {
  projections: MonthProjection[];
  currencyMode: CurrencyMode;
  simulatedExpense: SimulatedExpense;
}

export const MonthlyBreakdown: React.FC<MonthlyBreakdownProps> = ({
  projections,
  currencyMode,
  simulatedExpense,
}) => {
  const [expandedMonthIdx, setExpandedMonthIdx] = useState<number | null>(0);
  const isSimActive = simulatedExpense.activo;

  const toggleMonth = (idx: number) => {
    setExpandedMonthIdx(prev => prev === idx ? null : idx);
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 shadow-sm border border-slate-200 dark:border-slate-800">
      
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-oca-50 dark:bg-oca-950/60 rounded-2xl text-oca-600 dark:text-ocacyan-400">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
              Desglose y Detalle Mes a Mes
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Haz clic en cada mes para ver qué compras y cuotas componen el total
            </p>
          </div>
        </div>

        <div className="text-xs text-slate-400 font-bold">
          {projections.length} {projections.length === 1 ? 'período' : 'períodos'}
        </div>
      </div>

      {/* Grid de Meses */}
      <div className="space-y-3">
        {projections.map((mes) => {
          const isExpanded = expandedMonthIdx === mes.index;
          const displayTotalUYU = isSimActive ? mes.totalUYUSimulado : mes.totalUYU;
          const displayTotalUSD = isSimActive ? mes.totalUSDSimulado : mes.totalUSD;
          const isFirstMonth = mes.index === 0;

          return (
            <div
              key={mes.index}
              className={`rounded-2xl border transition-all overflow-hidden ${
                isFirstMonth 
                  ? 'border-oca-200 dark:border-oca-800/60 bg-oca-50/40 dark:bg-oca-950/20' 
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30'
              }`}
            >
              {/* Encabezado del Mes clickeable */}
              <button
                type="button"
                onClick={() => toggleMonth(mes.index)}
                className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-100/60 dark:hover:bg-slate-800/60 transition"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-black text-xs ${
                    isFirstMonth 
                      ? 'bg-oca-600 text-white shadow-sm shadow-oca-600/30' 
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                  }`}>
                    {mes.index + 1}
                  </div>

                  <div>
                    <div className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                      {mes.etiquetaCompleta}
                      {isFirstMonth && (
                        <span className="text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 bg-oca-100 text-oca-800 dark:bg-oca-900/80 dark:text-ocacyan-300 rounded-full">
                          Actual
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {mes.items.length} {mes.items.length === 1 ? 'gasto' : 'gastos'} en este mes
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    {(currencyMode === 'UYU' || currencyMode === 'BOTH') && (
                      <div className="font-black text-sm sm:text-base text-slate-900 dark:text-white">
                        {formatUYU(displayTotalUYU)}
                      </div>
                    )}
                    {(currencyMode === 'USD' || currencyMode === 'BOTH') && (
                      <div className={`font-semibold ${currencyMode === 'USD' ? 'text-sm sm:text-base font-extrabold text-slate-900 dark:text-white' : 'text-xs text-slate-500 dark:text-slate-400'}`}>
                        {formatUSD(displayTotalUSD)}
                      </div>
                    )}
                  </div>

                  <div className="text-slate-400">
                    {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                  </div>
                </div>
              </button>

              {/* Detalle desplegable de gastos de ese mes */}
              {isExpanded && (
                <div className="px-4 sm:px-5 pb-4 pt-1 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60">
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {mes.items.map((item, iIdx) => (
                      <div
                        key={`${item.expenseId}-${iIdx}`}
                        className={`py-2.5 flex items-center justify-between text-xs sm:text-sm gap-2 ${
                          item.esSimulado 
                            ? 'bg-amber-50/80 dark:bg-amber-950/40 -mx-3 px-3 rounded-xl border border-amber-200 dark:border-amber-900/60 my-1' 
                            : ''
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          {item.esSimulado ? (
                            <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
                          ) : (
                            <CreditCard className="w-3.5 h-3.5 text-oca-600 dark:text-ocacyan-400 shrink-0" />
                          )}
                          <div className="truncate font-semibold text-slate-800 dark:text-slate-200">
                            {item.nombre}
                          </div>
                          <span className="text-[11px] text-slate-400 shrink-0">
                            (Cuota {item.cuotaNumero} de {item.cuotasTotales})
                          </span>
                        </div>

                        <div className="text-right shrink-0 flex items-center gap-2">
                          {item.esDolar ? (
                            <div>
                              <span className="font-extrabold text-slate-900 dark:text-white">
                                {formatUYU(item.montoUYU)}
                              </span>
                              <span className="ml-1.5 text-xs text-ocacyan-600 dark:text-ocacyan-400 font-bold">
                                ({formatUSD(item.montoUSD)})
                              </span>
                            </div>
                          ) : (
                            <div>
                              <span className="font-extrabold text-slate-900 dark:text-white">
                                {formatUYU(item.montoUYU)}
                              </span>
                              {currencyMode === 'USD' && (
                                <span className="ml-1.5 text-xs text-slate-400 font-medium">
                                  ({formatUSD(item.montoUSD)})
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}

                    {mes.items.length === 0 && (
                      <div className="py-4 text-center text-xs text-slate-400">
                        No hay pagos programados para este mes 🎉
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

    </div>
  );
};
