// The bar's arithmetic (synthesis 2.2 to 2.5, 2.9, 3): what a play puts on it, spin's multiplier,
// the riding god trick and decay. Pure where it can be: `decayOf` reads a state and writes nothing, so the Ride on
// button prices decay with the same function the turn's start applies (promise 4). Unit `line-bar`.
//
// Where a part or a blessing changes the bar, it is read here (the T4 architect's table): Bell-Metal Bearings, Again
// and the Ultimate bonus in `printOf`; Organ Trucks, Brass Kicktail and a grind spot's Block in `putOnBar`; Folded Deck,
// Afterglow's save, Edge's spins that never decay and a flip spot in `decayOf`.

import type { CardUid, EncSim } from "../../../../packages/core/src/index.ts";
import { addBlock, defOf } from "../../../../packages/core/src/index.ts";
import type { PartKey } from "../../content/keys.ts";
import { part } from "../../content/keys.ts";
import { blessingNumbers } from "../debt/blessings.ts";
import { debtTuning } from "../debt/tuning.ts";
import { blessingWorks } from "../state.ts";
import type { Bar, BarRead, BlessingId, CardLine, GodTrick, Kind, LineState, LineTuning, TimesPart } from "../types.ts";
import { GOD_TRICK_OF, KINDS, barSize, emptyBar, kindsOn, leadOf } from "../types.ts";
import { saysNo } from "./boards.ts";
import { cardLineOf, isPlain, kindAt, symbolsAt } from "./data.ts";
import { standing } from "./effects.ts";
import { partDid } from "./parts.ts";
import { lineTuning } from "./tuning.ts";

const PLAYER = { unit: "player" } as const;

/** Whether the run holds a part. */
export const holds = (es: EncSim, k: PartKey): boolean => es.run.relics.includes(part(k));

/** A blessing's number by its id and name (debt/blessings.ts `blessingNumbers`), or `or` where none is given. */
export function blessingSize(es: EncSim, id: BlessingId, key: string, or: number): number {
  const t = debtTuning(es.game);
  return blessingNumbers(id, t)[key] ?? or;
}

/** Whether the fight's spot pays this kind's bonus now: it wears the kind and the Teeming have not eaten its bonus. */
export const spotPays = (s: LineState, k: Kind): boolean => s.spot.bonus && s.spot.kinds.includes(k);

/** The rides of this line as whatever says "for each ride on this line" counts them: those she took, and its laps. */
export const ridesOf = (s: Pick<LineState, "ridden" | "laps">): number => (s.ridden ?? 0) + (s.laps ?? 0);

/** The kinds of a print that are the turn's second trick of their kind: what Bell-Metal Bearings adds to. */
export const seconds = (s: LineState, print: BarRead): readonly Kind[] => KINDS.filter((k) => print[k] > 0 && s.printed[k] === 1);

/** The kind a card is a trick of on this ground: its own, or the first the spot favours for a plain card under Locals Only; null for one of none. */
export function kindHere(es: EncSim, s: LineState, d: CardLine, tier: number): Kind | null {
  return kindAt(d, tier) ?? (holds(es, "locals_only") && isPlain(d, tier) ? (s.spot.kinds[0] ?? null) : null);
}

/** What a card prints on this ground: its own symbols, or one of the spot's kind for a plain card under Locals Only. */
export function symbolsHere(es: EncSim, s: LineState, d: CardLine, tier: number): Bar {
  const own = symbolsAt(d, tier);
  const kind = barSize(own) > 0 ? null : kindHere(es, s, d, tier);
  if (kind !== null && isPlain(d, tier)) own[kind] = 1;
  return own;
}

/** The cards of her hand that would lie on the line as tricks on this ground, left to right. */
export const tricksHeld = (es: EncSim, s: LineState): readonly CardUid[] =>
  es.enc.piles.hand.map((h) => h.uid).filter((uid) => {
    const d = cardLineOf(es.game, defOf(es.game, es.run, uid));
    return d !== null && barSize(symbolsHere(es, s, d, es.run.deck[uid]?.tier ?? 0)) > 0;
  });

/**
 * What one play of a card puts on the bar: its print at its tier, plus a Wind Up waiting (on a spin trick), Bell-Metal
 * Bearings (the second trick of a kind a turn), Again (the first trick a turn, twice) and the Ultimate bonus (the second trick of
 * a kind this turn, at a spot that carries it). Reads; writes nothing. A plain card puts nothing.
 */
export function printOf(es: EncSim, s: LineState, d: CardLine, tier: number): Bar {
  const t = lineTuning(es.game);
  const out = symbolsHere(es, s, d, tier);
  if (barSize(out) === 0) return out;
  if (saysNo(s, kindHere(es, s, d, tier))) return emptyBar();
  if (out.spin > 0) out.spin += s.windUps;
  // 2026-12-20, LN663 (T5 r7 finding 3): the owner's Bell-Metal Bearings, built as given: the second trick of a kind she
  // plays in a turn puts a third of that kind on the bar, for any kind. Before it, the first spin trick each turn had one
  // more spin, a 720 from one 540 with nothing arranged.
  if (holds(es, "bell_metal_bearings")) for (const k of seconds(s, out)) out[k] += t.parts.bellMetal;
  if (s.tricksThisTurn === 0 && blessingWorks(es, "again")) {
    const times = blessingSize(es, "again", "times", 2);
    for (const k of KINDS) out[k] *= times;
  }
  if (s.spot.ultimate && s.spot.bonus) for (const k of KINDS) if (out[k] > 0 && s.printed[k] === 1) out[k] += t.spot.ultimateExtra;
  return out;
}

/**
 * Puts symbols on the bar as a card is played: 1 Grip for each Hands symbol (promise 9), 3 Block for each grind symbol at
 * a grind spot (promise 29), Organ Trucks' and Brass Kicktail's Block, Bone's on the turn's second kind, and `printed`
 * and `tricksThisTurn`.
 */
export function putOnBar(es: EncSim, s: LineState, add: BarRead): void {
  if (barSize(add) === 0) return;
  const block = symbolBlock(es, s, add);
  for (const k of KINDS) {
    s.bar[k] += add[k];
    if (add[k] > 0) s.printed[k] += 1;
  }
  countFlips(s, add);
  s.tricksThisTurn += 1;
  s.grip += add.hands;
  addBlock(es, PLAYER, block);
  symbolParts(es, add);
}

/** The flips of this turn, whatever puts them on the bar (`flipsThisTurn`). */
export function countFlips(s: LineState, add: BarRead): void {
  if (add.flip > 0) s.flipsThisTurn = (s.flipsThisTurn ?? 0) + add.flip;
}

/** Her parts that gave Block for symbols put on the bar (`symbolBlock`) are seen to. */
export function symbolParts(es: EncSim, add: BarRead): void {
  const p = lineTuning(es.game).parts;
  if (holds(es, "organ_trucks")) partDid(es, "organ_trucks", add.grind * p.organTrucks);
  if (holds(es, "brass_kicktail")) partDid(es, "brass_kicktail", add.spin * p.brassKicktail);
}

/** The Block symbols give as they go on the bar, whatever puts them there: a grind spot's, Organ Trucks' and Brass Kicktail's. Reads; writes nothing. */
export function symbolBlock(es: EncSim, s: LineState, add: BarRead): number {
  const t = lineTuning(es.game);
  let block = 0;
  if (spotPays(s, "grind")) block += add.grind * t.spot.grindBlock;
  if (holds(es, "organ_trucks")) block += add.grind * t.parts.organTrucks;
  if (holds(es, "brass_kicktail")) block += add.spin * t.parts.brassKicktail;
  return block;
}

/** Spin's multiplier for `spin` symbols (promises 11, 12, 29): its curve, and its spot curve at a spin spot. */
export function spinTimes(t: LineTuning, spin: number, spinSpot: boolean): number {
  const c = t.spin[spinSpot ? "spot" : "plain"];
  if (spin <= 0) return 1;
  return spin < t.seven20 ? 1 + c.step * spin : c.at720 + c.past * (spin - t.seven20);
}

/** What a kind's first trick on the bar brings beside itself as the bar is counted: Grip Tape Halo's one, or nothing. */
export const withFirst = (es: EncSim): number => (holds(es, "grip_tape_halo") ? lineTuning(es.game).parts.halo : 0);

/** The bar as it is counted for her good, by a landing, by a ride and by a card: under Grip Tape Halo each kind on it is one more. What is hers to spend or to lose is the bar itself: decay, a card that empties it, a price, and the Grip a hand trick brings. */
export function barCounted(es: EncSim, bar: BarRead): BarRead {
  const more = withFirst(es);
  if (more === 0) return bar;
  return Object.fromEntries(KINDS.map((k) => [k, bar[k] > 0 ? bar[k] + more : 0])) as Bar;
}

/** The symbols on the cards of her hand, each as it is printed on this ground, which a landing counts under Hand-Me-Downs; null without them. They never lie on the bar: no Grip, no Block and no ride comes of them. */
export function inHand(es: EncSim, s: LineState): Bar | null {
  if (!holds(es, "hand_me_downs")) return null;
  const all = emptyBar();
  for (const { uid } of es.enc.piles.hand) {
    const d = cardLineOf(es.game, defOf(es.game, es.run, uid));
    if (d === null) continue;
    const put = symbolsHere(es, s, d, es.run.deck[uid]?.tier ?? 0);
    for (const k of KINDS) all[k] += put[k];
  }
  return all;
}

/** What a landing finds on the bar: what lies there, and with Hand-Me-Downs what is in her hand. */
export function barFound(es: EncSim, s: LineState, bar: BarRead = s.bar): BarRead {
  const held = inHand(es, s);
  return held === null ? bar : (Object.fromEntries(KINDS.map((k) => [k, bar[k] + held[k]])) as Bar);
}

/** The bar as a landing counts it: the multiplier, what the gods ask, her parts and the place go by this one, and a ride and a card by the bar itself (`barCounted`). */
export const barLands = (es: EncSim, s: LineState, bar: BarRead = s.bar): BarRead => barCounted(es, barFound(es, s, bar));

/**
 * What a line's multiplier is made of beside the 1 it starts at: each trick on the bar, the spins (`spins`, with one more
 * where a blessing counts it), the kinds, and what cards and parts add (`more`, `effects.ts` `timesMore`), what they add
 * for spins and for kinds counted with those. A part that adds nothing is left out. Whatever else ever adds to the multiplier goes in here, and the
 * screen's sum and the landing have it.
 */
export function timesParts(t: LineTuning, bar: BarRead, spins: number, spinSpot: boolean, more: readonly TimesPart[] = []): readonly TimesPart[] {
  const kinds = kindsOn(bar).length;
  const own = (what: TimesPart["what"]): number => more.reduce((n, p) => n + (p.what === what ? p.adds : 0), 0);
  const from = (what: TimesPart["what"]): Pick<TimesPart, "from"> => {
    const all = more.flatMap((p) => (p.what === what ? (p.from ?? []) : []));
    return all.length === 0 ? {} : { from: all };
  };
  const parts: readonly TimesPart[] = [
    { what: "tricks", n: barSize(bar), adds: t.adds.perTrick * barSize(bar), of: { ...bar } },
    { what: "spin", n: spins, adds: spinTimes(t, spins, spinSpot) - 1 + own("spin"), ...from("spin") },
    { what: "kinds", n: kinds, adds: (t.adds.kinds[kinds] ?? 0) + own("kinds"), ...from("kinds") },
    ...more.filter((p) => p.what !== "spin" && p.what !== "kinds"),
  ];
  return parts.filter((p) => p.adds !== 0);
}

/** The whole multiplier on a line's trick points: 1 and its parts. */
export const timesOf = (parts: readonly TimesPart[]): number => parts.reduce((sum, p) => sum + p.adds, 1);

/** The riding god trick this bar, as it is counted (`barCounted`), gives a ride (promises 13 to 16): the lead kind's, never the 720's; null with no lead. Fork god-tricks closed on `lead` at T5 r7. */
export function rideTrickOf(bar: BarRead): Exclude<GodTrick, "seven20"> | null {
  const lead = leadOf(bar);
  if (lead === null || lead === "spin") return null;
  return GOD_TRICK_OF[lead] as Exclude<GodTrick, "seven20">;
}

/** The kinds flips save, in order: spin first, then grind, then Hands. */
const SAVES: readonly Kind[] = ["spin", "grind", "hands"];

/**
 * What decay would take now (promises 10, 15, 48, 53): one symbol of each kind held, less what flips save
 * (a flip spent in place, spin saved first, then grind, then Hands), plus a flip spot's and Folded Deck's
 * saves and Afterglow's, none under the Kick's Bailiff (`noSaves`), nothing under Four Under, no spin under Edge.
 * Nothing comes off while a card says so (`holdBar`), or with the Folded Deck.
 * A flip spent saves one symbol, and one more for each of a flip spot and Afterglow.
 */
export function decayOf(es: EncSim, s: LineState): { readonly takes: Bar; readonly flipsSpent: number } {
  const t = lineTuning(es.game);
  const takes = emptyBar();
  if (s.riding === "fourUnder" || standing(es, s, "holdBar") > 0 || holds(es, "folded_deck")) return { takes, flipsSpent: 0 };
  const edge = blessingWorks(es, "edge");
  const more = spotPays(s, "flip") ? t.spot.flipSaves : 0;
  const per = s.noSaves ? 0 : 1 + more + (blessingWorks(es, "afterglow") ? blessingSize(es, "afterglow", "saves", 1) : 0);
  let flipsSpent = 0;
  let left = 0;
  for (const k of SAVES) {
    if (s.bar[k] <= 0 || (k === "spin" && edge)) continue;
    if (left > 0) left -= 1;
    else if (per > 0 && flipsSpent < s.bar.flip) {
      flipsSpent += 1;
      left = per - 1;
    } else takes[k] = 1;
  }
  return { takes, flipsSpent };
}

/** What a bar has most of, the first of those it has as many of. */
export const mostOn = (bar: BarRead): Kind => KINDS.reduce((a, k) => (bar[k] > bar[a] ? k : a));

/** What came off the bar between two states, by kind. */
export function cameOff(before: BarRead, after: BarRead): Bar {
  const out = emptyBar();
  for (const k of KINDS) out[k] = Math.max(0, before[k] - after[k]);
  return out;
}

/** Applies a decay `decayOf` gave. */
export function applyDecay(s: LineState, d: { readonly takes: Bar; readonly flipsSpent: number }): void {
  for (const k of KINDS) s.bar[k] = Math.max(0, s.bar[k] - d.takes[k]);
  s.bar.flip = Math.max(0, s.bar.flip - d.flipsSpent);
}
