// The owner, 8 December 2026 (BRIEF 5.19): "Also consistent double card rewards for elites ... having two makes elites
// really good." The first game pays them as one choice of five after the relics.

import { expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { legalAction, observe, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { encounterState, makeBot, publicModel } from "../src/index.ts";

it("a hard fight won pays a relic, then one choice of five cards: a power, a rare and three more", () => {
  const { cases, cards, economy } = noir.content;
  const hard = Object.values(cases).find((c) => c.tier === "elite" && c.act === 1)!;
  const deck = noir.content.starterDeck.map((card) => ({ card, upgraded: true }));
  let s: GameState = encounterState(noir, { caseId: hard.id, difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: 999 }, 7);
  const bot = makeBot(noir, { bot: "greedy" });
  bot.reset();
  const paid: { readonly choice: string; readonly options: readonly unknown[] }[] = [];
  while (s.screen.screen === "encounter" || s.screen.screen === "reward") {
    const obs = observe(noir, s);
    if (s.screen.screen === "reward") paid.push(s.screen.queue[0]!);
    const key = s.screen.screen === "reward" ? obs.legal[0]!.key : bot.decide(obs, publicModel(noir, s)).key;
    const r = step(noir, s, legalAction(noir, s, key)!.action, { events: false });
    if (!r.ok) throw new Error("refused");
    s = r.state;
  }
  expect(paid.slice(0, 2).map((c) => c.choice)).toEqual(["eliteRelic", "card"]);
  const five = (paid[1]!.options as readonly { readonly card: keyof typeof cards }[]).map((o) => o.card);
  expect([new Set(five).size, economy.powers!.includes(five[0]!), cards[five[1]!]!.rarity]).toEqual([5, true, "rare"]);
});
