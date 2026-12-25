import type { Game, GameState } from "@yard/core";
import { caseId, legalAction, observe, playCard, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { expect, it } from "vitest";
import { encounterState, makeBot, publicModel, simIn } from "../src/index.ts";
import { lastingValue } from "../src/lasting.ts";

/** The cards the turn-search bot plays in the fight's first turn. */
function opens(game: Game, start: GameState): string[] {
  const bot = makeBot(game, { bot: "t2" }), played: string[] = [];
  let s = start;
  while (s.screen.screen === "encounter" && s.screen.enc.turn === 1) {
    const { action } = legalAction(game, s, bot.decide(observe(game, s), publicModel(game, s)).key)!;
    if (action.t === "play") played.push(s.run.deck[action.card]!.card);
    const r = step(game, s, action, { events: false });
    if (!r.ok) throw new Error("refused");
    s = r.state;
  }
  return played;
}

// 25 December 2026: the room counted a paper lent for the fight like one that stays, so the search did not see that
// it is counted there, priced it itself at some 300 health, and no player ever signed.
it("a paper signed at Captain Royce is priced by his room alone, and a player who reads it signs for what lies on the drawer", () => {
  const night = (): GameState => encounterState(noir, { caseId: caseId("captain_royce"), difficulty: "hard", soured: false, deck: Array.from({ length: 12 }, () => ({ card: "duck" as never, upgraded: false })), relics: [], flags: [], hp: 60 }, 7);
  const es = simIn(noir, night());
  playCard(es, es.enc.piles.hand.find((h) => es.run.deck[h.uid]!.card === "sign_it")!.uid, null);
  expect(Object.values(es.run.deck).filter((c) => c.card === "signed_statement").map((c) => c.lifetime)).toEqual(["run"]);
  expect(lastingValue(es)).toBe(0);
  expect(opens(noir, night())).toContain("sign_it");
});
