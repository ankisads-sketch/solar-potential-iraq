/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        amber: {
          400: "#fbbf24",
          500: "#f59e0b",
          600: "#d97706",
        },
        cobalt: {
          500: "#2f6df6",
          700: "#173b94",
        },
        ink: {
          950: "#050816",
          900: "#0a1024",
          800: "#111b38",
        },
        mist: {
          100: "#e8edf8",
          200: "#c7d4f1",
          300: "#94a8d4",
        },
      },
      fontFamily: {
        display: ["Georgia", "serif"],
        body: ["'Segoe UI'", "Tahoma", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(255,255,255,0.04), 0 20px 80px rgba(10,16,36,0.6)",
      },
      backgroundImage: {
        "solar-radial":
          "radial-gradient(circle at top, rgba(245,158,11,0.22), transparent 36%), radial-gradient(circle at 75% 10%, rgba(47,109,246,0.22), transparent 28%)",
      },
    },
  },
  plugins: [],
};
