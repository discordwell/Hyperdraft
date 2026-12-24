// What staying in a fight that is won is worth: the same boards, won as soon as may be and won after so many turns more.
//
//   node players/stay.ts wisdomTooth,fishSlice [--boards 40] [--seed 1] [--acts 3] [--workers 4] [--seconds 600] [--rank hard] [--keep file.jsonl]
//
// The boards are those of runs in which she takes parts by chance (bench.ts), with the part on trial in her deck, or `arm:<kind>` in the
// place of her last arm; `palm` stands beside each as the control. TWO plays until one ship is left that is caught, or has half its hull. From there she stays: TWO again, to whom a turn costs nothing, and the ship
// that is left neither hurts by being there nor is worth breaking. At 0, 1, 2, 4, 6 and 10 turns TWO wins the fight from the board as it is, and what
// is kept is counted: blood (a wound still open as it is won costs nothing more), containers, wrecks, and what the part itself keeps (GOALS).

import { appendFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { isMainThread, parentPort, Worker, workerData } from "node:worker_threads";
import { KINDS } from "../content/foes.ts";
import { book } from "../content/index.ts";
import { SAVES } from "../content/worths.ts";
import type { Door } from "../fight/door.ts";
import { can, step } from "../fight/engine.ts";
import { GOAL, playOut, player, two, WORTH } from "../fight/players.ts";
import type { Arm, State } from "../fight/types.ts";
import type { FightSetup } from "../rules/fight-door.ts";
import { added, setups } from "./bench.ts";
import { columns } from "./table.ts";

const AT = [0, 1, 2, 4, 6, 10] as const;
const known = (book.door as Door).known;
const mine = (s: State): Arm | undefined => s.arms.find((a) => a.uid === "try0");
const saves = (a: Arm): number => SAVES[a.card]?.[a.way === null ? 0 : a.way === "metal" ? 2 : 1] ?? 0;
/** What a part keeps past the fight and `kept` does not see, in points of blood, as the board stands. Half of it while the fight goes on. */
const GOALS: Readonly<Record<string, (s: State) => number>> = {
  wisdomTooth: (s) => { const a = mine(s); return a?.card === "wisdomTooth" && a.on !== null ? 20 : 0; },
  "growingPains/own": (s) => { const a = mine(s); return a && a.card !== "growingPains" && a.on !== null ? 8 * saves(a) : 0; },
  neverLetGo: (s) => { const a = mine(s), x = s.things.find((t) => t.id === a?.on); return a?.on == null ? 0 : x !== undefined ? 4 + 0.3 * x.n : a.on[0] === "a" ? 5 : 0; },
  "neverLetGo/own": (s) => { let n = 0; for (let at = mine(s); at?.on != null && n < 6; at = s.arms.find((b) => b.id === at?.on)) n++; return 5 * n; },
};
const goalOf = (what: string, s: State): number => (s.over === "won" ? 1 : 0.5) * (GOALS[what]?.(s) ?? 0);

type Kept = { readonly v: number; readonly blood: number; readonly boxes: number; readonly wrecks: number; readonly goal: number };
type Board = { readonly what: string; readonly rank: string; readonly turn: number; readonly kind: string; readonly hull: number; /** One for each of AT; the last again where the ship broke before. */ readonly kept: readonly Kept[]; /** Turns stayed until the ship broke or she had to stop. */ readonly stayed: number };

const kept = (what: string, s: State): Kept => {
  const r = book.door.result(s);
  if (s.over !== "won") return { v: -60, blood: 0, boxes: 0, wrecks: 0, goal: 0 };
  const paid = r.earned.reduce((n, u) => n + (typeof u["n"] !== "number" ? 0 : u.v === "containers" ? u["n"] : u.v === "pay" ? -u["n"] : 0), 0), dark = r.earned.reduce((n, u) => n + (u.v === "lights" ? Number(u["n"]) : 0), 0);
  const { blood } = r, boxes = r.containers + paid, wrecks = r.wrecks.length, goal = goalOf(what, s);
  return { v: blood + WORTH.crate * boxes + WORTH.wreck * wrecks + goal + 3 * dark, blood, boxes, wrecks, goal };
};
const ships = (s: State): State["foes"] => s.foes.filter((f) => !KINDS[f.kind]?.meek);
const isLeft = (s: State): boolean => {
  const [f, more] = ships(s);
  return f !== undefined && more === undefined && (s.comes ?? []).length === 0 && (f.turns > 0 || f.hull <= (KINDS[f.kind]?.hull ?? 0) / 2);
};
/** A turn costs nothing, and the fight is not to be won. */
const STAYS = { turn: 0, foe: 0, hull: 0, idle: 0, hurry: 0, won: -300 };

function stays(x: FightSetup, what: string, seed: number): Board | null {
  GOAL.of = (s) => goalOf(what, s);
  let s = book.door.start(x) as State;
  const next = player(known, two, seed);
  while (s.over === null && !(s.did.length === 0 && isLeft(s))) {
    if (s.turn > 25) return null;
    const at = s.turn;
    do { const key = next(s); s = step(known, s, can(known, s, key) ? key : "end").state; } while (s.over === null && s.turn === at);
  }
  if (s.over !== null) return null;
  const turn = s.turn, [f] = ships(s), was = { ...WORTH }, out: Kept[] = [];
  let stayed = 0, mark = kept(what, playOut(known, s, two, seed + 1, turn + 25));
  out.push(mark);
  for (let t = 1; t <= 10; t++) {
    if (s.over === null) {
      Object.assign(WORTH, STAYS);
      const mind = player(known, two, seed + 10 + t), at = s.turn;
      try { while (s.over === null && s.turn === at) { const key = mind(s); s = step(known, s, can(known, s, key) ? key : "end").state; } } finally { Object.assign(WORTH, was); }
      stayed = t;
      if (s.over !== null) mark = kept(what, s);
    }
    if (!(AT as readonly number[]).includes(t)) continue;
    if (s.over === null) mark = kept(what, playOut(known, s, two, seed + 1, turn + 35));
    out.push(mark);
  }
  return { what, rank: x.rank, turn, kind: f?.kind ?? "", hull: f?.hull ?? 0, kept: out, stayed };
}

type Job = { readonly stay: true; readonly whats: readonly string[]; readonly first: number; readonly step: number; readonly acts: number; readonly rank: string; readonly boards: number; readonly until: number };
function work(job: Job): void {
  let made = 0;
  for (let seed = job.first; made < job.boards && Date.now() < job.until; seed += job.step)
    for (const x of setups(seed, job.acts).filter((y) => job.rank === "" || (job.rank === "hard" ? y.rank !== "fight" : y.rank === job.rank))) {
      if (made >= job.boards || Date.now() > job.until) break;
      const both = job.whats.map((what) => stays(what.startsWith("arm:") ? { ...x, arms: [...x.arms.slice(0, -1), what.slice(4)] } : added(x, what, 1), what, seed * 100 + made));
      made++;
      for (const b of both) if (b !== null) parentPort?.postMessage(b);
    }
  parentPort?.postMessage(null);
}

const mean = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
const give = (xs: readonly number[]): string => { const m = mean(xs); return `${m >= 0 ? "+" : ""}${m.toFixed(1)} ±${Math.sqrt(xs.reduce((n, x) => n + (x - m) ** 2, 0) / Math.max(1, xs.length) / Math.max(1, xs.length - 1)).toFixed(1)}`; };
export function sheet(tries: readonly string[], all: readonly Board[]): string {
  const rows = tries.map((what) => {
    // A fight that is lost if it is won at once is no fight that is won.
    const bs = all.filter((b) => b.what === what && (b.kept[0] as Kept).blood > 0), at = (b: Board, i: number): Kept => b.kept[i] as Kept;
    // Whoever plays as well as possible stays only where it pays, and knows when to stop: the best of the moments, board by board.
    const top = bs.map((b) => b.kept.reduce((p, k, i) => (k.v > at(b, p).v ? i : p), 0)), gains = (of: (k: Kept) => number): number[] => bs.map((b, j) => of(at(b, top[j] as number)) - of(at(b, 0)));
    return [what, `${bs.length}`, ...[1, 2, 3].map((i) => give(bs.map((b) => at(b, i).v - at(b, 0).v))), give(gains((k) => k.v)), `${Math.round(100 * mean(gains((k) => k.v).map((x) => Number(x > 0.5))))}%`, ...[(k: Kept) => k.blood, (k: Kept) => k.boxes, (k: Kept) => k.wrecks, (k: Kept) => k.goal].map((of) => mean(gains(of)).toFixed(2))];
  });
  return columns([["", "boards", "always 1 turn", "always 2", "always 4", "where it pays", "of the boards", "blood", "containers", "wrecks", "own"], ...rows]);
}

const flag = (name: string, or: string): string => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? or : (process.argv[i + 1] ?? or); };
if (!isMainThread && (workerData as Partial<Job> | null)?.stay) work(workerData as Job);
else if (import.meta.main && isMainThread) {
  const tries = (process.argv[2] ?? "").split(",").filter(Boolean), workers = Number(flag("workers", "4")), keep = flag("keep", ""), all: Board[] = [];
  await Promise.all(Array.from({ length: workers }, (_, i) => new Promise<void>((good, bad) => {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: { stay: true, whats: tries, first: Number(flag("seed", "1")) + i, step: workers, acts: Number(flag("acts", "3")), rank: flag("rank", ""), boards: Math.ceil(Number(flag("boards", "40")) / workers), until: Date.now() + Number(flag("seconds", "600")) * 1000 } satisfies Job });
    w.on("message", (b: Board | null) => { if (b === null) return good(); all.push(b); if (keep !== "") appendFileSync(keep, `${JSON.stringify(b)}\n`); });
    w.once("error", bad);
  })));
  console.log(sheet(tries, all));
}
