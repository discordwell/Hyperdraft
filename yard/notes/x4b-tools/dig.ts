// X4b: does the searching player dig on the X4 check's delve cut once its modules state a value (finding 1)? Run from
// yard/, with the cut copied beside this folder (it imports core by a path three folders up):
//
//   mkdir -p notes/x4b-scratch-cut && cp -R notes/x4-check-tools/delve-cut/{content,mechanics,bible} notes/x4b-scratch-cut/
//   node notes/x4b-tools/dig.ts && rm -rf notes/x4b-scratch-cut
//
// At X4b's head: with no value, 0 ore dug in 10 t2 fights; with the values below, 30 ore, a dig in all 10. The sizes are
// read from the cut's rules as X4-contract.md says, not fitted.
import type { EventBlock, Game, GameState, Json, LogEntry, Mechanic } from "../../packages/core/src/index.ts";
import { caseId, legalAction, observe, step } from "../../packages/core/src/index.ts";
import { encounterState, makeBot, publicModel } from "../../packages/sim/src/index.ts";
import { game, STARTER } from "../x4b-scratch-cut/content/index.ts";

/** HP an ore is worth: 4 ore raise a card a tier (+3 a hit, slate to bluesilver), drawn about 12 times over the act's 25 turns left, at the leaf's 0.6 HP an enemy HP. */
const ORE = (3 * 12 * 0.6) / 4;
/** HP a told arrival costs: a Barrow Wight's claw, 5, for the two turns it stands; nothing once the fight is won. */
const ARRIVAL = 5 * 2;
const { defining: course, risk: noise } = game.rules.mechanics;
const valued: Game = {
  ...game,
  rules: {
    ...game.rules,
    mechanics: {
      defining: { ...course, value: (_es, s) => ORE * (s as { dug: number }).dug } as Mechanic,
      risk: { ...noise!, value: (es, s) => (es.enc.outcome === "victory" ? 0 : -ARRIVAL * (s as { told: Json[] }).told.length) } as Mechanic,
    },
  },
};
const flat = (xs: readonly LogEntry[]): LogEntry[] => xs.flatMap((x) => ("block" in x ? flat(x.children) : [x]));
function play(g: Game, key: string, runSeed: number): { dug: number; won: boolean; turns: number } {
  const setup = { caseId: caseId("delve_" + key), difficulty: "regular" as const, soured: false, deck: STARTER.map((k) => ({ card: ("delve_" + k) as never, upgraded: false })), relics: [], flags: [], hp: 60 };
  let s: GameState = encounterState(g, setup, runSeed);
  const bot = makeBot(g, { bot: "t2" });
  bot.reset();
  let dug = 0;
  for (let n = 0; s.screen.screen === "encounter" && n < 400; n++) {
    const d = bot.decide(observe(g, s), publicModel(g, s));
    const r = step(g, s, legalAction(g, s, d.key)!.action, { events: true });
    if (!r.ok) throw new Error("rejected");
    for (const e of flat(r.events as EventBlock[])) if ((e as { e: string }).e === "mech" && /^dug/.test((e as { ev: string }).ev)) dug += (e as { n: number }).n;
    s = r.state;
  }
  return { dug, won: s.run.lastEncounter?.result === "victory", turns: s.run.lastEncounter === null ? -1 : 0 };
}
for (const [name, g] of [["no value (X4)", game], ["value (X4b)", valued]] as const) {
  let dug = 0, digs = 0, wins = 0;
  for (const key of ["stone", "pack", "crow", "elite", "tor"]) for (const seed of [1, 2]) {
    const r = play(g, key, seed);
    dug += r.dug; digs += r.dug > 0 ? 1 : 0; wins += r.won ? 1 : 0;
  }
  console.log(`${name}: ore dug ${dug} in 10 t2 fights; fights with a dig ${digs}; won ${wins}`);
}
