// The player that chooses its cards by trial fights (src/trial-draft.ts): it takes the card that wins fights and leaves
// the one that does nothing, by what a person can see, for a bounded share of the run's work; and the flag that asks for it
// changes no other player.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { CardId, Game, GameState } from "@yard/core";
import { legalAction, newRun, observe, seed, step } from "@yard/core";
import type { Bot } from "../src/index.ts";
import { BOT_DEFAULTS, makeBot, publicModel } from "../src/index.ts";
import type { Ask } from "../src/kit-play.ts";
import { playerOf } from "../src/kit-play.ts";
import type { Tried } from "../src/trial-draft.ts";
import { TRIAL_DRAFT, TrialDraftBot, foesAhead } from "../src/trial-draft.ts";
import { game as stub } from "../../../games/stub-map/content/index.ts";

const [STRIKE, GUARD, LOOK] = ["scaffold_strike", "scaffold_guard", "scaffold_look"].map((c) => c as CardId) as [CardId, CardId, CardId];
const [AXE, STONE] = ["scaffold_heavy", "scaffold_brace"].map((c) => c as CardId) as [CardId, CardId];

/** The map's fixture with one foe a case, at a health that takes turns, a card that hits like three Strikes, and one that does nothing. */
const game: Game = (() => {
  const { content } = stub;
  const face = (amount: number) => ({ cost: 1, keywords: [], effect: [{ op: "damage", amount, times: 1, target: { sel: "chosen" } }] });
  const cards = {
    ...content.cards,
    [AXE]: { ...content.cards[AXE]!, base: face(18), upgraded: face(24) },
    [STONE]: { ...content.cards[STONE]!, base: { cost: 3, keywords: [], effect: [{ op: "block", amount: 1 }] } },
  };
  const cases = Object.fromEntries(Object.entries(content.cases).map(([id, c]) => [id, { ...c, enemies: c.enemies.slice(0, 1) }]));
  const enemies = Object.fromEntries(Object.entries(content.enemies).map(([id, e]) => [id, { ...e, hp: 90 }]));
  return { ...stub, content: { ...content, cards, cases, enemies } } as unknown as Game;
})();

/** The same game with a fault: its hard fights throw as they start. */
const faulty: Game = {
  ...game,
  content: { ...game.content, cases: Object.fromEntries(Object.entries(game.content.cases).map(([id, c]) => [id, c.tier === "elite" ? { ...c, enemies: ["nobody"] } : c])) },
} as unknown as Game;

const greedy = (g: Game): Bot => makeBot(g, { bot: "greedy" });

/** Plays on with `bot` until `at` holds. */
function until(game: Game, bot: Bot, from: GameState, at: (s: GameState) => boolean): GameState {
  let s = from;
  for (let i = 0; i < 20_000 && s.screen.screen !== "over"; i++) {
    if (at(s)) return s;
    const legal = legalAction(game, s, bot.decide(observe(game, s), publicModel(game, s)).key)!;
    const r = step(game, s, legal.action, { events: false });
    if (!r.ok) throw new Error("refused");
    s = r.state;
  }
  return s;
}

const isReward = (s: GameState): boolean => s.screen.screen === "reward" && s.screen.queue[0]?.choice === "card";

/** The first card reward of a run on `n`, offering `cards` in place of what was rolled. */
function offered(n: number, cards: readonly string[]): GameState {
  const s = until(game, greedy(game), newRun(game, { seed: seed(n), difficulty: "regular" }), isReward);
  if (s.screen.screen !== "reward") throw new Error(`the run on ${n} met no card reward`);
  const [head, ...rest] = s.screen.queue;
  return { ...s, screen: { ...s.screen, queue: [{ ...head!, options: cards.map((card) => ({ card, tier: 0 })) } as unknown as NonNullable<typeof head>, ...rest] } };
}

/** What the player answers at `s`, and what its trials were. A budget for its trials is given by hand: it has fought nothing yet. */
function answer(s: GameState, more: Partial<typeof TRIAL_DRAFT> = {}, on: Game = game): { readonly key: string; readonly tried: Tried | null } {
  const bot = new TrialDraftBot(on, greedy(on), BOT_DEFAULTS, { ...TRIAL_DRAFT, least: 12, ...more });
  let tried: Tried | null = null;
  bot.onTried = (t) => void (tried = t);
  bot.reset();
  const { key } = bot.decide(observe(on, s), publicModel(on, s));
  return { key, tried };
}

describe("a card reward", () => {
  it("is answered with the card that wins fights, wherever it stands in the offer, and passed when no card helps", () => {
    for (const n of [1, 2]) {
      expect(answer(offered(n, [STONE, AXE, LOOK])).key).toBe(`takeCard:${AXE}`);
      expect(answer(offered(n, [AXE, STONE])).key).toBe(`takeCard:${AXE}`);
      // Five of it in the deck, so that dead weight shows over the luck of a dozen fights.
      expect(answer(offered(n, [STONE]), { copies: 5 }).key).toBe("skipCard");
    }
  });

  it("is answered by what the player can see: another seed under the same screen changes neither the trials nor the answer", () => {
    const s = offered(3, [STONE, AXE, GUARD]);
    const other: GameState = { ...s, run: { ...s.run, seed: seed(987_654) } };
    expect(observe(game, other)).toEqual(observe(game, s));
    expect(answer(other)).toEqual(answer(s));
  });

  it("gives every option the same foe on the same shuffles in a round: two offers of one card come out alike", () => {
    const { tried } = answer(offered(4, [STRIKE, STONE]), { behind: 99, most: 12 });
    expect(tried!.options.map((o) => o.scores.length)).toEqual([12, 12, 12]);
    expect(tried!.bouts.map((b) => b.k)).toEqual(Array.from({ length: 12 }, (_, k) => k));
    // The deck as it stands fights the same fights whatever is offered beside it.
    const pass = (t: Tried): readonly number[] => t.options.find((o) => o.key === "skipCard")!.scores;
    const again = answer(offered(4, [STRIKE, STONE]), { behind: 99, most: 12 }).tried!;
    expect(pass(again)).toEqual(pass(tried!));
  });
});

describe("a foe whose fight the game itself breaks off with an error", () => {
  it("tells nothing of any card: the fights that ran decide, and where none ran the player's own choice stands", () => {
    const s = offered(1, [STONE, AXE]);
    const { key, tried } = answer(s, { least: 24 }, faulty);
    expect(key).toBe(`takeCard:${AXE}`);
    expect(tried!.bouts.length).toBeLessThan(24);
    expect(new Set(tried!.bouts.map((b) => b.foe.tier))).toEqual(new Set(["boss"]));
    const own = greedy(faulty).decide(observe(faulty, s), publicModel(faulty, s)).key;
    expect(answer(s, { weigh: { normal: 0, elite: 1, boss: 0 } }, faulty)).toEqual({ key: own, tried: null });
  });
});

describe("the trials of a run", () => {
  it("take no more work than their share of the run's own fights, but for the rounds every reward gets", () => {
    const share = 2;
    const bot = new TrialDraftBot(game, makeBot(game, { bot: "t2" }), BOT_DEFAULTS, { ...TRIAL_DRAFT, least: 1, most: 1000, behind: 99, share, ahead: 0 });
    const rewards: Tried[] = [];
    bot.onTried = (t) => void rewards.push(t);
    bot.reset();
    until(game, bot, newRun(game, { seed: seed(5), difficulty: "regular" }), () => false);
    expect(rewards.length).toBeGreaterThan(1);
    const { fought, tried } = bot.worked;
    expect(tried).toBeGreaterThan(0.5 * share * fought);
    // The last round of a reward is played to its end, whatever is left.
    const round = Math.max(...rewards.map((t) => t.work / t.bouts.length));
    expect(tried).toBeLessThan(share * fought + 2 * round);
  });

  it("are fought against foes of this act and the later ones, never a case the board has closed", () => {
    const start = newRun(game, { seed: seed(6), difficulty: "regular" });
    const foes = foesAhead(game, start.run);
    expect(new Set(foes.map((f) => f.tier))).toEqual(new Set(["normal", "elite", "boss"]));
    expect(foes.filter((f) => f.tier === "boss").length).toBe(game.content.acts.length);
  });
});

describe("the flag", () => {
  const { pack } = JSON.parse(readFileSync(join(import.meta.dirname, "../../../games/stub-map/game.json"), "utf8")) as { pack: Ask["pack"] };
  const ask = async (draft?: string) => playerOf({ game: "stub-map", pack, player: "--bot greedy", laid: draft === undefined ? {} : { draft } });

  it("lays the trials on the build's own player; every other way to draft goes to the build's sim as it did, and no flag changes nothing", async () => {
    expect((await ask()).plays).toBe("--bot greedy");
    expect((await ask("random:1")).plays).toBe("--bot greedy --draft random:1");
    expect((await ask("trials")).plays).toBe("--bot greedy --draft trials");
    const row = async (draft?: string) => { const { seconds: _s, plays: _p, ...r } = await (await ask(draft)).play({ seed: 11, difficulty: "regular", salt: 0 }); return r; };
    expect(await row("trials")).toEqual(await row("trials"));
    expect((await row("none")).cards.every((c) => c.took === null)).toBe(true);
  }, 60_000);
});
