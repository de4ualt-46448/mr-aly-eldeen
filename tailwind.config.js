/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        background: '#111923',
        surface: '#202C39',
        accent: '#C3A46B',
        text: '#E9EDF2',
        muted: '#94a3b8',
        border: '#2d3a4d',
        foreground: '#E9EDF2',
        primary: '#3B82F6',
        'primary-foreground': '#111827',
        secondary: '#202C39',
        'secondary-foreground': '#E9EDF2',
        'muted-foreground': '#94a3b8',
        destructive: '#DC2626',
        'destructive-foreground': '#E9EDF2',
        input: '#2d3a4d',
        ring: '#3B82F6',
      },
      fontFamily: {
        sans: [
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'Roboto',
          'Helvetica Neue',
          'Arial',
          'Noto Sans Arabic',
          'Segoe UI Arabic',
          'sans-serif',
        ],
      },
    },
  },
  plugins: [],
};
