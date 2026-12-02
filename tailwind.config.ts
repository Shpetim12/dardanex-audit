import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Dardanex green, taken from dardanex.com (oklch 0.749 0.225 146.6 = #00d14a).
        brand: {
          DEFAULT: "#00D14A",
          hover: "#1FE564",
          dark: "#019D44",
          deep: "#005B26",
        },
        // Near-black with a faint green tint.
        ink: {
          950: "#050806",
          900: "#090D0B",
          800: "#0F1512",
          700: "#161D19",
          600: "#202923",
          500: "#313B35",
        },
        score: {
          poor: "#FF5A4E",
          average: "#FFA53D",
          good: "#3BE17D",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(14px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
        drift: {
          "0%, 100%": { transform: "translate(0, 0) scale(1)" },
          "33%": { transform: "translate(40px, -30px) scale(1.08)" },
          "66%": { transform: "translate(-30px, 20px) scale(0.95)" },
        },
        "grid-pan": {
          "0%": { backgroundPosition: "0 0" },
          "100%": { backgroundPosition: "48px 48px" },
        },
        spin: {
          to: { transform: "rotate(360deg)" },
        },
        "spin-reverse": {
          to: { transform: "rotate(-360deg)" },
        },
        shimmer: {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(200%)" },
        },
        "pulse-ring": {
          "0%": { transform: "scale(0.9)", opacity: "0.7" },
          "100%": { transform: "scale(1.9)", opacity: "0" },
        },
        needle: {
          "0%": { transform: "rotate(-110deg)" },
          "35%": { transform: "rotate(60deg)" },
          "55%": { transform: "rotate(10deg)" },
          "75%": { transform: "rotate(85deg)" },
          "100%": { transform: "rotate(-110deg)" },
        },
        scan: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(400%)" },
        },
        "border-spin": {
          to: { "--angle": "360deg" },
        },
        "splash-out": {
          "0%, 70%": { opacity: "1", visibility: "visible" },
          "100%": { opacity: "0", visibility: "hidden" },
        },
        "splash-bar": {
          "0%": { transform: "scaleX(0)" },
          "100%": { transform: "scaleX(1)" },
        },
        "pop-in": {
          "0%": { opacity: "0", transform: "scale(0.6) rotate(-12deg)" },
          "60%": { opacity: "1", transform: "scale(1.06) rotate(2deg)" },
          "100%": { opacity: "1", transform: "scale(1) rotate(0)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.7s cubic-bezier(0.22, 1, 0.36, 1) both",
        "fade-in": "fade-in 0.6s ease-out both",
        float: "float 4s ease-in-out infinite",
        drift: "drift 18s ease-in-out infinite",
        "drift-slow": "drift 26s ease-in-out infinite reverse",
        "grid-pan": "grid-pan 6s linear infinite",
        "spin-slow": "spin 8s linear infinite",
        "spin-reverse": "spin-reverse 5s linear infinite",
        shimmer: "shimmer 1.8s ease-in-out infinite",
        "pulse-ring": "pulse-ring 2s cubic-bezier(0.2, 0.6, 0.4, 1) infinite",
        needle: "needle 3.2s cubic-bezier(0.45, 0, 0.25, 1) infinite",
        scan: "scan 2.4s ease-in-out infinite",
        "border-spin": "border-spin 4s linear infinite",
        "splash-out": "splash-out 1.15s ease-in forwards",
        "splash-bar": "splash-bar 0.8s cubic-bezier(0.65, 0, 0.35, 1) 0.1s both",
        "pop-in": "pop-in 0.7s cubic-bezier(0.22, 1, 0.36, 1) both",
      },
    },
  },
  plugins: [],
};

export default config;
