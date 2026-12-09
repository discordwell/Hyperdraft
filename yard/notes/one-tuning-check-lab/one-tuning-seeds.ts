// The one-tuning check's seed scan: the Grit player (one-tuning-player.ts) on Act 1, Hard, headless, for seeds a..b:
// how each ends, the Grit cards and powers it took, the elites it fought, the upgraded starters it played.
//   node e2e/one-tuning-seeds.ts 1 12
// Kept here as the check's record; it runs from packages/client/ (node e2e/one-tuning-seeds.ts 1 5).
import { newRun, observe, seed, step } from "@yard/core";
import type { GameState } from "@yard/core";
import { noir } from "@yard/content-noir";
import { GRIT, POWERS, GritPlayer, STARTERS, cardOf } from "./one-tuning-player.ts";

const [a, b] = process.argv.slice(2).map(Number) as [number, number];
for (let sd = a; sd <= b; sd++) {
  let state = newRun(noir, { seed: seed(sd), difficulty: "hard", coldOpen: "somebodys_been_in_her_room" as GameState["run"]["coldOpen"] });
  const p = new GritPlayer();
  const took: string[] = [];
  const elites: string[] = [];
  const ups = new Set<string>();
  let n = 0;
  for (; n < 3000; n++) {
    const obs = observe(noir, state);
    if (obs.screen.view === "over" || state.run.act !== 1) break;
    const { action } = p.next(state, obs);
    if (action.t === "takeCard" && (GRIT.includes(action.card) || POWERS.includes(action.card))) took.push(action.card);
    if (action.t === "play" && state.screen.screen === "encounter") {
      const c = (state.run.deck as Record<string, { card: string; tier?: number }>)[String(action.card)];
      if (c !== undefined && (c.tier ?? 0) > 0 && STARTERS.includes(c.card)) ups.add(c.card);
    }
    const before = state.screen.screen;
    const r = step(noir, state, action);
    if (!r.ok) throw new Error("refused");
    state = r.state;
    if (before !== "encounter" && state.screen.screen === "encounter" && state.screen.enc.tier === "elite") elites.push(`${state.run.day}:${state.screen.enc.caseId}`);
  }
  console.log(`seed ${sd}: ${state.screen.screen === "over" ? state.screen.result : `act ${state.run.act}`} day ${state.run.day} hp ${state.run.hp} actions ${n}; took ${took.join(",") || "-"}; elites ${elites.join(" ") || "-"}; upgraded starters played ${[...ups].join(",") || "-"}`);
}
