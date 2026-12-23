// Where everything stands that she holds after a fight in the new look, and which of her arms has it: reckoned from the page's size alone, before anything is drawn.

import type { DesignBox } from "../../../packages/shell/src/game.ts";
import type { CardOffer } from "../rules/types.ts";
import type { InRow, Sized } from "./row.ts";
import { rowOf } from "./row.ts";
import { standsOf, uprightsAt } from "./stand.ts";

/** One thing in her hands: a part that can be had, or (`card` null) the wreck it is on. */
export type HandSpot = InRow & {
  readonly id: string;
  readonly wreck: number;
  readonly foe: string;
  readonly card: CardOffer | null;
  /** It waits, small, in a hand along her back. */
  readonly waits: boolean;
  /** At which end of her. */
  readonly end?: "bow" | "stern";
};
type Held = { readonly foe: string; readonly parts: readonly CardOffer[] };
export type Laid = { readonly up: readonly HandSpot[]; readonly waiting: readonly HandSpot[] };

/** One wreck at a time is in her upper hands, with each thing that can be had of it. The others wait in what hands are left (asked for so, 2026-12-23). */
export function layOf(box: Pick<DesignBox, "size" | "form">, wrecks: readonly Held[], shown: number, waits: readonly number[], arms: number): Laid {
  const phone = box.form === "phone", { w, h } = box.size, now = wrecks[shown];
  if (now === undefined) return { up: [], waiting: [] };
  // What waits is by her stern, where nothing is held up: her last arm has it. Of three wrecks and more every other one is over her brow, if she has an arm to spare there, and that arm lies behind the others (asked for so, 2026-12-23).
  const cards: readonly (CardOffer | null)[] = [...now.parts, null], aside = wrecks.length > 1 && (waits.length > 0 || arms > cards.length) ? 1 : 0, uprights = uprightsAt(standsOf(box));
  const wide = phone ? 64 : 150, tall = wide * 0.56, words = phone ? 74 : 132, high = phone ? 32 : 46, bowAt = Math.min(w * 0.862, w - 8 - words - wide / 2);
  const rowWith = (both: boolean): readonly InRow[] => { const over = uprights.slice(aside, both ? -1 : undefined); return rowOf(box, cards.length, Math.max(1, arms - aside - (both ? aside : 0)), undefined, /* over the uprights that are left for them */ over.length === 0 ? undefined : (over[0]!.x + over.at(-1)!.x) / 2); };
  // Over her brow only where the last of the row leaves it room: in a narrow window it had its wreck in the hand beside it (asked for so, 2026-12-23).
  const apart = rowWith(true), last = apart.at(-1)!.thing, both = wrecks.length > 2 && arms >= cards.length + 2 && (phone || last.x + last.w * 0.74 < bowAt - wide / 2), row = both ? apart : rowWith(false);
  const up = row.map((place, i): HandSpot => ({ ...place, arm: place.arm === null ? null : place.arm + aside, id: `${shown}:${cards[i]?.id ?? "wreck"}`, wreck: shown, foe: now.foe, card: cards[i] ?? null, waits: false }));
  // Each has its place for as long as it waits, and none moves over to the other end when one is dealt with; what comes after another lies in the same hand.
  const slot = (wreck: number): number => (wreck + wrecks.length - 1) % wrecks.length, atBow = (wreck: number): boolean => both && slot(wreck) % 2 === 1;
  const waiting = waits.map((wreck): HandSpot => {
    const bow = atBow(wreck), far = waits.filter((x) => atBow(x) === bow && slot(x) < slot(wreck)).length, arm = bow ? arms - 1 : 0;
    const thing: Sized = { x: bow ? bowAt : phone ? w * 0.196 : w * 0.146, y: h * (phone ? (bow ? 0.565 : 0.572) : 0.49) - far * Math.max(high + 4, tall * 0.62), w: wide, h: tall };
    return { id: `${wreck}:wreck`, wreck, foe: wrecks[wreck]?.foe ?? "", card: null, words: 0, arm, waits: true, thing, /* its name and what it is good for stand beside it, out over the dark: over it lies the next one, and under it is her skin */ all: { ...thing, x: thing.x + ((bow ? 1 : -1) * words) / 2, w: wide + words, h: Math.max(44, high) }, end: bow ? "bow" : "stern" };
  });
  return { up, waiting };
}
