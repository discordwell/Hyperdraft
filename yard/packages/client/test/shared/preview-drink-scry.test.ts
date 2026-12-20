// The play preview (SPEC §6.4) runs the real step on a public sample and stops at the first reveal, saying what it
// stopped at ("then draws", "then scries").

import { describe, expect, it } from "vitest";
import { cardUid } from "@yard/core";
import { caseOf, gameWith, start, symbolsGoal } from "../../../content-noir/test/verify/helpers.ts";
import { previewAction } from "../../src/shared/preview/preview.ts";

const POST_CASE = caseOf("f6_post", { enemies: ["verify_post"] as never, steps: [{ key: "big", goals: [symbolsGoal(40, "boot", "lens", "lips", "key", "book")] as never }] });
const game = gameWith({ cases: [POST_CASE] });
const DECK = ["shot_of_rye", "jab", "jab", "duck", "snoop", "jab", "jab", "duck", "duck", "jab"];

describe("a scry in the play preview", () => {
  // Found with F6: a scry's cards come from the unseen pile, so the preview read every scry as a draw and its words said
  // "then draws" where the play stopped at a scry.
  it("Snoop's preview stops at its scry, not at a draw", () => {
    const snoop = { t: "play", card: cardUid(5), target: null } as const;
    expect(previewAction(game, start(game, { case: "f6_post", deck: DECK }), snoop)!.cut).toBe("scry");
  });
});
