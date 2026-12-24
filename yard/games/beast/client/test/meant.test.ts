// The signs over a thing as the wiki's table of turns writes them (../meant.ts): every one of them a sentence of its own, in
// every fight, with the number the sign has.
// From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/meant.test.ts

import { describe, expect, it } from "vitest";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import { engine } from "../engine.tsx";
import { meantBy } from "../meant.ts";
import { encounterOf } from "../table.tsx";

const card = game.content.starterDeck[0]!;
/** Every thing as each fight opens, with what it means to do and the signs of it. */
const opening = (["regular", "hard"] as const).flatMap((difficulty) =>
  Object.values(game.content.cases).flatMap((c) => {
    const o = engine.observe(encounterState(game, { caseId: c.id, difficulty, soured: false, deck: [{ card, upgraded: false }], relics: [], flags: [], hp: game.content.economy.maxHp, act: c.act }, 7));
    return encounterOf(o)!.enemies.map((e) => ({ where: `${c.id}, ${e.enemy}, ${difficulty}`, e, signs: meantBy(o, e.uid as unknown as number) ?? [] }));
  }),
);

describe("the wiki's signs", () => {
  it("has some for every thing that shows what it does, and none for one that hides it", () => {
    // One that strikes only the turn after next has no sign over it yet (table.tsx `strikesLater`).
    const shows = opening.filter((x) => x.e.intent !== null && x.e.intentHidden !== true && x.e.intent.parts.length > 0 && !x.e.intent.parts.some((p) => p.part === "mech" && p.ev === "windsLong"));
    expect(shows.length).toBeGreaterThan(50);
    expect(shows.filter((x) => x.signs.length === 0).map((x) => x.where)).toEqual([]);
    expect(opening.filter((x) => x.e.intentHidden === true && x.signs.length > 0).map((x) => x.where)).toEqual([]);
  });

  it("says each as one sentence or more, without the move's name, which stands beside it", () => {
    const said = opening.flatMap((x) => x.signs.map((s) => ({ ...x, s })));
    expect(said.filter(({ s, e }) => !/^[A-Z0-9\u201c"].*[.!?]["\u201d]?$/s.test(s.say) || s.say.startsWith(`${e.intent!.name}:`)).map((x) => `${x.where}: ${x.s.say}`)).toEqual([]);
  });

  it("says the number the sign has where it hits you", () => {
    const hits = opening.flatMap((x) => x.signs.filter((s) => s.hurts === "you" && s.n !== null).map((s) => ({ where: x.where, s })));
    expect(hits.length).toBeGreaterThan(20);
    expect(hits.filter(({ s }) => !new RegExp(`\\b${s.n}\\b`).test(s.say)).map((x) => `${x.where}: ${x.s.n}, ${x.s.say}`)).toEqual([]);
  });
});
