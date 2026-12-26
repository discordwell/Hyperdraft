// How fast a door to a fight answers (src/fight-door.ts), in CPU time of this process, for any game that has one:
//
//   node packages/sim/bin/door-bench.ts --game last-train
//   [--runs 3]       runs whose fights give the positions
//   [--positions 60] positions kept of each act, half at a turn's start and half in its middle
//   [--rounds 41]    times each is measured; the numbers are the middle round, and the rounds a tenth from either end
//   [--only turns]   the whole next turns alone, for a profile: node --cpu-prof packages/sim/bin/door-bench.ts ...
//
// The machine has other work on it, so it is never the clock that is read: `process.cpuUsage`, every thread of this
// process, so what V8 collects and compiles beside it counts too. Every position is dealt anew for every round, so a door
// that remembers what it answered of a position answers here as it does the first time. All but `might`, which is asked of
// the same positions again, as a search does: what a door works out once for a position, at its first deal, is not in it.

import { performance } from "node:perf_hooks";
import type { FightDoor, Key } from "../src/fight-door.ts";
import { doorTo } from "../src/doors.ts";

const argv = process.argv.slice(2);
const flag = (name: string, not: string): string => {
  const i = argv.indexOf(`--${name}`);
  return i < 0 ? not : (argv[i + 1] ?? not);
};
const GAME = flag("game", "");
const RUNS = Number(flag("runs", "3"));
const KEPT = Number(flag("positions", "60"));
const ROUNDS = Number(flag("rounds", "41"));
const ONLY = flag("only", "");
if (GAME === "") throw new Error("say which game: --game ID");

const { door, fights } = await doorTo(GAME);
type S = unknown;

/** A number from 0 up to `below`, by what it is asked for (murmur's finish over the parts). */
function roll(below: number, ...of: readonly number[]): number {
  let h = 0x811c9dc5;
  for (const p of of) {
    h = Math.imul(h ^ (p >>> 0), 0x01000193);
    h ^= h >>> 13;
  }
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h ^= h >>> 13;
  return (h >>> 0) % below;
}

const plays = (d: FightDoor<S>, keys: readonly Key[]): Key[] => keys.filter((k) => !d.ends(k));
const one = <T>(of: readonly T[], ...by: readonly number[]): T | undefined => (of.length === 0 ? undefined : of[roll(of.length, ...by)]);

/** Where a turn's end can be made longer (`longer`), how often one is. */
const LONGER = 4;

/** An end of the turn from among those that may be made: one of `ends`, made longer a few times where the game has longer ones. */
function anEnd(s: S, ends: readonly Key[], by: number): Key | undefined {
  let key = one(ends, by);
  for (let i = 0; i < LONGER && key !== undefined && door.longer !== undefined; i++) {
    const more = one(door.longer(s, key), by, i);
    if (more === undefined) break;
    key = more;
  }
  return key;
}
const endsAmong = (keys: readonly Key[]): Key[] => keys.filter((k) => door.ends(k));

/** The turn's end from here: a choice that stands open is answered first. */
function endOf(s: S, by: number): { readonly s: S; readonly key: Key } | null {
  let at = s;
  for (let i = 0; i < 12 && door.over(at) === null; i++) {
    const keys = door.legal(at);
    const end = anEnd(at, endsAmong(keys), by + i);
    if (end !== undefined) return { s: at, key: end };
    const key = one(keys, by, i, 2);
    if (key === undefined) return null;
    at = door.play(at, key);
  }
  return null;
}

// ---------------------------------------------------------------------------
// The positions: fights of whole runs, played on by whoever hurts the foes most and else at random.

type Position = { readonly act: number; readonly s: S; readonly middle: boolean };

function quick(s: S, by: number): Key | undefined {
  const from = door.health(s);
  let best: Key | undefined, most = 0;
  for (const key of plays(door, door.legal(s))) {
    const { you, foes } = door.health(door.play(s, key));
    const worth = from.foes - foes + 2 * (you - from.you);
    if (worth > most) [best, most] = [key, worth];
  }
  return best ?? one(plays(door, door.legal(s)), by);
}

const TURNS = 8, CARDS = 7;
function positionsOf(open: { readonly act: number; readonly s: S }, by: number): Position[] {
  const out: Position[] = [];
  let s = open.s;
  for (let turn = 0; turn < TURNS && door.over(s) === null; turn++) {
    out.push({ act: open.act, s, middle: false });
    const cards = 2 + roll(CARDS - 2, by, turn);
    for (let i = 0; i < cards && door.over(s) === null; i++) {
      const key = quick(s, roll(1 << 30, by, turn, i));
      if (key === undefined) break;
      s = door.play(s, key);
      if (i === 1 && door.over(s) === null) out.push({ act: open.act, s, middle: true });
    }
    const end = endOf(s, by + turn);
    if (end === null) break;
    s = door.play(end.s, end.key);
  }
  return out;
}

const all: Position[] = [];
for (let run = 1; run <= RUNS; run++) {
  let n = 0;
  for (const open of fights(run)) all.push(...positionsOf(open, run * 1000 + n++));
}
const acts = [...new Set(all.map((p) => p.act))].sort((a, b) => a - b);
/** As many as asked, from the first to the last at even steps. */
const evenly = <T>(of: readonly T[], most: number): T[] => (of.length <= most ? [...of] : Array.from({ length: most }, (_, i) => of[Math.floor((i * of.length) / most)]!));
const kept = acts.flatMap((a) => [false, true].flatMap((m) => evenly(all.filter((p) => p.act === a && p.middle === m), KEPT / 2)));
const of = (a: number): number => kept.filter((p) => p.act === a).length;
console.log(`${door.game}: ${kept.length} positions of ${all.length} (${acts.map((a) => `act ${a}: ${of(a)}`).join(", ")}; ${kept.filter((p) => p.middle).length} in the middle of a turn), from ${RUNS} runs`);

// ---------------------------------------------------------------------------
// The measure.

const cpu = (): number => {
  const { user, system } = process.cpuUsage();
  return user + system;
};

/** CPU microseconds of `body`, and what it gave. */
function timed<T>(body: () => T): readonly [number, T] {
  const from = cpu();
  const out = body();
  return [cpu() - from, out];
}

const NAMES = ["might", "legal", "play", "end of turn", "alike"] as const;
type Name = (typeof NAMES)[number];
const each: Record<Name, number[]> = { might: [], legal: [], play: [], "end of turn": [], alike: [] };
const turnsEach: number[] = [];

/** A plain look ahead on one position: a deal, the end of this turn, up to five cards of the next, and its end. Counts the engine's steps. */
let steps = 0;
function nextTurn(p: Position, n: number): void {
  const dealt = door.might(p.s, n);
  const now = endOf(dealt, n);
  if (now === null) return;
  let s = door.play(now.s, now.key);
  steps++;
  for (let i = 0; i < 5 && door.over(s) === null; i++) {
    const key = one(plays(door, door.legal(s)), n, i);
    if (key === undefined) break;
    s = door.play(s, key);
    steps++;
  }
  const then = endOf(s, n + 1);
  if (then !== null) {
    door.play(then.s, then.key);
    steps++;
  }
}

function round(n: number, keep: boolean): void {
  if (ONLY !== "turns") {
    const put = (name: Name, micros: number, times: number): void => void (keep && times > 0 && each[name].push(micros / times));
    const [m, deals] = timed(() => kept.map((p, i) => door.might(p.s, n * 1009 + i)));
    put("might", m, kept.length);
    const [l, keys] = timed(() => deals.map((s) => door.legal(s)));
    put("legal", l, kept.length);
    const cards = deals.flatMap((s, i) => ((key) => (key === undefined ? [] : [{ s, key }]))(one(plays(door, keys[i]!), n, i)));
    const [c, after] = timed(() => cards.map((x) => door.play(x.s, x.key)));
    put("play", c, cards.length);
    const ends = deals.flatMap((s, i) => ((key) => (key === undefined ? [] : [{ s, key }]))(anEnd(s, endsAmong(keys[i]!), n * 31 + i)));
    const [e] = timed(() => ends.map((x) => door.play(x.s, x.key)));
    put("end of turn", e, ends.length);
    const [a] = timed(() => after.map((s) => door.alike(s)));
    put("alike", a, after.length);
  }
  const [t] = timed(() => kept.forEach((p, i) => nextTurn(p, n * 1013 + i)));
  if (keep) turnsEach.push((kept.length * 1e6) / t);
}

const WARM_MS = 4000;
const t0 = performance.now();
let warm = 0;
while (warm < 5 || performance.now() - t0 < WARM_MS) round(1_000_000 + warm++, false);
steps = 0;
for (let n = 0; n < ROUNDS; n++) round(n, true);

const at = (xs: readonly number[], share: number): number => [...xs].sort((a, b) => a - b)[Math.min(xs.length - 1, Math.floor(share * xs.length))]!;
const say = (n: number): string => (n < 10 ? n.toFixed(2) : n < 100 ? n.toFixed(1) : n.toFixed(0));
const spread = (xs: readonly number[]): string => xs.length === 0 ? "  none" : `${say(at(xs, 0.5)).padStart(6)}  (${say(at(xs, 0.1))} to ${say(at(xs, 0.9))})`;
console.log(`${ROUNDS} rounds after ${warm} to warm up; CPU microseconds each, the middle round (a tenth from either end):`);
if (ONLY !== "turns") for (const name of NAMES) console.log(`  ${name.padEnd(12)} ${spread(each[name])}`);
console.log(`whole next turns a second: ${spread(turnsEach)}, each ${(steps / (ROUNDS * kept.length)).toFixed(1)} keys played`);
