// Does a choice that is said to cost 10 of a hundred runs really lose ten more of them?
//
//   node scripts/school/road/proof.ts [--who knows,keen,genre,blind] [--each 60] [--only dear] [--what road,card] [--runs 24] [--cores 2]
//
// Takes decisions out of measured runs (measure.ts --bots) that are said to have cost much, and as many whose choice was
// another than the best but is said to have cost next to nothing, and plays each on to the real end of the run, once after
// the choice that was made and once after the better one, in the same deals. The measure asks the judge at the next map;
// this looks at who won. The player that goes on here thinks wider than the one the judge was fitted on and wins more.

import { spawn } from "node:child_process";
import { appendFileSync, existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { lots } from "./gather.ts";
import { HOME, decisions, mean, read } from "./measure.ts";
import type { Decision, Measured, Played } from "./measure.ts";
import { act, dealt, fighting, fought, goOn, over, quick, wise, won } from "./yard.ts";
import type { Key, State } from "./yard.ts";

/** Whether the run is won after `line`, in deal `n`. */
function toTheEnd({ at, what }: Decision, line: readonly Key[], n: number): number {
  const think = (s: State) => quick(s, 8, 60), s = dealt(at, n), next = what === "fight" ? fought(s, line, think) : line.reduce(act, s);
  return Number(won(what === "fight" && fighting(next) ? next : goOn(next, over, wise, think)));
}

type Job = { file: string; i: number; what: string; said: number; line: Key[] };
type Proved = Job & { real: number; runs: number };

function jobs(who: readonly string[], each: number, only: string, what: string): Job[] {
  const all = readdirSync(join(HOME, "bots")).filter((f) => f.endsWith(".cost.json") && who.includes(f.split("-")[0]!)).sort().flatMap((f) =>
    read<Measured>(join(HOME, "bots", f)).rows.flatMap((r) => (r.better === "" || r.best < 5 || r.best > 95 ? [] : [{ file: f.replace(".cost", ""), i: r.i, what: r.what, said: r.cost, line: r.line }])));
  const lot = lots(7), mixed = all.map((j) => ({ j, by: lot() })).sort((a, b) => a.by - b.by).map((x) => x.j).filter((j) => what === "" || what.split(",").includes(j.what));
  // Of the dear ones as many out of fights as between them: the two go by other parts of the measure.
  const dear = mixed.filter((j) => j.said >= 4), cheap = only === "dear" ? [] : mixed.filter((j) => Math.abs(j.said) < 0.5);
  return [dear, cheap].flatMap((some) => [true, false].flatMap((fight) => some.filter((j) => (j.what === "fight") === fight).slice(0, each / 2)));
}

const args = process.argv.slice(2), flag = (name: string, or: string): string => { const i = args.indexOf(`--${name}`); return i < 0 ? or : args[i + 1]!; };
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = flag("out", join(HOME, "proof.jsonl")), part = flag("part", ""), chosen = jobs(flag("who", "knows,keen,genre,blind").split(","), Number(flag("each", "60")), flag("only", ""), flag("what", "")), many = Number(flag("runs", "24"));
  const there = () => (existsSync(out) ? readFileSync(out, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l) as Proved) : []);
  if (part !== "") {
    const [k, of] = part.split("/").map(Number) as [number, number], done = new Set(there().map((p) => `${p.file} ${p.i}`));
    for (const [n, j] of chosen.entries()) {
      if (n % of !== k || done.has(`${j.file} ${j.i}`)) continue;
      const d = decisions(read<Played>(join(HOME, "bots", j.file))).all[j.i]!;
      const real = mean(Array.from({ length: many }, (_, n) => toTheEnd(d, j.line, 5000 + n) - toTheEnd(d, d.line, 5000 + n)));
      appendFileSync(out, `${JSON.stringify({ ...j, real: 100 * real, runs: many } satisfies Proved)}\n`);
    }
  } else {
    const cores = Number(flag("cores", "2"));
    await Promise.all(Array.from({ length: cores }, (_, k) => new Promise<void>((done) => spawn(process.execPath, [fileURLToPath(import.meta.url), ...args, "--part", `${k}/${cores}`], { stdio: "inherit" }).on("close", () => done()))));
    const rows = there(), say = (name: string, these: Proved[]) => {
      if (these.length < 2) return;
      const m = mean(these.map((r) => r.real)), off = 1.96 * Math.sqrt(these.reduce((n, r) => n + (r.real - m) ** 2, 0) / (these.length - 1) / these.length);
      console.log(`${name}: ${these.length} decisions, said ${mean(these.map((r) => r.said)).toFixed(1)}; played to the end ${m.toFixed(1)} +-${off.toFixed(1)} runs of 100`);
    };
    const kinds = [...new Set(rows.map((r) => r.what))].sort(), all: [string, (r: Proved) => boolean][] = [["all", () => true], ["in fights", (r) => r.what === "fight"], ["between fights", (r) => r.what !== "fight"], ...kinds.filter((k) => k !== "fight").map((k): [string, (r: Proved) => boolean] => [`  ${k}`, (r) => r.what === k])];
    for (const [name, those] of all) for (const [kind, test] of [["4 and more", (r: Proved) => r.said >= 4], ["nothing", (r: Proved) => r.said < 4]] as const) say(`${name}, said to cost ${kind}`, rows.filter((r) => those(r) && test(r)));
  }
}
