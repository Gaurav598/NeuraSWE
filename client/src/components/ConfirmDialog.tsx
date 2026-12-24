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
          accent: "from-rose-500/20 via-rose-500/5 to-transparent",
          iconBox: "border-rose-500/30 bg-rose-500/15 text-rose-300",
          confirmBtn:
            "inline-flex items-center justify-center gap-2 rounded-xl border border-rose-500/50 bg-rose-500/20 px-4 py-2 text-xs font-semibold text-rose-100 transition hover:border-rose-400/70 hover:bg-rose-500/30 focus:outline-none focus:ring-2 focus:ring-rose-500/35",
          Icon: Trash2,
        }
      : tone === "warning"
        ? {
            accent: "from-amber-500/20 via-amber-500/5 to-transparent",
            iconBox: "border-amber-500/30 bg-amber-500/15 text-amber-300",
            confirmBtn:
              "inline-flex items-center justify-center gap-2 rounded-xl border border-amber-500/50 bg-amber-500/20 px-4 py-2 text-xs font-semibold text-amber-100 transition hover:border-amber-400/70 hover:bg-amber-500/30 focus:outline-none focus:ring-2 focus:ring-amber-500/35",
            Icon: isStop ? Square : AlertTriangle,
          }
        : {
            accent: "from-blue-500/20 via-blue-500/5 to-transparent",
            iconBox: "border-blue-500/30 bg-blue-500/15 text-blue-300",
            confirmBtn:
              "inline-flex items-center justify-center gap-2 rounded-xl border border-blue-500/50 bg-blue-500/25 px-4 py-2 text-xs font-semibold text-blue-100 transition hover:border-blue-400/70 hover:bg-blue-500/35 focus:outline-none focus:ring-2 focus:ring-blue-500/35",
            Icon: Info,
          };

  const Icon = palette.Icon;

  return (
    <div
      className="animate-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      aria-describedby="confirm-dialog-desc"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <div className="animate-modal-in relative w-full max-w-md overflow-hidden rounded-2xl border border-line bg-panel shadow-[0_24px_80px_-12px_rgba(0,0,0,0.85),0_0_0_1px_rgba(255,255,255,0.03)_inset]">
        <div
          className={`pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b ${palette.accent}`}
        />

        <div className="relative p-6">
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close dialog"
            className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-500 transition hover:bg-panel2 hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="flex items-start gap-4 pr-6">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${palette.iconBox}`}
            >
              <Icon className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <h2
                id="confirm-dialog-title"
                className="text-base font-semibold tracking-tight text-slate-50"
              >
                {options.title}
              </h2>
              <p
                id="confirm-dialog-desc"
                className="mt-1.5 text-sm leading-relaxed text-slate-400"
              >
                {options.description}
              </p>
              {options.target && (
                <div className="mt-3 truncate rounded-lg border border-line/80 bg-ink/70 px-3 py-2 font-mono text-xs text-slate-200">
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
              className="btn-secondary px-4 focus:outline-none focus:ring-2 focus:ring-slate-500/40"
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
