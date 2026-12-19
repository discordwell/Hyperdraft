// The run's first choice drawn from a longer list (ask delve A3-seeds; content `FirstChoice.draw`): three of six cards,
// by the run's key, in their listed order, the same for one seed and not the same for every seed; absent, every card
// listed is offered. Its relics likewise (ask beast A3-nan-draw; content `FirstChoice.drawRelics`).

import { describe, expect, it } from "vitest";
import type { CardId, Game } from "../../src/index.ts";
import { newRun, relicId, seed } from "../../src/index.ts";
import { game as scaffold } from "../../../../harness/scaffold/content/index.ts";

const SIX = Object.keys(scaffold.content.cards).filter((c) => !c.endsWith("junk")).slice(0, 5) as CardId[];
const listed = [...SIX, SIX[0]!.replace("strike", "heavy") as CardId].filter((c, i, a) => a.indexOf(c) === i);
const withChoice = (draw?: number): Game => ({ ...scaffold, content: { ...scaffold.content, firstChoice: { at: "start", cards: listed, ...(draw === undefined ? {} : { draw }) } } }) as Game;
const offered = (g: Game, n: number): string[] => {
  const s = newRun(g, { seed: seed(n), difficulty: "regular" });
  if (s.screen.screen !== "reward") throw new Error("no first choice");
  const head = s.screen.queue[0]!;
  if (head.choice !== "card") throw new Error("not a card choice");
  return head.options.map((o) => o.card);
};

describe("the run's first choice", () => {
  it("offers `draw` of its cards by the run's key, in their listed order", () => {
    const g = withChoice(3);
    const seen = new Set<string>();
    for (const n of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const got = offered(g, n);
      expect(got).toHaveLength(3);
      expect(got).toEqual(listed.filter((c) => got.includes(c)));
      expect(offered(g, n)).toEqual(got);
      seen.add(got.join(","));
    }
    expect(seen.size).toBeGreaterThan(1);
  });

  it("offers every card listed where it draws none", () => {
    expect(offered(withChoice(), 1)).toEqual(listed);
  });
});

// The scaffold holds no relics: six plain ones, with no passives, stand in for an opening's list.
const RELICS = ["a", "b", "c", "d", "e", "f"].map((x) => relicId(`opening_${x}`));
const relicTable = Object.fromEntries(RELICS.map((id) => [id, { id, name: id, rarity: "common", passives: { triggers: [], statics: [] } }]));
const withRelics = (drawRelics?: number): Game =>
  ({ ...scaffold, content: { ...scaffold.content, relics: { ...scaffold.content.relics, ...relicTable }, firstChoice: { at: "start", relics: RELICS, ...(drawRelics === undefined ? {} : { drawRelics }) } } }) as Game;
const relicsOffered = (g: Game, n: number): string[] => {
  const s = newRun(g, { seed: seed(n), difficulty: "regular" });
  if (s.screen.screen !== "reward") throw new Error("no first choice");
  const head = s.screen.queue[0]!;
  if (head.choice !== "prizeRelic") throw new Error("not a relic choice");
  return [...head.options];
};

describe("the run's first choice of relics (ask beast A3-nan-draw)", () => {
  it("offers `drawRelics` of its relics by the run's key, in their listed order, not the same in every run", () => {
    expect(RELICS.length).toBeGreaterThanOrEqual(5);
    const g = withRelics(3);
    const seen = new Set<string>();
    for (const n of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const got = relicsOffered(g, n);
      expect(got).toHaveLength(3);
      expect(got).toEqual(RELICS.filter((r) => got.includes(r)));
      expect(relicsOffered(g, n)).toEqual(got);
      seen.add(got.join(","));
    }
    expect(seen.size).toBeGreaterThan(1);
  });

  it("offers every relic listed where it draws none", () => {
    expect(relicsOffered(withRelics(), 1)).toEqual(RELICS);
  });
});
