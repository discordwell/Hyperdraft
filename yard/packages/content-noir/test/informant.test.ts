// Asking Opal Finch for a kind of card, through the run's own steps (core run/informant.ts). The promises: what is named is
// what is laid out, whatever tier it comes at (29 December 2026, with the telephone itself); it costs the price that stood
// there and no day; a run saved while the cards lie there goes on.

import { describe, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { SCHEMA, cardDef, cardTextAt, contentHash, initialRun, legalActions, observe, seed } from "@yard/core";
import { noir } from "../src/index.ts";
import { act } from "./callers-kit.ts";

const { informant } = noir.content;
const hash = contentHash(noir.content);
const morning = (inAct: 1 | 3, gold: number, n: number): GameState => {
  const run = initialRun(noir, { seed: seed(n), difficulty: "hard", forced: {}, flags: [] } as never);
  return { schema: SCHEMA, contentHash: hash, run: { ...run, act: inAct, day: 5, gold, called: noir.content.callers!.list.map((c) => ({ id: c.id, way: "", act: c.act, day: 1 })) }, screen: { screen: "board" } };
};
const telephone = (s: GameState) => {
  const { screen } = observe(noir, s);
  return screen.view === "board" ? screen.informant! : null;
};

describe("whom he asks on the telephone", () => {
  it("lays out cards that say the word, for the price that stood there, and the same day goes on", () => {
    for (const word of informant!.words) {
      for (let k = 0; k < 6; k++) {
        const s = morning(k === 0 ? 1 : 3, 100, 100 + k);
        const { price, words } = telephone(s)!;
        const laid = act(s, words.find((w) => w.id === word.id)!.key!, noir);
        const { screen } = observe(noir, laid);
        if (screen.view !== "reward" || screen.choice.choice !== "card") throw new Error("no cards");
        expect(screen.choice.options.length).toBe(noir.content.economy.offerSize);
        for (const o of screen.choice.options) expect(word.forms.some((f) => cardTextAt({ game: noir, combat: null }, cardDef(noir.content, o.card), o.tier).includes(f)), `${o.card} at tier ${o.tier} for ${word.word}`).toBe(true);
        expect(laid.run.gold).toBe(100 - price);
        const back = act(JSON.parse(JSON.stringify(laid)) as GameState, `takeCard:${screen.choice.options[0]!.card}`, noir);
        expect([back.screen.screen, back.run.day, Object.keys(back.run.deck).length]).toEqual(["board", s.run.day, Object.keys(s.run.deck).length + 1]);
        expect(telephone(back)!.price).toBeGreaterThan(price);
      }
    }
  });

  it("asks for nothing he cannot pay for", () => {
    const s = morning(1, 10, 7);
    expect(telephone(s)!.words.every((w) => w.key === null)).toBe(true);
    expect(legalActions(noir, s).some((l) => l.key.includes("ask:"))).toBe(false);
  });
});
