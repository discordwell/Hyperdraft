// Beside the title of whoever has won stands the last picture of that run: he as he was, and the same people out there. Kept by
// this browser under the game's own key and never sent.

import type { Looks } from "./figure/index.tsx";

const KEY = "yard.make-them-work.lawn";
/** What the last picture is made of: how he looks, and who mows, the last boss first. */
export type Lawn = { readonly him: Pick<Looks, "far" | "gear">; readonly mows: readonly string[] };
/** For whoever won before this was kept. */
const SOMEBODY: Lawn = { him: { far: 1, gear: {} }, mows: ["father", "rival", "fund", "vest", "hand", "consultant"] };

export function keepLawn({ him, mows }: Lawn): void {
  try {
    localStorage.setItem(KEY, JSON.stringify({ him: { far: him.far, gear: him.gear }, mows: mows.slice(0, 24) }));
  } catch {
    // No storage: the title shows somebody else's lawn.
  }
}
export function lawnKept(): Lawn {
  try {
    const { him, mows } = JSON.parse(localStorage.getItem(KEY) ?? "null") as Lawn;
    if (typeof him.far === "number" && typeof him.gear === "object" && him.gear !== null && mows.length > 0 && mows.every((who) => typeof who === "string")) return { him, mows };
  } catch {
    // None yet, or none that can be read.
  }
  return SOMEBODY;
}
