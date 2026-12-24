// The wiki's hints (wiki/hints.ts; the owner, 2026-12-24): every foe has its line, and every id they name is the game's.

import { expect, it } from "vitest";
import { hintFaults } from "../../../packages/wiki/src/hints.ts";
import { game } from "../content/index.ts";
import { hints } from "../wiki/hints.ts";

const ids = (of: object): ReadonlySet<string> => new Set(Object.keys(of));

it("has a line against every foe, and names only what the game has", () => {
  expect(hintFaults(hints, { cards: ids(game.content.cards), relics: ids(game.content.relics), foes: ids(game.content.enemies) })).toEqual([]);
});
