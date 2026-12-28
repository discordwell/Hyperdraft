// What one group of ships takes from each of the five players of three.ts, without whole runs: how a ship that asks for something is measured.
//
//   node players/asks.ts --gather ships.jsonl [--runs 24] [--seed 1] [--workers 3] [--seconds 280]
//   node players/asks.ts ringDoorPolicy,ringLidAndScissors --from ships.jsonl [--act 2] [--fights 24] [--who TWO] [--only none,known]
//                        [--add bigLoudOne,hatStand] [--turns 3] [--try '{"KINDS.bouncer.n.least":14}'] [--workers 3] [--seconds 280]
//
// The first line plays the runs and keeps what each player came with to every fight of acts 2 and 3: its hands, people and containers. The second lets each
// of them fight the groups named with that, with all its blood, and says what blood it took and how often the fight was lost (a lost one took all, and 25 more).
// `--add`: the player without parts fights once more with each of these in its first hand, in place of a Palm: which parts answer the ship.
// Those are set against a Palm fight by fight, for one fight differs from the next far more than one part from another.

import { appendFileSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { isMainThread, parentPort, Worker, workerData } from "node:worker_threads";
import { book } from "../content/index.ts";
import { WORTH } from "../fight/players.ts";
import type { FightSetup } from "../rules/fight-door.ts";
import { groupOn } from "../rules/reckon.ts";
import { added, fight } from "./bench.ts";
import { HABITS } from "./captain.ts";
import type { Fighter } from "./fighter.ts";
import { columns } from "./table.ts";
import { one, WHO, type Who } from "./three.ts";
import { tryOut } from "./try.ts";

type Came = { readonly who: Who; readonly run: number; readonly x: FightSetup };
type Fought = { readonly row: string; readonly group: string; /** The how manieth ship of that player. */ readonly at: number; readonly took: number; readonly won: boolean; readonly turns: number; /** Hull the ships lost, by what took it (`HURT`). */ readonly by: Readonly<Record<string, number>> };
type Gather = { readonly asks: "gather"; readonly todo: readonly (readonly [Who, number])[]; readonly until: number };
type Count = { readonly asks: "count"; readonly todo: readonly { readonly row: string; readonly add: string | null; readonly group: string; readonly at: number; readonly came: Came }[]; readonly who: Fighter; readonly tried: string; readonly until: number };

const SUNK = 25;
/** What hurt a ship, by the first letter of who did it. */
const HURT: Readonly<Record<string, string>> = { h: "squeeze", c: "containers", k: "wrecks", f: "ships", a: "hits" };

function gather(job: Gather): void {
  const door = book.door as { start: typeof book.door.start }, { start } = door;
  for (const [who, run] of job.todo) {
    if (Date.now() > job.until) return;
    door.start = (x) => { if (x.act > 1 && x.rank === "fight") parentPort?.postMessage({ who, run, x: structuredClone(x) } satisfies Came); return start(x); };
    one(who, run, "hard", "QUICK");
    door.start = start;
  }
}
/** What she came with then, before these ships. */
function before(x: FightSetup, group: string): FightSetup {
  const { arrives: _, back: __, ...rest } = x, dealt = book.groups[group];
  if (!dealt) throw new Error(`there is no group "${group}"`);
  const g = groupOn(dealt, x.difficulty ?? "regular");
  return { ...rest, group, rank: g.rank, foes: g.foes, ...(g.arrives === undefined ? {} : { arrives: g.arrives }), blood: x.bloodMax };
}
function count(job: Count): void {
  tryOut(job.tried);
  // What a container is worth in a fight is a run's to say (run.ts, `pilot`), and stays so for the whole process: here it is the same for everybody.
  (WORTH as { crate: number }).crate = HABITS.crate;
  const door = book.door as { step: typeof book.door.step }, { step } = door;
  let by: Record<string, number> = {};
  door.step = (s, a) => {
    const r = step(s, a);
    for (const e of r.events as readonly { readonly t?: string; readonly by?: string; readonly n?: number }[]) if (e.t === "hurt") { const what = HURT[String(e.by)[0] as string] ?? "rest"; by[what] = (by[what] ?? 0) + (e.n ?? 0); }
    return r;
  };
  for (const { row, add, group, at, came } of job.todo) {
    if (Date.now() > job.until) return;
    by = {};
    const x = before(came.x, group), f = fight(add === null ? x : added(x, add, 1), job.who, add !== null);
    parentPort?.postMessage({ row, group, at, took: x.blood - f.blood + (f.won ? 0 : SUNK), won: f.won, turns: f.turns, by } satisfies Fought);
  }
}

const flag = (name: string, or: string): string => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? or : (process.argv[i + 1] ?? or); };
const mean = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
const off = (xs: readonly number[]): number => { const m = mean(xs); return Math.sqrt(xs.reduce((n, x) => n + (x - m) ** 2, 0) / Math.max(1, xs.length) / Math.max(1, xs.length - 1)); };
/** Every worker takes every so manieth of what is to do. */
async function share<J extends { readonly todo: readonly unknown[] }, R>(job: J, workers: number, each: (r: R) => void): Promise<void> {
  await Promise.all(Array.from({ length: workers }, (_, i) => new Promise<void>((good, bad) => {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: { ...job, todo: job.todo.filter((__, j) => j % workers === i) } });
    w.on("message", each);
    w.once("error", bad);
    w.once("exit", () => good());
  })));
}

const mine = workerData as Gather | Count | null;
if (!isMainThread && mine && "asks" in mine) mine.asks === "gather" ? gather(mine) : count(mine);
else if (import.meta.main && isMainThread) {
  const workers = Number(flag("workers", "3")), until = Date.now() + Number(flag("seconds", "280")) * 1000, only = flag("only", WHO.join(",")).split(",") as Who[];
  const to = flag("gather", "");
  if (to !== "") {
    const [runs, seed] = [Number(flag("runs", "24")), Number(flag("seed", "1"))];
    const todo = Array.from({ length: runs }, (_, i) => only.map((who) => [who, seed + i] as const)).flat();
    let n = 0;
    await share<Gather, Came>({ asks: "gather", todo, until }, workers, (r) => { n++; appendFileSync(to, `${JSON.stringify(r)}\n`); });
    console.log(`${n} ships`);
  } else {
    const groups = (process.argv[2] ?? "").split(",").filter(Boolean), act = Number(flag("act", "2")), most = Number(flag("fights", "24")), adds = flag("add", "").split(",").filter(Boolean);
    const came = readFileSync(flag("from", ""), "utf8").trim().split("\n").map((l) => JSON.parse(l) as Came).filter((c) => c.x.act === act);
    // One of each run first, then a second of each.
    const some = (who: Who): Came[] => { const nth = new Map<number, number>(); return came.filter((c) => c.who === who).map((c) => { const k = nth.get(c.run) ?? 0; nth.set(c.run, k + 1); return { c, k }; }).sort((a, b) => a.k - b.k || a.c.run - b.c.run).slice(0, most).map((y) => y.c); };
    const rows = [...only.map((who) => ({ row: who as string, add: null as string | null, who })), ...(adds.length > 0 ? ["palm", ...adds] : []).map((id) => ({ row: `none + ${book.cards[id]?.name ?? id}`, add: id, who: "none" as Who }))];
    const todo = groups.flatMap((group) => rows.flatMap(({ row, add, who }) => some(who).map((c, at) => ({ row, add, group, at, came: c })))).sort((a, b) => a.at - b.at);
    const all: Fought[] = [];
    const head = flag("who", "TWO") as Fighter;
    await share<Count, Fought>({ asks: "count", todo, who: head, tried: flag("try", ""), until }, workers, (r) => void all.push(r));
    const cell = (of: readonly Fought[]): string => (of.length === 0 ? "-" : `${mean(of.map((f) => f.took)).toFixed(0)} ±${off(of.map((f) => f.took)).toFixed(0)} (${of.filter((f) => !f.won).length}/${of.length} lost, ${mean(of.map((f) => f.turns)).toFixed(1)} t)`);
    const plain = `none + ${book.cards["palm"]?.name}`;
    /** Against a Palm in the same place, fight by fight. */
    const saved = (row: string, g: string): string => { const of = all.filter((f) => f.row === row && f.group === g).flatMap((f) => { const p = all.find((q) => q.row === plain && q.group === g && q.at === f.at); return p ? [p.took - f.took] : []; }); return `${mean(of).toFixed(0)} ±${off(of).toFixed(0)}`; };
    const broke = (of: readonly Fought[]): string => { const sum = (k: string): number => of.reduce((n, f) => n + (f.by[k] ?? 0), 0), every = [...new Set(of.flatMap((f) => Object.keys(f.by)))].sort((a, b) => sum(b) - sum(a)), total = every.reduce((n, k) => n + sum(k), 0); return every.slice(0, 4).map((k) => `${k} ${Math.round((100 * sum(k)) / Math.max(1, total))}`).join(", "); };
    console.log(`${all.length} of ${todo.length} fights, Hard, ${head}, act ${act}, begun with all her blood${flag("try", "") === "" ? "" : `, ${flag("try", "")}`}\n\n${columns([["blood it took", ...groups, "all"], ...rows.map(({ row }) => [row, ...groups.map((g) => cell(all.filter((f) => f.row === row && f.group === g))), cell(all.filter((f) => f.row === row))])])}\n\n${adds.length === 0 ? "" : `${columns([["blood it saves beside a Palm", ...groups], ...rows.filter((r) => r.add !== null && r.add !== "palm").map(({ row }) => [row.slice(7), ...groups.map((g) => saved(row, g))])])}\n\n`}${columns([["what broke them", ...groups], ...rows.map(({ row }) => [row, ...groups.map((g) => broke(all.filter((f) => f.row === row && f.group === g)))])])}`);
  }
}
