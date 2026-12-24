// The hints of the wiki (wiki/hints.ts) stay true: every foe has its line, and a number in it is one of that foe's own.
// From yard/: node_modules/.bin/vitest run --config vitest.config.ts games/mothlight/test/hints.test.ts

import { describe, expect, it } from "vitest";
import { game } from "../content/index.ts";
import type { Trait } from "../mechanics/foes.ts";
import { hintFaults, mistakeOf } from "../../../packages/wiki/src/hints.ts";
import { hints } from "../wiki/hints.ts";

const foes = Object.values(game.content.enemies), byId = game.content.enemies as Readonly<Record<string, (typeof foes)[number]>>;
const traits = (id: string): readonly Trait[] => (byId[id]!.mech?.["foes"] as unknown as readonly Trait[] | undefined) ?? [];
const numbers = (text: string): number[] => (text.match(/\d+/g) ?? []).map(Number);
/** The numbers a foe's rules name, and those of what it comes back as. */
const own = (id: string): number[] => traits(id).flatMap((t) => [...numbers(JSON.stringify({ ...t, then: undefined, says: undefined }).replace(/moth_\d/g, "")), ...(t.is === "returns" ? t.then.flatMap((r) => ("held" in r ? [...r.held, ...r.spent] : r)).flatMap((x) => own(x)) : [])]);

describe("the wiki's hints", () => {
  it("have a line for every foe, and name no card, relic or foe the game does not have", () => {
    const ids = (of: Readonly<Record<string, unknown>>) => new Set(Object.keys(of));
    expect(hintFaults(hints, { cards: ids(game.content.cards), relics: ids(game.content.relics), foes: ids(byId) })).toEqual([]);
  });

  it("name no number that is not the foe's own", () => {
    const wrong = Object.entries(hints.helps).flatMap(([id, says]) => numbers(says).filter((n) => n > 1 && !own(id).includes(n)).map((n) => `${id}: ${n}`));
    expect(wrong).toEqual([]);
  });

  it("name no foe where a player reads who has not met it", () => {
    const early = [...hints.play, ...hints.ways.flatMap((w) => w.lines), ...hints.mistakes].join(" ");
    expect(foes.map((f) => f.name).filter((name) => early.includes(name))).toEqual([]);
  });

  it("are few enough to read", () => {
    expect(hints.ways.length).toBeLessThanOrEqual(6);
    expect(hints.mistakes).toHaveLength(10);
    for (const says of hints.mistakes) expect(mistakeOf(says), says).toMatchObject({ wrong: expect.stringMatching(/^You /), instead: expect.stringMatching(/./) });
    for (const says of [...hints.play, ...hints.ways.flatMap((w) => w.lines), ...hints.mistakes, ...Object.values(hints.helps)]) expect(says.length, says).toBeLessThan(260);
  });
});
