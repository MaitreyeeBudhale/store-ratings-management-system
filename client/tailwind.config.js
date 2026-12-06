/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#3f2f20", // deep brown: text, dark panel
        bronze: "#88652b", // accents, borders on focus
        gold: "#d8b764", // primary buttons, highlights
        sand: "#ccb690", // borders, muted text on dark
        stone: "#e0dbd5", // page background
        danger: "#9b2c1f", // error text (not in palette, needed for contrast)
      },
      fontFamily: {
        display: ["Fraunces", "Georgia", "serif"],
        sans: ["Figtree", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
