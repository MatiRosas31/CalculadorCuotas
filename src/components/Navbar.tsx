import React from 'react';
import {
  CreditCard,
  DollarSign,
  RefreshCw,
  Download,
  Upload,
  Sparkles,
  FastForward,
  Sliders,
  Moon,
  Sun
} from 'lucide-react';
import { CurrencyMode, ExchangeRateInfo } from '../types/expense';
import { showAlert } from '../utils/alerts';

interface NavbarProps {
  exchangeRateInfo: ExchangeRateInfo;
  isLoadingRate: boolean;
  onRefreshRate: () => void;
  onOpenRateModal: () => void;
  currencyMode: CurrencyMode;
  onCurrencyModeChange: (mode: CurrencyMode) => void;
  onExport: () => void;
  onOpenImportModal: () => void;
  onOpenSimulator: () => void;
  isSimulatorActive: boolean;
  onAdvanceMonth: () => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  exchangeRateInfo,
  isLoadingRate,
  onRefreshRate,
  onOpenRateModal,
  currencyMode,
  onCurrencyModeChange,
  onExport,
  onOpenImportModal,
  onOpenSimulator,
  isSimulatorActive,
  onAdvanceMonth,
  isDarkMode,
  onToggleDarkMode,
}) => {
  const handleAdvanceMonthConfirm = async () => {
    const confirmed = await showAlert.confirm(
      '¿Avanzar al Próximo Mes?',
      'Se descontará 1 cuota a todos tus gastos activos como pagados.',
      'Sí, avanzar mes'
    );
    if (confirmed) {
      onAdvanceMonth();
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-gradient-to-r from-oca-800 via-oca-600 to-ocacyan-600 text-white shadow-md transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-2 sm:gap-4">

          {/* Logo & Marca estilo OCA */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white text-oca-600 flex items-center justify-center font-black text-sm tracking-tight shadow-md">
              <CreditCard className="w-5 h-5 text-oca-600" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg tracking-tight text-white flex items-center gap-1">
                  Cuotas<span className="text-ocacyan-300 font-light">Fáciles</span>
                </span>
                <span className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-bold bg-white/20 text-white rounded-full uppercase tracking-wider backdrop-blur-sm">
                  Uruguay
                </span>
              </div>
              <p className="text-[11px] text-white/80 hidden md:block leading-none mt-0.5">
                Proyección y control mensual de tarjetas
              </p>
            </div>
          </div>

          {/* Dólar Widget & Selector de Moneda */}
          <div className="flex items-center gap-2 sm:gap-3">

            {/* Widget Dólar en Vivo */}
            <div className="flex items-center bg-white/15 hover:bg-white/20 border border-white/25 rounded-2xl px-3 py-1.5 text-xs backdrop-blur-md transition">
              <div className="flex items-center gap-1.5 font-medium text-white">
                <DollarSign className="w-3.5 h-3.5 text-ocacyan-200" />
                <span className="hidden xs:inline text-white/80 font-normal">USD:</span>
                <span className="font-extrabold text-white">
                  ${exchangeRateInfo.rate.toFixed(2)}
                </span>
                {exchangeRateInfo.isManual && (
                  <span className="text-[9px] bg-amber-400 text-slate-900 font-bold px-1 rounded">
                    Manual
                  </span>
                )}
              </div>
              <button
                onClick={onOpenRateModal}
                title="Ajustar cotización"
                className="ml-2 p-1 text-white/80 hover:text-white rounded-lg hover:bg-white/20 transition"
              >
                <Sliders className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={onRefreshRate}
                disabled={isLoadingRate}
                title="Actualizar cotización online"
                className={`p-1 text-white/80 hover:text-white rounded-lg hover:bg-white/20 transition ${isLoadingRate ? 'animate-spin' : ''}`}
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Selector de Moneda */}
            <div className="hidden lg:flex bg-black/20 p-1 rounded-2xl border border-white/10 text-xs font-semibold">
              <button
                onClick={() => onCurrencyModeChange('BOTH')}
                className={`px-2.5 py-1 rounded-xl transition ${currencyMode === 'BOTH' ? 'bg-white text-oca-800 shadow-sm font-bold' : 'text-white/80 hover:text-white'}`}
              >
                Ambas
              </button>
              <button
                onClick={() => onCurrencyModeChange('UYU')}
                className={`px-2.5 py-1 rounded-xl transition ${currencyMode === 'UYU' ? 'bg-white text-oca-800 shadow-sm font-bold' : 'text-white/80 hover:text-white'}`}
              >
                $ UYU
              </button>
              <button
                onClick={() => onCurrencyModeChange('USD')}
                className={`px-2.5 py-1 rounded-xl transition ${currencyMode === 'USD' ? 'bg-white text-oca-800 shadow-sm font-bold' : 'text-white/80 hover:text-white'}`}
              >
                US$ USD
              </button>
            </div>

          </div>

          {/* Acciones & Botones */}
          <div className="flex items-center gap-1.5 sm:gap-2">

            {/* Botón Simular Compra */}
            <button
              onClick={onOpenSimulator}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-bold rounded-2xl transition shadow-sm ${isSimulatorActive
                ? 'bg-amber-400 text-slate-900 shadow-lg ring-2 ring-white'
                : 'bg-white/20 hover:bg-white/30 text-white border border-white/20 backdrop-blur-sm'
                }`}
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span className="hidden md:inline">Simular Compra</span>
              <span className="md:hidden">Simular</span>
            </button>

            {/* Botón Avanzar Mes (Icono de Flecha hacia adelante) */}
            <button
              onClick={handleAdvanceMonthConfirm}
              title="Avanzar al próximo mes (descontar 1 cuota a todos los gastos)"
              className="flex items-center gap-1 px-3 py-1.5 bg-ocacyan-500 hover:bg-ocacyan-400 text-white text-xs sm:text-sm font-bold rounded-2xl shadow-sm transition border border-white/20"
            >
              <FastForward className="w-4 h-4" />
              <span className="hidden sm:inline">Avanzar Mes</span>
            </button>

            {/* Exportar JSON */}
            <button
              onClick={onExport}
              title="Descargar copia de seguridad (.json)"
              className="p-2 text-white/90 hover:text-white bg-white/15 hover:bg-white/25 border border-white/20 rounded-2xl transition backdrop-blur-sm"
            >
              <Download className="w-4 h-4" />
            </button>

            {/* Importar JSON */}
            <button
              onClick={onOpenImportModal}
              title="Restaurar datos o cargar ejemplos"
              className="p-2 text-white/90 hover:text-white bg-white/15 hover:bg-white/25 border border-white/20 rounded-2xl transition backdrop-blur-sm"
            >
              <Upload className="w-4 h-4" />
            </button>

            {/* Modo Oscuro */}
            <button
              onClick={onToggleDarkMode}
              title={isDarkMode ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              className="p-2 text-white/90 hover:text-white bg-white/15 hover:bg-white/25 border border-white/20 rounded-2xl transition backdrop-blur-sm"
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4" />}
            </button>

          </div>

        </div>
      </div>
    </header>
  );
};
