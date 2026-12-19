/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: '#10243A',
          'navy-dark': '#0A1929',
          'navy-light': '#1B3554',
          blue: '#2563EB',
          'blue-dark': '#1D4ED8',
          teal: '#0D9488',
          'teal-dark': '#0F766E',
          surface: '#F7FAFC',
          card: '#FFFFFF',
          text: '#10243A',
          muted: '#64748B',
          border: '#E5E7EB',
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
        card: '0 1px 3px 0 rgba(16, 36, 58, 0.05), 0 1px 2px -1px rgba(16, 36, 58, 0.03)',
        'card-hover': '0 12px 28px -6px rgba(16, 36, 58, 0.10), 0 6px 12px -6px rgba(16, 36, 58, 0.05)',
        dropdown: '0 16px 36px -8px rgba(16, 36, 58, 0.16)',
        glow: '0 0 0 1px rgba(37, 99, 235, 0.12), 0 12px 30px -10px rgba(37, 99, 235, 0.22)',
      },
      borderRadius: {
        xl: '0.875rem',
        '2xl': '1.125rem',
        '3xl': '1.5rem',
      },
      animation: {
        'float-slow': 'floatSlow 6s ease-in-out infinite',
        'float-delayed': 'floatSlow 7s ease-in-out 1.5s infinite',
        'pulse-soft': 'pulseSoft 2.8s ease-in-out infinite',
        'dash-flow': 'dashFlow 2.2s linear infinite',
      },
      keyframes: {
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.55' },
        },
        dashFlow: {
          to: { strokeDashoffset: '-24' },
        },
      },
    },
  },
  plugins: [],
};
