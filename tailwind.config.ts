import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: 'class',
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        void: '#050508',
        surface: '#0d0d14',
        elevated: '#13131f',
        border: '#1e1e30',
        'text-primary': '#e8e8f0',
        'text-muted': '#6b6b8a',
        nebula: '#7c3aed',
        star: '#a78bfa',
        aurora: '#06b6d4',
        supernova: '#f59e0b',
      },
      fontFamily: {
        display: ['Syne', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      backgroundImage: {
        'nebula-gradient': 'radial-gradient(ellipse at top, rgba(124,58,237,0.15) 0%, transparent 60%)',
        'aurora-gradient': 'linear-gradient(135deg, rgba(6,182,212,0.1) 0%, rgba(124,58,237,0.1) 100%)',
      },
      boxShadow: {
        nebula: '0 0 40px rgba(124,58,237,0.15)',
        'nebula-lg': '0 0 80px rgba(124,58,237,0.25)',
        aurora: '0 0 40px rgba(6,182,212,0.15)',
        star: '0 0 20px rgba(167,139,250,0.3)',
      },
      animation: {
        'aurora-border': 'aurora-border 4s ease infinite alternate',
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        'fade-in': 'fade-in 0.5s ease-out',
        'slide-up': 'slide-up 0.4s ease-out',
        'star-twinkle': 'star-twinkle 3s ease-in-out infinite',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        'aurora-border': {
          '0%': { borderColor: 'rgba(6,182,212,0.5)', boxShadow: '0 0 20px rgba(6,182,212,0.2)' },
          '50%': { borderColor: 'rgba(124,58,237,0.5)', boxShadow: '0 0 30px rgba(124,58,237,0.3)' },
          '100%': { borderColor: 'rgba(245,158,11,0.5)', boxShadow: '0 0 20px rgba(245,158,11,0.2)' },
        },
        'pulse-glow': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.6' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'slide-up': {
          '0%': { transform: 'translateY(12px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        'star-twinkle': {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.4', transform: 'scale(0.8)' },
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
    },
  },
  plugins: [],
}

export default config
