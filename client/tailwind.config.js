/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          teal: '#00d4aa',
          'teal-dim': '#00b894',
          'teal-faint': 'rgba(0,212,170,0.12)',
          dark: '#07090f',
          card: '#0e1220',
          'card-hover': '#141828',
          border: 'rgba(255,255,255,0.08)',
        },
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'SF Pro Display', 'Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
