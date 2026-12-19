/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: '#123B70',
          'navy-dark': '#0C2A52',
          blue: '#2563EB',
          'blue-dark': '#1D4ED8',
          teal: '#0D9488',
          'teal-dark': '#0F766E',
          surface: '#F5F8FC',
          card: '#FFFFFF',
          text: '#172B4D',
          muted: '#64748B',
          border: '#E2E8F0',
        },
        status: {
          success: '#16A34A',
          warning: '#D97706',
          error: '#DC2626',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px 0 rgba(18, 59, 112, 0.06), 0 1px 2px -1px rgba(18, 59, 112, 0.04)',
        'card-hover': '0 10px 25px -5px rgba(18, 59, 112, 0.08), 0 8px 10px -6px rgba(18, 59, 112, 0.04)',
        dropdown: '0 12px 32px -4px rgba(18, 59, 112, 0.14)',
      },
      borderRadius: {
        xl: '0.875rem',
        '2xl': '1rem',
      },
    },
  },
  plugins: [],
};
