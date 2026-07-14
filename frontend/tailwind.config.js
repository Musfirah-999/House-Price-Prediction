/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      colors: {
        surface: {
          DEFAULT: "#0f172a",
          light: "#1e293b",
          card: "rgba(15, 23, 42, 0.65)",
        },
        accent: {
          DEFAULT: "#6366f1",
          light: "#818cf8",
          purple: "#8b5cf6",
        },
      },
      boxShadow: {
        glow: "0 8px 32px rgba(99, 102, 241, 0.25)",
      },
    },
  },
  plugins: [],
};
