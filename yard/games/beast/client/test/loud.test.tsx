// LN731 (owner, 2026-12-21), the check LN739 gives the acts round: "inconsistency in loudness ... Sometimes you want to
// play cards and you don't want to put people in the pen." Loud and Quiet each do one job a player can say in a
// sentence, and a card held shows, before the play, what its noise will do now: each thing it sends into the cage is
// marked on its line (cage.tsx `ThingLine`, "Runs into your cage"), and the play does just that (turn.tsx `previewsOf`).
// Held over the whole pack, at either face, with every D-Class one point from its nerve, so that any noise at all
// shows. This round changes no card's upgrade (LN732 to LN735 are the tuning stages').

import { describe, expect, it } from "vitest";
import client from "../index.tsx";

describe("Loud and Quiet (LN731)", () => {
  it("each do one job, said in one sentence", () => {
    const kw = client.words.keywords!;
    for (const [word, line] of [["Loud", kw["Loud"]!], ["Quiet", kw["Quiet"]!]] as const) {
      // One sentence: one full stop, at its end.
      expect(line.match(/[.!?]/g), word).toEqual(["."]);
      expect(line.endsWith("."), word).toBe(true);
      // Its one job is Fright: it names no other number of the game.
      expect(line, word).toMatch(/\bfright/i);
      expect(line, word).not.toMatch(/\b(Hype|Block|bars?|draws?|health|prize|push|panic)\b/i);
    }
  });
});
