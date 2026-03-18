/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{ts,tsx,js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: '#0A0F2C',
        gold: '#F5A623',
        electric: '#1E90FF',
      },
      fontFamily: {
        sans: ['Poppins', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'glow-gold': '0 0 30px rgba(245, 166, 35, 0.35)',
        'glow-blue': '0 0 40px rgba(30, 144, 255, 0.45)',
      },
    },
  },
  plugins: [],
};

