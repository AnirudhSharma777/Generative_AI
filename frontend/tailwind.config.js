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
        card: '#fcfbf8',
        night: '#101413',
        'night-panel': '#171d1b',
        'night-card': '#1c2321',
        coral: '#ef765f',
        // Darker coral for small text on light surfaces (WCAG AA on paper).
        'coral-dark': '#c2462f',
        mint: '#a4d8c1',
        'mint-dark': '#2e8a66',
      },
      // Tailwind 3 only ships opacity steps in multiples of 5; the design uses finer steps.
      opacity: {
        2: '0.02',
        3: '0.03',
        4: '0.04',
        6: '0.06',
        7: '0.07',
        8: '0.08',
        12: '0.12',
        14: '0.14',
        16: '0.16',
        18: '0.18',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'],
        display: ['Georgia', 'Cambria', '"Times New Roman"', 'serif'],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(27, 37, 34, 0.04), 0 1px 3px rgba(27, 37, 34, 0.04)',
        'soft-hover': '0 2px 4px rgba(27, 37, 34, 0.04), 0 12px 28px -8px rgba(27, 37, 34, 0.14)',
        float: '0 18px 50px rgba(27, 37, 34, 0.12)',
        'float-dark': '0 18px 50px rgba(0, 0, 0, 0.28)',
        composer: '0 1px 2px rgba(27, 37, 34, 0.04), 0 10px 32px -10px rgba(27, 37, 34, 0.16)',
      },
      keyframes: {
        'fade-in': { from: { opacity: '0' }, to: { opacity: '1' } },
        'fade-up': { from: { opacity: '0', transform: 'translateY(6px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        'scale-in': { from: { opacity: '0', transform: 'scale(0.96) translateY(-4px)' }, to: { opacity: '1', transform: 'scale(1) translateY(0)' } },
        'slide-down': { from: { opacity: '0', transform: 'translate(-50%, -10px)' }, to: { opacity: '1', transform: 'translate(-50%, 0)' } },
        shimmer: { from: { backgroundPosition: '200% 0' }, to: { backgroundPosition: '-200% 0' } },
        'dot-bounce': { '0%, 80%, 100%': { transform: 'translateY(0)', opacity: '0.45' }, '40%': { transform: 'translateY(-4px)', opacity: '1' } },
      },
      animation: {
        'fade-in': 'fade-in 200ms ease-out both',
        'fade-up': 'fade-up 320ms cubic-bezier(0.22, 1, 0.36, 1) both',
        'scale-in': 'scale-in 160ms cubic-bezier(0.22, 1, 0.36, 1) both',
        'slide-down': 'slide-down 260ms cubic-bezier(0.22, 1, 0.36, 1) both',
        shimmer: 'shimmer 1.8s linear infinite',
        'dot-bounce': 'dot-bounce 1.2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
