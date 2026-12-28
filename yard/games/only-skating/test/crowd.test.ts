// The last fight's crowd, which waits for her call before a card is played.

import { expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { fight } from "../content/keys.ts";
import { PARK } from "../content/park.ts";
import { act, endTurn, fightOf, plantHand } from "./helpers/fight.ts";
import { standing, tricksFor, viewOf } from "./helpers/spots.ts";
import { keysOf } from "./helpers/stops.ts";

const DECK = ["kickflip", "ollie", "ollie", "three_sixty"];
const asks = (parts: readonly string[] = []): GameState => plantHand(game, fightOf(game, fight(PARK), DECK, { act: 4, asks: true, parts }), DECK);

// Regression (2026-12-23, a player's film): RIDE ON could be pressed while they asked, and their turn was played behind the question.
it("nothing ends the turn before she has answered, over a line that stands already too", () => {
  for (const s of [asks(), tricksFor(asks(), [[9, "flip"]])]) {
    expect(keysOf(s).filter((k) => !k.startsWith("mech:line:call:"))).toEqual([]);
    for (const end of ["ride", `land:${standing(s)[0]!.uid}`]) expect(() => endTurn(game, s, end)).toThrow();
    const called = act(game, s, "mech:line:call:spin").state;
    expect([viewOf(called).crowd!.called, keysOf(called).some((k) => k.startsWith("play:")), keysOf(called).includes("endTurn:ride")]).toEqual(["spin", true, true]);
  }
});

// Regression (2026-12-23, a fresh player): under Locals Only an Ollie is a trick of the place's own kind, and the page counted none of them.
it("the page counts a plain card as a trick of the park's own kind under Locals Only", () => {
  const tricks = (s: GameState) => Object.fromEntries(viewOf(s).crowd!.asks!.map((x) => [x.kind, x.tricks]));
  const was = tricks(asks()), own = viewOf(asks()).spot.kinds[0]!;
  expect(tricks(asks(["locals_only"]))).toEqual({ ...was, [own]: was[own]! + 2 });
});
