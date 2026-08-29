# 💳 Calculador de Cuotas (Uruguay)

Una aplicación web moderna, modular y sumamente intuitiva para calcular y proyectar tus pagos mensuales de tarjetas de crédito y préstamos, con cotización del dólar en Uruguay en tiempo real y simulador de compras.

---

## ✨ Características Principales

1. **Gestión Simple de Gastos en Cuotas:**
   - Ingreso por cuota mensual o por monto total con división automática.
   - Soporte para **Pesos Uruguayos ($ UYU)** y **Dólares (US$ USD)**.
   - Botón de acción rápida **"-1 Cuota"** para registrar los pagos del mes en un solo clic.
   - Botón **"Avanzar 1 Mes"** para descontar una cuota en todos los gastos a la vez con animación de confeti al liquidar deudas.

2. **Cotización del Dólar en Vivo (UYU / USD):**
   - Consulta automática con APIs de cotizaciones para Uruguay (*DolarAPI Uruguay / Open Exchange Rates*).
   - Ajuste manual personalizado de la cotización en cualquier momento.
   - Selector para alternar la visualización: **Ambas monedas**, solo **$ UYU** o solo **US$ USD**.

3. **🔮 Simulador de Compras ("¿Qué pasa si compro esto?"):**
   - Prueba gastos hipotéticos y observa en tiempo real cómo cambia tu cuota mensual y tu deuda total acumulada.
   - Gráfico de barras interactivo con la capa simulada apilada en color ámbar.
   - Botón **"Incorporar a mis gastos reales"** para consolidar la compra si decides realizarla.

4. **Proyección y Matriz Mes a Mes:**
   - Desglose detallado por mes con todos los cargos que vencen en cada período.
   - Gráfico visual interactivo con tooltips de totales y conteo de gastos.
   - Tarjetas de resumen ejecutivo: Deuda total, pago este mes, pago del próximo mes y duración de la deuda.

5. **Persistencia y Portabilidad:**
   - Guardado automático en `LocalStorage` en tu navegador.
   - **Exportar Respaldo JSON**: descarga un archivo `.json` de seguridad.
   - **Importar Respaldo JSON**: restaura tus datos en cualquier computadora o teléfono sin perder nada.
   - Carga inicial con los datos de ejemplo de tu archivo `main.js`.

6. **Modo Claro / Modo Oscuro:**
   - Diseño adaptable con soporte para Dark Mode automático y manual.

---

## 🚀 Despliegue en Vercel

La aplicación está lista para subirse a [Vercel](https://vercel.com) con cero configuración:

1. Sube este repositorio a tu cuenta de **GitHub**.
2. Ingresa a **Vercel** y selecciona **"Add New Project"**.
3. Importa el repositorio de GitHub.
4. Vercel detectará Vite automáticamente y desplegará tu app en pocos segundos.

---

## 💻 Ejecución Local

Para probar o continuar desarrollando localmente:

```bash
# 1. Instalar dependencias
npm install

# 2. Iniciar servidor de desarrollo
npm run dev

# 3. Compilar para producción
npm run build
```
