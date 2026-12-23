// What a card gives, at a glance: its symbols and points, its Block, the cards it draws and the energy it gives, read
// off the data its rules text is written from (words.ts), so a face too small for the text can print them as icons. What
// an icon cannot say (a count it reads, what it does as she rides or lands, a look at the pile) is only `more`.

import type { CardDef, Game } from "../../../../packages/core/src/index.ts";
import { capitalize } from "../../../../packages/core/src/index.ts";
import type { Kind } from "../types.ts";
import { KINDS } from "../types.ts";
import type { Her } from "./data.ts";
import { PRINTED, cardFxOf, cardLineOf, lineHeld, pointsAt, symbolsAt } from "./data.ts";
import { energyLeft, worn } from "./stale.ts";

export type Glance = {
  /** What it puts on the line, its own kind's symbols first; null for a card that joins none. */
  readonly line: { readonly symbols: readonly Kind[]; readonly points: number } | null;
  readonly block: number;
  readonly draw: number;
  readonly energy: number;
  /** It does something none of these say. */
  readonly more: boolean;
};

/** A card as it reads in her hands (data.ts `lineHeld`), `uid` where it is one of her own. */
export function glanceOf(game: Game, card: CardDef, tier: number, her: Her = PRINTED, uid?: number): Glance {
  if (card.type === "junk") return { line: null, block: 0, draw: 0, energy: 0, more: false };
  const face = tier > 0 ? card.upgraded : card.base;
  const own = cardLineOf(game, card);
  const held = own === null ? null : lineHeld(game, own, tier, her, uid);
  const line = held?.d ?? null;
  const share = uid === undefined ? 1 : (her.worn?.[uid] ?? 1);
  let block = 0;
  let draw = 0;
  let energy = 0;
  let more = face.keywords.length > 0 || cardFxOf(card) !== null || line?.reader !== undefined;
  for (const o of face.effect) {
    if (o.op === "block" && typeof o.amount === "number") block += worn(o.amount, share);
    else if (o.op === "draw" && typeof o.n === "number") draw += o.n;
    else if (o.op === "gainEnergy" && typeof o.n === "number") energy += energyLeft(o.n, share);
    else if (!(o.op === "mech" && o.ev === "trick")) more = true;
  }
  if (line === null) return { line: null, block, draw, energy, more };
  const bar = symbolsAt(line, tier);
  const kinds = [...KINDS].sort((a, b) => Number(b === line.kind) - Number(a === line.kind));
  return { line: { symbols: kinds.flatMap((k) => Array.from({ length: bar[k] }, () => k)), points: pointsAt(line, tier) + (held?.more ?? 0) }, block, draw, energy, more };
}

/** A card's own points as its words say them: how many, whether they add after the multiplier, as a plain card's do, and the words without them. */
export type Said = { readonly n: number; readonly plain: boolean; readonly rest: string };

/**
 * The points a card's own words give it, or null where they give none. A board, a part and a notch are all in them, wherever
 * the card is shown. A face draws the number by itself, and its rule is the rest: "+3 to the line, plus 3 for each other
 * spin on the bar. A spin." is 3 and "Plus 3 for each other spin on the bar. A spin."
 */
export function pointsSaid(text: string): Said | null {
  const m = /(^|[.] )\+(\d+) (to the line|damage)(?:[.]|, (?=plus ))/.exec(text);
  if (m === null) return null;
  const before = text.slice(0, m.index) + m[1]!.trim();
  const after = text.slice(m.index + m[0].length).trim();
  return { n: Number(m[2]), plain: m[3] === "damage", rest: [before, capitalize(after)].filter((x) => x !== "").join(" ") };
}
