// The end of the turn as a payload (unit `payload`; synthesis 3.2, 3.4, 6.1; X4-contract's `endTurn`, HS-a's growth in
// every order, HG's `read` and `forecast`). A lay rides the payload: nothing of the fight changes until the whistle
// (promise 2), and the whistle (`whistle.ts`) does what the payload names.
//
// - The text: `payloadOf` writes the lays in flatcar order, "<card uid>@<flatcar>" joined by commas, then ":hb" for a
//   highball: "12@1,17@3", "12@1:hb", ":hb", "". `parsePayload` reads any order back, or null for text that is not one
//   (a card twice, a flatcar twice, a flatcar below 1).
// - `layCost`: a lay costs the card's cost at its tier (what playing it costs), never under `layFloor` (promise 1); a
//   Cinder costs 1 (3.6). Flying Switch frees the first lay in flatcar order: under `free` and `flatcar` on every turn
//   (under `flatcar` the switch also takes a flatcar of its own, which the module's `init` reads), under `idle` only on a
//   turn nothing was played (`turn.played` 0).
// - `problem`: a card not in the hand; a flatcar past the train's, or one a car holds (a coupled one is open under
//   Swing Coupling); a card twice, two cards on one flatcar, flatcar 0; the lays' cost and the highball's more than the
//   energy left. In the train's words, each card by its name.
// - `menu`: the plain end, the highball end where it can be paid and would run a car or clear Drag, then each hand card
//   alone on each open flatcar (the first copy of a kind at a tier) where it can be paid. `name`: "End turn", "End turn
//   and highball to run the whole train again", "End turn: lay Coal Shovel #12 on flatcar 1 and Steam Hammer #13 on
//   flatcar 2, and highball to run the whole train again", each card as the screen names it; on a fight with its price
//   after it, "End turn and highball to run the whole train again (2 energy, 3 Cinders)" (`whistlePrice`). `read`:
//   `name`'s words back to the payload, case and spacing loose, a price at the end left off, "highball" alone taken as
//   the highball, or `{ refused }` for a card not in the hand, flatcar 0, a card twice or two cards on one flatcar.
// - `search.seeds`: the ends that lay nothing, then each hand card alone on each open flatcar, without and then with the highball.
//   `search.grow`: each hand card not yet laid on every open flatcar the payload leaves, before, between and after the
//   cards laid (HS-a; `search.one-order` in `mechanic.contract` fails one that grows one way). Of two copies of a kind at
//   a tier the first in the hand not yet laid is the one laid, and a kind's copies take its flatcars in hand order, so
//   two orders of one kind are one payload and the search values it once. Each only where `problem` takes it.
// - `forecast`: the whistle itself on the copy core gives (`payloadForecast`), each fire read as it happens (`firesOf`):
//   its flatcar from 0, its card, its tier and which fire of that card this is in the whistle, in order: the coupling
//   fires, then the highball's. So what is shown is what happens (promise 16).

import type { CardUid, EncSim, EndTurnPayloads, Game, PayloadFire } from "../../../../packages/core/src/index.ts";
import { defOf } from "../../../../packages/core/src/index.ts";
import type { FittingKey } from "../../content/keys.ts";
import type { HandCard, Lay, RunTally, TrainCtx, TrainState, Whistle } from "../types.ts";
import { TRAIN, at } from "../types.ts";
import type { Kind } from "./cards.ts";
import { KINDS } from "./cards.ts";
import { whistle } from "./whistle.ts";
import { ashTuning } from "../ash/tuning.ts";

const HIGHBALL = ":hb";
/** 3.6: "A Cinder cannot be played. It can be laid for 1 as a dead car." */
const CINDER_LAY = 1;
const FLYING_SWITCH: FittingKey = "flying_switch";
const SWING_COUPLING: FittingKey = "swing_coupling";
const BIGGER_WHISTLE: FittingKey = "bigger_whistle";
const SPARK_ARRESTOR: FittingKey = "spark_arrestor";

/** A card's name in a refusal ("Coal Shovel"); the search, which shows none, names nothing. */
export type Namer = (uid: number) => string;
const NO_NAME: Namer = () => "";
const PLAIN: Namer = (uid) => `card #${uid}`;

// ---- the text ------------------------------------------------------------------------------------------------------

/** One `uid@flatcar` pair in its one spelling: a uid from 1 and a flatcar in plain decimal with no leading zero (0 is read, so a refusal can name it). */
const PAIR = /^([1-9][0-9]{0,8})@(0|[1-9][0-9]{0,2})$/;

/** The lays as written and the highball, by the grammar alone: a card or a flatcar twice and flatcar 0 still read. */
function written(payload: string): Whistle | null {
  const highball = payload.endsWith(HIGHBALL);
  const body = highball ? payload.slice(0, -HIGHBALL.length) : payload;
  if (body === "") return { lays: [], highball };
  const lays: Lay[] = [];
  for (const part of body.split(",")) {
    const m = PAIR.exec(part);
    if (m === null) return null;
    lays.push({ card: Number(m[1]), flatcar: Number(m[2]) });
  }
  return { lays, highball };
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
  return byFlatcar(w.lays).map((l) => `${l.card}@${l.flatcar}`).join(",") + (w.highball ? HIGHBALL : "");
}

/** A payload's whistle, its lays in flatcar order, or null for text that is not one. */
export function parsePayload(payload: string): Whistle | null {
  const w = written(payload);
  if (w === null || shapeFault(w.lays, PLAIN) !== null) return null;
  return { lays: byFlatcar(w.lays), highball: w.highball };
}

// ---- the price -----------------------------------------------------------------------------------------------------

/** What laying this card costs this turn: its cost at its tier, never under the floor; the Flying Switch's arm. `nth`: how many lays come before it in the payload. */
export function layCost(ctx: TrainCtx, card: number, nth: number): number {
  return switchFrees(ctx, nth) ? 0 : ownCost(ctx, card);
}

/** A card's lay before the Flying Switch: the cost the hand shows (what playing it costs), or the card's at its tier once it has left the hand. */
function ownCost(ctx: TrainCtx, card: number): number {
  const held = ctx.port.hand().find((h) => h.uid === card);
  if (held !== undefined) return held.cinder ? CINDER_LAY : Math.max(held.cost, ctx.t.layFloor);
  const c = ctx.port.card(card);
  const kind = (KINDS as Readonly<Record<string, Kind | undefined>>)[c.key];
  return c.cinder ? CINDER_LAY : Math.max(kind?.cost[c.tier > 0 ? 1 : 0] ?? 0, ctx.t.layFloor);
}

function switchFrees(ctx: TrainCtx, nth: number): boolean {
  if (nth + ctx.s.turn.laid.length !== 0 || !ctx.port.fittings().has(FLYING_SWITCH)) return false;
  return ctx.t.flyingSwitch !== "idle" || ctx.s.turn.played === 0;
}

/** A card laid over a loaded carriage, as the train's act inside the turn reads it (core `Mechanic.acts`): "swing:12@3". */
export const swingOf = (payload: string): Lay | null => {
  const m = /^swing:(.+)$/.exec(payload);
  const w = m === null ? null : parsePayload(m[1]!);
  return w === null || w.highball || w.lays.length !== 1 ? null : w.lays[0]!;
};
export const swingPayload = (l: Lay): string => `swing:${l.card}@${l.flatcar}`;

/** Why a card cannot be laid over a loaded carriage now, or null: the fitting, the card in the hand, a carriage loaded there, its cost. */
export function swingProblem(ctx: TrainCtx, payload: string): string | null {
  const lay = swingOf(payload);
  if (lay === null) return `"${payload}" lays no card over a carriage: write it swing:card@carriage`;
  if (!ctx.port.fittings().has(SWING_COUPLING)) return "nothing on this train swaps a loaded carriage";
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

/** What a highball costs: Bigger Whistle's price with it bolted on. */
export function highballCost(ctx: TrainCtx): number {
  return ctx.port.fittings().has(BIGGER_WHISTLE) ? ctx.t.biggerWhistle : ctx.t.highball;
}

// ---- what the train takes ------------------------------------------------------------------------------------------

/** The flatcars a card can be laid on now, from 1: the free ones, and under Swing Coupling every one. */
function openFlatcars(ctx: TrainCtx): number[] {
  const swing = ctx.port.fittings().has(SWING_COUPLING);
  const out: number[] = [];
  for (let f = 1; f <= ctx.s.flatcars; f++) if (swing || ctx.s.cars[at(f)] === undefined) out.push(f);
  return out;
}

const andList = (xs: readonly string[]): string => (xs.length <= 1 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)!}`);
const flatcars = (n: number): string => (n === 1 ? "1 carriage" : `${n} carriages`);

/** Why the train does not take this end of the turn now, or null (the module's `problem`). */
export function whistleProblem(ctx: TrainCtx, payload: string, name: Namer): string | null {
  const w = written(payload);
  if (w === null) return `"${payload}" is not an end of the turn: write each card laid as card@carriage, carriages from 1, joined by commas, and :hb last to highball (12@1,17@3:hb)`;
  const shape = shapeFault(w.lays, name);
  if (shape !== null) return shape;
  const hand = new Set(ctx.port.hand().map((h) => h.uid));
  const swing = ctx.port.fittings().has(SWING_COUPLING);
  const lays = byFlatcar(w.lays);
  let laying = 0;
  for (const [nth, l] of lays.entries()) {
    if (!hand.has(l.card)) return `${name(l.card)} is not in your hand`;
    if (l.flatcar > ctx.s.flatcars) return `the train has ${flatcars(ctx.s.flatcars)}, so there is no carriage ${l.flatcar} for ${name(l.card)}`;
    const on = ctx.s.cars[at(l.flatcar)];
    if (on !== undefined && !swing) return `${name(on)} is coupled on carriage ${l.flatcar}: lay ${name(l.card)} on an empty carriage`;
    laying += layCost(ctx, l.card, nth);
  }
  const hb = w.highball ? highballCost(ctx) : 0;
  const energy = ctx.port.energy();
  if (laying + hb <= energy) return null;
  const parts = [
    ...(lays.length === 0 ? [] : [`laying ${andList(lays.map((l) => name(l.card)))} costs ${laying} energy`]),
    ...(!w.highball ? [] : [lays.length === 0 ? `a highball costs ${hb} energy` : `the highball ${hb} more`]),
  ];
  return `${parts.join(" and ")}: you have ${energy}`;
}

const takes = (ctx: TrainCtx, payload: string): boolean => whistleProblem(ctx, payload, NO_NAME) === null;

/** Whether a highball alone does anything: a car to run, or Drag to clear. */
function highballRuns(ctx: TrainCtx): boolean {
  return ctx.s.drag > 0 || Object.values(ctx.s.cars).some((uid) => typeof uid === "number");
}

/** The ends of the turn that lay nothing: the plain end, and the highball end where it is paid for and runs something. */
export function whistleEnds(ctx: TrainCtx): string[] {
  return highballRuns(ctx) && highballCost(ctx) <= ctx.port.energy() ? ["", HIGHBALL] : [""];
}

/**
 * The ends of the turn the action list names: those that lay nothing, then each card in the hand alone on each open
 * flatcar (the first copy of a kind at a tier), where the train takes it. A lay is the defining mechanic, so the list
 * offers it as it offers a play (T4 r1 verifier, finding 1: the text game listed no lay, and none was ever found); two
 * lays or a lay and a highball are typed in the same words ("End turn: lay A on flatcar 1 and B on flatcar 2").
 */
export function whistleMenu(ctx: TrainCtx): string[] {
  return [...whistleEnds(ctx), ...singleLays(ctx, false).plain];
}

/** A card's kind and tier: copies of one are one card to the search. */
function kindOf(ctx: TrainCtx, uid: number): string {
  const c = ctx.port.card(uid);
  return `${c.key}:${c.tier}`;
}

/** Each hand card alone on each open flatcar the train takes, without and with the highball (`all`: every copy, not the first of each kind). */
function singleLays(ctx: TrainCtx, all: boolean): { readonly plain: string[]; readonly highballs: string[] } {
  const plain: string[] = [];
  const highballs: string[] = [];
  const kinds = new Set<string>();
  const open = openFlatcars(ctx);
  for (const h of ctx.port.hand()) {
    const k = kindOf(ctx, h.uid);
    if (!all && kinds.has(k)) continue;
    kinds.add(k);
    for (const flatcar of open)
      for (const highball of [false, true]) {
        const p = payloadOf({ lays: [{ card: h.uid, flatcar }], highball });
        if (takes(ctx, p)) (highball ? highballs : plain).push(p);
      }
  }
  return { plain, highballs };
}

/** The search's seeds: the ends that lay nothing, then each hand card alone on each open flatcar, without and then with the highball (`all`: every copy, not the first of each kind). */
export function whistleSeeds(ctx: TrainCtx, all: boolean): string[] {
  const { plain, highballs } = singleLays(ctx, all);
  return [...whistleEnds(ctx), ...plain, ...highballs];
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
      const p = payloadOf({ lays: inHandOrder(ctx, hand, [...w.lays, { card: h.uid, flatcar }]), highball: w.highball });
      if (seen.has(p)) continue;
      seen.add(p);
      if (takes(ctx, p)) out.push(p);
    }
  }
  return out;
}

// ---- words ---------------------------------------------------------------------------------------------------------

/**
 * What an end of the turn costs on a fight, as its name says it: the energy of its lays and its highball, and the
 * Cinders its highball throws (one for each car that runs in it, less the Spark Arrestor's), null with no highball.
 */
export type WhistlePrice = { readonly energy: number; readonly cinders: number | null };

/** The cars a highball after these lays runs: every coupled car and each laid one that fires, none a foe stands on. */
function highballCars(ctx: TrainCtx, lays: readonly Lay[]): number {
  const laid = new Map(lays.map((l) => [l.flatcar, l.card]));
  let n = 0;
  for (let f = 1; f <= Math.max(ctx.s.flatcars, ...Object.keys(ctx.s.cars).map(Number)); f++) {
    const uid = laid.get(f) ?? ctx.s.cars[at(f)];
    if (uid === undefined || ctx.port.card(uid).cinder) continue;
    const boarder = ctx.s.boarders[at(f)];
    if (boarder !== undefined && ctx.port.foes().some((x) => x.uid === boarder)) continue;
    n++;
  }
  return n;
}

/** What `w` costs on this fight (`WhistlePrice`). `arrestor`: the Cinders the Spark Arrestor takes off a highball, 0 without it. */
export function whistlePrice(ctx: TrainCtx, w: Whistle, arrestor: number): WhistlePrice {
  const laying = w.lays.reduce((n, l, nth) => n + layCost(ctx, l.card, nth), 0);
  if (!w.highball) return { energy: laying, cinders: null };
  return { energy: laying + highballCost(ctx), cinders: Math.max(0, highballCars(ctx, w.lays) - arrestor) };
}

/** A price as the name ends: " (2 energy, 3 Cinders)"; "" for an end that costs nothing and throws nothing. */
function priceWords(p: WhistlePrice | null): string {
  if (p === null || (p.energy === 0 && p.cinders === null)) return "";
  const parts = [`${p.energy} energy`, ...(p.cinders === null ? [] : [p.cinders === 1 ? "1 Cinder" : `${p.cinders} Cinders`])];
  return ` (${parts.join(", ")})`;
}

/**
 * A payload's name in the text game and the client, each card as `card` names it. On a fight (`price`) it ends with
 * what it costs: the lays' and the highball's energy and the highball's Cinders (promise 16; T5 r1 finding 6: every seat
 * learned the highball's price by paying it).
 */
export function whistleName(payload: string, card: Namer, price: (w: Whistle) => WhistlePrice | null = () => null): string {
  const w = parsePayload(payload);
  if (w === null) return `End turn: ${payload}`;
  const paid = priceWords(price(w));
  if (w.lays.length === 0) return (w.highball ? `End turn and ${HIGHBALL_WORDS}` : "End turn") + paid;
  const laid = andList(w.lays.map((l) => `${card(l.card)} on carriage ${l.flatcar}`));
  return `End turn: lay ${laid}${!w.highball ? "" : w.lays.length === 1 ? ` and ${HIGHBALL_WORDS}` : `, and ${HIGHBALL_WORDS}`}${paid}`;
}

/**
 * The highball in an end of the turn's name: the control's own word (HIGHBALL), and what it does. Regression (ask
 * T7-cold-words): "End turn: lay Headbutt on flatcar 1 and highball" did not read cold (readers: "... and run the train
 * again"). "Lay" stays: it is the word on the flatcars' control (LAY HERE) and in the rules.
 */
const HIGHBALL_WORDS = "highball to run the whole train again";

/** The highball's words as `read` takes them back: the name's, or the bare word typed alone. */
const HIGHBALL_TYPED = String.raw`highball(?:\s+to\s+run\s+the\s+(?:whole\s+)?train\s+again)?`;

/** A name's price in brackets at its end, which `read` takes off: " (3 energy, 2 Cinders)". */
const PRICE = /\s*\([^()]*\)$/;

/** One "<card> on flatcar <n>" of `name`'s list, after the separator before it. */
const ITEM = /\s*(?:,\s*)?(?:and\s+)?(.+?)\s+on\s+(?:carriage|flatcar)\s+([0-9]{1,3})(?=$|\s*,|\s+and\s)/iy;

/** The payload a turn typed in `name`'s words names (the module's `read`), `{ refused }` for what the train never takes, or null for other text. */
export function whistleRead(typed: string, card: (named: string) => number | null): string | { readonly refused: string } | null {
  const t = typed.replace(/\s+/g, " ").trim().replace(PRICE, "");
  if (/^end turn$/i.test(t)) return "";
  if (new RegExp(`^end turn,? and ${HIGHBALL_TYPED}$`, "i").test(t)) return HIGHBALL;
  const m = /^end turn:\s*lay\s+(.+)$/i.exec(t);
  if (m === null) return null;
  const hb = new RegExp(`^(.+?),?\\s+and\\s+${HIGHBALL_TYPED}$`, "i").exec(m[1]!);
  const body = hb === null ? m[1]! : hb[1]!;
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
  return shape !== null ? { refused: shape } : payloadOf({ lays, highball: hb !== null });
}

// ---- the forecast --------------------------------------------------------------------------------------------------

const FLATCAR_KEY = /^[1-9][0-9]*$/;

/**
 * Runs `go` on a context whose state reports each fire as it happens, and returns the fires in order. A fire raises
 * `run.fired[flatcar]` by one in the run tally the state holds then (types.ts `RunTally`), so the fires are read off
 * the train's own writes, through `ctx.s`, with no member of the port: each one's flatcar from 0, the card on that
 * flatcar as it fires, its tier, and which fire of that card this is from the start of `go`. The state is written
 * through to `ctx.s` itself; no proxy is left in it.
 */
export function firesOf(ctx: TrainCtx, go: (ctx: TrainCtx) => void): PayloadFire[] {
  const raw = ctx.s;
  const fires: PayloadFire[] = [];
  const times = new Map<number, number>();
  const fired = (flatcar: string, n: number) => {
    const card = raw.cars[flatcar];
    if (!FLATCAR_KEY.test(flatcar) || card === undefined) return;
    const tier = ctx.port.card(card).tier;
    for (let i = 0; i < n; i++) {
      const k = (times.get(card) ?? 0) + 1;
      times.set(card, k);
      fires.push({ at: Number(flatcar) - 1, card: card as CardUid, tier, times: k });
    }
  };
  const proxies = new WeakMap<object, object>();
  const targets = new WeakMap<object, object>();
  const plain = (v: unknown): unknown => (typeof v === "object" && v !== null ? (targets.get(v) ?? v) : v);
  const watch = <T extends object>(target: T, handler: ProxyHandler<T>): T => {
    const had = proxies.get(target);
    if (had !== undefined) return had as T;
    const p = new Proxy(target, handler);
    proxies.set(target, p);
    targets.set(p, target);
    return p;
  };
  const watchFired = (rec: Record<string, number>): Record<string, number> =>
    watch(rec, {
      set: (t, k, v) => {
        const before = typeof k === "string" ? (t[k] ?? 0) : 0;
        Reflect.set(t, k, v);
        if (typeof k === "string" && typeof v === "number" && v > before) fired(k, v - before);
        return true;
      },
    });
  const watchRun = (run: RunTally): RunTally =>
    watch(run, {
      get: (t, k) => (k === "fired" && typeof t.fired === "object" && t.fired !== null ? watchFired(t.fired) : Reflect.get(t, k)),
      set: (t, k, v) => Reflect.set(t, k, plain(v)),
    });
  const s = new Proxy(raw, {
    get: (t, k) => (k === "run" && typeof t.run === "object" && t.run !== null ? watchRun(t.run) : Reflect.get(t, k)),
    set: (t, k, v) => {
      const value = plain(v);
      if (k === "run" && typeof value === "object" && value !== null) (value as RunTally).fired = plain((value as RunTally).fired) as RunTally["fired"];
      return Reflect.set(t, k, value);
    },
  });
  go({ ...ctx, s });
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
      const arrestor = c.port.fittings().has(SPARK_ARRESTOR) ? ashTuning(fight.game).arrestor : 0;
      return whistleName(payload, named, (w) => whistlePrice(c, w, arrestor));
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
