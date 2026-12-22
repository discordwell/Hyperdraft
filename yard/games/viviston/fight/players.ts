// Players for any fight, and `value`, what a position is worth. They know no part, no person and no foe: they press keys
// on a fight with its hidden part dealt again, and look at the end of the turn that comes of it.
//
// QUICK takes the act that betters the end of this turn most, then the next, until none does. STRONG has a few dozen
// whole turns to choose from (QUICK's, others that begin differently, and random ones bettered by hand) and plays the
// best of them two turns on, on two different deals.

import type { Known } from "./engine.ts";
import { can, copy, Fight, forecast, guess, heldBy, keys, step } from "./engine.ts";
import type { Arm, State } from "./types.ts";

// ---------------------------------------------------------------------------
// What a position is worth.

/** In points of blood. A wreck feeds her or is a part; a container buys a third of a part; a light is a day. */
export const WORTH = {
  won: 60, wreck: 9, crate: 4, light: 3, turn: 1,
  /** A wound still open: it bleeds that much again before a hand has closed it. */
  wound: 1.5,
  /** A foe: that it is there, each point of its hull, and each point of its largest shot while nothing keeps it from firing. */
  foe: 5, hull: 0.75, shot: 0.6,
  /** Grip that is on a foe goes on squeezing. */
  grip: 0.35,
  /** What is in the air over her, for each point of it. */
  shell: 0.6,
  /** What is in her hands but may not be when it ends, as a share. */
  held: 0.6, adrift: 0.25,
  /** A hand that a foe has fast, or that is out. */
  stuck: 5,
  /** A place that is free when the next turn begins: a new hand, with its act and all its grip. */
  free: 3,
  /** What a foe is known to fire next turn, for each point. */
  soon: 0.3,
  /** A thing or a caught foe that stands before a rib. */
  cover: 1,
} as const;

/** How good this is for her, in points of blood, best asked of a turn that has ended (`forecast`). */
export function value(k: Known, s: State, w: { readonly [K in keyof typeof WORTH]: number } = WORTH): number {
  if (s.over === "lost") return -300 - s.foes.reduce((n, f) => n + f.hull, 0) + s.turn;
  const f = new Fight(k, s);
  const held = new Set(s.arms.flatMap(heldBy));
  const won = s.over === "won";
  let v = s.blood - w.light * s.dark - w.turn * s.turn;
  for (const x of s.wounds) v -= won ? 0 : x.n * w.wound;
  for (const x of s.things) {
    if (typeof x.land === "number") v -= x.n * w.shell;
    const pays = x.memo["pays"];
    const often = typeof pays === "number" ? pays : 1;
    const one = x.kind === "wreck" ? w.wreck : x.kind === "crate" ? w.crate * Math.max(1, x.bag.length) : 0;
    const share = x.home !== null ? 1 : held.has(x.id) ? (won ? 1 : w.held) : won ? (typeof pays === "number" ? 1 : 0) : w.adrift;
    v += one * often * share + (won ? 0 : x.n * 0.1 * share);
  }
  for (const u of s.earned) if (typeof u["n"] === "number") v += u.v === "containers" ? w.crate * u["n"] : u.v === "pay" ? -w.crate * u["n"] : u.v === "days" ? 0 - w.light * Math.abs(u["n"]) : 0;
  if (won) return v + w.won;
  for (const a of s.arms) if (a.stuck !== null || a.out > 0) v -= w.stuck;
  v += w.free * Math.max(0, s.places.length - f.taken());
  for (let r = 0; r < s.wounds.length; r++) if (f.front(r) !== undefined) v += w.cover;
  for (const x of s.foes) {
    const kind = f.kind(x);
    if (kind.meek) continue;
    const g = f.gripOn(x.id);
    const pull = f.pullOf(x);
    const fast = f.caught(x) ? 1 : pull > 0 ? Math.min(0.8, (0.8 * g) / pull) ** 2 : 0;
    v -= w.foe + x.hull * w.hull + x.most * w.shot * (1 - fast) + 3 * x.has.length;
    if (fast < 1) for (const act of x.acts) if (act.in === 1 && act.n !== undefined) v -= act.n * w.soon;
    v += Math.min(g * w.grip * 3, x.hull * w.hull * 0.6);
  }
  return v;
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

const dusk = (k: Known, s: State): number => value(k, s.over === null ? forecast(k, s).state : s);
/** Taking an act back is never worth a look, and there are many ways to stand a thing somewhere. */
const idle = (s: State, key: string): boolean => {
  if (!key.startsWith("drop:")) return false;
  const id = key.slice(5);
  return s.arms.some((a) => a.id === id && a.acted);
};

/** Hands that are alike in all that matters now. */
const alike = (a: Arm): string => `${a.card} ${a.way} ${a.grip} ${a.on} ${a.also.length} ${a.acted} ${a.limp} ${a.learned.length} ${a.at < 0} ${JSON.stringify(a.memo)}`;
/**
 * What is worth a look now: each act, one for hands that are alike; and, for what a hand could take, taking it and standing it before a
 * shot, or throwing it at once, as one move.
 */
function moves(k: Known, s: State): readonly (readonly string[])[] {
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
  for (const x of s.foes) if (!f.caught(x)) for (const act of x.acts) if (typeof act.rib === "number" && act.n !== undefined && (act.in ?? 0) <= 0) comes[act.rib] = (comes[act.rib] ?? 0) + act.n;
  for (const x of s.things) if (typeof x.land === "number") comes[x.land] = (comes[x.land] ?? 0) + x.n;
  const bare = comes.flatMap((n, r) => (n > 0 && f.front(r) === undefined ? [r] : [])).sort((p, q) => (comes[q] ?? 0) - (comes[p] ?? 0));
  const out: string[][] = [];
  const crated = new Set<string>();
  for (const key of f.keys()) {
    const [verb, who = "", to = ""] = key.split(":");
    if (key === "end" || twins.has(who) || (verb === "drop" && f.hand(who)?.acted)) continue;
    if (verb === "put" && !bare.includes(Number(to))) continue;
    const x = verb === "grab" ? f.thing(to) : undefined;
    // Off her back one container is like another, but for the rib it lay on.
    if (x?.home != null) {
      const like = `${who} ${x.n} ${bare.includes(x.home) ? x.home : ""}`;
      if (crated.has(like)) continue;
      crated.add(like);
    }
    out.push([key]);
    if (!x) continue;
    for (const rib of bare.slice(0, 2)) if (x.home !== rib) out.push([key, `put:${to}:${rib}`]);
    for (const g of s.foes) out.push([key, `throw:${to}:${g.id}`]);
  }
  return out;
}

/** From here on, move after move, whichever betters the end of the turn most. */
function greedy(k: Known, from: Turn, most = 16): Turn {
  let at = from;
  // What each move brought when it was last tried. It is tried again only when it may still be the best.
  let had = new Map<string, number>();
  while (at.keys.length < most && !at.shows && at.s.over === null) {
    const list = moves(k, at.s).map((move) => ({ move, hope: had.get(move.join(" ")) ?? Number.POSITIVE_INFINITY })).sort((a, b) => b.hope - a.hope);
    let top: Turn | null = null;
    const next = new Map<string, number>();
    let tried = 0;
    for (const { move, hope } of list) {
      // A move grows better by another more often than it seems, so a few of the next are looked at as well.
      if (hope !== Number.POSITIVE_INFINITY && tried >= 6 && hope < (top === null ? 0 : top.v - at.v)) {
        next.set(move.join(" "), hope);
        continue;
      }
      if (hope !== Number.POSITIVE_INFINITY) tried++;
      let r = step(k, at.s, move[0] as string);
      if (move[1] !== undefined) {
        if (r.showed || !can(k, r.state, move[1])) continue;
        r = step(k, r.state, move[1]);
      }
      const v = dusk(k, r.state) + (r.showed ? 1.5 : 0);
      next.set(move.join(" "), v - at.v);
      if (top === null || v > top.v) top = { keys: [...at.keys, ...move], s: r.state, v, shows: r.showed };
    }
    had = next;
    if (top === null || top.v <= at.v + 0.01) break;
    at = top;
  }
  return at;
}
const begin = (k: Known, s: State): Turn => ({ keys: [], s, v: dusk(k, s), shows: false });

const OFTEN: Readonly<Record<string, number>> = { grab: 6, pass: 1, strike: 3, throw: 4, put: 2, drop: 0.5, use: 2, sit: 0.3 };
/** A few acts at random, the kind first and then which. */
function wander(k: Known, from: Turn, long: number, d: Roll): Turn {
  let { s, shows } = from;
  const pressed = [...from.keys];
  for (let i = 0; i < long && !shows && s.over === null; i++) {
    const by = new Map<string, string[]>();
    for (const key of keys(k, s)) {
      const verb = key.slice(0, key.indexOf(":"));
      if (key === "end" || idle(s, key)) continue;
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
    const r = step(k, s, key);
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
    const r = step(k, s, key);
    s = r.state;
    shows = r.showed;
    did.push(key);
  }
  return { keys: did, s, v: dusk(k, s), shows };
}

export type Player = (k: Known, s: State, d: Roll) => readonly string[];
const deal = (k: Known, s: State, d: Roll): State => guess(k, s, Math.floor(d() * 1e9));

export const quick: Player = (k, s, d) => greedy(k, begin(k, deal(k, s, d))).keys;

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

export const strong: Player = (k, s, d) => {
  const seen = deal(k, s, d);
  const at = begin(k, seen);
  const turns = new Map<string, Turn>();
  const add = (t: Turn): void => { const id = [...t.keys].sort().join(" "); if (!turns.has(id)) turns.set(id, t); };
  add(at);
  add(greedy(k, at));
  // Other ways to begin: every first act that is not hopeless.
  const first = keys(k, seen).filter((key) => key !== "end" && !idle(seen, key)).map((key) => { const r = step(k, seen, key); return { keys: [key], s: r.state, v: dusk(k, r.state), shows: r.showed }; }).sort((a, b) => b.v - a.v);
  for (const t of first.slice(0, 7)) add(greedy(k, t));
  for (let i = 0; i < 6; i++) add(greedy(k, wander(k, at, 2, d)));
  // The best of them without one of their acts.
  const best = [...turns.values()].sort((a, b) => b.v - a.v);
  for (const t of best.slice(0, 2)) for (let i = 0; i < t.keys.length; i++) add(greedy(k, replay(k, seen, t.keys.filter((_, j) => j !== i))));
  const few = [...turns.values()].sort((a, b) => b.v - a.v).slice(0, 8);
  const deals = [deal(k, s, d), deal(k, s, d)];
  let top = few[0] as Turn;
  let most = Number.NEGATIVE_INFINITY;
  for (const t of few) {
    let v = 0;
    for (const from of deals) {
      let x = replay(k, from, t.keys).s;
      for (let deep = 0; deep < 2 && x.over === null; deep++) {
        x = step(k, x, "end").state;
        if (x.over === null) x = greedy(k, begin(k, x)).s;
      }
      v += dusk(k, x);
    }
    if (v > most) [top, most] = [t, v];
  }
  return top.keys;
};

export const PLAYERS = { QUICK: quick, STRONG: strong, PLAIN: plain } as const;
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
/** For whoever wants to look at a fight without changing it. */
export { copy };
