// Numbers a lead was told that were not so, each read again: what a run took, what a fight pays, what a turn was about.

import { expect, it } from "vitest";
import type { Game, GameState, Mechanic } from "@yard/core";
import { caseId, cardId, legalActions, step } from "@yard/core";
import type { Bot, BotSpec, RunRow } from "../src/index.ts";
import { FightLog, ForkMeter, RUN_DEFAULTS, T2_DEFAULTS, Waiter, encounterState, fightPays, harvestBoards, makeBot, newStats, payGap, payWords, playBoard, playMeasuredRun, playWaitFight, searchTurn, seedsOf, seen } from "../src/index.ts";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";
import { game as stub } from "../../../games/stub-map/content/index.ts";
import { DUMMY, caseOf, gameWith, skill, start } from "../../content-noir/test/verify/helpers.ts";
import { noir } from "@yard/content-noir";
import { fixture } from "./contract/fixture.ts";
import { JAB, TWO, smithyGame, smithyTurn } from "./ways-game.ts";

/** The game with these members laid on its defining module. */
const ruled = (game: Game, laid: Partial<Mechanic>): Game => ({ ...game, rules: { ...game.rules, mechanics: { ...game.rules.mechanics, defining: { ...game.rules.mechanics.defining, ...laid } } } }) as Game;

// 4 December 2026, the first game: what the log of a run says was offered, taken and played is what was.
it("a run's log books each card offered and taken, and every play", () => {
  const log = new FightLog(stub);
  log.begin();
  const [offers, plays]: [{ options: string[]; pick: number | null }[], string[]] = [[], []];
  const row = playMeasuredRun(stub, 3, makeBot(stub, { bot: "greedy", draft: { kind: "random", take: 0.5, salt: 17 } }), newStats(), {
    ...RUN_DEFAULTS,
    onStep: (s) => {
      log.onStep(s);
      const { screen } = s.before;
      if (screen.screen === "reward" && screen.queue[0]?.choice === "card" && (s.action.t === "takeCard" || s.action.t === "skipCard")) {
        const options = screen.queue[0].options.map((o) => o.card as string);
        offers.push({ options, pick: s.action.t === "skipCard" ? null : options.indexOf(s.action.card) });
      }
      if (s.action.t === "play") plays.push(s.decision.key);
    },
  });
  const told = log.finish(row);
  expect(new Set(offers.map((o) => o.pick === null)).size).toBe(2);
  expect(told.picks.map((p) => ({ options: p.options.map(([c]) => c), pick: p.pick }))).toEqual(offers);
  expect(told.fights.reduce((n, f) => n + f.play.plays, 0)).toBe(plays.length);
});

// 11 December 2026: an offer was counted once more for each act of the game's module taken on its screen.
it("a card offered is counted once, whatever else is done on its screen", () => {
  const stats = newStats();
  let [offered, acts] = [0, 0];
  playMeasuredRun(fixture, 3, makeBot(fixture, { bot: "greedy" }), stats, { ...RUN_DEFAULTS, onStep: ({ before: { screen }, action }) => {
    if (screen.screen !== "reward" || screen.queue[0]?.choice !== "card") return;
    if (action.t === "mech") acts++;
    else offered += screen.queue[0].options.length;
  } });
  expect(acts).toBeGreaterThan(0);
  expect(Object.values(stats.cards).reduce((n, c) => n + c.offered, 0)).toBe(offered);
});

// 22 December 2026, Delve!: of an offer of two cards at once a run was counted as taking one.
it("a pair of cards taken at once is counted as two", () => {
  const [look, heavy] = ["look", "heavy"].map((c) => cardId(`scaffold_${c}`)) as [ReturnType<typeof cardId>, ReturnType<typeof cardId>];
  const pairs: Game = { ...fixture, content: { ...fixture.content, firstChoice: { at: "start", cards: [look], partners: { [look]: [{ card: heavy }] } } } } as Game;
  const stats = newStats();
  let takes = 0;
  playMeasuredRun(pairs, 5, makeBot(pairs, { bot: "greedy", draft: { kind: "first" } }), stats, { ...RUN_DEFAULTS, onStep: (s) => void (s.action.t === "takeCard" && takes++) });
  expect(Object.values(stats.cards).reduce((n, c) => n + c.picked, 0)).toBe(takes + 1);
});

// 22 December 2026, Delve!: a harder fight that paid ore by its module was told as paying nothing more than a plain one.
it("what a module pays for a fight is in what the fight is told to pay", () => {
  const { content: c } = stub;
  const cases = Object.fromEntries(Object.entries(c.cases).map(([id, k]) => [id, k.tier === "elite" ? { ...k, onClose: [] } : k])) as Game["content"]["cases"];
  const plain: Game = { ...stub, content: { ...c, cases, economy: { ...c.economy, gold: { ...c.economy.gold, elite: c.economy.gold.normal }, eliteRelicOffer: 0, offerOdds: { ...c.economy.offerOdds, elite: c.economy.offerOdds.normal } } } };
  const game = ruled(plain, { pays: (g, id) => (g.content.cases[id as keyof typeof cases]?.tier === "elite" ? [{ what: "ore", n: 3, words: "3 ore" }] : []) });
  const [elite, normal] = ["elite", "normal"].map((tier) => fightPays(game).find((p) => p.tier === tier)!) as [ReturnType<typeof fightPays>[number], ReturnType<typeof fightPays>[number]];
  expect([seen(elite.pay)["ore"], payGap(elite.pay, normal)?.more, payWords(game, elite.pay).includes("3 ore")]).toEqual([3, ["ore"], true]);
  expect(Object.keys(seen(fightPays(plain).find((p) => p.tier === "elite")!.pay))).not.toContain("ore");
});

// 16 December 2026, the scaffold: what a boss asks for was tried on another deck than the one named, or not at all, where
// the day before it ended with a card made better.
it("a boss's fight is tried on the deck that is named, whatever the day before it did to another", () => {
  const bot = makeBot(scaffold, { bot: "greedy" });
  const at = harvestBoards(scaffold, bot, seedsOf("dev", 2, 0), "hard", ["boss"]).find((b) => b.follow?.t === "upgrade")!;
  if (at.follow?.t !== "upgrade") throw new Error("no boss's day ended so");
  const deck = Array.from({ length: at.follow.card }, () => ({ card: "scaffold_heavy", tier: 0 }));
  const tried = playBoard(scaffold, at, 0, bot, { difficulty: "hard", stopAfter: 1, deck })!;
  expect(tried.case).toBe(at.caseId);
  expect(new Set(tried.hand.map((c) => `${c.card} ${c.tier}`))).toEqual(new Set(["scaffold_heavy 0"]));
});

// 20 December 2026, the first game: a turn the fight ends in as it starts was in no part of a table that splits the turns.
it("every turn of a fight is in the split of its turns, one that ends as it starts too", () => {
  const fuse = skill("t_fuse", ["boot"], [{ op: "delay", effect: [{ op: "damage", amount: 99, times: 1, target: { sel: "allEnemies" } }] }]);
  const game = gameWith({ cards: [fuse], cases: [caseOf("t_defeat", { enemies: [DUMMY], steps: [{ key: "d", goals: [{ goal: "defeat", enemy: DUMMY }] as never }] })] });
  const meter = new ForkMeter(game);
  meter.begin();
  const go = (before: GameState, t: "play" | "endTurn"): GameState => {
    const l = legalActions(game, before).find((x) => x.action.t === t && (x.action.t !== "play" || x.action.card === 1))!;
    const r = step(game, before, l.action, { events: true });
    if (!r.ok) throw new Error("refused");
    meter.onStep({ before, action: l.action, after: r.state, events: r.events, decision: { key: l.key, steps: 0, search: null } });
    return r.state;
  };
  expect(go(go(start(game, { case: "t_defeat", deck: ["t_fuse", ...noir.content.starterDeck] }), "play"), "endTurn").run.lastEncounter?.turns).toBe(2);
  const { c } = meter.finish({ seed: 0, result: "won", bossHp: 0 } as unknown as RunRow);
  expect([c["turns"], c["turns.defeat"]]).toEqual([2, 2]);
});

// 22 December 2026: in a game whose creatures cannot strike the turn they join, the player that waits to see what waiting
// is worth waited on the one turn with nothing to hold back, and came out as the plain player.
it("a player that waits a turn waits on the first one it could strike on", () => {
  const plainOn = (game: Game): Set<number> => {
    const [greedy, turns] = [makeBot(game, { bot: "greedy" } satisfies BotSpec), new Set<number>()];
    const plain: Bot = { name: "plain", reset: () => greedy.reset(), decide: (obs, model) => (obs.screen.view === "encounter" && turns.add(obs.screen.turn), greedy.decide(obs, model)) };
    const waiter = new Waiter(game, plain, 1, "safe");
    waiter.reset();
    playWaitFight(game, encounterState(game, { caseId: caseId("scaffold_first"), difficulty: "hard", soured: false, deck: scaffold.content.starterDeck.map((card) => ({ card, upgraded: false })), relics: [], flags: [], hp: 60 }, 1), waiter, 4);
    return turns;
  };
  expect([[1, 2].map((t) => plainOn(scaffold as unknown as Game).has(t)), [1, 2].map((t) => plainOn(ruled(scaffold as unknown as Game, { measures: { strikesFrom: 2 } })).has(t))]).toEqual([[false, true], [true, false]]);
});

// 3 December 2026: 84 of 100 turns were told as close calls, for a blow at the one of two equal foes was read as another
// plan than the same blow at the other.
it("the second best plan of a turn is another plan, not the best one on the foe's twin", () => {
  const first = scaffold.content.cases[caseId("scaffold_first")]!;
  const twins = { ...scaffold, content: { ...scaffold.content, cases: { ...scaffold.content.cases, [first.id]: { ...first, enemies: [first.enemies[0]!, first.enemies[0]!], beats: [] } } } } as unknown as Game;
  const strike = encounterState(twins, { caseId: first.id, difficulty: "regular", soured: false, deck: [{ card: cardId("scaffold_strike"), upgraded: false }], relics: [], flags: [], hp: 60 }, 7);
  const game = smithyGame();
  for (const [g, s] of [[twins, strike], [game, smithyTurn(game, [JAB], { at: TWO })]] as const) {
    const { plans, second } = searchTurn(g, s, { ...T2_DEFAULTS, chanceSamples: 0 }, { steps: 0 });
    expect(second).toBeLessThan(plans[0]!.value);
  }
});
