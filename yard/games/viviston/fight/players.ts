// Players for any fight, and `value`, what a position is worth. They know no part, no person and no foe: they press keys
// on a fight with its hidden part dealt again, and look at the end of the turn that comes of it.
//
// QUICK takes the move that betters the end of this turn most, then the next, until none does. TWO and STRONG have several
// whole turns to choose from (QUICK's, others that begin differently, random ones) and play the best of them on, as QUICK
// would, on a new deal of what is hidden. PLAIN is a beginner with a dozen random ideas.

import type { Known } from "./engine.ts";
import { WHOLE, growsAt, swarmersAt } from "../rules/siege.ts";
import { can, copy, Fight, guess, heldBy, holds, kindIn, RULES, step } from "./engine.ts";
import type { Arm, Foe, Hooks, State } from "./types.ts";

// ---------------------------------------------------------------------------
// What a position is worth.

/** In points of blood. A wreck feeds her or is a part; a container buys a third of a part; a light is a day. */
export const WORTH = {
  won: 60, wreck: 9, crate: 4, light: 3, turn: 1.6,
  /** A wound still open: it bleeds that much again before a hand has closed it. */
  wound: 2.2,
  /** The same for grip that is on one: so much less of it will bleed. */
  tend: 1.03,
  /** Each point of one that is kept from bleeding: the hand that keeps it may go. */
  kept: 0.4,
  /** A foe: that it is there, each point of its hull, and each point of its largest shot while nothing keeps it from firing. */
  foe: 4.3, hull: 0.79, shot: 0.27,
  /** Grip that is on a foe goes on squeezing, one less each turn: this share of all the hull that comes to. */
  grip: 0.41,
  /** What is in the air over her, for each point of it. */
  shell: 0.33,
  /** What is in her hands but may not be when it ends, as a share. */
  held: 0.57, adrift: 0.44,
  /** A hand that a foe has fast. */
  stuck: 7.8,
  /** A place that is free when the next turn begins: a new hand, with its act and all its grip. */
  free: 3.9,
  /** A hand that comes in the middle of a turn, for what it may still do in it. */
  came: 2,
  /** The same for an empty hand that has stayed, by its grip: one that is drawn has 3 as a rule, and one with as much is as good. */
  stayed: 1,
  /** Each grip a hand of hers has gained for the fight, wherever it lies. */
  gained: 0.83,
  /** What a foe is known to fire next turn, for each point. */
  soon: 0.35,
  /** What it fires this turn at a rib that nobody knows, for each point: no forecast shows it. */
  blind: 2.27,
  /** Each length, up to `lengths`, of what has to be hauled in or shifted before a foe can be reached. */
  haul: 5.6, lengths: 10,
  /** So much more do hull and lengths weigh for each turn since the city began to go dark, as a share. */
  hurry: 0.05,
  /** A thing or a caught foe that stands before a rib. */
  cover: 1.09,
  /** What the next turn can begin with, as a share of what it would bring now. */
  next: 0.8,
  /** The last battle: what a turn of it is worth, in what still stands; so many times longer than by growth alone the lights take to come on; and what the fall of the city costs. */
  pace: 37, shaded: 1.7, falls: 300,
  /** Of a ship beside the flagship, which runs as that breaks: so much of what its hull would count elsewhere. */
  beside: 0.3,
  /** A turn let go by, with nothing done though a hand was free, and no foe the worse for it: the board after it looks as good as before, turn after turn. */
  idle: 6,
} as const;

/** What else somebody plays for, in points of blood: a count of what staying in a won fight is worth sets it (players/stay.ts). */
export const GOAL: { of: ((s: State) => number) | null } = { of: null };

/** Turns until so many lights are all of them, or so many black ones, by growth alone; no end where nothing grows. */
const TURNS = Array.from({ length: WHOLE + 1 }, (_, n) => { let at = n, turns = 0; while (at < WHOLE && growsAt(at) > 0) { turns += Math.min(1, (WHOLE - at) / growsAt(at)); at += growsAt(at); } return at < WHOLE ? Number.POSITIVE_INFINITY : turns; });
/** What still stands costs her, where the city's lights can end the battle first, or the black does. */
function besieged(lights: number, stands: number, w: { readonly [K in keyof typeof WORTH]: number }): number {
  const by = Math.max(0, stands) / w.pace, till = (TURNS[Math.abs(lights)] as number) * (lights > 0 ? w.shaded : 1), never = till === Number.POSITIVE_INFINITY;
  // As long as it is not over it is not won: with 38 lit she healed herself and drew hands for ten turns, for hardly anything stood against her (2026-12-26).
  const over = (turns: number): number => (w.falls * turns) / (turns + 2);
  if (lights > 0 && !never) { const share = till / Math.max(0.01, till + by); return stands * share + over(by * share); }
  return over(by) + stands * (1 + (2.2 * -swarmersAt(lights)) / w.pace) + (never || lights > 0 ? 0 : (by / Math.max(0.01, by + till)) ** 3 * w.falls);
}

/** How good this is for her, in points of blood, best asked of a turn that has ended (`forecast`). */
export function value(k: Known, s: State, w: { readonly [K in keyof typeof WORTH]: number } = WORTH): number {
  if (s.over === "lost") return -300 - s.foes.reduce((n, f) => n + f.hull, 0) + s.turn;
  const f = new Fight(k, s);
  const held = new Set(s.arms.flatMap(heldBy));
  const won = s.over === "won";
  let v = s.blood - w.light * s.dark - w.turn * s.turn;
  // What does not bleed, under a Clot or because of somebody aboard, may bleed one day.
  if (!won) s.wounds.forEach((x, r) => { if (x.n > 0) { const b = Math.min(x.n, f.bleedOf(r)); v -= b * w.wound + (x.n - b) * w.kept - Math.min(b, f.gripOn(`w${r}`)) * w.tend; } });
  for (const x of s.things) {
    if (typeof x.land === "number") v -= x.n * w.shell;
    const pays = x.memo["pays"];
    const often = typeof pays === "number" ? pays : 1;
    const one = x.kind === "wreck" ? w.wreck : x.kind === "crate" ? w.crate * Math.max(1, x.bag.length) : 0;
    const share = x.home !== null ? 1 : held.has(x.id) ? (won ? 1 : w.held) : won ? (typeof pays === "number" ? 1 : 0) : w.adrift;
    v += one * often * share + (won ? 0 : x.n * 0.1 * share);
  }
  for (const u of s.earned) if (typeof u["n"] === "number") v += u.v === "containers" ? w.crate * u["n"] : u.v === "pay" ? -w.crate * u["n"] : u.v === "days" ? 0 - w.light * Math.abs(u["n"]) : 0;
  if (GOAL.of !== null) v += GOAL.of(s);
  if (won) return v + w.won;
  for (const a of s.arms) if (a.stuck !== null) v -= w.stuck;
  // A hand that is out keeps its place, so nobody comes there: that is the loss, once for each turn it is out. The next is lost by not being free.
  for (const a of s.arms) if (a.stuck === null && a.out > 1) v -= w.free * (a.out - 1);
  v += w.free * Math.max(0, f.room() - f.taken());
  for (const a of s.arms) if (a.on === null && a.stuck === null && a.out <= 0) v += (w.stayed * w.free * (f.power(a) + 1)) / 4;
  for (const pile of [s.arms, s.deck, s.gone]) for (const c of pile) v += c.plus * w.gained;
  for (let r = 0; r < s.wounds.length; r++) if (f.front(r) !== undefined) v += w.cover;
  const late = 1 + w.hurry * Math.max(0, s.turn + 1 - RULES.dark);
  const [hull, haul] = [w.hull * late, w.haul * late];
  /** A foe that is still to come. */
  let stands = 0;
  const owed = (id: string, blood?: number): number => { const kind = kindIn(k, s, id, blood); return kind === undefined ? 0 : kind.bars ? Math.min(w.lengths, kind.hull) * haul * kind.bars : w.foe + kind.hull * hull; };
  /** With the flagship there nobody else has to be broken: what they do to her is counted as with any ship, and of their hull only a part. */
  const crown = s.battle !== undefined && s.foes.some((x) => f.kind(x).storms === "itself"), share = (kind: { readonly storms?: unknown }): number => (crown && kind.storms === undefined ? w.beside : 1);
  for (const x of s.comes ?? []) stands += owed(x.kind, x.blood);
  for (const x of s.foes) {
    const kind = f.kind(x);
    for (const id of kind.hooks.owes?.(f, x, kind.n) ?? []) stands += crown ? w.beside * owed(id) : owed(id);
    if (kind.bars && !f.caught(x)) stands += Math.min(w.lengths, x.hull) * haul * kind.bars;
    if (kind.meek) continue;
    let g = 0;
    let more = 0;
    for (const a of s.arms) if (f.grips(a, x.id)) {
      const p = f.power(a, x.id);
      g += p;
      more += (p * (p + 1)) / 2;
    }
    const pull = f.pullOf(x);
    // One that strikes though it is caught is no quieter for it.
    const fast = x.acts.some((act) => act.always === true && act.t === "shot") ? 0 : f.caught(x) ? 1 : pull > 0 ? Math.min(0.8, (0.8 * g) / pull) ** 2 : 0;
    stands += share(kind) * (w.foe + x.hull * hull + 3 * x.has.length - Math.min(more * w.grip, x.hull * 0.6) * hull);
    v -= x.most * w.shot * (1 - fast);
    if (fast < 1) for (const act of x.acts) if (act.in === 1 && act.n !== undefined) v -= act.n * w.soon;
    for (const act of x.acts) if (fast < 1 && act.rib === null && act.n !== undefined && (act.in ?? 0) <= 0 && f.drawnTo(x) === null) v -= act.n * w.blind;
  }
  return v - (s.battle === undefined ? stands : besieged(s.lights, stands, w));
}

// ---------------------------------------------------------------------------
// Playing.

export type Roll = () => number;
/** Dice of the player's own. */
export const roller = (seed: number): Roll => {
  let a = (seed ^ 0x9e3779b9) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
/** A whole turn but for its end. `shows`: its last act draws a card or throws a die, so what comes after must be thought out then. */
type Turn = { readonly keys: readonly string[]; readonly s: State; readonly v: number; readonly shows: boolean };

/** The worth of the turn if it ended now, with those acts done that a foe has put off until the next one. */
function dusk(k: Known, s: State): number {
  if (s.over !== null) return value(k, s);
  const f = new Fight(k, copy(s), true);
  f.peek = true;
  f.night();
  if (f.s.over === null) f.late();
  const all = (of: State): number => of.foes.reduce((n, x) => n + x.hull, 0);
  const slept = f.s.over === null && !s.arms.some((a) => a.acted) && s.arms.some((a) => a.on === null && !a.limp && a.stuck === null && a.out <= 0) && all(f.s) >= all(s);
  return Math.max(value(k, f.s) + WORTH.next * promised(k, f.s), flung(k, f.s)) - (slept ? WORTH.idle : 0);
}
const wordsOf = (f: Fight, a: Arm, ...hooks: readonly (keyof Hooks)[]): boolean => [f.def(a), ...a.learned.map((l) => f.def(l))].some((d) => hooks.some((h) => d.on[h] !== undefined));
/** The board after an act: won, if that broke the last ship. A fight is won only as the turn ends, and until then a board without a ship, and with great hands come free on it, looked better than any win: she put the win off for it, turn after turn (2026-12-25). */
function settled(k: Known, s: State): State {
  if (s.over !== null || s.foes.some((x) => kindIn(k, s, x.kind)?.meek !== true)) return s;
  const ended = step(k, s, "end", true).state;
  return ended.over === null ? s : ended;
}
/**
 * What the next turn can begin with, thanks to a hand's words: what is held is thrown by a hand whose words make more of a throw, and an act of
 * a hand's own. `value` sees grip and hull, and neither of these: a container that a Growth Gland or a Slow Fuse had held for turns was worth to it what any other is (asked for so, 2026-12-24). One after the other, each for
 * as much as it betters what is left by then. Nothing for a deck
 * without such words, whose fights are played as before.
 */
function promised(k: Known, s: State): number {
  if (s.over !== null) return 0;
  const f = new Fight(k, s), out = s.arms.filter((a) => !a.limp && a.on !== null);
  const throws = out.some((a) => wordsOf(f, a, "multiplies", "multipliesOther", "adds", "addsOther", "hurls", "fliesOn", "pierces", "threw", "otherThrew"));
  const tries: string[][] = [];
  for (const x of s.things) if ((throws || (x.kind === "crate" && x.n > RULES.crate)) && out.some((a) => holds(a, x.id))) tries.push(s.foes.map((g) => `throw:${x.id}:${g.id}`));
  for (const a of out) if (wordsOf(f, a, "uses")) tries.push(s.foes.map((g) => `use:${a.id}:${g.id}`));
  let [at, now, sum] = [s, tries.length > 0 ? value(k, s) : 0, 0];
  for (const keys of tries) {
    let top: { readonly s: State; readonly v: number } | null = null;
    for (const key of keys) if (at.over === null && can(k, at, key)) { const state = settled(k, step(k, at, key, true).state), v = value(k, state); if (v > (top?.v ?? now)) top = { s: state, v }; }
    if (top !== null) { sum += top.v - now; [at, now] = [top.s, top.v]; }
  }
  return sum;
}
/** What the board is worth if the next turn begins with throwing a wound, by a hand that is on it now: that wound is no loss. */
function flung(k: Known, s: State): number {
  let top = Number.NEGATIVE_INFINITY;
  if (s.over !== null || !s.arms.some((a) => a.on?.charCodeAt(0) === 119)) return top;
  const f = new Fight(k, s);
  s.wounds.forEach((x, r) => {
    const id = `w${r}`;
    if (x.n > 0 && s.arms.some((a) => holds(a, id) && throwsAtOnce(f, a))) for (const g of s.foes) if (f.can(`throw:${id}:${g.id}`)) top = Math.max(top, value(k, settled(k, step(k, s, `throw:${id}:${g.id}`, true).state)));
  });
  return top;
}
/** Whether somebody aboard has words for this moment, or this question. */
const crewHas = (k: Known, s: State, ...hooks: readonly (keyof Hooks)[]): boolean => s.people.some((p) => hooks.every((h) => k.people.get(p.id)?.on[h] !== undefined));
/** Whether some hand, or somebody aboard, has words for letting go: then a drop may be the best thing to do. */
const answersDrops = (k: Known, f: Fight): boolean => crewHas(k, f.s, "letGo") || f.s.arms.some((a) => [f.def(a), ...a.learned.map((l) => f.def(l))].some((d) => d.on.letGo !== undefined || d.on.otherLetGo !== undefined));
/** Whether a hand has words for throwing a foe, or a wound, that it has just taken hold of. */
const throwsAtOnce = (f: Fight, a: Arm): boolean => [f.def(a), ...a.learned.map((l) => f.def(l))].some((d) => d.on.again !== undefined && d.on.flies !== undefined);
/** Whether somebody aboard has words for what begins to drift: then what a hand lets go of may go to another, which can throw it this turn. */
const answersDrift = (k: Known, s: State): boolean => crewHas(k, s, "drifts");
/** Otherwise taking an act back is worth no look. */
const idle = (f: Fight, key: string, answers: boolean, handsOn: boolean): boolean => {
  const a = !answers && key.startsWith("drop:") ? f.hand(key.slice(5)) : undefined;
  return a?.acted === true && !(handsOn && f.thing(a.on) !== undefined);
};

/**
 * A hand whose words ask where a ship stands, in one move: it takes the ship, as many hands more take hold as catch it, and it is set down in
 * such a bay, or set down first where the hand can do that. Taking and setting down were two moves, each worth little by itself, and a ship stood where the words want it one turn in
 * four (asked for so, 2026-12-24). Where the words speak of no bay before the ship stands in one, it goes where they speak of the most, the worst
 * blow first, and a container is set down in each of those that hands are free for. A ship that is moved so may have stood before a blow: then
 * a container goes there in the same move.
 */
function seatings(k: Known, s: State): readonly (readonly string[])[] {
  const f = new Fight(k, s), asks = [...new Map(s.arms.filter((a) => a.stuck === null && a.out <= 0 && !a.limp && [f.def(a), ...a.learned.map((l) => f.def(l))].some((d) => d.seat !== undefined)).map((a) => [alike(a), a])).values()], out = new Map<string, readonly string[]>();
  if (asks.length === 0) return [];
  const press = (from: State, keys: readonly string[]): State | null => { let t = from; for (const key of keys) { if (!can(k, t, key)) return null; t = step(k, t, key, true).state; } return t; };
  const free = (t: State): Arm[] => t.arms.filter((b) => b.on === null && !b.acted && !b.limp && b.stuck === null && b.out <= 0), put = (move: readonly string[]): void => void (move.length > 0 && out.set(move.join(" "), move));
  /** What is told to come to this bay as the turn ends. */
  const comes = (t: State, r: number): number => { const g = new Fight(k, t); return t.foes.reduce((n, x) => n + (g.caught(x) ? 0 : x.acts.reduce((m, act) => m + (act.rib === r && (act.in ?? 0) <= 0 ? (act.n ?? 0) : 0), 0)), 0) + t.things.reduce((n, x) => n + (x.land === r ? x.n : 0), 0); };
  type At = { readonly keys: readonly string[]; readonly s: State };
  /** The weakest free hand takes a container out and sets it down there. */
  const box = ({ s: u, keys }: At, r: number): At | null => {
    const b = free(u).sort((p, q) => p.grip - q.grip)[0], one = u.things.filter((q) => q.kind === "crate" && q.home !== null).sort((p, q) => q.n - p.n)[0]; if (b === undefined || one === undefined || new Fight(k, u).front(r) !== undefined) return null;
    const lift = [`grab:${b.id}:${one.id}`], up = press(u, lift); if (up === null) return null;
    const there = up.things.find((q) => q.id === one.id)?.rib === r ? up : press(up, [`put:${one.id}:${r}`]); return there === null ? null : { s: there, keys: [...keys, ...lift, ...(there === up ? [] : [`put:${one.id}:${r}`])] };
  };
  const add = (at: At): void => {
    put(at.keys);
    const [open] = at.s.wounds.map((_, r) => ({ r, n: comes(at.s, r) })).filter(({ r, n }) => n > 0 && new Fight(k, at.s).front(r) === undefined).sort((p, q) => q.n - p.n), all = open === undefined ? null : box(at, open.r); if (all !== null) put(all.keys);
  };
  for (const a of asks) for (const x of s.foes) for (const take of [...(a.on !== null && s.arms.some((b) => holds(b, x.id)) ? [[]] : []), ...(a.on === null && !a.acted ? [[`grab:${a.id}:${x.id}`]] : [])]) {
    const held = press(s, take), mine = held?.arms.find((b) => b.id === a.id); if (held === null || mine === undefined) continue;
    const is = (at: At): boolean => { const g = at.s.foes.find((q) => q.id === x.id); return g !== undefined && new Fight(k, at.s).caught(g); };
    /** As many hands more as catch it where it is, the strongest first; null where all of them do not. */
    const caught = (from: At): At | null => {
      let at = from;
      for (const b of free(from.s).sort((p, q) => q.grip - p.grip)) { if (is(at)) break; const more = `grab:${b.id}:${x.id}`, u = press(at.s, [more]); if (u !== null) at = { s: u, keys: [...at.keys, more] }; }
      return is(at) ? at : null;
    };
    const down = (at: At, r: number): At | null => { if (at.s.foes.find((g) => g.id === x.id)?.rib === r) return at; const u = press(at.s, [`put:${x.id}:${r}`]); return u === null ? null : { s: u, keys: [...at.keys, `put:${x.id}:${r}`] }; };
    const first: At = { s: held, keys: take }, bays = new Fight(k, held).baysOf(mine);
    // Some hands set a ship down that is not caught yet, and there it may take fewer to catch it. With all others it is caught first.
    for (const r of bays) { const early = down(first, r), all = early === null ? caught(first) : caught(early), at = early !== null || all === null ? all : down(all, r); if (early !== null) add(early); if (at !== null) add(at); }
    // One that drags a ship along her: it is set down at one end, or stands somewhere, and goes from there.
    const long = (at: At): boolean => at.s.arms.some((b) => holds(b, x.id) && wordsOf(new Fight(k, at.s), b, "hauls"));
    const all = caught(first);
    for (const at of new Set([first, ...(all === null ? [] : [all])])) for (const r of at.s.foes.find((g) => g.id === x.id)?.rib === null ? [0, 4] : [null]) {
      const from = r === null ? at : down(at, r); if (from === null || !long(from)) continue;
      for (const to of [0, 1, 2, 3, 4]) { const then = down(from, to); if (then !== null && then !== from) add(then); }
    }
    const t = caught(first), hand = t?.s.arms.find((b) => b.id === a.id); if (bays.length > 0 || t === null || hand === undefined || !holds(hand, x.id)) continue;
    const now = t.s, there = (r: number): At | null => down(t, r);
    const sides = [0, 1, 2, 3, 4].flatMap((r) => { const at = there(r), b = at?.s.arms.find((q) => q.id === a.id); return at === null || b === undefined ? [] : [{ r, at, by: new Fight(k, at.s).baysOf(b) }]; }).filter((q) => q.by.length > 0);
    for (const { at, by } of sides.sort((p, q) => q.by.length - p.by.length || comes(now, q.r) - comes(now, p.r)).slice(0, 2)) {
      let all = at; add(all);
      for (const r of [...by].sort((p, q) => comes(at.s, q) - comes(at.s, p))) { const more = box(all, r); if (more !== null) add((all = more)); }
    }
  }
  return [...out.values()];
}

/** What a hand can do that this act lets act again: go to a ship, a wound or one container, or throw what it holds. */
function sent(k: Known, s: State, key: string, id: string): readonly string[] {
  const t = step(k, s, key, true).state, b = t.arms.find((a) => a.id === id);
  if (b === undefined || b.acted) return [];
  const own = new Fight(k, t).keys().filter((q) => { const [verb = "", who = ""] = q.split(":"); return who === id ? ["grab", "move", "strike", "use"].includes(verb) : verb === "throw" && holds(b, who); });
  let box = false;
  return own.filter((q) => { const x = t.things.find((y) => y.id === q.split(":")[2]); if (x?.home == null) return true; if (box) return false; box = true; return true; });
}

/** Whether somebody aboard has words for a hand that another hand holds: it takes no place then, or grips for more. Whoever speaks of the first hand on a ship, of two on one, or of what broke, says nothing of that. */
function linked(k: Known, s: State): boolean {
  const [a, b] = s.arms, x = s.foes[0]?.id; if (crewHas(k, s, "places")) return true;
  if (a === undefined || b === undefined || x === undefined || !crewHas(k, s, "power")) return false;
  const [alone, held] = [null, a.id].map((on) => new Fight(k, { ...s, arms: [{ ...a, on: x, also: [] }, { ...b, on, also: [] }] }).power({ ...a, on: x, also: [] }, x)); return alone !== held;
}
/**
 * Hands on hands, in one move: each by itself is worth little to who looks at the board, for a chain pays by its length, and so nobody built one longer than two (the test player put a Perch on a ship as a
 * plain hand; seen 2026-12-27). Only with a hand that has words for it, or somebody aboard: from the last hand of each chain, or from a new one on each ship, one more after the other, those with such words first, or last.
 */
function chains(k: Known, s: State, /** Every length of them, on every ship. */ all: boolean): readonly (readonly string[])[] {
  const f = new Fight(k, s), worded = (a: Arm): boolean => wordsOf(f, a, "lend", "tugs", "softens", "placesOther"), able = (a: Arm): boolean => a.stuck === null && a.out <= 0 && !a.limp;
  if (!s.arms.some((a) => able(a) && worded(a)) && !linked(k, s)) return [];
  const free = s.arms.filter((a) => a.on === null && !a.acted && able(a)).sort((a, b) => f.power(b) - f.power(a)); if (free.length === 0) return [];
  const on = new Set(s.arms.flatMap(heldBy)), out: string[][] = [], begun = s.arms.filter((a) => a.on !== null && able(a) && !on.has(a.id) && (a.on.charCodeAt(0) === 102 || a.on.charCodeAt(0) === 97 || a.on.charCodeAt(0) === 119));
  const orders = [[...free.filter(worded), ...free.filter((a) => !worded(a))], [...free.filter((a) => !worded(a)), ...free.filter(worded)]];
  const climb = (keys: readonly string[], onto: string, row: readonly Arm[]): void => { let last = onto, move = [...keys]; for (const a of row.slice(0, 8)) { move = [...move, `grab:${a.id}:${last}`]; last = a.id; if (move.length > 1 && (all || move.length === 2 || a === row[Math.min(8, row.length) - 1])) out.push(move); } };
  /** Whether this hand hangs on that one: one that has thrown what it held is free again, with the hand still on it, and the two would hold each other. */
  const under = (a: Arm, b: Arm): boolean => heldBy(a).some((id) => id === b.id || s.arms.some((c) => c.id === id && under(c as Arm, b)));
  for (const row of free.some(worded) && free.some((a) => !worded(a)) ? orders : orders.slice(0, 1)) {
    for (const a of begun) climb([], a.id, row.filter((b) => !under(a, b)));
    const [plain] = free.filter((a) => !worded(a)), first = plain ?? free[0]!; for (const x of all ? s.foes : [...s.foes].sort((a, b) => a.hull - b.hull).slice(0, 2)) if (f.can(`grab:${first.id}:${x.id}`)) climb([`grab:${first.id}:${x.id}`], first.id, row.filter((a) => a !== first));
  }
  return out;
}

/** Hands that are alike in all that matters now. */
const alike = (a: Arm): string => `${a.card} ${a.way} ${a.grip} ${a.on} ${a.also.length} ${a.acted} ${a.limp} ${a.learned.length} ${a.at < 0} ${JSON.stringify(a.memo)}`;
/**
 * What is worth a look now: each act, one for hands that are alike; and as one move, taking a thing and standing it before a shot or
 * throwing it at once, by itself or through somebody who gives it to another hand, taking hold and letting go where that has an answer, and laying as many hands on a foe as it takes to catch it; `links`: chains of hands, too.
 */
function moves(k: Known, s: State, links = false): readonly (readonly string[])[] {
  const f = new Fight(k, s);
  const twins = new Set<string>();
  const same = new Set<string>();
  for (const a of s.arms) {
    const like = alike(a);
    if (a.on === null && same.has(like)) twins.add(a.id);
    same.add(like);
  }
  // Ribs that something will come to, with nothing before them, the worst first.
  const comes = [0, 0, 0, 0, 0];
  for (const x of s.foes) for (const act of x.acts) if ((act.always === true || !f.caught(x)) && typeof act.rib === "number" && act.n !== undefined && (act.in ?? 0) <= 0) comes[act.rib] = (comes[act.rib] ?? 0) + act.n;
  for (const x of s.things) if (typeof x.land === "number") comes[x.land] = (comes[x.land] ?? 0) + x.n;
  const bare = comes.flatMap((n, r) => (n > 0 && f.front(r) === undefined ? [r] : [])).sort((p, q) => (comes[q] ?? 0) - (comes[p] ?? 0));
  // And the free bays that the words of her hands speak of: what stands there may be worth more than before a blow (asked for so, 2026-12-24).
  const worst = bare.slice(0, 2), spoken = [...new Set(s.arms.flatMap((a) => f.baysOf(a)))].filter((r) => !worst.includes(r) && f.front(r) === undefined);
  const out: string[][] = [];
  const crated = new Set<string>();
  const answers = answersDrops(k, f), handsOn = answersDrift(k, s);
  for (const key of f.keys()) {
    const [verb, who = "", to = ""] = key.split(":");
    if (key === "end" || twins.has(who) || idle(f, key, answers, handsOn)) continue;
    if (verb === "put" && !bare.includes(Number(to)) && !spoken.includes(Number(to))) continue;
    const x = verb === "grab" || verb === "move" ? f.thing(to) : undefined;
    const drop = `drop:${who}`;
    // Off her back one container is like another, but for the rib it lay on.
    if (x?.home != null) {
      const like = `${who} ${x.n} ${bare.includes(x.home) ? x.home : ""}`;
      if (crated.has(like)) continue;
      crated.add(like);
    }
    out.push([key]);
    if (answers && verb === "grab") out.push([key, drop]);
    // A hand that is sent again acts in the same move: an order by itself is worth nothing to who only looks at the board.
    if (verb === "grab" && to[0] === "a" && f.hand(to)?.acted === true) for (const then of sent(k, s, key, to)) out.push([key, then]);
    // A wound that this hand can throw as it takes it.
    const hand = to[0] === "w" && (verb === "grab" || verb === "move") ? f.hand(who) : undefined;
    if (hand && throwsAtOnce(f, hand as Arm)) for (const g of s.foes) out.push([key, `throw:${to}:${g.id}`]);
    if (!x) continue;
    // What a hand takes now it can stow now, as one move.
    const by = verb === "grab" ? f.hand(who) : undefined;
    if (by && x.home === null && x.bag.length < 2 && (x.kind === "crate" || x.kind === "wreck")) for (const rack of f.bringsTo(by, x)) out.push([key, `stow:${to}:${rack}`]);
    // Going over to a thing, only the worst rib is looked at: there are many such acts, and few are worth it.
    if (verb === "move") {
      if (bare[0] !== undefined && x.home !== bare[0]) out.push([key, `put:${to}:${bare[0]}`]);
      continue;
    }
    for (const rib of [...worst, ...spoken]) if (x.home !== rib) out.push([key, `put:${to}:${rib}`]);
    for (const g of s.foes) out.push([key, `throw:${to}:${g.id}`]);
    if (handsOn) for (const g of s.foes) out.push([key, drop, `throw:${to}:${g.id}`]);
  }
  out.push(...seatings(k, s).map((move) => [...move]), ...(links ? chains(k, s, false).map((move) => [...move]) : []));
  const free = s.arms.filter((a) => a.on === null && !a.acted && !a.limp);
  /** As many hands on a foe as catch it, the strongest first, or this one before all others; and how much grip is wanting still. */
  const lay = (x: Foe, first?: Arm, on = f): { readonly gang: string[]; readonly need: number } => {
    let need = on.pullOf(x) - on.gripOn(x.id);
    const gang: string[] = [];
    for (const { a, g } of free.map((a) => ({ a, g: f.power(a, x.id) })).sort((p, q) => Number(q.a === first) - Number(p.a === first) || q.g - p.g)) {
      if (need <= 0) break;
      if (!f.can(`grab:${a.id}:${x.id}`)) continue;
      gang.push(`grab:${a.id}:${x.id}`);
      need -= g;
    }
    return { gang, need };
  };
  // Caught, and thrown in the same turn: with a hand that can do that the whole hull of one ship goes at another.
  for (const a of free) if (throwsAtOnce(f, a)) for (const x of s.foes) {
    if (f.caught(x)) continue;
    const { gang, need } = lay(x, a);
    if (need <= 0 && gang.length > 0) for (const g of s.foes) if (g !== x) out.push([...gang, `throw:${x.id}:${g.id}`]);
  }
  // Somebody aboard has any ship thrown, caught or not: the weakest hand will do.
  const least = crewHas(k, s, "flies", "again") ? free.reduce<Arm | undefined>((p, q) => (p !== undefined && f.power(p) <= f.power(q) ? p : q), undefined) : undefined;
  if (least) for (const x of s.foes) if (f.can(`grab:${least.id}:${x.id}`)) for (const g of s.foes) if (g !== x) out.push([`grab:${least.id}:${x.id}`, `throw:${x.id}:${g.id}`]);
  // Swarmers and hands together on one ship.
  if (s.battle !== undefined && free.length > 0) for (const x of s.foes) {
    const send = `swarm:${x.id}`;
    if (!f.can(send)) continue;
    const g = new Fight(k, step(k, s, send, true).state), it = g.foe(x.id) as Foe;
    if (g.caught(it)) continue;
    const { gang, need } = lay(it, undefined, g);
    if (need <= 0 && gang.length > 0) out.push([send, ...gang]);
  }
  if (free.length > 1) for (const x of s.foes) {
    if (f.caught(x)) continue;
    const { gang, need } = lay(x);
    // What bars the way goes by hands, not by grip: all of them at once, then.
    if (gang.length < 2 || (need > 0 && !f.kind(x).bars)) continue;
    out.push(gang);
    if (need <= 0) for (const rib of [...bare.slice(0, 1), ...spoken]) out.push([...gang, `put:${x.id}:${rib}`]);
  }
  return out;
}

/** Hands that have come and can act this turn. */
const came = (was: State, is: State): number => is.arms.filter((a) => a.on === null && !a.acted && !a.limp && !was.arms.some((b) => b.id === a.id)).length;
const waits = (s: State): number => s.arms.reduce((n, a) => n + (a.waits === null ? 0 : 1), 0);
/** From here on, move after move, whichever betters the end of the turn most. `links`: chains of hands are among them. */
function greedy(k: Known, from: Turn, links = false, most = 16): Turn {
  let at = from;
  let best = from;
  // With somebody aboard who answers a turn on which nothing was done, the first act costs that, and all the others are free.
  const still = from.keys.length === 0 && crewHas(k, from.s, "ends");
  // What each move brought when it was last tried. It is tried again only when it may still be the best.
  let had = new Map<string, number>();
  while (at.keys.length < most && !at.shows && at.s.over === null) {
    const list = moves(k, at.s, links).map((move) => ({ move, hope: had.get(move.join(" ")) ?? Number.POSITIVE_INFINITY })).sort((a, b) => b.hope - a.hope);
    let top: Turn | null = null;
    // An act that a foe puts off does little by itself, and opens the way for the next.
    let off: Turn | null = null;
    const next = new Map<string, number>();
    let tried = 0;
    for (const { move, hope } of list) {
      // A move grows better by another more often than it seems, so a few of the next are looked at as well.
      if (hope !== Number.POSITIVE_INFINITY && tried >= 6 && hope < (top === null ? 0 : top.v - at.v)) {
        next.set(move.join(" "), hope);
        continue;
      }
      if (hope !== Number.POSITIVE_INFINITY) tried++;
      let r = step(k, at.s, move[0] as string, true);
      let did = 1;
      while (did < move.length && !r.showed && can(k, r.state, move[did] as string)) r = step(k, r.state, move[did++] as string, true);
      if (did < move.length && !r.showed) continue;
      const v = dusk(k, r.state) + (r.showed ? 1.5 + WORTH.came * came(at.s, r.state) : 0);
      next.set(move.join(" "), v - at.v);
      const t: Turn = { keys: [...at.keys, ...move.slice(0, did)], s: r.state, v, shows: r.showed };
      if (top === null || v > top.v) top = t;
      if (waits(t.s) > waits(at.s) && (off === null || v > off.v)) off = t;
    }
    if (top !== null && (top.v > at.v + 0.01 || (still && at === from))) at = top;
    else if (off !== null) at = off;
    else break;
    // Once something waits, every other act may be worth more than it was.
    had = waits(at.s) > 0 ? new Map() : next;
    if (at.v > best.v) best = at;
  }
  return best;
}
const begin = (k: Known, s: State): Turn => ({ keys: [], s, v: dusk(k, s), shows: false });

const OFTEN: Readonly<Record<string, number>> = { grab: 6, move: 1.5, pass: 1, strike: 3, throw: 4, put: 2, stow: 2, drop: 0.5, use: 2, sit: 0.3, swarm: 1.5 };
/** A few acts at random, the kind first and then which. */
function wander(k: Known, from: Turn, long: number, d: Roll): Turn {
  let { s, shows } = from;
  const pressed = [...from.keys];
  for (let i = 0; i < long && !shows && s.over === null; i++) {
    const by = new Map<string, string[]>();
    const f = new Fight(k, s);
    const answers = answersDrops(k, f), handsOn = answersDrift(k, s);
    for (const key of f.keys()) {
      const verb = key.slice(0, key.indexOf(":"));
      if (key === "end" || idle(f, key, answers, handsOn)) continue;
      const had = by.get(verb);
      if (had) had.push(key);
      else by.set(verb, [key]);
    }
    if (by.size === 0) break;
    let x = d() * [...by.keys()].reduce((n, v) => n + (OFTEN[v] ?? 1), 0);
    let of: string[] = [];
    for (const [verb, list] of by) {
      of = list;
      if ((x -= OFTEN[verb] ?? 1) <= 0) break;
    }
    const key = of[Math.floor(d() * of.length)] as string;
    const r = step(k, s, key, true);
    s = r.state;
    shows = r.showed;
    pressed.push(key);
  }
  return { keys: pressed, s, v: dusk(k, s), shows };
}
/** Presses these again, leaving out what cannot be done any more. */
function replay(k: Known, s0: State, pressed: readonly string[]): Turn {
  let s = s0;
  let shows = false;
  const did: string[] = [];
  for (const key of pressed) {
    if (shows || !can(k, s, key)) continue;
    const r = step(k, s, key, true);
    s = r.state;
    shows = r.showed;
    did.push(key);
  }
  return { keys: did, s, v: dusk(k, s), shows };
}

export type Player = (k: Known, s: State, d: Roll) => readonly string[];
const deal = (k: Known, s: State, d: Roll): State => guess(k, s, Math.floor(d() * 1e9));

/**
 * Whole turns, one without chains of hands and one with them. A chain is one move of six or seven hands, so among the others it bettered the turn more than any single hand: every hand went into it on turn 1, on a ship
 * that they did not catch, and nothing stood before the blow. So each is thought out to its end, and the better one is played: of 718 fights QUICK lost 50 so, and 64 before (counted 2026-12-27).
 */
const bothWays = (k: Known, from: Turn): readonly Turn[] => [greedy(k, from), greedy(k, from, true)];
export const quick: Player = (k, s, d) => { const [plainly, linking] = bothWays(k, begin(k, deal(k, s, d))) as [Turn, Turn]; return (linking.v > plainly.v ? linking : plainly).keys; };

/** A careful beginner: a dozen ideas, and what the board says at once. */
export const plain: Player = (k, s, d) => {
  const at = begin(k, deal(k, s, d));
  let top = at;
  for (let i = 0; i < 14; i++) {
    const t = wander(k, at, 3 + Math.floor(d() * 5), d);
    if (t.v > top.v) top = t;
  }
  return top.keys;
};

/**
 * Beginnings no act after act comes to: two, three or four hands let go or throw, and then each hand acts that has words for that. A hand that
 * lets go helps nothing by itself, so Good Riddance was the first to act in most turns, with nothing let go yet (asked for so, 2026-12-24).
 * A hand that must hold while the others let go takes hold first.
 */
function openings(k: Known, from: Turn): readonly Turn[] {
  const f = new Fight(k, from.s), many = new Fight(k, { ...from.s, now: { ...from.s.now, let: from.s.now.let + 3 } });
  const ready = from.s.arms.filter((a) => !a.limp && a.stuck === null && a.out <= 0 && a.waits === null);
  const first = ready.filter((a) => wordsOf(f, a, "otherLetGo")), last = ready.filter((a) => !first.includes(a) && (wordsOf(f, a, "letGo") || (many.hand(a.id) && many.power(many.hand(a.id) as Arm) > f.power(a))));
  if (first.length + last.length === 0) return [];
  const minds = new Set([...first, ...last].map((a) => a.id));
  const go = (at: Turn, lists: readonly (readonly string[])[]): Turn | null => {
    let top: Turn | null = null;
    for (const move of lists) {
      if (move.length === 0 || !can(k, at.s, move[0] as string)) continue;
      const t = replay(k, at.s, move);
      if (t.keys.length === move.length && (top === null || t.v > top.v)) top = { ...t, keys: [...at.keys, ...t.keys] };
    }
    return top;
  };
  /** What this hand can do now, that is more than to take back what it did. */
  const acts = (at: Turn, id: string): string[][] => new Fight(k, at.s).keys().filter((key) => key.split(":")[1] === id && !key.startsWith("put:")).map((key) => [key]);
  /** The ways in which this hand lets go or throws now. */
  const lets = (at: Turn, a: Arm): string[][] => {
    const foes = at.s.foes.map((g) => g.id);
    if (a.on !== null) return [[`drop:${a.id}`], ...heldBy(a).filter((id) => at.s.things.some((x) => x.id === id)).flatMap((id) => foes.map((g) => [`throw:${id}:${g}`]))];
    if (a.acted) return [];
    const loads = at.s.things.filter((x) => (x.home !== null || x.land === null) && !at.s.arms.some((b) => holds(b, x.id))), kinds = [...new Map(loads.map((x) => [`${x.kind} ${x.n}`, x])).values()].slice(0, 3);
    return [...foes.slice(0, 1).map((g) => [`grab:${a.id}:${g}`, `drop:${a.id}`]), ...kinds.flatMap((x) => foes.map((g) => [`grab:${a.id}:${x.id}`, `throw:${x.id}:${g}`]))];
  };
  const out: Turn[] = [], open = new Set<string>();
  let at = from;
  for (const a of first) if (a.on === null && !a.acted) at = go(at, acts(at, a.id)) ?? at;
  for (let n = 1; n <= 4 && !at.shows && at.s.over === null; n++) {
    let top: { readonly t: Turn; readonly id: string } | null = null;
    const seen = new Set<string>();
    for (const a of at.s.arms) {
      if (minds.has(a.id) || open.has(a.id) || a.limp || a.stuck !== null || a.out > 0 || seen.has(alike(a))) continue;
      seen.add(alike(a));
      const t = go(at, lets(at, a));
      if (t !== null && (top === null || t.v > top.t.v)) top = { t, id: a.id };
    }
    if (top === null) break;
    at = top.t;
    open.add(top.id);
    if (n < 2) continue;
    let t = at;
    for (const a of last) if (!t.shows && t.s.over === null) t = go(t, acts(t, a.id)) ?? t;
    out.push(t);
  }
  return out;
}

/** The same turn with its hits after all else, if that is better: a Ram Head goes by the hands that hold by then, and it often hit before the last of them did, for each act was chosen by what it brings by itself (asked for so, 2026-12-24). */
const hitsLast = (k: Known, from: State, t: Turn): Turn => {
  const hits = t.keys.filter((key) => key.startsWith("strike:"));
  if (hits.length === 0 || t.shows) return t;
  const then = replay(k, from, [...t.keys.filter((key) => !hits.includes(key)), ...hits]);
  return then.v > t.v ? then : t;
};

/** How far a player looks: ways to begin beside the best one, random beginnings, turns to try without one of their acts, how many of all these to play on, on how many deals, and for how many turns. */
type Look = { readonly first: number; readonly random: number; readonly trim: number; readonly few: number; readonly deals: number; readonly deep: number };
const ahead = (o: Look): Player => (k, s, d) => {
  const seen = deal(k, s, d);
  const at = begin(k, seen);
  const turns = new Map<string, Turn>();
  const add = (t: Turn): void => { const id = [...t.keys].sort().join(" "); if (!turns.has(id)) turns.set(id, hitsLast(k, seen, t)); };
  const best = (n: number): Turn[] => [...turns.values()].sort((a, b) => b.v - a.v).slice(0, n);
  add(at);
  for (const t of bothWays(k, at)) add(t);
  const first = moves(k, seen).filter((move) => move.length === 1).map(([key = "end"]) => { const r = step(k, seen, key, true); return { keys: [key], s: r.state, v: dusk(k, r.state), shows: r.showed }; }).sort((a, b) => b.v - a.v);
  for (const t of first.slice(0, o.first)) add(greedy(k, t));
  for (const t of openings(k, at)) add(greedy(k, t));
  for (const t of seatings(k, seen).map((move) => replay(k, seen, move)).sort((a, b) => b.v - a.v).slice(0, o.first)) add(greedy(k, t));
  for (const t of chains(k, seen, true).map((move) => replay(k, seen, move)).sort((a, b) => b.v - a.v).slice(0, o.first)) add(greedy(k, t));
  for (let i = 0; i < o.random; i++) add(greedy(k, wander(k, at, 2, d)));
  for (const t of best(o.trim)) for (let i = 0; i < t.keys.length; i++) add(greedy(k, replay(k, seen, t.keys.filter((_, j) => j !== i))));
  const few = best(o.few);
  const deals = Array.from({ length: o.deals }, () => deal(k, s, d));
  let top = few[0] as Turn;
  let most = Number.NEGATIVE_INFINITY;
  for (const t of few) {
    let v = 0;
    for (const from of deals) {
      const then = replay(k, from, t.keys);
      // Hands that came are played too.
      let x = then.shows ? greedy(k, begin(k, then.s)).s : then.s;
      for (let deep = 0; deep < o.deep && x.over === null; deep++) {
        x = step(k, x, "end", true).state;
        if (x.over === null) x = greedy(k, begin(k, x)).s;
      }
      v += dusk(k, x);
    }
    if (v > most) [top, most] = [t, v];
  }
  return top.keys;
};
/** This turn and the next: for measuring with. */
export const two = ahead({ first: 3, random: 0, trim: 0, few: 4, deals: 1, deep: 1 });
/** As well as it can, whatever it takes. */
export const strong = ahead({ first: 7, random: 6, trim: 2, few: 8, deals: 2, deep: 2 });

/** An ordinary, attentive player: each time it thinks, it does as QUICK would or as PLAIN would, one as often as the other. */
export const fair: Player = (k, s, d) => (d() < 0.5 ? plain : quick)(k, s, d);

export const PLAYERS = { QUICK: quick, TWO: two, STRONG: strong, PLAIN: plain, FAIR: fair } as const;
export type Who = keyof typeof PLAYERS;

/** Gives the next key each time it is asked. It keeps to the turn it has thought out until a card is drawn. Give each fight its own. */
export function player(k: Known, who: Player, seed: number): (s: State) => string {
  const d = roller(seed);
  let plan: string[] = [];
  let mark = "";
  const markOf = (s: State): string => `${s.turn} ${s.dice}`;
  return (s) => {
    if (mark !== markOf(s)) {
      plan = [...who(k, s, d), "end"];
      mark = markOf(s);
    }
    const key = plan.shift() ?? "end";
    return can(k, s, key) ? key : "end";
  };
}
/** A fight from here to its end, or to a turn at which it is given up. */
export function playOut(k: Known, from: State, who: Player, seed: number, turns = 40): State {
  const next = player(k, who, seed);
  let s = from;
  for (let i = 0; i < 4000 && s.over === null && s.turn < turns; i++) s = step(k, s, next(s)).state;
  return s;
}
