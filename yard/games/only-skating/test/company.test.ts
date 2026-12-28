// The parts that eat her cards (mechanics/line/company.ts, chipper.ts): between them they leave her a deck that can still win a fight.

import { expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { legalActions } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { STARTER, fight } from "../content/keys.ts";
import { lineRunOf } from "../mechanics/state.ts";
import { act, edit, endTurn, fightOf, inHand, plantHand, play } from "./helpers/fight.ts";
import { standing } from "./helpers/spots.ts";

const deckOf = (s: GameState): string[] => Object.values(s.run.deck).map((c) => c.card as string);
const held = (deck: readonly string[], hand: readonly string[]): GameState => plantHand(game, fightOf(game, fight("a1-new-boots"), deck, { parts: ["can_of_worms", "wood_chipper"] }), hand);
/** The fight won with this hand: the first card fed to the Chipper, the others played and landed. */
function won(deck: readonly string[], fed: string, plays: readonly string[]): GameState {
  let s = held(deck, [...new Set([fed, ...plays])]);
  s = act(game, s, `mech:line:feed:${inHand(game, s, fed)[0]!}`).state;
  s = plays.reduce((x, k) => play(game, x, inHand(game, x, k)[0]!).state, edit(game, s, (es) => es.enc.enemies.forEach((e) => (e.hp = 1))));
  while (s.screen.screen === "encounter") s = endTurn(game, s, `land:${standing(s)[0]!.uid}`).state;
  return s;
}

// Regressions: a copy played first left the worms hungry, and the deck a card longer than each says (2026-12-22); the chipper had one of her last
// two cards that score and the worms the other, and nothing could be won from there on (2026-12-23).
it("the Wood Chipper and the Can of Worms take the one card that was fed, and never her last that scores", () => {
  const s = won([...STARTER, "five_forty"], "five_forty", ["five_forty", "ollie"]);
  expect([deckOf(s).sort(), lineRunOf(s.run)?.company?.meals.map((m) => m.card)]).toEqual([[...STARTER].sort(), ["five_forty"]]);
  expect(deckOf(won(["pebble", "ollie", "kickflip"], "kickflip", ["ollie"]))).toEqual(["pebble", "ollie"]);
  const last = held(["pebble", "kickflip"], ["kickflip"]);
  expect(legalActions(game, last).filter((l) => l.key.startsWith("mech:line:feed:"))).toEqual([]);
});
