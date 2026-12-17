/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#f8f8f6",
        ink: "#20201e",
        muted: "#777772",
        line: "#e9e9e5",
      },
      boxShadow: {
        card: "0 1px 2px rgb(20 20 18 / 4%)",
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
