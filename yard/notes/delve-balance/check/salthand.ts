// The check's measure of READ.md's change 2 as the page writes it (check.md): "From the Salt on, a fight's first hand
// holds every built thing in the deck (first hand 2 -> 3 in Acts 2 and 3)". The page measured only first hand 3 in
// every act. Whole runs by the strong player the page names (sim T2 at beam 60, ore priced 3 times, the forge raising
// Drive Home first, no card taken), Hard, the CONFIRM pool; the run is stepped under the game as built in Act 1 and
// under `tuning.mech.course.firstHand` = N from Act 2 on (a probe of a rule, not a game change). The player's own game
// follows the same switch.
//
//   node notes/delve-balance/check/salthand.ts --hand 3 --from-act 2 --from 0 --runs 200 --workers 2 --out <file.jsonl>
//   (--hand 2 is the game as built, through this same driver)
//
// Writes one JSON line a run in drive.ts's row shape (seed, result, fights [{c, won, hp0, hp1, works}]) so
// check/acts.py reads it. From yard/. Imports no reader's script.

import { writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import type { EncSim, Game, GameState } from "../../../packages/core/src/index.ts";
import { applyTuning, legalAction, newRun, observe, seed, step, tuningFaults } from "../../../packages/core/src/index.ts";
import { flat, hpAfterFight, makeBot, publicModel, seedsOf } from "../../../packages/sim/src/index.ts";
import { game as pack } from "../../../games/delve/content/index.ts";
import { courseValue } from "../../../games/delve/mechanics/course/value.ts";
import type { CourseState } from "../../../games/delve/mechanics/types.ts";

const FORGE = ["drive", "chisel", "mattock", "pick", "wall", "sledge", "fold", "dazzle", "brace"];
const kind = (card: string): string => card.replace(/^delve_/, "");
const ore3 = (g: Game): Game => ({ ...g, rules: { ...g.rules, mechanics: { ...g.rules.mechanics, defining: { ...g.rules.mechanics.defining, value: (es: EncSim, st: unknown) => courseValue(es, st as CourseState, 3) } } } });
function withHand(g: Game, n: number): Game {
  const t = { name: "hand", title: "hand", about: "hand", sets: { "tuning.mech.course.firstHand": n } };
  const f = tuningFaults(g.content, t);
  if (f.length > 0) throw new Error(f.join("; "));
  return { ...g, content: applyTuning(g.content, t) };
}
function forgeKey(s: GameState, keys: readonly string[]): string | null {
  const f = keys.filter((k) => k.startsWith("mech:course:raise:"));
  if (f.length === 0) return null;
  const rank = (k: string) => {
    const uid = Number(k.split(":").pop());
    const inst = s.run.deck[uid as never] as { card: string; tier: number };
    const i = FORGE.indexOf(kind(inst.card));
    return [i === -1 ? 1000 + keys.indexOf(k) : i, inst.tier, uid];
  };
  return [...f].sort((a, b) => {
    const x = rank(a), y = rank(b);
    return x[0]! - y[0]! || x[1]! - y[1]! || x[2]! - y[2]!;
  })[0]!;
}

type Fight = { c: string; won: boolean; hp0: number; hp1: number; works: number };
function playRun(runSeed: number, hand: number, fromAct: number): { seed: number; result: string; fights: Fight[] } {
  const early = pack;
  const late = hand === 2 ? pack : withHand(pack, hand);
  const bots = { early: makeBot(ore3(early), { bot: "t2", t2: { beam: 60 } } as never), late: makeBot(ore3(late), { bot: "t2", t2: { beam: 60 } } as never) };
  bots.early.reset();
  bots.late.reset();
  let state = newRun(early, { seed: seed(runSeed), difficulty: "hard" } as never);
  const fights: Fight[] = [];
  let cur: { c: string; hp0: number; works: number } | null = null;
  const openIf = (s: GameState) => {
    if (s.screen.screen === "encounter" && cur === null) cur = { c: kind(String(s.screen.enc.caseId)), hp0: s.run.hp, works: 0 };
  };
  openIf(state);
  for (let i = 0; i < 20000; i++) {
    if (state.screen.screen === "over") break;
    const lateNow = state.run.act >= fromAct;
    const g = lateNow ? late : early;
    const bot = lateNow ? bots.late : bots.early;
    const bg = ore3(g);
    if (cur !== null && (cur as { works: number }).works >= 60) {
      fights.push({ ...(cur as { c: string; hp0: number; works: number }), won: false, hp1: state.run.hp });
      return { seed: runSeed, result: "stalled", fights };
    }
    let key: string;
    if (state.screen.screen === "encounter") key = bot.decide(observe(bg, state), publicModel(bg, state)).key;
    else {
      const obs = observe(g, state);
      const keys = obs.legal.map((l) => l.key);
      const f = forgeKey(state, keys);
      key = f ?? (obs.screen.view === "reward" ? "skipCard" : bot.decide(observe(bg, state), publicModel(bg, state)).key);
    }
    const legal = legalAction(g, state, key);
    if (legal === null) throw new Error(`seed ${runSeed}: ${key} not legal`);
    const before = state;
    const r = step(g, state, legal.action, { events: true });
    if (!r.ok) throw new Error(`seed ${runSeed}: ${key} refused`);
    const ev = flat(r.events);
    if (cur !== null && legal.action.t === "endTurn") (cur as { works: number }).works++;
    const ended = ev.find((e) => e.e === "encounterEnded") as { result?: string } | undefined;
    if (ended !== undefined && cur !== null) {
      const won = ended.result === "victory";
      fights.push({ ...(cur as { c: string; hp0: number; works: number }), won, hp1: won ? hpAfterFight(ev, before.run.hp) : 0 });
      cur = null;
    }
    state = r.state;
    openIf(state);
  }
  const result = state.screen.screen === "over" ? (state.screen as { result: string }).result : "capped";
  return { seed: runSeed, result, fights };
}

type Job = { seeds: number[]; hand: number; fromAct: number };
if (!isMainThread && (workerData as { saltJob?: Job } | null)?.saltJob !== undefined) {
  const j = (workerData as { saltJob: Job }).saltJob;
  for (const s of j.seeds) parentPort!.postMessage(playRun(s, j.hand, j.fromAct));
  parentPort!.postMessage(null);
} else if (isMainThread && import.meta.main) {
  const { values } = parseArgs({ options: { hand: { type: "string", default: "3" }, "from-act": { type: "string", default: "2" }, from: { type: "string", default: "0" }, runs: { type: "string", default: "10" }, workers: { type: "string", default: "2" }, out: { type: "string" }, pool: { type: "string", default: "confirm" } } });
  const seeds = seedsOf(values.pool as never, Number(values.runs), Number(values.from));
  const workers = Math.min(2, Math.max(1, Number(values.workers)));
  const t0 = performance.now();
  const rows: ReturnType<typeof playRun>[] = [];
  const parts = Array.from({ length: workers }, (_, w) => seeds.filter((_, i) => i % workers === w));
  await Promise.all(parts.map((part) => new Promise<void>((res, rej) => {
    const w = new Worker(new URL(import.meta.url), { workerData: { saltJob: { seeds: part, hand: Number(values.hand), fromAct: Number(values["from-act"]) } } });
    w.on("message", (m: ReturnType<typeof playRun> | null) => (m === null ? (void w.terminate(), res()) : rows.push(m)));
    w.on("error", rej);
  })));
  rows.sort((a, b) => seeds.indexOf(a.seed) - seeds.indexOf(b.seed));
  writeFileSync(values.out!, rows.map((r) => JSON.stringify(r)).join("\n") + "\n");
  console.log(`${rows.length} runs, ${rows.filter((r) => r.result === "won").length} won; ${((performance.now() - t0) / 1000).toFixed(1)} s on ${workers} threads`);
}
