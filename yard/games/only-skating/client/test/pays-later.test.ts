// What a fight's place pays for its trick stands on every page the fight pays, by the place's name, and on no other
// fight's; the coin beside it is the fight's own; and the map keeps where the trick came off.
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/pays-later.test.ts

import { expect, it } from "vitest";
import type { ActionKey, GameState } from "../../../../packages/core/src/index.ts";
import { legalActions, step } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { STARTER, fight } from "../../content/keys.ts";
import { endTurn, fightOf, read } from "../../test/helpers/fight.ts";
import { lineFor, spotFight, standing, unhurt } from "../../test/helpers/spots.ts";
import type { Diary } from "../diary.ts";
import { placeOf, wonOf } from "../diary.ts";
import { engine } from "../engine.tsx";
import { NEW_ROAD, roadAfter } from "../hindsight.ts";

const seen = (s: GameState) => engine.observe(s) as unknown as Parameters<typeof wonOf>[0]["before"];
/** What the pages after a run of her presses say was paid: by the place, and by the fight. */
function pages(s: GameState, keys: readonly string[]): { readonly state: GameState; readonly place: Diary["place"]; readonly won: number | null } {
  let at = { state: s, place: null as Diary["place"], won: null as number | null };
  for (const key of keys) {
    const out = key.startsWith("endTurn:") ? endTurn(game, at.state, key.slice("endTurn:".length)) : step(game, at.state, legalActions(game, at.state).find((l) => l.key === (key as ActionKey))!.action, { events: true }) as unknown as ReturnType<typeof endTurn>;
    const took = { before: seen(at.state), after: seen(out.state), shown: out.events as never };
    at = { state: out.state, place: placeOf(took, at), won: wonOf(took, at) };
  }
  return at;
}

// Regression (2026-12-23, a fresh player): the trick a run was proudest of was never seen to pay at all.
it("says what the Pressed Men pay at the gate on the page the fight pays, and on the pages after it", () => {
  const open = unhurt(fightOf(game, fight("a1-sacks"), STARTER, { act: 1, hp: 60 } as never));
  const him = read(game, open).enc.enemies.find((e) => String(e.enemy) === "sergeant")!;
  const won = pages(lineFor(open, him.hp), [`endTurn:land:${him.uid as number}`]);
  expect(won.place).toMatchObject({ place: "Pressed Men", pays: [{ pays: "here", says: "160 health off whoever waits at the gate", later: true }], here: null });
  const on = { before: seen(won.state), after: seen(won.state), shown: [] as never };
  expect(placeOf(on, won)?.pays, "the next page it pays").toEqual(won.place!.pays);
  expect(placeOf({ ...on, after: seen(open) }, won), "the fight after").toBeNull();
});

// Regression (2026-12-23, a fresh player): the coin of a trick was in the fight's where it came with the last blow, and nowhere where it came before.
it("counts a place's coin by its name and never in the fight's own, whenever the trick came off", () => {
  const S = spotFight("a2-gap");
  const over = pages(lineFor(S, 100), [`endTurn:land:${standing(S)[0]!.uid}`]);
  expect(over.place, "in the fight already").toMatchObject({ pays: [{ pays: "coin", n: 30 }] });
  const clear = (at: GameState): string => `endTurn:land:${standing(at)[0]!.uid}`;
  let early = over;
  while (early.state.screen.screen === "encounter") early = { ...pagesFrom(early, lineFor(unhurt(early.state), 400), clear) };
  const last = pagesFrom(over, lineFor(S, 400), clear).state;
  const late = pages(lineFor(last, 100), [clear(last)]);
  for (const [when, x] of [["early", early], ["late", late]] as const) {
    expect(x.place, when).toMatchObject({ place: "The Flyover", pays: [{ pays: "coin", n: 30 }] });
    expect(x.won, when).toBeGreaterThan(0);
  }
  expect(late.won).toBe(early.won);
});
const pagesFrom = (was: ReturnType<typeof pages>, s: GameState, key: (s: GameState) => string): ReturnType<typeof pages> => {
  const out = endTurn(game, s, key(s).slice("endTurn:".length));
  const took = { before: seen(s), after: seen(out.state), shown: out.events as never };
  return { state: out.state, place: placeOf(took, was), won: wonOf(took, was) };
};

it("is kept by the map at the stop where it came off, on its act's page alone", () => {
  const map = (at: string) => ({ screen: { view: "encounter", enemies: [] }, run: { act: 2, hp: 1, maxHp: 1, gold: 0, map: { at, next: [], stops: [] } } }) as never;
  const road = roadAfter({ key: "land", before: map("s3"), after: map("s3"), came: true }, NEW_ROAD);
  expect(road.came).toEqual(["s3"]);
  expect(roadAfter({ key: "x", before: { ...(map("t1") as object), run: { act: 3, hp: 1, maxHp: 1, gold: 0 } } as never, after: map("t1") }, road).came, "another act's page").toEqual([]);
  // Regression (2026-12-24, seen on the first map of Act 3): until her first step there, two stops and the boss wore the ring she had struck an act before.
  expect(roadAfter({ key: "on", before: map("s3"), after: { ...(map("s3") as object), run: { act: 3, hp: 1, maxHp: 1, gold: 0, map: { at: null, next: [], stops: [] } } } as never }, road).came, "the first page of the next act").toEqual([]);
});
