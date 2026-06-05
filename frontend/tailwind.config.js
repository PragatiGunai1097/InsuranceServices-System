/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary:   { DEFAULT: '#1235e1', dark: '#0f1cb3', light: '#5c91ff' },
        navy:      { DEFAULT: '#0f172a', light: '#1e293b' },
        accent:    { DEFAULT: '#f57f00', light: '#ffbb4d', dark: '#d65f00' },
        success:   '#16a34a',
        danger:    '#dc2626',
      },
      fontFamily: {
        heading: ['"Playfair Display"', 'Georgia', 'serif'],
        body:    ['"Inter"', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        sm: '8px',
        lg: '16px',
      },
      boxShadow: {
        card: '0px 4px 20px -4px rgba(15,23,42,0.10)',
        'card-hover': '0px 20px 40px -8px rgba(15,23,42,0.22)',
        glow: '0 0 0 2px #1235e1, 0 20px 40px -8px rgba(18,53,225,0.2)',
      },
      keyframes: {
        shimmer:       { '0%': { backgroundPosition: '-200% 0' }, '100%': { backgroundPosition: '200% 0' } },
        gradientShift: { '0%,100%': { backgroundPosition: '0% 50%' }, '50%': { backgroundPosition: '100% 50%' } },
        fadeIn:        { from: { opacity: 0, transform: 'translateY(12px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
        float:         { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-8px)' } },
      },
      animation: {
        shimmer:        'shimmer 2.5s linear infinite',
        gradientShift:  'gradientShift 8s ease infinite',
        fadeIn:         'fadeIn 0.35s ease forwards',
        float:          'float 3s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
