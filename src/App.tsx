import { useState, useEffect } from 'react';
import { useExpenses } from './hooks/useExpenses';
import { Navbar } from './components/Navbar';
import { SummaryCards } from './components/SummaryCards';
import { ExpenseSimulator } from './components/ExpenseSimulator';
import { ProjectionChart } from './components/ProjectionChart';
import { MonthlyBreakdown } from './components/MonthlyBreakdown';
import { ExpenseList } from './components/ExpenseList';
import { ExpenseFormModal } from './components/ExpenseFormModal';
import { ExchangeRateModal } from './components/ExchangeRateModal';
import { ImportExportModal } from './components/ImportExportModal';
import { Expense } from './types/expense';

export function App() {
  const {
    expenses,
    exchangeRateInfo,
    isLoadingRate,
    currencyMode,
    setCurrencyMode,
    simulatedExpense,
    setSimulatedExpense,
    commitSimulatedExpense,
    projection,
    addExpense,
    updateExpense,
    deleteExpense,
    decrementInstallment,
    advanceMonth,
    setCustomExchangeRate,
    refreshExchangeRate,
    handleExport,
    handleImport,
    handleResetToDemo,
    handleClearAll,
  } = useExpenses();

  // Estados de Modales y Paneles
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [isRateModalOpen, setIsRateModalOpen] = useState(false);
  const [isImportExportOpen, setIsImportExportOpen] = useState(false);
  const [isSimulatorOpen, setIsSimulatorOpen] = useState(false);

  // Modo Oscuro
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('calculador_cuotas_dark_mode') === 'true' ||
      window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('calculador_cuotas_dark_mode', 'true');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('calculador_cuotas_dark_mode', 'false');
    }
  }, [isDarkMode]);

  const handleOpenAddModal = () => {
    setEditingExpense(null);
    setIsFormOpen(true);
  };

  const handleOpenEditModal = (expense: Expense) => {
    setEditingExpense(expense);
    setIsFormOpen(true);
  };

  const handleSaveExpense = (data: Omit<Expense, 'id' | 'creadoEn'>) => {
    if (editingExpense) {
      updateExpense(editingExpense.id, data);
    } else {
      addExpense(data);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex flex-col transition-colors duration-200">
      
      {/* Barra de Navegación con Paleta OCA */}
      <Navbar
        exchangeRateInfo={exchangeRateInfo}
        isLoadingRate={isLoadingRate}
        onRefreshRate={refreshExchangeRate}
        onOpenRateModal={() => setIsRateModalOpen(true)}
        currencyMode={currencyMode}
        onCurrencyModeChange={setCurrencyMode}
        onExport={handleExport}
        onOpenImportModal={() => setIsImportExportOpen(true)}
        onOpenSimulator={() => setIsSimulatorOpen(prev => !prev)}
        isSimulatorActive={simulatedExpense.activo}
        onAdvanceMonth={advanceMonth}
        isDarkMode={isDarkMode}
        onToggleDarkMode={() => setIsDarkMode(prev => !prev)}
      />

      {/* Contenido Principal */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 sm:space-y-8">
        
        {/* Panel del Simulador (si está abierto o activo) */}
        <ExpenseSimulator
          simulatedExpense={simulatedExpense}
          onUpdateSimulated={setSimulatedExpense}
          onCommitSimulated={() => {
            commitSimulatedExpense();
            setIsSimulatorOpen(false);
          }}
          exchangeRate={exchangeRateInfo.rate}
          isOpen={isSimulatorOpen}
          onClose={() => setIsSimulatorOpen(false)}
        />

        {/* Tarjetas de Resumen Ejecutivo (Deuda Total, Pagos del Mes, etc.) */}
        <SummaryCards
          summary={projection}
          currencyMode={currencyMode}
          simulatedExpense={simulatedExpense}
        />

        {/* Gráfico de Proyección de Descenso de Deuda */}
        <ProjectionChart
          projections={projection.mesesProyectados}
          currencyMode={currencyMode}
          simulatedExpense={simulatedExpense}
        />

        {/* Grid de 2 Columnas: Lista de Gastos y Desglose Mes a Mes */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Columna Izquierda: Lista de Gastos */}
          <div className="lg:col-span-7">
            <ExpenseList
              expenses={expenses}
              onAddClick={handleOpenAddModal}
              onEditClick={handleOpenEditModal}
              onDeleteClick={deleteExpense}
              onDecrementInstallment={decrementInstallment}
              exchangeRate={exchangeRateInfo.rate}
            />
          </div>

          {/* Columna Derecha: Desglose Mensual Detallado */}
          <div className="lg:col-span-5">
            <MonthlyBreakdown
              projections={projection.mesesProyectados}
              currencyMode={currencyMode}
              simulatedExpense={simulatedExpense}
            />
          </div>

        </div>

      </main>

      {/* Footer */}
      <footer className="mt-12 border-t border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 py-6 text-center text-xs text-slate-500 dark:text-slate-400">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div>
            Calculador de Cuotas &copy; {new Date().getFullYear()} — Diseñado con la paleta de OCA Uruguay.
          </div>
          <div className="flex items-center gap-3 font-medium">
            <button
              onClick={() => setIsImportExportOpen(true)}
              className="hover:text-oca-600 dark:hover:text-ocacyan-400 underline"
            >
              Exportar / Importar JSON
            </button>
            <span>•</span>
            <button
              onClick={() => setIsRateModalOpen(true)}
              className="hover:text-oca-600 dark:hover:text-ocacyan-400 underline"
            >
              Dólar: ${exchangeRateInfo.rate.toFixed(2)}
            </button>
          </div>
        </div>
      </footer>

      {/* Modales */}
      <ExpenseFormModal
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingExpense(null);
        }}
        onSave={handleSaveExpense}
        editingExpense={editingExpense}
        exchangeRate={exchangeRateInfo.rate}
      />

      <ExchangeRateModal
        isOpen={isRateModalOpen}
        onClose={() => setIsRateModalOpen(false)}
        rateInfo={exchangeRateInfo}
        onSaveCustomRate={setCustomExchangeRate}
        onRefreshLiveRate={refreshExchangeRate}
        isLoading={isLoadingRate}
      />

      <ImportExportModal
        isOpen={isImportExportOpen}
        onClose={() => setIsImportExportOpen(false)}
        onExport={handleExport}
        onImport={handleImport}
        onResetToDemo={handleResetToDemo}
        onClearAll={handleClearAll}
        expensesCount={expenses.length}
      />

    </div>
  );
}

export default App;
