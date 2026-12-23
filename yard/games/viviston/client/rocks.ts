// The chart lives: what lies at the stops floats, and somebody lives behind the lit windows of the city. The browser
// moves it all by itself; nothing here runs from picture to picture.

import type { CSSProperties } from "react";
import { dealt } from "./shapes.ts";

/** Half a rise of a ship that waits, and half its roll, on a desk; a great one moves less, and slower. */
const RISES = 2, ROLLS = 1.1;

/** How the ship of this name floats, `wide` as it is drawn. Its rise, its drift and its roll are of different lengths, so that together they never come round. */
export function floats(name: string, wide: number, small: boolean): CSSProperties {
  const r = dealt(name), way = (): 1 | -1 => (r() < 0.5 ? 1 : -1), full = wide / (small ? 0.56 : 1), slow = 1 + 0.35 * Math.min(1, Math.max(0, (full - 64) / 86));
  const s = (n: number): string => `${n.toFixed(2)}s`, up = (2.1 + 1.1 * r()) * slow, over = (3.4 + 1.7 * r()) * slow, turn = (2.7 + 1.3 * r()) * slow, late = (long: number): string => s(-2 * long * r());
  return {
    "--up": `${((way() * RISES * (small ? 0.62 : 1)) / slow).toFixed(2)}px`, "--over": `${((way() * 0.9 * (small ? 0.62 : 1)) / slow).toFixed(2)}px`, "--roll": `${((way() * ROLLS) / slow).toFixed(2)}deg`,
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
