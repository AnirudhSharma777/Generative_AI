/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#1c2220',
        paper: '#f6f4ef',
        panel: '#eeece5',
        night: '#101413',
        'night-panel': '#171d1b',
        coral: '#ef765f',
        mint: '#a4d8c1',
      },
      boxShadow: {
        float: '0 18px 50px rgba(27, 37, 34, 0.12)',
        'float-dark': '0 18px 50px rgba(0, 0, 0, 0.28)',
      },
    },
  },
  plugins: [],
}
