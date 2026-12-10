// count.ts [--set path=value ...] [--seeds N] [--difficulty hard|regular]: Drive Home's fires in each run's first fight
// (the bare starter, the reference player), each as a multiple of its size at the tier it fired at, as the r3 referee
// counted them: the next "takes N" after a "Drive Home fires" line, over M at the tier the line names.
import { parseArgs } from "node:util";
import type { TuningValue } from "../packages/core/src/index.ts";
import { legalAction, newRun, observe, seed, step } from "../packages/core/src/index.ts";
import { flat, makeBot, publicModel, seedsOf } from "../packages/sim/src/index.ts";
import { game as pack } from "../games/delve/content/index.ts";
import { applySets } from "../games/delve/players/forks.ts";
import { courseTuning } from "../games/delve/mechanics/course/tuning.ts";

const { values } = parseArgs({ options: { set: { type: "string", multiple: true, default: [] }, seeds: { type: "string", default: "200" }, difficulty: { type: "string", default: "hard" } } });
const sets: Record<string, TuningValue> = {};
for (const s of values.set ?? []) { const i = s.indexOf("="); const v = s.slice(i + 1); sets[s.slice(0, i)] = v === "true" || v === "false" ? v === "true" : Number.isNaN(Number(v)) ? v : Number(v); }
const game = applySets(pack, sets, "count");
const t = courseTuning(game);
const TIERS = ["bare", "slate", "bluesilver", "salt-iron", "roots-metal"];
const mAt = (name: string | undefined, start: number): number => { const i = name === undefined ? start : TIERS.indexOf(name); return i < 0 ? NaN : t.magnitude[i]!; };
const hist: Record<string, number> = {};
let fires = 0, sum = 0, won = 0, works = 0;
const pool = seedsOf("dev", Number(values.seeds), 0);
for (const runSeed of pool) {
  const bot = makeBot(game as never, { bot: "t2" } as never); bot.reset();
  let state = newRun(game, { seed: seed(runSeed), difficulty: values.difficulty } as never);
  let m = NaN;
  for (let i = 0; i < 400 && state.screen.screen === "encounter"; i++) {
    const key = bot.decide(observe(game, state), publicModel(game, state)).key;
    const legal = legalAction(game, state, key)!;
    const r = step(game, state, legal.action, { events: true });
    if (!r.ok) throw new Error("refused");
    if (legal.action.t === "endTurn") works++;
    for (const e of flat(r.events as never) as { e: string; ev?: string; told?: string; target?: { unit: string }; amount?: number; result?: string }[]) {
      if (e.e === "mech" && e.ev === "fired") { const x = /^Block \d+: (.+?) fires(?: again)?(?:.*?, at ([a-z-]+))?\./.exec(e.told ?? ""); m = x !== null && x[1] === "Drive Home" ? mAt(x[2], game.content.tuning.starterTier ?? 0) : NaN; }
      else if (e.e === "hit" && e.target?.unit === "enemy" && !Number.isNaN(m)) { const k = Math.round((e.amount ?? 0) / m); hist[String(k)] = (hist[String(k)] ?? 0) + 1; fires++; sum += (e.amount ?? 0) / m; m = NaN; }
      else if (e.e === "encounterEnded" && e.result === "victory") won++;
    }
    state = r.state;
  }
}
console.log(JSON.stringify({ sets, seeds: pool.length, fires, mean: +(sum / Math.max(1, fires)).toFixed(2), hist, won, works }));
