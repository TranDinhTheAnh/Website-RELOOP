module.exports = {
  content: ["./index.html", "./app.js", "./seller.js"],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          '"Plus Jakarta Sans"',
          '"Inter"',
          "-apple-system",
          '"BlinkMacSystemFont"',
          "sans-serif",
        ],
        display: ['"Fraunces"', '"Plus Jakarta Sans"', "serif"],
      },
      colors: {
        eco: {
          50: "#ECFDF5",
          100: "#D1FAE5",
          200: "#A7F3D0",
          500: "#10B981",
          600: "#059669",
          700: "#047857",
          900: "#064E3B",
        },
        sand: {
          50: "#FAF8F5",
          100: "#F5F2EB",
          200: "#E8E2D5",
          300: "#D5CBB8",
        },
        ink: {
          900: "#111827",
          700: "#374151",
          500: "#6B7280",
        },
      },
    },
  },
  plugins: [],
};
