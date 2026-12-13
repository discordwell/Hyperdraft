// A fight stop on the map carries its case's own marks before it is chosen (asks last-train T2-trouble-mark,
// only-skating T2-party-mark; content `CaseDef.marks`): the stop's view names them; a case with none shows none.

import { describe, expect, it } from "vitest";
import type { CaseDef, Game } from "../../src/index.ts";
import { newRun, observe, seed } from "../../src/index.ts";
import { game as mapGame } from "../../../../games/stub-map/content/index.ts";

const marked: Game = {
  ...mapGame,
  content: { ...mapGame.content, cases: Object.fromEntries(Object.entries(mapGame.content.cases).map(([k, c]) => [k, { ...c, marks: [`${c.name}'s mark`, "Aboard"] } satisfies CaseDef])) as Game["content"]["cases"] },
} as Game;

const stopsOf = (g: Game) => {
  const map = observe(g, newRun(g, { seed: seed(3), difficulty: "regular" })).run.map;
  if (map === undefined || map === null) throw new Error("no map");
  return map.stops;
};

describe("a fight stop's marks", () => {
  it("are its case's, on every stop a case stands at, before any is chosen", () => {
    const stops = stopsOf(marked).filter((s) => s.marks !== undefined);
    expect(stops.length).toBeGreaterThan(0);
    for (const s of stops) expect(s.marks![1]).toBe("Aboard");
  });

  it("are absent where the case states none", () => {
    expect(stopsOf(mapGame).some((s) => s.marks !== undefined)).toBe(false);
  });
});
