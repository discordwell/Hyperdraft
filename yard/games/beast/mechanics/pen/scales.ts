// What a pen card grows with (LN14; 11.1 `scales`; X4-contract HJ): the counts its effect reads, in `scales`'s words
// (types.ts `SCALES_COUNTS`), read from the card's own pen operations at any face. Owned by the T4 unit "words".

import type { CardDef, Game, Json } from "../../../../packages/core/src/index.ts";
import type { PenCardEv, ScalesCount } from "../types.ts";
import { PEN, SCALES_COUNTS } from "../types.ts";

/** The count each pen operation reads; an operation absent here (an adder: `pot`, `days`, `hype`, `bars`) reads none. */
export const READS: Readonly<Partial<Record<PenCardEv, ScalesCount>>> = {
  potDouble: "the pot",
  frightByPot: "the pot",
  daysDouble: "days on the door",
  frightByDays: "days on the door",
  megaphone: "your Hype",
  frightByHype: "your Hype",
  barsByHype: "your Hype",
  barsByHeld: "things in the pen",
  drawByHeld: "things in the pen",
  chain: "things in the pen",
  barsByKinds: "kinds in the pen",
};

/** The events of every pen operation anywhere in `x` (a face, its effect, an operation nested in another). */
function penEvents(x: Json | undefined, out: Set<string>): Set<string> {
  if (Array.isArray(x)) for (const y of x as readonly Json[]) penEvents(y, out);
  else if (typeof x === "object" && x !== null) {
    const r = x as { readonly [k: string]: Json };
    if (r["op"] === "mech" && r["id"] === PEN && typeof r["ev"] === "string") out.add(r["ev"]);
    for (const y of Object.values(r)) penEvents(y, out);
  }
  return out;
}

/**
 * `potDouble`, `frightByPot`: "the pot". `daysDouble`, `frightByDays`: "days on the door". `megaphone`,
 * `frightByHype`, `barsByHype`: "your Hype". `barsByHeld`, `drawByHeld`, `chain`: "things in the pen". `barsByKinds`:
 * "kinds in the pen". Every other operation (the adders `pot`, `days`, `hype` among them): none. A card with no pen
 * operation (the dare's bet alone): none.
 */
export function penScales(game: Game, card: CardDef): readonly ScalesCount[] {
  void game;
  if (card.type === "junk") return [];
  const evs = penEvents([card.base, card.upgraded] as unknown as Json, new Set());
  return SCALES_COUNTS.filter((c) => [...evs].some((ev) => READS[ev as PenCardEv] === c));
}
