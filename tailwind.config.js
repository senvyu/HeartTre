/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        void: 'var(--void)',
        deep: 'var(--deep)',
        surface: 'var(--surface)',
        elevate: 'var(--elevate)',
        border: 'var(--border)',
        ink: 'var(--ink)',
        'ink-soft': 'var(--ink-soft)',
        'ink-muted': 'var(--ink-muted)',
        gold: '#E8C87A',
        amber: '#F0B86E',
        rose: '#D4859A',
        teal: '#6ECFB8',
        lavender: '#9B8EC4',
        sky: '#7AB8E8',
        coral: '#E8917A',
      },
      fontFamily: {
        serif: ['"Noto Serif SC"', 'serif'],
        sans: ['"Noto Sans SC"', 'sans-serif'],
      },
      letterSpacing: {
        'wide-title': '3px',
      },
      boxShadow: {
        'glow-gold': '0 0 30px rgba(232, 200, 122, 0.4)',
        'glow-amber': '0 0 30px rgba(240, 184, 110, 0.4)',
        'glow-rose': '0 0 30px rgba(212, 133, 154, 0.4)',
        'glow-teal': '0 0 30px rgba(110, 207, 184, 0.4)',
        'glow-lavender': '0 0 30px rgba(155, 142, 196, 0.4)',
        'glow-sky': '0 0 30px rgba(122, 184, 232, 0.4)',
        'glow-coral': '0 0 30px rgba(232, 145, 122, 0.4)',
        'card': '0 4px 24px rgba(0, 0, 0, 0.3)',
      },
      borderRadius: {
        '2xl': '20px',
        '3xl': '28px',
      },
      animation: {
        'breathe': 'breathe 3s ease-in-out infinite',
        'float': 'float 6s ease-in-out infinite',
        'pulse-ring': 'pulseRing 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        breathe: {
          '0%, 100%': { transform: 'scale(1)', opacity: '0.8' },
          '50%': { transform: 'scale(1.08)', opacity: '1' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        pulseRing: {
          '0%': { transform: 'scale(0.8)', opacity: '0.8' },
          '100%': { transform: 'scale(2)', opacity: '0' },
        },
      },
    },
  },
  plugins: [],
}
