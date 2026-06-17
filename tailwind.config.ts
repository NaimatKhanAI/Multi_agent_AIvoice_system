import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#101820",
        grid: "#D7E2E8",
        civic: "#25A18E",
        alert: "#F4B942",
        signal: "#E94F37"
      },
      boxShadow: {
        soft: "0 18px 60px rgba(16, 24, 32, 0.12)"
      }
    }
  },
  plugins: []
};

export default config;
