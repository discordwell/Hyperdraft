// The wiki's page of a fight gives each foe the health it stands at there. Regression (2026-12-23): it gave the three
// Bailiffs of their own fight 20 health each, and they stood at 160, since a fight's room sizes them. The same day it said
// nothing of the sign that stands in front of The Great No as his fight starts: his place puts it there, and no list has it.
import { describe, expect, it } from "vitest";
import { sameOnHard } from "../../../../packages/wiki/src/behaviour.ts";
import { foesOf } from "../../../../packages/wiki/src/cases.ts";
import { corePlan } from "../../../../packages/wiki/src/plan/core.ts";
import { game } from "../../content/index.ts";
import { wikiData } from "../../wiki/index.ts";
import { own } from "../../wiki/plan.ts";
import { fightOf, read } from "../../test/helpers/fight.ts";

/** What the page says of one its list of foes does not have, beside them: "No Spins and No Flips: 13 health each, 20 on Hard." */
const besideThem = (id: string, name: string, difficulty: "regular" | "hard"): string => {
  const line = wikiData.own!.caseParts!(id, game).flatMap((p) => p.lines).find((l) => l.includes(name) && / health each/.test(l));
  return (difficulty === "hard" ? / (\d+) on Hard/ : / (\d+) health each/).exec(line ?? "")?.[1] ?? "nothing";
};

describe("the health a fight's page gives", () => {
  for (const difficulty of ["regular", "hard"] as const) {
    it(`is what each foe stands at as the fight starts, on ${difficulty}`, () => {
      const deck = Array.from({ length: 10 }, () => Object.keys(game.content.cards)[0]!);
      const wrong = Object.values(game.content.cases).flatMap((c) => {
        const says = foesOf(game, c, wikiData.own!.health).flatMap((g) => g.foes);
        return read(game, fightOf(game, c.id, deck, { act: c.act, difficulty })).enc.enemies.flatMap((e) => {
          const foe = says.find((f) => f.page === `e:${e.enemy}`);
          const said = foe === undefined ? besideThem(c.id, game.content.enemies[e.enemy]!.name, difficulty) : difficulty === "hard" ? (foe.hard ?? foe.health) : foe.health;
          return said === String(e.maxHp) ? [] : [`${c.name}: ${foe?.name ?? e.enemy} stands at ${e.maxHp}, the page says ${said}`];
        });
      });
      expect(wrong).toEqual([]);
    });
  }
});

describe("what a foe does by the place it stands in", () => {
  // Regression (2026-12-24): the Gatehouse Clock's page said "Every turn: Strikes the Hour." and "On Hard only its health changes.", and nothing of the hour.
  it("stands on its own page, with what Hard makes of it", () => {
    for (const [id, does, same] of [["town_clock", /^Strikes the Hour: .*Each trick moves it one hour on.*you lose as much health as the hour/, true], ["giant", /^Hammer: .*with the near hammer if you landed/, false], ["pay_wagon", /for each trick that still lies in your line.* On Hard: /, false], ["old_no", /^No, No, No: .*he nails up one more, against the kind you did most/, false]] as const) {
      const parts = wikiData.own!.enemyParts!(id), foe = Object.values(game.content.enemies).find((e) => String(e.id) === id)!;
      expect(parts.flatMap((p) => p.lines).join(" ")).toMatch(does);
      expect(sameOnHard(game, foe, parts) !== null, id).toBe(same);
    }
  });
});

describe("the plan of a run", () => {
  // Regression (2026-12-28): it could not be made, and with it went the plan's page and the file the whole wiki in the game is drawn from; a build says so in one line and goes on.
  it("can be made, and holds every part a run can give her", () => {
    const held = new Set(corePlan({ game, wiki: { title: "Only Skating" }, art: { card: (id) => id, relic: (id) => id } }, own).things.map((t) => t.id));
    expect(Object.values(game.content.relics).filter((r) => !held.has(`r:${r.id}`)).map((r) => r.name)).toEqual([]);
  });
});
