import { Expense } from '../types/expense';

const STORAGE_KEY_EXPENSES = 'calculador_cuotas_expenses';

export const INITIAL_SEED_EXPENSES: Expense[] = [
  { id: '1', nombre: 'MercadoPago 2', monto: 231, cuotas: 4, esDolar: false, tarjeta: 'MercadoPago', creadoEn: new Date().toISOString() },
  { id: '2', nombre: 'MercadoPago 3', monto: 305, cuotas: 2, esDolar: false, tarjeta: 'MercadoPago', creadoEn: new Date().toISOString() },
  { id: '3', nombre: 'MercadoPago 4', monto: 298, cuotas: 2, esDolar: false, tarjeta: 'MercadoPago', creadoEn: new Date().toISOString() },
  { id: '4', nombre: 'MercadoPago 5', monto: 330, cuotas: 1, esDolar: false, tarjeta: 'MercadoPago', creadoEn: new Date().toISOString() },
  { id: '5', nombre: 'Ibelars', monto: 1796, cuotas: 4, esDolar: false, tarjeta: 'Visa', creadoEn: new Date().toISOString() },
  { id: '6', nombre: 'paprik', monto: 316, cuotas: 3, esDolar: false, tarjeta: 'Mastercard', creadoEn: new Date().toISOString() },
  { id: '7', nombre: 'Google Workspace/Storage', monto: 2, cuotas: 10, esDolar: true, tarjeta: 'Visa', creadoEn: new Date().toISOString() },
  { id: '8', nombre: 'Apple iCloud/Services', monto: 2, cuotas: 10, esDolar: true, tarjeta: 'Visa', creadoEn: new Date().toISOString() },
  { id: '9', nombre: 'Préstamo', monto: 1275, cuotas: 10, esDolar: false, tarjeta: 'Banco', creadoEn: new Date().toISOString() },
];

export function loadExpenses(): Expense[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_EXPENSES);
    if (!raw) {
      // Si es la primera vez, cargamos los iniciales
      saveExpenses(INITIAL_SEED_EXPENSES);
      return INITIAL_SEED_EXPENSES;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
  } catch (err) {
    console.error('Error cargando gastos desde localStorage:', err);
  }
  return INITIAL_SEED_EXPENSES;
}

export function saveExpenses(expenses: Expense[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_EXPENSES, JSON.stringify(expenses));
  } catch (err) {
    console.error('Error guardando gastos en localStorage:', err);
  }
}

export interface BackupData {
  version: string;
  exportDate: string;
  gastos: Expense[];
}

export function exportToJson(expenses: Expense[]): void {
  const data: BackupData = {
    version: '1.0.0',
    exportDate: new Date().toISOString(),
    gastos: expenses
  };

  const jsonStr = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  const dateStr = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `calculador-cuotas-backup-${dateStr}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function parseJsonBackup(jsonString: string): Expense[] {
  const parsed = JSON.parse(jsonString);
  let list: any[] = [];
  
  if (Array.isArray(parsed)) {
    list = parsed;
  } else if (parsed && Array.isArray(parsed.gastos)) {
    list = parsed.gastos;
  } else {
    throw new Error('Formato de archivo inválido. Debe contener una lista de gastos.');
  }

  // Validación básica de campos
  return list.map((item, idx) => ({
    id: item.id || `imported-${Date.now()}-${idx}`,
    nombre: String(item.nombre || 'Gasto sin nombre'),
    monto: Number(item.monto) || 0,
    cuotas: Number(item.cuotas) || 1,
    esDolar: Boolean(item.esDolar),
    tarjeta: item.tarjeta ? String(item.tarjeta) : undefined,
    categoria: item.categoria ? String(item.categoria) : undefined,
    creadoEn: item.creadoEn || new Date().toISOString()
  }));
}
