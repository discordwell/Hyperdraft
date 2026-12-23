
import { describe, expect, it } from "vitest";
import { atLine, sweep } from "../../../../packages/shell/node/sweep.tsx";
import { newRun, observe, seed } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import client from "../index.tsx";
import { pilesOf } from "../pages/deck.tsx";
import { fight, play } from "../../test/table.ts";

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

  // In a fight the bar counted Fireflies and Shadows among "every card you own" (2026-12-22).
  it("holds no card that this fight made", () => {
    const before = fight(["openjar", "wisp", "fold", "fold", "fold", "fold"]), after = play(before, "play:1", "play:2");
    expect(client.engine.observe(after).run.deck.length).toBeGreaterThan(6);
    expect(client.engine.observe(after).owned.map((c) => c.uid)).toEqual(client.engine.observe(before).run.deck.map((c) => c.uid));
  });
});
