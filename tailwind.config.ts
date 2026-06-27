import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Calm, clear, trustworthy. The whole point of this app is to take an
        // anxious topic and make it feel handled, so nothing here is flashy.
        ink: {
          DEFAULT: "#0F172A",
          muted: "#64748B",
        },
        surface: {
          DEFAULT: "#F8FAFC",
          card: "#FFFFFF",
          line: "#E2E8F0",
        },
        brand: {
          50: "#eff4ff",
          100: "#dbe6fe",
          500: "#1D4ED8",
          600: "#1e40af",
          700: "#1e3a8a",
        },
        // Urgency bands, keyed off days until a pass expires.
        band: {
          safe: "#16A34A",
          warning: "#D97706",
          urgent: "#DC2626",
          expired: "#6B7280",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
