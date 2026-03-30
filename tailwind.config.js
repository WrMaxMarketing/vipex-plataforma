/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        vipex: {
          gold: '#C9A84C',
          'gold-light': '#E8D5A0',
          'gold-dark': '#A68A3E',
          dark: '#1A1A2E',
          'dark-light': '#16213E',
          'dark-medium': '#0F3460',
          accent: '#E94560',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
