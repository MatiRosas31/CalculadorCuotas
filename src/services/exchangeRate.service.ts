import { ExchangeRateInfo } from '../types/expense';

const STORAGE_KEY_RATE = 'calculador_cuotas_exchange_rate';
const DEFAULT_RATE = 41.50; // Cotización base de fallback en Uruguay

export async function fetchLiveExchangeRate(): Promise<ExchangeRateInfo> {
  // Primero intentamos la API especializada de Uruguay (DolarAPI Uruguay)
  try {
    const response = await fetch('https://uy.dolarapi.com/v1/cotizaciones/usd', {
      headers: { 'Accept': 'application/json' },
      signal: AbortSignal.timeout(4000)
    });
    if (response.ok) {
      const data = await response.json();
      const venta = typeof data.venta === 'number' ? data.venta : (typeof data.valor === 'number' ? data.valor : DEFAULT_RATE);
      const compra = typeof data.compra === 'number' ? data.compra : venta;
      
      const rateInfo: ExchangeRateInfo = {
        rate: venta,
        compra,
        venta,
        lastUpdated: new Date().toISOString(),
        isManual: false,
        source: 'DolarAPI Uruguay'
      };
      saveStoredExchangeRate(rateInfo);
      return rateInfo;
    }
  } catch (err) {
    console.warn('Fallo al obtener cotización de DolarAPI Uruguay, intentando fallback...', err);
  }

  // Fallback 1: Open Exchange Rates pública
  try {
    const response = await fetch('https://open.er-api.com/v6/latest/USD', {
      signal: AbortSignal.timeout(4000)
    });
    if (response.ok) {
      const data = await response.json();
      if (data && data.rates && typeof data.rates.UYU === 'number') {
        const rateInfo: ExchangeRateInfo = {
          rate: Number(data.rates.UYU.toFixed(2)),
          lastUpdated: new Date().toISOString(),
          isManual: false,
          source: 'Open Exchange Rates (USD/UYU)'
        };
        saveStoredExchangeRate(rateInfo);
        return rateInfo;
      }
    }
  } catch (err) {
    console.warn('Fallo al obtener cotización de Open Exchange Rates', err);
  }

  // Fallback 2: Usar la guardada previamente o el valor por defecto
  const stored = getStoredExchangeRate();
  if (stored) {
    return stored;
  }

  return {
    rate: DEFAULT_RATE,
    lastUpdated: new Date().toISOString(),
    isManual: false,
    source: 'Valor por defecto (Offline)'
  };
}

export function getStoredExchangeRate(): ExchangeRateInfo | null {
  try {
    const data = localStorage.getItem(STORAGE_KEY_RATE);
    if (data) {
      return JSON.parse(data);
    }
  } catch (e) {
    console.error('Error leyendo cotización de localStorage', e);
  }
  return null;
}

export function saveStoredExchangeRate(rateInfo: ExchangeRateInfo): void {
  try {
    localStorage.setItem(STORAGE_KEY_RATE, JSON.stringify(rateInfo));
  } catch (e) {
    console.error('Error guardando cotización en localStorage', e);
  }
}
