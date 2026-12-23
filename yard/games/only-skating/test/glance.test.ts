// What a card gives at a glance (mechanics/line/glance.ts, printed as icons on a phone's hand) says what its text says:
// each number stands in the text, and a card with nothing more says nothing more.

import { describe, expect, it } from "vitest";
import { cardTextAt } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { glanceOf, pointsSaid } from "../mechanics/line/glance.ts";
import { cardLineOf, isPlain } from "../mechanics/line/data.ts";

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
          .filter((x) => !/^\+\d+ (?:to the line|damage)\.$|^(A|An|One|Two|Three|Four|\d) [\w ,]+\.$|^Gain \d+ Block\.$|^Draw \w+( cards?)?\.$|^Gain \d+ energy\.$/i.test(x));
        if (!g.more && c.type !== "junk") expect(rest, at).toEqual([]);
      }
  });

  // Regression (a stranger, 2026-12-23): "+6 to the line." stood on a trick and on an Ollie alike, and the multiplier takes only
  // the trick's. He reckoned 13 points at ×2 to 26, and the landing dealt 20.
  it("says of its own points whether the multiplier takes them: a trick's go to the line, a plain card's are damage", () => {
    let [tricks, plains] = [0, 0];
    for (const c of cards)
      for (const tier of [0, 1]) {
        const d = c.type === "junk" ? null : cardLineOf(game, c);
        if (d === null || d.points[tier as 0 | 1] === 0) continue;
        const text = cardTextAt({ game, combat: null }, c, tier);
        const own = pointsSaid(text);
        expect(own, `${c.name} at ${tier}: ${text}`).toMatchObject({ n: d.points[tier as 0 | 1], plain: isPlain(d, tier) });
        // The number is drawn by itself: what is left of the words neither says it again nor loses anything else.
        expect(own!.rest, text).not.toMatch(/^\+\d+ (?:to the line|damage)[.]/);
        expect(own!.rest.length, text).toBeGreaterThanOrEqual(text.length - `+${own!.n} to the line, `.length);
        if (own!.plain) plains++;
        else tricks++;
      }
    expect([tricks > 100, plains > 5]).toEqual([true, true]);
  });
});
