// X4c check: Stowe's mend as the screen forecasts it, at full health, 6 short of it, and 50 short, against what lands.
// Run from yard/: node notes/x4c-check-tools/mend-forecast.ts
import { cloneState, legalAction, observe, payloadsOf, step, encSim, createLog } from "../../packages/core/src/index.ts";
import type { GameState } from "../../packages/core/src/index.ts";
import { narrate, renderObservation } from "../../packages/protocol/src/index.ts";
import { encounterState } from "../../packages/sim/src/index.ts";
import { game } from "../../games/delve/content/index.ts";
import { fightId } from "../../games/delve/content/fights.ts";
import { KIT } from "../../games/delve/content/kit.ts";
import { STARTER, kindId } from "../../games/delve/mechanics/course/kinds.ts";

const deck = STARTER.map((k) => ({ card: kindId(k) as never, upgraded: true, tier: 1 }));
for (const short of [0, 6, 50]) {
  const s0 = encounterState(game, { caseId: fightId(20) as never, difficulty: "regular", soured: false, deck, relics: [], flags: [KIT.warmth, KIT.colour] as never, hp: 70 }, 7);
  const s: GameState = cloneState(s0);
  if (s.screen.screen !== "encounter") throw new Error("no fight");
  s.screen.enc.enemies[0]!.hp -= short;
  const obs = observe(game, s);
  if (obs.screen.view !== "encounter") throw new Error("no fight");
  const e = obs.screen.enemies[0]!;
  const parts = JSON.stringify(e.intent?.parts?.filter((p) => p.part === "mend"));
  const line = renderObservation(obs).split("\n").find((l) => l.includes("Aldous Stowe 1:"));
  const none = payloadsOf(game).none(encSim({ game, state: s, log: createLog(false) }));
  const r = step(game, s, legalAction(game, s, `endTurn:${none}`)!.action, { events: true });
  if (!r.ok) throw new Error("rejected");
  const told = narrate(r.events, obs, observe(game, r.state)).filter((l) => l.includes("mends"));
  console.log(`${short} short: part ${parts}\n  screen: ${line}\n  then: ${told.join(" | ")}`);
}
