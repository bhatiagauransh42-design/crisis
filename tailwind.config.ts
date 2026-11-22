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
          bg: '#0B0F12',
          surface: '#13181F',
          card: '#181F28',
          'card-hover': '#202936',
          border: 'rgba(255, 255, 255, 0.08)',
          'border-active': 'rgba(168, 85, 247, 0.4)',
          
          // Green Matrix/Emerald Accents
          emerald: '#10B981',
          'emerald-glow': 'rgba(16, 185, 129, 0.25)',
          neonGreen: '#00F5D4',
          
          // Cyber Violet / Electric Purple Accents
          purple: '#A855F7',
          'purple-glow': 'rgba(168, 85, 247, 0.3)',
          violet: '#8B5CF6',
          deepViolet: '#6D28D9',
          
          // Slate & Muted Greys
          slate: '#94A3B8',
          grey: '#64748B',
          muted: '#475569',
        },
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'neon-purple': '0 0 25px rgba(168, 85, 247, 0.25), 0 0 1px #A855F7',
        'neon-green': '0 0 25px rgba(16, 185, 129, 0.25), 0 0 1px #10B981',
        'card-cyber': '0 8px 32px rgba(0, 0, 0, 0.45), 0 1px 2px rgba(255, 255, 255, 0.05)',
      },
    },
  },
  plugins: [],
};

export default config;
