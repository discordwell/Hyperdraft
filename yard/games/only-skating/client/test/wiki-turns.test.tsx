// The wiki's table of a fight, turn by turn, and what a foe is said to do now, are read off the signs the page draws over
// him (table.tsx `meantBy`). Regression (2026-12-24): of the Troopers who have only just come in the wiki said that their
// first turn takes 4 of her health each, where they stand it out and hit her on the next.
import { describe, expect, it } from "vitest";
import { observe } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { FIGHTS, FIGHT_KEYS, STARTER, fight } from "../../content/keys.ts";
import { fightOf } from "../../test/helpers/fight.ts";
import { meantBy } from "../table.tsx";

describe("the signs of a foe's turn in the wiki", () => {
  it("take nothing from her in the turn one who has just come in stands out, and say what comes after it", () => {
    let stood = 0;
    for (const key of FIGHT_KEYS) {
      const o = observe(game, fightOf(game, fight(key), STARTER, { act: FIGHTS[key]!.act }));
      if (o.screen.view !== "encounter") continue;
      for (const e of o.screen.enemies.filter((x) => x.justIn === true)) {
        const signs = meantBy(o, e.uid as number) ?? [];
        expect(signs.filter((m) => m.hurts !== undefined), `${key}: ${e.name}`).toEqual([]);
        const hits = (e.intent?.parts ?? []).reduce((n, p) => (p.part === "hit" ? n + p.perHit * p.hits : n), 0);
        if (hits > 0 && signs.some((m) => m.glyph === "grows")) stood++;
        for (const m of signs.filter((x) => x.glyph === "grows")) expect(m.n, `${key}: ${e.name}`).toBe(hits);
      }
    }
    expect(stood).toBeGreaterThan(0);
  });
});
