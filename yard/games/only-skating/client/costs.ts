// What the page says an end of the turn costs her, as it stands there now: over each foe what his blows come to, on the way
// on what riding adds, in the place's sign what landing adds. RIDE ON and LAND are read off the same numbers, so they add up
// (bill.ts, and docs/yard/only-skating/frame.md, section 5). Pure: cost.tsx draws it.
//
// The numbers are those of the way on. While an end is pointed at they are that end's: a blow that counts double when she
// rides says its single number over a landing, whoever falls loses his, and what the other end alone adds lies pale.

import type { BillPart, PartWhy } from "./bill.ts";
import { billNumbers, heldByBlock } from "./bill.ts";
import type { N } from "./num.tsx";
import { UNSURE } from "./num.tsx";
import type { End, LineTurn } from "./shape.tsx";
import type { EndNumbers, Would } from "./would.ts";
import { endThen, sureOf } from "./would.ts";

/** A number of the bill as it is drawn: `n` null, a move of theirs that is hidden. `pale`: nothing of it is lost by this end. `would`: the card looked at makes it so. */
export type Seen = { readonly n: N | null; readonly pale: boolean; readonly would: boolean };
export type SeenPart = Seen & { readonly key: string; readonly part: BillPart };
export type Costs = {
  /** Over the foes, by uid. */
  readonly blows: ReadonlyMap<number, Seen>;
  /** On the way on. */
  readonly tail: readonly SeenPart[];
  /** In the place's sign: what every landing costs there. Null where landing costs nothing there, or not the same on each. */
  readonly place: Seen | null;
  /** What else a landing costs her, by its key: what stands neither over a foe nor in the place's sign. */
  readonly strips: ReadonlyMap<string, readonly SeenPart[]>;
};

/** The order parts are read in: as they come. */
const ORDER: readonly PartWhy[] = ["bares", "block", "place", "strikes", "asks", "closes", "falls", "grip", "hangs", "mends"];
const inOrder = (a: SeenPart, b: SeenPart): number => ORDER.indexOf(a.part.why) - ORDER.indexOf(b.part.why);

type Bills = { readonly blows: ReadonlyMap<number, Omit<Seen, "pale">>; readonly parts: ReadonlyMap<string, Omit<SeenPart, "pale">>; readonly held: boolean };

/** One end's bill, with the card looked at played where there is one: its numbers then, and which of them it changes. */
function billOf(e: End, then: EndNumbers | null | undefined, block: { readonly now: number; readonly then: N | undefined }): Bills {
  const now = billNumbers(e.bill), will = then == null || then.bill === UNSURE ? undefined : then.bill;
  const blows = new Map<number, Omit<Seen, "pale">>(), parts = new Map<string, Omit<SeenPart, "pale">>();
  for (const uid of new Set([...Object.keys(now.blows), ...Object.keys(will?.blows ?? {})])) {
    const n = will === undefined ? now.blows[uid] : will.blows[uid];
    if (n !== undefined) blows.set(Number(uid), { n, would: will !== undefined && n !== now.blows[uid] });
  }
  for (const key of new Set([...Object.keys(now.parts), ...Object.keys(will?.parts ?? {})])) {
    const was = now.parts[key], is = will === undefined ? was : will.parts[key];
    if (is === undefined) continue;
    const part = is === UNSURE ? was : is.n === UNSURE ? { ...is, n: was?.n ?? 0 } : (is as BillPart);
    if (part !== undefined) parts.set(key, { key, part, n: is === UNSURE ? UNSURE : is.n, would: will !== undefined && (is === UNSURE || is.n !== was?.n) });
  }
  const sure = then === undefined ? e.bill : sureOf(will);
  const has = then === undefined ? block.now : block.then === UNSURE ? undefined : (block.then ?? block.now);
  return { blows, parts, held: sure !== null && has !== undefined && heldByBlock(sure, has) };
}

/** What stands there. `asked`: the end she points at. `says`: what landing costs by the place's own sign, before there is a landing. */
export function costsOf(turn: LineTurn | null, would: Would | null, asked: string | null, block: number, says: number | null): Costs {
  const has = { now: block, then: would?.then.block };
  const bills = new Map((turn?.ends ?? []).map((e): [string, { readonly end: End; readonly bill: Bills }] => [e.key, { end: e, bill: billOf(e, endThen(would, e.key)?.then, has) }]));
  const lands = [...bills.values()].filter((x) => x.end.kind === "land" || x.end.kind === "thing");
  const ride = [...bills.values()].find((x) => x.end.kind === "ride"), at = (asked === null ? undefined : bills.get(asked)) ?? ride;
  const pointed = at !== undefined && at.end.key === asked, landing = pointed && at !== ride;

  const blows = new Map<number, Seen>();
  // Where she cannot ride, and points at no landing, each one's blow is what it is after whichever landing leaves him standing.
  for (const { bill } of at === undefined ? lands : [at]) for (const [uid, b] of bill.blows) if (!blows.has(uid)) blows.set(uid, { ...b, pale: bill.held });

  // What the place takes of her for landing stands in its sign where it is one number whoever she lands on.
  const taken = lands.map((x) => [...x.bill.parts.values()].find((p) => p.part.why === "place")), first = taken[0];
  const same = first !== undefined && taken.every((p) => p !== undefined && p.n === first.n);
  const none = taken.every((p) => p === undefined);
  const place: Seen | null = same ? { n: first.n, would: first.would, pale: pointed && !landing } : says !== null && none ? { n: says, would: false, pale: lands.length > 0 || (pointed && !landing) } : null;

  const strips = new Map(lands.map((x): [string, readonly SeenPart[]] => [x.end.key, [...x.bill.parts.values()].filter((p) => !(same && p.part.why === "place")).map((p) => ({ ...p, pale: p.part.why !== "place" && p.part.through !== true && x.bill.held })).sort(inOrder)]));

  // While a landing is pointed at, what of the ride's own it costs her too stays lit, with the landing's number.
  const rides = [...(ride?.bill.parts.values() ?? [])].map((p): SeenPart => ({ ...p, pale: landing || (p.part.through !== true && ride!.bill.held && p.part.why !== "grip" && p.part.why !== "mends" && p.part.why !== "block") }));
  const its = landing ? (strips.get(at.end.key) ?? []) : [];
  const tail = [...rides.filter((p) => !its.some((x) => x.key === p.key)), ...its].sort(inOrder);
  return { blows, tail, place, strips };
}

/** The part a landing's strip has room for beside its price: what is most of it. */
export const firstPart = (parts: readonly SeenPart[]): SeenPart | null => parts.reduce<SeenPart | null>((most, p) => (most === null || (typeof p.n === "number" ? p.n : 0) > (typeof most.n === "number" ? most.n : 0) ? p : most), null);

/** What an end comes to, as its price is written: so much, nothing, health gained, all she has (`fatal`), Bail Money's, or what nobody can know. */
export type Comes = { readonly n: N; readonly fatal: boolean } | { readonly gains: number } | { readonly stands: number } | "hidden";
export function comesOf(after: EndNumbers["after"], gains: N, hp: number | null): Comes {
  if (after === UNSURE) return { n: UNSURE, fatal: false };
  if (after === null) return "hidden";
  const takes = after.takes as N, bail = after.bail as N | undefined;
  if (bail !== undefined) return bail === UNSURE ? { n: UNSURE, fatal: true } : { stands: bail };
  if (typeof gains === "number" && gains > 0) return { gains };
  return { n: takes, fatal: takes !== UNSURE && hp !== null && hp > 0 && takes >= hp };
}
