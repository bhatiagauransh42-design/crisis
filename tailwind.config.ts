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
        venom: {
          black: '#050507',
          dark: '#0B0B10',
          elevated: '#111118',
          card: 'rgba(11, 11, 16, 0.85)',
          'card-hover': 'rgba(18, 18, 26, 0.95)',
          border: 'rgba(255, 255, 255, 0.08)',
          'border-active': 'rgba(109, 40, 217, 0.5)',
          
          // White Venom Eyes / Emblem Accent
          white: '#F5F5F5',
          'white-glow': 'rgba(245, 245, 245, 0.5)',
          
          // Deep Symbiote Purple-Blue Glow (#3B1D6E to #6D28D9)
          purple: '#6D28D9',
          'purple-deep': '#3B1D6E',
          'purple-glow': 'rgba(109, 40, 217, 0.45)',
          violet: '#8B5CF6',
          plasma: '#A855F7',
          
          // Toxic Green and Crimson Sparing Highlights
          toxic: '#10B981',
          'toxic-glow': 'rgba(16, 185, 129, 0.4)',
          crimson: '#E11D48',
          'crimson-glow': 'rgba(225, 29, 72, 0.45)',
          
          // Slates & Symbiote Greys
          slate: '#9E9EAE',
          muted: '#5A5A6E',
        },
      },
      fontFamily: {
        display: ['Orbitron', 'Rajdhani', 'sans-serif'],
        data: ['Rajdhani', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
        sans: ['Rajdhani', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'venom-purple': '0 0 30px rgba(109, 40, 217, 0.4), 0 0 1px #6D28D9',
        'venom-white': '0 0 30px rgba(245, 245, 245, 0.4), 0 0 1px #F5F5F5',
        'venom-toxic': '0 0 30px rgba(16, 185, 129, 0.4), 0 0 1px #10B981',
        'venom-crimson': '0 0 30px rgba(225, 29, 72, 0.45), 0 0 1px #E11D48',
        'venom-panel': '0 16px 36px -6px rgba(5, 5, 7, 0.8), 0 0 1px 1px rgba(255, 255, 255, 0.04)',
      },
    },
  },
  plugins: [],
};

export default config;
