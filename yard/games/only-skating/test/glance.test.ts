// What a card gives at a glance (mechanics/line/glance.ts, printed as icons on a phone's hand) says what its text says:
// each number stands in the text, and a card with nothing more says nothing more.

import { describe, expect, it } from "vitest";
import { cardTextAt } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { glanceOf } from "../mechanics/line/glance.ts";

const cards = Object.values(game.content.cards);

describe("a card at a glance", () => {
  it("gives the numbers of its text", () => {
    for (const c of cards)
      for (const tier of [0, 1]) {
        const g = glanceOf(game, c, tier);
        const text = cardTextAt({ game, combat: null }, c, tier);
        const at = `${c.name} at ${tier}: ${text}`;
        if (g.line !== null && g.line.points > 0) expect(text, at).toContain(`+${g.line.points} `);
        if (g.block > 0) expect(text, at).toMatch(new RegExp(`\\b${g.block} Block`));
        if (g.energy > 0) expect(text, at).toMatch(new RegExp(`\\b${g.energy} energy`, "i"));
        const rest = text
          .split(/(?<=\.)\s+/)
          .filter((x) => !/^\+\d+ to the line\.$|^(A|An|One|Two|Three|Four|\d) [\w ,]+\.$|^Gain \d+ Block\.$|^Draw \w+( cards?)?\.$|^Gain \d+ energy\.$/i.test(x));
        if (!g.more && c.type !== "junk") expect(rest, at).toEqual([]);
      }
  });
});
