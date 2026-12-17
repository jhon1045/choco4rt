/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#241413',
        'ink-2': 'rgba(36,20,19,0.66)',
        'ink-3': 'rgba(36,20,19,0.45)',
        page: '#ffffff',
        sand: '#f7f2ee',
        teal: '#0f9d76',
        accent: '#e23744',
        'accent-dark': '#bd2634',
        'accent-soft': '#fdecec',
        hairline: 'rgba(36,20,19,0.09)',
        danger: '#e23744',
      },
      fontFamily: {
        display: ['Outfit', 'system-ui', 'Segoe UI', 'sans-serif'],
        sans: ['Outfit', 'system-ui', 'Segoe UI', 'sans-serif'],
      },
      boxShadow: {
        card: '0 10px 24px -18px rgba(36,20,19,0.45)',
        pop: '0 12px 26px -14px rgba(226,55,68,0.55)',
      },
      borderRadius: {
        xl2: '22px',
      },
    },
  },
  plugins: [],
};
