// Lab script (one-tuning, 2026-12-08): every card's archetype, rarity and type under extra loose, as JSON for the
// summaries, and the reward pool (the cards a reward can offer).
//   node notes/one-tuning-lab/card-meta.ts > card-meta.json
import { rewardCards } from "../../packages/core/src/run/rewards.ts";
import { dialGame } from "./games.ts";

const g = dialGame("xl");
const pool = new Set(rewardCards(g).map((c) => c.id as string));
const out: Record<string, { archetype: string; rarity: string; type: string; reward: boolean }> = {};
for (const [id, d] of Object.entries(g.content.cards)) {
  const c = d as { type: string; rarity?: string; archetype?: string };
  out[id] = { archetype: c.archetype ?? "junk", rarity: c.rarity ?? "junk", type: c.type, reward: pool.has(id) };
}
console.log(JSON.stringify(out));
