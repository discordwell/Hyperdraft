// The fight as the run and the page have it: `door(book)`. Every function is pure. What she sees (`see`) is a state like
// any other, so the page may try an act on it with the door's own `legal`, `step` and `forecast`.

import type { FightAct, FightDoor, FightResult } from "../rules/fight-door.ts";
import { fill } from "../rules/fill.ts";
import { swarmersAt } from "../rules/siege.ts";
import type { KeptWreck } from "../rules/types.ts";
import type { FightBook, Known } from "./engine.ts";
import { can, Fight, forecast, guess, heldBy, keys, kindIn, know, racksIn, seats, start, step } from "./engine.ts";
import { value } from "./players.ts";
import { habitOf } from "./habit.ts";
import { hullHere, type State, type Thing } from "./types.ts";
import { named, without } from "./without.ts";
import { actText, tell, type Told } from "./words.ts";

/** A bay where something may stand: what the words of her hands give for it there, by the hand, and the caught ships that would come loose. */
export type Seating = { readonly rib: number; readonly gives: readonly { readonly arm: string; readonly says: string; /** It gives nothing there, and says why: that is over when the turn is. */ readonly ends: boolean }[]; readonly loose: readonly string[]; /** The ship is dragged there, past the bays between, and has been squeezed also where it then comes loose. */ readonly drags: boolean };
/** What stands on the board, asked of the rules. */
export type Asked = {
  /** The grip of a hand on what it holds, or on this one of several, with everything that adds to it. */
  power(hand: string, on?: string): number;
  gripOn(id: string): number;
  /** The grip that catches this foe now. */
  pull(foe: string): number;
  caught(foe: string): boolean;
  /** The ship with the least hull; null: none has one. */
  weakest(): string | null;
  /** The id of what stands in front of a rib. */
  front(rib: number): string | null;
  /** The things that would pay if it ended now. */
  keeps(): readonly string[];
  /** Every bay that something held may be set before, the one it stands at among them; none: it can't be moved. */
  seats(id: string): readonly Seating[];
  /** The bays that the words of a hand speak of. */
  bays(hand: string): readonly number[];
  /** The battle over the city: her Swarmers (less than 0: theirs), where they are sent and how many go to each thing, and which ships put out how many lights if the turn ends now. Null: this is no such fight. */
  battle(): { readonly n: number; readonly aim: string; readonly at: ReadonlyMap<string, number>; readonly shades: readonly { readonly id: string; readonly n: number }[] } | null;
  tell(id: string): Told;
};
export type Door = FightDoor<State> & { readonly known: Known; ask(f: State): Asked };

const isHeld = (s: State, id: string): boolean => s.arms.some((a) => heldBy(a).includes(id));
/** How often a thing pays: 0, when she does not have it. */
function pays(s: State, x: Thing): number {
  const said = x.memo["pays"];
  if (x.card !== null || x.land !== null) return 0;
  if (typeof said === "number") return said;
  return x.home !== null || isHeld(s, x.id) ? 1 : 0;
}
/** Containers of hers that were made one with a wreck: they pay, whatever that does. */
const tied = (s: State, x: Thing): number => (x.home !== null || isHeld(s, x.id) ? Number(x.memo["crates"] ?? 0) : 0);
const many = <T>(x: T, times: number): T[] => Array.from({ length: times }, () => x);

export function resultOf(k: Known, s: State): FightResult {
  const wrecks: { foe: string; parts: readonly string[]; at?: number }[] = [], kept: KeptWreck[] = [], racks = racksIn(s), where = (id: string): { at?: number } => (racks.has(id) ? { at: racks.get(id) as number } : {});
  let containers = 0;
  for (const x of s.things) {
    const times = pays(s, x);
    const by = x.memo["whose"];
    if (x.kind === "wreck" && x.of !== null && typeof by === "string" && (x.home !== null || isHeld(s, x.id))) kept.push({ foe: x.of, by, ...where(x.id) });
    containers += tied(s, x);
    if (times <= 0) continue;
    if (x.kind === "crate") containers += times * Math.max(1, x.bag.filter((b) => b === "crate").length);
    if (x.kind !== "wreck" || x.of === null) continue;
    for (const foe of x.memo["each"] === 1 && x.bag.length > 0 ? x.bag.filter((b) => b !== "crate") : [x.of]) wrecks.push(...many({ foe, parts: k.foes.get(foe)?.parts ?? [], ...where(x.id) }, times));
  }
  return { blood: s.blood, containers, wrecks, kept, /* the one that only takes a wreck is none that it took */ turns: s.remains === true ? s.turn - 1 : s.turn, earned: s.earned, carry: s.carry, counts: Object.fromEntries(s.people.map((p) => [p.id, { ...p.counts }])), wounds: s.wounds.map((w) => w.n), cost: s.cost ?? {}, habit: habitOf(s.did, s.habit) };
}

export function door(book: FightBook): Door {
  const k = know(book);
  const act = (s: State, key: string): FightAct => {
    const kind = key.split(":")[0] as string;
    return { key, kind, moves: kind === "put" || kind === "sit" || kind === "swarm", text: actText(k, s, key) };
  };
  return {
    known: k,
    start: (o) => start(k, {
      seed: o.seed, group: o.group, act: o.act, rank: o.rank, foes: o.foes, ...(o.arrives === undefined ? {} : { arrives: o.arrives }), ...(o.back === undefined ? {} : { back: o.back }), deck: o.deck.map((c) => ({ uid: c.uid, id: c.id, way: c.both ? "both" : c.way, ...(c.plus === undefined ? {} : { plus: c.plus, fed: c.fed ?? 0 }) })), people: o.people, places: o.arms, blood: o.blood, max: o.bloodMax,
      containers: o.containers, lights: o.lights, ...(o.battle === undefined ? {} : { battle: o.battle }), hits: o.rules.foeHits, hulls: o.rules.foeHull, hard: o.difficulty === "hard", ...(o.even === undefined ? {} : { even: o.even }), ...(o.follows === undefined ? {} : { follows: o.follows }), ...(o.cubicles === undefined ? {} : { cubicles: o.cubicles }), ...(o.beaten === undefined ? {} : { beaten: o.beaten }), ...(o.habit === undefined ? {} : { habit: o.habit }), begins: o.begins, carry: o.carry,
    }),
    // All of them, each container of hers too: the page can do nothing else, and one that can't be pulled out says nothing (reported on 2026-12-23: only three of nine came).
    legal: (s) => keys(k, s, true).map((key) => act(s, key)),
    read: (s, key) => (can(k, s, key) ? act(s, key) : null),
    step(s, a) {
      const r = step(k, s, a.key);
      return { state: r.state, events: r.events, reveals: r.showed || a.kind === "end" };
    },
    noted: (s, a, since) => ({ from: since?.from ?? s, acts: [...(since?.acts ?? []), named(k, s, a.key)] }),
    without: (since, hand) => without(k, since, hand),
    forecast: (s) => forecast(k, s).state,
    won: (s) => s.over === null && (s.comes ?? []).length === 0 && s.foes.every((f) => k.foes.get(f.kind)?.meek === true) && forecast(k, s).state.over === "won",
    over: (s) => s.over,
    health: (s) => { const coming = (s.comes ?? []).reduce((n, x) => n + hullHere(kindIn(k, s, x.kind, x.blood)!, s, x), 0); return { you: s.blood, youMax: s.max, foes: s.foes.reduce((n, f) => n + f.hull, coming), foesMax: s.foes.reduce((n, f) => n + f.max, coming) }; },
    value: (s) => value(k, s),
    guess: (s, seed) => guess(k, s, seed),
    see: (s) => ({ ...s, dice: 0, deck: s.deck.slice().sort((a, b) => (a.id < b.id ? -1 : 1)) }),
    result: (s) => resultOf(k, s),
    ask(s) {
      const f = new Fight(k, s);
      return {
        power: (id, on) => { const a = f.hand(id); return a ? f.power(a, on) : 0; },
        gripOn: (id) => f.gripOn(id),
        pull: (id) => { const x = f.foe(id); return x ? f.pullOf(x) : 0; },
        caught: (id) => { const x = f.foe(id); return x !== undefined && f.caught(x); },
        weakest: () => f.weakest()?.id ?? null,
        front: (rib) => f.front(rib)?.id ?? null,
        keeps: () => s.things.filter((x) => tied(s, x) > 0 || ((x.kind === "crate" || (/* no dock lies between this ship and the next one */ x.kind === "wreck" && s.follows === undefined)) && pays(s, x) > 0)).map((x) => x.id),
        seats: (id) => seats(k, s, id).map(({ rib, gains, loose, drags }) => ({ rib, gives: gains.map((g) => ({ arm: g.arm, says: fill(g.text, g.n), ends: g.ends })), loose, drags })),
        bays: (id) => { const a = f.hand(id); return a ? f.baysOf(a) : []; },
        battle: () => (s.battle === undefined ? null : { n: swarmersAt(s.lights), aim: f.aimsAt(), at: f.swarm(), shades: f.shaded() }),
        tell: (id) => tell(k, s, id),
      };
    },
  };
}
