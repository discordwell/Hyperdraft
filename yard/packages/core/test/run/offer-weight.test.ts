// A card reward's roll weighted by the defining module (Mechanic.offerWeight; ask T3-weights, T3-reward-weight; LN2066
// (1) narrowed by LN2068a): pelagic's rewards lean toward the deck's colours (LN2008, LN2031). The rarity is rolled as
// before; each card of it is drawn with odds in proportion to its weight (rng.ts drawWeighted), rule 129 still holds,
// a weight of 0 is refused, and a game whose module states no weight rolls exactly the offers it rolled before.

import { describe, expect, it } from "vitest";
import type { ActionCardDef, CardDef, CardId, Game, Mechanic } from "../../src/index.ts";
import { WEIGHT_MOST, cardId, drawFrom, drawWeighted, newRun, rngKeys, rollCardOffer, seed } from "../../src/index.ts";
import { game as scaffold } from "../../../../harness/scaffold/content/index.ts";
import { game as delve } from "../../../../games/delve/content/index.ts";
import { game as beast } from "../../../../games/beast/content/index.ts";
import { noir } from "../../../content-noir/src/index.ts";
import { SEEDS, expectStable } from "../stable-draw.ts";

const KEY = rngKeys.offer("weight-test" as never);

/** The game with its defining module given these members. */
function withDefining(game: Game, more: Partial<Mechanic>): Game {
  const m = game.rules.mechanics;
  return { ...game, rules: { ...game.rules, mechanics: { ...m, defining: { ...m.defining, ...more } } } };
}

/** The scaffold with six commons and nothing else to offer, so every slot draws among the six. */
const SIX: readonly CardId[] = ["a", "b", "c", "d", "e", "f"].map((x) => cardId(`scaffold_six_${x}`));
const look = Object.values(scaffold.content.cards).find((c): c is ActionCardDef => c.type !== "junk" && c.rarity === "common")!;
const sixCards: Record<string, CardDef> = Object.fromEntries(
  Object.values(scaffold.content.cards)
    .filter((c) => c.rarity === "starter" || c.rarity === "special")
    .map((c) => [c.id, c]),
);
for (const id of SIX) sixCards[id] = { ...look, id, name: `Six ${id}` };
const six: Game = { ...scaffold, content: { ...scaffold.content, cards: sixCards as Game["content"]["cards"] } };

describe("rng drawWeighted", () => {
  const pool = ["p1", "p2", "p3", "p4", "p5", "p6", "p7"];

  it("draws what drawFrom draws when every weight is 1", () => {
    for (let n = 1; n <= 400; n++)
      for (let size = 1; size <= pool.length; size++) {
        const some = pool.slice(0, size);
        for (const at of [0, 1, 5]) expect(drawWeighted(seed(n), KEY, at, some, (x) => x, () => 1)).toBe(drawFrom(seed(n), KEY, at, some, (x) => x));
      }
  });

  it("draws each candidate with odds in proportion to its weight", () => {
    const weights: Record<string, number> = { p1: 1, p2: 1, p3: 1, p4: 7 };
    const count = new Map<string, number>();
    const runs = 10000;
    for (let n = 1; n <= runs; n++) {
      const got = drawWeighted(seed(n), KEY, 0, Object.keys(weights), (x) => x, (x) => weights[x]!)!;
      count.set(got, (count.get(got) ?? 0) + 1);
    }
    // 7000 expected for p4 and 1000 for each other; 4.5 standard deviations is about 65 and 135.
    expect(Math.abs((count.get("p4") ?? 0) - 7000)).toBeLessThan(205);
    for (const x of ["p1", "p2", "p3"]) expect(Math.abs((count.get(x) ?? 0) - 1000), x).toBeLessThan(135);
  });

  it("rule 129: a candidate out of the pool changes the draw only where it would have been drawn", () => {
    const weights: Record<string, number> = { p1: 1, p2: 4, p3: 2, p4: 1, p5: 9, p6: 1 };
    const ids = Object.keys(weights);
    let drawn = 0;
    let notDrawn = 0;
    for (const n of SEEDS) {
      const c = expectStable(`seed ${n}`, ids, (gone) => {
        const left = ids.filter((x) => x !== gone);
        const out: string[] = [];
        for (let i = 0; i < 3; i++) {
          const got = drawWeighted(seed(n), KEY, i, left.filter((x) => !out.includes(x)), (x) => x, (x) => weights[x]!);
          if (got !== undefined) out.push(got);
        }
        return out;
      });
      drawn += c.drawn;
      notDrawn += c.notDrawn;
    }
    expect(drawn).toBeGreaterThan(10);
    expect(notDrawn).toBeGreaterThan(10);
  });

  it("refuses a weight that is not a whole number from 1 to WEIGHT_MOST, naming the candidate", () => {
    for (const bad of [0, -1, 1.5, WEIGHT_MOST + 1, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(() => drawWeighted(seed(1), KEY, 0, ["p1", "p2"], (x) => x, (x) => (x === "p2" ? bad : 1))).toThrow(/invalid weight .* for p2/);
    }
  });
});

describe("Mechanic.offerWeight in a card reward's roll", () => {
  it("leans the reward: a card of weight 5 among five of weight 1 is the first card offered half the time", () => {
    const favoured = SIX[3]!;
    const leaning = withDefining(six, { offerWeight: (_g, _r, card) => (card === favoured ? 5 : 1) });
    const runs = 4000;
    let plain = 0;
    let leant = 0;
    for (let n = 1; n <= runs; n++) {
      const run = newRun(six, { seed: seed(n), difficulty: "regular" }).run;
      if (rollCardOffer(six, structuredClone(run), KEY, "normal")[0]!.card === favoured) plain += 1;
      if (rollCardOffer(leaning, structuredClone(run), KEY, "normal")[0]!.card === favoured) leant += 1;
    }
    // 1/6 and 5/10 of 4000: 667 and 2000; 4.5 standard deviations is about 106 and 142.
    expect(Math.abs(plain - runs / 6)).toBeLessThan(106);
    expect(Math.abs(leant - runs / 2)).toBeLessThan(142);
  });

  it("reads the run as the choice comes up", () => {
    const seen: number[] = [];
    const reading = withDefining(six, { offerWeight: (_g, run) => (seen.push(run.gold), 1) });
    const run = newRun(six, { seed: seed(3), difficulty: "regular" }).run;
    rollCardOffer(reading, { ...run, gold: 123 }, KEY, "normal");
    expect(seen.length).toBeGreaterThan(0);
    expect(new Set(seen)).toEqual(new Set([123]));
  });

  it("refuses a weight of 0: LN2031, a card is never leant to nothing", () => {
    const zero = withDefining(six, { offerWeight: (_g, _r, card) => (card === SIX[0] ? 0 : 1) });
    expect(() => {
      for (const n of SEEDS) rollCardOffer(zero, newRun(six, { seed: seed(n), difficulty: "regular" }).run, KEY, "normal");
    }).toThrow(/invalid weight 0 for scaffold_six_a/);
  });

  it("a game whose module states no weight rolls exactly the offers it rolled before: weights of 1 roll the same offers as none", () => {
    for (const [name, game] of [
      ["the scaffold", scaffold],
      ["the first game", noir],
      ["delve", delve],
      ["beast", beast],
    ] as const) {
      const even = withDefining(game, { offerWeight: () => 1 });
      for (let n = 1; n <= 60; n++)
        for (const tier of ["normal", "elite", "rare"] as const) {
          const run = newRun(game, { seed: seed(n), difficulty: "regular" }).run;
          const a = structuredClone(run);
          const b = structuredClone(run);
          expect(rollCardOffer(even, b, KEY, tier), `${name} seed ${n} ${tier}`).toEqual(rollCardOffer(game, a, KEY, tier));
          expect(b.rarePity).toBe(a.rarePity);
        }
    }
  });
});
