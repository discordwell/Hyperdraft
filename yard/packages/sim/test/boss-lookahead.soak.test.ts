// The reference looks past the one enemy turn its leaf sees at a boss (the independent check of Her Mark 5,
// 2026-12-12). T2 values a plan after one enemy turn, and Mayor Hale's threat is his turn 2: on confirm 2000409's board
// (30 HP in, Hale and two Divers, the Deep Shift coming) the expert spent turn 1 on Hale's health, scried Duck+ and
// Crowd Control away, and died on turn 2 to the Gavel, two Shoves and the Dig. The check won the same board by hand
// (turn 1 on a Diver, the Block kept for turn 2), and the rollout player won it. The expert now plays a boss's fight
// by C3 (bots.ts BossSearchBot; SKILLS.expert's --boss-c3), every other fight by T2.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { legalAction, observe, step } from "@yard/core";
import type { Bot } from "../src/index.ts";
import { NOIR, applyOverrides, loadGame, makeBot, parseFlags, publicModel } from "../src/index.ts";

/** Plays a saved fight board to its end with `bot`: how it ended and the turn it ended on. */
function playOut(game: Parameters<typeof makeBot>[0], board: GameState, bot: Bot): { readonly result: string; readonly turn: number; readonly hp: number } {
  let s = board;
  const caseId = s.screen.screen === "encounter" ? s.screen.enc.caseId : "";
  let turn = 0;
  bot.reset();
  for (let i = 0; i < 4000; i++) {
    if (s.screen.screen !== "encounter" || s.screen.enc.caseId !== caseId) break;
    turn = s.screen.enc.turn;
    const d = bot.decide(observe(game, s), publicModel(game, s));
    const r = step(game, s, legalAction(game, s, d.key)!.action, { events: false });
    if (!r.ok) throw new Error(`rejected ${d.key}`);
    s = r.state;
  }
  const result = s.screen.screen === "over" ? s.screen.result : (s.run.lastEncounter?.result ?? "?");
  return { result, turn, hp: s.screen.screen === "over" && s.screen.result === "lost" ? 0 : s.run.hp };
}

const board = (name: string) => JSON.parse(readFileSync(new URL(`./fixtures/${name}.json`, import.meta.url), "utf8")) as GameState;

describe("the reference at a boss sees the enemy turn after next", () => {
  it("at Sluice Gate Nine on confirm 2000409's board it lives through Hale's turn 2, where the one-turn leaf dies on it", async () => {
    const reference = parseFlags(["--skill", "expert", "--hard"]);
    const game = applyOverrides(await loadGame(NOIR), reference.overrides);
    const leafOnly = playOut(game, board("hale-confirm-2000409"), makeBot(game, { bot: "t2" }));
    expect(leafOnly).toMatchObject({ result: "lost", turn: 2 });
    // The answer to turn 2 is the line; whether a deck at 30 HP then fells Hale is the rollouts' luck (the check's rollout
    // player and the lighter one won it, these numbers lost it on turn 4).
    const r = playOut(game, board("hale-confirm-2000409"), makeBot(game, reference.spec));
    expect(r.result === "victory" || r.turn > 2).toBe(true);
  }, 300_000);

  it("at Sluice Gate Nine on confirm 2000367's board it keeps more health than the one-turn leaf (62 in: 26 left)", async () => {
    // The check's mechanism board: T2 plays Everybody Freeze on turn 1, when every enemy already hesitates, and takes
    // 39 on Hale's turn 2; the rollout player held it for turn 2 and lost nothing through turn 7.
    const reference = parseFlags(["--skill", "expert", "--hard"]);
    const game = applyOverrides(await loadGame(NOIR), reference.overrides);
    const leafOnly = playOut(game, board("hale-confirm-2000367"), makeBot(game, { bot: "t2" }));
    expect(leafOnly).toMatchObject({ result: "victory", hp: 26 });
    const r = playOut(game, board("hale-confirm-2000367"), makeBot(game, reference.spec));
    expect(r.result).toBe("victory");
    expect(r.hp).toBeGreaterThan(leafOnly.hp);
  }, 300_000);
});

// A candidate plan is found on one sample and played on others (encounter-search.ts playPlan), where a card it drew,
// scried or put back may not be in hand: on confirm 2001088's Sluice Gate Nine, turn 5, the plan's later play of card 28
// met a rollout sample without it and the engine threw "card 28 is not in the hand", ending a whole run of the reference
// (the arms after the check, 2026-12-13). The plan now stops there and the rollout finishes the turn.
describe("the reference's boss search on a sample its plan does not fit", () => {
  // Stays: "card 28 is not in the hand" ended a run of the reference, 13 December 2026.
  it("decides at confirm 2001088's Sluice Gate Nine, turn 5, where a candidate's play meets a hand without its card", async () => {
    const reference = parseFlags(["--skill", "expert", "--hard"]);
    const game = applyOverrides(await loadGame(NOIR), reference.overrides);
    const s = board("hale-confirm-2001088-t5");
    const bot = makeBot(game, reference.spec);
    expect(() => bot.decide(observe(game, s), publicModel(game, s))).not.toThrow();
  }, 300_000);
});
