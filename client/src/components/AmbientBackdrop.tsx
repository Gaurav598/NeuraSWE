/**
 * Atmospheric drifting aurora backdrop + radial-masked micro dot-grid.
 * Runs purely on GPU-composited transforms (zero layout thrash).
 */
export function AmbientBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {/* Drifting luminous aurora fields */}
      <div className="aurora-orb-1 absolute -left-[12%] -top-[18%] h-[58vw] max-h-[680px] w-[58vw] max-w-[680px] rounded-full blur-[90px]" />
      <div className="aurora-orb-2 absolute -right-[10%] top-[6%] h-[48vw] max-h-[580px] w-[48vw] max-w-[580px] rounded-full blur-[95px]" />
      <div className="aurora-orb-3 absolute -bottom-[22%] left-[26%] h-[52vw] max-h-[620px] w-[52vw] max-w-[620px] rounded-full blur-[100px]" />

      {/* Architectural precision dot matrix */}
      <div className="bg-dot-grid absolute inset-0" />
    </div>
  );
}
