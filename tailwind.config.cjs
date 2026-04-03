/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        chrome: {
          50: "#f7f4ed",
          100: "#efe7d9",
          200: "#dcc8a6",
          300: "#c8aa75",
          400: "#ad8448",
          500: "#8e6330",
          600: "#744d23",
          700: "#5f3f1f",
          800: "#4d331d",
          900: "#2b1d13"
        }
      },
      boxShadow: {
        glass: "0 24px 90px rgba(15, 23, 42, 0.28)"
      },
      fontFamily: {
        display: ["Inter", "Segoe UI Variable Display", "Aptos", "sans-serif"],
        body: ["Inter", "Segoe UI Variable Text", "Aptos", "sans-serif"]
      }
    }
  },
  plugins: []
};
