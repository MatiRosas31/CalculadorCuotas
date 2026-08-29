import React from 'react';
import { CreditCard, Calendar, TrendingDown, Layers, ArrowUpRight } from 'lucide-react';
import { CurrencyMode, ProjectionSummary, SimulatedExpense } from '../types/expense';
import { formatUYU, formatUSD } from '../utils/calculations';

interface SummaryCardsProps {
  summary: ProjectionSummary;
  currencyMode: CurrencyMode;
  simulatedExpense: SimulatedExpense;
}

export const SummaryCards: React.FC<SummaryCardsProps> = ({
  summary,
  currencyMode,
  simulatedExpense,
}) => {
  const isSimActive = simulatedExpense.activo && simulatedExpense.monto > 0 && simulatedExpense.cuotas > 0;

  const currentMonth = summary.mesesProyectados[0];
  const nextMonth = summary.mesesProyectados[1];

  const diffMesSiguienteUYU = nextMonth ? nextMonth.totalUYU - (currentMonth?.totalUYU || 0) : 0;
  const diffSimDeudaUYU = summary.deudaTotalUYUSimulada - summary.deudaTotalUYU;
  const diffSimMesUYU = summary.pagoMesActualUYUSimulado - summary.pagoMesActualUYU;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      
      {/* 1. Deuda Total - Estilo Tarjeta OCA Azul */}
      <div className="relative overflow-hidden bg-gradient-to-br from-oca-800 via-oca-600 to-ocacyan-600 text-white rounded-3xl p-5 shadow-lg border border-white/10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-black uppercase tracking-wider text-ocacyan-200">
              Deuda Total
            </span>
            <span className="text-[9px] bg-white/20 text-white px-1.5 py-0.5 rounded font-bold">
              OCA
            </span>
          </div>
          <div className="p-2 bg-white/10 rounded-2xl backdrop-blur-sm">
            <CreditCard className="w-4 h-4 text-white" />
          </div>
        </div>

        <div className="mt-3">
          {(currencyMode === 'UYU' || currencyMode === 'BOTH') && (
            <div className="text-2xl sm:text-3xl font-black tracking-tight">
              {formatUYU(isSimActive ? summary.deudaTotalUYUSimulada : summary.deudaTotalUYU)}
            </div>
          )}
          {(currencyMode === 'USD' || currencyMode === 'BOTH') && (
            <div className={`font-bold ${currencyMode === 'USD' ? 'text-2xl sm:text-3xl' : 'text-sm text-ocacyan-100 mt-0.5'}`}>
              {formatUSD(isSimActive ? summary.deudaTotalUSDSimulada : summary.deudaTotalUSD)}
            </div>
          )}
        </div>

        {isSimActive && diffSimDeudaUYU > 0 ? (
          <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-900 bg-amber-300 font-bold px-2.5 py-1 rounded-xl shadow-sm">
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>Simulación: +{formatUYU(diffSimDeudaUYU)}</span>
          </div>
        ) : (
          <div className="mt-3 flex items-center gap-1 text-[11px] text-white/80">
            <span>Suma de todas las cuotas pendientes</span>
          </div>
        )}
      </div>

      {/* 2. Pago Este Mes */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 shadow-sm border border-slate-200 dark:border-slate-800 transition hover:shadow-md">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-oca-600 dark:text-ocacyan-400">
            {currentMonth ? currentMonth.etiquetaCompleta : 'Este Mes'}
          </span>
          <div className="p-2 bg-oca-50 dark:bg-oca-950/60 rounded-2xl text-oca-600 dark:text-ocacyan-400">
            <Calendar className="w-4 h-4" />
          </div>
        </div>

        <div className="mt-3">
          {(currencyMode === 'UYU' || currencyMode === 'BOTH') && (
            <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              {formatUYU(isSimActive ? summary.pagoMesActualUYUSimulado : summary.pagoMesActualUYU)}
            </div>
          )}
          {(currencyMode === 'USD' || currencyMode === 'BOTH') && (
            <div className={`font-semibold ${currencyMode === 'USD' ? 'text-2xl sm:text-3xl text-slate-900 dark:text-white' : 'text-sm text-slate-500 dark:text-slate-400 mt-0.5'}`}>
              {formatUSD(isSimActive ? summary.pagoMesActualUSDSimulado : summary.pagoMesActualUSD)}
            </div>
          )}
        </div>

        {isSimActive && diffSimMesUYU > 0 ? (
          <div className="mt-3 flex items-center gap-1.5 text-xs text-amber-900 dark:text-amber-200 bg-amber-100 dark:bg-amber-950/60 font-semibold px-2.5 py-1 rounded-xl">
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>+{formatUYU(diffSimMesUYU)} con simulación</span>
          </div>
        ) : (
          <div className="mt-3 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
            <span>{currentMonth?.items.length || 0} gastos a pagar este mes</span>
          </div>
        )}
      </div>

      {/* 3. Próximo Mes */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 shadow-sm border border-slate-200 dark:border-slate-800 transition hover:shadow-md">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            {nextMonth ? nextMonth.etiquetaCompleta : 'Próximo Mes'}
          </span>
          <div className="p-2 bg-ocacyan-50 dark:bg-ocacyan-950/60 rounded-2xl text-ocacyan-600 dark:text-ocacyan-400">
            <TrendingDown className="w-4 h-4" />
          </div>
        </div>

        <div className="mt-3">
          {(currencyMode === 'UYU' || currencyMode === 'BOTH') && (
            <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              {formatUYU(nextMonth?.totalUYU || 0)}
            </div>
          )}
          {(currencyMode === 'USD' || currencyMode === 'BOTH') && (
            <div className={`font-semibold ${currencyMode === 'USD' ? 'text-2xl sm:text-3xl text-slate-900 dark:text-white' : 'text-sm text-slate-500 dark:text-slate-400 mt-0.5'}`}>
              {formatUSD(nextMonth?.totalUSD || 0)}
            </div>
          )}
        </div>

        <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          {diffMesSiguienteUYU < 0 ? (
            <span className="text-oca-600 dark:text-ocacyan-400 font-bold">
              Baja {formatUYU(Math.abs(diffMesSiguienteUYU))} vs este mes
            </span>
          ) : diffMesSiguienteUYU > 0 ? (
            <span className="text-rose-600 dark:text-rose-400 font-bold">
              Sube {formatUYU(diffMesSiguienteUYU)} vs este mes
            </span>
          ) : (
            <span>Mismo total que este mes</span>
          )}
        </div>
      </div>

      {/* 4. Duración / Máximo de Cuotas */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 shadow-sm border border-slate-200 dark:border-slate-800 transition hover:shadow-md">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            Horizonte de Pago
          </span>
          <div className="p-2 bg-slate-100 dark:bg-slate-800 rounded-2xl text-oca-600 dark:text-ocacyan-400">
            <Layers className="w-4 h-4" />
          </div>
        </div>

        <div className="mt-3">
          <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            {summary.maxCuotas} {summary.maxCuotas === 1 ? 'mes' : 'meses'}
          </div>
          <div className="text-sm text-slate-500 dark:text-slate-400 mt-0.5 font-medium">
            Hasta {summary.mesesProyectados[summary.mesesProyectados.length - 1]?.etiquetaCompleta || '-'}
          </div>
        </div>

        <div className="mt-3 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 truncate">
          <span>Pico: {summary.mesMayorGasto} ({formatUYU(summary.montoMayorGastoUYU)})</span>
        </div>
      </div>

    </div>
  );
};
