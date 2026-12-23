// Random player-phase turns from the noir content and part 4's vocabulary content, for the leaf's spend scoring
// (spend.test.ts) and T2's tree against brute force (search.soak.test.ts).

import type { CardDef, CardId, CaseId, Game, GameState } from "@yard/core";
import { legalActions, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { vocabGame } from "../../content-noir/test/verify/vocab-content.ts";
import { determinize, encounterState, rand, randomEncounterSetup, randomPolicy } from "../src/index.ts";

/** Cards whose spending does more than place symbols, or that change the spend: Both, Pocket, a Spent: text, a spend-limit change, a Fill on the optional step. */
export function taggedCards(game: Game): CardId[] {
  const tagged = (d: CardDef) =>
    d.type !== "junk" &&
    [d.base, d.upgraded].some(
      (f) => f.keywords.includes("both") || f.keywords.includes("pocket") || f.spent !== undefined || JSON.stringify(f.effect).includes('"spendLimit"') || JSON.stringify(f.effect).includes('"optional"'),
    );
  return Object.values(game.content.cards).filter(tagged).map((d) => d.id);
}

/** A player-phase state with no choice pending, a few random actions into a random encounter, or one of `inCase`; null if the encounter ended. */
export function randomTurn(game: Game, i: number, withTagged: boolean, inCase?: CaseId): GameState | null {
  const r = rand(31_000_000 + i);
  const drawn = randomEncounterSetup(game, r);
  const setup = inCase === undefined ? drawn : { ...drawn, caseId: inCase };
  const extra = withTagged ? taggedCards(game) : [];
  const deck = [...setup.deck];
  for (let k = 0; k < 3 && extra.length > 0; k++) deck.push({ card: extra[r.below(extra.length)]!, upgraded: r.chance(0.3) });
  let state = encounterState(game, { ...setup, deck }, 31_000_000 + i);
  const moves = r.below(10);
  for (let m = 0; m < moves && state.screen.screen === "encounter"; m++) {
    const res = step(game, state, randomPolicy(r, legalActions(game, state)).action, { events: false });
    if (!res.ok) throw new Error("rejected");
    state = res.state;
  }
  for (let guard = 0; guard < 40 && state.screen.screen === "encounter" && state.screen.enc.pending !== null; guard++) {
    const res = step(game, state, legalActions(game, state)[0]!.action, { events: false });
    if (!res.ok) throw new Error("rejected");
    state = res.state;
  }
  if (state.screen.screen !== "encounter" || state.screen.enc.pending !== null || state.screen.enc.outcome !== null) return null;
  return determinize(game, state, 99 + i);
}

export const games: readonly [string, Game][] = [
  ["noir", noir],
  ["vocabulary", vocabGame],
];

