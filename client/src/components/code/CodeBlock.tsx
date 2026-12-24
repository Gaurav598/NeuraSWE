export function CodeBlock({ code, label }: { code: string; label?: string }) {
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-code">
      {label && (
        <div className="border-b border-line bg-surface2/60 px-3 py-1.5 text-[11px] font-medium uppercase tracking-wide text-muted">
          {label}
        </div>
      )}
      <pre className="max-h-80 overflow-auto p-3 text-xs leading-relaxed text-fg2">
        <code>{code}</code>
      </pre>
    </div>
  );
}
