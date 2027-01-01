// A card at a glance: what it gives (its symbols and points, its Block, the cards it draws and the energy) and what it
// takes from her besides its cost, read off the data its rules text is written from (words.ts), so a face too small for the
// text can print both as icons. What an icon cannot say (a count it reads, what it does as she rides or lands, a look at
// the pile) is only `more`.

import type { CardDef, CardFace, Game } from "../../../../packages/core/src/index.ts";
import { capitalize } from "../../../../packages/core/src/index.ts";
import type { Clause, CountKey, Kind, Purse } from "../types.ts";
import { DEBT, KINDS } from "../types.ts";
import type { Her } from "./data.ts";
import { LATER_PAYS, countsFirst } from "./effects.ts";
import { PRINTED, cardFxOf, cardLineOf, lineHeld, pointsAt, symbolsAt } from "./data.ts";
import { WHOLE, oftenOps, shareSaid, wornFx } from "./stale.ts";
import { lineTuning } from "./tuning.ts";

/** What a card can take: what she loses by it, and the last two, what comes to her with it: one of the gods' daemons, and a card of junk. */
export type TakeOf = "health" | "coin" | "grip" | "block" | "cards" | "energy" | "debt" | "junk";
/** So much of it; null where the card has no figure for it: all she has, one for each of something, or as many as she picks. */
export type Take = { readonly of: TakeOf; readonly n: number | null };

export type Glance = {
  /** What it puts on the line, its own kind's symbols first; null for a card that joins none. */
  readonly line: { readonly symbols: readonly Kind[]; readonly points: number } | null;
  readonly block: number;
  readonly draw: number;
  readonly energy: number;
  /** What it takes from her besides its cost, as she plays it or for having played it, one entry a thing; none where it is free but for its cost. */
  readonly takes: readonly Take[];
  /** What it does as it is played, while it lies in play or later, by its data. */
  readonly deeds: readonly Clause[];
  /** Whether what its words count to in a fight ("(9 now)", cardop.ts `readerNow`) is Block or points; null where it counts something else, or nothing. */
  readonly counts: "block" | "points" | null;
  /** It does something none of the others say. */
  readonly more: boolean;
};

/** A card as it reads in her hands (data.ts `lineHeld`), `uid` where it is one of her own. */
export function glanceOf(game: Game, card: CardDef, tier: number, her: Her = PRINTED, uid?: number): Glance {
  if (card.type === "junk") return { line: null, block: 0, draw: 0, energy: 0, takes: [], deeds: [], counts: null, more: false };
  const face = tier > 0 ? card.upgraded : card.base;
  const own = cardLineOf(game, card);
  const held = own === null ? null : lineHeld(game, own, tier, her, uid);
  const line = held?.d ?? null;
  const share = uid === undefined ? WHOLE : shareSaid(her, uid), often = uid === undefined ? undefined : her.brings?.[uid];
  let block = 0;
  let draw = 0;
  let energy = 0;
  let more = face.keywords.length > 0 || cardFxOf(card) !== null || line?.reader !== undefined;
  for (const o of oftenOps(face.effect, share.n, often)) {
    if (o.op === "block" && typeof o.amount === "number") block += o.amount;
    else if (o.op === "draw" && typeof o.n === "number") draw += o.n;
    else if (o.op === "gainEnergy" && typeof o.n === "number") energy += o.n;
    else if (!(o.op === "mech" && o.ev === "trick")) more = true;
  }
  const fx = line?.fx ?? wornFx(cardFxOf(card)?.fx ?? [[], []], share, often);
  const does = fx[tier > 0 ? 1 : 0];
  // What a price buys stands beside it: "Pay 10 coin to gain 2 energy and draw 1 card."
  for (const c of does)
    if (c.on === "play" && c.if === undefined && c.next === undefined)
      for (const d of c.do) {
        if (d.per !== undefined) continue;
        if (d.act === "block") block += d.n;
        else if (d.act === "draw") draw += d.n;
        else if (d.act === "energy") energy += d.n;
        else if (d.act === "later") energy += LATER_PAYS;
      }
  const takes = takesOf(game, face, does, her, often?.now?.lost);
  const first = countsFirst(does)?.d.act, counts = line?.reader?.pays ?? (first === "block" || first === "points" ? first : null);
  if (line === null) return { line: null, block, draw, energy, takes, deeds: does, counts, more };
  const bar = symbolsAt(line, tier);
  const kinds = [...KINDS].sort((a, b) => Number(b === line.kind) - Number(a === line.kind));
  return { line: { symbols: kinds.flatMap((k) => Array.from({ length: bar[k] }, () => k)), points: pointsAt(line, tier) + (held?.more ?? 0) }, block, draw, energy, takes, deeds: does, counts, more };
}

const PAID: Readonly<Record<Purse, TakeOf>> = { coin: "coin", grip: "grip", block: "block", hand: "cards", energy: "energy" };
/** The counts a price goes by, before the card itself is laid. */
const COUNTED: Readonly<Partial<Record<CountKey, (her: Her) => number | undefined>>> = {
  otherSpins: (her) => her.bar?.spin,
  otherGrinds: (her) => her.bar?.grind,
  otherFlips: (her) => her.bar?.flip,
  otherFlipsTurn: (her) => her.flipsThisTurn,
};

/** What a face and its clauses take from her, as `her` stands: a price in coin, or by what she has done, comes to a figure in a fight, and energy she spends all of is in the cost shown there (data.ts `costShown`); the health its play takes is told off a copy there (`lost`). */
function takesOf(game: Game, face: CardFace, does: readonly Clause[], her: Her, lost?: number): readonly Take[] {
  const all = new Map<TakeOf, number | null>();
  const take = (of: TakeOf, n: number | null): void => {
    const had = all.get(of);
    all.set(of, n === null || had === null ? null : (had ?? 0) + n);
  };
  if (lost !== undefined && lost > 0) take("health", lost);
  for (const c of does) {
    const of = PAID[c.purse ?? "grip"];
    if (c.spend === "all") {
      if (of !== "energy" || her.energy === undefined) take(of, of === "coin" ? (her.coin ?? null) : null);
    } else if (c.spend !== undefined) take(of, c.spend);
    for (const d of c.do) {
      const times = d.per === undefined ? 1 : COUNTED[d.per]?.(her);
      // One for each of something there is none of yet: free today.
      if (times === 0) continue;
      if (lost !== undefined && c.on === "play" && (d.act === "lose" || d.act === "wipe")) continue;
      if (d.act === "lose") take("health", times === undefined ? null : d.n * times);
      else if (d.act === "wipe") take("health", lineTuning(game).wipeOut.hp);
      else if (d.act === "later") take("cards", d.n === 1 ? 1 : null);
      else if (d.act === "pebble") take("junk", d.n);
    }
  }
  for (const o of face.effect) {
    if (o.op === "exhaustFromHand") take("cards", o.n === 1 ? 1 : null);
    else if (o.op === "mech" && o.id === DEBT && typeof o.n === "number") take("debt", o.n);
  }
  return [...all].map(([of, n]) => ({ of, n }));
}

/** A card's own points as its words say them: how many, whether they add after the multiplier, as a plain card's do, and the words without them. */
export type Said = { readonly n: number; readonly plain: boolean; readonly rest: string };

/**
 * The points a card's own words give it, or null where they give none. A board, a part and a notch are all in them, wherever
 * the card is shown. A face draws the number by itself, and its rule is the rest: "+3 to the line, plus 3 for each other
 * spin on the bar. A spin." is 3 and "Plus 3 for each other spin on the bar. A spin."
 */
export function pointsSaid(text: string): Said | null {
  const m = /(^|[.] )\+(\d+(?:\.\d+)?) (to the line|damage)(?:[.]|, (?=plus ))/.exec(text);
  if (m === null) return null;
  const before = text.slice(0, m.index) + m[1]!.trim();
  const after = text.slice(m.index + m[0].length).trim();
  return { n: Number(m[2]), plain: m[3] === "damage", rest: [before, capitalize(after)].filter((x) => x !== "").join(" ") };
}

/** What the words of a card in her hand count to now: "(24 now)" is 24, "(? now)" what is not hers to know; null for a card that counts nothing, or lies in no hand. */
export function countSaidNow(text: string): number | "?" | null {
  const n = /\((\d+(?:\.\d+)?|\?) now\)/.exec(text)?.[1];
  return n === undefined ? null : n === "?" ? n : Number(n);
}
