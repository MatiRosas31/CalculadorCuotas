import Swal from 'sweetalert2';

const isDarkMode = () => document.documentElement.classList.contains('dark');

const getSwalTheme = () => ({
  background: isDarkMode() ? '#0f172a' : '#ffffff',
  color: isDarkMode() ? '#f8fafc' : '#0f172a',
  confirmButtonColor: '#0057B8',
  cancelButtonColor: '#64748b',
  customClass: {
    popup: 'rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl font-sans',
    confirmButton: 'rounded-xl font-bold px-5 py-2.5 text-sm shadow-md',
    cancelButton: 'rounded-xl font-semibold px-4 py-2.5 text-sm',
    title: 'text-lg font-bold',
    htmlContainer: 'text-sm text-slate-600 dark:text-slate-300',
  }
});

export const showAlert = {
  success: (title: string, text?: string) => {
    return Swal.fire({
      ...getSwalTheme(),
      icon: 'success',
      iconColor: '#0057B8',
      title,
      text,
      timer: 2200,
      showConfirmButton: false,
    });
  },

  error: (title: string, text?: string) => {
    return Swal.fire({
      ...getSwalTheme(),
      icon: 'error',
      iconColor: '#e11d48',
      title,
      text,
      confirmButtonText: 'Entendido',
      confirmButtonColor: '#e11d48',
    });
  },

  info: (title: string, text?: string) => {
    return Swal.fire({
      ...getSwalTheme(),
      icon: 'info',
      iconColor: '#00A3E0',
      title,
      text,
      confirmButtonText: 'Aceptar',
    });
  },

  confirm: async (title: string, text: string, confirmText: string = 'Sí, continuar', isDestructive: boolean = false): Promise<boolean> => {
    const res = await Swal.fire({
      ...getSwalTheme(),
      icon: isDestructive ? 'warning' : 'question',
      iconColor: isDestructive ? '#f59e0b' : '#0057B8',
      title,
      text,
      showCancelButton: true,
      confirmButtonText: confirmText,
      cancelButtonText: 'Cancelar',
      confirmButtonColor: isDestructive ? '#e11d48' : '#0057B8',
    });
    return res.isConfirmed;
  },

  paidOff: (expenseName: string) => {
    return Swal.fire({
      ...getSwalTheme(),
      icon: 'success',
      iconColor: '#00A3E0',
      title: '¡Gasto Liquidado! 🎉',
      html: `Terminaste de pagar todas las cuotas de <strong>${expenseName}</strong>.`,
      confirmButtonText: '¡Genial!',
      confirmButtonColor: '#0057B8',
    });
  },

  monthAdvanced: (paidOffCount: number) => {
    return Swal.fire({
      ...getSwalTheme(),
      icon: 'success',
      iconColor: '#0057B8',
      title: '¡Mes Avanzado con Éxito!',
      html: paidOffCount > 0 
        ? `Se descontó 1 cuota a tus gastos y <strong>liquidaste ${paidOffCount} ${paidOffCount === 1 ? 'gasto' : 'gastos'}</strong> 🎉`
        : 'Se descontó 1 cuota a todos tus gastos activos para el nuevo mes.',
      timer: 2800,
      showConfirmButton: false,
    });
  }
};
