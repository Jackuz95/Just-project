import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef4ff",
          100: "#dbe7fe",
          500: "#3b6fed",
          600: "#2954d4",
          700: "#1f3fa3",
          900: "#131f4d",
        },
      },
    },
  },
  plugins: [],
};

export default config;
