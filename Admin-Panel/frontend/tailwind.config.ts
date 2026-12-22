import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          900: '#0B2545',
          800: '#13315C',
        },
        ocean: {
          700: '#134074',
          500: '#1D6FA5',
        },
        amber: {
          500: '#F59E0B',
          600: '#EA580C',
        },
      },
    },
  },
  plugins: [],
};
export default config;
