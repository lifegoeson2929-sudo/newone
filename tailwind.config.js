/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: '#0f0f17',
          secondary: '#1a1a2e',
          card: '#16213e',
          hover: '#1e2a45',
          border: '#2a2a4a',
        },
        accent: {
          DEFAULT: '#7c3aed',
          hover: '#6d28d9',
          light: '#a78bfa',
        },
        status: {
          todo: '#6b7280',
          inprogress: '#3b82f6',
          waiting: '#f59e0b',
          done: '#10b981',
        },
      },
      animation: {
        'fade-in': 'fadeIn 150ms ease-out',
        'slide-in-up': 'slideInUp 200ms cubic-bezier(0.16, 1, 0.3, 1)',
        'slide-out-down': 'slideOutDown 150ms ease-in',
      },
      keyframes: {
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        slideInUp: {
          from: { transform: 'translateY(24px)', opacity: '0' },
          to: { transform: 'translateY(0)', opacity: '1' },
        },
        slideOutDown: {
          from: { transform: 'translateY(0)', opacity: '1' },
          to: { transform: 'translateY(24px)', opacity: '0' },
        },
      },
    },
  },
  plugins: [],
}
