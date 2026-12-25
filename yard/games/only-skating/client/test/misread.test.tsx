// The coin on a card in her hand, where the first card of a turn is cheaper.

import { expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { STARTER, fight } from "../../content/keys.ts";
import { act, edit, fightOf, holding, read } from "../../test/helpers/fight.ts";
import { keysOf } from "../../test/helpers/stops.ts";
import { lay, plantHand } from "./pack.tsx";
import { FORMS, boxAt, elements, markup, storeAt, upFrom } from "./page.tsx";

const HAND = ["ollie", "handrail", "kickflip", "five_o"];
const fresh = (sleeve: boolean): GameState => fightOf(game, fight("a1-first-boots"), STARTER, sleeve ? { debt: holding(["upTheSleeve"], 0) } : {});
/** Wax in play, and a turn on which she has played nothing yet. */
const waxed = (s: GameState): GameState => edit(game, lay(s, ["wax"], ["wax"]), (es) => void (es.enc.turnState.played = 0));
const energy = (s: GameState): number => read(game, s).enc.player.energy;
const played = (s: GameState, uid: number): GameState => act(game, s, keysOf(s).find((k) => `${k}:`.startsWith(`play:${uid}:`))!).state;

// Regression (two cold readers, 2026-12-25): with only the first card of the turn 1 cheaper, each of three said 0, and all three were
// read as free. The day before each had said 1, the first of them played too, and somebody new wondered that it cost nothing.
it.each([["Up the Sleeve", fresh(true)], ["Wax", waxed(fresh(false))], ["both", waxed(fresh(true))], ["neither", fresh(false)]] as const)("is what it costs as the last of them, and on the one that is up what it takes now: %s", (name, from) => {
  const s = plantHand(from, HAND), hand = read(game, s).enc.piles.hand.map((h) => h.uid as number);
  /** What a card takes of her energy, by the rules, once those before it are played. */
  const takes = (uid: number, before: readonly number[]): number => { const then = before.reduce(played, s); return energy(then) - energy(played(then, uid)); };
  const last = hand.map((uid) => takes(uid, hand.filter((x) => x !== uid))), now = hand.map((uid) => takes(uid, []));
  for (const form of FORMS) for (const up of [null, ...hand]) {
    const store = storeAt(s);
    if (up !== null) store.send({ kind: "local", msg: { t: "aim", card: up } });
    const says = elements(markup(store, boxAt(form))).flatMap((e) => {
      const cost = (e.attrs["class"] ?? "").includes("card-cost") ? /^costs (\d+)/.exec(e.attrs["aria-label"] ?? "")?.[1] : undefined, uid = [...upFrom(e)].flatMap((x) => x.attrs["data-card-uid"] ?? [])[0];
      return cost === undefined || uid === undefined ? [] : [[Number(uid), Number(cost)] as const];
    });
    hand.forEach((uid, i) => expect(new Set(says.filter(([of]) => of === uid).map(([, n]) => n)), `${form}, ${HAND[i]}, ${up === null ? "none" : HAND[hand.indexOf(up)]} up`).toEqual(new Set([uid === up ? now[i] : last[i]])));
  }
  expect(last.some((n, i) => n > now[i]!), "something is cheaper only as the first").toBe(name !== "neither");
});
