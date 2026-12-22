// The end of the turn as a payload: the cards laid and where the lever stands. A lay rides the payload, so nothing of the
// fight changes until the whistle (`whistle.ts`), which does what the payload names.
//
// - The text: the lays in flatcar order, "<card uid>@<flatcar>" joined by commas, then ":hb" for a highball or ":wo" for
//   Wide open: "12@1,17@3", "12@1:hb", ":wo", "". `parsePayload` reads any order back, or null for text that is not one.
// - The price: `layCost`, the card's cost at its tier and never under `layFloor` (a Cinder 1), and nothing where a
//   `freeLays` has a use left for it; `leverCost`, a highball's energy, and `wideOpen` more for Wide open.
// - `whistleProblem`: why the train does not take an end now, in words a player reads. Wide open needs a carriage to set
//   alight; a highball with nothing to run is taken, and the menu does not offer it.
// - The menu offers the ends that lay nothing where they are paid for and do something, then each hand card alone on each
//   open flatcar. The search's seeds are those, then the same lays with each other notch of the lever. `whistleGrow` adds
//   each hand card not yet laid to every open flatcar a payload leaves, before, between and after its lays. Of two copies
//   of a kind at a tier the first in the hand is laid first, so two orders of one kind are one payload.
// - `whistleName` and `whistleRead` are each other's reverse: case and spacing loose, the price at the end left off, and
//   "highball" or "wide open" alone taken as the lever's notch.
// - `forecastOn`: the whistle itself on a copy, each fire read off the train's `firing` as it happens, so what is shown is
//   what happens (promise 16).

import type { CardUid, EncSim, EndTurnPayloads, Game, PayloadFire } from "../../../../packages/core/src/index.ts";
import { defOf } from "../../../../packages/core/src/index.ts";
import type { HandCard, Lay, Lever, TrainCtx, TrainState, Whistle } from "../types.ts";
import { LEVERS, TRAIN, at } from "../types.ts";
import type { Kind } from "./cards.ts";
import { KINDS } from "./cards.ts";
import { cindersThrown } from "../ash/tuning.ts";
import { holding, holdsNow, usesLeft } from "./holds.ts";
import { whistle } from "./whistle.ts";

/** Each notch of the lever as a payload ends. */
const NOTCH: Readonly<Record<Lever, string>> = { end: "", highball: ":hb", wide: ":wo" };
/** 3.6: "A Cinder cannot be played. It can be laid for 1 as a dead car." */
const CINDER_LAY = 1;

/** A card's name in a refusal ("Coal Shovel"); the search, which shows none, names nothing. */
export type Namer = (uid: number) => string;
const NO_NAME: Namer = () => "";
const PLAIN: Namer = (uid) => `card #${uid}`;

// ---- the text ------------------------------------------------------------------------------------------------------

/** One `uid@flatcar` pair in its one spelling: a uid from 1 and a flatcar in plain decimal with no leading zero (0 is read, so a refusal can name it). */
const PAIR = /^([1-9][0-9]{0,8})@(0|[1-9][0-9]{0,2})$/;

/** The lays as written and the lever, by the grammar alone: a card or a flatcar twice and flatcar 0 still read. */
function written(payload: string): Whistle | null {
  const lever = LEVERS.find((l) => l !== "end" && payload.endsWith(NOTCH[l])) ?? "end";
  const body = payload.slice(0, payload.length - NOTCH[lever].length);
  if (body === "") return { lays: [], lever };
  const lays: Lay[] = [];
  for (const part of body.split(",")) {
    const m = PAIR.exec(part);
    if (m === null) return null;
    lays.push({ card: Number(m[1]), flatcar: Number(m[2]) });
  }
  return { lays, lever };
}

const byFlatcar = (lays: readonly Lay[]): Lay[] => [...lays].sort((a, b) => a.flatcar - b.flatcar);

/** What the lays' shape breaks, or null: flatcar 0, a card laid twice, two cards on one flatcar. */
function shapeFault(lays: readonly Lay[], name: Namer): string | null {
  const cards = new Set<number>();
  const on = new Map<number, number>();
  for (const l of lays) {
    if (l.flatcar < 1) return `${name(l.card)} is laid on carriage 0: carriages are counted from 1`;
    if (cards.has(l.card)) return `${name(l.card)} is laid twice`;
    const other = on.get(l.flatcar);
    if (other !== undefined) return `${name(other)} and ${name(l.card)} are both on carriage ${l.flatcar}: a carriage takes one card`;
    cards.add(l.card);
    on.set(l.flatcar, l.card);
  }
  return null;
}

/** A whistle as its payload text. */
export function payloadOf(w: Whistle): string {
  return byFlatcar(w.lays).map((l) => `${l.card}@${l.flatcar}`).join(",") + NOTCH[w.lever];
}

/** A payload's whistle, its lays in flatcar order, or null for text that is not one. */
export function parsePayload(payload: string): Whistle | null {
  const w = written(payload);
  if (w === null || shapeFault(w.lays, PLAIN) !== null) return null;
  return { lays: byFlatcar(w.lays), lever: w.lever };
}

// ---- the price -----------------------------------------------------------------------------------------------------

/** What laying this card costs now: its cost, never under the floor, or nothing while a `freeLays` has a use left. `nth`: how many lays come before it in the payload, each with its own use. */
export function layCost(ctx: TrainCtx, card: number, nth: number): number {
  return nth < usesLeft(ctx, "freeLays") ? 0 : ownCost(ctx, card);
}

/** A card's lay at its price: the cost the hand shows (what playing it costs), or the card's at its tier once it has left the hand. */
function ownCost(ctx: TrainCtx, card: number): number {
  const held = ctx.port.hand().find((h) => h.uid === card);
  if (held !== undefined) return held.cinder ? CINDER_LAY : Math.max(held.cost, ctx.t.layFloor);
  const c = ctx.port.card(card);
  const kind = (KINDS as Readonly<Record<string, Kind | undefined>>)[c.key];
  return c.cinder ? CINDER_LAY : Math.max(kind?.cost[c.tier > 0 ? 1 : 0] ?? 0, ctx.t.layFloor);
}

/** A card laid over a loaded carriage, as the train's act inside the turn reads it (core `Mechanic.acts`): "swing:12@3". */
export const swingOf = (payload: string): Lay | null => {
  const m = /^swing:(.+)$/.exec(payload);
  const w = m === null ? null : parsePayload(m[1]!);
  return w === null || w.lever !== "end" || w.lays.length !== 1 ? null : w.lays[0]!;
};
export const swingPayload = (l: Lay): string => `swing:${l.card}@${l.flatcar}`;

/** Why a card cannot be laid over a loaded carriage now, or null: the fitting, the card in the hand, a carriage loaded there, its cost. */
export function swingProblem(ctx: TrainCtx, payload: string): string | null {
  const lay = swingOf(payload);
  if (lay === null) return `"${payload}" lays no card over a carriage: write it swing:card@carriage`;
  if (!holdsNow(ctx, "swingLay")) return "nothing on this train swaps a loaded carriage";
  if (!ctx.port.hand().some((h) => h.uid === lay.card)) return "that card is not in your hand";
  if (ctx.s.cars[at(lay.flatcar)] === undefined) return `carriage ${lay.flatcar} holds no card`;
  const cost = layCost(ctx, lay.card, 0);
  return cost <= ctx.port.energy() ? null : `laying it costs ${cost} energy: you have ${ctx.port.energy()}`;
}

/** That act in words, as the client names a lay: "Lay Brace on carriage 3". */
export function swingName(payload: string, name: Namer): string {
  const lay = swingOf(payload);
  return lay === null ? payload : `Lay ${name(lay.card)} on carriage ${lay.flatcar}`;
}

/** What a highball costs. */
export function highballCost(ctx: TrainCtx): number {
  return holding(ctx, "highballCost", ctx.t.highball);
}

/** What the lever costs at a notch: Wide open is a highball and `wideOpen` more. */
export function leverCost(ctx: TrainCtx, lever: Lever): number {
  return lever === "end" ? 0 : highballCost(ctx) + (lever === "wide" ? ctx.t.wideOpen : 0);
}

// ---- what the train takes ------------------------------------------------------------------------------------------

/** The flatcars a card can be laid on now, from 1: the free ones no card is laid on, and with a `swingLay` the loaded ones. */
function openFlatcars(ctx: TrainCtx): number[] {
  const swing = holdsNow(ctx, "swingLay");
  const out: number[] = [];
  for (let f = 1; f <= ctx.s.flatcars; f++) if ((swing || ctx.s.cars[at(f)] === undefined) && laidOn(ctx, f) === undefined) out.push(f);
  return out;
}

/** The card laid on a carriage in the turn, still to couple. */
const laidOn = (ctx: TrainCtx, flatcar: number): number | undefined => ctx.s.laid.find((l) => l.flatcar === flatcar)?.card;

const andList = (xs: readonly string[]): string => (xs.length <= 1 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)!}`);
const flatcars = (n: number): string => (n === 1 ? "1 carriage" : `${n} carriages`);

/** Why the train does not take this end of the turn now, or null (the module's `problem`). */
export function whistleProblem(ctx: TrainCtx, payload: string, name: Namer): string | null {
  const w = written(payload);
  if (w === null) return `"${payload}" is not an end of the turn: write each card laid as card@carriage, carriages from 1, joined by commas, and :hb last to highball or :wo for Wide open (12@1,17@3:hb)`;
  const shape = shapeFault(w.lays, name);
  if (shape !== null) return shape;
  const hand = new Set(ctx.port.hand().map((h) => h.uid));
  const swing = holdsNow(ctx, "swingLay");
  const lays = byFlatcar(w.lays);
  let laying = 0;
  for (const [nth, l] of lays.entries()) {
    if (!hand.has(l.card)) return `${name(l.card)} is not in your hand`;
    if (l.flatcar > ctx.s.flatcars) return `the train has ${flatcars(ctx.s.flatcars)}, so there is no carriage ${l.flatcar} for ${name(l.card)}`;
    const on = ctx.s.cars[at(l.flatcar)];
    if (on !== undefined && !swing) return `${name(on)} is coupled on carriage ${l.flatcar}: lay ${name(l.card)} on an empty carriage`;
    const under = laidOn(ctx, l.flatcar);
    if (under !== undefined) return `${name(under)} is laid on carriage ${l.flatcar}: lay ${name(l.card)} on an empty carriage`;
    laying += layCost(ctx, l.card, nth);
  }
  if (w.lever === "wide" && lays.length + ctx.s.laid.length === 0 && coupledCards(ctx).length === 0) return "Wide open sets your carriages alight: none holds a card";
  if (w.lever === "wide" && holdsNow(ctx, "noWideOpen")) return "the lever has no Wide open on this train";
  const lever = leverCost(ctx, w.lever);
  const energy = ctx.port.energy();
  if (laying + lever <= energy) return null;
  const parts = [
    ...(lays.length === 0 ? [] : [`laying ${andList(lays.map((l) => name(l.card)))} costs ${laying} energy`]),
    ...(w.lever === "end" ? [] : [lays.length === 0 ? `${w.lever === "wide" ? "Wide open" : "a highball"} costs ${lever} energy` : `${w.lever === "wide" ? "Wide open" : "the highball"} ${lever} more`]),
  ];
  return `${parts.join(" and ")}: you have ${energy}`;
}

const takes = (ctx: TrainCtx, payload: string): boolean => whistleProblem(ctx, payload, NO_NAME) === null;

/** The coupled cards. */
const coupledCards = (ctx: TrainCtx): number[] => Object.values(ctx.s.cars).filter((uid) => typeof uid === "number");

/** Whether a notch of the lever alone does anything of its own: a highball runs a car or clears Drag; Wide open sets a car alight. */
function leverWorks(ctx: TrainCtx, lever: Lever): boolean {
  const cars = [...coupledCards(ctx), ...ctx.s.laid.map((l) => l.card)];
  if (lever === "end") return true;
  if (lever === "highball") return ctx.s.drag > 0 || cars.length > 0;
  return !holdsNow(ctx, "noWideOpen") && cars.some((uid) => ctx.s.alight[String(uid)] === undefined);
}

/** The ends of the turn that lay nothing: the plain end, and each other notch of the lever where it is paid for and does something. */
export function whistleEnds(ctx: TrainCtx): string[] {
  return LEVERS.filter((l) => leverWorks(ctx, l) && leverCost(ctx, l) <= ctx.port.energy()).map((l) => NOTCH[l]);
}

/**
 * The ends of the turn the action list names: those that lay nothing, then each card in the hand alone on each open
 * flatcar (the first copy of a kind at a tier), where the train takes it. A lay is the defining mechanic, so the list
 * offers it as it offers a play (T4 r1 verifier, finding 1: the text game listed no lay, and none was ever found); two
 * lays, or a lay and the lever pulled, are typed in the same words ("End turn: lay A on flatcar 1 and B on flatcar 2").
 */
export function whistleMenu(ctx: TrainCtx): string[] {
  return [...whistleEnds(ctx), ...singleLays(ctx, false).end];
}

/** A card's kind and tier: copies of one are one card to the search. */
function kindOf(ctx: TrainCtx, uid: number): string {
  const c = ctx.port.card(uid);
  return `${c.key}:${c.tier}`;
}

/** Each hand card alone on each open flatcar the train takes, at each notch of the lever (`all`: every copy, not the first of each kind). */
function singleLays(ctx: TrainCtx, all: boolean): Readonly<Record<Lever, string[]>> {
  const out: Record<Lever, string[]> = { end: [], highball: [], wide: [] };
  const kinds = new Set<string>();
  const open = openFlatcars(ctx);
  for (const h of ctx.port.hand()) {
    const k = kindOf(ctx, h.uid);
    if (!all && kinds.has(k)) continue;
    kinds.add(k);
    for (const flatcar of open)
      for (const lever of LEVERS) {
        const p = payloadOf({ lays: [{ card: h.uid, flatcar }], lever });
        if (takes(ctx, p)) out[lever].push(p);
      }
  }
  return out;
}

/** The search's seeds: the ends that lay nothing, then each hand card alone on each open flatcar, at each notch of the lever in turn. */
export function whistleSeeds(ctx: TrainCtx, all: boolean): string[] {
  const lays = singleLays(ctx, all);
  return [...whistleEnds(ctx), ...LEVERS.flatMap((l) => lays[l])];
}

/** A kind's copies on its flatcars in hand order: two orders of one kind's copies are one payload. */
function inHandOrder(ctx: TrainCtx, hand: readonly HandCard[], lays: readonly Lay[]): Lay[] {
  const place = new Map(hand.map((h, i) => [h.uid, i]));
  const byKind = new Map<string, Lay[]>();
  for (const l of lays) byKind.set(kindOf(ctx, l.card), [...(byKind.get(kindOf(ctx, l.card)) ?? []), l]);
  const out: Lay[] = [];
  for (const group of byKind.values()) {
    const cards = group.map((l) => l.card).sort((a, b) => (place.get(a) ?? 0) - (place.get(b) ?? 0));
    const spots = group.map((l) => l.flatcar).sort((a, b) => a - b);
    cards.forEach((card, i) => out.push({ card, flatcar: spots[i]! }));
  }
  return out;
}

/** Every payload one more lay makes: each hand card not yet laid on every open flatcar the payload leaves, before, between or after the cards laid. */
export function whistleGrow(ctx: TrainCtx, payload: string): string[] {
  const w = parsePayload(payload);
  if (w === null || !takes(ctx, payload)) return [];
  const hand = ctx.port.hand();
  const laid = new Set(w.lays.map((l) => l.card));
  const taken = new Set(w.lays.map((l) => l.flatcar));
  const open = openFlatcars(ctx).filter((f) => !taken.has(f));
  const tried = new Set<string>();
  const seen = new Set<string>();
  const out: string[] = [];
  for (const h of hand) {
    if (laid.has(h.uid)) continue;
    const k = kindOf(ctx, h.uid);
    if (tried.has(k)) continue;
    tried.add(k);
    for (const flatcar of open) {
      const p = payloadOf({ lays: inHandOrder(ctx, hand, [...w.lays, { card: h.uid, flatcar }]), lever: w.lever });
      if (seen.has(p)) continue;
      seen.add(p);
      if (takes(ctx, p)) out.push(p);
    }
  }
  return out;
}

// ---- words ---------------------------------------------------------------------------------------------------------

/**
 * What an end of the turn costs on a fight, as its name says it: the energy of its lays and its lever, and the Cinders
 * the lever's pass throws, null with the lever at `end`.
 */
export type WhistlePrice = { readonly energy: number; readonly cinders: number | null };

/** The cars a highball after these lays runs: every coupled car and each laid one that fires, none a foe stands on. */
function highballCars(ctx: TrainCtx, lays: readonly Lay[]): number {
  const laid = new Map([...ctx.s.laid, ...lays].map((l) => [l.flatcar, l.card]));
  let n = 0;
  for (let f = 1; f <= Math.max(ctx.s.flatcars, ...Object.keys(ctx.s.cars).map(Number)); f++) {
    const uid = laid.get(f) ?? ctx.s.cars[at(f)];
    if (uid === undefined || ctx.port.card(uid).cinder) continue;
    const boarder = ctx.s.boarders[at(f)];
    if (boarder !== undefined && ctx.port.foes().some((x) => x.uid === boarder) && !holdsNow(ctx, "worksBoarded")) continue;
    n++;
  }
  return n;
}

/** What `w` costs on this fight (`WhistlePrice`). */
export function whistlePrice(ctx: TrainCtx, w: Whistle): WhistlePrice {
  const laying = w.lays.reduce((n, l, nth) => n + layCost(ctx, l.card, nth), 0);
  if (w.lever === "end") return { energy: laying, cinders: null };
  return { energy: laying + leverCost(ctx, w.lever), cinders: cindersThrown(highballCars(ctx, w.lays), ctx.ash, holding(ctx, "fewerCinders", 0)) };
}

/** A price as the name ends: " (2 energy, 3 Cinders)"; "" for an end that costs nothing and throws nothing. */
function priceWords(p: WhistlePrice | null): string {
  if (p === null || (p.energy === 0 && p.cinders === null)) return "";
  const parts = [`${p.energy} energy`, ...(p.cinders === null ? [] : [p.cinders === 1 ? "1 Cinder" : `${p.cinders} Cinders`])];
  return ` (${parts.join(", ")})`;
}

/**
 * A payload's name in the text game and the client, each card as `card` names it. On a fight (`price`) it ends with
 * what it costs: the lays' and the lever's energy and the Cinders its pass throws (promise 16; T5 r1 finding 6: every seat
 * learned the highball's price by paying it).
 */
export function whistleName(payload: string, card: Namer, price: (w: Whistle) => WhistlePrice | null = () => null): string {
  const w = parsePayload(payload);
  if (w === null) return `End turn: ${payload}`;
  const paid = priceWords(price(w));
  const pulled = w.lever === "end" ? "" : ` and ${LEVER_WORDS[w.lever]}`;
  if (w.lays.length === 0) return `End turn${pulled}${paid}`;
  const laid = andList(w.lays.map((l) => `${card(l.card)} on carriage ${l.flatcar}`));
  return `End turn: lay ${laid}${pulled !== "" && w.lays.length > 1 ? "," : ""}${pulled}${paid}`;
}

/**
 * Each notch of the lever in an end of the turn's name: the control's own word, and what it does. Regression (ask
 * T7-cold-words): "End turn: lay Headbutt on flatcar 1 and highball" did not read cold (readers: "... and run the train
 * again"). "Lay" stays: it is the word on the flatcars' control (LAY HERE) and in the rules.
 */
const LEVER_WORDS: Readonly<Record<Exclude<Lever, "end">, string>> = {
  highball: "highball to activate the whole train again",
  wide: "go Wide open to set the whole train alight and activate it again",
};

/** Each notch as `read` takes it back: the name's words, or the bare word typed alone. */
const LEVER_TYPED: Readonly<Record<Exclude<Lever, "end">, string>> = {
  highball: String.raw`highball(?:\s+to\s+(?:run|activate)\s+the\s+(?:whole\s+)?train\s+again)?`,
  wide: String.raw`(?:go\s+)?wide\s+open(?:\s+to\s+set\s+the\s+(?:whole\s+)?train\s+alight\s+and\s+(?:run|activate)\s+it\s+again)?`,
};

/** The lever's notch that typed words end with, after an "and", and the words before it. */
function leverTyped(typed: string): { readonly before: string; readonly lever: Lever } {
  for (const lever of ["highball", "wide"] as const) {
    const m = new RegExp(`^(.+?),?\\s+and\\s+${LEVER_TYPED[lever]}$`, "i").exec(typed);
    if (m !== null) return { before: m[1]!, lever };
  }
  return { before: typed, lever: "end" };
}

/** A name's price in brackets at its end, which `read` takes off: " (3 energy, 2 Cinders)". */
const PRICE = /\s*\([^()]*\)$/;

/** One "<card> on flatcar <n>" of `name`'s list, after the separator before it. */
const ITEM = /\s*(?:,\s*)?(?:and\s+)?(.+?)\s+on\s+(?:carriage|flatcar)\s+([0-9]{1,3})(?=$|\s*,|\s+and\s)/iy;

/** The payload a turn typed in `name`'s words names (the module's `read`), `{ refused }` for what the train never takes, or null for other text. */
export function whistleRead(typed: string, card: (named: string) => number | null): string | { readonly refused: string } | null {
  const { before, lever } = leverTyped(typed.replace(/\s+/g, " ").trim().replace(PRICE, ""));
  if (/^end turn$/i.test(before)) return NOTCH[lever];
  const m = /^end turn:\s*lay\s+(.+)$/i.exec(before);
  if (m === null) return null;
  const body = m[1]!;
  const lays: Lay[] = [];
  const names = new Map<number, string>();
  for (let pos = 0; pos < body.length; ) {
    ITEM.lastIndex = pos;
    const x = ITEM.exec(body);
    if (x === null) return null;
    pos = ITEM.lastIndex;
    const named = x[1]!.trim();
    const flatcar = Number(x[2]);
    if (flatcar === 0) return { refused: `${named} is laid on carriage 0: carriages are counted from 1` };
    const uid = card(named);
    if (uid === null) return { refused: `${named} is not a card in your hand` };
    names.set(uid, named);
    lays.push({ card: uid, flatcar });
  }
  const shape = shapeFault(lays, (uid) => names.get(uid) ?? PLAIN(uid));
  return shape !== null ? { refused: shape } : payloadOf({ lays, lever });
}

// ---- the forecast --------------------------------------------------------------------------------------------------

/**
 * Runs `go` on a context that hears each `firing` the train tells, and returns the fires in order: each one's flatcar
 * from 0, the card on it, its tier, and which fire of that card this is from the start of `go`.
 */
export function firesOf(ctx: TrainCtx, go: (ctx: TrainCtx) => void): PayloadFire[] {
  const fires: PayloadFire[] = [];
  const times = new Map<number, number>();
  const { port } = ctx;
  const emit: typeof port.emit = (ev, n, about) => {
    port.emit(ev, n, about);
    if (ev !== "firing" || about?.card === undefined || about.flatcar === undefined) return;
    const k = (times.get(about.card) ?? 0) + 1;
    times.set(about.card, k);
    fires.push({ at: about.flatcar - 1, card: about.card as CardUid, tier: port.card(about.card).tier, times: k });
  };
  go({ ...ctx, port: { ...port, emit } });
  return fires;
}

/** What the whistle on `w` fires, by running it on `ctx`: give it a copy of the fight (core's `payloadForecast` does). */
export function forecastOn(ctx: TrainCtx, w: Whistle): PayloadFire[] {
  return firesOf(ctx, (c) => whistle(c, w));
}

// ---- the module's member -------------------------------------------------------------------------------------------

function stateOf(es: EncSim): TrainState {
  const s = es.enc.mech?.[TRAIN];
  if (s === undefined || s === null) throw new Error("the train keeps no state in this fight: its init did not run");
  return s as unknown as TrainState;
}

/** A card's name on a fight, as the train's reasons and acts say it. */
export const namerOf =
  (es: EncSim): Namer =>
  (uid) =>
    es.state.run.deck[uid as CardUid] === undefined ? PLAIN(uid) : defOf(es.game, es.state.run, uid as CardUid).name;

/**
 * The defining module's end of the turn. `ctxOf` gives the train's context on a fight (index.ts). Every member reads
 * the fight it is given (`es.game` included), so nothing is read from `_game`.
 */
export function trainPayloads(_game: Game, ctxOf: (es: EncSim, s: TrainState) => TrainCtx): EndTurnPayloads {
  const ctx = (es: EncSim): TrainCtx => ctxOf(es, stateOf(es));
  return {
    none: () => "",
    menu: (es) => whistleMenu(ctx(es)),
    problem: (es, payload) => whistleProblem(ctx(es), payload, namerOf(es)),
    name: (payload, card, fight) => {
      const named = (uid: number): string => card(uid as CardUid);
      if (fight === undefined || fight.enc.mech?.[TRAIN] === undefined) return whistleName(payload, named);
      const c = ctx(fight);
      return whistleName(payload, named, (w) => whistlePrice(c, w));
    },
    cards: (payload) => (parsePayload(payload)?.lays ?? []).map((l) => l.card as CardUid),
    read: (typed, card) => whistleRead(typed, card),
    forecast: (es, payload) => {
      const w = parsePayload(payload);
      const c = ctx(es);
      return w === null || !takes(c, payload) ? null : forecastOn(c, w);
    },
    search: {
      seeds: (es, all) => whistleSeeds(ctx(es), all),
      grow: (es, payload) => whistleGrow(ctx(es), payload),
    },
  };
}
