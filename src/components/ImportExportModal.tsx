import React, { useState, useRef } from 'react';
import { X, Download, Upload, RotateCcw, Trash2, FileJson, AlertTriangle } from 'lucide-react';
import { showAlert } from '../utils/alerts';

interface ImportExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onExport: () => void;
  onImport: (jsonString: string) => void;
  onResetToDemo: () => void;
  onClearAll: () => void;
  expensesCount: number;
}

export const ImportExportModal: React.FC<ImportExportModalProps> = ({
  isOpen,
  onClose,
  onExport,
  onImport,
  onResetToDemo,
  onClearAll,
  expensesCount,
}) => {
  const [jsonText, setJsonText] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg('');
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        onImport(text);
        onClose();
      } catch (err: any) {
        setErrorMsg(err.message || 'Error al procesar el archivo JSON');
      }
    };
    reader.readAsText(file);
  };

  const handlePasteImport = () => {
    setErrorMsg('');
    try {
      if (!jsonText.trim()) return;
      onImport(jsonText);
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'El texto ingresado no es un JSON válido');
    }
  };

  const handleResetConfirm = async () => {
    const confirmed = await showAlert.confirm(
      '¿Restablecer Datos de Ejemplo?',
      'Se cargarán los gastos iniciales (MercadoPago, Apple, Google, Préstamos).'
    );
    if (confirmed) {
      onResetToDemo();
      onClose();
    }
  };

  const handleClearConfirm = async () => {
    const confirmed = await showAlert.confirm(
      '¿Borrar Todos los Gastos?',
      'Esta acción eliminará todos tus gastos guardados y no se puede deshacer.',
      'Sí, borrar todo',
      true
    );
    if (confirmed) {
      onClearAll();
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 relative max-h-[90vh] overflow-y-auto">
        
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-oca-600 text-white flex items-center justify-center shadow-md shadow-oca-600/30">
              <FileJson className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-900 dark:text-white">
                Copia de Seguridad y Datos
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Exporta, restaura o reinicia tus gastos guardados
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

        {errorMsg && (
          <div className="mt-4 p-3 bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 rounded-2xl text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="mt-5 space-y-4">
          
          {/* Opción 1: Exportar */}
          <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 flex items-center justify-between gap-3">
            <div>
              <div className="font-bold text-sm text-slate-900 dark:text-white">
                Descargar Respaldo JSON
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Guarda tus {expensesCount} gastos actuales en un archivo local
              </div>
            </div>
            <button
              onClick={onExport}
              className="px-4 py-2 text-xs font-bold bg-oca-600 hover:bg-oca-700 text-white rounded-xl shadow-md shadow-oca-600/20 transition flex items-center gap-1.5 shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Exportar</span>
            </button>
          </div>

          {/* Opción 2: Importar Archivo */}
          <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40">
            <div className="font-bold text-sm text-slate-900 dark:text-white mb-1">
              Importar Archivo JSON
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mb-3">
              Carga un archivo previamente exportado (.json)
            </div>

            <input
              type="file"
              accept=".json"
              ref={fileInputRef}
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-3 border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-oca-500 dark:hover:border-oca-500 rounded-2xl text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-oca-600 flex items-center justify-center gap-2 transition"
            >
              <Upload className="w-4 h-4" />
              <span>Seleccionar archivo .json</span>
            </button>
          </div>

          {/* Opción 3: Pegar JSON directamente */}
          <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40">
            <div className="font-bold text-sm text-slate-900 dark:text-white mb-1">
              O pegar contenido JSON directamente
            </div>
            <textarea
              rows={2}
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
              placeholder='[ { "nombre": "Compra", "monto": 1000, "cuotas": 3 } ]'
              className="w-full p-2 text-xs font-mono bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-oca-500 focus:outline-none dark:text-slate-200 mb-2"
            />
            <button
              onClick={handlePasteImport}
              disabled={!jsonText.trim()}
              className="w-full py-2 text-xs font-bold bg-oca-800 hover:bg-oca-900 text-white rounded-xl shadow-sm transition disabled:opacity-50"
            >
              Procesar y Restaurar
            </button>
          </div>

          {/* Opciones de Reinicio */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-2">
            <button
              onClick={handleResetConfirm}
              className="w-full sm:w-auto text-xs font-bold text-oca-600 dark:text-ocacyan-400 hover:underline flex items-center justify-center gap-1.5 py-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Cargar datos de ejemplo</span>
            </button>

            <button
              onClick={handleClearConfirm}
              className="w-full sm:w-auto text-xs font-bold text-rose-600 hover:underline flex items-center justify-center gap-1.5 py-1"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Borrar todos los gastos</span>
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
