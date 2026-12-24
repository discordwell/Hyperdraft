// What makes two cards of the deck one kind (bench.tsx `copyOf`), laid out once with its count at the Cash Cow's and in the
// engine shed. Regression (T7 r1 verifier finding 6): keyed by the
// card alone, an upgraded copy piled under its plain copies, and no test failed. From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/piles.test.tsx

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { newRun, observe, seed } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import type { LtObs } from "../shape.tsx";
import { copyOf, kindsOf } from "../bench.tsx";

/** A new run's deck, with the first copy of its first card worked on once. */
function deckWithOneUpgraded() {
  const s = newRun(game, { seed: seed(11), difficulty: "regular" });
  const first = Object.values(s.run.deck)[0]!;
  const up: GameState = { ...s, run: { ...s.run, deck: { ...s.run.deck, [first.uid]: { ...first, tier: first.tier + 1 } } } };
  return { plain: observe(game, s).run.deck, worked: observe(game, up).run.deck, uid: first.uid };
}

const laid = (deck: ReturnType<typeof deckWithOneUpgraded>["plain"]) => kindsOf({ inner: { run: { deck } } } as unknown as LtObs, deck.map((c) => c.uid as unknown as number));

describe("a deck's kinds", () => {
  it("lays plain copies of a card out as one", () => {
    const { plain } = deckWithOneUpgraded();
    expect(laid(plain).length).toBe(new Set(plain.map((c) => c.card)).size);
  });

  it("keeps an upgraded copy apart from its plain copies, so its face is seen", () => {
    const { worked, uid } = deckWithOneUpgraded();
    expect(worked.find((c) => c.uid === uid)!.tier).toBeGreaterThan(0);
    const kinds = laid(worked);
    expect(kinds.find((k) => k.includes(uid as unknown as number))).toEqual([uid]);
    expect(kinds.length).toBe(new Set(worked.map((c) => c.card)).size + 1);
  });

  it("keeps a copy riding a Berth apart from the same card not riding one", () => {
    const { plain } = deckWithOneUpgraded();
    const a = plain[0]!;
    const b = plain.find((c) => c.uid !== a.uid && c.card === a.card)!;
    expect(copyOf(a, 2)).not.toBe(copyOf(b, undefined));
    expect(copyOf(a, undefined)).toBe(copyOf(b, undefined));
  });
});
