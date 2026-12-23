// The wiki's page of a fight gives each foe the health it stands at there. Regression (2026-12-23): it gave the three
// Bailiffs of their own fight 20 health each, and they stood at 160, since a fight's room sizes them.
import { describe, expect, it } from "vitest";
import { foesOf } from "../../../../packages/wiki/src/cases.ts";
import { game } from "../../content/index.ts";
import { wikiData } from "../../wiki/index.ts";
import { fightOf, read } from "../../test/helpers/fight.ts";

describe("the health a fight's page gives", () => {
  for (const difficulty of ["regular", "hard"] as const) {
    it(`is what each foe stands at as the fight starts, on ${difficulty}`, () => {
      const deck = Array.from({ length: 10 }, () => Object.keys(game.content.cards)[0]!);
      const wrong = Object.values(game.content.cases).flatMap((c) => {
        const says = foesOf(game, c, wikiData.own!.health).flatMap((g) => g.foes);
        return read(game, fightOf(game, c.id, deck, { act: c.act, difficulty })).enc.enemies.flatMap((e) => {
          const foe = says.find((f) => f.page === `e:${e.enemy}`);
          const said = foe === undefined ? "nothing" : difficulty === "hard" ? (foe.hard ?? foe.health) : foe.health;
          return said === String(e.maxHp) ? [] : [`${c.name}: ${foe?.name ?? e.enemy} stands at ${e.maxHp}, the page says ${said}`];
        });
      });
      expect(wrong).toEqual([]);
    });
  }
});
