import React, { useState, useMemo } from 'react';
import { Expense } from '../types/expense';
import { formatUYU, formatUSD } from '../utils/calculations';
import { showAlert } from '../utils/alerts';
import { 
  Search, 
  Plus, 
  Trash2, 
  Edit3, 
  CheckCircle2, 
  Layers
} from 'lucide-react';

interface ExpenseListProps {
  expenses: Expense[];
  onAddClick: () => void;
  onEditClick: (expense: Expense) => void;
  onDeleteClick: (id: string) => void;
  onDecrementInstallment: (id: string) => void;
  exchangeRate: number;
}

export const ExpenseList: React.FC<ExpenseListProps> = ({
  expenses,
  onAddClick,
  onEditClick,
  onDeleteClick,
  onDecrementInstallment,
  exchangeRate,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [currencyFilter, setCurrencyFilter] = useState<'ALL' | 'UYU' | 'USD'>('ALL');
  const [sortBy, setSortBy] = useState<'CUOTAS_DESC' | 'MONTO_DESC' | 'NOMBRE'>('CUOTAS_DESC');

  const filteredExpenses = useMemo(() => {
    return expenses
      .filter((exp) => {
        const matchesSearch = exp.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (exp.tarjeta && exp.tarjeta.toLowerCase().includes(searchTerm.toLowerCase())) ||
          (exp.categoria && exp.categoria.toLowerCase().includes(searchTerm.toLowerCase()));

        const matchesCurrency = 
          currencyFilter === 'ALL' ? true :
          currencyFilter === 'USD' ? exp.esDolar :
          !exp.esDolar;

        return matchesSearch && matchesCurrency;
      })
      .sort((a, b) => {
        if (sortBy === 'CUOTAS_DESC') return b.cuotas - a.cuotas;
        if (sortBy === 'MONTO_DESC') {
          const aUYU = a.esDolar ? a.monto * exchangeRate : a.monto;
          const bUYU = b.esDolar ? b.monto * exchangeRate : b.monto;
          return bUYU - aUYU;
        }
        if (sortBy === 'NOMBRE') return a.nombre.localeCompare(b.nombre);
        return 0;
      });
  }, [expenses, searchTerm, currencyFilter, sortBy, exchangeRate]);

  const handleDelete = async (exp: Expense) => {
    const confirmed = await showAlert.confirm(
      '¿Eliminar Gasto?',
      `¿Estás seguro de que deseas eliminar "${exp.nombre}"?`,
      'Sí, eliminar',
      true
    );
    if (confirmed) {
      onDeleteClick(exp.id);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 shadow-sm border border-slate-200 dark:border-slate-800">
      
      {/* Header de la Lista */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div>
          <h3 className="font-extrabold text-base text-slate-900 dark:text-white flex items-center gap-2">
            Mis Gastos en Cuotas
            <span className="text-xs bg-oca-50 dark:bg-oca-950/80 text-oca-700 dark:text-ocacyan-300 font-bold px-2 py-0.5 rounded-full border border-oca-100 dark:border-oca-900">
              {expenses.length}
            </span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Administra tus cuotas activas, edita montos o descuenta cuotas pagadas
          </p>
        </div>

        <button
          onClick={onAddClick}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-oca-600 hover:bg-oca-700 text-white text-xs sm:text-sm font-bold rounded-2xl shadow-md shadow-oca-600/20 transition self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Agregar Gasto</span>
        </button>
      </div>

      {/* Barra de Filtros y Búsqueda */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 my-4">
        
        {/* Buscador */}
        <div className="relative sm:col-span-6">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por nombre, tarjeta o categoría..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-oca-500 focus:outline-none dark:text-white"
          />
        </div>

        {/* Filtro Moneda */}
        <div className="sm:col-span-3">
          <select
            value={currencyFilter}
            onChange={(e) => setCurrencyFilter(e.target.value as any)}
            className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-oca-500 focus:outline-none dark:text-white font-medium"
          >
            <option value="ALL">Todas las monedas</option>
            <option value="UYU">Solo Pesos ($ UYU)</option>
            <option value="USD">Solo Dólares (US$ USD)</option>
          </select>
        </div>

        {/* Orden */}
        <div className="sm:col-span-3">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-oca-500 focus:outline-none dark:text-white font-medium"
          >
            <option value="CUOTAS_DESC">Más cuotas restantes</option>
            <option value="MONTO_DESC">Mayor monto mensual</option>
            <option value="NOMBRE">Nombre alfabético</option>
          </select>
        </div>

      </div>

      {/* Lista de Tarjetas de Gastos */}
      <div className="space-y-2.5">
        {filteredExpenses.map((exp) => {
          const montoUYU = exp.esDolar ? exp.monto * exchangeRate : exp.monto;
          const totalDeudaUYU = montoUYU * exp.cuotas;

          return (
            <div
              key={exp.id}
              className="p-3.5 sm:p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-800/40 hover:bg-white dark:hover:bg-slate-800/80 hover:shadow-md transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
            >
              
              {/* Información principal */}
              <div className="flex items-start sm:items-center gap-3 min-w-0">
                <div className={`w-10 h-10 rounded-2xl flex flex-col items-center justify-center shrink-0 font-bold ${
                  exp.esDolar 
                    ? 'bg-ocacyan-50 dark:bg-ocacyan-950 text-ocacyan-700 dark:text-ocacyan-300 border border-ocacyan-200 dark:border-ocacyan-800' 
                    : 'bg-oca-50 dark:bg-oca-950 text-oca-700 dark:text-oca-300 border border-oca-200 dark:border-oca-800'
                }`}>
                  <span className="text-[9px] uppercase leading-tight font-semibold">RESTAN</span>
                  <span className="text-sm leading-none font-black">{exp.cuotas}</span>
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white truncate">
                      {exp.nombre}
                    </h4>
                    {exp.esDolar ? (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-ocacyan-100 text-ocacyan-800 dark:bg-ocacyan-950 dark:text-ocacyan-300">
                        USD
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300">
                        UYU
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {exp.tarjeta && <span>💳 {exp.tarjeta}</span>}
                    {exp.categoria && <span>• 🏷️ {exp.categoria}</span>}
                    <span>• Total resto: {formatUYU(totalDeudaUYU)}</span>
                  </div>
                </div>
              </div>

              {/* Montos y Acciones */}
              <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-200 dark:border-slate-700">
                
                {/* Cuota por mes */}
                <div className="text-left sm:text-right">
                  <div className="font-black text-sm sm:text-base text-slate-900 dark:text-white">
                    {exp.esDolar ? formatUSD(exp.monto) : formatUYU(exp.monto)}
                    <span className="text-xs font-normal text-slate-500 dark:text-slate-400"> /cuota</span>
                  </div>
                  {exp.esDolar && (
                    <div className="text-xs text-oca-600 dark:text-ocacyan-400 font-bold">
                      ≈ {formatUYU(montoUYU)}
                    </div>
                  )}
                </div>

                {/* Botones de acción */}
                <div className="flex items-center gap-1.5">
                  
                  {/* Botón Pagar Cuota (-1 cuota) */}
                  <button
                    type="button"
                    onClick={() => onDecrementInstallment(exp.id)}
                    title="Pagar 1 cuota este mes (descontar -1 cuota)"
                    className="flex items-center gap-1 px-2.5 py-1.5 bg-oca-50 hover:bg-oca-100 dark:bg-oca-950/60 dark:hover:bg-oca-900 text-oca-700 dark:text-ocacyan-300 text-xs font-bold rounded-xl border border-oca-200 dark:border-oca-800 transition"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-oca-600 dark:text-ocacyan-400" />
                    <span>-1 Cuota</span>
                  </button>

                  {/* Editar */}
                  <button
                    type="button"
                    onClick={() => onEditClick(exp)}
                    title="Editar gasto"
                    className="p-1.5 text-slate-500 hover:text-slate-800 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>

                  {/* Eliminar con confirmación SweetAlert2 */}
                  <button
                    type="button"
                    onClick={() => handleDelete(exp)}
                    title="Eliminar gasto"
                    className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-xl transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                </div>

              </div>

            </div>
          );
        })}

        {filteredExpenses.length === 0 && (
          <div className="py-8 text-center bg-slate-50 dark:bg-slate-800/30 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700">
            <Layers className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              No se encontraron gastos
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Prueba agregando un nuevo gasto o limpiando los filtros de búsqueda.
            </p>
          </div>
        )}

      </div>

    </div>
  );
};
