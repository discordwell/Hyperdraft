// row.ts SEED "kind@block,kind@block" ["kind@block,..." ...] [--set ...]: lays the given rows, one a turn, on the run's first fight (Regular).
import { parseArgs } from "node:util";
import type { TuningValue } from "../packages/core/src/index.ts";
import { legalAction, newRun, observe, seed, step } from "../packages/core/src/index.ts";
import { narrate } from "../packages/protocol/src/narrate.ts";
import { game as pack } from "../games/delve/content/index.ts";
import { applySets } from "../games/delve/players/forks.ts";
const { values, positionals } = parseArgs({ allowPositionals: true, options: { set: { type: "string", multiple: true, default: [] } } });
const sets: Record<string, TuningValue> = {};
for (const s of values.set ?? []) { const i = s.indexOf("="); const v = s.slice(i + 1); sets[s.slice(0, i)] = v === "true" || v === "false" ? v === "true" : Number.isNaN(Number(v)) ? v : Number(v); }
const game = applySets(pack, sets, "row");
let state = newRun(game, { seed: seed(Number(positionals[0])), difficulty: "regular" } as never);
for (const rowSpec of positionals.slice(1)) {
  if (state.screen.screen !== "encounter") break;
  const hand = (state.screen as { enc: { piles: { hand: { uid: number }[] } } }).enc.piles.hand.map((h) => ({ uid: h.uid, kind: (state.run.deck[h.uid as never] as { card: string }).card.replace("delve_", "") }));
  const used = new Set<number>();
  const payload = rowSpec.split(",").filter(Boolean).map((x) => { const [k, b] = x.split("@"); const h = hand.find((c) => c.kind === k && !used.has(c.uid)); if (!h) throw new Error(`no ${k} in hand: ${hand.map((c) => c.kind).join(", ")}`); used.add(h.uid); return `${h.uid}@${Number(b) - 1}`; }).join(",");
  const obs = observe(game, state);
  const legal = legalAction(game, state, `endTurn:${payload}`);
  if (legal === null) throw new Error(`row ${rowSpec} is not legal`);
  const r = step(game, state, legal.action, { events: true });
  if (!r.ok) throw new Error("refused");
  console.log(`-- ${rowSpec} (Wren ${state.run.hp})`);
  for (const l of narrate(r.events as never, obs, observe(game, r.state))) console.log(`   ${l}`);
  state = r.state;
}
console.log(`== screen ${state.screen.screen}, Wren ${state.run.hp}`);
