/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink:       '#0d0905',
        deep:      '#1c1008',
        umber:     '#3a2210',
        bronze:    '#a0692a',
        gold:      '#c9a84c',
        'gold-light': '#e2c97e',
        parchment: '#f7f0e3',
        vellum:    '#fdfaf4',
        'warm-white': '#fffef9',
        'text-body':  '#2e1e0f',
        'text-muted': '#7a6248',
        'text-faint': '#b09070',
      },
      fontFamily: {
        serif:  ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans:   ['"Jost"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'sm-warm': '0 2px 12px rgba(13,9,5,.08)',
        'md-warm': '0 8px 32px rgba(13,9,5,.12)',
        'lg-warm': '0 20px 60px rgba(13,9,5,.18)',
        'xl-warm': '0 32px 80px rgba(13,9,5,.24)',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease forwards',
        'slide-up': 'slideUp 0.4s ease forwards',
        'spin-slow': 'spin 3s linear infinite',
      },
      keyframes: {
        fadeIn: { from: { opacity: 0 }, to: { opacity: 1 } },
        slideUp: { from: { opacity: 0, transform: 'translateY(20px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
      },
    },
  },
  plugins: [],
}
