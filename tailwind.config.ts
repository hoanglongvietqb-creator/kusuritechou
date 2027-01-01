import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Aluminium of a blister sheet, and the blue-black of a printed label.
        surface: {
          DEFAULT: "#edf2f5",
          elevated: "#ffffff",
        },
        foil: {
          DEFAULT: "#d9e2e8",
          dark: "#aebdc8",
        },
        foreground: "#17293d",
        muted: "#536373",
        border: "#d3dde4",
        // "dark" shades carry white text, so they must keep 4.5:1 contrast.
        "rose-med": {
          DEFAULT: "#e58aa8",
          dark: "#be2a5b",
        },
        water: {
          DEFAULT: "#4ba3db",
          dark: "#0f6ca8",
        },
        "emerald-nut": {
          DEFAULT: "#4db38c",
          dark: "#17755a",
        },
        "violet-ai": {
          DEFAULT: "#9c86de",
          dark: "#6445b8",
        },
        alarm: "#b3261e",
      },
      fontFamily: {
        // Rounded gothic ships with iOS and macOS, so nothing is downloaded.
        display: [
          "Hiragino Maru Gothic ProN",
          "Hiragino Maru Gothic Pro",
          "Hiragino Sans",
          "Noto Sans JP",
          "system-ui",
          "sans-serif",
        ],
        sans: [
          "Hiragino Sans",
          "Hiragino Kaku Gothic ProN",
          "Noto Sans JP",
          "system-ui",
          "sans-serif",
        ],
      },
    },
  },
  plugins: [],
};

export default config;
