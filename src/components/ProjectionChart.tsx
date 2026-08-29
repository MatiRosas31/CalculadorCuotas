import React, { useState } from 'react';
import { MonthProjection, CurrencyMode, SimulatedExpense } from '../types/expense';
import { formatUYU, formatUSD } from '../utils/calculations';
import { Activity } from 'lucide-react';

interface ProjectionChartProps {
  projections: MonthProjection[];
  currencyMode?: CurrencyMode;
  simulatedExpense: SimulatedExpense;
}

export const ProjectionChart: React.FC<ProjectionChartProps> = ({
  projections,
  simulatedExpense,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const isSimActive = simulatedExpense.activo;

  if (!projections || projections.length === 0) {
    return null;
  }

  // Dimensiones del canvas SVG
  const chartHeight = 240;
  const paddingLeft = 65;
  const paddingRight = 35;
  const paddingTop = 30;
  const paddingBottom = 45;

  const widthPerMonth = 75;
  const totalSvgWidth = Math.max(
    paddingLeft + paddingRight + (projections.length - 1) * widthPerMonth,
    640
  );

  const innerWidth = totalSvgWidth - paddingLeft - paddingRight;
  const innerHeight = chartHeight - paddingTop - paddingBottom;

  // Calcular valor máximo de Y (empezando desde 0)
  const rawMax = Math.max(
    ...projections.map(p => Math.max(p.totalUYU, isSimActive ? p.totalUYUSimulado : 0)),
    1000
  );

  // Redondear el máximo hacia arriba para que las etiquetas del eje Y sean limpias (ej. múltiplos de 1000 o 5000)
  const step = rawMax > 20000 ? 5000 : (rawMax > 5000 ? 2000 : 1000);
  const maxY = Math.ceil((rawMax * 1.15) / step) * step;

  // Funciones de coordenadas X e Y
  const getX = (index: number) => {
    if (projections.length <= 1) return paddingLeft + innerWidth / 2;
    return paddingLeft + (index / (projections.length - 1)) * innerWidth;
  };

  const getY = (val: number) => {
    return paddingTop + innerHeight - (val / maxY) * innerHeight;
  };

  // Construir paths para la línea de gastos actuales
  const pointsActual = projections.map((p, i) => ({
    x: getX(i),
    y: getY(p.totalUYU),
    val: p.totalUYU,
    data: p
  }));

  const pathDActual = pointsActual.reduce((acc, pt, i) => {
    return i === 0 ? `M ${pt.x},${pt.y}` : `${acc} L ${pt.x},${pt.y}`;
  }, '');

  const areaDActual = pointsActual.length > 0
    ? `${pathDActual} L ${pointsActual[pointsActual.length - 1].x},${paddingTop + innerHeight} L ${pointsActual[0].x},${paddingTop + innerHeight} Z`
    : '';

  // Construir paths para la línea de simulación
  const pointsSim = projections.map((p, i) => ({
    x: getX(i),
    y: getY(isSimActive ? p.totalUYUSimulado : p.totalUYU),
    val: isSimActive ? p.totalUYUSimulado : p.totalUYU,
    data: p
  }));

  const pathDSim = pointsSim.reduce((acc, pt, i) => {
    return i === 0 ? `M ${pt.x},${pt.y}` : `${acc} L ${pt.x},${pt.y}`;
  }, '');

  const areaDSim = pointsSim.length > 0 && isSimActive
    ? `${pathDSim} L ${pointsSim[pointsSim.length - 1].x},${paddingTop + innerHeight} L ${pointsSim[0].x},${paddingTop + innerHeight} Z`
    : '';

  // Generar 4 marcas en el eje Y (0, 33%, 66%, 100%)
  const yTicks = [0, maxY * 0.33, maxY * 0.66, maxY];

  const activePoint = hoveredIdx !== null ? projections[hoveredIdx] : null;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 shadow-sm border border-slate-200 dark:border-slate-800">
      
      {/* Header del Gráfico */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-oca-50 dark:bg-oca-950/60 rounded-2xl text-oca-600 dark:text-ocacyan-400">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
              Curva de Descenso y Trayectoria de Pagos
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Gráfico de líneas con trayectoria mes a mes y comparación de impacto de simulación
            </p>
          </div>
        </div>

        {/* Leyenda interactiva */}
        <div className="flex items-center gap-4 text-xs font-bold text-slate-600 dark:text-slate-300">
          <div className="flex items-center gap-2">
            <span className="w-4 h-1.5 rounded-full bg-oca-600 shadow-sm" />
            <span>Gastos Actuales</span>
          </div>
          {isSimActive && (
            <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400">
              <span className="w-4 h-1.5 rounded-full bg-amber-500 shadow-sm" />
              <span>Con Simulación</span>
            </div>
          )}
        </div>
      </div>

      {/* Tooltip Detallado del Mes seleccionado */}
      {activePoint && (
        <div className="mb-4 p-3.5 bg-slate-900 text-white rounded-2xl text-xs shadow-xl flex flex-wrap items-center justify-between gap-3 animate-fade-in border border-slate-700">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-ocacyan-400 animate-pulse" />
            <span className="font-extrabold text-sm text-ocacyan-300">
              {activePoint.etiquetaCompleta}
            </span>
            <span className="text-slate-400 text-[11px]">
              ({activePoint.items.length} {activePoint.items.length === 1 ? 'gasto' : 'gastos'})
            </span>
          </div>

          <div className="flex items-center gap-4 font-bold">
            <div>
              <span className="text-slate-400 text-[10px] uppercase mr-1.5">Gasto Real:</span>
              <span className="text-white">{formatUYU(activePoint.totalUYU)}</span>
              <span className="text-slate-400 font-normal ml-1 text-[11px]">({formatUSD(activePoint.totalUSD)})</span>
            </div>

            {isSimActive && (
              <div className="pl-4 border-l border-slate-700 text-amber-300">
                <span className="text-amber-400/80 text-[10px] uppercase mr-1.5">Con Simulación:</span>
                <span>{formatUYU(activePoint.totalUYUSimulado)}</span>
                {activePoint.totalUYUSimulado > activePoint.totalUYU && (
                  <span className="ml-1 text-[11px] bg-amber-400 text-slate-900 px-1.5 py-0.2 rounded font-black">
                    +{formatUYU(activePoint.totalUYUSimulado - activePoint.totalUYU)}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Contenedor del Gráfico SVG con Scroll Horizontal en pantallas pequeñas */}
      <div className="relative overflow-x-auto pb-2">
        <svg
          viewBox={`0 0 ${totalSvgWidth} ${chartHeight}`}
          className="w-full h-auto min-w-[580px] select-none"
        >
          <defs>
            {/* Gradiente para área de gastos actuales (Azul OCA) */}
            <linearGradient id="areaGradActual" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0057B8" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#0057B8" stopOpacity="0.0" />
            </linearGradient>

            {/* Gradiente para área de simulación (Ámbar) */}
            <linearGradient id="areaGradSim" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.0" />
            </linearGradient>

            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor="#0057B8" floodOpacity="0.3" />
            </filter>
          </defs>

          {/* Líneas de cuadrícula horizontales y etiquetas del Eje Y */}
          {yTicks.map((val, idx) => {
            const y = getY(val);
            return (
              <g key={`ytick-${idx}`}>
                <line
                  x1={paddingLeft}
                  y1={y}
                  x2={totalSvgWidth - paddingRight}
                  y2={y}
                  stroke="currentColor"
                  strokeDasharray="4 4"
                  className="text-slate-200 dark:text-slate-800"
                  strokeWidth="1"
                />
                <text
                  x={paddingLeft - 10}
                  y={y + 4}
                  textAnchor="end"
                  className="text-[10px] font-bold fill-slate-400 dark:fill-slate-500"
                >
                  {formatUYU(val, true)}
                </text>
              </g>
            );
          })}

          {/* Área sombreada de simulación */}
          {isSimActive && areaDSim && (
            <path d={areaDSim} fill="url(#areaGradSim)" />
          )}

          {/* Área sombreada de gastos reales */}
          {areaDActual && (
            <path d={areaDActual} fill="url(#areaGradActual)" />
          )}

          {/* Línea de Simulación (Ámbar) */}
          {isSimActive && pathDSim && (
            <path
              d={pathDSim}
              fill="none"
              stroke="#f59e0b"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="6 4"
            />
          )}

          {/* Línea de Gastos Actuales (Azul OCA) */}
          {pathDActual && (
            <path
              d={pathDActual}
              fill="none"
              stroke="#0057B8"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              filter="url(#glow)"
            />
          )}

          {/* Puntos y Columnas Interactivas para cada Mes */}
          {projections.map((p, idx) => {
            const x = getX(idx);
            const yActual = getY(p.totalUYU);
            const ySim = getY(isSimActive ? p.totalUYUSimulado : p.totalUYU);
            const isHovered = hoveredIdx === idx;

            return (
              <g
                key={`point-group-${idx}`}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
              >
                {/* Zona de hover vertical transparente */}
                <rect
                  x={x - widthPerMonth / 2}
                  y={paddingTop}
                  width={widthPerMonth}
                  height={innerHeight}
                  fill="transparent"
                />

                {/* Línea vertical resaltada al pasar el cursor */}
                {isHovered && (
                  <line
                    x1={x}
                    y1={paddingTop}
                    x2={x}
                    y2={paddingTop + innerHeight}
                    stroke="#00A3E0"
                    strokeWidth="1.5"
                    strokeDasharray="3 3"
                  />
                )}

                {/* Punto Simulado (si aplica) */}
                {isSimActive && (
                  <circle
                    cx={x}
                    cy={ySim}
                    r={isHovered ? 6 : 4}
                    fill="#f59e0b"
                    stroke="#ffffff"
                    strokeWidth="2"
                    className="transition-all duration-150"
                  />
                )}

                {/* Punto Real (Azul OCA) */}
                <circle
                  cx={x}
                  cy={yActual}
                  r={isHovered ? 7 : 5}
                  fill="#0057B8"
                  stroke="#ffffff"
                  strokeWidth="2.5"
                  className="transition-all duration-150"
                />

                {/* Etiqueta del Mes en el Eje X */}
                <text
                  x={x}
                  y={chartHeight - 16}
                  textAnchor="middle"
                  className={`text-[11px] font-bold transition-colors ${
                    isHovered 
                      ? 'fill-oca-600 dark:fill-ocacyan-400 font-black' 
                      : idx === 0 
                        ? 'fill-oca-600 dark:fill-ocacyan-400 font-extrabold' 
                        : 'fill-slate-600 dark:fill-slate-400'
                  }`}
                >
                  {p.nombreMes.slice(0, 3)}
                </text>
                <text
                  x={x}
                  y={chartHeight - 4}
                  textAnchor="middle"
                  className="text-[9px] font-semibold fill-slate-400"
                >
                  {p.año.toString().slice(-2)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

    </div>
  );
};
