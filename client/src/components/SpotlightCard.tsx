import { useRef, type HTMLAttributes, type MouseEvent } from "react";

/**
 * Interactive glass card with a 60fps cursor-tracking radial spotlight sheen.
 * Mutates CSS custom properties directly on the DOM node (zero React re-renders).
 */
export function SpotlightCard({
  className = "",
  onMouseMove,
  children,
  ...rest
}: HTMLAttributes<HTMLDivElement>) {
  const ref = useRef<HTMLDivElement | null>(null);

  function handleMove(event: MouseEvent<HTMLDivElement>) {
    const el = ref.current;
    if (el) {
      const rect = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${event.clientX - rect.left}px`);
      el.style.setProperty("--my", `${event.clientY - rect.top}px`);
    }
    onMouseMove?.(event);
  }

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      className={`surface-card spotlight-card ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}
