// The greatest turns of whole runs beside the usual ones: what a turn takes off all heads, how many throws it had, and how many it sent home. A fight at the lift is
// left out, for there the lift takes them. `node games/put-it-down/players/great.ts [runs] [player] [hard|regular] [first seed] [given]`; `given`: keys (a `+` behind one
// that is tuned) and things that lie in the run from its first floor on, with commas, to read one row against another.

import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import type { Difficulty, RunState } from "../../../packages/run/src/index.ts";
import { type Mine, floorsUp, game } from "../content/index.ts";
import { ARTIFACTS } from "../content/artifacts.ts";
import { TO_AN_ACT } from "../content/says.ts";
import { isThing } from "../fight/beam.ts";
import { type Fight, readKey } from "../fight/door.ts";
import { crew } from "./run.ts";

type S = RunState<Mine>;
type Turn = { readonly run: number; readonly floor: number; readonly off: number; readonly throws: number; readonly home: number; readonly all: number; /** What all of them wanted together as the fight began. */ readonly floorful: number; readonly keys: readonly string[] };
type Told = { readonly turns: readonly Turn[]; readonly floor: number; readonly won: boolean; readonly has: readonly string[] };
const [runs, who, hard, first, given] = [Number(process.argv[2] ?? 96), (process.argv[3] ?? "knows") as keyof typeof crew, (process.argv[4] ?? "hard") as Difficulty, Number(process.argv[5] ?? 1), (process.argv[6] ?? "").split(",").filter((x) => x !== "")];
const HANDS = 4;
const fightOf = (s: S): Fight | null => (s.place.at === "fight" ? (s.place.fight as Fight | null) : null);
const wants = (f: Fight | null, uid: string): number => f?.who.find((w) => w.uid === uid)?.want ?? 0;

function run(seed: number): Told {
  const { rules } = game, next = crew[who](seed), turns: Turn[] = [];
  let s = rules.newRun({ seed, difficulty: hard });
  s = { ...s, deck: [...s.deck, ...given.filter((id) => !(id in ARTIFACTS)).map((id, i) => ({ uid: `g${i + 900}`, id: id.replace("+", ""), level: id.endsWith("+") ? 1 : 0 }))], artifacts: [...s.artifacts, ...given.filter((id) => id in ARTIFACTS).map((id) => ({ id, counts: {} }))] } as S;
  let floorful = 0, now = { off: 0, all: 0, throws: 0, home: 0, keys: [] as string[] };
  for (let n = 0; rules.ended(s) === null && n < 20_000; n++) {
    const was = fightOf(s), key = next(s), r = rules.step(s, key), floor = floorsUp(s);
    if (!r.ok) throw new Error(`seed ${seed}: ${r.why}`);
    s = r.state;
    if (was === null || was.lift !== null) continue;
    // The piano is down, and with the run all of them are gone: nobody was sent home.
    if (rules.ended(s) === "lost") break;
    if (now.all === 0) now.all = [...was.who, ...was.waits].reduce((n, w) => n + w.want, 0);
    if (was.turn === 1 && now.keys.length + now.off === 0) floorful = now.all;
    const is = fightOf(s), did = key.slice(2), does = readKey(did);
    for (const w of was.who) if (!isThing(w)) {
      const left = wants(is, w.uid);
      now.off += Math.max(0, w.want - left);
      if (left === 0 && !(is?.who.some((x) => x.uid === w.uid) ?? false)) now.home++;
    }
    if (does !== null) now.keys.push("uid" in does ? was.cards.find((c) => c.uid === does.uid)!.id : `${does.end === 0 ? "his" : "her"} ${does.to}`);
    if (does !== null && "end" in does && (is === null || is.thrown === true) && was.who.some((w) => !isThing(w) && (wants(is, w.uid) !== w.want || is?.who.find((x) => x.uid === w.uid)?.place !== w.place))) now.throws++;
    if (did === "end" || is === null) {
      turns.push({ run: seed, floor, ...now, floorful });
      now = { off: 0, all: 0, throws: 0, home: 0, keys: [] };
    }
  }
  return { turns, floor: floorsUp(s), won: rules.ended(s) === "won", has: s.deck.map((c) => c.id) };
}
const middle = (all: readonly number[]): number => ((s) => s[Math.floor(s.length / 2)] ?? 0)([...all].sort((a, b) => a - b));
const share = (n: number, of: number): string => `${Math.round((100 * n) / Math.max(1, of))}%`;

if (!isMainThread) {
  for (let i = workerData as number; i < runs; i += HANDS) parentPort!.postMessage(run(first + i));
} else {
  const all: Told[] = [];
  await Promise.all(Array.from({ length: Math.min(HANDS, runs) }, (_, i) => new Promise<void>((done, fail) => {
    new Worker(new URL(import.meta.url), { workerData: i, argv: process.argv.slice(2) }).on("message", (t: Told) => void all.push(t)).on("error", fail).on("exit", () => done());
  })));
  const turns = all.flatMap((t) => t.turns), usual = new Map([...new Set(turns.map((t) => t.floor))].map((floor) => [floor, middle(turns.filter((t) => t.floor === floor && t.off > 0).map((t) => t.off))]));
  const times = (t: Turn): number => t.off / Math.max(1, usual.get(t.floor)!), best = all.flatMap((r) => (r.turns.length === 0 ? [] : [r.turns.reduce((a, b) => (times(b) > times(a) ? b : a))]));
  console.log(`${who}, ${hard}, ${all.length} runs from ${first}${given.length > 0 ? `, with ${given.join(" and ")} from the first floor on` : ""}: past the lift ${share(all.filter((t) => t.floor > TO_AN_ACT).length, all.length)}, past the corner ${share(all.filter((t) => t.won).length, all.length)}`);
  console.log(`  the best turn of a run is ${middle(best.map(times)).toFixed(1)} times the usual one of its floor (a tenth of the runs ${([...best.map(times)].sort((a, b) => b - a)[Math.floor(best.length / 10)] ?? 0).toFixed(1)} or more, the most ${Math.max(...best.map(times)).toFixed(1)}); one of 2.5 times in ${share(best.filter((t) => times(t) >= 2.5).length, best.length)} of runs, of 4 times in ${share(best.filter((t) => times(t) >= 4).length, best.length)}`);
  console.log(`  of ${turns.length} turns three throws or more ${share(turns.filter((t) => t.throws > 2).length, turns.length)}, four or more ${share(turns.filter((t) => t.throws > 3).length, turns.length)}; three sent home or more ${share(turns.filter((t) => t.home > 2).length, turns.length)}; runs with four home in one turn ${share(all.filter((r) => r.turns.some((t) => t.home > 3)).length, all.length)}`);
  // The fights of the floors from the ninth on, where nobody goes home at the first idea.
  const high = turns.filter((t) => t.floor > 8), fights = new Set(high.map((t) => `${t.run} ${t.floor}`)), whole = new Set(high.filter((t) => t.off >= 0.75 * t.floorful && t.floorful > 0).map((t) => `${t.run} ${t.floor}`));
  console.log(`  from the ninth floor on one turn took three quarters of a floor in ${whole.size} of ${fights.size} fights (${share(whole.size, fights.size)}), in ${share(new Set([...whole].map((x) => x.split(" ")[0])).size, new Set([...fights].map((x) => x.split(" ")[0])).size)} of the runs that came there`);
  for (const t of [...best].sort((a, b) => times(b) - times(a)).slice(0, 4)) console.log(`  run ${t.run}, floor ${t.floor}: ${t.off} of ${t.all} off, ${times(t).toFixed(1)} times, ${t.throws} throws, ${t.home} home: ${t.keys.join(", ")}`);
}
