// The Beast's own No (2026-12-23, as asked: "Find your own length and your own refusal"). What takes no press or no card
// now is refused by one of two: SCP-261, whose coin comes back out of it (vending.tsx), or him, who shuts his mouth and
// shows the lens his empty palms (hero.ts). It is told once, here, by what is heard of it (audio.ts), so the two are
// always together; it holds nothing up. No three here.

import type { Touched } from "../../../../packages/shell/src/game.ts";

export type Refuses = "machine" | "him";

/** How long one is seen and heard, in ms: another press meanwhile is refused all the same, and not told on top of it. */
export const NO_MS = 340;

/** Whose No a control's is, by its id: a tray's (`tray-`, a phone's `buy-`) and the chute's are the machine's. */
export const refusedBy = (kind: Touched["kind"], id: string): Refuses => (kind === "control" && /^(tray-|buy-|take-out)/.test(id) ? "machine" : "him");

let last: { readonly by: Refuses; readonly at: number } | null = null;
const hears = new Set<(by: Refuses) => void>();
export function onRefused(hear: (by: Refuses) => void): () => void {
  hears.add(hear);
  return () => void hears.delete(hear);
}
/** Refuses, at `now` on the page's own clock; false while the last No is still told. */
export function refuse(by: Refuses, now: number): boolean {
  if (last !== null && now >= last.at && now - last.at < NO_MS) return false;
  last = { by, at: now };
  hears.forEach((hear) => hear(by));
  return true;
}
let up: string | null = null;
/** A card let go where it stays picked up: the hand says it refused, as it flies back, and he does not. */
export const staysUp = (card: number): void => void (up = String(card));
/** Whether what the hand says it refused is that card; asked once. */
export function stoodUp(card: string): boolean {
  const was = up;
  up = null;
  return was === card;
}
/** How far he is into his No at `now`, 0 to 1: there at once, and out of it again before it is over. */
export function saysNo(now: number): number {
  if (last?.by !== "him") return 0;
  const t = now - last.at;
  return t < 0 || t >= NO_MS ? 0 : t < 60 ? t / 60 : t < 220 ? 1 : (NO_MS - t) / (NO_MS - 220);
}
