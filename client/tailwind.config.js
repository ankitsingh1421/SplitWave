/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Sora'", "system-ui", "sans-serif"],
        sans: ["'Inter'", "system-ui", "sans-serif"],
      },
      colors: {
        brand: {
          50: "#effcf8",
          100: "#c8f6e8",
          200: "#91edd2",
          300: "#5cdebc",
          400: "#2fcaa3",
          500: "#18B394",
          600: "#129c81",
          700: "#0F766E",
          800: "#0d5f5a",
          900: "#0b4a47",
        },
        surface: {
          dark: "#111827",
          darkCard: "#171F2E",
          darkBorder: "#232D3F",
          light: "#F8FAFC",
          lightCard: "#FFFFFF",
          lightBorder: "#E5E9F0",
        },
        positive: "#22C55E",
        negative: "#F97066",
        warn: "#FBBF24",
      },
      borderRadius: {
        xl: "1rem",
        "2xl": "1.25rem",
        "3xl": "1.75rem",
      },
      boxShadow: {
        soft: "0 8px 30px -12px rgba(0,0,0,0.25)",
        card: "0 1px 2px rgba(0,0,0,0.04), 0 4px 20px -8px rgba(0,0,0,0.12)",
      },
      keyframes: {
        "pulse-ring": {
          "0%": { transform: "scale(0.9)", opacity: "0.6" },
          "100%": { transform: "scale(1.6)", opacity: "0" },
        },
      },
      animation: {
        "pulse-ring": "pulse-ring 1.6s cubic-bezier(0.2,0.6,0.4,1) infinite",
      },
    },
  },
  plugins: [],
};
