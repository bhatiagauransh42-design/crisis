import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        crisis: {
          black: '#080808',
          dark: '#171717',
          card: '#1E1E1E',
          'card-hover': '#252525',
          red: '#D71920',
          'red-light': '#FF3B42',
          yellow: '#FFD43B',
          green: '#22C55E',
          grey: '#B8B8B8',
          muted: '#6B6B6B',
        },
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
    },
  },
  plugins: [],
};

export default config;
