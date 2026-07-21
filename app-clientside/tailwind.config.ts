import type { Config } from "tailwindcss";

// "Sunlit Voyage" — bright premium travel-food palette.
// Token names kept stable; values fully recolored (no dark/brown themes).
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#173042",        // harbor navy — text (blue-toned, never black/brown)
        paper: "#F7FAFA",      // bright sea-glass — app background
        saffron: {
          DEFAULT: "#FF5A36",  // sunset coral — primary, appetite + optimism
          soft: "#FFE9E2",
          deep: "#E03E1C",
        },
        basil: {
          DEFAULT: "#0E7C7B",  // lagoon teal — travel, trust
          soft: "#E0F1F0",
        },
        berry: "#D84A77",      // dragonfruit — sweet accent
        gold: "#FFB627",       // golden sun — ratings
        muted: "#5B7280",      // secondary text
        line: "#E3EAEC",       // hairlines
      },
      fontFamily: {
        display: ["var(--font-fraunces)", "Georgia", "serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      borderRadius: { card: "1.25rem" },
      boxShadow: {
        soft: "0 1px 2px rgba(23,48,66,0.04), 0 8px 24px -12px rgba(23,48,66,0.14)",
        lift: "0 2px 4px rgba(23,48,66,0.06), 0 18px 40px -18px rgba(23,48,66,0.22)",
      },
      keyframes: {
        "fade-up": {
          from: { opacity: "0", transform: "translateY(12px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: { "100%": { transform: "translateX(100%)" } },
      },
      animation: { "fade-up": "fade-up 0.5s cubic-bezier(0.16,1,0.3,1) both" },
    },
  },
  plugins: [],
};

export default config;
