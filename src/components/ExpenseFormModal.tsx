import React, { useState, useEffect } from 'react';
import { X, Plus, Save, Calendar } from 'lucide-react';
import { Expense } from '../types/expense';
import { formatUYU, formatUSD, getUpcomingMonthsList } from '../utils/calculations';

interface ExpenseFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: Omit<Expense, 'id' | 'creadoEn'>) => void;
  editingExpense?: Expense | null;
  exchangeRate: number;
}

const TARJETAS_SUGERIDAS = ['OCA', 'OCA Blue', 'MercadoPago', 'Visa Santander', 'Visa Itaú', 'Mastercard', 'BROU', 'Líder', 'Efectivo'];
const CATEGORIAS_SUGERIDAS = ['Tecnología', 'Hogar', 'Préstamo', 'Suscripción', 'Ropa', 'Supermercado', 'Viaje', 'Otros'];

export const ExpenseFormModal: React.FC<ExpenseFormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingExpense,
  exchangeRate,
}) => {
  const [nombre, setNombre] = useState('');
  const [modoIngreso, setModoIngreso] = useState<'CUOTA' | 'TOTAL'>('CUOTA');
  const [monto, setMonto] = useState<string>('');
  const [cuotas, setCuotas] = useState<number>(1);
  const [esDolar, setEsDolar] = useState<boolean>(false);
  const [tarjeta, setTarjeta] = useState<string>('OCA');
  const [categoria, setCategoria] = useState<string>('Tecnología');
  const [mesInicioOffset, setMesInicioOffset] = useState<number>(0);

  const upcomingMonths = getUpcomingMonthsList(18);

  useEffect(() => {
    if (editingExpense) {
      setNombre(editingExpense.nombre);
      setMonto(String(editingExpense.monto));
      setCuotas(editingExpense.cuotas);
      setEsDolar(editingExpense.esDolar);
      setTarjeta(editingExpense.tarjeta || 'OCA');
      setCategoria(editingExpense.categoria || 'Otros');
      setMesInicioOffset(editingExpense.mesInicioOffset || 0);
      setModoIngreso('CUOTA');
    } else {
      setNombre('');
      setMonto('');
      setCuotas(1);
      setEsDolar(false);
      setTarjeta('OCA');
      setCategoria('Tecnología');
      setMesInicioOffset(0);
      setModoIngreso('CUOTA');
    }
  }, [editingExpense, isOpen]);

  if (!isOpen) return null;

  const montoNum = parseFloat(monto) || 0;
  const cuotaMensual = modoIngreso === 'TOTAL' ? (cuotas > 0 ? montoNum / cuotas : 0) : montoNum;
  const totalGasto = modoIngreso === 'TOTAL' ? montoNum : cuotaMensual * cuotas;
  const totalUYU = esDolar ? totalGasto * exchangeRate : totalGasto;
  const cuotaUYU = esDolar ? cuotaMensual * exchangeRate : cuotaMensual;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim() || cuotaMensual <= 0 || cuotas <= 0) return;

    onSave({
      nombre: nombre.trim(),
      monto: Number(cuotaMensual.toFixed(2)),
      cuotas: Number(cuotas),
      esDolar,
      mesInicioOffset,
      tarjeta: tarjeta.trim() || undefined,
      categoria: categoria.trim() || undefined,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 relative max-h-[90vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-oca-600 text-white flex items-center justify-center shadow-md shadow-oca-600/30">
              {editingExpense ? <Save className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-900 dark:text-white">
                {editingExpense ? 'Editar Gasto' : 'Nuevo Gasto en Cuotas'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {editingExpense ? 'Modifica los datos del gasto seleccionado' : 'Ingresa la compra o servicio y cuántas cuotas le quedan'}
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

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          
          {/* Nombre / Concepto */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Nombre / Descripción *
            </label>
            <input
              type="text"
              required
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej. OCA Supermercado, Lavarropas, Vuelo..."
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-oca-500 focus:outline-none dark:text-white"
            />
          </div>

          {/* Modo de ingreso del monto */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                {modoIngreso === 'CUOTA' ? 'Monto por Cuota Mensual *' : 'Monto Total de la Compra *'}
              </label>
              <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                <button
                  type="button"
                  onClick={() => setModoIngreso('CUOTA')}
                  className={`px-2.5 py-0.5 rounded-lg transition ${modoIngreso === 'CUOTA' ? 'bg-oca-600 text-white font-bold' : 'hover:bg-slate-200 dark:hover:bg-slate-700'}`}
                >
                  Por cuota
                </button>
                <button
                  type="button"
                  onClick={() => setModoIngreso('TOTAL')}
                  className={`px-2.5 py-0.5 rounded-lg transition ${modoIngreso === 'TOTAL' ? 'bg-oca-600 text-white font-bold' : 'hover:bg-slate-200 dark:hover:bg-slate-700'}`}
                >
                  Total dividido
                </button>
              </div>
            </div>

            <div className="relative flex rounded-xl">
              <input
                type="number"
                step="any"
                min="0.01"
                required
                value={monto}
                onChange={(e) => setMonto(e.target.value)}
                placeholder={modoIngreso === 'CUOTA' ? 'Ej. 1275' : 'Ej. 15300'}
                className="w-full pl-3.5 pr-24 py-2.5 text-sm bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-oca-500 focus:outline-none dark:text-white"
              />
              <div className="absolute inset-y-0 right-0 flex items-center pr-1.5">
                <button
                  type="button"
                  onClick={() => setEsDolar(!esDolar)}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition shadow-sm ${
                    esDolar 
                      ? 'bg-ocacyan-600 text-white shadow-ocacyan-600/30' 
                      : 'bg-oca-100 text-oca-800 dark:bg-oca-900 dark:text-ocacyan-300'
                  }`}
                >
                  {esDolar ? 'US$ USD' : '$ UYU'}
                </button>
              </div>
            </div>
          </div>

          {/* Cuotas restantes */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Cuotas Restantes *
              </label>
              <span className="text-xs font-extrabold text-oca-600 dark:text-ocacyan-400">
                {cuotas} {cuotas === 1 ? 'cuota' : 'cuotas'}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min="1"
                max="36"
                value={cuotas}
                onChange={(e) => setCuotas(Number(e.target.value))}
                className="w-full accent-oca-600 cursor-pointer"
              />
              <input
                type="number"
                min="1"
                max="120"
                value={cuotas}
                onChange={(e) => setCuotas(Math.max(1, Number(e.target.value)))}
                className="w-16 px-2 py-1.5 text-center font-black text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none dark:text-white"
              />
            </div>
          </div>

          {/* Primer Pago en (Mes de Inicio) */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-oca-600 dark:text-ocacyan-400" />
              Primer Pago en:
            </label>
            <select
              value={mesInicioOffset}
              onChange={(e) => setMesInicioOffset(Number(e.target.value))}
              className="w-full px-3 py-2 text-xs font-bold bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-oca-500 focus:outline-none dark:text-white"
            >
              {upcomingMonths.map((m) => (
                <option key={m.offset} value={m.offset}>
                  {m.offset === 0 ? `Este mes actual (${m.label})` : m.label}
                </option>
              ))}
            </select>
          </div>

          {/* Tarjeta / Banco */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Tarjeta / Origen (Opcional)
              </label>
              <input
                type="text"
                list="tarjetas-list"
                value={tarjeta}
                onChange={(e) => setTarjeta(e.target.value)}
                placeholder="Ej. OCA, Visa, Master..."
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-oca-500 focus:outline-none dark:text-white"
              />
              <datalist id="tarjetas-list">
                {TARJETAS_SUGERIDAS.map(t => <option key={t} value={t} />)}
              </datalist>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Categoría (Opcional)
              </label>
              <input
                type="text"
                list="categorias-list"
                value={categoria}
                onChange={(e) => setCategoria(e.target.value)}
                placeholder="Ej. Tecnología, Hogar..."
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-oca-500 focus:outline-none dark:text-white"
              />
              <datalist id="categorias-list">
                {CATEGORIAS_SUGERIDAS.map(c => <option key={c} value={c} />)}
              </datalist>
            </div>
          </div>

          {/* Preview del cálculo */}
          {cuotaMensual > 0 && (
            <div className="bg-oca-50/60 dark:bg-oca-950/40 rounded-2xl p-3.5 border border-oca-200 dark:border-oca-800/60 text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Cuota mensual:</span>
                <span className="font-extrabold text-slate-800 dark:text-slate-100">
                  {esDolar ? formatUSD(cuotaMensual) : formatUYU(cuotaMensual)}
                  {esDolar && <span className="text-slate-500 font-normal ml-1">({formatUYU(cuotaUYU)})</span>}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Total a pagar ({cuotas} cuotas):</span>
                <span className="font-black text-oca-600 dark:text-ocacyan-400">
                  {esDolar ? formatUSD(totalGasto) : formatUYU(totalGasto)}
                  {esDolar && <span className="text-slate-500 font-normal ml-1">({formatUYU(totalUYU)})</span>}
                </span>
              </div>
            </div>
          )}

          {/* Botones de acción */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!nombre.trim() || cuotaMensual <= 0}
              className="px-5 py-2.5 text-xs font-bold bg-oca-600 hover:bg-oca-700 text-white rounded-xl shadow-md shadow-oca-600/20 transition flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {editingExpense ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              <span>{editingExpense ? 'Guardar Cambios' : 'Agregar Gasto'}</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
