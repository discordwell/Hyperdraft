// A run travelled on a map opens on its own cold open (ask beast T7-cold-open-plan): the first row's stop of a kind whose
// pool is the act's cold opens is dealt `run.coldOpen`, which the profile records and a seeded replay names, whatever
// the plan's shuffle would deal. Held on the map's fixture given three cold opens and a kind of its own for them.

import { describe, expect, it } from "vitest";
import type { CaseDef, CaseId, Game, GameState } from "../../src/index.ts";
import { legalActions, newRun, seed, step } from "../../src/index.ts";
import { MAP, game as stubMap } from "../../../../games/stub-map/content/index.ts";

const first = Object.values(stubMap.content.cases).find((c) => c.name === "Scaffold First")! as CaseDef;
const opens = ["one", "two", "three"].map((k) => ({ ...first, id: `scaffold_open_${k}` as CaseId, name: `Scaffold Open ${k}` }));
const game: Game = {
  ...stubMap,
  content: {
    ...stubMap.content,
    cases: { ...stubMap.content.cases, ...Object.fromEntries(opens.map((c) => [c.id, c])) },
    acts: [{ ...stubMap.content.acts[0], coldOpens: opens.map((c) => c.id) as unknown as typeof stubMap.content.acts[0]["coldOpens"] }],
    map: { ...MAP, kinds: { ...MAP.kinds, open: { does: { does: "fight", tier: "normal", cases: opens.map((c) => c.id) }, word: "Cold open", weight: 0 } }, spacing: { first: ["open"], through: { 0: "open" } } },
  },
};

/** The first fight a run of `seed` opens on, with its cold open named. */
function opensOn(n: number, coldOpen: CaseId): { readonly fought: string; readonly named: string } {
  let s: GameState = newRun(game, { seed: seed(n), difficulty: "regular", coldOpen });
  for (let i = 0; i < 50 && s.screen.screen !== "encounter"; i++) {
    const r = step(game, s, legalActions(game, s)[0]!.action, { events: false });
    if (!r.ok) throw new Error("refused");
    s = r.state;
  }
  if (s.screen.screen !== "encounter") throw new Error("no fight");
  return { fought: s.screen.enc.caseId, named: s.run.coldOpen };
}

describe("a run on a map opens on its own cold open", () => {
  it("on every seed, whichever cold open is named", () => {
    for (const n of [1, 2, 3, 8, 13])
      for (const c of opens) {
        const o = opensOn(n, c.id);
        expect(o.fought, `seed ${n}`).toBe(c.id);
        expect(o.named).toBe(c.id);
      }
  });
});
