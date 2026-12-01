/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'dark-bg': '#0d0d14',
        'dark-surface': '#13131f',
        'dark-card': '#1a1a2e',
        'dark-border': '#2a2a45',
        gold: '#c9a84c',
        'gold-light': '#e8c86d',
        crimson: '#8b1a1a',
        'crimson-light': '#c0392b',
      },
      fontFamily: {
        display: ['Cinzel', 'Georgia', 'serif'],
        body: ['"Crimson Text"', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
}
