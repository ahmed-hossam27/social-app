/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        paper: "#F5F7F4",
        ink: "#10141A",
        thread: {
          50: "#EDFBF5",
          100: "#D3F5E5",
          200: "#A3E9C9",
          300: "#69D7A8",
          400: "#34BE87",
          500: "#159E6C",
          600: "#0F7B5C",
          700: "#0B6049",
          800: "#0A4C3B",
          900: "#083D30",
          950: "#04231C",
        },
        coral: {
          50: "#FDF1F6",
          100: "#FBDCEA",
          200: "#F6B4D3",
          300: "#EE84B4",
          400: "#E3548F",
          500: "#D42F70",
          600: "#B31E5A",
          700: "#8E1748",
        },
      },
      fontFamily: {
        display: ["'Bricolage Grotesque'", "sans-serif"],
        body: ["'Inter'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(16,20,26,0.04), 0 8px 24px -14px rgba(8,61,48,0.22)",
        pop: "0 16px 40px -12px rgba(8,61,48,0.32)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: 0, transform: "translateY(8px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
        "pop-in": {
          "0%": { opacity: 0, transform: "scale(0.94)" },
          "100%": { opacity: 1, transform: "scale(1)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-400px 0" },
          "100%": { backgroundPosition: "400px 0" },
        },
        "heart-pop": {
          "0%": { transform: "scale(1)" },
          "35%": { transform: "scale(1.35)" },
          "100%": { transform: "scale(1)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.45s cubic-bezier(0.16,1,0.3,1) both",
        "pop-in": "pop-in 0.3s cubic-bezier(0.16,1,0.3,1) both",
        shimmer: "shimmer 1.6s infinite linear",
        "heart-pop": "heart-pop 0.35s ease",
      },
    },
  },
  plugins: [],
};
