const { heroui } = require('@heroui/react')

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
    './node_modules/@heroui/theme/dist/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['Barlow Condensed', 'sans-serif'],
        body: ['DM Sans', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
    },
  },
  darkMode: 'class',
  plugins: [
    heroui({
      themes: {
        dark: {
          colors: {
            background: '#080c12',
            foreground: '#e2e8f2',
            primary: {
              DEFAULT: '#3b82f6',
              foreground: '#ffffff',
            },
            success: {
              DEFAULT: '#00c97a',
              foreground: '#ffffff',
            },
            warning: {
              DEFAULT: '#f59e0b',
              foreground: '#000000',
            },
            danger: {
              DEFAULT: '#f43f5e',
              foreground: '#ffffff',
            },
          },
        },
      },
    }),
  ],
}
