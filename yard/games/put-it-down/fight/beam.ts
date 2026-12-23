// The piano as a beam, seen from its straight side. He holds the left end (0), she the right one (1), and nine people can stand on its
// lid. How high an end hangs is what it can be let down by; how high it can still be lifted (`reach`) is all the health there is.
// Everything that moves on it moves here, and says so in `log` as it goes, for the board to show.

import type { CardInDeck, Dice, Rules } from "../../../packages/run/src/index.ts";
import { KINDS, type Kind } from "./foes.ts";
import { when } from "./times.ts";

/** His end, or hers. */
export type End = 0 | 1;
export const ENDS: readonly End[] = [0, 1];
export const PLACES = 9;
const MID = 4;
/** As high as an end is ever held. */
export const TOP = 8;
/** Where both ends hang when a fight begins, if they still can. */
export const START = 5;
/** What the piano weighs on each end, and after how many turns it weighs one more. */
export const OWN = 2;
export const TIRE = 4;

/** What somebody means to do when the turn ends. `on`: gets on at that end. `hang`: it slopes too steeply, and he hangs from it instead. `tug`: goes to that end, stays on the floor and pulls. */
export type Plan =
  | { readonly do: "on" | "hang" | "put" | "walk" | "run" | "tug"; readonly end: End }
  | { readonly do: "settle" | "jump" | "rise" }
  | { readonly do: "open"; readonly who: string };
export type Body = {
  readonly uid: string;
  readonly id: string;
  /** 0 beside him to 8 beside her, or -1: on the floor at `side`. */
  place: number;
  side: End;
  weight: number;
  /** How much they still want it put down. A thing wants nothing. */
  want: number;
  readonly max: number;
  plan: Plan | null;
  /** They let go: they slide at any slope this turn. */
  loose: boolean;
  /** How often it has done what it does. */
  n: number;
};
export type Stay = "far" | "rock" | "straps" | "round" | "tune";
export type Fight = {
  readonly dice: Dice;
  readonly rules: Rules;
  readonly cards: readonly CardInDeck[];
  readonly healthMax: number;
  turn: number;
  /** For him and for her: how high the end hangs, how high it can still be lifted, how high the floor is under it, the strength left, what is held besides, whether nothing falls off there. */
  h: [number, number]; reach: [number, number]; floor: [number, number]; arms: [number, number]; hold: [number, number]; shut: [boolean, boolean];
  /** The way it last sloped. */
  lean: number;
  /** What holds for the whole fight, and how often. */
  stay: Record<Stay, number>;
  played: number;
  who: Body[];
  next: number;
  draw: string[]; hand: string[]; gone: string[];
  down: End | null;
  /** A board of the lesson: nothing that happens on it ends the fight, so what came of it can be looked at. */
  readonly lesson?: true;
};

export type Ev =
  /** `from`, `to`: how high both ends hung before, and hang now. `sink`: an end is on the floor. */
  | { readonly t: "tip"; readonly from: readonly [number, number]; readonly to: readonly [number, number]; readonly sink?: true }
  /** `chain`: how many slid before him in this step. `dir`: to him (-1) or to her. */
  | { readonly t: "slide"; readonly uid: string; readonly far: number; readonly dir: -1 | 1; readonly chain: number; readonly off?: End; readonly hit?: string; readonly lost: Readonly<Record<string, number>> }
  /** `far`: how many places he went, and for one who pulls whether he had to go round to the other end. */
  | { readonly t: "act"; readonly uid: string; readonly does: Plan["do"]; readonly far: number }
  | { readonly t: "tell"; readonly lost: Readonly<Record<string, number>>; readonly music?: true }
  /** `last`: with them the floor is won. */
  | { readonly t: "go"; readonly uids: readonly string[]; readonly last?: true }
  | { readonly t: "weigh"; readonly heavy: readonly [number, number]; readonly held: readonly [number, number]; readonly short: readonly [number, number] }
  | { readonly t: "stay" | "shut" | "loose" | "draw" };
/** A moment of a step, for the board to show: the fight then, what just happened, how long it stands, and how many moments of the step came before it. */
export type Shown = { readonly fight: Fight; readonly ev: Ev | null; readonly ms: number; readonly nth?: number };
export type Log = Shown[] | null;

export function clone(f: Fight): Fight {
  return { ...f, h: [...f.h], reach: [...f.reach], floor: [...f.floor], arms: [...f.arms], hold: [...f.hold], shut: [...f.shut], stay: { ...f.stay }, who: f.who.map((w) => ({ ...w })), draw: [...f.draw], hand: [...f.hand], gone: [...f.gone] };
}
const say = (f: Fight, log: Log, ev: Ev): void => void log?.push({ fight: clone(f), ev, ms: when(ev).ms, nth: log.length });

export const kindOf = (w: Pick<Body, "id">): Kind => KINDS[w.id]!;
export const isThing = (w: Pick<Body, "id">): boolean => kindOf(w).thing === true;
export const people = (f: Fight): Body[] => f.who.filter((w) => !isThing(w));
export const onIt = (f: Fight): Body[] => f.who.filter((w) => w.place >= 0);
const at = (f: Fight, p: number): Body | undefined => f.who.find((w) => w.place === p);
export const other = (e: End): End => (e === 0 ? 1 : 0);
/** Above 0 it slopes down to him, under 0 down to her. */
export const slope = (f: Fight): number => f.h[1] - f.h[0];
export const halfOf = (place: number): End | null => (place < MID ? 0 : place > MID ? 1 : null);
/** What the piano itself weighs on an end now: with what stands on its lid for good, and more as arms tire. */
export const own = (f: Fight, e: End): number => OWN + (f.rules[e === 0 ? "lidHis" : "lidHers"] ?? 0) + Math.floor((f.turn - 1) / TIRE);
export const health = (f: Fight): number => (f.down !== null ? 0 : f.reach[0] + f.reach[1]);
export const over = (f: Fight): "won" | "lost" | null => (f.lesson ? null : f.down !== null ? "lost" : people(f).length === 0 ? "won" : null);

/** The first place free, counted from an end. */
function free(f: Fight, end: End): number {
  for (let i = 0; i < PLACES; i++) {
    const p = end === 0 ? i : PLACES - 1 - i;
    if (at(f, p) === undefined) return p;
  }
  return -1;
}
export function add(f: Fight, id: string, side: End, want = KINDS[id]!.want): Body {
  const w: Body = { uid: `w${f.next++}`, id, place: -1, side, weight: KINDS[id]!.weight, want, max: want, plan: null, loose: false, n: 0 };
  f.who.push(w);
  return w;
}
export function put(f: Fight, end: End, log: Log): void {
  const p = free(f, end);
  if (p < 0) return;
  add(f, "crate", end).place = p;
  say(f, log, { t: "stay" });
}

function lose(w: Body, n: number, lost: Record<string, number>): void {
  if (isThing(w) || n <= 0) return;
  const took = Math.min(w.want, n);
  w.want -= took;
  lost[w.uid] = (lost[w.uid] ?? 0) + n;
}
/** Whoever wants nothing more goes home. A lift that is through takes everybody's reason with it. */
export function leave(f: Fight, log: Log): void {
  const done = f.who.filter((w) => !isThing(w) && w.want <= 0);
  if (done.length === 0) return;
  if (done.some((w) => kindOf(w).chief)) done.splice(0, Infinity, ...people(f));
  f.who = f.who.filter((w) => !done.includes(w));
  say(f, log, { t: "go", uids: done.map((w) => w.uid), ...(people(f).length === 0 ? { last: true as const } : {}) });
}

/**
 * One goes `dir` (-1 to him, 1 to her) until something stops him. As far as he came, so much less he wants it, and so does whoever he
 * runs into, who lets go too. Off the end he falls on all who stand on the floor there.
 */
export function go(f: Fight, w: Body, dir: -1 | 1, most: number, loose: Set<string>, log: Log): void {
  const end: End = dir < 0 ? 0 : 1;
  const lost: Record<string, number> = {};
  let far = 0;
  const count = (): number => (far === 0 ? 0 : far + f.stay.far);
  const slid = (more: { off?: End; hit?: string } = {}): void => say(f, log, { t: "slide", uid: w.uid, far, dir, chain: log?.filter((m) => m.ev?.t === "slide").length ?? 0, lost, ...more });
  while (far < most) {
    const p = w.place + dir;
    if (p < 0 || p >= PLACES) {
      if (f.shut[end]) {
        lose(w, count(), lost);
        return slid();
      }
      far++;
      w.place = -1;
      w.side = end;
      w.weight = kindOf(w).weight;
      for (const x of f.who) if (x !== w && x.side === end && x.place < 0) {
        lose(x, count(), lost);
        if (kindOf(x).chief && f.floor[end] > 0) f.floor[end] = Math.max(0, f.floor[end] - w.weight);
      }
      if (isThing(w)) {
        f.who = f.who.filter((x) => x !== w);
        if (f.stay.round > 0) add(f, w.id, other(end)).plan = { do: "on", end: other(end) };
      } else {
        lose(w, count(), lost);
        w.plan = { do: "on", end };
      }
      return slid({ off: end });
    }
    const b = at(f, p);
    if (b !== undefined) {
      if (far === 0) return;
      lose(b, count(), lost);
      lose(w, count(), lost);
      loose.add(b.uid);
      return slid({ hit: b.uid });
    }
    w.place = p;
    far++;
  }
  if (far > 0) slid();
}

/** Everything that cannot hold on at this slope goes, the lowest first, until nothing moves any more. */
export function slide(f: Fight, log: Log, loose = new Set<string>()): void {
  const k = slope(f);
  if (k === 0) return;
  const dir = k > 0 ? -1 : 1;
  for (let again = true, guard = 0; again && guard < 60; guard++) {
    again = false;
    for (const w of onIt(f).sort((a, b) => (b.place - a.place) * dir)) {
      if (w.place < 0 || (kindOf(w).grip > Math.abs(k) && !loose.has(w.uid) && !w.loose)) continue;
      const p = w.place + dir;
      const edge = p < 0 || p >= PLACES;
      if (edge ? f.shut[dir < 0 ? 0 : 1] : at(f, p) !== undefined) continue;
      const had = loose.size;
      go(f, w, dir, Infinity, loose, log);
      again = true;
      if (loose.size !== had) break;
    }
  }
}

/** Both ends to where they are told, as far as floor and reach let them, and all that comes of it. */
export function tip(f: Fight, to: readonly [number, number], log: Log): number {
  const before = Math.sign(slope(f));
  const from: [number, number] = [...f.h];
  for (const e of ENDS) f.h[e] = Math.max(f.floor[e] + 1, Math.min(f.reach[e], to[e]));
  say(f, log, { t: "tip", from, to: [...f.h] });
  const now = Math.sign(slope(f));
  const over = now !== 0 && f.lean !== 0 && now !== f.lean;
  if (now !== 0) f.lean = now;
  if (now !== 0 || before !== 0) slide(f, log);
  leave(f, log);
  return over ? f.stay.rock : 0;
}

// ---------------------------------------------------------------------------
// The people's part of a turn.

/** What each means to do, by how it hangs now. It is shown before the player does anything, and kept. */
export function plan(f: Fight): void {
  const k = slope(f);
  const low: End | null = k > 0 ? 0 : k < 0 ? 1 : null;
  for (const w of f.who) {
    const { way, grip } = kindOf(w);
    if (isThing(w)) continue;
    w.n++;
    if (way === "put") w.plan = { do: "put", end: w.side };
    else if (way === "tug" && w.place < 0 && people(f).length > 1) w.plan = { do: "tug", end: low ?? w.side };
    else if (way === "lift") w.plan = w.n % 3 === 1 ? { do: "rise" } : w.n % 3 === 2 ? { do: "open", who: w.n % 6 === 2 ? "boy" : "sitter" } : null;
    else if (w.place < 0) w.plan = Math.abs(k) >= grip && low === w.side ? { do: "hang", end: w.side } : { do: "on", end: w.side };
    else if (way === "settle") w.plan = { do: "settle" };
    else if (way === "climb" || way === "tug") w.plan = { do: "walk", end: low === null ? (w.place > MID ? 0 : 1) : other(low) };
    else w.plan = w.n % 2 === 0 ? { do: "jump" } : { do: "run", end: w.place > MID ? 0 : 1 };
  }
}

function act(f: Fight, w: Body, load: [number, number], log: Log): void {
  const p = w.plan;
  if (p === null) return;
  const [stood, side] = [w.place, w.side];
  switch (p.do) {
    case "on":
      w.place = free(f, p.end);
      break;
    case "hang":
      load[p.end] += w.weight;
      break;
    case "tug":
      w.side = p.end;
      load[p.end] += w.weight;
      break;
    case "put":
      put(f, p.end, null);
      w.side = other(p.end);
      break;
    case "settle":
      if (w.weight >= kindOf(w).weight + 2) return;
      w.weight++;
      break;
    case "walk":
    case "run":
      for (let i = p.do === "run" ? PLACES : 3; i > 0; i--) {
        const q = w.place + (p.end === 1 ? 1 : -1);
        if (q < 0 || q >= PLACES || at(f, q) !== undefined) break;
        w.place = q;
      }
      break;
    case "jump": {
      const e = halfOf(w.place);
      if (e !== null) load[e] += 2;
      break;
    }
    case "rise":
      f.floor[w.side]++;
      break;
    case "open":
      if (people(f).length < 5) add(f, p.who, w.side);
  }
  say(f, log, { t: "act", uid: w.uid, does: p.do, far: p.do === "tug" ? Number(w.side !== side) : stood < 0 || w.place < 0 ? 0 : Math.abs(w.place - stood) });
}

/** What stands on each end, the piano with it. */
export function loadOf(f: Fight): [number, number] {
  const load: [number, number] = [own(f, 0), own(f, 1)];
  for (const w of onIt(f)) {
    const e = halfOf(w.place);
    if (e !== null) load[e] += w.weight;
  }
  return load;
}
export const heldBy = (f: Fight, e: End): number => f.arms[e] + f.hold[e] + f.stay.straps;

/** The end of a turn: they do what they showed; whatever nobody holds sinks its end, and that far it is not lifted again; then what cannot hold on slides. */
export function turnOver(f: Fight, log: Log): void {
  const load: [number, number] = [0, 0];
  for (const w of [...f.who]) if (f.who.includes(w)) act(f, w, load, log);
  const stands = loadOf(f);
  const heavy: [number, number] = [stands[0] + load[0], stands[1] + load[1]];
  const held: [number, number] = [heldBy(f, 0), heldBy(f, 1)];
  const short: [number, number] = [0, 0];
  const from: [number, number] = [...f.h];
  for (const e of ENDS) {
    short[e] = Math.max(0, heavy[e] - held[e]);
    f.reach[e] = Math.max(0, f.reach[e] - short[e]);
    f.h[e] = Math.max(f.floor[e], Math.min(f.h[e] - short[e], f.reach[e]));
  }
  say(f, log, { t: "weigh", heavy, held, short });
  const down = ENDS.find((e) => f.h[e] <= f.floor[e]);
  if (down !== undefined) {
    f.down = down;
    return say(f, log, { t: "tip", from, to: [...f.h], sink: true });
  }
  slide(f, log);
  leave(f, log);
  if (f.stay.tune > 0 && slope(f) === 0) {
    tell(f, onIt(f), f.stay.tune + f.played, log, true);
    f.played++;
  }
}

export function tell(f: Fight, who: readonly Body[], n: number, log: Log, music = false): void {
  const lost: Record<string, number> = {};
  for (const w of who) lose(w, n, lost);
  say(f, log, { t: "tell", lost, ...(music ? { music: true as const } : {}) });
  leave(f, log);
}
