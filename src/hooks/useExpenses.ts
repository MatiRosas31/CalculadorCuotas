import { useState, useEffect, useMemo, useCallback } from 'react';
import { CurrencyMode, Expense, ExchangeRateInfo, SimulatedExpense } from '../types/expense';
import { loadExpenses, saveExpenses, INITIAL_SEED_EXPENSES, exportToJson, parseJsonBackup } from '../services/storage.service';
import { fetchLiveExchangeRate, saveStoredExchangeRate } from '../services/exchangeRate.service';
import { calculateProjection } from '../utils/calculations';
import { showAlert } from '../utils/alerts';
import confetti from 'canvas-confetti';

const STORAGE_KEY_CURRENCY_MODE = 'calculador_cuotas_currency_mode';

export function useExpenses() {
  const [expenses, setExpenses] = useState<Expense[]>(() => loadExpenses());
  const [exchangeRateInfo, setExchangeRateInfo] = useState<ExchangeRateInfo>({
    rate: 41.30,
    lastUpdated: new Date().toISOString(),
    isManual: false,
    source: 'Cargando...'
  });
  const [isLoadingRate, setIsLoadingRate] = useState<boolean>(true);
  const [currencyMode, setCurrencyMode] = useState<CurrencyMode>(() => {
    return (localStorage.getItem(STORAGE_KEY_CURRENCY_MODE) as CurrencyMode) || 'BOTH';
  });

  const [simulatedExpense, setSimulatedExpense] = useState<SimulatedExpense>({
    id: 'sim-1',
    nombre: '',
    monto: 0,
    cuotas: 0,
    esDolar: false,
    activo: false,
    mesInicioOffset: 0,
    modoIngreso: 'CUOTA'
  });

  // Cargar cotización en tiempo real al inicio
  useEffect(() => {
    let isMounted = true;
    async function loadRate() {
      setIsLoadingRate(true);
      try {
        const rateData = await fetchLiveExchangeRate();
        if (isMounted) {
          setExchangeRateInfo(rateData);
        }
      } catch (err) {
        console.error('Error cargando cotización:', err);
      } finally {
        if (isMounted) setIsLoadingRate(false);
      }
    }
    loadRate();
    return () => { isMounted = false; };
  }, []);

  // Guardar gastos en localStorage cada vez que cambien
  useEffect(() => {
    saveExpenses(expenses);
  }, [expenses]);

  // Guardar preferencia de moneda
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_CURRENCY_MODE, currencyMode);
  }, [currencyMode]);

  // Cálculos reactivos de la matriz y proyección
  const projection = useMemo(() => {
    return calculateProjection(expenses, exchangeRateInfo.rate, simulatedExpense);
  }, [expenses, exchangeRateInfo.rate, simulatedExpense]);

  // Acciones sobre gastos
  const addExpense = useCallback((data: Omit<Expense, 'id' | 'creadoEn'>) => {
    const newExpense: Expense = {
      ...data,
      id: `exp-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      creadoEn: new Date().toISOString()
    };
    setExpenses(prev => [newExpense, ...prev]);
    showAlert.success('Gasto Agregado', `Se agregó "${data.nombre}" correctamente.`);
  }, []);

  const updateExpense = useCallback((id: string, data: Partial<Omit<Expense, 'id' | 'creadoEn'>>) => {
    setExpenses(prev => prev.map(exp => exp.id === id ? { ...exp, ...data } : exp));
    showAlert.success('Gasto Actualizado', 'Los cambios han sido guardados.');
  }, []);

  const deleteExpense = useCallback((id: string) => {
    setExpenses(prev => prev.filter(exp => exp.id !== id));
    showAlert.success('Gasto Eliminado', 'El gasto fue removido de la lista.');
  }, []);

  // Descontar una cuota (marcar como pagada este mes)
  const decrementInstallment = useCallback((id: string) => {
    setExpenses(prev => {
      let paidOffName = '';
      const updated = prev.map(exp => {
        if (exp.id === id) {
          const nuevasCuotas = exp.cuotas - 1;
          if (nuevasCuotas <= 0) {
            paidOffName = exp.nombre;
            return null as any;
          }
          return { ...exp, cuotas: nuevasCuotas };
        }
        return exp;
      }).filter(Boolean);

      if (paidOffName) {
        confetti({
          particleCount: 90,
          spread: 70,
          origin: { y: 0.75 }
        });
        showAlert.paidOff(paidOffName);
      } else {
        showAlert.success('Cuota Pagada', 'Se descontó 1 cuota al gasto.');
      }

      return updated;
    });
  }, []);

  // Avanzar mes para todos los gastos
  const advanceMonth = useCallback(() => {
    setExpenses(prev => {
      let paidOffCount = 0;
      const updated = prev.map(exp => {
        // Si el gasto empieza en un mes futuro, reducimos su offset
        if (exp.mesInicioOffset && exp.mesInicioOffset > 0) {
          return { ...exp, mesInicioOffset: exp.mesInicioOffset - 1 };
        }

        const remaining = exp.cuotas - 1;
        if (remaining <= 0) {
          paidOffCount++;
          return null;
        }
        return { ...exp, cuotas: remaining };
      }).filter(Boolean) as Expense[];

      if (paidOffCount > 0) {
        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.6 }
        });
      }

      showAlert.monthAdvanced(paidOffCount);
      return updated;
    });
  }, []);

  // Actualizar cotización manualmente
  const setCustomExchangeRate = useCallback((rate: number) => {
    const newRateInfo: ExchangeRateInfo = {
      rate: Number(rate.toFixed(2)),
      lastUpdated: new Date().toISOString(),
      isManual: true,
      source: 'Personalizado'
    };
    setExchangeRateInfo(newRateInfo);
    saveStoredExchangeRate(newRateInfo);
    showAlert.success('Cotización Actualizada', `USD fijado a $${rate.toFixed(2)} UYU`);
  }, []);

  // Refrescar cotización desde API
  const refreshExchangeRate = useCallback(async () => {
    setIsLoadingRate(true);
    try {
      const live = await fetchLiveExchangeRate();
      setExchangeRateInfo(live);
      showAlert.success('Cotización Online', `Cotización actual: $${live.rate.toFixed(2)} (${live.source})`);
    } catch (e) {
      console.error(e);
      showAlert.error('Error de Conexión', 'No se pudo consultar la cotización online.');
    } finally {
      setIsLoadingRate(false);
    }
  }, []);

  // Convertir gasto simulado en gasto real
  const commitSimulatedExpense = useCallback(() => {
    if (!simulatedExpense.activo || simulatedExpense.monto <= 0 || simulatedExpense.cuotas <= 0) return;
    
    addExpense({
      nombre: simulatedExpense.nombre || 'Nueva Compra',
      monto: simulatedExpense.monto,
      cuotas: simulatedExpense.cuotas,
      esDolar: simulatedExpense.esDolar,
      mesInicioOffset: simulatedExpense.mesInicioOffset || 0,
      categoria: 'Simulado',
    });

    setSimulatedExpense({
      id: 'sim-1',
      nombre: '',
      monto: 0,
      cuotas: 0,
      esDolar: false,
      activo: false,
      mesInicioOffset: 0,
      modoIngreso: 'CUOTA'
    });

    confetti({
      particleCount: 60,
      spread: 50,
      origin: { y: 0.7 }
    });
  }, [simulatedExpense, addExpense]);

  // Exportar / Importar
  const handleExport = useCallback(() => {
    exportToJson(expenses);
    showAlert.success('Respaldo Descargado', 'Archivo JSON generado exitosamente.');
  }, [expenses]);

  const handleImport = useCallback((jsonString: string) => {
    try {
      const imported = parseJsonBackup(jsonString);
      setExpenses(imported);
      confetti({
        particleCount: 60,
        spread: 60,
        origin: { y: 0.5 }
      });
      showAlert.success('Datos Restaurados', `Se importaron ${imported.length} gastos correctamente.`);
    } catch (err: any) {
      showAlert.error('Error al Importar', err.message || 'El archivo no tiene el formato correcto.');
    }
  }, []);

  const handleResetToDemo = useCallback(() => {
    setExpenses(INITIAL_SEED_EXPENSES);
    showAlert.success('Datos de Ejemplo', 'Se restablecieron los gastos iniciales.');
  }, []);

  const handleClearAll = useCallback(() => {
    setExpenses([]);
    showAlert.success('Lista Limpia', 'Se eliminaron todos los gastos.');
  }, []);

  return {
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
    handleClearAll
  };
}
