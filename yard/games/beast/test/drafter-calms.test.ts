// The drafter reads what a found calm pays (2026-12-21, LN743). Its table (players/run-policy.json) was fitted before
// Hold Still, Quiet on Set!, Bump in the Night, Mosh Pit and Mic Drop paid for the panic they take off; what a card's
// words are worth reaches it through the cage's own price (value.ts `cageCardWorth`, the policy's `misc`), so the pay
// moves each card's score with no weight set by hand, which would count it twice.

import { describe, expect, it } from "vitest";
import { fileURLToPath } from "node:url";
import type { Game, Op } from "../../../packages/core/src/index.ts";
import { dot, loadTable, rewardFeatures } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { STARTER, kindId } from "../mechanics/cage/cards.ts";
import { cageCardWorth } from "../mechanics/cage/value.ts";

const YARD = fileURLToPath(new URL("../../../", import.meta.url));
const table = loadTable(`${YARD}games/beast/players/run-policy.json`);
const starter = STARTER.map((k) => [kindId(k), false] as const);

/** What the drafter gives taking a card at the run's first reward, over the skip. */
const take = (k: KindKey): number => {
  const [card, skip] = rewardFeatures(game, starter, 1, [[kindId(k), false]], table.rates).map((x) => dot(table.weights, x));
  return card! - skip!;
};

/** The pack with a card's pay for its calm taken off both faces. */
function unpaid(k: KindKey): Game {
  const def = game.content.cards[kindId(k)]!;
  if (def.type === "junk") throw new Error(`${k} is junk`);
  const strip = <F extends { readonly effect: readonly Op[] }>(f: F): F => ({ ...f, effect: f.effect.filter((o) => !(o.op === "mech" && (o.ev === "barsByCalm" || o.ev === "drawByCalm"))) });
  return { ...game, content: { ...game.content, cards: { ...game.content.cards, [def.id]: { ...def, base: strip(def.base), upgraded: strip(def.upgraded) } } } };
}

describe("the drafter and the found calms", () => {
  for (const k of ["hold_still", "quiet_set", "bump", "mosh_pit", "mic_drop"] as const)
    it(`${k}: its pay is in its worth at both faces, and the drafter takes it over the skip`, () => {
      for (const up of [false, true]) expect(cageCardWorth(game, kindId(k), up)).toBeGreaterThan(cageCardWorth(unpaid(k), kindId(k), up));
      expect(take(k)).toBeGreaterThan(0);
    });
});
