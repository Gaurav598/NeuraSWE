import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, CheckCircle2, Info, X } from "lucide-react";

export type ToastTone = "success" | "error" | "info";

interface ToastItem {
  id: number;
  tone: ToastTone;
  message: string;
}

interface ToastApi {
  success: (message: string) => void;
  error: (message: string) => void;
  info: (message: string) => void;
}

const ToastContext = createContext<ToastApi | null>(null);
const AUTO_DISMISS_MS = 4000;
const MAX_TOASTS = 4;

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within ToastProvider");
  }
  return ctx;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextId = useRef(1);

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const push = useCallback(
    (tone: ToastTone, message: string) => {
      const id = nextId.current++;
      setToasts((prev) => [...prev.slice(-(MAX_TOASTS - 1)), { id, tone, message }]);
      window.setTimeout(() => dismiss(id), AUTO_DISMISS_MS);
    },
    [dismiss]
  );

  const api = useMemo<ToastApi>(
    () => ({
      success: (message) => push("success", message),
      error: (message) => push("error", message),
      info: (message) => push("info", message),
    }),
    [push]
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      {toasts.length > 0 &&
        createPortal(
          <div
            className="pointer-events-none fixed bottom-5 right-5 z-[60] flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
            aria-live="polite"
          >
            {toasts.map((item) => {
              const style =
                item.tone === "success"
                  ? {
                      shell: "border-emerald-500/35 bg-panel/95 text-emerald-100",
                      icon: "text-emerald-400",
                      Icon: CheckCircle2,
                    }
                  : item.tone === "error"
                    ? {
                        shell: "border-rose-500/40 bg-panel/95 text-rose-100",
                        icon: "text-rose-400",
                        Icon: AlertTriangle,
                      }
                    : {
                        shell: "border-blue-500/35 bg-panel/95 text-blue-100",
                        icon: "text-blue-400",
                        Icon: Info,
                      };
              const Icon = style.Icon;
              return (
                <div
                  key={item.id}
                  className={`animate-toast-in pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-[0_16px_40px_-12px_rgba(0,0,0,0.8)] backdrop-blur-md ${style.shell}`}
                >
                  <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${style.icon}`} />
                  <span className="min-w-0 flex-1 break-words text-xs leading-relaxed">
                    {item.message}
                  </span>
                  <button
                    type="button"
                    onClick={() => dismiss(item.id)}
                    aria-label="Dismiss notification"
                    className="rounded-md p-0.5 text-slate-500 transition hover:bg-panel2 hover:text-slate-200"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>,
          document.body
        )}
    </ToastContext.Provider>
  );
}
