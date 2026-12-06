/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#1F3A5F',
          50: '#eef2f7',
          100: '#d6e0ec',
          200: '#aec2d8',
          300: '#7e9dbf',
          400: '#4f78a3',
          500: '#345d86',
          600: '#28496c',
          700: '#1F3A5F',
          800: '#1a3251',
          900: '#14263f',
        },
        accent: {
          DEFAULT: '#2E7D32',
          50: '#e8f3e9',
          100: '#c9e2cb',
          200: '#93c598',
          300: '#5ea766',
          400: '#3f9147',
          500: '#2E7D32',
          600: '#246628',
          700: '#1c4f21',
          800: '#16381a',
          900: '#0f2613',
        },
      },
      fontFamily: {
        sans: [
          'Inter',
          'system-ui',
          'Segoe UI',
          'Roboto',
          'Helvetica Neue',
          'Arial',
          'sans-serif',
        ],
      },
    },
  },
  plugins: [],
};
