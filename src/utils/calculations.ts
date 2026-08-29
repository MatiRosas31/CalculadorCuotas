import { Expense, MonthExpenseItem, MonthProjection, ProjectionSummary, SimulatedExpense } from '../types/expense';

export const MESES_NOMBRES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

/**
 * Obtiene la lista de los próximos N nombres de meses con su año a partir de la fecha actual.
 */
export function getUpcomingMonthsList(count: number = 24, startOffset: number = 0): { offset: number; label: string; shortLabel: string; monthName: string; year: number }[] {
  const currentDate = new Date();
  const currentMonthIdx = currentDate.getMonth();
  const currentYear = currentDate.getFullYear();

  const list = [];
  for (let i = 0; i < count; i++) {
    const targetIdx = (currentMonthIdx + startOffset + i) % 12;
    const yearOffset = Math.floor((currentMonthIdx + startOffset + i) / 12);
    const targetYear = currentYear + yearOffset;
    const monthName = MESES_NOMBRES[targetIdx];
    list.push({
      offset: i,
      label: `${monthName} ${targetYear}`,
      shortLabel: `${monthName.slice(0, 3)} ${targetYear.toString().slice(-2)}`,
      monthName,
      year: targetYear
    });
  }
  return list;
}

/**
 * Calcula la proyección mensual, matriz de pagos y resumen de deuda.
 */
export function calculateProjection(
  expenses: Expense[],
  exchangeRate: number,
  simulated?: SimulatedExpense | null,
  startMonthOffset: number = 0
): ProjectionSummary {
  const currentDate = new Date();
  const currentMonthIdx = currentDate.getMonth();
  const currentYear = currentDate.getFullYear();

  // Filtrar gastos válidos con cuotas > 0
  const validExpenses = expenses.filter(e => e.cuotas > 0 && e.monto > 0);
  
  // Buscar cuotas máximas considerando offsets
  let maxHorizonte = 0;
  for (const exp of validExpenses) {
    const expStart = exp.mesInicioOffset || 0;
    const expEnd = expStart + exp.cuotas;
    if (expEnd > maxHorizonte) maxHorizonte = expEnd;
  }

  const isSimActive = simulated && simulated.activo && simulated.monto > 0 && simulated.cuotas > 0;
  const simStart = isSimActive ? (simulated.mesInicioOffset || 0) : 0;
  
  if (isSimActive) {
    const simEnd = simStart + simulated.cuotas;
    if (simEnd > maxHorizonte) {
      maxHorizonte = simEnd;
    }
  }

  const totalMonthsToProject = Math.max(maxHorizonte, 1);

  const mesesProyectados: MonthProjection[] = [];
  let deudaTotalUYU = 0;
  let deudaTotalUSD = 0;
  let deudaTotalUYUSimulada = 0;
  let deudaTotalUSDSimulada = 0;

  let mayorGastoMesMonto = 0;
  let mayorGastoMesNombre = '-';
  let mayorGastoSimMonto = 0;
  let mayorGastoSimNombre = '-';

  for (let c = 0; c < totalMonthsToProject; c++) {
    const targetMonthIndex = (currentMonthIdx + startMonthOffset + c) % 12;
    const yearOffset = Math.floor((currentMonthIdx + startMonthOffset + c) / 12);
    const targetYear = currentYear + yearOffset;
    const monthName = MESES_NOMBRES[targetMonthIndex];
    const fullLabel = `${monthName} ${targetYear}`;

    let mesTotalUYU = 0;
    let mesTotalUSD = 0;
    let mesTotalUYUSim = 0;
    let mesTotalUSDSim = 0;

    const items: MonthExpenseItem[] = [];

    // Sumar gastos reales
    for (const exp of validExpenses) {
      const expStartOffset = exp.mesInicioOffset || 0;
      if (c >= expStartOffset && c < expStartOffset + exp.cuotas) {
        const montoUYU = exp.esDolar ? exp.monto * exchangeRate : exp.monto;
        const montoUSD = exp.esDolar ? exp.monto : (exchangeRate > 0 ? exp.monto / exchangeRate : 0);

        mesTotalUYU += montoUYU;
        mesTotalUSD += montoUSD;
        mesTotalUYUSim += montoUYU;
        mesTotalUSDSim += montoUSD;

        const cuotaIndex = (c - expStartOffset) + 1;

        items.push({
          expenseId: exp.id,
          nombre: exp.nombre,
          montoOriginal: exp.monto,
          esDolar: exp.esDolar,
          montoUYU,
          montoUSD,
          cuotaNumero: cuotaIndex,
          cuotasTotales: exp.cuotas,
          esSimulado: false
        });
      }
    }

    // Sumar gasto simulado si corresponde según su mesInicioOffset
    if (isSimActive && c >= simStart && c < simStart + simulated.cuotas) {
      const simMontoUYU = simulated.esDolar ? simulated.monto * exchangeRate : simulated.monto;
      const simMontoUSD = simulated.esDolar ? simulated.monto : (exchangeRate > 0 ? simulated.monto / exchangeRate : 0);

      mesTotalUYUSim += simMontoUYU;
      mesTotalUSDSim += simMontoUSD;

      const simCuotaIndex = (c - simStart) + 1;

      items.push({
        expenseId: 'simulated',
        nombre: `[Simulación] ${simulated.nombre || 'Nuevo Gasto'}`,
        montoOriginal: simulated.monto,
        esDolar: simulated.esDolar,
        montoUYU: simMontoUYU,
        montoUSD: simMontoUSD,
        cuotaNumero: simCuotaIndex,
        cuotasTotales: simulated.cuotas,
        esSimulado: true
      });
    }

    mesesProyectados.push({
      index: c,
      nombreMes: monthName,
      año: targetYear,
      etiquetaCompleta: fullLabel,
      totalUYU: mesTotalUYU,
      totalUSD: mesTotalUSD,
      totalUYUSimulado: mesTotalUYUSim,
      totalUSDSimulado: mesTotalUSDSim,
      items
    });

    deudaTotalUYU += mesTotalUYU;
    deudaTotalUSD += mesTotalUSD;
    deudaTotalUYUSimulada += mesTotalUYUSim;
    deudaTotalUSDSimulada += mesTotalUSDSim;

    if (mesTotalUYU > mayorGastoMesMonto) {
      mayorGastoMesMonto = mesTotalUYU;
      mayorGastoMesNombre = fullLabel;
    }

    if (mesTotalUYUSim > mayorGastoSimMonto) {
      mayorGastoSimMonto = mesTotalUYUSim;
      mayorGastoSimNombre = fullLabel;
    }
  }

  const pagoMesActualUYU = mesesProyectados[0]?.totalUYU || 0;
  const pagoMesActualUSD = mesesProyectados[0]?.totalUSD || 0;
  const pagoMesActualUYUSimulado = mesesProyectados[0]?.totalUYUSimulado || 0;
  const pagoMesActualUSDSimulado = mesesProyectados[0]?.totalUSDSimulado || 0;

  return {
    deudaTotalUYU,
    deudaTotalUSD,
    deudaTotalUYUSimulada,
    deudaTotalUSDSimulada,
    pagoMesActualUYU,
    pagoMesActualUSD,
    pagoMesActualUYUSimulado,
    pagoMesActualUSDSimulado,
    mesMayorGasto: mayorGastoMesNombre,
    montoMayorGastoUYU: mayorGastoMesMonto,
    mesMayorGastoSimulado: mayorGastoSimNombre,
    montoMayorGastoSimuladoUYU: mayorGastoSimMonto,
    mesesProyectados,
    maxCuotas: totalMonthsToProject
  };
}

/**
 * Formateo numérico en moneda uruguaya / dólares
 */
export function formatUYU(amount: number, compact: boolean = false): string {
  if (compact) {
    if (Math.abs(amount) >= 1000000) return `$ ${(amount / 1000000).toFixed(1)}M`;
    if (Math.abs(amount) >= 10000) return `$ ${(amount / 1000).toFixed(1)}k`;
  }
  return new Intl.NumberFormat('es-UY', {
    style: 'currency',
    currency: 'UYU',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount).replace('UYU', '$');
}

export function formatUSD(amount: number, compact: boolean = false): string {
  if (compact) {
    if (Math.abs(amount) >= 1000000) return `US$ ${(amount / 1000000).toFixed(1)}M`;
    if (Math.abs(amount) >= 10000) return `US$ ${(amount / 1000).toFixed(1)}k`;
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount).replace('$', 'US$ ');
}
