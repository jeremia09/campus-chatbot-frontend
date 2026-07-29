/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ["'Plus Jakarta Sans'", "Inter", "system-ui", "sans-serif"],
      },
      animation: {
        'soft-bounce': 'soft-bounce 0.8s ease-in-out infinite alternate',
      },
      keyframes: {
        'soft-bounce': {
          '0%': { transform: 'translateY(0)' },
          '100%': { transform: 'translateY(-6px)' }
        }
      }
    },
  },
  plugins: [],
};
