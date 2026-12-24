import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, Info, Square, Trash2, X } from "lucide-react";

export type ConfirmTone = "danger" | "warning" | "primary";

export interface ConfirmOptions {
  title: string;
  description: string;
  target?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: ConfirmTone;
}

type ConfirmFn = (options: ConfirmOptions) => Promise<boolean>;

interface PendingConfirm extends ConfirmOptions {
  resolve: (value: boolean) => void;
}

const ConfirmContext = createContext<ConfirmFn | null>(null);

export function useConfirm(): ConfirmFn {
  const ctx = useContext(ConfirmContext);
  if (!ctx) {
    throw new Error("useConfirm must be used within ConfirmProvider");
  }
  return ctx;
}

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [pending, setPending] = useState<PendingConfirm | null>(null);
  const cancelBtnRef = useRef<HTMLButtonElement | null>(null);

  const confirm = useCallback<ConfirmFn>((options) => {
    return new Promise<boolean>((resolve) => {
      setPending({ ...options, resolve });
    });
  }, []);

  const settle = useCallback((accepted: boolean) => {
    setPending((current) => {
      if (current) current.resolve(accepted);
      return null;
    });
  }, []);

  useEffect(() => {
    if (!pending) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    cancelBtnRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        settle(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [pending, settle]);

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {pending &&
        createPortal(
          <ConfirmModal
            options={pending}
            cancelBtnRef={cancelBtnRef}
            onCancel={() => settle(false)}
            onConfirm={() => settle(true)}
          />,
          document.body
        )}
    </ConfirmContext.Provider>
  );
}

function ConfirmModal({
  options,
  cancelBtnRef,
  onCancel,
  onConfirm,
}: {
  options: ConfirmOptions;
  cancelBtnRef: React.RefObject<HTMLButtonElement>;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const tone = options.tone ?? "danger";
  const isStop = /stop/i.test(options.confirmLabel || options.title);

  const palette =
    tone === "danger"
      ? {
          topBar: "bg-rose-500",
          iconBox:
            "border-rose-500/25 bg-rose-500/10 text-rose-600 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300",
          confirmBtn:
            "inline-flex items-center justify-center gap-2 rounded-xl border border-rose-600 bg-rose-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-rose-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/40 dark:border-rose-500/50 dark:bg-rose-500/20 dark:text-rose-100 dark:hover:border-rose-400/70 dark:hover:bg-rose-500/30",
          Icon: Trash2,
        }
      : tone === "warning"
        ? {
            topBar: "bg-amber-500",
            iconBox:
              "border-amber-500/25 bg-amber-500/10 text-amber-600 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300",
            confirmBtn:
              "inline-flex items-center justify-center gap-2 rounded-xl border border-amber-600 bg-amber-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-amber-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/40 dark:border-amber-500/50 dark:bg-amber-500/20 dark:text-amber-100 dark:hover:border-amber-400/70 dark:hover:bg-amber-500/30",
            Icon: isStop ? Square : AlertTriangle,
          }
        : {
            topBar: "bg-indigo-500",
            iconBox:
              "border-indigo-500/25 bg-indigo-500/10 text-indigo-600 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300",
            confirmBtn:
              "inline-flex items-center justify-center gap-2 rounded-xl border border-indigo-600 bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 dark:border-indigo-500/50 dark:bg-indigo-500/25 dark:text-indigo-100 dark:hover:border-indigo-400/70 dark:hover:bg-indigo-500/35",
            Icon: Info,
          };

  const Icon = palette.Icon;

  return (
    <div
      className="animate-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      aria-describedby="confirm-dialog-desc"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <div className="animate-modal-in relative w-full max-w-md overflow-hidden rounded-2xl border border-line bg-surface shadow-elevated">
        <div className={`h-[3px] w-full ${palette.topBar}`} />

        <div className="relative p-6">
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close dialog"
            className="absolute right-4 top-4 rounded-lg p-1.5 text-muted transition hover:bg-surface2 hover:text-fg"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="flex items-start gap-4 pr-6">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${palette.iconBox}`}
            >
              <Icon className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <h2
                id="confirm-dialog-title"
                className="text-base font-semibold tracking-tight text-fg"
              >
                {options.title}
              </h2>
              <p
                id="confirm-dialog-desc"
                className="mt-1.5 text-sm leading-relaxed text-muted"
              >
                {options.description}
              </p>
              {options.target && (
                <div className="mt-3 truncate rounded-lg border border-line bg-code px-3 py-2 font-mono text-xs text-fg2">
                  {options.target}
                </div>
              )}
            </div>
          </div>

          <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-line/70 pt-4">
            <button
              ref={cancelBtnRef}
              type="button"
              onClick={onCancel}
              className="btn-secondary px-4"
            >
              {options.cancelLabel ?? "Cancel"}
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className={palette.confirmBtn}
            >
              {options.confirmLabel ?? "Confirm"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
