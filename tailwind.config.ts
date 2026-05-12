import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        gold: '#c9a84c',
        'dark-900': '#070709',
        'dark-800': '#0a0a0f',
        'dark-700': '#0d0d12',
        'light-50': '#f8f7f4',
        'light-100': '#f0eeea',
      },
      fontFamily: {
        serif: ['Playfair Display', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

export default config
