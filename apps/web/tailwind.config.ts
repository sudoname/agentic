import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        discord: {
          dark: '#1e1f22',
          darker: '#2b2d31',
          darkest: '#313338',
          gray: '#383a40',
          text: '#dbdee1',
          textMuted: '#949ba4',
          accent: '#5865f2',
        },
      },
    },
  },
  plugins: [],
};

export default config;
