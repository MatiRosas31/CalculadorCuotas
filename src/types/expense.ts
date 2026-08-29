export interface Expense {
  id: string;
  nombre: string;
  monto: number;          // Monto de la cuota mensual
  cuotas: number;         // Cuotas restantes
  esDolar: boolean;       // true = USD, false = UYU
  mesInicioOffset?: number; // 0 = este mes, 1 = próximo mes, etc.
  montoTotal?: number;    // Monto total de la compra (opcional)
  tarjeta?: string;       // Opcional: Ej. "OCA", "Visa", "Mastercard", "Efectivo"
  categoria?: string;     // Opcional: Ej. "Servicios", "Tecnología", "Hogar", "Préstamo"
  creadoEn: string;       // ISO Date string
}

export interface SimulatedExpense {
  id: string;
  nombre: string;
  monto: number;          // Monto de la cuota mensual
  cuotas: number;         // Cantidad de cuotas
  esDolar: boolean;
  activo: boolean;
  mesInicioOffset: number; // 0 = empieza este mes, 1 = mes siguiente, etc.
  modoIngreso?: 'CUOTA' | 'TOTAL'; // Si ingresó por cuota o por valor total
  montoTotal?: number;
}

export interface ExchangeRateInfo {
  rate: number;         // Valor de 1 USD en UYU
  compra?: number;
  venta?: number;
  lastUpdated: string;
  isManual: boolean;
  source: string;
}

export interface MonthExpenseItem {
  expenseId: string;
  nombre: string;
  montoOriginal: number;
  esDolar: boolean;
  montoUYU: number;
  montoUSD: number;
  cuotaNumero: number;  // Cuota X de Y
  cuotasTotales: number;
  esSimulado?: boolean;
}

export interface MonthProjection {
  index: number;
  nombreMes: string;     // Ej. "Septiembre"
  año: number;           // Ej. 2026
  etiquetaCompleta: string; // Ej. "Septiembre 2026"
  totalUYU: number;
  totalUSD: number;
  totalUYUSimulado: number;
  totalUSDSimulado: number;
  items: MonthExpenseItem[];
}

export interface ProjectionSummary {
  deudaTotalUYU: number;
  deudaTotalUSD: number;
  deudaTotalUYUSimulada: number;
  deudaTotalUSDSimulada: number;
  pagoMesActualUYU: number;
  pagoMesActualUSD: number;
  pagoMesActualUYUSimulado: number;
  pagoMesActualUSDSimulado: number;
  mesMayorGasto: string;
  montoMayorGastoUYU: number;
  mesMayorGastoSimulado: string;
  montoMayorGastoSimuladoUYU: number;
  mesesProyectados: MonthProjection[];
  maxCuotas: number;
}

export type CurrencyMode = 'UYU' | 'USD' | 'BOTH';
