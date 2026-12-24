// Fights played at random, for the tests that hold the page's numbers to the engine's: any deck of the pack's cards,
// some of them practised, any keepsakes, at any fight of the three acts; and in each turn any play, Act or ink the engine
// takes, sets of things and cards cast young among them, then any orders. The sim's players keep to the ways a good
// player weighs, so what they never do would be promised and never seen to come. Every card and foe is read from the pack.

import type { GameState } from "../../../../packages/core/src/index.ts";
import { cloneState } from "../../../../packages/core/src/index.ts";
import { rand } from "../../../../packages/sim/src/bot.ts";
import type { ActionKey } from "../../../../packages/shell/src/game.ts";
import { game } from "../../content/index.ts";
import type { HandView } from "../../mechanics/fall/observe.ts";
import { actText, howText } from "../../mechanics/how.ts";
import type { Colour, FallCard, Thing } from "../../mechanics/types.ts";
import { COLOURS, FALL } from "../../mechanics/types.ts";
import { fightOf } from "../../test/helpers/fight.ts";
import { fallOf } from "../../mechanics/state.ts";
import { engine } from "../engine.tsx";
import { spendKey } from "../facts.tsx";
import type { FallView, PgObs, PgState } from "../shape.tsx";
import { KEY, mechOf } from "../shape.tsx";
import { quiet } from "../turn.tsx";

export type Rand = (n: number) => number;
/** A whole number below `n`, from a seed. */
export const dice = (seed: number): Rand => {
  const r = rand(seed);
  return (n) => r.below(n);
};
const pick = <T>(r: Rand, xs: readonly T[]): T => xs[r(xs.length)]!;
const some = <T>(r: Rand, xs: readonly T[], n: number): T[] => {
  const left = [...xs];
  const out: T[] = [];
  while (out.length < n && left.length > 0) out.push(...left.splice(r(left.length), 1));
  return out;
};

const CARDS = Object.values(game.content.cards).filter((c) => (c.rarity as string) !== "special").map((c) => c.id as string);
const SOURCES = CARDS.filter((c) => c.startsWith("source_"));
/** The followers with an Act. */
const ACTS = Object.values(game.content.cards).filter((c) => (c as unknown as { readonly mech?: { readonly [FALL]?: FallCard } }).mech?.[FALL]?.faces.some((f) => f.rule.some((l) => l.startsWith("act"))) === true).map((c) => c.id as string);
const CASES = Object.keys(game.content.cases);
const actOf = (key: string): 1 | 2 | 3 => (Number(/\d/.exec(key)![0]) as 1 | 2 | 3);
export const KEEPSAKES = Object.keys(game.content.relics);

/** The opening of a random fight, by its seed, Maren with health to spare so that it goes on a while. Every keepsake is met within as many seeds as there are of them. */
export function looseFight(seed: number): PgState {
  const r = dice(seed);
  const key = CASES[seed % CASES.length]!;
  // Few cards, so that each is met again and what stands meets what is played; of what Acts, two in every other fight.
  const deck = [...some(r, CARDS, 9 + r(5)), ...(seed % 2 === 0 ? [pick(r, ACTS), pick(r, ACTS)] : []), ...Array.from({ length: 7 }, () => pick(r, SOURCES))];
  const inner: GameState = fightOf(game, key, deck, { seed, act: actOf(key), hp: 400, keepsakes: [...new Set([KEEPSAKES[seed % KEEPSAKES.length]!, ...some(r, KEEPSAKES, 1 + r(2))])], practised: deck.flatMap((_, i) => (r(3) === 0 ? [i] : [])) });
  return engine.pack!.enter!(inner);
}

const NO_THINGS: readonly Thing[] = [];
/** One way to play a card of her hand that the engine may take: at random among what it may name, in a set of any size. */
function playKey(r: Rand, h: HandView): ActionKey {
  const way = h.aboard.length > 0 && r(2) === 0 ? ({ way: "guest", host: pick(r, h.aboard) } as const) : h.young !== null && r(2) === 0 ? ({ way: "young" } as const) : ({ way: "whole" } as const);
  const named: readonly Thing[] = way.way === "young" ? NO_THINGS : [...h.aims.followers.map((id): Thing => ({ t: "f", id })), ...h.aims.cards.map((id): Thing => ({ t: "c", id })), ...h.aims.sources.map((id): Thing => ({ t: "s", id }))];
  const most = h.asks === null || way.way === "young" ? 0 : h.asks.most === "any" ? named.length : h.asks.most;
  const least = h.asks?.least ?? 0;
  const foe = way.way !== "young" && h.aims.foes.length > 0 && r(8) > 0 ? pick(r, h.aims.foes) : null;
  const things = foe !== null || most === 0 ? NO_THINGS : some(r, named, Math.min(most, least + r(most - least + 1)));
  const how = howText({ way, things });
  return `play:${h.card}${foe === null ? "" : `:e${foe}`}${how === "" ? "" : `>${how}`}` as ActionKey;
}

const mech = (text: string): ActionKey => `mech:${FALL}:${text}` as ActionKey;

function inkKey(r: Rand, v: FallView): ActionKey | null {
  // One that fills every arm is given last, and so not among others here.
  const hand = v.hand.filter((h) => h.fills === 0);
  if (v.ink.done || hand.length < v.ink.takes) return null;
  return mech(actText({ act: "ink", cards: some(r, hand, v.ink.takes).map((h) => ({ card: h.card, ...(h.clouds.length > 0 ? {} : { colour: pick<Colour>(r, COLOURS) }) })) }));
}

/** Keys she might send now, some of each kind: her cards in any way, an ink, the Acts of her fish, her stones, a look's answers. The engine may refuse one. */
export function looseKeys(r: Rand, o: PgObs): ActionKey[] {
  const v = mechOf(o)?.fall;
  if (v === undefined || o.screen.view !== "encounter") return [];
  if (o.screen.pending !== null) return o.legal.map((l) => l.key as string as ActionKey);
  if (v.stones.wait) return [mech(actText({ act: "stones", colours: Array.from({ length: v.stones.n }, () => pick(r, COLOURS)) }))];
  const acts = v.followers.flatMap((f) => {
    if (f.act === null || !f.act.can) return [];
    const { aims } = f.act;
    const things: readonly Thing[] = [...aims.followers.map((id): Thing => ({ t: "f", id })), ...aims.cards.map((id): Thing => ({ t: "c", id })), ...aims.sources.map((id): Thing => ({ t: "s", id }))];
    return [mech(actText({ act: "act", follower: f.id, target: aims.foes.length > 0 ? pick(r, aims.foes) : null, things: things.length > 0 ? [pick(r, things)] : NO_THINGS }))];
  });
  const rises = v.followers.flatMap((f) => (f.rise?.can === true ? [mech(actText({ act: "rise", follower: f.id }))] : []));
  const ink = inkKey(r, v);
  return [...v.hand.map((h) => playKey(r, h)), ...acts, ...rises, ...(ink === null ? [] : [ink])];
}

/** A whole set of orders at random: each follower one of the ways the page offers it, a wait among them. */
export function looseOrders(r: Rand, s: PgState): PgState {
  let q = s;
  for (const id of Object.keys(engine.observe(s).turn?.choices ?? {})) {
    const ways = (engine.observe(q).turn?.choices[Number(id)] ?? []).flatMap((w) => (w.key === null ? [] : [w.key]));
    if (ways.length === 0) continue;
    const next = engine.step(q, pick(r, ways));
    if (next.ok) q = next.state;
  }
  return q;
}

/** In every third fight she has mana for whatever she holds, so that floors fill up. */
function rich(seed: number, s: PgState): PgState {
  if (seed % 3 !== 0 || s.inner.screen.screen !== "encounter") return s;
  const inner = cloneState(s.inner);
  fallOf(quiet(inner))!.mana.any += 12;
  return { ...s, inner };
}

/** The states of a random fight, each with a turn to plan or a look to answer: up to `turns` turns of it. */
export function* loose(seed: number, turns: number): Generator<PgState> {
  const r = dice(seed * 7919 + 1);
  let s = rich(seed, looseFight(seed));
  for (let turn = 0; turn < turns; ) {
    if (s.inner.screen.screen !== "encounter" || s.inner.screen.enc.outcome !== null) return;
    yield s;
    const o = engine.observe(s);
    const keys = looseKeys(r, o);
    // A few plays a turn, then orders for everyone and the turn's end.
    const must = o.turn === null || o.turn.end.why !== null;
    let next = keys.length > 0 && (must || r(5) > 0) ? engine.step(s, pick(r, keys)) : null;
    if (next === null || !next.ok) {
      if (must) next = engine.step(s, pick(r, keys));
      else {
        s = looseOrders(r, s);
        yield s;
        const q = ending(s, () => undefined);
        next = engine.step(q, engine.observe(q).turn!.end.key);
        turn++;
      }
    }
    if (!next.ok) return;
    s = next.state.inner.screen.screen === "encounter" && s.inner.screen.screen === "encounter" && next.state.inner.screen.enc.turn !== s.inner.screen.enc.turn ? rich(seed, next.state) : next.state;
  }
}

/** The turn with its end open to a press: the spend step opened where the hand is over its limit, and as many cards named as must go. */
function ending(s: PgState, sent: (k: ActionKey) => void): PgState {
  let q = s;
  for (let k: ActionKey | null = KEY.spendOpen; k !== null && !k.startsWith("endTurn:"); k = spendKey(engine.observe(q))) {
    const next = engine.step(q, k);
    if (!next.ok) break;
    q = next.state;
    sent(k);
  }
  return q;
}

/**
 * Anything the page lists, for a mouse makes a listed action (sets it leaves out are made by loose()): two or three plays
 * and inks a turn, an Act wherever one can, then an order for each of hers, then the turn's end.
 */
export function anyhow(seed: number): (s: PgState) => readonly ActionKey[] {
  const r = dice(seed);
  let plays = 3;
  return (s) => {
    const o = engine.observe(s);
    const listed = new Set(engine.legal(o).map((l) => l.key));
    const must = o.turn === null || o.turn.end.why !== null;
    const loosely = looseKeys(r, o).filter((k) => listed.has(k) && engine.step(s, k).ok);
    const sent = loosely.length > 0 || !must ? loosely : [...listed];
    if (sent.length > 0 && (plays > 0 || must)) {
      plays--;
      const acts = sent.filter((k) => k.startsWith("mech:fall:act"));
      return [(acts.length > 0 ? acts : sent)[r(acts.length > 0 ? acts.length : sent.length)]!];
    }
    if (o.turn === null) return [];
    plays = 2 + r(2);
    const keys: ActionKey[] = [];
    let q = s;
    const send = (k: ActionKey): void => {
      const next = engine.step(q, k);
      if (next.ok) q = (keys.push(k), next.state);
    };
    for (const id of Object.keys(o.turn.choices)) {
      const ways = (engine.observe(q).turn?.choices[Number(id)] ?? []).flatMap((w) => (w.key === null ? [] : [w.key]));
      if (ways.length > 0) send(ways[r(ways.length)]!);
    }
    q = ending(q, (k) => keys.push(k));
    return [...keys, engine.observe(q).turn!.end.key];
  };
}
