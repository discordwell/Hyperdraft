// trace5.ts --fight N --deck kind@tier,... [--seed S] [--hp H] [--beam B] [--hard]: one fight of the pack played alone
// by the reference player (T2, the modules' value) on the scratch copy's rule (T3R5_COURSE), each Work told in the
// engine's own lines. T3 r5 draft-1's example fight; nothing here is the game's code.
import { parseArgs } from "node:util";
import type { CardId, CaseId, Difficulty } from "../packages/core/src/index.ts";
import { legalAction, observe, step } from "../packages/core/src/index.ts";
import { makeBot, publicModel } from "../packages/sim/src/index.ts";
import { narrate } from "../packages/protocol/src/narrate.ts";
import { game } from "../games/delve/content/index.ts";
import { fightId } from "../games/delve/content/fights.ts";
import { fightStart } from "../games/delve/players/record.ts";

const { values } = parseArgs({ options: { fight: { type: "string", default: "1" }, deck: { type: "string" }, seed: { type: "string", default: "1" }, hp: { type: "string", default: "70" }, beam: { type: "string", default: "60" }, hard: { type: "boolean", default: false } } });
const deck = values.deck!.split(",").map((x) => {
  const [k, t] = x.split("@");
  return { card: `delve_${k}` as CardId, tier: Number(t ?? 1) };
});
const hp = Number(values.hp);
const bot = makeBot(game, { bot: "t2", t2: { beam: Number(values.beam) } } as never);
bot.reset();
let state = fightStart(game, { caseId: fightId(Number(values.fight)) as CaseId, deck, hp, maxHp: hp, mech: null, seed: Number(values.seed), difficulty: (values.hard ? "hard" : "regular") as Difficulty });
for (let i = 0; i < 400 && state.screen.screen === "encounter"; i++) {
  const obs = observe(game, state);
  const key = bot.decide(obs, publicModel(game, state)).key;
  const legal = legalAction(game, state, key)!;
  const r = step(game, state, legal.action, { events: true });
  if (!r.ok) throw new Error(`${key} refused`);
  if (legal.action.t === "endTurn") {
    const enc = (state.screen as { enc: { turn: number; piles: { hand: { uid: number }[] } } }).enc;
    const hand = enc.piles.hand.map((h) => (state.run.deck[h.uid as never] as { card: string }).card.replace("delve_", "")).join(", ");
    console.log(`-- Turn ${enc.turn} (Wren ${state.run.hp}); hand: ${hand}`);
    for (const l of narrate(r.events as never, obs, observe(game, r.state))) console.log(`   ${l}`);
  }
  state = r.state;
}
console.log(`== ended on screen ${state.screen.screen}, Wren ${state.run.hp}`);
