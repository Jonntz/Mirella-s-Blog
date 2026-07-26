/** @type {import('tailwindcss').Config} */
const c = (v) => `rgb(var(${v}) / <alpha-value>)`

module.exports = {
  darkMode: ['selector', '[data-theme="dark"]'],
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        page: c('--page'),
        surface: c('--surface'),
        'surface-alt': c('--bg-alt'),
        border: c('--border'),
        ink: {
          DEFAULT: c('--ink'),
          muted: c('--ink-muted'),
        },
        primary: {
          DEFAULT: c('--primary'),
          fill: c('--fill'),
          hover: c('--fill-hover'),
        },
        cafe: c('--cafe'),
        accent: {
          DEFAULT: c('--accent'),
          soft: c('--accent-soft'),
        },
        footer: {
          DEFAULT: c('--footer-bg'),
          muted: c('--footer-muted'),
          label: c('--footer-label'),
        },
        success: '#4C7A5B',
        error: '#B23B3B',
      },
      fontFamily: {
        serif: ['var(--font-lora)', 'Lora', 'Georgia', 'serif'],
        mono: ['var(--font-mono)', 'IBM Plex Mono', 'ui-monospace', 'monospace'],
      },
      fontSize: {
        // Escala fluida (mobile → desktop) — evita duplicar breakpoints em cada título.
        display: ['clamp(2rem, 1.15rem + 3.4vw, 3rem)', { lineHeight: '1.15', letterSpacing: '-0.02em' }],
        h1: ['clamp(1.75rem, 1.3rem + 1.8vw, 2.25rem)', { lineHeight: '1.2', letterSpacing: '-0.02em' }],
        h2: ['clamp(1.5rem, 1.3rem + 0.8vw, 1.75rem)', { lineHeight: '1.25' }],
        h3: ['clamp(1.25rem, 1.15rem + 0.4vw, 1.375rem)', { lineHeight: '1.3' }],
        h4: ['clamp(1.0625rem, 1rem + 0.2vw, 1.125rem)', { lineHeight: '1.4' }],
        lead: ['clamp(1rem, 0.95rem + 0.25vw, 1.125rem)', { lineHeight: '1.6' }],
        body: ['clamp(1rem, 0.98rem + 0.1vw, 1.0625rem)', { lineHeight: '1.75' }],
        small: ['0.875rem', { lineHeight: '1.5' }],
        caption: ['0.75rem', { lineHeight: '1.4', letterSpacing: '0.02em' }],
      },
      maxWidth: {
        container: '1280px',
        prose: '720px',
      },
      borderRadius: {
        sm: '0.375rem',
        md: '0.625rem',
        lg: '1rem',
        xl: '1.5rem',
      },
      boxShadow: {
        sm: '0 2px 8px rgba(36, 22, 16, 0.06)',
        md: '0 8px 24px rgba(36, 22, 16, 0.08)',
        lg: '0 16px 48px rgba(36, 22, 16, 0.12)',
        hover: '0 12px 32px rgba(36, 22, 16, 0.14)',
      },
      transitionTimingFunction: {
        apple: 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
      keyframes: {
        pulse: { '0%,100%': { opacity: '1' }, '50%': { opacity: '0.55' } },
        pop: { from: { opacity: '0', transform: 'scale(0.96)' }, to: { opacity: '1', transform: 'scale(1)' } },
        fade: { from: { opacity: '0', transform: 'translateY(8px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
      },
      animation: {
        pulse: 'pulse 1.5s ease-in-out infinite',
        pop: 'pop 200ms cubic-bezier(0.16,1,0.3,1)',
        fade: 'fade 300ms cubic-bezier(0.16,1,0.3,1)',
      },
    },
  },
  plugins: [],
}
