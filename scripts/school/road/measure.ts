// What each decision of a run cost: the share of runs it gave away against the best choice there.
//
//   node scripts/school/road/measure.ts RUN [--cores 2]                      every finished run of the learners in ~/hands/school/road/RUN that has not been measured
//   node scripts/school/road/measure.ts --bots knows,genre,lot --runs 12     the same scale for our own players (--regular is the level, seeds from 1)
//
// A run is stood up again from its moves. A decision in a fight is what was done between two things that could not be
// foreseen: a turn, or the part of one up to a card that was drawn, and the rest from there. Between fights each page is one:
// a card taken or left, a road, a thing bought, a rest. At each, every choice there is (in a fight: what players of four
// tempers would do) and the one that was made are played on by the quick player from the same page, with all that it hides
// dealt anew, in the same deals for every choice: a fight to its end, a choice between fights to the next time the map lies
// open. There the judge says how often such a run is won. The best is looked for in one set of deals; what it and the
// learner's own are worth is counted in another, or the best of many noisy numbers looks better than it is.

import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { judge } from "./judge.ts";
import { lots } from "./gather.ts";
import { KNOWS, QUICK, YARD, act, core, dealt, endless, fighting, fought, game, goOn, legal, onTheMap, over, quick, sim, start, think, turnedUp, won } from "./yard.ts";
import type { Key, Level, State } from "./yard.ts";

export const HOME = join(process.env.SCHOOL ?? join(homedir(), "hands/school"), "road");
/** A run as it is kept: enough to stand it up again. */
export type Played = { who: string; seed: number; level: Level; keys: Key[] };
export type What = "fight" | "card" | "relic" | "road" | "shop" | "rest" | "upgrade" | "event" | "other";
export type Decision = { at: State; what: What; line: Key[] };
/** `cost` in runs of 100, with `off` its 95% margin; `best` and `own` what the two are worth; `ways` how many there were. */
export type Row = { /** Which of the run's decisions. */ i: number; act: number; day: number; turn: number | null; what: What; cost: number; off: number; best: number; own: number; ways: number; did: string; better: string; /** The better one by its keys. */ line: Key[] };

const shopping = (s: State): boolean => s.screen.screen === "fence";
const KIND: [RegExp, What][] = [[/^(takeCard|skipCard)/, "card"], [/^(takeRelic|leaveRelic)/, "relic"], [/^travel/, "road"], [/^offDuty/, "rest"], [/^(upgrade|finishStudy)/, "upgrade"], [/^mech/, "event"]];
const whatOf = (key: Key): What => KIND.find(([like]) => like.test(key))?.[1] ?? "other";

/** The decisions of a run, in order, and the state it ended in. All that is done in one visit to a shop is one. */
export function decisions({ seed, level, keys }: Played): { all: Decision[]; end: State } {
  const all: Decision[] = [];
  let s = start(seed, level), line: Key[] = [], began = s;
  for (const key of keys) {
    const next = act(s, key);
    if (line.length === 0) began = s;
    line.push(key);
    const done = fighting(s) ? key.startsWith("endTurn") || !fighting(next) || turnedUp(s, key) : !(shopping(s) && shopping(next));
    if (done) { all.push({ at: began, what: fighting(s) ? "fight" : shopping(s) ? "shop" : whatOf(key), line }); line = []; }
    s = next;
  }
  return { all, end: s };
}

// ── what there was to choose ─────────────────────────────────────────────────
const TEMPERS = (turn: number) => [KNOWS, { ...QUICK, moults: false }, { ...QUICK, at: turn }];

/** The ways to play this turn that are worth a look: the quick player's, twice, and those of the game's own with the moult left to it, forbidden and called for. */
function lines(s: State): Key[][] {
  const thought = TEMPERS(s.screen.enc.turn).map((m) => think(game, sim.publicModel(game, s), m).map(core.actionKey) as Key[]);
  return [quick(s), quick(s, 8, 60), ...thought];
}

/** Every choice of a page, two of a kind once. */
function choices(s: State): Key[][] {
  const named = (key: Key): string => { const [t, uid] = key.split(":"), c = t === "removeCard" || t === "upgrade" ? s.run.deck[Number(uid)] : undefined; return c === undefined ? key : `${t} ${c.card}${c.tier}`; };
  return [...new Map(legal(s).map((k) => [named(k), [k]])).values()];
}

/** The best there is to do in a shop, thing after thing, as each of the judges would shop; and to walk by. */
function visits(s: State): Key[][] {
  const out: Key[][] = [["leaveFence"]];
  for (const by of [0, 1] as const) {
    let line: Key[] = [], best = judge(act(s, "leaveFence"))[by], at = s;
    for (;;) {
      const next = choices(at).flatMap(([k]) => { const to = act(at, k!); return shopping(to) ? [{ k: k!, to, worth: judge(act(to, "leaveFence"))[by] }] : []; }).sort((a, b) => b.worth - a.worth);
      for (const n of next.slice(0, 2)) out.push([...line, n.k, "leaveFence"]);
      if (next.length === 0 || next[0]!.worth <= best) break;
      [line, at, best] = [[...line, next[0]!.k], next[0]!.to, next[0]!.worth];
    }
  }
  return out;
}

/** The same thing done, in whatever order. */
const sameness = (s: State, line: readonly Key[]): string => line.map((k) => { const uid = /^(?:play|removeCard|upgrade):(\d+)(.*)$/.exec(k), c = uid === null ? undefined : s.run.deck[Number(uid[1])]; return c === undefined ? k : `${c.card}${c.tier}${uid![2]}`; }).sort().join(" ");

// ── what a choice is worth ───────────────────────────────────────────────────
/** The share of runs won after `line`, in deal `n`, as each of the two judges says it: played on as the head of this file says. */
export function worth({ at, what }: Decision, line: readonly Key[], n: number): readonly [number, number] {
  let s = dealt(at, n);
  s = what === "fight" ? fought(s, line) : line.reduce(act, s);
  if (!fighting(s) || what !== "fight") s = goOn(s, onTheMap);
  return fighting(s) ? [0, 0] : judge(s);
}

type Tried = { line: Key[]; got: (readonly [number, number])[] };
/** Deals for each choice as the best is looked for, then for the best three and the learner's own, then to count in. */
const DEALS: Record<"fight" | "road" | "page", [number, number, number]> = { fight: [6, 10, 24], road: [8, 12, 32], page: [2, 2, 6] };
const COUNTED = 1000;
export const mean = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0) / xs.length;

/** What `d` cost; null where there was nothing to choose. */
export function weighed(d: Decision, i = 0): Row | null {
  if (legal(d.at).length < 2) return null;
  const { run, screen } = d.at, [first, more, count] = DEALS[d.what === "fight" ? "fight" : d.what === "road" ? "road" : "page"];
  const mine: Tried = { line: d.line, got: [] }, all = new Map<string, Tried>([[sameness(d.at, d.line), mine]]);
  for (const line of d.what === "fight" ? lines(d.at) : d.what === "shop" ? visits(d.at) : choices(d.at)) { const k = sameness(d.at, line); if (!all.has(k)) all.set(k, { line, got: [] }); }
  const play = (which: Iterable<Tried>, from: number, to: number) => { for (const w of which) for (let n = from; n < to; n++) w.got.push(worth(d, w.line, n)); };
  const by = (w: Tried, judge: 0 | 1) => mean(w.got.map((x) => x[judge])), best = (some: Iterable<Tried>, judge: 0 | 1) => [...some].sort((a, b) => by(b, judge) - by(a, judge));
  const row = (cost: number, off: number, best: number, its: number, better: Tried | null): Row => ({
    i, act: run.act, day: run.day, turn: d.what === "fight" ? screen.enc.turn : null, what: d.what, cost: 100 * cost, off: 100 * off, best: 100 * best, own: 100 * its, ways: all.size, did: told(d.at, d.line), better: better === null ? "" : told(d.at, better.line), line: better === null ? [] : better.line,
  });
  const mineIs = () => (by(mine, 0) + by(mine, 1)) / 2;
  play(all.values(), 1, 1 + first);
  const ranked = best(all.values(), 0);
  if (all.size === 1 || by(ranked[0]!, 0) - by(ranked.at(-1)!, 0) < 0.002) return row(0, 0, mineIs(), mineIs(), null);
  const some = new Set([...ranked.slice(0, 3), ...best(all.values(), 1).slice(0, 2), mine]);
  play(some, 1 + first, 1 + first + more);
  // What the one judge likes best, counted by the other, and the other way round.
  const liked = ([0, 1] as const).map((judge) => best(some, judge)[0]!);
  if (liked.every((w) => w === mine)) return row(0, 0, mineIs(), mineIs(), null);
  const counted = new Map([...new Set([...liked, mine])].map((w) => [w, Array.from({ length: count }, (_, n) => worth(d, w.line, COUNTED + n))]));
  const at = (w: Tried, judge: 0 | 1, n: number) => counted.get(w)![n]![judge], tops = Array.from({ length: count }, (_, n) => (at(liked[0]!, 1, n) + at(liked[1]!, 0, n)) / 2), its = Array.from({ length: count }, (_, n) => (at(mine, 1, n) + at(mine, 0, n)) / 2);
  const apart = tops.map((x, n) => x - its[n]!), cost = mean(apart);
  return row(cost, 1.96 * Math.sqrt(apart.reduce((n, x) => n + (x - cost) ** 2, 0) / count / (count - 1)), mean(tops), mean(its), liked.find((w) => w !== mine)!);
}

/** A line in words: cards by their names. */
function told(s: State, line: readonly Key[]): string {
  const names = new Map<string, string>(core.observe(game, s).legal.map((l: any) => [l.key, l.key]));
  return line.map((k) => { const m = /^(play|removeCard|upgrade|takeCard|buyCard|takeRelic|buyRelic):([^:]+)(.*)$/.exec(k); if (m === null) return names.get(k) ?? k; const c = s.run.deck[Number(m[2])]; const id = c?.card ?? m[2]; return `${m[1]} ${game.content.cards[id]?.name ?? game.content.relics[id]?.name ?? id}${c?.tier > 0 ? "+" : ""}${m[3]}`; }).join("; ");
}

export type Measured = { who: string; seed: number; won: boolean; act: number; day: number; seconds: number; rows: Row[] };
export function measured(p: Played): Measured {
  const from = process.cpuUsage(), { all, end } = decisions(p), rows = all.flatMap((d, i) => weighed(d, i) ?? []), spent = process.cpuUsage(from);
  return { who: p.who, seed: p.seed, won: won(end), act: end.run.act, day: end.run.day, seconds: Math.round((spent.user + spent.system) / 1e6), rows };
}

// ── our own players ──────────────────────────────────────────────────────────
/** A run of one of the game's own players (games/moult/players/run.ts), or of one that picks by lot. */
async function botRun(who: string, n: number): Promise<Played> {
  const { seedsOf } = await import(join(YARD, "packages/sim/src/seeds.ts")), seed: number = seedsOf("confirm", n).at(-1);
  if (who === "genre") {
    const rows = readFileSync(join(HOME, "bots/genre.jsonl"), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)), row = rows.find((r) => r.seed === seed);
    if (row === undefined) throw new Error(`no run of the genre player on seed ${seed}: play-build.ts plays them (README.md)`);
    return { who, seed, level: "regular", keys: row.acts.keys };
  }
  const { PILOTS } = await import(join(YARD, "games/moult/players/run.ts")), pilot = who === "lot" ? null : PILOTS[who](), lot = lots(n), below = (k: number) => Math.floor(lot() * k), keys: Key[] = [];
  let s = start(seed, "regular");
  while (!over(s) && !endless(s)) {
    const o = core.observe(game, s), move = pilot === null ? o.legal[below(o.legal.length)].key : (fighting(s) ? pilot.fight : pilot.road)(game, s, o, below);
    const key: Key = typeof move === "string" ? move : core.actionKey(move);
    keys.push(key);
    s = act(s, key);
  }
  return { who, seed, level: "regular", keys };
}

export function write(path: string, what: unknown): void {
  writeFileSync(`${path}.half`, `${JSON.stringify(what)}\n`);
  renameSync(`${path}.half`, path);
}
export const read = <T>(path: string): T => JSON.parse(readFileSync(path, "utf8")) as T;

/** Everything there is to measure: where a run is kept, and where what it cost goes. */
async function todo(args: readonly string[]): Promise<[string, string][]> {
  const flag = (name: string, or: string): string => { const i = args.indexOf(`--${name}`); return i < 0 ? or : args[i + 1]!; }, bots = flag("bots", "");
  if (bots === "") {
    const run = join(HOME, args[0]!);
    return readdirSync(run, { withFileTypes: true }).filter((e) => e.isDirectory() && /-\d+$/.test(e.name)).flatMap((e) =>
      readdirSync(join(run, e.name)).filter((f) => /^\d+\.json$/.test(f)).map((f) => join(run, e.name, f)).filter((f) => read<{ over: boolean }>(f).over).map((f): [string, string] => [f, f.replace(/json$/, "cost.json")]));
  }
  const out = join(HOME, "bots");
  mkdirSync(out, { recursive: true });
  const all: [string, string][] = [];
  for (let n = 1; n <= Number(flag("runs", "12")); n++) for (const who of bots.split(",")) all.push([join(out, `${who}-${n}.json`), join(out, `${who}-${n}.cost.json`)]);
  return all;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2), at = args.indexOf("--part");
  if (at < 0) {
    const i = args.indexOf("--cores"), cores = i < 0 ? 2 : Number(args[i + 1]);
    await Promise.all(Array.from({ length: cores }, (_, k) => new Promise<void>((done) => spawn(process.execPath, [fileURLToPath(import.meta.url), ...args, "--part", `${k}/${cores}`], { stdio: "inherit" }).on("close", () => done()))));
  } else {
    const [k, of] = args[at + 1]!.split("/").map(Number) as [number, number];
    for (const [i, [from, to]] of (await todo(args)).entries()) {
      if (i % of !== k || existsSync(to)) continue;
      if (!existsSync(from)) { const [who = "", n = ""] = from.split("/").at(-1)!.replace(".json", "").split("-"); write(from, await botRun(who, Number(n))); }
      const m = measured(read<Played>(from));
      write(to, m);
      const open = m.rows.filter((r) => r.best >= 3 && r.best <= 97);
      console.log(`${from.split("/").slice(-2).join("/")}: ${m.won ? "won" : `lost at ${m.act}/${m.day}`}, ${m.rows.length} decisions, ${(mean(open.map((r) => r.cost)) || 0).toFixed(2)} of 100 an open one, ${m.seconds} s`);
    }
  }
}
