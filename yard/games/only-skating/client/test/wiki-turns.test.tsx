// The wiki's table of a fight, turn by turn, and what a foe is said to do now, are read off the signs the page draws over
// him (table.tsx `meantBy`). Regression (2026-12-24): of the Troopers who have only just come in the wiki said that their
// first turn takes 4 of her health each, where they stand it out and hit her on the next.
import { describe, expect, it } from "vitest";
import { observe } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { FIGHTS, FIGHT_KEYS, STARTER, fight } from "../../content/keys.ts";
import { fightOf } from "../../test/helpers/fight.ts";
import { BAILIFF_OF } from "../../content/gods.ts";
import type { BlessingId, Kind } from "../../mechanics/types.ts";
import { KINDS } from "../../mechanics/types.ts";
import { entries as ENTRIES } from "../../wiki/entries.ts";
import { owing } from "../doors.ts";
import { meantBy } from "../table.tsx";

/** A blessing of each god's. */
const GIFT: Readonly<Record<Kind, BlessingId>> = { spin: "frenzy", grind: "regrowth", hands: "upTheSleeve", flip: "more" };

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

  // Regression (2026-12-24): the wiki had the Carver's Bailiff hit for 3, 6, 12 and 24 from turn 1, as in the one fight he
  // stands in without a debt, while in Act 2 he stood there struck out with 23 to come.
  it("are never listed for a Bailiff, who hits by the act and by what she owes: what he starts at stands in his line, as he hits for it", () => {
    for (const k of KINDS) {
      const own = ENTRIES.foes![BAILIFF_OF[k]]!;
      expect(own.turns, k).toBe(false);
      for (const act of [1, 2]) {
        const s = fightOf(game, fight(act === 1 ? "a1-first-boots" : "a2-first-swarm"), STARTER, { act: act as 1 | 2, debt: () => owing(game, [GIFT[k]], []) });
        const o = observe(game, s);
        const he = o.screen.view === "encounter" ? o.screen.enemies.find((e) => String(e.enemy) === BAILIFF_OF[k])! : undefined;
        const hit = he!.intent!.parts.flatMap((p) => (p.part === "hit" ? [p.perHit] : []))[0]!;
        expect(own.rule, `${k}, act ${act}`).toContain(`${hit} in Act ${act}`);
      }
    }
  });
});
