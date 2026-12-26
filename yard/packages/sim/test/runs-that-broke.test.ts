// What once ended a player's run with an error, stood it still in the middle of a decision, or lost it for nothing. Each is
// played again.

import { expect, it } from "vitest";
import type { CaseDef, Game, GameState, MapStop, Mechanic, MechanicId, Observation } from "@yard/core";
import { LAST_STOP, caseId, cloneState, dealHit, legalAction, legalActions, newRun, observe, seed, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import type { Bot, BotSpec } from "../src/index.ts";
import { BOT_DEFAULTS, LOOKAHEAD_DEFAULTS, T2_DEFAULTS, encounterState, makeBot, optionValues, publicModel, rolloutBot, searchTurn, tier0Step } from "../src/index.ts";
import type { RunSearchBot } from "../src/run-search.ts";
import { TrialDraftBot } from "../src/trial-draft.ts";
import { game as map } from "../../../games/stub-map/content/plan.ts";
import { cairn, fixture } from "./contract/fixture.ts";
import { BIG, CALL, GUARD, LOOK, PEEK, PICK, SWING, smithyGame, smithyTurn } from "./ways-game.ts";

/** Plays the fight by `spec`'s player, each move through `step`, for so many turns at most: the states it went through. */
function played(game: Game, start: GameState, spec: BotSpec, turns: number): GameState[] {
  const bot = makeBot(game, spec);
  bot.reset();
  const seen = [start];
  let s = start;
  while (s.screen.screen === "encounter" && s.screen.enc.turn <= turns) {
    const r = step(game, s, legalAction(game, s, bot.decide(observe(game, s), publicModel(game, s)).key)!.action, { events: false });
    if (!r.ok) throw new Error("refused");
    seen.push((s = r.state));
  }
  return seen;
}

// 13 December 2026, a run of the reference: a plan found on one sample was played on another, where the card it drew was
// never drawn: "card 28 is not in the hand". 22 December 2026: the same of a card a look had taken.
it("a plan with a draw in it is weighed on hands that drew another card", () => {
  const game = smithyGame({ draws: true });
  const s = smithyTurn(game, [LOOK, PEEK, SWING, PICK], { at: BIG, rest: [GUARD, SWING, CALL, PEEK, LOOK, SWING, GUARD, CALL] });
  expect(played(game, s, { bot: "c3", rollouts: 1, t2: { maxSteps: 200, chanceSamples: 0 } }, 1).length).toBeGreaterThan(4);
  const pair = smithyGame({ orders: true, helpers: 2 });
  const look = smithyTurn(pair, [LOOK], { at: BIG, rest: [PICK, PICK, PICK, PEEK, SWING, CALL, CALL, CALL], seed: 8470, hp: 36 });
  for (const cap of [5201, 5238, 5571]) expect(searchTurn(pair, look, { ...T2_DEFAULTS, maxSteps: cap }, { steps: 0, cap }).plans[0]!.plays).toHaveLength(1);
});

// 22 December 2026, Harrow: a favor lies on the rack and not in the hand, so the rollouts took it for a card not drawn yet
// and looked for it for ever: the run never made its first decision.
it("a favor is played from the rack", () => {
  const deck = noir.content.starterDeck.map((card) => ({ card, upgraded: false }));
  const favors = Object.values(noir.content.favors!).slice(0, 4).map((f) => f.id);
  const s = encounterState(noir, { caseId: caseId("the_undertaker"), act: 3, difficulty: "hard", soured: false, deck, relics: [], flags: [], hp: 40, favors }, 7);
  expect(played(noir, s, { bot: "c3", rollouts: 1, t2: { beam: 2, maxNodes: 4 } }, 1).at(-1)!.run.favors!.length).toBeLessThan(favors.length);
});

// 22 December 2026, Harrow: shut in by the man on the lid, the player beat him, and the check of every step stopped the run
// with an error on the next turn, for nobody was left in the room.
it("a turn is played with nobody left in the room", () => {
  const shut = Object.values(noir.content.cases).find((c) => c.shut === true && c.enemies.length === 1 && c.act === 3)!;
  const deck = Array.from({ length: 10 }, () => ({ card: "jab" as never, upgraded: true }));
  let s = encounterState(noir, { caseId: shut.id, difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: 70 }, 1);
  const alone = new Set<number>();
  for (let n = 0; n < 60 && s.screen.screen === "encounter"; n++) {
    if (s.screen.enc.enemies.length === 0) alone.add(s.screen.enc.turn);
    const legal = legalActions(noir, s);
    s = tier0Step(noir, s, legal.find((l) => l.action.t === "play" && l.action.target !== null) ?? legal.find((l) => l.action.t === "endTurn")!, false).state;
  }
  expect(alone.size).toBeGreaterThan(1);
});

/** The fixture between two fights, on the first day of a run. */
const between = (game: Game): GameState => ({ ...cloneState(newRun(game, { seed: seed(5), difficulty: "regular" })), screen: { screen: "board" } });
const walkOf = (game: Game, s: GameState) => observe(game, s).legal.find((l) => l.action.t === "walkBeat")!.action;

// 19 December 2026, the Beast: a boss's fight tried ahead was over as it began, its player was handed a fight with no move
// in it, and a whole measure stopped 12 minutes in.
it("a fight tried ahead that is over as it begins is a death, and nobody's to play", () => {
  const toll = {
    id: "toll", role: "risk", secondWay: false, writes: ["toll"], tuning: {}, rules: [], check: () => [],
    init: (_es: unknown, run: { owed: number } | null) => ({ due: run?.owed ?? 0 }),
    run: { init: () => ({ owed: 0 }), close: () => ({ owed: 1_000_000 }) },
    hooks: { turnStart: (es: Parameters<typeof dealHit>[0], s: { due: number }) => void (s.due > 0 && dealHit(es, { src: "case" }, null, { unit: "player" }, s.due, false)) },
  } as unknown as Mechanic;
  const game: Game = { ...fixture, rules: { ...fixture.rules, mechanics: { defining: cairn, risk: toll } } };
  const s = between(game);
  const p = { ...LOOKAHEAD_DEFAULTS, samples: 1, horizon: 0 };
  expect(optionValues(game, publicModel(game, s), [walkOf(game, s)], rolloutBot(game, BOT_DEFAULTS, p), p)[0]!.values).toEqual([-p.death]);
});

// 13 December 2026, Delve!: a fight tried ahead that nobody could win or lose held one decision for five hours.
it("a fight tried ahead that cannot end is cut off, and counts as a death", () => {
  const endless = 1_000_000_000;
  const enemies = Object.fromEntries(Object.entries(fixture.content.enemies).map(([k, e]) => [k, { ...e, hp: endless }])) as Game["content"]["enemies"];
  const game: Game = { ...fixture, content: { ...fixture.content, enemies } };
  const s = between(game);
  Object.assign(s.run, { hp: endless, maxHp: endless });
  let asked = 0;
  const waiter: Bot = { name: "waiter", reset: () => {}, decide: (obs: Observation) => (asked++, { key: (obs.legal.find((l) => l.action.t === "endTurn") ?? obs.legal[0]!).key, steps: 0, search: null }) };
  expect(optionValues(game, publicModel(game, s), [walkOf(game, s)], waiter, { ...LOOKAHEAD_DEFAULTS, samples: 1, boss: false })[0]!.mean).toBeLessThan(0);
  expect(asked).toBeLessThan(2_000);
});

// 21 December 2026, Pelagic: every fight ahead was one the run had met, and the road had nothing to price them by.
// 22 December 2026, Last Train: no road with a stop of the game's own module on it could be priced at all.
it("the road is priced past fights met before and past a module's own stop", () => {
  const rules = map.content.map!;
  const kinds = { ...rules.kinds, pickup: { does: { does: "mech" as const, id: "train" as MechanicId, act: "pick-up" }, word: "Pick-up", weight: 0 } };
  const game: Game = { ...map, content: { ...map.content, map: { ...rules, kinds } } };
  const stop = (id: string, kind: string, to: string[], fight: CaseDef["id"] | null = null): MapStop => ({ id, row: Number(id[0]) - 1, col: id.charCodeAt(1) - 97, kind, case: fight, to });
  const stops = [stop("1a", "pickup", ["2a"]), stop("1b", "fight", ["2a"], caseId("scaffold_first")), stop("2a", LAST_STOP, [])];
  const s = between(game);
  const at: GameState = { ...s, run: { ...s.run, closed: Object.keys(game.content.cases) as typeof s.run.closed, map: { act: 1, stops, at: null, taken: [], passed: [] } } };
  const bot = makeBot(game, { bot: "rs", runSearch: { samples: 1, gainSamples: 1 } }) as RunSearchBot;
  bot.reset();
  bot.decide(observe(game, at), publicModel(game, at));
  expect(bot.last!.ways.map(({ key, w }) => [key, Number.isFinite(w)])).toEqual([["travel:1a", true], ["travel:1b", true]]);
});

// 22 December 2026: a fight tried for a card on offer broke off with an error of the game's own, and took the run with it.
it("a trial fight the game breaks off says nothing of a card, and the run goes on", () => {
  const cases = Object.fromEntries(Object.entries(map.content.cases).map(([id, c]) => [id, { ...c, enemies: ["nobody"] }]));
  const faulty = { ...map, content: { ...map.content, cases } } as unknown as Game;
  const card = { choice: "card", options: Object.keys(map.content.cards).filter((c) => c.endsWith("heavy")).map((c) => ({ card: c, tier: 0 })) };
  const s = { ...between(map), screen: { screen: "reward", queue: [card], later: [], followUps: [], bossClosed: false } } as unknown as GameState;
  const own = makeBot(faulty, { bot: "greedy" });
  const trials = new TrialDraftBot(faulty, own, BOT_DEFAULTS);
  trials.reset();
  const [obs, model] = [observe(faulty, s), publicModel(faulty, s)];
  expect(trials.decide(obs, model).key).toBe(own.decide(obs, model).key);
});

// 25 December 2026, Last Train: who stands at a stop of the road is worked out from the run's seed. A sample has a seed of its
// own, so there somebody else stood at the stop, and the run ended when the offer on the page was tried ahead in it.
it("what a stop offers by the seed is offered in every sample, and the days after it still differ", () => {
  const offers = ["on", ...["lamplighter", "lookout", "stoker", "cook", "guard"].map((x) => `take-${x}`)];
  const stands = (run: GameState["run"]) => offers[1 + (run.seed % 5)]!;
  const road = { id: "road", role: "risk", secondWay: false, writes: ["road"], tuning: {}, rules: [], check: () => [], init: () => ({}), hooks: {}, run: { init: () => ({}), close: () => ({}) }, hub: { menu: (_g: Game, run: GameState["run"]) => ["on", stands(run)].map((payload) => ({ payload, name: payload, price: "" })), apply: () => ({}) } } as unknown as Mechanic;
  const game: Game = { ...fixture, rules: { ...fixture.rules, mechanics: { defining: cairn, risk: road } } };
  const s = between(game);
  const taken = observe(game, s).legal.flatMap(({ action }) => (action.t === "mech" && action.id === ("road" as MechanicId) ? [action] : []));
  expect(taken).toHaveLength(2);
  const p = { ...LOOKAHEAD_DEFAULTS, samples: 8, horizon: 0, boss: false };
  expect(optionValues(game, publicModel(game, s), taken, rolloutBot(game, BOT_DEFAULTS, p), p).map((v) => v.values.length)).toEqual([8, 8]);
  expect(new Set(Array.from({ length: 8 }, (_, k) => publicModel(game, s).sample(k).run.seed)).size).toBeGreaterThan(4);
});

// 25 December 2026, the Beast's last fight: a death seen a turn off was priced by how far it fell short and one now at a
// death's bare price, so a player that saw no way through the next turn ended this one with a hand that would have lived.
it("a fight that looks lost next turn is not given up now: the hand that lives through this turn is played", () => {
  const game = smithyGame();
  const [t2, ahead] = [{ probes: true, distinct: true, maxSteps: 5000 }, { lines: 6, samples: 4, steps: 600 }];
  for (const hp of [6, 9, 12]) {
    const s = smithyTurn(game, [GUARD, GUARD, SWING], { at: BIG, rest: [SWING, SWING, SWING, SWING, SWING], seed: 3, hp });
    if (s.screen.screen === "encounter") for (const e of s.screen.enc.enemies) e.hp = e.maxHp = 400;
    const lives = (spec: BotSpec): boolean => played(game, s, spec, 1).at(-1)!.screen.screen === "encounter";
    expect([hp, lives({ bot: "t2", t2 }), lives({ bot: "t2", t2: { ...t2, ahead } })]).toEqual([hp, true, true]);
  }
});
