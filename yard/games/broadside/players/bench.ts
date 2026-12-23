// Fights that runs really met, played again from a whole hull by both players, in seconds: for trying a number.
//
//   node players/run.ts --wheel strong --habits careful --keep met.json
//   node players/bench.ts met.json [--each 12] [--wheels person,strong] [--act 1] [--rank boss] [--workers 6] [--try '{"K.REACH":3}']

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { isMainThread, parentPort, Worker, workerData } from "node:worker_threads";
import { loose, some } from "../../../packages/run/src/dice.ts";
import type { Rank } from "../../../packages/run/src/types.ts";
import { columns, fightOut, type Met } from "./table.ts";
import { tryOut } from "./try.ts";
import type { Wheel } from "./wheel.ts";

type Job = { readonly fights: readonly { readonly met: Met; readonly wheel: Wheel; readonly seed: number }[]; readonly tried: string };
type Went = { readonly wheel: Wheel; readonly act: number; readonly rank: Rank; readonly group: string; readonly share: number; readonly turns: number; readonly won: boolean };

const flag = (name: string, or: string): string => {
  const i = process.argv.indexOf(`--${name}`);
  return i < 0 ? or : (process.argv[i + 1] ?? or);
};

if (!isMainThread) {
  const job = workerData as Job;
  tryOut(job.tried);
  parentPort?.postMessage(job.fights.map(({ met, wheel, seed }): Went => {
    const w = fightOut({ ...met, hull: met.hullMax, seed }, wheel);
    return { wheel, act: met.act, rank: met.rank, group: met.group, share: w.lost / met.hullMax, turns: w.turns, won: w.won };
  }));
} else {
  const all = JSON.parse(readFileSync(process.argv[2] as string, "utf8")) as Met[];
  const wheels = flag("wheels", "person,strong").split(",") as Wheel[];
  const each = Number(flag("each", "12"));
  const only = flag("act", "");
  const rankOnly = flag("rank", "");
  const d = loose(1);
  const kinds = [1, 2, 3].filter((a) => only === "" || a === Number(only)).flatMap((act) => (["fight", "hard", "boss"] as const).filter((r) => rankOnly === "" || r === rankOnly).map((rank) => ({ act, rank })));
  const fights = kinds.flatMap(({ act, rank }, k) => some(d, all.filter((m) => m.act === act && m.rank === rank), each).flatMap((met, i) => wheels.map((wheel) => ({ met, wheel, seed: 1 + k * 1000 + i }))));
  const n = Number(flag("workers", "6"));
  const done = (await Promise.all(Array.from({ length: n }, (_, i) => new Promise<Went[]>((good, bad) => {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: { fights: fights.filter((_, j) => j % n === i), tried: flag("try", "") } satisfies Job });
    w.once("message", good);
    w.once("error", bad);
  })))).flat();
  const mean = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
  const cell = (xs: readonly Went[]): string => (xs.length === 0 ? "-" : `${Math.round(100 * mean(xs.map((x) => x.share)))}% in ${mean(xs.map((x) => x.turns)).toFixed(1)}${xs.some((x) => !x.won) ? `, dies ${Math.round(100 * mean(xs.map((x) => (x.won ? 0 : 1))))}%` : ""}`);
  console.log(columns([["of the hull, in turns", ...wheels], ...kinds.map(({ act, rank }) => [`Act ${act} ${rank}`, ...wheels.map((w) => cell(done.filter((x) => x.wheel === w && x.act === act && x.rank === rank)))])]));
}
