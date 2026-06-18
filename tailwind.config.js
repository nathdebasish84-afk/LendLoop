/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'ink': '#111412',
        'ink-card': '#1A1D18',
        'ink-raised': '#222620',
        'lime': '#C5F135',
        'lime-dim': '#A8D120',
        'borrowed': '#4ADE80',
        'overdue': '#F87171',
        'chalk': '#F2F5EC',
        'fog': '#8A9186',
        'border-dim': 'rgba(255,255,255,0.06)'
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'sans-serif'],
        mono: ['DM Mono', 'monospace'],
      }
    },
  },
  plugins: [],
}
