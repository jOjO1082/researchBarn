/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{html,js}"],
  theme: {
    extend: {
          colors: {
            primary:       '#0F172A',
            accent:        '#4F46E5',
            'accent-dark': '#4338CA',
            'accent-light':'#EEF2FF',
            'accent-ring': '#C7D2FE',
            muted:         '#64748B',
            'dark-surface':'#1E293B',
            'dark-border': '#334155',
            'dark-muted':  '#64748B',
            'indigo-200':  '#C7D2FE',
            'indigo-300':  '#A5B4FC',
            'indigo-400':  '#818CF8',
            'indigo-500':  '#6366F1',
          },
          fontFamily: {
            sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
          },
          letterSpacing: {
            tightest: '-0.04em',
            tighter2: '-0.035em',
          },
          animation: {
            'pulse-dot': 'pulse-dot 2s ease-in-out infinite',
            'fade-in-up': 'fade-in-up 0.5s ease forwards',
          },
          keyframes: {
            'pulse-dot': {
              '0%, 100%': { opacity: '1' },
              '50%':      { opacity: '0.3' },
            },
            'fade-in-up': {
              from: { opacity: '0', transform: 'translateY(24px)' },
              to:   { opacity: '1', transform: 'translateY(0)' },
            },
          },
        },
  },
  plugins: [],
}

