/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#1b1c1c',
        'ink-2': '#5b403b',
        'ink-3': '#777777',
        page: '#fbf9f9',
        sand: '#f5f3f3',
        teal: '#166534',
        accent: '#b51d04',
        'accent-dark': '#8d1603',
        'accent-soft': '#ffede9',
        cacao: '#7c5543',
        gold: '#8d4b00',
        'gold-soft': '#ffede3',
        hairline: '#e3e2e2',
        danger: '#ba1a1a',
      },
      fontFamily: {
        display: ['"Instrument Sans"', 'system-ui', 'Segoe UI', 'sans-serif'],
        sans: ['Alata', 'system-ui', 'Segoe UI', 'sans-serif'],
        mono: ['"Source Code Pro"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        card: 'none',
        pop: '0 8px 18px -12px rgba(181,29,4,0.45)',
      },
      borderRadius: {
        xl2: '22px',
      },
    },
  },
  plugins: [],
};
