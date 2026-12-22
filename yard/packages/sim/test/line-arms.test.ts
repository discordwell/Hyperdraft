// The line arms (the doubled pool's plan, section 7, U4, and its measure (c)): does focus with a splash beat mono and
// an even mix? `--line <deck>` drafts a line first (run weights `home` and `off`, `neutral` for a card of no line, so
// `--run neutral=-1000` with `--run off=-1000` is mono), `--line even` takes the line furthest under the deck's mean
// first; each arm's defaults are run-policy.ts LINE_WEIGHTS. Each arm reports its deck's size at each boss, so an arm
// starved of offers is not read as the rule holding.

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
    expect([mono.run.weights["home"], mono.run.weights["off"], mono.run.weights["neutral"], mono.run.weights["even"], mono.variant.line]).toEqual([100, -1000, -1000, 100, "grifter"]);
    // A line arm's home and off are its own, laid over the table's (the archetype arm's 5 and -6 per home symbol).
    expect(botOptions(parseFlags(["--skill", "expert", "--archetype", "boot"]).spec).run.weights["home"]).toBe(5);
    // Without a line arm the table's weights are its own: a frozen expert's names stay the trunk's.
    expect(botOptions(parseFlags(["--skill", "expert"]).spec).run.weights["neutral"]).toBeUndefined();
    expect(() => parseFlags(["--line", "bruiser", "--archetype", "boot"])).toThrow(/give one/);
    expect(() => makeBot(noir, { bot: "greedy", line: "fisticuffs" })).toThrow(/lines are bruiser/);
    expect(() => makeBot(noir, { bot: "greedy", line: "even" })).not.toThrow();
  });
});

/** Each card reward of a greedy Regular run on each seed: the cards offered and the card taken (null for a skip). */
function draftOf(spec: { readonly line?: string }, seeds: readonly number[]): { offered: string[]; taken: string | null }[][] {
  return seeds.map((s) => {
    const picks: { offered: string[]; taken: string | null }[] = [];
    playMeasuredRun(noir, s, makeBot(noir, { bot: "greedy", ...spec }), newStats(), {
      difficulty: "regular", cap: 20_000, tier0: "off",
      onStep: ({ before, action }) => {
        const sc = before.screen;
        if (sc.screen !== "reward" || sc.queue[0]?.choice !== "card" || (action.t !== "takeCard" && action.t !== "skipCard")) return;
        picks.push({ offered: sc.queue[0].options.map((o) => o.card as string), taken: action.t === "takeCard" ? action.card : null });
      },
    });
    return picks;
  });
}

// The U4 verifier's reading (2026-12-20): at the archetype arm's weights (home 5, off -6) the focus arm took its line's
// card at about half the rewards that offered one and 11 of 20 runs drafted exactly as the base did; the even arm 13 of
// 20. Measure (c) would have read the base drafter against itself.
describe("each arm at its own weights drafts apart from the base, over whole runs", () => {
  it("focus takes its line's card first where one is offered and leans the deck on it; even spreads the deck over the lines", () => {
    // Twelve runs an arm (2026-12-20): `top` is a mean of each run's share, and a run lost in Act 1 holds 3 to 5 line
    // cards, where 2 of 4 reads 0.5. On the first three seeds the base drafter read below the even arm with the
    // Legwork's and the Fixer's new cards (-0.012) and with all four decks' (-0.008), from one such run, while on
    // twelve it read above it by 0.067 and 0.111 (and by 0.072 and 0.092 on dev[6100..6112)).
    const seeds = seedsOf("dev", 12, 4900);
    const base = draftOf({}, seeds);
    const focus = draftOf({ line: "bruiser" }, seeds);
    const even = draftOf({ line: EVEN_LINE }, seeds);
    const isLine = (card: string, line: string) => (lineShares(noir, card)[line] ?? 0) === 1;
    // The share of rewards offering a Bruiser card at which one was taken.
    const first = (runs: ReturnType<typeof draftOf>) => {
      const offered = runs.flat().filter((p) => p.offered.some((c) => isLine(c, "bruiser")));
      return offered.filter((p) => p.taken !== null && isLine(p.taken, "bruiser")).length / offered.length;
    };
    // Each run's largest line's share of the line cards it took, over the runs.
    const top = (runs: ReturnType<typeof draftOf>, line?: string) => runs.reduce((a, picks) => {
      const held: Record<string, number> = {};
      for (const p of picks) for (const [l, v] of Object.entries(p.taken === null ? {} : lineShares(noir, p.taken))) held[l] = (held[l] ?? 0) + v;
      const all = Object.values(held).reduce((t, v) => t + v, 0);
      return a + (all === 0 ? 0 : (line === undefined ? Math.max(...Object.values(held)) : (held[line] ?? 0)) / all);
    }, 0) / runs.length;
    const sameAsBase = (runs: ReturnType<typeof draftOf>, rewards = 0) => runs.filter((picks, i) => picks.length >= rewards && JSON.stringify(picks.map((p) => p.taken)) === JSON.stringify(base[i]!.map((p) => p.taken))).length;
    // Against the base, never against a share of its own: that one moves with every card rewritten.
    expect(first(focus) - first(base)).toBeGreaterThan(0.2);
    // Its line is more of its deck than whichever line the base happens to lean on.
    expect(top(focus, "bruiser")).toBeGreaterThan(top(base));
    // The even arm's largest line is a smaller share of its deck than the base's, and far smaller than the focus arm's
    // line. On the doubled pool whole (2026-12-20) the base spreads its own deck nearly as the even arm does: 0.372
    // against 0.330 on these seeds (0.042 apart; 0.078 on dev[6100..6112), 0.049 over 36 seeds), where the pools before
    // the relics read 0.09 to 0.12. The gap is the base's and not the arm's: with `even` at 1000, which takes the line
    // furthest under at every reward, it reads 0.061. So the line is 0.03 (it was 0.05), and the arm is held against
    // the focus arm too, the comparison measure (c) makes.
    expect(top(base) - top(even)).toBeGreaterThan(0.03);
    expect(top(focus, "bruiser") - top(even)).toBeGreaterThan(0.2);
    // A run lost in Act 1 takes four or five cards, and the even arm can take the same few as the base: with the five
    // decks' and the bridges' new cards (2026-12-20) it did on 2 of the 12 seeds, runs of 4 and 5 rewards (it read 0 of
    // 12 on the pools before). The fault this holds off was 11 and 13 runs of 20, whole runs among them. So no run of 8
    // rewards or more drafts as the base did, the focus arm never does, and the even arm on 2 of the 12 at most.
    expect([sameAsBase(focus), sameAsBase(focus, 8), sameAsBase(even, 8)]).toEqual([0, 0, 0]);
    expect(sameAsBase(even)).toBeLessThanOrEqual(2);
    // 36 greedy runs: about 60 s on an idle machine.
  }, 1_200_000);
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
  });

  it("sim:ab reports each arm's mean deck at each boss", () => {
    const row = (seed: number, decks: number[]): RunRow => ({ seed, result: "lost", act: 2, day: 1, encounters: 9, hpCurve: [], fightHp: [], bossHp: 10, bossDecks: decks, botSeconds: 0, seconds: 0 });
    const s = summarise([row(1, [20, 30]), row(2, [22])], [row(1, [14]), row(2, [16, 20])]);
    expect(s.decksA).toEqual([21, 30]);
    expect(s.decksB).toEqual([15, 20]);
  });
});
