import { useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";
import type { LiveStep } from "../types";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "";
const MAX_CACHED_EVENTS = 200;

let sharedSocket: Socket | null = null;
const eventsCache = new Map<string, LiveStep[]>();
const statusCache = new Map<string, string>();
const completedCache = new Map<string, { status: string; pr_url?: string }>();

function getSocket(): Socket {
  if (!sharedSocket) {
    sharedSocket = io(SOCKET_URL, {
      path: "/socket.io",
      transports: ["websocket", "polling"],
    });
  }
  return sharedSocket;
}

function appendCachedEvent(runId: string, event: LiveStep): LiveStep[] {
  const prev = eventsCache.get(runId) ?? [];
  const next = [...prev, event];
  const trimmed = next.length > MAX_CACHED_EVENTS ? next.slice(-MAX_CACHED_EVENTS) : next;
  eventsCache.set(runId, trimmed);
  return trimmed;
}

/** Subscribe to a run's live status and reasoning steps with SPA navigation caching. */
export function useLiveRun(runId: string | undefined) {
  const [events, setEvents] = useState<LiveStep[]>(() => (runId ? eventsCache.get(runId) ?? [] : []));
  const [connected, setConnected] = useState(() => sharedSocket?.connected ?? false);
  const [liveStatus, setLiveStatus] = useState<string | null>(() =>
    runId ? statusCache.get(runId) ?? null : null
  );
  const [completed, setCompleted] = useState<{ status: string; pr_url?: string } | null>(() =>
    runId ? completedCache.get(runId) ?? null : null
  );

  useEffect(() => {
    if (!runId) {
      setEvents([]);
      setLiveStatus(null);
      setCompleted(null);
      return;
    }

    // Hydrate immediately from in-memory cache when navigating back to this run.
    setEvents(eventsCache.get(runId) ?? []);
    setLiveStatus(statusCache.get(runId) ?? null);
    setCompleted(completedCache.get(runId) ?? null);

    const socket = getSocket();

    const onConnect = () => {
      setConnected(true);
      socket.emit("subscribe", { run_id: runId });
    };
    const onDisconnect = () => setConnected(false);
    const onStep = (e: LiveStep) => {
      if (e.run_id !== runId) return;
      const updated = appendCachedEvent(runId, e);
      setEvents(updated);
    };
    const onStatus = (e: { run_id: string; status: string }) => {
      if (e.run_id !== runId || !e.status) return;
      statusCache.set(runId, e.status);
      setLiveStatus(e.status);
    };
    const onComplete = (e: { run_id: string; status: string; pr_url?: string }) => {
      if (e.run_id !== runId) return;
      const done = { status: e.status, pr_url: e.pr_url };
      completedCache.set(runId, done);
      statusCache.set(runId, e.status);
      setCompleted(done);
      setLiveStatus(e.status);
    };

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("agent:step", onStep);
    socket.on("run:status", onStatus);
    socket.on("run:complete", onComplete);
    if (socket.connected) onConnect();

    return () => {
      socket.emit("unsubscribe", { run_id: runId });
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("agent:step", onStep);
      socket.off("run:status", onStatus);
      socket.off("run:complete", onComplete);
    };
  }, [runId]);

  return { events, connected, liveStatus, completed };
}

export interface LiveRunSummaryPatch {
  status?: string;
  step?: number;
  pr_url?: string;
}

/** Subscribe to global run updates so RunsList shows live step counts & status transitions. */
export function useLiveRunsSummary(enabled: boolean, onRunComplete?: () => void) {
  const [patches, setPatches] = useState<Record<string, LiveRunSummaryPatch>>({});

  useEffect(() => {
    if (!enabled) return;
    const socket = getSocket();

    const onConnect = () => {
      socket.emit("subscribe_global", {});
    };
    const onStep = (e: LiveStep) => {
      if (!e.run_id) return;
      if (typeof e.step === "number") {
        setPatches((prev) => {
          const cur = prev[e.run_id] ?? {};
          const nextStep = Math.max(cur.step ?? 0, e.step ?? 0);
          if (cur.step === nextStep && cur.status === (cur.status || "RUNNING")) return prev;
          return {
            ...prev,
            [e.run_id]: { ...cur, status: cur.status || "RUNNING", step: nextStep },
          };
        });
      }
    };
    const onStatus = (e: { run_id: string; status: string }) => {
      if (!e.run_id || !e.status) return;
      setPatches((prev) => ({
        ...prev,
        [e.run_id]: { ...(prev[e.run_id] ?? {}), status: e.status },
      }));
    };
    const onComplete = (e: { run_id: string; status: string; pr_url?: string }) => {
      if (!e.run_id) return;
      setPatches((prev) => ({
        ...prev,
        [e.run_id]: {
          ...(prev[e.run_id] ?? {}),
          status: e.status,
          pr_url: e.pr_url,
        },
      }));
      onRunComplete?.();
    };

    socket.on("connect", onConnect);
    socket.on("agent:step", onStep);
    socket.on("run:status", onStatus);
    socket.on("run:complete", onComplete);
    if (socket.connected) onConnect();

    return () => {
      socket.emit("unsubscribe_global", {});
      socket.off("connect", onConnect);
      socket.off("agent:step", onStep);
      socket.off("run:status", onStatus);
      socket.off("run:complete", onComplete);
    };
  }, [enabled, onRunComplete]);

  return patches;
}
