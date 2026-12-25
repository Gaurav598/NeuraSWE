/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "rgb(var(--bg-canvas) / <alpha-value>)",
        surface: "rgb(var(--bg-surface) / <alpha-value>)",
        surface2: "rgb(var(--bg-surface-2) / <alpha-value>)",
        surface3: "rgb(var(--bg-surface-3) / <alpha-value>)",
        code: "rgb(var(--bg-code) / <alpha-value>)",
        line: "rgb(var(--border-line) / <alpha-value>)",
        lineStrong: "rgb(var(--border-strong) / <alpha-value>)",
        fg: "rgb(var(--text-primary) / <alpha-value>)",
        fg2: "rgb(var(--text-secondary) / <alpha-value>)",
        muted: "rgb(var(--text-muted) / <alpha-value>)",
        subtle: "rgb(var(--text-subtle) / <alpha-value>)",
        accent: "rgb(var(--accent) / <alpha-value>)",
        accentFg: "rgb(var(--accent-fg) / <alpha-value>)",
        mint: "rgb(var(--success) / <alpha-value>)",
        ink: "rgb(var(--bg-canvas) / <alpha-value>)",
        panel: "rgb(var(--bg-surface) / <alpha-value>)",
        panel2: "rgb(var(--bg-surface-2) / <alpha-value>)",
        think: "rgb(var(--accent) / <alpha-value>)",
        act: "rgb(var(--success) / <alpha-value>)",
        observe: "rgb(var(--text-muted) / <alpha-value>)",
      },
      fontFamily: {
        display: ["Space Grotesk", "Inter", "system-ui", "sans-serif"],
        sans: ["Inter", "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
        mono: ["JetBrains Mono", "Menlo", "ui-monospace", "monospace"],
      },
      boxShadow: {
        panel: "var(--shadow-panel)",
        elevated: "var(--shadow-elevated)",
        glow: "var(--shadow-focus)",
      },
    },
  },
  plugins: [],
};
