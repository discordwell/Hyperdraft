// The window as the design box reads it (SPEC §5.4): its size in CSS pixels, its pixel ratio, the parts of it a
// device keeps for itself (a notch, the home bar: the safe-area insets) and which way it is held, read once an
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
//
// On a phone (the YARD kit, DESIGN 1.1). The size is `innerWidth` by `innerHeight`, the dynamic viewport: on iOS
// Safari and Android Chrome it is the part the browser's bars leave, and it changes as they move, as CSS's `100dvh`
// does (theme/css.ts draws `#root` at `100dvh`), while the on-screen keyboard leaves it as it is (a keyboard over the
// wiki's ask box must not refit the game); `visualViewport` does shrink for the keyboard and for a pinch, so it is
// listened to (iOS moves its bars through it) and never read for the size. Measured in Playwright 1.65's Chromium and
// WebKit at 844x390, 750x340, 390x844 and 1440x900, desk and mobile: `innerWidth`/`innerHeight`, the root's client
// size, `visualViewport` and 100dvh, 100svh and 100lvh probes agree to the pixel in both, turned or not; neither engine
// emulates a moving bar or a notch, so those were not measurable here. The insets are `env(safe-area-inset-*)`, which a
// script cannot read: a hidden probe padded by them is measured. A turn of the phone is read again a moment later too,
// as iOS reports a turn's new size late.

import { useSyncExternalStore } from "react";
import type { Insets } from "../layout/screens.ts";
import { NO_INSETS } from "../layout/screens.ts";

export type Viewport = {
  readonly w: number;
  readonly h: number;
  readonly dpr: number;
  /** The safe-area insets in CSS px: zero on a desk's screen and wherever the page is not drawn under the device's own parts. */
  readonly insets: Insets;
  /** Held upright (taller than wide). */
  readonly upright: boolean;
};

const listeners = new Set<() => void>();
let current: Viewport | null = null;
let queued = false;
let stopWatching: (() => void) | null = null;
let probe: HTMLElement | null = null;

/** A turn's size may come late on iOS: read again this long after it. */
const TURN_SETTLE_MS = 300;

/** The probe padded by the safe-area insets (made once, outside React's tree). */
function insetProbe(): HTMLElement | null {
  if (probe !== null && probe.isConnected) return probe;
  if (typeof document === "undefined" || document.body === null) return null;
  probe = document.createElement("div");
  probe.setAttribute("aria-hidden", "true");
  probe.dataset["insetProbe"] = "";
  probe.style.cssText = "position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)";
  document.body.appendChild(probe);
  return probe;
}

function readInsets(): Insets {
  const p = insetProbe();
  if (p === null) return NO_INSETS;
  const s = getComputedStyle(p);
  const px = (v: string): number => {
    const n = parseFloat(v);
    return Number.isFinite(n) && n > 0 ? n : 0;
  };
  const r = { top: px(s.paddingTop), right: px(s.paddingRight), bottom: px(s.paddingBottom), left: px(s.paddingLeft) };
  return r.top === 0 && r.right === 0 && r.bottom === 0 && r.left === 0 ? NO_INSETS : r;
}

function read(): Viewport {
  const w = window.innerWidth;
  const h = window.innerHeight;
  return { w, h, dpr: window.devicePixelRatio || 1, insets: readInsets(), upright: h > w };
}

function snapshot(): Viewport {
  current ??= read();
  return current;
}

const sameInsets = (a: Insets, b: Insets): boolean => a.top === b.top && a.right === b.right && a.bottom === b.bottom && a.left === b.left;

/** Reads the window in this frame's animation callbacks, once however many changes the frame brought. */
function changed(): void {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => {
    queued = false;
    const next = read();
    const was = snapshot();
    if (next.w === was.w && next.h === was.h && next.dpr === was.dpr && sameInsets(next.insets, was.insets)) return;
    current = next;
    if (next.dpr !== was.dpr) watch();
    for (const fn of [...listeners]) fn();
  });
}

/** A turn of the device: read now, and again once its size has settled. */
function turned(): void {
  changed();
  setTimeout(changed, TURN_SETTLE_MS);
}

/**
 * Listens for a resize (the window's, and the visual viewport's, which iOS moves its bars through), a turn of the
 * device, the safe-area insets changing (the probe's size), and the pixel ratio leaving its current value (a zoom, or
 * a window moved to another screen).
 */
function watch(): void {
  stopWatching?.();
  const ratio = window.matchMedia?.(`(resolution: ${snapshot().dpr}dppx)`);
  const visual = window.visualViewport ?? null;
  const orientation = typeof screen === "undefined" ? null : (screen.orientation ?? null);
  window.addEventListener("resize", changed);
  window.addEventListener("orientationchange", turned);
  visual?.addEventListener("resize", changed);
  orientation?.addEventListener("change", turned);
  ratio?.addEventListener("change", changed);
  const p = insetProbe();
  const insets = p === null || typeof ResizeObserver === "undefined" ? null : new ResizeObserver(changed);
  if (p !== null) insets?.observe(p, { box: "border-box" });
  stopWatching = () => {
    window.removeEventListener("resize", changed);
    window.removeEventListener("orientationchange", turned);
    visual?.removeEventListener("resize", changed);
    orientation?.removeEventListener("change", turned);
    ratio?.removeEventListener("change", changed);
    insets?.disconnect();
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

/** The window as it is now, unkept: a render to markup (a test's, in Node with a window given) reads it each time. */
const serverSnapshot = (): Viewport => read();

/** The window now, re-rendering in the frame it changes. */
export function useViewport(): Viewport {
  return useSyncExternalStore(subscribe, snapshot, serverSnapshot);
}
