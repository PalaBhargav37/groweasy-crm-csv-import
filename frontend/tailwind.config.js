/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#14171F",
          900: "#1B1F2A",
          800: "#262B38",
          700: "#333949",
          500: "#5B6376",
          300: "#9AA2B4",
          100: "#E7E9EF",
        },
        ember: {
          50: "#FFF3EE",
          100: "#FFE3D6",
          400: "#FF8F5E",
          500: "#FF7A45",
          600: "#F0602A",
          700: "#C94B1E",
        },
        mint: {
          50: "#ECFBF4",
          400: "#3FBE8A",
          500: "#2AA374",
        },
      },
      fontFamily: {
        display: [
          "Avenir Next",
          "Segoe UI",
          "-apple-system",
          "BlinkMacSystemFont",
          "system-ui",
          "sans-serif",
        ],
        body: [
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Helvetica Neue",
          "Arial",
          "system-ui",
          "sans-serif",
        ],
        mono: [
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Consolas",
          "Liberation Mono",
          "monospace",
        ],
      },
      boxShadow: {
        panel: "0 1px 2px rgba(20,23,31,0.04), 0 8px 24px -8px rgba(20,23,31,0.10)",
      },
      borderRadius: {
        xl2: "1.25rem",
      },
    },
  },
  plugins: [],
};
