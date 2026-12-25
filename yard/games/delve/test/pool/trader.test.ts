// Part P-trader's tests (ADDENDUM-12 part 2, 2026-12-19; LN538, LN541, LN546): Tansy's own cards, the trader's second
// shelf (content/pool/trader.ts). Each is its skeleton's card, says what it does at every tier and is raised by the forge,
// does what it says on a fake fight (test/pool/kit.ts) or a fight of the course's fixture, is sold on the second shelf at
// a fifth over a card's price, and is never a fight's reward, an event's, a first morning's or a start deck's.
//
// kit.ts comes first: it loads the Work, which loads the op registry (test/pool/neutral.test.ts).

import { describe, expect, it } from "vitest";
import { fenceOnlyCards, newRun, rewardCards, seed } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { EVENTS, betOf, givesOf } from "../../content/events.ts";
import { RUN_POOL, STARTER_DECK } from "../../content/pool/skeleton.ts";
import { TRADER_KINDS } from "../../content/pool/trader.ts";
import { kindId } from "../../mechanics/course/kinds.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";

const KEYS = Object.keys(TRADER_KINDS) as (keyof typeof TRADER_KINDS)[];
const ids = KEYS.map((k) => kindId(k as KindKey) as string);

describe("P-trader: sold on her second shelf alone", () => {

  it("never a fight's reward, an event's, the first morning's, the bench's or a start deck's", () => {
    expect(fenceOnlyCards(game).map((c) => c.id as string).sort()).toEqual([...ids].sort());
    for (const c of rewardCards(game)) expect(ids).not.toContain(c.id);
    for (const id of ids) {
      expect(game.content.starterDeck).not.toContain(id);
      expect(game.content.firstChoice?.cards ?? []).not.toContain(id);
    }
    for (const k of [...STARTER_DECK, ...RUN_POOL.seeds, ...Object.values(RUN_POOL.partners).flat(), ...RUN_POOL.bench]) expect(KEYS as readonly string[]).not.toContain(k);
    // An event makes a card by its kind (content/events.ts `card`): none of hers.
    for (const ev of EVENTS)
      for (const ch of ev.choices) {
        const changes = [...ch.pays, ...givesOf(ch), ...(betOf(ch) ?? []).flatMap((o) => o.gets)];
        for (const x of changes) if (x.k === "card") expect(KEYS as readonly string[], ev.id).not.toContain(x.kind);
      }
    // A run starts with the pack as it is: core's `economyFaults` refuses a shop-only card in any of these.
    expect(() => newRun(game, { seed: seed(1), difficulty: "regular" })).not.toThrow();
  });
});
