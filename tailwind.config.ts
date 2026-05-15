import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        night: "#08060D",
        wine: "#120A1F",
        violet: "#171020",
        champagne: "#D8B46A",
        cream: "#FFF8EA",
        muted: "#CFC4B5"
      },
      boxShadow: {
        glow: "0 0 42px rgba(216, 180, 106, 0.22)",
        soft: "0 24px 80px rgba(0, 0, 0, 0.35)"
      },
      fontFamily: {
        display: ["Georgia", "Times New Roman", "serif"],
        body: ["Inter", "Segoe UI", "Arial", "sans-serif"]
      },
      keyframes: {
        wave: {
          "0%, 100%": { transform: "scaleY(0.35)", opacity: "0.55" },
          "50%": { transform: "scaleY(1)", opacity: "1" }
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" }
        },
        shimmer: {
          "0%": { backgroundPosition: "200% 0" },
          "100%": { backgroundPosition: "-200% 0" }
        }
      },
      animation: {
        wave: "wave 1.2s ease-in-out infinite",
        float: "float 5s ease-in-out infinite",
        shimmer: "shimmer 3.5s linear infinite"
      }
    }
  },
  plugins: []
};

export default config;
