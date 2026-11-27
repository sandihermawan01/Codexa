import type { Config } from "tailwindcss";

// Design tokens diambil dari CodexaDesignSystem.png:
// canvas (#071110), surface (#001828), border (#9ce9cb pastel), ice (#86debb-ish),
// cyan (#0398e5), sky (#0284de), text (#efcef5 off-white), amber (#f3cd8e).
// Catatan: nilai hex berikut adalah estimasi dari swatch desain, sesuaikan jika Boss
// punya token exact dari design tool (Figma dsb).
export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#071110",
        surface: "#001828",
        border: "#9ce9cb",
        ice: "#5ec0b3",
        cyan: "#0398e5",
        sky: "#0284de",
        amber: "#f3cd8e",
        foreground: "#e9f5f2",
        muted: "#6d8a86",
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["IBM Flex Mono", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      borderRadius: {
        lg: "0.75rem",
        md: "0.5rem",
        sm: "0.375rem",
      },
    },
  },
  plugins: [],
} satisfies Config;
