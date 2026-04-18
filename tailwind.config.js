/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        surface: {
          900: "#05070a",
          800: "#0d1117",
          700: "#161b22",
          600: "#21262d",
          500: "#30363d",
          400: "#484f58",
        },
        accent: {
          DEFAULT: "#00c896",
          dark:    "#00a87e",
          light:   "#33d9ab",
        },
        danger:  "#f56565",
        warning: "#f6ad55",
        info:    "#63b3ed",
        purple:  "#b794f4",
      },
      fontFamily: {
        sans: ["'Syne'", "system-ui", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      boxShadow: {
        glass:  "0 4px 32px rgba(0,0,0,0.45)",
        card:   "0 1px 3px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.06)",
        glow:   "0 0 20px rgba(0,200,150,0.25)",
      },
    },
  },
  plugins: [],
};
