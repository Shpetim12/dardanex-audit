import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#E0B800",
          hover: "#F2C900",
          dark: "#B89700",
        },
        ink: {
          950: "#07080A",
          900: "#0B0D10",
          800: "#12151A",
          700: "#1A1E25",
          600: "#252A33",
          500: "#363C47",
        },
        score: {
          poor: "#FF5A4E",
          average: "#FFA53D",
          good: "#22D37A",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.5s ease-out both",
      },
    },
  },
  plugins: [],
};

export default config;
