import { Moon, Sun } from "lucide-react";
import { useTheme } from "../hooks/useTheme";

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const { theme, setTheme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  if (compact) {
    return (
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
        title={isDark ? "Switch to light mode" : "Switch to dark mode"}
        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface/80 text-muted transition hover:border-accent/40 hover:bg-surface2 hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/35"
      >
        {isDark ? <Sun className="h-4 w-4 text-amber-300" /> : <Moon className="h-4 w-4 text-sky-600" />}
      </button>
    );
  }

  return (
    <div
      role="group"
      aria-label="Color theme"
      className="relative grid grid-cols-2 rounded-xl border border-line bg-code/90 p-1"
    >
      {/* Animated sliding pill */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute bottom-1 top-1 w-[calc(50%-4px)] rounded-lg border border-lineStrong/70 bg-surface shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isDark ? "translate-x-[calc(100%+4px)] bg-surface2" : "translate-x-0"
        }`}
      />
      <button
        type="button"
        onClick={() => setTheme("light")}
        aria-pressed={!isDark}
        className={`relative z-10 flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
          !isDark ? "text-fg" : "text-muted hover:text-fg2"
        }`}
      >
        <Sun className={`h-3.5 w-3.5 ${!isDark ? "text-amber-500" : ""}`} />
        Light
      </button>
      <button
        type="button"
        onClick={() => setTheme("dark")}
        aria-pressed={isDark}
        className={`relative z-10 flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
          isDark ? "text-fg" : "text-muted hover:text-fg2"
        }`}
      >
        <Moon className={`h-3.5 w-3.5 ${isDark ? "text-sky-400" : ""}`} />
        Dark
      </button>
    </div>
  );
}
