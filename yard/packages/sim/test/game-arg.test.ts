// Every sim command takes a game, `--game ID` read from its manifest, and never plays another in its place.

import { expect, it } from "vitest";
import { oneGame, parseFlags } from "../src/index.ts";

// 2026-12-07: a command plays the game it is told to, or refuses: one game, that there is, on both sides of a comparison.
it("a game there is not, two games in one command, and arms on two games are refused by name", () => {
  expect(() => parseFlags(["--game", "no-such-game"])).toThrow("no game 'no-such-game'");
  expect(() => parseFlags(["--game", "stub", "--bot", "t2", "--game", "probe"])).toThrow("--game is given twice: stub, probe");
  expect(() => oneGame([parseFlags([]), parseFlags(["--game", "stub"])])).toThrow("the arms play different games");
  expect(() => oneGame([parseFlags(["--game", "stub"]), parseFlags(["--game", "stub", "--hard"])])).not.toThrow();
});
