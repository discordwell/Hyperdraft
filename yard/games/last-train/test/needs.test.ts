// The sign an offered card has for what it works with, dark where the deck has none of it (mechanics/train/needs.ts).

import { expect, it } from "vitest";
import type { CardOffer, RunState } from "../../../packages/core/src/index.ts";
import { encounterKey, newRun, rngKeys, rollCardOffer, seed } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import type { CardKey } from "../content/keys.ts";
import { CARD_KEYS, STARTER, card, fight } from "../content/keys.ts";
import { KINDS } from "../mechanics/train/cards.ts";
import { holdsOf, lacksSome, signsOf } from "../mechanics/train/needs.ts";
import { BUCKS_CARDS } from "../mechanics/train/runstate.ts";
import { firstFight, winFight } from "./helpers/chart-walk.ts";
import { scene } from "./helpers/scene.ts";

/** The damage and the Block of a card played alone. */
function alone(k: CardKey): readonly [damage: number, block: number] {
  const s = scene({ hand: [k] });
  const played = s.play(k);
  return [s.foes[0]! - played.foes[0]!, played.block];
}

// 24 December, a player: a Hot Box, 6 Block where a Brace gives 5, wore the same dark sign as a Pressure Valve, which does
// nothing at all without Heat, and so did 36 of 59 dark ones on 99 pages.
it("the sign is dark only on a card that does no more played alone than a Headbutt or a Brace for its energy", () => {
  const first = holdsOf(STARTER.map((k) => ({ card: card(k), tier: 0 })), [], []);
  const dark = CARD_KEYS.filter((k) => signsOf({ card: k, tier: 0 }, first).some((s) => !s.lit));
  const [[butt], [, brace]] = [alone("headbutt"), alone("brace")];
  const better = dark.filter((k) => alone(k)[0] > butt * Math.max(1, KINDS[k].cost[0]) || alone(k)[1] > brace * Math.max(1, KINDS[k].cost[0]));
  expect(better).toEqual([]);
  expect(dark).toEqual(expect.arrayContaining(["pressure_valve", "stampede"]));
});

// The same player: none of the first cards a run is offered is one that wants what the deck has none of.
it("the first cards a run is offered are none of them idle, whatever Buck brought", () => {
  const { run } = winFight(firstFight(newRun(game, { seed: seed(1), difficulty: "hard" }))).state;
  const at = rngKeys.offer(encounterKey(fight("a1_gate"), { act: 1, day: 1 }));
  for (const brought of [null, ...BUCKS_CARDS.flat()]) {
    const deck = brought === null ? run.deck : { ...run.deck, [run.nextCardUid]: { ...Object.values(run.deck)[0]!, uid: run.nextCardUid, card: card(brought) } };
    const has = holdsOf(Object.values(deck), run.relics, []);
    for (let n = 1; n <= 60; n++) {
      const offers: readonly CardOffer[] = rollCardOffer(game, { ...structuredClone(run), deck, seed: seed(n) } as RunState, at, "normal");
      expect(offers.filter((o) => lacksSome(o, has)).map((o) => o.card), `${brought}, seed ${n}`).toEqual([]);
    }
  }
});
