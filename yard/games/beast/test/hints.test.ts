// The hints of the wiki (wiki/hints.ts) stay true: every thing has its line, and a number in it is one of that thing's own.
// From yard/: node_modules/.bin/vitest run --project game games/beast/test/hints.test.ts

import { describe, expect, it } from "vitest";
import { hintFaults, mistakeOf } from "../../../packages/wiki/src/hints.ts";
import { game } from "../content/index.ts";
import { ruleOf, saysOf } from "../mechanics/cage/foes/index.ts";
import { thingDataOf } from "../mechanics/cage/data.ts";
import { HOW, hints } from "../wiki/hints.ts";
import { enemyParts } from "../wiki/parts.ts";

const foes = Object.values(game.content.enemies);
const numbers = (text: string): number[] => (text.match(/\d+/g) ?? []).map(Number);
/** The numbers a thing's page says: its rule on Regular and on Hard, its traits, its moves, what breaks it, and its push on both. */
function own(id: string): Set<number> {
  const def = game.content.enemies[id as keyof typeof game.content.enemies]!, t = thingDataOf(game, id);
  const said = [saysOf(id, false), saysOf(id, true), ...ruleOf(id), ...enemyParts(game, id).flatMap((p) => p.lines), JSON.stringify(def), JSON.stringify(t)];
  return new Set(said.flatMap((x) => numbers(x ?? "")));
}

describe("the wiki's hints", () => {
  it("have a line for every thing, and name no card, trophy or thing the game does not have", () => {
    const ids = (of: Readonly<Record<string, unknown>>) => new Set(Object.keys(of));
    expect(hintFaults(hints, { cards: ids(game.content.cards), relics: ids(game.content.relics), foes: ids(game.content.enemies) })).toEqual([]);
  });

  it("name no number that is not the thing's own", () => {
    const wrong = Object.entries(hints.helps).flatMap(([id, says]) => numbers(says.replace(/SCP-\d+/g, "")).filter((n) => !own(id).has(n)).map((n) => `${id}: ${n}`));
    expect(wrong).toEqual([]);
  });

  it("name nobody where a player reads who has not met it", () => {
    const early = [...[...HOW.turn, ...HOW.hard, ...HOW.run].map((s) => `${s.head} ${s.text}`), ...hints.ways.flatMap((w) => w.lines), ...hints.mistakes].join(" ");
    expect(foes.map((f) => f.name).filter((name) => early.includes(name))).toEqual([]);
  });

  it("are few enough to read, and tell each mistake as what one does and what to do instead", () => {
    expect(hints.play.length).toBeLessThanOrEqual(8);
    expect(hints.ways.length).toBeLessThanOrEqual(5);
    expect(hints.mistakes).toHaveLength(11);
    for (const says of hints.mistakes) expect(mistakeOf(says), says).toMatchObject({ wrong: expect.stringMatching(/^You /), instead: expect.stringMatching(/./) });
    for (const says of [...hints.play, ...hints.ways.flatMap((w) => w.lines), ...hints.mistakes, ...Object.values(hints.helps)]) expect(says.length, says).toBeLessThan(260);
  });
});
