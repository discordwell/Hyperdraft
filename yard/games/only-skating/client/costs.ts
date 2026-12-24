// What the page says an end of the turn costs her, as it stands there now: over each foe what his blows come to, on the way
// on what riding adds, in the place's sign what landing adds. RIDE ON and LAND are read off the same numbers, so they add up
// (bill.ts, and docs/yard/only-skating/frame.md, "What a turn costs her"). Pure: cost.tsx draws it.
//
// The numbers are those of the way on. While an end is pointed at they are that end's: a blow that counts double when she
// rides says its single number over a landing, whoever falls loses his, and what the other end alone adds lies pale.

import type { Bill, BillPart, PartWhy } from "./bill.ts";
import { billNumbers, comesTo, heldByBlock } from "./bill.ts";
import type { N } from "./num.tsx";
import { UNSURE } from "./num.tsx";
import { leavesAt, upAt } from "./line.tsx";
import type { End, LineTurn } from "./shape.tsx";
import { END, readEnd } from "./shape.tsx";
import type { EndNumbers, Would } from "./would.ts";
import { endThen, landsWith, sureOf } from "./would.ts";

/** A number of the bill as it is drawn: `n` null, a move of theirs that is hidden. `pale`: nothing of it is lost by this end. `would`: the card looked at makes it so. */
export type Seen = { readonly n: N | null; readonly pale: boolean; readonly would: boolean };
export type SeenPart = Seen & { readonly key: string; readonly part: BillPart };
/** An end's price; `would`: the card looked at makes it so. */
export type Priced = { readonly comes: Comes; readonly would: boolean };
export type Costs = {
  /** Over the foes, by uid. */
  readonly blows: ReadonlyMap<number, Seen>;
  /** What each end comes to, by its key: with the card looked at, where there is one. */
  readonly prices: ReadonlyMap<string, Priced>;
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

const NO_BILL: Bill = { blows: [], parts: [] };
type Billed = { readonly blows: ReadonlyMap<number, Omit<Seen, "pale">>; readonly parts: ReadonlyMap<string, Omit<SeenPart, "pale">>; readonly held: boolean };

/** One end's bill, with the card looked at played where there is one: its numbers then, and which of them it changes. */
function billOf(e: Pick<End, "bill" | "after">, then: EndNumbers | null | undefined, block: { readonly now: number; readonly then: N | undefined }): Billed {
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
  // What Bail Money gets her up with is the price itself, and no part of it.
  const after = then == null ? e.after : then.after;
  if (after !== null && after !== UNSURE && after.bail !== undefined) for (const [key, p] of parts) if (p.part.why === "mends") parts.delete(key);
  const sure = then === undefined ? e.bill : sureOf(will);
  const has = then === undefined ? block.now : block.then === UNSURE ? undefined : (block.then ?? block.now);
  return { blows, parts, held: sure !== null && has !== undefined && heldByBlock(sure, has) };
}

/** What stands there. `asked`: the end she points at. `says`: what landing costs by the place's own sign, before there is a landing. */
export function costsOf(turn: LineTurn | null, would: Would | null, asked: string | null, her: { readonly hp: number; readonly block: number }, says: number | null): Costs {
  const has = { now: her.block, then: would?.then.block }, hpThen = typeof would?.then.hp === "number" ? would.then.hp : her.hp;
  type Ends = { readonly key: string; readonly end: End | null; readonly bill: Billed };
  const bills = new Map((turn?.ends ?? []).map((e): [string, Ends] => [e.key, { key: e.key, end: e, bill: billOf(e, endThen(would, e.key)?.then, has) }]));
  // A card that leaves her a line where she had none: what landing it costs stands on the page with it.
  for (const f of turn === null ? [] : Object.keys(would?.then.ends ?? {}).filter((key) => !bills.has(key))) {
    const then = landsWith(would, f);
    if (then !== null) bills.set(f, { key: f, end: null, bill: billOf({ bill: NO_BILL, after: null }, then, has) });
  }
  const ride = bills.get(END.ride), at = (asked === null ? undefined : bills.get(asked)) ?? ride;
  const lands = [...bills.values()].filter((x) => readEnd(x.key)?.t === "land" || x.key === END.thing);
  const pointed = at !== undefined && at.key === asked, landing = pointed && at !== ride;

  const blows = new Map<number, Seen>();
  // Where she cannot ride, and points at no landing, each one's blow is what it is after whichever landing leaves him standing.
  for (const { bill } of at === undefined ? lands : [at]) for (const [uid, b] of bill.blows) if (!blows.has(uid)) blows.set(uid, { ...b, pale: bill.held });
  // One whose turn riding on takes away still strikes if she lands on another: his blow lies pale, or LAND would not add up.
  if (ride !== undefined && !pointed) for (const { bill } of lands) for (const [uid, b] of bill.blows) if (!blows.has(uid)) blows.set(uid, { ...b, pale: true });

  // What the place takes of her for landing stands in its sign where it is one number whoever she lands on.
  const taken = lands.map((x) => [...x.bill.parts.values()].find((p) => p.part.why === "place")), first = taken[0];
  const same = first !== undefined && taken.every((p) => p !== undefined && p.n === first.n);
  const none = taken.every((p) => p === undefined);
  const place: Seen | null = same ? { n: first.n, would: first.would, pale: pointed && !landing } : says !== null && none ? { n: says, would: false, pale: lands.length > 0 || (pointed && !landing) } : null;

  const strips = new Map(lands.map((x): [string, readonly SeenPart[]] => [x.key, [...x.bill.parts.values()].filter((p) => !(same && p.part.why === "place")).map((p) => ({ ...p, pale: p.part.why !== "place" && p.part.through !== true && x.bill.held })).sort(inOrder)]));

  // While a landing is pointed at, what of the ride's own it costs her too stays lit, with the landing's number.
  const rides = [...(ride?.bill.parts.values() ?? [])].map((p): SeenPart => ({ ...p, pale: landing || (p.part.through !== true && ride!.bill.held && p.part.why !== "grip" && p.part.why !== "mends" && p.part.why !== "block") }));
  const its = landing ? (strips.get(at.key) ?? []) : [];
  const tail = [...rides.filter((p) => !its.some((x) => x.key === p.key)), ...its].sort(inOrder);
  const prices = new Map([...new Set([...bills.keys(), ...Object.keys(would?.then.ends ?? {})])].flatMap((key): [string, Priced][] => {
    const e = bills.get(key)?.end ?? undefined, w = endThen(would, key), then = w === undefined ? landsWith(would, key) : w.then;
    const now = e === undefined ? null : comesOf({ ...e, gains: e.gains ?? 0 }, e.bill, her.hp, her.block);
    const is = then === null || then === undefined ? now : comesOf(then, sureOf(then.bill), hpThen, has.then ?? her.block);
    return is === null ? [] : [[key, { comes: is, would: JSON.stringify(is) !== JSON.stringify(now) }]];
  }));
  return { blows, prices, tail, place, strips };
}

/** The part a landing's strip has room for beside its price: what is most of it. */
export const firstPart = (parts: readonly SeenPart[]): SeenPart | null => parts.reduce<SeenPart | null>((most, p) => (most === null || (typeof p.n === "number" ? p.n : 0) > (typeof most.n === "number" ? most.n : 0) ? p : most), null);

/** What stands beside a price as a sign and no number: it is all the end takes, and one number stands on a control once. */
export const isAll = (p: SeenPart, comes: Comes | null): boolean => !p.pale && !["bares", "block", "grip", "mends"].includes(p.part.why) && typeof p.n === "number" && comes !== null && typeof comes === "object" && "n" in comes && comes.n === p.n;

/** What an end comes to, as its price is written: so much, nothing, health gained, all she has (`fatal`), Bail Money's, or what nobody can know. */
export type Comes = { readonly n: N; readonly fatal: boolean } | { readonly gains: number } | { readonly stands: number } | "hidden";
/** Where it is all she has the number is still the whole of it, more than she has: so it adds up, and says how much Block she is short of. */
function comesOf(e: Pick<EndNumbers, "after" | "gains">, bill: Bill | null, hp: number, block: N): Comes {
  const { after, gains } = e;
  if (after === UNSURE) return { n: UNSURE, fatal: false };
  if (after === null) return "hidden";
  const takes = after.takes as N, bail = after.bail as N | undefined;
  if (bail !== undefined) return bail === UNSURE ? { n: UNSURE, fatal: true } : { stands: bail };
  if (typeof gains === "number" && gains > 0) return { gains };
  if (takes === UNSURE || hp <= 0 || takes < hp) return { n: takes, fatal: false };
  return { n: bill === null || block === UNSURE ? takes : Math.max(takes, comesTo(bill, block)), fatal: true };
}

/** What it leaves a foe with, on his bar: what it takes is scraped off the red, and the number stands at the end of what is left. */
export type Left = { readonly hp: number; readonly max: number; readonly leaves: number; /** He is out of the fight with it. */ readonly falls: boolean; /** The health he gets back up with. */ readonly up: number | null; /** The card looked at makes it so. */ readonly would: boolean };

/** What an end does to one of them: null where it does nothing to him. */
function leftOf(e: End, foe: { readonly uid: number; readonly hp: number; readonly max: number }): Left | null {
  const t = e.took.find((x) => x.uid === foe.uid);
  if (t === undefined) return null;
  const his = { foe: foe.uid, took: e.took }, up = t.twice === true ? null : upAt(his);
  return { hp: foe.hp, max: foe.max, leaves: leavesAt(his, foe.hp), falls: t.goes === true || (t.falls && up === null), up, would: false };
}

/**
 * What each one's bar says: what landing on him leaves him with, or riding on where she has nothing to land. While an end is
 * pointed at each says what that one does to him, whoever it is landed on. With a card looked at it is what the landing on
 * him would then do, and nothing where that can't be known.
 */
export function leftsOf(turn: LineTurn | null, would: Would | null, asked: string | null, foes: readonly { readonly uid: number; readonly hp: number; readonly max: number }[]): ReadonlyMap<number, Left> {
  const ends = turn?.ends ?? [], pointed = would === null ? ends.find((e) => e.key === asked) : undefined;
  const lands = ends.some((e) => e.kind === "land" || e.kind === "thing"), ride = ends.find((e) => e.kind === "ride");
  return new Map(foes.flatMap((f): [number, Left][] => {
    const e = pointed ?? (lands ? ends.find((x) => x.kind === "land" && x.foe === f.uid) : ride);
    const now = e === undefined ? null : leftOf(e, f);
    if (would === null) return now === null ? [] : [[f.uid, now]];
    const then = landsWith(would, `endTurn:land:${f.uid}`);
    if (then === null || then.leaves === UNSURE || then.down === UNSURE || then.up === UNSURE || then.goes === UNSURE) return [];
    const is: Left = { hp: f.hp, max: f.max, leaves: then.leaves as number, falls: then.down === true, up: then.down === true ? null : (then.up as number | null), would: false };
    return [[f.uid, { ...is, would: now === null || now.leaves !== is.leaves || now.falls !== is.falls || now.up !== is.up }]];
  }));
}
