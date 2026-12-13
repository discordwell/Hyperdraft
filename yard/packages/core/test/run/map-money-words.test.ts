// The map's stops say the game's own money and relic words, and a count's own plural (ask beast T4-money-words: its map
// said "40 gold", "make 1 cards better" and "spend gold on cards" where the game pays prize money and keeps trophies).

import { describe, expect, it } from "vitest";
import type { Game } from "../../src/index.ts";
import { mapView, newRun, prizePay, seed } from "../../src/index.ts";
import { game as stubMap } from "../../../../games/stub-map/content/index.ts";

const base = stubMap as unknown as Game;
const worded = (g: Game): Game => ({ ...g, words: { ...(g.words ?? {}), money: "prize money", relic: "trophy" } }) as Game;

describe("the map's words", () => {
  it("say a prize in the game's money and relic words", () => {
    expect(prizePay(worded(base), { does: "prize", gold: 40, relics: 1 }).says).toBe("40 prize money and a trophy");
    expect(prizePay(base, { does: "prize", gold: 40, relics: 1 }).says).toBe("40 gold and a relic");
  });

  it("say a fight's pay, a shop and a study in the game's words, and one card bettered as one", () => {
    const g = worded({ ...base, content: { ...base.content, economy: { ...base.content.economy, studyUpgrades: 1 } } } as Game);
    const run = newRun(g, { seed: seed(3), difficulty: "regular" }).run;
    const says = (mapView(g, run)?.stops ?? []).map((s) => s.says);
    if (says.some((x) => x.startsWith("spend"))) expect(says).toContain("spend prize money on cards, or pay to remove one");
    if (says.some((x) => x.startsWith("make"))) expect(says).toContain("make 1 card better");
    expect(says.some((x) => /\bgold\b|1 cards/.test(x))).toBe(false);
    expect(says.some((x) => /^\d+ prize money/.test(x))).toBe(true);
  });
});
