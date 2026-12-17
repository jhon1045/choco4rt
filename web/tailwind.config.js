/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#4d3533',
        'ink-2': 'rgba(77,53,51,0.7)',
        'ink-3': 'rgba(77,53,51,0.5)',
        page: '#fdfcfb',
        sand: '#f6f2ef',
        teal: '#73a89a',
        hairline: 'rgba(77,53,51,0.1)',
        danger: '#ed313e',
      },
      fontFamily: {
        display: ['Aime', 'Georgia', 'serif'],
        sans: ['"GT America"', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
      },
      borderRadius: {
        xl2: '22px',
      },
    },
  },
  plugins: [],
};
