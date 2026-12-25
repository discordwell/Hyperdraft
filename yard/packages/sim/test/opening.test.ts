// The run's first choice held to one card or relic (`--opens THING`; src/opening.ts).

import { describe, expect, it } from "vitest";
import { newRun, observe, seed, step } from "@yard/core";
import { publicModel } from "../src/index.ts";
import type { Bot } from "../src/index.ts";
import { OpensWith } from "../src/opening.ts";
import { game } from "../../../games/delve/content/index.ts";
import { game as mothlight } from "../../../games/mothlight/content/index.ts";

/** Skips where it may, else takes what comes first. */
const passes: Bot = { name: "passes", reset: () => {}, decide: (obs) => ({ key: (obs.legal.find((l) => l.action.t === "skipCard" || l.action.t === "leaveRelic") ?? obs.legal[0]!).key, steps: 0, search: null }) };
const start = newRun(game, { seed: seed(1), difficulty: "hard" });
const obs = observe(game, start);
const offered = obs.legal.flatMap(({ action }) => (action.t === "takeCard" ? [action.card] : []));
const key = (card: string, at = start): string => new OpensWith(passes, card).decide(observe(game, at), publicModel(game, at)).key;

describe("a run opened with a card", () => {
  // Stays: a run asked to open with a card opens with it, 23 December 2026.
  it("takes the card that is laid out, wherever it lies", () => {
    expect(offered.length).toBeGreaterThan(1);
    expect(offered.map((c) => key(c))).toEqual(offered.map((c) => `takeCard:${c}`));
  });

  it("leaves the choice to the player where the card is not laid out", () => {
    const other = Object.keys(game.content.cards).find((c) => !(offered as readonly string[]).includes(c))!;
    expect(key(other)).toBe(passes.decide(obs, publicModel(game, start)).key);
  });

  it("leaves every later choice to the player", () => {
    const next = step(game, start, obs.legal.find((l) => l.action.t === "takeCard")!.action, { events: false });
    if (!next.ok) throw new Error("the card could not be taken");
    expect(key(offered[0]!, next.state)).toBe(passes.decide(observe(game, next.state), publicModel(game, next.state)).key);
  });
});

describe("a run opened with a relic", () => {
  const at = newRun(mothlight, { seed: seed(1), difficulty: "hard" });
  const page = observe(mothlight, at);
  const relics = page.legal.flatMap(({ action }) => (action.t === "takeRelic" ? [action.relic] : []));
  const opens = (relic: string): string => new OpensWith(passes, relic).decide(page, publicModel(mothlight, at)).key;

  it("takes the relic that is laid out, wherever it lies, and else leaves the choice to the player", () => {
    expect(relics.length).toBeGreaterThan(1);
    expect(relics.map((r) => opens(r))).toEqual(relics.map((r) => `takeRelic:${r}`));
    const other = Object.keys(mothlight.content.relics).find((r) => !(relics as readonly string[]).includes(r))!;
    expect(opens(other)).toBe(passes.decide(page, publicModel(mothlight, at)).key);
  });
});
