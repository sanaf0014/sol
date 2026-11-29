/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#FAF9F7',
        backdrop: '#F1F0ED',
        surface: '#FAF9F7',
        card: '#FFFFFF',
        hairline: '#E6E4E0',
        navy: '#0F2942',
        'on-surface': '#0F2942',
        muted: '#64748B',
        secondary: '#64748B',
        primary: '#0D7377',
        'primary-hover': '#0A5C5F',
        'primary-container': '#0D7377',
        'primary-tint': '#E8F5F5',
        'on-primary': '#FFFFFF',
        tertiary: '#0D7377',
        amber: '#B45309',
        crimson: '#B91C1C',
      },
      borderRadius: {
        DEFAULT: '0.25rem',
        md: '0.375rem',
        lg: '0.5rem',
        xl: '0.75rem',
        '2xl': '1rem',
        squircle: '0.875rem',
        full: '9999px',
      },
      fontFamily: {
        serif: ['"Newsreader"', 'Georgia', 'Cambria', 'serif'],
        sans: ['"DM Sans"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
