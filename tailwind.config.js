/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          '"Segoe UI"',
          "Roboto",
          '"Helvetica Neue"',
          "Arial",
          "sans-serif",
        ],
        display: ["Orbitron", "system-ui", "sans-serif"],
        mono: [
          "JetBrains Mono",
          "Fira Code",
          "Consolas",
          "ui-monospace",
          "monospace",
        ],
      },
      animation: {
        "grid-shift": "grid-shift 20s linear infinite",
        "pulse-soft": "pulse-soft 4s ease-in-out infinite",
        "pulse-slow": "pulse-slow 3.5s ease-in-out infinite",
        breathe: "breathe 4s ease-in-out infinite",
        "pulse-bar": "pulse-bar 1.25s ease-in-out infinite",
        "shimmer": "shimmer 1.4s ease-in-out infinite",
        "shimmer-sweep": "shimmer-sweep 2.2s ease-in-out infinite",
        "progress-sheen": "progress-sheen 1.85s linear infinite",
        "status-breathe": "status-breathe 2s ease-in-out infinite",
        "cinematic-wave": "cinematic-wave 6s ease-in-out infinite",
        "cinematic-flow": "cinematic-flow 4.5s ease-in-out infinite",
        "cinematic-fall": "cinematic-fall 14s linear infinite",
      },
      keyframes: {
        "grid-shift": {
          "0%": { backgroundPosition: "0 0, 0 0" },
          "100%": { backgroundPosition: "48px 48px, 48px 48px" },
        },
        "pulse-soft": {
          "0%, 100%": { opacity: "0.4" },
          "50%": { opacity: "0.7" },
        },
        "pulse-slow": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.82" },
        },
        breathe: {
          "0%, 100%": { opacity: "0.3" },
          "50%": { opacity: "0.6" },
        },
        "pulse-bar": {
          "0%, 100%": { opacity: "0.55", transform: "scaleX(0.92)" },
          "50%": { opacity: "1", transform: "scaleX(1)" },
        },
        shimmer: {
          "0%, 100%": { opacity: "0.35" },
          "50%": { opacity: "0.65" },
        },
        "shimmer-sweep": {
          "0%": { transform: "translateX(-120%)" },
          "100%": { transform: "translateX(120%)" },
        },
        "progress-sheen": {
          "0%": { transform: "translateX(-120%) skewX(-14deg)", opacity: "0.25" },
          "35%": { opacity: "0.85" },
          "100%": { transform: "translateX(280%) skewX(-14deg)", opacity: "0.2" },
        },
        "status-breathe": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.5" },
        },
        "cinematic-wave": {
          "0%, 100%": { opacity: "0.5", transform: "translateX(0) scaleX(1)" },
          "50%": { opacity: "0.95", transform: "translateX(1.5%) scaleX(1.03)" },
        },
        "cinematic-flow": {
          "0%, 100%": { opacity: "0.4" },
          "50%": { opacity: "0.95" },
        },
        "cinematic-fall": {
          "0%": { transform: "translateY(-20%)" },
          "100%": { transform: "translateY(1200%)" },
        },
      },
      boxShadow: {
        glow: "0 0 24px rgba(34, 211, 238, 0.25), 0 0 48px rgba(34, 211, 238, 0.08)",
        "glow-sm": "0 0 12px rgba(34, 211, 238, 0.35)",
      },
    },
  },
  plugins: [],
};
