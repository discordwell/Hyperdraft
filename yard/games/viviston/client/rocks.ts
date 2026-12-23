// The chart lives: what lies at the stops drifts and turns, for nothing here lies on water (asked for so, 2026-12-23), and somebody lives behind the lit windows of the city. The browser
// moves it all by itself; nothing here runs from picture to picture.

import type { CSSProperties } from "react";
import { dealt } from "./shapes.ts";

/** Half the way a ship that waits drifts along and across, in dots, and half its turn, in degrees, on a desk; a great one moves less, and slower. */
const ALONG = 5, ACROSS = 2.2, TURNS = 3.2;

/** How the ship of this name drifts, `wide` as it is drawn. Its two ways and its turn take a quarter to half a minute, each its own time, so that together they never come round and nothing rocks. */
export function floats(name: string, wide: number, small: boolean): CSSProperties {
  const r = dealt(name), way = (): 1 | -1 => (r() < 0.5 ? 1 : -1), full = wide / (small ? 0.56 : 1), slow = 1 + 0.35 * Math.min(1, Math.max(0, (full - 64) / 86));
  const s = (n: number): string => `${n.toFixed(2)}s`, up = (19 + 9 * r()) * slow, over = (14 + 7 * r()) * slow, turn = (17 + 8 * r()) * slow, late = (long: number): string => s(-2 * long * r());
  return {
    "--up": `${((way() * ACROSS * (small ? 0.62 : 1)) / slow).toFixed(2)}px`, "--over": `${((way() * ALONG * (small ? 0.62 : 1)) / slow).toFixed(2)}px`, "--roll": `${((way() * TURNS) / slow).toFixed(2)}deg`,
    animationDuration: `${s(up)}, ${s(over)}, ${s(turn)}`, animationDelay: `${late(up)}, ${late(over)}, ${late(turn)}`,
  } as CSSProperties;
}

/** Of the city's quarters every third or so is seen to flicker, each in a time of its own. The others burn evenly. */
export function flickers(n: number): CSSProperties | undefined {
  const r = dealt(`window ${n}`);
  if (r() > 0.36) return undefined;
  const long = 6 + 9 * r();
  return { "--dims": (0.2 + 0.2 * r()).toFixed(2), animationName: r() < 0.5 ? "pl-dims" : "pl-dips", animationDuration: `${long.toFixed(2)}s`, animationDelay: `${(-long * r()).toFixed(2)}s` } as CSSProperties;
}
