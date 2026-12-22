
import { describe, expect, it } from "vitest";
import { atLine, sweep } from "../../../../harness/checks/page/sweep.tsx";
import { newRun, observe, seed } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import client from "../index.tsx";
import { pilesOf } from "../pages/deck.tsx";

const out = sweep(client, game);

describe("this client's pages, every card kind in every place", () => {
  it("reaches the game's pages from its pack", () => {
    expect(out.blind).toBeNull();
    expect(out.pages).toBeGreaterThan(0);
  });

  it("draws every card in hand, laid and offered: no page throws, is blank or leaves the card out", () => {
    expect(out.renders.map((f) => `${atLine(f)}: ${f.fault}: ${f.message}`)).toEqual([]);
  });

  it("says only what the engine's step does: each claim it draws is held to the step it names", () => {
    expect(out.says.map((f) => `${atLine(f)}: ${f.message}`)).toEqual([]);
    expect(out.claims.read).toBeGreaterThan(0);
  });
});

describe("a deck laid out in piles", () => {
  it("counts the copies of a card in one place, an upgraded one apart, and loses none", () => {
    const run = newRun(game, { seed: seed(1), difficulty: "hard" });
    const deck = observe(game, run).run.deck;
    const [first, ...rest] = deck;
    const piles = pilesOf([{ ...first!, tier: 1, text: "Better." }, ...rest]);
    expect(piles.length).toBeLessThan(deck.length);
    expect(piles.flatMap((p) => p.uids).sort()).toEqual(deck.map((c) => c.uid).sort());
    expect(piles.find((p) => p.card.text === "Better.")?.uids).toEqual([first!.uid]);
  });
});
