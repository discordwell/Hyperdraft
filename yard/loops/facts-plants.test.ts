// Where the facts step proves each kind of plant (loops/facts.ts `plantPlaces`). The second game's slice, 2026-12-09:
// a game with no pending choice failed its drawing loop on every choice plant ("no frame of the kind it needs"), so it
// could never pass. A kind a game never shows is carried by the fixture and named with why; never skipped, never failed
// for want of a frame; and the fixture itself, which must show every kind, carries nothing.

import { describe, expect, it } from "vitest";
import { plantPlaces } from "./facts.ts";

describe("where the facts step proves a plant", () => {
  it("proves on the game's own frames every kind it has", () => {
    expect(plantPlaces("game", "stub", { play: true, choice: true })).toEqual({ play: { on: "own" }, choice: { on: "own" } });
  });

  it("carries a kind the game has no frame of to the fixture, and says why", () => {
    const p = plantPlaces("game", "stub", { play: true, choice: false });
    expect(p.play).toEqual({ on: "own" });
    expect(p.choice).toEqual({ on: "reference", why: "no frame of game is a fight at rest with a pending choice and cards in reach" });
  });

  it("fails the fixture's own plants on a kind it lacks", () => {
    const p = plantPlaces("stub", "stub", { play: true, choice: false });
    expect(p.choice.on).toBe("none");
  });
});
