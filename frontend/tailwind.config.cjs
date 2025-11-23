/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './index.html',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        'classic-navy': '#0a192f',
        'classic-gold': '#d4af37',
        'classic-cream': '#f8f5f2',
        'classic-slate': '#8892b0',
        'brand-black': '#02040a',
        'brand-green': '#00ff9d',
        'leaf-dark': '#0B1210',
        'accent-green': '#19D57A',
        'accent-blue': '#2E7CF6',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        serif: ['"Space Grotesk"', 'sans-serif'],
        display: ['"Space Grotesk"', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
