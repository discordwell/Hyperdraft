// 5.99, the owner, 2026-12-22: "a divine golden hand reaches out and gives you a high five", with coin, for the longest line of the run.

import { expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { STARTER, fight } from "../content/keys.ts";
import { lineTuning } from "../mechanics/line/tuning.ts";
import { edit, endTurn, fightOf, flat, lineIn, mechEvents, nextFight } from "./helpers/fight.ts";
import { lineFor, standing, tricksFor, viewOf } from "./helpers/spots.ts";
import { wonHere } from "./helpers/stops.ts";

it("a golden hand comes for the longest line of the run, of five tricks at the least, with coin, and for no other; LAND says so", () => {
  const { tricks, coin } = lineTuning(game).hand, PLAIN = "a1-new-boots";
  let s: GameState = fightOf(game, fight(PLAIN), STARTER);
  const lands = (n: number): readonly [hand: boolean, coin: number, said: boolean] => {
    const at = edit(game, n === 0 ? lineFor(s, 9) : tricksFor(s, Array.from({ length: n }, () => [3, "grind"] as const)), (es) => es.enc.enemies.forEach((e) => void Object.assign(e, { hp: 9000 })));
    const said = viewOf(at).lands[0]!.words.includes("A new best line"), after = endTurn(game, edit(game, at, (es) => void (lineIn(game, es.state).grip = 9, es.run.hp = 60)), `land:${standing(at)[0]!.uid}`);
    s = after.state;
    return [mechEvents(after.events).some((e) => e.ev === "hand"), flat(after.events as never).reduce((sum, e) => sum + (e.e === "gold" && e.delta > 0 ? e.delta : 0), 0), said];
  };
  const none = [false, 0, false], hand = [true, coin, true];
  expect([lands(tricks - 1), lands(tricks), lands(tricks), lands(tricks + 1)]).toEqual([none, hand, none, hand]);
  s = nextFight(game, wonHere(s), fight(PLAIN));
  expect([lands(tricks + 1), lands(tricks + 2)]).toEqual([none, hand]);
});

// Regression (somebody new, 2026-12-25): Bolts had kept a trick, the line was the longest there had been, and no coin came with nothing said of it.
// Counted, what stays would pay for every turn of staying (Run It Back).
it("a trick that stayed from a landing is none of the next one's: the line says so where that is why no hand comes", () => {
  const { tricks } = lineTuning(game).hand, grinds = (n: number) => Array.from({ length: n }, () => [3, "grind"] as const);
  const whole = edit(game, fightOf(game, fight("a1-new-boots"), STARTER, { parts: ["bolts"] }), (es) => es.enc.enemies.forEach((e) => void Object.assign(e, { hp: 9000 })));
  const lands = (s: GameState) => endTurn(game, s, `land:${standing(s)[0]!.uid}`), next = lands(tricksFor(whole, grinds(tricks))).state, [stays] = lineIn(game, next).cards;
  const comes = [tricks - 1, tricks, tricks + 1].map((n) => {
    const s = edit(game, tricksFor(next, grinds(n + 1)), (es) => { const line = lineIn(game, es.state); line.cards = [stays!, ...line.cards.filter((c) => c.uid !== stays!.uid).slice(0, n)]; });
    return [lineIn(game, s).cards.length, viewOf(s).stayed, mechEvents(lands(s).events).some((e) => e.ev === "hand")];
  });
  expect(comes).toEqual([[tricks, 0, false], [tricks + 1, 1, false], [tricks + 2, 0, true]]);
});
