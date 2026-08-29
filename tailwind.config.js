/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        oca: {
          50: '#f0f7ff',
          100: '#e0effe',
          200: '#bae0fd',
          300: '#7cc7fb',
          400: '#36abf7',
          500: '#0c8fe9',
          600: '#0057B8', // OCA Primary Blue
          700: '#004f9f',
          800: '#003d7a', // OCA Deep Navy
          900: '#083363',
          950: '#052042',
        },
        ocacyan: {
          50: '#f0faff',
          100: '#e0f4fe',
          200: '#bae7fd',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#00A3E0', // OCA Cyan
          600: '#0284c7',
          700: '#0369a1',
        },
        brand: {
          50: '#f0f7ff',
          100: '#e0effe',
          200: '#bae0fd',
          300: '#7cc7fb',
          400: '#36abf7',
          500: '#0057B8',
          600: '#004f9f',
          700: '#003d7a',
          800: '#083363',
          900: '#052042',
        }
      }
    },
  },
  plugins: [],
}
