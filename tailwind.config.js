/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        void: {
          DEFAULT: "#08080c",
          deep: "#050508",
          surface: "#0e0e16",
          raised: "#14141f",
        },
        border: {
          subtle: "rgba(255,255,255,0.06)",
          muted: "rgba(255,255,255,0.10)",
          glow: "rgba(255,255,255,0.18)",
        },
      },
      fontFamily: {
        system: [
          "-apple-system",
          "BlinkMacSystemFont",
          '"Segoe UI"',
          "system-ui",
          "sans-serif",
        ],
      },
      letterSpacing: {
        wide: "0.08em",
        wider: "0.15em",
        widest: "0.3em",
      },
      transitionDuration: {
        "400": "400ms",
        "600": "600ms",
        "800": "800ms",
        "1200": "1200ms",
      },
    },
  },
  plugins: [],
};
