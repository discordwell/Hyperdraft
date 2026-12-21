// Every choice Beast's cards and trophies can make the engine wait on has a way to answer it on the page, in the text
// game and from the sim's players (harness/checks/page/choices.tsx). Regression (the owner, 2026-12-20, on the hosted
// build): Sneak Peek's look paused the fight, the fight page drew nothing to answer it, and the run waited for good.
// From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/choices.test.tsx

import { describe, expect, it } from "vitest";
import { choiceScreens } from "../../../../harness/checks/page/choices.tsx";
import { game } from "../../content/index.ts";
import client from "../index.tsx";

const out = choiceScreens(client, game);

describe("every choice Beast can wait on has an answer", () => {
  it("raises each choice its cards and trophies hold: the look, the put-back and the give-away", () => {
    expect(out.blind).toBeNull();
    expect(out.unreached).toEqual([]);
    expect(out.findings.map((f) => f.choice).sort()).toEqual(["exhaustFromHand", "scryPlace", "topdeck"]);
  });

  for (const f of out.findings) {
    it(`${f.choice} (${f.from}): the page draws a control for every answer`, () => expect(f.page, f.page.why).toEqual({ ok: "answers", why: expect.any(String) }));
    it(`${f.choice} (${f.from}): the text game and the sim's players answer it`, () => {
      expect(f.text.ok, f.text.why).toBe("answers");
      expect(f.sim.ok, f.sim.why).toBe("answers");
    });
    // Regression (the check of the look, 2026-12-20): the draw pile's count left out the cards kept on top.
    if (f.choice !== "exhaustFromHand") it(`${f.choice} (${f.from}): once answered, the draw pile's count counts the cards left on top`, () => expect(f.pile?.ok, f.pile?.why).toBe("answers"));
  }
});
