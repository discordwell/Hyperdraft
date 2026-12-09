// X4c check: the fight screen of the scratch arm (games/x4cwon, fork won-fight's "told-comes") with an arrival told and
// the last foe low: what the room's lines say, then the winning Work typed, and what the screen and narration say after.
// Run from yard/ with the scratch game in place: node notes/x4c-check-tools/arm-screen.ts
import { cloneState, createLog, encSim, legalActions, observe, step } from "../../packages/core/src/index.ts";
import { actionNames, narrate, parseCommand, renderObservation } from "../../packages/protocol/src/index.ts";
import { game as pack } from "../../games/x4cwon/content/index.ts";
import { applySets } from "../../games/x4cwon/players/forks.ts";
import { fightStart } from "../../games/x4cwon/players/record.ts";
import { deckFor } from "../../games/x4cwon/players/decks.ts";
import { kindId } from "../../games/x4cwon/mechanics/course/kinds.ts";

for (const arm of ["cancels", "comes"] as const) {
  const game = arm === "cancels" ? pack : applySets(pack, { "tuning.mech.noise.wonFight": arm }, arm);
  const deck = deckFor("edge", "fell", 1).map((c) => ({ card: kindId(c.key) as never, tier: c.tier }));
  let s = fightStart(game, { caseId: "delve_fight_1" as never, deck, hp: 70, maxHp: 70, mech: null, seed: 11 });
  // A tell owed from an earlier Work, shown at this turn's start: one wolf told; every foe at 1 health but one.
  const es = encSim({ game, state: (s = cloneState(s)), log: createLog(false) });
  (es.enc.mech!["noise"] as { told: unknown[] }).told.push({ kind: "delve_wolf", level: 1, due: es.enc.turn + 1 });
  for (const e of es.enc.enemies) e.hp = 1;
  const obs = observe(game, s);
  const room = renderObservation(obs).split("\n").filter((l) => /Clear the room|The last of them|Something stirs|Noise:/.test(l));
  console.log(`== ${arm}: before the Work\n${room.join("\n")}`);
  const names = actionNames(obs);
  const pick = names.find((n) => /Mattock|Pick/.test(n.name) && n.legal.action.t === "endTurn")!;
  const parsed = parseCommand(pick.name, names, obs);
  if (!parsed.ok) throw new Error(parsed.error);
  const r = step(game, s, parsed.legal.action, { events: true });
  if (!r.ok) throw new Error("rejected");
  console.log(`> ${pick.name}\n${narrate(r.events, obs, observe(game, r.state)).map((l) => `> ${l}`).join("\n")}`);
  console.log(`after: ${r.state.screen.screen}${r.state.screen.screen === "encounter" ? `, ${r.state.screen.enc.enemies.length} standing, held ${JSON.stringify(r.state.screen.enc.held)}` : `, ${r.state.run.lastEncounter?.result}`}`);
  if (r.state.screen.screen === "encounter") console.log(renderObservation(observe(game, r.state)).split("\n").filter((l) => /Clear the room|The last of them|Enemies|Wolf/.test(l)).join("\n"));
  void legalActions;
}
