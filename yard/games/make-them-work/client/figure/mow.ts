// Somebody behind a mower. drawn/ keeps no drawing of it, and up to five of them come over one lawn: so each of the ten steps of
// a pace is drawn once and then shown again.
import type { Picture } from "./drawn/index.js";
import { MOW_PACE, paint, person } from "./drawn/index.js";

const STEPS = 10, steps = new Map<string, Picture>(), shown = new WeakMap<HTMLCanvasElement, string>();
/** `t`: seconds on the way. */
export function drawMower(canvas: HTMLCanvasElement, who: string, { seed, t, zoom }: { readonly seed: number; readonly t: number; readonly zoom: number }): void {
  const n = Math.floor((t / MOW_PACE.seconds) * STEPS) % STEPS, key = `${who} ${seed} ${zoom.toFixed(3)} ${n}`;
  if (shown.get(canvas) === key) return;
  shown.set(canvas, key);
  // Two lawns' worth.
  if (!steps.has(key) && steps.size >= STEPS * 10) steps.clear();
  const picture = steps.get(key) ?? person(who, { pose: "mow", seed, zoom, t: ((n + 0.5) / STEPS) * MOW_PACE.seconds });
  steps.set(key, picture);
  paint(canvas, picture);
}
