/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#285B4A',
          hover: '#1F493B',
          soft: '#EAF1EE',
          tint: '#DCE7E2',
        },
        terracotta: {
          DEFAULT: '#C47759',
          hover: '#B06447',
          soft: '#F7ECE7',
        },
        surface: {
          bg: '#F7F6F2',
          card: '#FFFFFF',
          muted: '#EFEEE8',
          subtle: '#F3F2EC',
        },
        ink: {
          primary: '#191B19',
          secondary: '#737873',
          tertiary: '#949893',
        },
        line: {
          DEFAULT: '#E7E7E1',
          strong: '#D4D4CC',
        },
        status: {
          success: '#23845B',
          'success-soft': '#E7F4EE',
          warning: '#D69A36',
          'warning-soft': '#FBF3E4',
          error: '#C94B4B',
          'error-soft': '#FBEAEA',
        },
      },
      fontFamily: {
        display: ['Manrope', 'Inter', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      maxWidth: {
        container: '1440px',
      },
      boxShadow: {
        card: '0 1px 2px rgba(25, 27, 25, 0.04)',
        'card-hover': '0 10px 28px -8px rgba(25, 27, 25, 0.10)',
        dropdown: '0 16px 40px -12px rgba(25, 27, 25, 0.14)',
        modal: '0 24px 64px -16px rgba(25, 27, 25, 0.22)',
      },
      borderRadius: {
        card: '14px',
        btn: '8px',
      },
    },
  },
  plugins: [],
};
