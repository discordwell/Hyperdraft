// trace.ts SEED [--difficulty regular|hard] [--set path=value ...]: the run's first fight, played by the reference
// player (the engine's searching player with the modules' value), each Work with the engine's own lines.
import { parseArgs } from "node:util";
import type { TuningValue } from "../packages/core/src/index.ts";
import { legalAction, newRun, observe, seed, step } from "../packages/core/src/index.ts";
import { makeBot, publicModel } from "../packages/sim/src/index.ts";
import { narrate } from "../packages/protocol/src/narrate.ts";
import { game as pack } from "../games/delve/content/index.ts";
import { applySets } from "../games/delve/players/forks.ts";

const { values, positionals } = parseArgs({ allowPositionals: true, options: { set: { type: "string", multiple: true, default: [] }, difficulty: { type: "string", default: "regular" } } });
const sets: Record<string, TuningValue> = {};
for (const s of values.set ?? []) {
  const i = s.indexOf("=");
  const v = s.slice(i + 1);
  sets[s.slice(0, i)] = v === "true" || v === "false" ? v === "true" : Number.isNaN(Number(v)) ? v : Number(v);
}
const game = applySets(pack, sets, "trace");
const bot = makeBot(game as never, { bot: "t2" } as never);
bot.reset();
let state = newRun(game, { seed: seed(Number(positionals[0])), difficulty: values.difficulty } as never);
for (let i = 0; i < 200 && state.screen.screen === "encounter"; i++) {
  const obs = observe(game, state);
  const key = bot.decide(obs, publicModel(game, state)).key;
  const legal = legalAction(game, state, key)!;
  const r = step(game, state, legal.action, { events: true });
  if (!r.ok) throw new Error(`${key} refused`);
  if (legal.action.t === "endTurn") {
    const hand = (state.screen as { enc: { piles: { hand: { uid: number }[] } } }).enc.piles.hand.map((h) => (state.run.deck[h.uid as never] as { card: string }).card.replace("delve_", "")).join(", ");
    console.log(`-- Work (Wren ${state.run.hp}); hand: ${hand}`);
    for (const l of narrate(r.events as never, obs, observe(game, r.state))) console.log(`   ${l}`);
  }
  state = r.state;
}
console.log(`== ended on screen ${state.screen.screen}, Wren ${state.run.hp}`);
