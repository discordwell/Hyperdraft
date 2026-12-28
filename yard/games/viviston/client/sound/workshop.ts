// The worker that makes the records of the beds and the sounds (press.ts), of its own so that it can be asked for beside their drawings: asked for by them, it came after them, and on a slow line nothing was heard for seconds more (2026-12-27).
let hand: Worker | null | undefined;
/** It, started the first time somebody asks; null where there is none, or once it has failed. */
export function workshop(): Worker | null {
  if (hand !== undefined) return hand;
  try { hand = new Worker(new URL("./worker.ts", import.meta.url), { type: "module" }); hand.addEventListener("error", () => { hand = null; }); } catch { hand = null; }
  return hand;
}
