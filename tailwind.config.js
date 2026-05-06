/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        bg: {
          primary: '#060d1a',
          secondary: '#0d1829',
          card: 'rgba(255,255,255,0.04)',
        },
        danger: {
          DEFAULT: '#ff2244',
          dim: 'rgba(255,34,68,0.12)',
          glow: 'rgba(255,34,68,0.35)',
        },
      },
      keyframes: {
        sosPulse: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(255,34,68,0.7)' },
          '50%': { boxShadow: '0 0 0 30px rgba(255,34,68,0)' },
        },
        sosRing: {
          '0%': { transform: 'scale(0.85)', opacity: '0.6' },
          '100%': { transform: 'scale(1.15)', opacity: '0' },
        },
        modalIn: {
          from: { transform: 'scale(0.85)', opacity: '0' },
          to: { transform: 'scale(1)', opacity: '1' },
        },
        toastIn: {
          from: { transform: 'translateX(100%)', opacity: '0' },
          to: { transform: 'translateX(0)', opacity: '1' },
        },
        flashBorder: {
          from: { boxShadow: '0 0 10px rgba(255,34,68,0.35)' },
          to: { boxShadow: '0 0 25px rgba(255,34,68,0.35)' },
        },
        spin: {
          to: { transform: 'rotate(360deg)' },
        },
      },
      animation: {
        'sos-pulse': 'sosPulse 0.8s ease-in-out infinite',
        'sos-ring': 'sosRing 2s ease-out infinite',
        'sos-ring-delay': 'sosRing 2s ease-out 0.4s infinite',
        'modal-in': 'modalIn 0.3s cubic-bezier(0.34,1.56,0.64,1)',
        'toast-in': 'toastIn 0.3s ease',
        'flash-border': 'flashBorder 1s ease-in-out infinite alternate',
        'spin': 'spin 0.7s linear infinite',
      },
    },
  },
  plugins: [],
}
