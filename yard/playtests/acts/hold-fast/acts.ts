// The whole reading of one build, with one command: the four answers for Hold Fast, as tables.
//
//   node acts.ts COMMIT|YARD [--minutes 10] [--workers 2] [--before COMMIT|YARD] [--out DIR]
//
// A commit is laid by build.ts; where there is no git, name the folder of a laid build. Every step has its share of the minutes
// and begins nothing new when they are over: the tables say how much was counted. The proof, the positions made by hand and the tables come
// on top, about three minutes more. The rows stay in DIR (runs.ts, turned.ts, ... read them), a new folder unless one is named.
// Given the same DIR again, with as many workers as one likes, the command plays only what is not there yet. It ends with 1 only
// when the counting itself is not true on this build (proof.ts) or a step could not be played; what the tables say is advice.

import { spawn } from "node:child_process";
import { appendFileSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { flag, lay } from "./build.ts";

const what = process.argv[2];
if (what === undefined || what.startsWith("--")) {
  console.error("node acts.ts COMMIT|YARD [--minutes 10] [--workers 2] [--before COMMIT|YARD] [--out DIR]");
  process.exit(2);
}
const began = Date.now(), yard = lay(what), name = basename(yard) === "yard" ? basename(dirname(yard)) : basename(yard), workers = Number(flag("workers", "2")), all = Number(flag("minutes", "10")) * 60;
const dir = flag("out", join(tmpdir(), `acts-hold-fast-${name}-${new Date(began).toISOString().slice(0, 19).replaceAll(":", "")}-${process.pid}`)), rows = join(dir, "rows"), file = join(dir, "tables.txt"), before = flag("before", "");
mkdirSync(rows, { recursive: true });
writeFileSync(file, "");
const say = (text: string): void => { console.log(text); appendFileSync(file, `${text}\n`); };
let failed = false;
const run = (tool: string, args: readonly string[]): Promise<{ out: string; code: number }> => new Promise((done) => {
  const child = spawn(process.execPath, ["--disable-warning=ExperimentalWarning", join(import.meta.dirname, tool), ...args], { stdio: ["ignore", "pipe", "pipe"] });
  let out = "";
  child.stdout.on("data", (x) => { out += x; });
  child.stderr.on("data", (x) => { out += x; });
  child.on("close", (code) => done({ out: out.trimEnd(), code: code ?? 1 }));
});
/** When the step that is played next should be over: the shares so far, and what the proof and the tables took between them. */
let due = Date.now();
/** The same tool in as many parts as there are workers, for a share of the time. A run that is under way is played to its end, which takes long on a busy machine: the next steps give that time back, each up to half of its own. */
async function play(tool: string, share: number, ...args: readonly string[]): Promise<void> {
  const from = Date.now();
  due += share * all * 1000;
  const seconds = Math.max(5, Math.round(Math.max((due - from) / 1000, (share * all) / 2)));
  const parts = await Promise.all(Array.from({ length: workers }, (_, i) => run(tool, [...(args[0] === "YARD2" ? [lay(before), ...args.slice(1)] : [yard, ...args]), "--part", `${i}/${workers}`, "--seconds", `${seconds}`])));
  for (const p of parts) if (p.code !== 0) { failed = true; say(`NOT PLAYED: ${tool} ${args.join(" ")}\n${p.out}`); }
  console.error(`${tool} ${args.slice(0, 4).join(" ")}: ${Math.round((Date.now() - from) / 1000)} s`);
}
const tell = async (title: string, tool: string, ...args: readonly string[]): Promise<void> => {
  const from = Date.now(), { out, code } = await run(tool, args);
  due += Date.now() - from;
  say(`\n${title}\n${out}${out.includes("\n") ? "" : "\nNothing was finished in the time there was: more --minutes, or a machine with less to do."}`);
  if (code !== 0) failed = true;
};

const at = (x: string): string => join(rows, x), fights = ["--fights", at("runs")];
say(`HOLD FAST, acts: build ${name}, Hard, cards by looks. An act is a hand used: a grab, a move, a pass, a throw, a hit or a use.`);
await tell("Is the counting true on this build?", "proof.ts", yard, "--runs", "4", "--who", "QUICK");
await play("runs.ts", 0.2, "--who", "TWO", "--seeds", "1001-1200", "--out", at("runs"));
await play("runs.ts", 0.05, "--who", "FAIR", "--seeds", "1001-1200", "--out", at("runs"));
await tell("1. TURN BY TURN, the strongest that plays whole runs and the game's own ordinary, attentive player", "turns.ts", at("runs"), "TWO-looks", "FAIR-looks");
await play("gap.ts", 0.03, ...fights, "--n", "300", "--out", at("gap"));
await tell("How much of the gap between them is acts: the same fights", "gap.ts", "--read", at("gap"), "FAIR");

await tell("2. FOR EACH THING. What each came to in the fights of whole runs, the first twenty-five", "things.ts", yard, "--held", at("runs"));
await play("without.ts", 0.18, ...fights, "--things", "top:8", "--n", "90", "--out", at("without"));
await play("offers.ts", 0.08, "--seeds", "5001-7000", "--out", at("offers"));
if (before !== "") await play("without.ts", 0.1, "YARD2", ...fights, "--things", "top:8", "--n", "90", "--out", at("before"));
await tell("The first eight of them, in the same fights with each and without it. A part is among the first three hands drawn here, so it comes to more than in whole runs", "things.ts", yard, at("without"), "--offers", at("offers"), "--least", "3", ...(before === "" ? [] : ["--before", at("before")]));

await play("runs.ts", 0.04, "--who", "QUICK", "--arm", "quick-release", "--seeds", "1001-1200", "--out", at("runs"));
await play("quick.ts", 0.08, ...fights, "--from", "QUICK-looks-quick-release", "--n", "300", "--out", at("quick"));
await tell("3. DOES THE STRONGEST PLAYER SEE IT? Quick Release in whole runs that have it", "quick.ts", "--read", at("quick"));
await tell("The same in positions made by hand", "quick.ts", yard, "--made");

await play("turned.ts", 0.2, "--who", "QUICK", "--arms", "base,home-never,aboard-nobody,graveyard-none,signal-leave,quiet-leave", "--seeds", "1001-1400", "--out", at("turned"));
await play("forced.ts", 0.08, ...fights, "--n", "200", "--out", at("forced"));
await tell("4. WHAT IS ALWAYS DONE, or never", "always.ts", at("runs"), "TWO-looks");
await tell("The other answer, in whole runs from the same starts", "turned.ts", "--read", at("turned"), "QUICK");
await tell("The other answer, in the same fights", "forced.ts", "--read", at("forced"), "TWO");
say(`\n${Math.round((Date.now() - began) / 1000)} seconds, ${workers} at a time. Tables: ${file}. Rows: ${rows}`);
process.exitCode = failed ? 1 : 0;
