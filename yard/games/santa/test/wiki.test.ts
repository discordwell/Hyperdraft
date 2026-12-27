// The owner opened the wiki and every frame of it was empty, 20 of 20 on its front page (2026-12-25): its pages name each picture by a key, and
// nothing gave the keys a file.

import { existsSync } from "node:fs";
import { expect, it } from "vitest";
import { healthIn } from "../../../packages/wiki/src/behaviour.ts";
import { packArt } from "../../../packages/wiki/src/pack.ts";
import { finalName } from "../../../packages/wiki/src/pictures.ts";
import { game } from "../content/index.ts";
import { wikiData } from "../wiki/index.ts";
import { enc, into } from "./fight.ts";

it("every frame of the wiki has its painting, or a thing the client draws for what is not painted yet", () => {
  const art = packArt(game, wikiData), { cards, cases, enemies, relics } = game.content, ids = (of: object) => Object.keys(of) as never[];
  const keys = [...ids(cards).map(art.card), ...ids(relics).map(art.relic), ...ids(enemies).map((id) => art.enemy(id).art), ...ids(cases).map(art.place)];
  const file = (key: string) => wikiData.files?.[finalName(key)];
  const without = keys.filter((key) => file(key) === undefined || !existsSync(new URL(`../../../../${file(key)!}`, import.meta.url)));
  // The client draws a card's sign, an artifact's medal and a foe's stand-in; of a room it knows nothing.
  expect(without.filter((key) => !/^(card|relic|enemy)\//.test(key))).toEqual([]);
  expect(without.length).toBeLessThan(keys.length / 4);
  expect(wikiData.drawn).toBe("client");
});

// Regression (a newcomer on Hard, 2026-12-27): the page of the Flaky Test gave 51 health under each of its four fights, and it had 60, 34, 32 and 36 there.
it.each(["regular", "hard"] as const)("a foe has the health in each fight that the wiki gives it there: %s", (difficulty) => {
  const wrong = Object.values(game.content.cases).flatMap((c) => {
    const there = enc(into(c.id, undefined, [], difficulty)).enemies;
    return [...new Set(there.map((e) => e.enemy))].flatMap((id) => {
      const [has, said] = [there.filter((e) => e.enemy === id).map((e) => e.maxHp).sort((a, b) => a - b), healthIn(game, game.content.enemies[id]!, difficulty, c)];
      return has.every((n) => said.includes(n)) && said.every((n) => has.includes(n)) ? [] : [`${id} in ${c.id}: ${has.join()} and not ${said.join()}`];
    });
  });
  expect(wrong).toEqual([]);
});
