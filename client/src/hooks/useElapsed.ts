import { useEffect, useState } from "react";

/** Ticks every `intervalMs` while `active` is true; idle when false. */
export function useNow(active: boolean, intervalMs = 1000): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!active) return;
    setNow(Date.now());
    const timer = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(timer);
  }, [active, intervalMs]);

  return now;
}

function parseUtcMs(iso: string): number {
  const normalized = /([zZ]|[+-]\d\d:\d\d)$/.test(iso) ? iso : `${iso}Z`;
  const parsed = Date.parse(normalized);
  return Number.isFinite(parsed) ? parsed : Date.now();
}

export function formatRunDuration(
  durationMs: number | null | undefined,
  createdAt: string,
  isLive: boolean,
  nowMs: number
): string {
  if (!isLive) {
    if (durationMs != null && durationMs > 0) {
      return `${(durationMs / 1000).toFixed(1)}s`;
    }
    return "—";
  }

  const elapsedSec = Math.max(0, Math.floor((nowMs - parseUtcMs(createdAt)) / 1000));
  if (elapsedSec < 60) {
    return `${elapsedSec}s`;
  }
  const mins = Math.floor(elapsedSec / 60);
  const secs = String(elapsedSec % 60).padStart(2, "0");
  return `${mins}m ${secs}s`;
}
