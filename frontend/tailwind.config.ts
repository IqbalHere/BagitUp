import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    fontFamily: {
      sans:  ['Poppins', 'system-ui', 'sans-serif'],
      serif: ['Domine', 'serif'],
      mono:  ['JetBrains Mono', 'monospace'],
    },
    extend: {
      colors: {
        // ── Brand palette ──────────────────────────────────────────
        tealgreen: '#016B61',      // primary
        coolseablue: '#70B2B2',    // secondary
        lightblue: '#9ECFD4',      // light accent
        cream: '#E5E9C5',          // background (light mode)
        skyblue: '#4FC3F7',        // hero accent
        deepblue: '#0288D1',       // hero deep
        mintgreen: '#81C784',      // success
        lavender: '#8B5CF6',
      },
      // ── Spacing extras ─────────────────────────────────────────
      spacing: {
        18: '4.5rem',
        22: '5.5rem',
        88: '22rem',
        112: '28rem',
        128: '32rem',
      },

      // ── Border radius ──────────────────────────────────────────
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },

      // ── Box shadows ────────────────────────────────────────────
      boxShadow: {
        'soft':    '0 2px 15px -3px rgba(0,0,0,.07), 0 10px 20px -2px rgba(0,0,0,.04)',
        'card':    '0 4px 24px rgba(0,0,0,.06)',
        'glow':    '0 0 20px rgba(139,92,246,.35)',
        'glow-teal':'0 0 20px rgba(1,107,97,.35)',
        'glass':   '0 8px 32px rgba(31,38,135,.12)',
        'heavy':   '0 25px 60px -12px rgba(0,0,0,.25)',
      },

      // ── Background patterns ────────────────────────────────────
      backgroundImage: {
        'gradient-brand': 'linear-gradient(135deg, #016B61 0%, #70B2B2 50%, #8B5CF6 100%)',
        'gradient-hero':  'linear-gradient(to bottom, rgba(0,0,0,.55) 0%, rgba(0,0,0,.25) 60%, rgba(0,0,0,.65) 100%)',
        'gradient-card':  'linear-gradient(135deg, rgba(255,255,255,.15) 0%, rgba(255,255,255,.05) 100%)',
      },

      // ── Animations ─────────────────────────────────────────────
      animation: {
        'fade-in':          'fadeIn 0.3s ease-out',
        'fade-up':          'fadeUp 0.4s ease-out',
        'fade-down':        'fadeDown 0.4s ease-out',
        'slide-in-left':    'slideInLeft 0.4s ease-out',
        'slide-in-right':   'slideInRight 0.4s ease-out',
        'scale-in':         'scaleIn 0.3s ease-out',
        'bounce-soft':      'bounceSoft 2s ease-in-out infinite',
        'pulse-glow':       'pulseGlow 2s ease-in-out infinite',
        'gradient':         'gradient 8s ease infinite',
        'float':            'float 6s ease-in-out infinite',
        'shimmer':          'shimmer 2s linear infinite',
      },
      keyframes: {
        fadeIn: {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        fadeUp: {
          '0%':   { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeDown: {
          '0%':   { opacity: '0', transform: 'translateY(-16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideInLeft: {
          '0%':   { opacity: '0', transform: 'translateX(-24px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        slideInRight: {
          '0%':   { opacity: '0', transform: 'translateX(24px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        scaleIn: {
          '0%':   { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        bounceSoft: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%':      { transform: 'translateY(-8px)' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 15px rgba(139,92,246,.3)' },
          '50%':      { boxShadow: '0 0 30px rgba(139,92,246,.6)' },
        },
        gradient: {
          '0%':   { backgroundPosition: '0% 50%' },
          '50%':  { backgroundPosition: '100% 50%' },
          '100%': { backgroundPosition: '0% 50%' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':      { transform: 'translateY(-12px)' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },

      // ── Transitions ────────────────────────────────────────────
      transitionTimingFunction: {
        'spring': 'cubic-bezier(0.175, 0.885, 0.32, 1.275)',
        'ease-out-quart': 'cubic-bezier(0.25, 1, 0.5, 1)',
      },
    },
  },
  plugins: [],
}

export default config
