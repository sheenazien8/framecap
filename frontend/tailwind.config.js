/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'bg-primary': '#1e1e2e',
        'bg-secondary': '#2a2a3c',
        'bg-tertiary': '#353548',
        'bg-hover': '#3f3f5a',
        'accent': '#5b6abf',
        'accent-hover': '#6b7acf',
        'accent-active': '#7b8adf',
        'danger': '#e74c3c',
        'success': '#2ecc71',
        'warning': '#f39c12',
        'text-primary': '#e0e0e8',
        'text-secondary': '#a0a0b8',
        'text-muted': '#6c6c85',
        'border': '#3a3a50',
        'recording-pulse': '#e74c3c',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
    },
  },
  plugins: [],
}
