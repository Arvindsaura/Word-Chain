import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        black: "#000000",
        dark: "#0A0A0A",
        cardBlue: "#4A90E2",
        cardPurple: "#9B59B6",
        cardGreen: "#00FF66",
        cardRed: "#FF3B3B",
        cardBeige: "#F5E6D3",
      },
      fontFamily: {
        montserrat: ["var(--font-montserrat)", "sans-serif"],
      },
      borderRadius: {
        'card': '24px',
      },
    },
  },
  plugins: [],
};
export default config;
