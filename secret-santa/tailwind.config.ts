import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./features/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        champagne: "#EFE3C8", gold: "#C9A04E", xmas: "#B5141B", pine: "#2E4A30", wine: "#5A1014",
        ink: "#2A0A0C",
      },
      fontFamily: { serif: ["var(--font-serif)", "Georgia", "serif"], sans: ["var(--font-sans)", "system-ui", "sans-serif"] },
      boxShadow: { card: "0 1px 0 rgba(255,255,255,.5) inset, 0 18px 40px -18px rgba(42,10,12,.45)" },
    },
  },
  plugins: [],
};
export default config;
