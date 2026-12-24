/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#090c12",
        panel: "#0f141f",
        panel2: "#151c2a",
        line: "#1f293b",
        think: "#3b82f6",
        act: "#10b981",
        observe: "#94a3b8",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
        mono: ["JetBrains Mono", "Menlo", "ui-monospace", "monospace"],
      },
      boxShadow: {
        panel: "0 1px 0 0 rgba(255,255,255,0.03) inset, 0 8px 30px -12px rgba(0,0,0,0.45)",
        glow: "0 0 0 1px rgba(59,130,246,0.28), 0 8px 24px -10px rgba(59,130,246,0.35)",
      },
    },
  },
  plugins: [],
};
