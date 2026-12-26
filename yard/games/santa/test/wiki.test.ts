// The owner opened the wiki and every frame of it was empty, 20 of 20 on its front page (2026-12-25): its pages name each picture by a key, and
// nothing gave the keys a file.

import { existsSync } from "node:fs";
import { expect, it } from "vitest";
import { packArt } from "../../../packages/wiki/src/pack.ts";
import { finalName } from "../../../packages/wiki/src/pictures.ts";
import { game } from "../content/index.ts";
import { wikiData } from "../wiki/index.ts";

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
