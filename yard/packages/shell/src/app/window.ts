// The window as it is now, read from the page: its size in CSS pixels, its pixel ratio, and the parts of it a device
// keeps for itself. What follows it (app/viewport.ts) and the title that stands before the script (app/early.ts) read it
// here, so both lay the design box out in the same window. Why each is read as it is: app/viewport.ts.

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

/** What a frame of the page itself says to the page in it: the parts of it the device keeps, in the frame's own px. */
const LIES = "data-lies";

/** The frame this page lies in turned to the side (sideways.ts), or null for a page of its own. */
export function hostFrame(): HTMLIFrameElement | null {
  try {
    const frame = globalThis.window?.frameElement ?? null;
    return frame?.hasAttribute(LIES) === true ? (frame as HTMLIFrameElement) : null;
  } catch {
    return null;
  }
}

/** Tells the page in a frame what the device keeps of it. The page follows it as it follows its window's size. */
export function tellInsets(frame: HTMLIFrameElement, i: Insets): void {
  frame.setAttribute(LIES, [i.top, i.right, i.bottom, i.left].join());
  frame.contentWindow?.dispatchEvent(new Event("resize"));
}

let probe: HTMLElement | null = null;

/** The probe padded by the safe-area insets (one a page, outside React's tree). */
export function insetProbe(): HTMLElement | null {
  if (probe !== null && probe.isConnected) return probe;
  if (typeof document === "undefined" || document.body === null) return null;
  // The title before the script (early.ts) made one.
  probe = document.querySelector<HTMLElement>("[data-inset-probe]");
  if (probe !== null) return probe;
  probe = document.createElement("div");
  probe.setAttribute("aria-hidden", "true");
  probe.dataset["insetProbe"] = "";
  probe.style.cssText = "position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)";
  document.body.appendChild(probe);
  return probe;
}

function readInsets(): Insets {
  // The browser knows of no turn: what it says of the insets here is the window's round the frame.
  const said = hostFrame()?.getAttribute(LIES)?.split(",").map(Number);
  if (said !== undefined) return said.every((n) => n === 0) ? NO_INSETS : { top: said[0]!, right: said[1]!, bottom: said[2]!, left: said[3]! };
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

/** The window now. */
export function readWindow(): Viewport {
  const w = window.innerWidth;
  const h = window.innerHeight;
  return { w, h, dpr: window.devicePixelRatio || 1, insets: readInsets(), upright: h > w };
}
