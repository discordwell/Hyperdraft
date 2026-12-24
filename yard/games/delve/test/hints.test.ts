// The wiki's hints (wiki/hints.ts; 2026-12-24): every foe has its line, every id is the game's, and what is read before an
// act is met names nobody of it. From yard/: node_modules/.bin/vitest run --config vitest.config.ts games/delve/test/hints.test.ts

import { describe, expect, it } from "vitest";
import { hintFaults } from "../../../packages/wiki/src/hints.ts";
import { game } from "../content/index.ts";
import { ACT_ONE_FOE_KEYS } from "../content/act1/foes.ts";
import { KEPT_KEYS, foeId } from "../content/foes.ts";
import { HOW, hints } from "../wiki/hints.ts";

const { cards, relics, enemies } = game.content;
const ids = (of: object): ReadonlySet<string> => new Set(Object.keys(of));

describe("the wiki's hints", () => {
  it("have a line for every foe, and name no card, keepsake or foe the game has not", () => {
    expect(hintFaults(hints, { cards: ids(cards), relics: ids(relics), foes: ids(enemies) })).toEqual([]);
  });

  it("name nobody of a later act where a player of the first reads them", () => {
    const first = new Set<string>([...KEPT_KEYS, ...ACT_ONE_FOE_KEYS].map((k) => enemies[foeId(k)]!.name));
    const later = [...new Set(Object.values(enemies).map((e) => e.name))].filter((n) => !first.has(n));
    const lines = [...[...HOW.turn, ...HOW.hard!, ...HOW.run!].map((s) => `${s.head} ${s.text}`), ...hints.ways.flatMap((w) => [w.name, ...w.lines]), ...hints.mistakes];
    expect(lines.flatMap((l) => later.filter((n) => l.includes(n)).map((n) => `${n}: ${l}`))).toEqual([]);
  });
});
