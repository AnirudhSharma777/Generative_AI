/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      // Black + light green theme. The app is dark-only, so `dark:` variants are always active;
      // the light-named tokens are kept so existing class names keep resolving.
      colors: {
        ink: '#090B09', // dark foreground on light-green surfaces
        paper: '#F5F5F5', // main text
        muted: '#A1A1AA', // secondary text
        panel: '#101410',
        card: '#151B15',
        night: '#090B09', // main + chat background
        'night-panel': '#101410', // sidebar background
        'night-card': '#151B15', // card background
        line: '#283328', // borders
        'line-strong': '#3A4A3A', // hovered borders
        // Accent tokens (historically coral/mint) now both map to the greens.
        coral: '#A3E635',
        'coral-dark': '#84CC16',
        mint: '#A3E635', // primary light green
        'mint-dark': '#84CC16', // secondary green
        danger: '#F87171', // errors and destructive actions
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
        display: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(0, 0, 0, 0.3)',
        'soft-hover': '0 10px 30px -12px rgba(0, 0, 0, 0.7)',
        float: '0 18px 50px rgba(0, 0, 0, 0.55)',
        'float-dark': '0 18px 50px rgba(0, 0, 0, 0.55)',
        composer: '0 10px 32px -12px rgba(0, 0, 0, 0.8)',
        glow: '0 0 0 1px rgba(163, 230, 53, 0.25), 0 8px 24px -10px rgba(163, 230, 53, 0.35)',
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
