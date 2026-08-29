import React, { useState, useEffect, useCallback } from 'react';
import { Sparkles, Check, X, Calendar, Calculator } from 'lucide-react';
import { SimulatedExpense } from '../types/expense';
import { formatUYU, formatUSD, getUpcomingMonthsList } from '../utils/calculations';

interface ExpenseSimulatorProps {
  simulatedExpense: SimulatedExpense;
  onUpdateSimulated: (sim: SimulatedExpense) => void;
  onCommitSimulated: () => void;
  exchangeRate: number;
  isOpen: boolean;
  onClose: () => void;
}

export const ExpenseSimulator: React.FC<ExpenseSimulatorProps> = ({
  simulatedExpense,
  onUpdateSimulated,
  onCommitSimulated,
  exchangeRate,
  isOpen,
  onClose,
}) => {
  const [nombre, setNombre] = useState(simulatedExpense.nombre || 'Sofá nuevo');
  const [modoIngreso, setModoIngreso] = useState<'CUOTA' | 'TOTAL'>(simulatedExpense.modoIngreso || 'CUOTA');
  
  const [montoIngresado, setMontoIngresado] = useState<string>(
    simulatedExpense.monto > 0 
      ? String(simulatedExpense.modoIngreso === 'TOTAL' && simulatedExpense.montoTotal ? simulatedExpense.montoTotal : simulatedExpense.monto) 
      : '1099'
  );
  const [cuotas, setCuotas] = useState<number>(simulatedExpense.cuotas > 0 ? simulatedExpense.cuotas : 12);
  const [esDolar, setEsDolar] = useState<boolean>(simulatedExpense.esDolar);
  const [mesInicioOffset, setMesInicioOffset] = useState<number>(simulatedExpense.mesInicioOffset || 0);

  const upcomingMonths = getUpcomingMonthsList(24);

  const montoNum = parseFloat(montoIngresado) || 0;
  const cuotaCalculada = modoIngreso === 'TOTAL' ? (cuotas > 0 ? montoNum / cuotas : 0) : montoNum;
  const totalCalculado = modoIngreso === 'TOTAL' ? montoNum : cuotaCalculada * cuotas;

  const montoMensualUYU = esDolar ? cuotaCalculada * exchangeRate : cuotaCalculada;
  const montoTotalUYU = esDolar ? totalCalculado * exchangeRate : totalCalculado;

  // Actualizar simulación global continuamente cuando el panel está abierto
  const syncSimulatedState = useCallback(() => {
    const isValid = cuotaCalculada > 0 && cuotas > 0;
    onUpdateSimulated({
      id: 'sim-1',
      nombre: nombre.trim() || 'Nueva Compra Tentativa',
      monto: Number(cuotaCalculada.toFixed(2)),
      cuotas: Number(cuotas),
      esDolar,
      activo: isValid,
      mesInicioOffset,
      modoIngreso,
      montoTotal: Number(totalCalculado.toFixed(2))
    });
  }, [nombre, cuotaCalculada, cuotas, esDolar, mesInicioOffset, modoIngreso, totalCalculado, onUpdateSimulated]);

  // Ejecutar actualización cada vez que cambien los datos si el componente está abierto
  useEffect(() => {
    if (isOpen) {
      syncSimulatedState();
    }
  }, [isOpen, syncSimulatedState]);

  const handleClear = () => {
    onUpdateSimulated({
      id: 'sim-1',
      nombre: '',
      monto: 0,
      cuotas: 0,
      esDolar: false,
      activo: false,
      mesInicioOffset: 0,
      modoIngreso: 'CUOTA'
    });
    onClose();
  };

  const mesInicioSeleccionado = upcomingMonths[mesInicioOffset] || upcomingMonths[0];
  const mesFinIdx = Math.min(mesInicioOffset + cuotas - 1, upcomingMonths.length - 1);
  const mesFinSeleccionado = upcomingMonths[mesFinIdx];

  if (!isOpen && !simulatedExpense.activo) {
    return null;
  }

  return (
    <div className="bg-gradient-to-r from-amber-500/10 via-oca-500/10 to-amber-500/10 border-2 border-amber-400 dark:border-amber-600/60 rounded-3xl p-5 sm:p-6 mb-8 shadow-md relative overflow-hidden transition">
      
      {/* Decoración de fondo */}
      <div className="absolute -right-8 -top-8 w-32 h-32 bg-amber-400/10 rounded-full blur-2xl pointer-events-none" />

      {/* Header del Simulador */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 pb-4 border-b border-amber-200 dark:border-amber-900/60">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-500 text-white flex items-center justify-center shadow-md shadow-amber-500/30">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
              Simulador de Compra
              <span className="text-xs bg-amber-200 dark:bg-amber-900/80 text-amber-900 dark:text-amber-200 px-2.5 py-0.5 rounded-full font-bold">
                Activo
              </span>
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Evalúa una compra, elige en qué mes empezar a pagar y analiza si ingresar por cuota mensual o valor total.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end lg:self-center">
          <button
            onClick={handleClear}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl hover:bg-amber-200/50 dark:hover:bg-amber-900/40 transition"
            title="Cerrar y desactivar simulación"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Selector de Modo de Ingreso (Por Cuota vs Valor Total) */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 bg-white/70 dark:bg-slate-900/70 p-3 rounded-2xl border border-amber-200 dark:border-amber-800">
        <span className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
          <Calculator className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          ¿Cómo deseas calcular la compra?
        </span>
        <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-bold">
          <button
            type="button"
            onClick={() => {
              if (modoIngreso !== 'CUOTA') {
                setModoIngreso('CUOTA');
                setMontoIngresado(cuotaCalculada > 0 ? String(Number(cuotaCalculada.toFixed(2))) : '1099');
              }
            }}
            className={`px-3 py-1.5 rounded-lg transition ${
              modoIngreso === 'CUOTA' 
                ? 'bg-amber-500 text-white shadow-sm' 
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            1. Valor por Cuota
          </button>
          <button
            type="button"
            onClick={() => {
              if (modoIngreso !== 'TOTAL') {
                setModoIngreso('TOTAL');
                setMontoIngresado(totalCalculado > 0 ? String(Number(totalCalculado.toFixed(2))) : '13188');
              }
            }}
            className={`px-3 py-1.5 rounded-lg transition ${
              modoIngreso === 'TOTAL' 
                ? 'bg-amber-500 text-white shadow-sm' 
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            2. Valor Total del Artículo
          </button>
        </div>
      </div>

      {/* Controles del Simulador */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
        
        {/* 1. Nombre / Concepto */}
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
            Artículo / Concepto
          </label>
          <input
            type="text"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Ej. Sofá, TV 55 Pulgadas..."
            className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-700 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-none dark:text-white font-medium"
          />
        </div>

        {/* 2. Monto y Moneda */}
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
            {modoIngreso === 'CUOTA' ? 'Monto por Cuota Mensual *' : 'Valor Total del Artículo *'}
          </label>

          <div className="relative flex rounded-xl shadow-sm">
            <input
              type="number"
              min="1"
              step="any"
              value={montoIngresado}
              onChange={(e) => setMontoIngresado(e.target.value)}
              placeholder={modoIngreso === 'CUOTA' ? 'Ej. 1099' : 'Ej. 13188'}
              className="w-full pl-3 pr-20 py-2 text-sm font-black bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-700 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-none dark:text-white"
            />
            <div className="absolute inset-y-0 right-0 flex items-center pr-1.5">
              <button
                type="button"
                onClick={() => setEsDolar(!esDolar)}
                className={`px-2.5 py-1 text-xs font-black rounded-lg transition ${
                  esDolar 
                    ? 'bg-ocacyan-600 text-white' 
                    : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                }`}
              >
                {esDolar ? 'USD' : 'UYU'}
              </button>
            </div>
          </div>
        </div>

        {/* 3. Cantidad de Cuotas */}
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
            Cantidad de Cuotas: <span className="font-black text-amber-700 dark:text-amber-300">{cuotas}</span>
          </label>
          <div className="flex items-center gap-2">
            <input
              type="range"
              min="1"
              max="24"
              value={cuotas}
              onChange={(e) => setCuotas(Number(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer"
            />
            <input
              type="number"
              min="1"
              max="60"
              value={cuotas}
              onChange={(e) => setCuotas(Math.max(1, Number(e.target.value)))}
              className="w-14 px-2 py-1 text-xs text-center font-black bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-700 rounded-lg focus:outline-none dark:text-white"
            />
          </div>
        </div>

        {/* 4. Mes de Inicio del Primer Pago */}
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            Primer Pago en:
          </label>
          <select
            value={mesInicioOffset}
            onChange={(e) => setMesInicioOffset(Number(e.target.value))}
            className="w-full px-3 py-2 text-xs font-bold bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-700 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-none dark:text-white"
          >
            {upcomingMonths.map((m) => (
              <option key={m.offset} value={m.offset}>
                {m.offset === 0 ? `Este mes actual (${m.label})` : m.label}
              </option>
            ))}
          </select>
        </div>

      </div>

      {/* Tarjeta de Resumen & Impacto */}
      <div className="mt-4 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm border border-amber-300/80 dark:border-amber-800/80 rounded-2xl p-4 flex flex-col lg:flex-row items-center justify-between gap-4">
        
        <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-sm">
          
          {/* Cuota calculada */}
          <div>
            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Cuota mensual a pagar
            </div>
            <div className="text-base sm:text-lg font-black text-amber-700 dark:text-amber-300">
              {formatUYU(montoMensualUYU)} <span className="text-xs font-normal text-slate-500">/ mes ({cuotas} cuotas)</span>
              {esDolar && (
                <span className="text-xs text-ocacyan-600 dark:text-ocacyan-400 font-bold ml-1.5">
                  ({formatUSD(cuotaCalculada)})
                </span>
              )}
            </div>
          </div>

          <div className="h-8 w-px bg-amber-200 dark:bg-amber-800 hidden sm:block" />

          {/* Total Compra */}
          <div>
            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Total Compra
            </div>
            <div className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
              {formatUYU(montoTotalUYU)}
              {esDolar && (
                <span className="text-xs text-ocacyan-600 dark:text-ocacyan-400 font-bold ml-1.5">
                  ({formatUSD(totalCalculado)})
                </span>
              )}
            </div>
          </div>

          <div className="h-8 w-px bg-amber-200 dark:bg-amber-800 hidden sm:block" />

          {/* Período de pago */}
          <div>
            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Período de impacto
            </div>
            <div className="text-xs font-bold text-oca-700 dark:text-ocacyan-300">
              {mesInicioSeleccionado.label} ➔ {mesFinSeleccionado.label}
            </div>
          </div>

        </div>

        {/* Botón para consolidar en gasto real */}
        <div className="flex items-center gap-2 w-full lg:w-auto">
          <button
            type="button"
            onClick={onCommitSimulated}
            disabled={cuotaCalculada <= 0 || cuotas <= 0}
            className="w-full lg:w-auto px-5 py-2.5 text-xs sm:text-sm font-black bg-oca-600 hover:bg-oca-700 text-white rounded-xl shadow-md shadow-oca-600/30 transition flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Check className="w-4 h-4" />
            <span>Incorporar a mis gastos reales</span>
          </button>
        </div>

      </div>

    </div>
  );
};
