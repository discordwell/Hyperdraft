// The window as the design box reads it (SPEC §5.4): its size in CSS pixels and its pixel ratio, read once an
// animation frame and handed to React through useSyncExternalStore.
//
// The owner, 2026-12-06 (BRIEF 5.13): "it'd be nice to handle resizing much more gracefully because right now it
// just kind of awkwardly pops in." The size used to be React state set from the window's resize event. That event is
// not a React event, so React rendered the new layout a task later, after the browser had already painted the new
// window with the old layout: the screen cut off or off centre for a frame, then popping into place. React renders a
// change from an external store at once, before the frame is painted, and the stage resizes and draws again in the
// same commit (stage/StageCanvas.tsx, a layout effect), so the layout, the stage and the window change in one frame.
// The changes within a frame (a resize, a zoom's new pixel ratio) are read once, in that frame's animation callbacks,
// which run after the resize events and before paint.

import { useSyncExternalStore } from "react";

export type Viewport = { readonly w: number; readonly h: number; readonly dpr: number };

const listeners = new Set<() => void>();
let current: Viewport | null = null;
let queued = false;
let stopWatching: (() => void) | null = null;

function read(): Viewport {
  return { w: window.innerWidth, h: window.innerHeight, dpr: window.devicePixelRatio || 1 };
}

function snapshot(): Viewport {
  current ??= read();
  return current;
}

/** Reads the window in this frame's animation callbacks, once however many changes the frame brought. */
function changed(): void {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => {
    queued = false;
    const next = read();
    const was = snapshot();
    if (next.w === was.w && next.h === was.h && next.dpr === was.dpr) return;
    current = next;
    if (next.dpr !== was.dpr) watch();
    for (const fn of [...listeners]) fn();
  });
}

/** Listens for a resize and for the pixel ratio leaving its current value (a zoom, or a window moved to another screen). */
function watch(): void {
  stopWatching?.();
  const ratio = window.matchMedia?.(`(resolution: ${snapshot().dpr}dppx)`);
  window.addEventListener("resize", changed);
  ratio?.addEventListener("change", changed);
  stopWatching = () => {
    window.removeEventListener("resize", changed);
    ratio?.removeEventListener("change", changed);
  };
}

function subscribe(fn: () => void): () => void {
  listeners.add(fn);
  if (listeners.size === 1) {
    watch();
    // A change between the first read and this subscription.
    changed();
  }
  return () => {
    listeners.delete(fn);
    if (listeners.size > 0) return;
    stopWatching?.();
    stopWatching = null;
  };
}

/** The window now, re-rendering in the frame it changes. */
export function useViewport(): Viewport {
  return useSyncExternalStore(subscribe, snapshot, snapshot);
}
