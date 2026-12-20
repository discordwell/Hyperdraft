// The line arms (the doubled pool's plan, section 7, U4, and its measure (c)): does focus with a splash beat mono and
// an even mix? `--line <deck>` drafts a line first (run weights `home` and `off`, `neutral` for a card of no line, so
// `--run neutral=-1000` with `--run off=-1000` is mono), `--line even` takes the line furthest under the deck's mean
// first. Each arm reports its deck's size at each boss, so an arm starved of offers is not read as the rule holding.

import { describe, expect, it } from "vitest";
import type { Action, GameState, Observation } from "@yard/core";
import { actionKey, legalAction, newRun, observe, seed, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import type { RunRow, RunVariant } from "../src/index.ts";
import { BOT_DEFAULTS, EVEN_LINE, NO_VARIANT, botOptions, flat, RUN_POLICY, SearchBot, lineBonus, lineShares, linesOf, makeBot, newStats, parseFlags, playMeasuredRun, publicModel, runChoice, seedsOf, summarise } from "../src/index.ts";

const W = RUN_POLICY.weights;

describe("a game's lines", () => {
  it("are its decks, each with the symbol its own cards show most", () => {
    expect(Object.fromEntries(linesOf(noir))).toEqual({ bruiser: "boot", fixer: "key", grifter: "lips", legwork: "lens", scholar: "book" });
  });

  it("a card is its line's; a bridge half each of the two lines whose symbols it shows; a neutral card or a drink no line's", () => {
    expect(lineShares(noir, "flurry")).toEqual({ bruiser: 1 });
    expect(lineShares(noir, "telegraphed")).toEqual({ bruiser: 0.5, legwork: 0.5 });
    expect(lineShares(noir, "bourbon")).toEqual({});
    expect(lineShares(noir, "jab")).toEqual({});
  });
});

describe("what a line arm adds to taking a card", () => {
  it("focus: home for its line, off for another's, a bridge by its shares, neutral for none", () => {
    const w = { ...W, home: 5, off: -6, neutral: -2 };
    expect(lineBonus(noir, "flurry", "bruiser", [], w)).toBe(5);
    expect(lineBonus(noir, "bluff", "bruiser", [], w)).toBe(-6);
    expect(lineBonus(noir, "telegraphed", "bruiser", [], w)).toBeCloseTo(-0.5);
    expect(lineBonus(noir, "bourbon", "bruiser", [], w)).toBe(-2);
  });

  it("even: each card its lines are under the deck's mean line, the one furthest under first", () => {
    const w = { ...W, even: 4 };
    const deck = ["flurry", "haymaker", "sucker_punch", "bluff"].map((card) => ({ card }));
    // Four line cards over five lines: a mean of 0.8. Bruiser holds 3, grifter 1, legwork none.
    expect(lineBonus(noir, "flurry", EVEN_LINE, deck, w)).toBeCloseTo(4 * (0.8 - 3));
    expect(lineBonus(noir, "bluff", EVEN_LINE, deck, w)).toBeCloseTo(4 * (0.8 - 1));
    expect(lineBonus(noir, "canvass", EVEN_LINE, deck, w)).toBeCloseTo(4 * 0.8);
    expect(lineBonus(noir, "bourbon", EVEN_LINE, deck, w)).toBe(0);
  });
});

/** The first card reward of a greedy run, offering exactly these cards. */
function rewardOf(cards: readonly string[]): Observation {
  const bot = new SearchBot(noir, BOT_DEFAULTS, true);
  let state: GameState = newRun(noir, { seed: seed(seedsOf("dev", 1, 4700)[0]!), difficulty: "regular" });
  for (let i = 0; i < 5_000; i++) {
    const obs = observe(noir, state);
    if (obs.screen.view === "reward" && obs.screen.choice.choice === "card") {
      const options = cards.map((c) => ({ card: c as never, name: c, type: "skill" as const, rarity: "common" as const, cost: 1, symbols: [], upgraded: false, tier: 0, tierMark: { word: null, plus: 0 }, text: "", upgrade: null }));
      const legal = [...cards.map((c) => ({ t: "takeCard", card: c }) as Action), { t: "skipCard" } as Action].map((action) => ({ key: actionKey(action), action }));
      return { ...obs, screen: { ...obs.screen, choice: { choice: "card", take: null, options } }, legal } as Observation;
    }
    const r = step(noir, state, legalAction(noir, state, bot.decide(obs, publicModel(noir, state)).key)!.action, { events: false });
    if (!r.ok) throw new Error("rejected");
    state = r.state;
  }
  throw new Error("no card reward reached");
}

const pick = (obs: Observation, v: RunVariant, w = W) => runChoice(noir, obs, { ...RUN_POLICY, weights: w }, v)[0]!.legal.action;

describe("a line arm drafts", () => {
  it("its line over another line's card the base drafter takes; mono skips a neutral card it would take", () => {
    const offer = rewardOf(["flurry", "the_long_con"]);
    expect(pick(offer, NO_VARIANT)).toEqual({ t: "takeCard", card: "the_long_con" });
    expect(pick(offer, { ...NO_VARIANT, line: "bruiser" }, { ...W, home: 5, off: -1000 })).toEqual({ t: "takeCard", card: "flurry" });
    const neutral = rewardOf(["bourbon"]);
    expect(pick(neutral, NO_VARIANT)).toEqual({ t: "takeCard", card: "bourbon" });
    expect(pick(neutral, { ...NO_VARIANT, line: "bruiser" }, { ...W, neutral: -1000 })).toEqual({ t: "skipCard" });
  });

  it("is a flag: --line names a line of the game or even, never beside --archetype; its weights are set with --run", () => {
    expect(parseFlags(["--skill", "expert", "--line", "grifter"]).spec.line).toBe("grifter");
    const mono = botOptions(parseFlags(["--skill", "expert", "--line", "grifter", "--run", "off=-1000", "--run", "neutral=-1000"]).spec);
    expect([mono.run.weights["off"], mono.run.weights["neutral"], mono.run.weights["even"], mono.variant.line]).toEqual([-1000, -1000, 5, "grifter"]);
    // Without a line arm the table's weights are its own: a frozen expert's names stay the trunk's.
    expect(botOptions(parseFlags(["--skill", "expert"]).spec).run.weights["neutral"]).toBeUndefined();
    expect(() => parseFlags(["--line", "bruiser", "--archetype", "boot"])).toThrow(/give one/);
    expect(() => makeBot(noir, { bot: "greedy", line: "fisticuffs" })).toThrow(/lines are bruiser/);
    expect(() => makeBot(noir, { bot: "greedy", line: "even" })).not.toThrow();
  });
});

describe("each arm's deck at each boss", () => {
  it("a run's row holds the deck's size as each boss case started", () => {
    const sizes: number[] = [];
    const stats = newStats();
    const row = playMeasuredRun(noir, seedsOf("dev", 1, 4800)[0]!, makeBot(noir, { bot: "greedy" }), stats, {
      difficulty: "regular", cap: 20_000, tier0: "off",
      onStep: (s) => {
        for (const e of flat(s.events)) if (e.e === "encounterStarted" && noir.content.cases[e.case]?.tier === "boss") sizes.push(Object.values(s.after.run.deck).filter((c) => c.lifetime === "run").length);
      },
    });
    expect(row.bossHp === null ? 0 : 1).toBeLessThanOrEqual(row.bossDecks!.length);
    expect(row.bossDecks).toEqual(sizes);
    expect(stats.bossDeckN).toEqual(sizes.map(() => 1));
  }, 60_000);

  it("sim:ab reports each arm's mean deck at each boss", () => {
    const row = (seed: number, decks: number[]): RunRow => ({ seed, result: "lost", act: 2, day: 1, encounters: 9, hpCurve: [], fightHp: [], bossHp: 10, bossDecks: decks, botSeconds: 0, seconds: 0 });
    const s = summarise([row(1, [20, 30]), row(2, [22])], [row(1, [14]), row(2, [16, 20])]);
    expect(s.decksA).toEqual([21, 30]);
    expect(s.decksB).toEqual([15, 20]);
  });
});
