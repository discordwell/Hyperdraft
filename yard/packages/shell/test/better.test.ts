// Which card got better (ui/Better.tsx). Regression (a player of Make Them Work! and one of Last Train, 2026-12-28): the page a card is
// upgraded on closed with the press, and nothing said which card it had been.

import { expect, it } from "vitest";
import type { CardFace } from "../src/game.ts";
import type { CardLook, RunLook } from "../src/kept/look.ts";
import { plainFace } from "../src/ui/sort.ts";
import { betterOf } from "../src/ui/Better.tsx";

type Obs = Partial<RunLook>;
const card = (id: string, tier: number, uid?: number): CardLook => ({ card: id, name: id, text: "", type: "Attack", rarity: "common", cost: 1, tier, ...(uid === undefined ? {} : { uid }) }) as CardLook;
const printed = (id: string): CardFace => ({ ...plainFace({ ...card(id, 0), uid: 0 }), id, tier: 0, text: `${id} 6.` });
const game = {
  kept: { look: (o: Obs) => ({ act: 1, day: 1, hp: 1, most: 1, gold: 0, deck: [], relics: [], ...o }) as RunLook },
  wiki: { cardFace: printed },
  upgradesOf: (f: CardFace) => [{ ...f, tier: 1, upgraded: true, text: `${f.id} 9.` }],
};
const got = (before: Obs, after: Obs, over: object = {}) => betterOf({ ...game, ...over } as never, { before, after, ended: null } as never, () => null as never).map((b) => `${b.n} ${b.was.text} > ${b.now.text} was ${b.now.was?.text}`);

it("is named after a step that upgraded it: as it was and as it is, like ones once, and not what only came or went", () => {
  const deck = [card("ram", 0, 1), card("ram", 0, 2), card("oar", 0, 3), card("net", 0, 4)];
  expect(got({ deck }, { deck: [card("ram", 0, 1), card("ram", 1, 2), card("oar", 0, 3), card("tar", 1, 5)] })).toEqual(["1 ram 6. > ram 9. was ram 6."]);
  expect(got({ deck }, { deck: [card("ram", 1, 1), card("ram", 1, 2), card("oar", 1, 3), card("net", 0, 4)] })).toEqual(["2 ram 6. > ram 9. was ram 6.", "1 oar 6. > oar 9. was oar 6."]);
  // A game whose cards have no number of their own.
  expect(got({ deck: [card("ram", 0), card("ram", 0)] }, { deck: [card("ram", 0), card("ram", 1)] })).toEqual(["1 ram 6. > ram 9. was ram 6."]);
});

it("is not named in a fight, nor where the game shows it by a film of its own", () => {
  const before = { deck: [card("ram", 0, 1)] }, after = { deck: [card("ram", 1, 1)] };
  expect(got({ ...before, fight: { turn: 1, foes: [] } }, after)).toEqual([]);
  expect(got(before, after, { better: "own" })).toEqual([]);
});
