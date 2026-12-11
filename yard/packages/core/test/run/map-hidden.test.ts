// A map's count of stops hidden on purpose counts only those the player can still reach (ask beast T5-unknown-passed: on
// a probe whose every stop ahead was known, the text game said "6 stops are unknown until reached", counting the hidden
// stops of branches already left behind).

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "../../src/index.ts";
import { observe, newRun, seed, step } from "../../src/index.ts";
import { MAP, game } from "../../../../games/stub-map/content/index.ts";

const shop = MAP.kinds["shop"]!;

/** The fixture with its shops hidden too, so most maps hold several hidden stops on several branches. */
const hidden: Game = { ...game, content: { ...game.content, map: { ...MAP, kinds: { ...MAP.kinds, shop: { ...shop, hidden: true } } } } };

/** The hidden stops still reachable from where the run stands, by the map's own paths. */
function reachableHidden(s: GameState): number {
  const map = s.run.map!;
  const byId = new Map(map.stops.map((x) => [x.id, x]));
  const start = map.at === null ? map.stops.filter((x) => x.row === 0) : map.stops.find((x) => x.id === map.at)!.to.map((id) => byId.get(id)!);
  const seen = new Set<string>();
  const todo = [...start];
  while (todo.length > 0) {
    const x = todo.pop()!;
    if (seen.has(x.id)) continue;
    seen.add(x.id);
    for (const t of x.to) todo.push(byId.get(t)!);
  }
  return [...seen].filter((id) => hidden.content.map!.kinds[byId.get(id)!.kind]?.hidden === true).length;
}

describe("the map's hidden count", () => {
  it("after the first stop, counts the hidden stops still ahead on the player's paths, not those of branches left behind", () => {
    let fewer = 0;
    for (const n of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) {
      let s = newRun(hidden, { seed: seed(n), difficulty: "regular" });
      expect(observe(hidden, s).run.map!.hidden).toBe(reachableHidden(s));
      const first = s.run.map!.stops.filter((x) => x.row === 0).at(-1)!;
      const r = step(hidden, s, { t: "travel", stop: first.id });
      if (!r.ok) continue;
      s = r.state;
      const view = observe(hidden, s).run.map!;
      expect(view.hidden).toBe(reachableHidden(s));
      // What the count read before: every hidden stop neither reached nor walked past, wherever it stands.
      const before = s.run.map!.stops.filter((x) => hidden.content.map!.kinds[x.kind]?.hidden === true && !s.run.map!.taken.includes(x.id) && !s.run.map!.passed.includes(x.id)).length;
      if (view.hidden < before) fewer++;
    }
    expect(fewer).toBeGreaterThan(0);
  });
});
