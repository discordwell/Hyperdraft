// What a card takes is what it said it would. A Crusher+ showing 0 took 8 Shell while Pay in Shell was out, and said nothing
// of it (the sixth newcomer, 2026-12-24): the Shell was reckoned after what made the card free was gone.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { legalActions, observe, step } from "../../../packages/core/src/index.ts";
import { begin, game } from "../players/things.ts";

const enc = (state: GameState) => {
  if (state.screen.screen !== "encounter") throw new Error("the fight is over");
  return state.screen.enc;
};
function act(state: GameState, does: string, energy = 9): GameState {
  enc(state).player.energy = energy;
  const [verb, what] = does.split(" ");
  const found = legalActions(game, state).find(({ action: a }) => (verb === "moult" ? a.t === "mech" : verb === "end" ? a.t === "endTurn" : a.t === "play" && state.run.deck[a.card]?.card === (what as never)));
  if (found === undefined) throw new Error(`cannot ${does}`);
  const done = step(game, state, found.action);
  if (!done.ok) throw new Error(`refused: ${does}`);
  return done.state;
}
/** What a card in her hand says it takes: energy at its corner, and Shell in its words. */
function told(state: GameState, card: string): { readonly energy: number; readonly shell: number } {
  const obs = observe(game, state);
  if (obs.screen.view !== "encounter") throw new Error("no fight");
  const at = obs.screen.hand.find((h) => state.run.deck[h.uid]?.card === (card as never))!;
  return { energy: at.cost!, shell: Number(/Costs (\d+) Shell/.exec(JSON.stringify(at))?.[1] ?? 0) };
}

const WAYS: Readonly<Record<string, { readonly relics?: readonly string[]; readonly jars?: readonly string[]; readonly hand?: string; readonly rest?: string; readonly does: readonly string[] }>> = {
  "with nothing else": { does: [] },
  "after a moult": { does: ["moult"] },
  "after a moult with Oil for New Joints": { relics: ["oil"], does: ["moult"] },
  "while Soft with Nothing in the Way+": { hand: "teneral+", does: ["play teneral", "moult"] },
  "drawn by an Ammonia Rag": { jars: ["ammonia"], hand: "", rest: "crusher+ crusher+ crusher+ crusher+ crusher+ crusher+ crusher+ crusher+", does: ["play jar_ammonia"] },
  "back by the Robber's Thumb": { relics: ["thumb"], does: ["play crusher", "end"] },
  "for a limb with the Nippers": { relics: ["nippers"], does: [] },
  "as the first attack with Quick Hook": { relics: ["gaff"], does: [] },
  "with the Sledgehammer": { relics: ["sledge"], does: [] },
  "with the Sledgehammer after a moult with Oil for New Joints": { relics: ["oil", "sledge"], does: ["moult"] },
};
describe("with Pay in Shell out, a card takes the energy and the Shell it says", () => {
  for (const [name, way] of Object.entries(WAYS)) {
    for (const energy of [0, 1, 2, 3]) {
      for (const worn of [0, 20]) {
        it(`Crusher+ ${name}, ${energy} energy, ${worn} Shell`, () => {
          const state = ["play pay", ...way.does].reduce((s, d) => act(s, d), begin("t_post", `${way.rest === undefined ? "crusher+ " : ""}pay ${way.hand ?? ""} plate`.replace(/ +/g, " "), way.relics ?? [], way.jars ?? [], 70, way.rest));
          const e = enc(state);
          e.player.block = worn;
          e.player.energy = energy;
          const says = told(state, "crusher");
          if (says.energy > energy) return;
          const after = enc(act(state, "play crusher", energy));
          expect({ energy: energy - after.player.energy, shell: worn - after.player.block }).toEqual(says);
        });
      }
    }
  }
});
