// What bite.ts counted, in a few lines: how many runs are won, and act by act what a fight costs, when it is decided, what the boss had done by then and who did the work.
//   node games/make-them-work/players/bites.ts FILE.jsonl [...] [--short] [--who] [--seats]     --short: a line for each file; --who: whose hours they were; --seats: who sat in his row and who went home

import { readFileSync } from "node:fs";
import type { Bite, Bitten } from "./bite.ts";

const mean = (of: readonly number[]): number => of.reduce((a, b) => a + b, 0) / Math.max(1, of.length);
const mid = (of: readonly number[]): number => [...of].sort((a, b) => a - b)[of.length >> 1] ?? 0;
const share = (of: readonly boolean[]): number => Math.round((100 * of.filter(Boolean).length) / Math.max(1, of.length));
const sum = (of: Readonly<Record<string, number>>): number => Object.values(of).reduce((a, b) => a + b, 0);

export const hoursOf = (fs: readonly Bite[]): Readonly<Record<string, number>> => {
  const all: Record<string, number> = {};
  for (const f of fs) for (const d of f.days) for (const [who, n] of Object.entries(d.by)) all[who] = (all[who] ?? 0) + n;
  return all;
};
/** The share of all the hours that came from whoever did most, a card not counted. */
const best = (of: Readonly<Record<string, number>>): readonly [string, number] => ((x) => (x === undefined ? ["nobody", 0] : [x[0], x[1] / Math.max(1, sum(of))]))(Object.entries(of).filter(([who]) => who !== "card").sort((a, b) => b[1] - a[1])[0]) as readonly [string, number];
const lost = (f: Bite): number => f.from - f.to;
const pc = (n: number): string => `${Math.round(100 * n)}%`;
/** The first day on which a night would have won it before any card, or the day it was won. */
const sureDay = (f: Bite): number => ((i) => (i < 0 ? f.days.length : i) + 1)(f.days.findIndex((d) => d.sure));

const args = process.argv.slice(2), short = args.includes("--short"), whose = args.includes("--who"), seats = args.includes("--seats");
for (const file of args.filter((a) => !a.startsWith("--"))) {
  const all = readFileSync(file, "utf8").trim().split("\n").filter(Boolean).map((l) => JSON.parse(l) as Bitten), n = all.length, won = all.filter((r) => r.won).length;
  const past = [1, 2, 3].map((a) => share(all.map((r) => r.act > a || r.won))), most = all[0]?.most ?? 1;
  const runShare = all.map((r) => best(hoursOf(r.fights))), kinds: Record<string, number> = {};
  for (const [who] of runShare) kinds[who] = (kinds[who] ?? 0) + 1;
  const fights = all.flatMap((r) => r.fights), wins = fights.filter((f) => f.won);
  console.log(`${file.replace(/^.*\//, "").replace(".jsonl", "")}: ${Math.round((100 * won) / Math.max(1, n))} of 100 won (${n} runs, ±${Math.round(100 * 2 * Math.sqrt((won / n) * (1 - won / n) / n))}); past act 1, 2, 3: ${past.join(" ")}; patience ${most}; the best one does ${pc(mean(runShare.map((x) => x[1])))} of a run's hours (${Object.entries(kinds).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([w, k]) => `${w} ${k}`).join(", ")}); a fight costs ${mean(wins.map(lost)).toFixed(1)}, ${pc(mean(wins.map((f) => lost(f) / most)))}; nothing of it from the room in ${share(wins.map((f) => f.days.every((d) => d.room === 0)))} of 100`);
  if (seats) for (const act of [1, 2, 3, 4]) for (const boss of [false, true]) {
    const w = wins.filter((f) => f.act === act && (f.rank === "boss") === boss), day = (k: "noSeat" | "madeRoom" | "sent") => (f: Bite): number => f.days.reduce((x, d) => x + d[k], 0), some = (k: "noSeat" | "madeRoom" | "sent"): string => `${mean(w.map(day(k))).toFixed(1)} (in ${share(w.map((f) => day(k)(f) > 0))} of 100)`;
    if (w.length > 0) console.log(`  act ${act} ${boss ? "boss " : "other"} at its end ${mean(w.map((f) => f.days.at(-1)!.crew)).toFixed(1)} in the row, ${mean(w.map((f) => f.days.at(-1)!.theirs)).toFixed(1)} of them theirs (some in ${share(w.map((f) => f.days.at(-1)!.theirs > 0))} of 100); before the last day ${mean(w.map((f) => (f.days.at(-2)?.theirs ?? 0))).toFixed(1)}; signed and found no seat ${some("noSeat")}, an Intern made room ${some("madeRoom")}, sent home or sat on ${some("sent")}`);
  }
  if (short) continue;
  console.log("act kind   won    n | cost  of all  for his own / room / himself | lowest | days sure at best day | boss: never worked, works, took | best one | back, wasted");
  for (const act of [1, 2, 3, 4]) for (const rank of ["fight", "hard", "boss"]) {
    const of = fights.filter((f) => f.act === act && f.rank === rank), w = of.filter((f) => f.won);
    if (of.length === 0) continue;
    const bestDay = (f: Bite): number => Math.max(...f.days.map((d) => sum(d.by))) / Math.max(1, sum(hoursOf([f])));
    console.log(`${act}   ${rank.padEnd(5)} ${String(share(of.map((f) => f.won))).padStart(3)}% ${String(of.length).padStart(4)} | ${mean(w.map(lost)).toFixed(1).padStart(5)} ${pc(mean(w.map(lost)) / most).padStart(5)}   ${mean(w.map((f) => f.bore)).toFixed(1)} / ${mean(w.map((f) => f.days.reduce((k, d) => k + d.room, 0))).toFixed(1)} / ${mean(w.map((f) => f.days.reduce((k, d) => k + d.tired, 0))).toFixed(1)}`.padEnd(72)
      + `| ${pc(mean(w.map((f) => f.to / most)))} | ${mid(w.map((f) => f.days.length))} (${mean(w.map((f) => f.days.length)).toFixed(1)}), sure on ${mean(w.map(sureDay)).toFixed(1)}, ${pc(mean(w.map(bestDay)))} in one turn | ${share(w.map((f) => f.days.every((d) => d.topWorks === 0)))}%, ${mean(w.map((f) => f.days.reduce((k, d) => k + d.topWorks, 0))).toFixed(1)}, ${mean(w.map((f) => f.days.reduce((k, d) => k + d.top, 0))).toFixed(1)} | ${pc(mean(w.map((f) => best(hoursOf([f]))[1])))} | ${mean(w.filter((f) => f.rank !== "boss").map((f) => f.back)).toFixed(1)}, no use in ${share(w.map((f) => f.of < 8))}%`);
  }
  if (!whose) continue;
  const hours: Record<string, number[]> = {};
  for (const r of all) for (const [who, k] of Object.entries(hoursOf(r.fights))) (hours[who] ??= []).push(k / Math.max(1, sum(hoursOf(r.fights))));
  console.log(`  whose hours, share of a run on average: ${Object.entries(hours).map(([who, x]) => [who, x.reduce((a, b) => a + b, 0) / n] as const).sort((a, b) => b[1] - a[1]).slice(0, 14).map(([who, x]) => `${who} ${pc(x)}`).join(", ")}`);
}
