// What a part is worth beside a Palm in its place, twice: in a ship without the hands that feed it (feeds.ts), and with them.
//
//   node players/fed.ts boa,greenThumb/metal [--fights 120] [--who TWO] [--acts 3] [--rank fight] [--seed 1] [--workers 3] [--seconds 300] [--blood]
//
// Each fight is fought four times from the same seed: a Palm and the part, without its feeders and with them. The part is in her
// first hand. "Three turns" is what she has gained as the third turn ends (bench.ts, --turns). A part
// should say about 14 with its feeders, and nothing without. `--blood` fights each to its end as well.

import { fileURLToPath } from "node:url";
import { isMainThread, parentPort, Worker, workerData } from "node:worker_threads";
import { book } from "../content/index.ts";
import type { FightSetup } from "../rules/fight-door.ts";
import { added, fight, setups } from "./bench.ts";
import { FEEDS } from "./feeds.ts";
import type { Fighter } from "./fighter.ts";
import { columns } from "./table.ts";

type Job = { readonly fed: readonly string[]; readonly who: Fighter; readonly acts: number; readonly rank: string; readonly first: number; readonly step: number; readonly fights: number; readonly until: number; readonly blood: boolean };
/** What it did more than the Palm: what she gained in three turns, and blood saved. */
type Beside = { readonly gains: number; readonly blood: number };
type Row = { readonly part: string; readonly without: Beside; readonly with: Beside };

const partOf = (what: string): string => what.split("/")[0] as string;
const feedersOf = (what: string): readonly string[] => FEEDS[partOf(what)] ?? [];
const PLAIN = ["palm", "greatArm", "sling", "seam"];
/** Her ship with none of these hands, or with one of each, in the places of Palms first. */
function ship(x: FightSetup, feeders: readonly string[], has: boolean): FightSetup {
  const bare = x.deck.map((c) => (feeders.includes(c.id) ? { ...c, id: "palm", level: 0 as const, way: null } : c));
  if (!has) return { ...x, deck: bare };
  const out = bare.filter((c) => PLAIN.includes(c.id)).sort((a, b) => PLAIN.indexOf(a.id) - PLAIN.indexOf(b.id)).slice(0, feeders.length).map((c) => c.uid);
  return { ...x, deck: bare.map((c) => (out.includes(c.uid) ? { ...c, id: feeders[out.indexOf(c.uid)] as string, level: 0 as const, way: null } : c)) };
}
const SUNK = 25;
function beside(x: FightSetup, part: string, who: Fighter, blood: boolean): Beside {
  const gains = (id: string): number => fight(added(x, id, 1), who, true, 3, true).gains ?? 0;
  const left = (id: string): number => { const f = fight(added(x, id, 1), who, true); return f.blood - (f.won ? 0 : SUNK); };
  return { gains: gains(part) - gains("palm"), blood: blood ? left(part) - left("palm") : 0 };
}

function work(job: Job): void {
  let made = 0;
  for (let seed = job.first; made < job.fights && Date.now() < job.until; seed += job.step) for (const x of setups(seed, job.acts)) {
    if (job.rank !== "" && x.rank !== job.rank) continue;
    if (made >= job.fights || Date.now() > job.until) break;
    made++;
    for (const part of job.fed) {
      const feeders = feedersOf(part);
      parentPort?.postMessage({ part, without: beside(ship(x, feeders, false), part, job.who, job.blood), with: beside(ship(x, feeders, true), part, job.who, job.blood) } satisfies Row);
    }
  }
  parentPort?.postMessage(null);
}

const say = (xs: readonly number[]): string => {
  const m = xs.reduce((a, b) => a + b, 0) / xs.length;
  return `${m.toFixed(1)} ±${Math.sqrt(xs.reduce((n, x) => n + (x - m) ** 2, 0) / xs.length / Math.max(1, xs.length - 1)).toFixed(1)}`;
};
const flag = (name: string, or: string): string => {
  const i = process.argv.indexOf(`--${name}`);
  return i < 0 ? or : (process.argv[i + 1] ?? or);
};

if (!isMainThread && workerData && "fed" in (workerData as object)) work(workerData as Job);
else if (import.meta.main && isMainThread) {
  const fed = (process.argv[2] ?? "").split(",").filter(Boolean).flatMap((t) => (t === "all" ? Object.keys(FEEDS) : [t]));
  for (const t of fed) for (const id of [partOf(t), ...feedersOf(t)]) if (!book.cards[id]) throw new Error(`there is no part "${id}"`);
  for (const t of fed) if (feedersOf(t).length === 0) throw new Error(`feeds.ts does not say what feeds "${t}"`);
  const blood = process.argv.includes("--blood"), workers = Number(flag("workers", "3")), rows: Row[] = [];
  await Promise.all(Array.from({ length: workers }, (_, i) => new Promise<void>((good, bad) => {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: { fed, who: flag("who", "TWO") as Fighter, acts: Number(flag("acts", "3")), rank: flag("rank", "fight"), first: Number(flag("seed", "1")) + i, step: workers, fights: Math.ceil(Number(flag("fights", "120")) / workers), until: Date.now() + Number(flag("seconds", "300")) * 1000, blood: process.argv.includes("--blood") } satisfies Job });
    w.on("message", (r: Row | null) => { if (r === null) good(); else rows.push(r); });
    w.once("error", bad);
  })));
  const of = (part: string, side: "without" | "with", what: keyof Beside): string => say(rows.filter((r) => r.part === part).map((r) => r[side][what]));
  console.log(`${rows.length / fed.length} fights each, beside a Palm in the same place\n\n${columns([["", "three turns without", "with", ...(blood ? ["blood without", "blood with"] : [])], ...fed.map((p) => [book.cards[partOf(p)]?.name + p.slice(partOf(p).length), of(p, "without", "gains"), of(p, "with", "gains"), ...(blood ? [of(p, "without", "blood"), of(p, "with", "blood")] : [])])])}`);
}
