// The run policy (blind spot 4, 2026-12-03). The scorer it replaced priced
// every relic the same, studied whenever a card could be upgraded, went to the
// Fence only above a fixed 150 gold and refused an elite under 91.4% HP by a
// fixed line. Each test here shows a decision the policy now makes from what
// the content's data says a thing does, and the refit (src/fit.ts) that sets
// its weights from lookahead labels.

import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { actionKey, legalAction, newRun, observe, seed, step } from "@yard/core";
import type { Action, Game, GameState, LegalAction, Observation, RelicId } from "@yard/core";
import { noir } from "./fixtures/first-game.ts";
import type { FitLabel, RunPolicy } from "../src/index.ts";
import {
  BENCH, BENCH_DEATH, BENCH_HP, BOT_DEFAULTS, FightLog, PRIOR_WEIGHTS, RUN_POLICY, RUN_TABLE, SIGNS, SearchBot, applyOverrides, benchBuild, benchGame, benchMean, botOptions, cardFeatures, caseHp, decisionsOf,
  deckShares, dot, eliteRisk, fitWeights,
  makeBot, newStats, parseFlags, playMeasuredRun, publicModel, rollout, runChoice, runFeatures, scoreRunActions, seedsOf, splitFlags, withKey,
} from "../src/index.ts";
import { testDir } from "../../tmp/src/test.ts";

/** Plays greedy (G1) from a dev seed and returns every state on which `want` holds. */
function statesWhere(s: number, want: (obs: Observation) => boolean, game: Game = noir): GameState[] {
  const bot = new SearchBot(game, BOT_DEFAULTS, true);
  let state: GameState = newRun(game, { seed: seed(s), difficulty: "regular" });
  const out: GameState[] = [];
  for (let i = 0; i < 20_000 && state.screen.screen !== "over"; i++) {
    const obs = observe(game, state);
    if (want(obs)) out.push(state);
    const d = bot.decide(obs, publicModel(game, state));
    const r = step(game, state, legalAction(game, state, d.key)!.action, { events: false });
    if (!r.ok) throw new Error("rejected");
    state = r.state;
  }
  return out;
}

const SEED = seedsOf("dev", 1, 4000)[0]!;
// A board that offers the off-duty actions (since ruling 22, 2026-12-04, not every day with some left: rule 109).
const offDutyBoard = (obs: Observation) => obs.screen.view === "board" && obs.legal.some((l) => l.action.t === "offDuty") && obs.screen.mustFollow === null;
const board = statesWhere(SEED, offDutyBoard)[0]!;
const boardObs = observe(noir, board);

function scoreOf(game: Game, obs: Observation, a: Action, p: RunPolicy = RUN_POLICY): number {
  const key = actionKey(a);
  const s = scoreRunActions(game, obs, p).find((x) => x.legal.key === key);
  if (s === undefined) throw new Error(`${key} is not scored`);
  return s.score;
}

/** The board as it would be with other HP, gold or deck (the observation only; the policy reads nothing else). */
function withRun(obs: Observation, run: Partial<Observation["run"]>): Observation {
  return { ...obs, run: { ...obs.run, ...run } };
}

const relicBuy = (relic: string): LegalAction => {
  const action: Action = { t: "buyRelic", relic: relic as RelicId };
  return { key: actionKey(action), action };
};

/** A Fence screen showing exactly these relics at one price. */
function fenceWith(relics: readonly string[], game: Game): Observation {
  const view = { view: "fence" as const, cards: [], relics: relics.map((r) => ({ relic: r as RelicId, name: r, text: "", price: 150, sold: false })), removalPrice: 75, removalUsed: false };
  const leave: Action = { t: "leaveFence" };
  return { ...withRun(observe(game, board), { gold: 500 }), screen: view, legal: [...relics.map(relicBuy), { key: actionKey(leave), action: leave }] };
}

// LN467, brief 5.81 (2026-12-22): a card is worth what it is worth in the deck it joins, not one number whatever is held.
describe("a card's worth in the deck it joins", () => {
  const reward = statesWhere(SEED, (obs) => obs.screen.view === "reward" && obs.screen.choice.choice === "card" && obs.legal.filter((l) => l.action.t === "takeCard").length >= 2)[0]!;
  const obs = observe(noir, reward);
  const [a, b] = obs.legal.flatMap((l) => (l.action.t === "takeCard" ? [l.action.card] : []));
  const held = obs.run.deck[0]!.card;
  const policy = (extra: Record<string, number>): RunPolicy => ({ ...RUN_POLICY, weights: { ...RUN_POLICY.weights, ...extra } });
  const without = withRun(obs, { deck: obs.run.deck.filter((c) => c.card !== held) });

  it("takes the card that pairs with one it holds, and not where it does not hold it", () => {
    for (const card of [a!, b!]) {
      const p = policy({ [withKey(held, card)]: 500 });
      expect(runChoice(noir, obs, p)[0]!.legal.action).toEqual({ t: "takeCard", card });
      expect(scoreRunActions(noir, without, p)).toEqual(scoreRunActions(noir, without, RUN_POLICY));
    }
  });

  it("counts a held card once however many copies the deck has", () => {
    const p = policy({ [withKey(held, a!)]: 500 });
    const twice = withRun(obs, { deck: [...obs.run.deck, obs.run.deck[0]!] });
    const key = actionKey({ t: "takeCard", card: a! }), worth = (o: Observation, q: RunPolicy) => scoreRunActions(noir, o, q).find((s) => s.legal.key === key)!.score;
    expect(worth(twice, p) - worth(twice, RUN_POLICY)).toBeCloseTo(500, 6);
  });
});

describe("the run policy reads what things do", () => {
  it("buys a relic by what it does: never one that does nothing over Umbrella, and a stronger Umbrella over the real one", () => {
    const dead = applyOverrides(noir, { tuning: [], content: [{ path: ["relics", "pawn_ticket", "passives"], value: { triggers: [], statics: [] } }] });
    for (const order of [["umbrella", "pawn_ticket"], ["pawn_ticket", "umbrella"]]) {
      const pick = runChoice(dead, fenceWith(order, dead))[0]!.legal.action;
      expect(pick, order.join(" then ")).toEqual({ t: "buyRelic", relic: "umbrella" });
    }
    const strong = applyOverrides(noir, { tuning: [], content: [{ path: ["relics", "umbrella", "passives", "triggers", "0", "effect", "0", "amount"], value: 16 }] });
    const buy = { t: "buyRelic", relic: "umbrella" } as Action;
    expect(scoreOf(strong, fenceWith(["umbrella"], strong), buy)).toBeGreaterThan(scoreOf(noir, fenceWith(["umbrella"], noir), buy));
  });

  it("prices a card from what it does, so a card nobody fitted on gets a score: a Jab that hits three times as hard is taken over Haymaker", () => {
    const reward = statesWhere(SEED, (o) => o.screen.view === "reward" && o.screen.choice.choice === "card")[0]!;
    const obs = observe(noir, reward);
    const offer = (cards: readonly string[]): Observation => ({
      ...obs,
      screen: { view: "reward", choice: { choice: "card", take: null, options: cards.map((c) => ({ card: c as never, name: c, type: "attack", rarity: "common", cost: 1, symbols: [], upgraded: false, tier: 0, tierMark: { word: null, plus: 0 }, text: "", upgrade: null })) } },
      legal: cards.map((c) => ({ t: "takeCard", card: c }) as Action).map((action) => ({ key: actionKey(action), action })),
    });
    const hard = applyOverrides(noir, { tuning: [], content: [{ path: ["cards", "jab", "base", "effect", "0", "amount"], value: 18 }] });
    expect(runChoice(noir, offer(["jab", "haymaker"]))[0]!.legal.action).toEqual({ t: "takeCard", card: "haymaker" });
    expect(runChoice(hard, offer(["jab", "haymaker"]))[0]!.legal.action).toEqual({ t: "takeCard", card: "jab" });
  });

  it("values Study by the upgrades it would make: less once most of the deck is upgraded, never when nothing can be", () => {
    const study: Action = { t: "offDuty", what: "study" };
    const fresh = scoreOf(noir, boardObs, study);
    const deck = boardObs.run.deck;
    const mostly = withRun(boardObs, { deck: deck.map((c, i) => ({ ...c, upgraded: i > 0 })) });
    const all = withRun(boardObs, { deck: deck.map((c) => ({ ...c, upgraded: true })) });
    expect(scoreOf(noir, mostly, study)).toBeLessThan(fresh);
    expect(runChoice(noir, all)[0]!.legal.action).not.toEqual(study);
  });

  // Asks T4-basic-study and T4-one-form-study (2026-12-20): the policy counted every card not Junk, so a deck of basic
  // sources read a Study as worth its upgrades when core's Study would offer none of them.
  it("values Study by the cards core's Study would practise: a basic card and a card of one form are none", () => {
    const study: Action = { t: "offDuty", what: "study" };
    const ids = [...new Set(boardObs.run.deck.map((c) => c.card))];
    const none = scoreOf(noir, withRun(boardObs, { deck: boardObs.run.deck.map((c) => ({ ...c, upgraded: true })) }), study);
    for (const mark of ["basic", "oneForm"]) {
      const cards = { ...noir.content.cards, ...Object.fromEntries(ids.map((id) => [id, { ...noir.content.cards[id as keyof typeof noir.content.cards], [mark]: true }])) };
      const marked: Game = { ...noir, content: { ...noir.content, cards } };
      expect(scoreOf(marked, boardObs, study), mark).toBe(none);
    }
    expect(scoreOf(noir, boardObs, study)).toBeGreaterThan(none);
  });

  it("values the Fence by what the gold buys, with no gold line: with nothing worth buying it is the bare day, and it grows with gold when buying pays", () => {
    const fence: Action = { t: "offDuty", what: "fence" };
    // A table under which every card is worth buying for what it does (damage), so more gold buys more of the shelf's best.
    const buying: RunPolicy = { weights: { ...PRIOR_WEIGHTS, dmg: 2, buyCard: 0, price: -1, fence: 0 }, rates: RUN_POLICY.rates };
    const at = (gold: number, p: RunPolicy) => scoreOf(noir, withRun(boardObs, { gold }), fence, p);
    expect(at(0, buying)).toBe(0);
    expect(at(60, buying)).toBeGreaterThan(0);
    expect(at(160, buying)).toBeGreaterThan(at(60, buying));
    // A table under which nothing is worth buying: the Fence is worth only its own term at any gold.
    const never: RunPolicy = { weights: { ...PRIOR_WEIGHTS, buyCard: -1000, buyRelic: -1000, removeCard: -1000, fence: 0 }, rates: RUN_POLICY.rates };
    expect(at(1000, never)).toBe(0);
  });

  // last-train T5 r2: the Fence was priced as if its removal could take Hard's junk that never leaves (core rule 135
  // refuses it), worth about 20, so last-train's measuring player took the Fence over every rest and every Study.
  it("prices no removal of a card the Fence cannot remove: a junk card that never leaves is worth nothing to the Fence, one that leaves is", () => {
    const fence: Action = { t: "offDuty", what: "fence" };
    // Nothing is bought, so the visit is worth the best card it takes out: the same with a card that never leaves beside the deck, more with one that does.
    const removing: RunPolicy = { weights: { ...PRIOR_WEIGHTS, buyCard: -1000, buyRelic: -1000, removeCard: 0, price: 0, fence: 0 }, rates: RUN_POLICY.rates };
    const deck = boardObs.run.deck;
    const plus = (card: string) => withRun(boardObs, { gold: 1000, deck: [...deck, { ...deck[0]!, card: card as never, upgraded: false }] });
    expect(noir.content.cards["hangover" as never]).toMatchObject({ type: "junk", leaves: "never" });
    expect(noir.content.cards["chalked_palm" as never]).toMatchObject({ type: "junk", leaves: "act" });
    const bare = scoreOf(noir, withRun(boardObs, { gold: 1000 }), fence, removing);
    // A card more in the deck moves what every other card's symbols are worth by a hair.
    expect(scoreOf(noir, plus("hangover"), fence, removing)).toBeCloseTo(bare, 0);
    expect(scoreOf(noir, plus("chalked_palm"), fence, removing)).toBeGreaterThan(bare + 1);
  });

  // T5 r3 (late note LN395): a player's price reads decks recorded on another game, and the removal rule threw on a card
  // the scored game lacks (a deck from the first game, priced on the scaffold: "unknown card cold_feet").
  it("prices a Fence visit on a deck that holds a card the game lacks: that card is not removable, and nothing throws", () => {
    const fence: Action = { t: "offDuty", what: "fence" };
    const removing: RunPolicy = { weights: { ...PRIOR_WEIGHTS, buyCard: -1000, buyRelic: -1000, removeCard: 0, price: 0, fence: 0 }, rates: RUN_POLICY.rates };
    const deck = boardObs.run.deck;
    const plus = (card: string) => withRun(boardObs, { gold: 1000, deck: [...deck, { ...deck[0]!, card: card as never, upgraded: false }] });
    expect(noir.content.cards["no_such_card" as never]).toBeUndefined();
    expect(scoreOf(noir, plus("no_such_card"), fence, removing)).toBe(scoreOf(noir, plus("hangover"), fence, removing));
    expect(scoreOf(noir, plus("chalked_palm"), fence, removing)).toBeGreaterThan(scoreOf(noir, plus("no_such_card"), fence, removing));
  });

  // T5 r3: the dud census's drafters remove no card, but its player priced a removal into every Fence visit, so a card
  // the Fence may remove and the census's dead card, which never leaves, were met by players that priced the Fence
  // apart, and a card never playable no longer paid what a card never played pays (discover census.test.ts).
  it("prices a Fence visit with no removal for a player that removes none", () => {
    const fence: Action = { t: "offDuty", what: "fence" };
    const removing: RunPolicy = { weights: { ...PRIOR_WEIGHTS, buyCard: -1000, buyRelic: -1000, removeCard: 0, price: 0, fence: 0 }, rates: RUN_POLICY.rates };
    const deck = boardObs.run.deck;
    const junked = withRun(boardObs, { gold: 1000, deck: [...deck, { ...deck[0]!, card: "chalked_palm" as never, upgraded: false }] });
    expect(scoreOf(noir, junked, fence, removing)).toBeGreaterThan(0);
    expect(scoreOf(noir, junked, fence, { ...removing, removesNone: true })).toBe(0);
    expect(botOptions({ bot: "greedy", removesNone: true }).run.removesNone).toBe(true);
    expect(botOptions({ bot: "greedy" }).run.removesNone).toBeUndefined();
  });

  // Elites as chosen risk (act1-rulings item 10; game2-players, 2026-12-04): no fixed HP line. An elite lead is worth its
  // relic to the build against what its fight risks at the HP the run has, read from the census's elite fights.
  describe("takes an elite as a chosen risk", () => {
    const elite = boardObs.screen.view === "board" ? boardObs.screen.leads.find((l) => l.redPencil) : undefined;
    const obs: Observation =
      elite !== undefined || boardObs.screen.view !== "board"
        ? boardObs
        : { ...boardObs, screen: { ...boardObs.screen, leads: boardObs.screen.leads.map((l, i) => (i === 0 ? { ...l, redPencil: true } : l)) } };
    const lead = obs.screen.view === "board" ? obs.screen.leads.find((l) => l.redPencil)! : null;
    const follow = obs.legal.find((l) => l.action.t === "follow" && l.action.lead === lead!.lead)!.action;
    // Elite fights that cost 8 to 27 HP, as the census reads them; and the prior's weights.
    const rates = { ...RUN_POLICY.rates, loss: { elite: [8, 9, 10, 11, 12, 12, 13, 13, 14, 14, 15, 15, 16, 17, 18, 19, 20, 22, 24, 27] } };
    const p: RunPolicy = { weights: PRIOR_WEIGHTS, rates };
    const at = (hp: number, q: RunPolicy = p, game: Game = noir) => scoreOf(game, withRun(obs, { hp }), follow, q);

    it("loses little for each HP while the fight cannot kill, and much for each HP once it can", () => {
      const safe = at(70) - at(60);
      const risky = at(25) - at(15);
      expect(risky).toBeGreaterThan(3 * safe);
      // No line: the score falls a little for each HP lost, never all at once.
      for (let hp = 70; hp > 10; hp--) expect(at(hp) - at(hp - 1)).toBeLessThan(15);
    });

    it("is worth more when the relic it pays is worth more to the build", () => {
      // Every relic an elite can pay blocks twice as much at the start of each encounter as Umbrella does.
      const better = applyOverrides(noir, { tuning: [], content: [{ path: ["relics", "umbrella", "passives", "triggers", "0", "effect", "0", "amount"], value: 40 }] });
      expect(at(70, p, better)).toBeGreaterThan(at(70));
    });

    // tune-fights (2026-12-06): a route is measured by naming its leads (the safe route, one elite, every elite), so
    // --omit and --prefer name leads as they name cards and relics.
    it("never follows a lead it omits, and follows one it prefers", () => {
      const pick = (v: { omit?: string[]; prefer?: string[] }) => runChoice(noir, obs, p, { archetype: null, omit: new Set(v.omit ?? []), prefer: new Set(v.prefer ?? []) })[0]!.legal.action;
      expect(pick({ prefer: [lead!.lead] })).toEqual(follow);
      expect(pick({ omit: [lead!.lead] })).not.toEqual(follow);
    });

    // The maintainer's ruling 23, 2026-12-04: "An elite's relic is a choice of two ... not one at random." The lead is
    // priced at the relic the policy would take of the choice, which is worth more the more there are to choose from.
    it("is worth more the more relics its choice offers (ruling 23), and a choice of one is the mean relic", () => {
      const offering = (n: number) => applyOverrides(noir, { tuning: [], content: [{ path: ["economy", "eliteRelicOffer"], value: n }] });
      expect(at(70, p, offering(2))).toBeGreaterThan(at(70, p, offering(1)));
      expect(at(70, p, offering(3))).toBeGreaterThan(at(70, p, offering(2)));
    });
  });

  it("chooses an elite's relic by the weights that score every relic (ruling 23): the one that scores higher is taken", () => {
    const relics = ["umbrella", "matchbook"] as RelicId[];
    const view = { view: "reward" as const, choice: { choice: "eliteRelic" as const, options: relics.map((r) => ({ relic: r, name: r, text: "" })) } };
    const take = (r: RelicId): LegalAction => {
      const action: Action = { t: "takeRelic", relic: r };
      return { key: actionKey(action), action };
    };
    const obs: Observation = { ...boardObs, screen: view, legal: relics.map(take) };
    const scores = relics.map((r) => dot(RUN_POLICY.weights, runFeatures(noir, obs).find((f) => f.key === take(r).key)!.x));
    const best = relics[scores[0]! >= scores[1]! ? 0 : 1]!;
    expect(runChoice(noir, obs)[0]!.legal.key).toBe(take(best).key);
    expect(scores[0]).not.toBe(scores[1]);
  });
});

// The table the expert plays by is the refit's (bots-check's test gap: swapping in another table failed no run-policy
// test). Each test reads a behaviour the refit owes: a free benefit never lowers a card's score (D1), and an elite lead
// is read against its fight's measured risk.
describe("the shipped table", () => {
  const FREE: readonly [string, unknown][] = [
    ["scry 1", { op: "scry", n: 1 }],
    ["topdeck 1", { op: "topdeck", n: 1 }],
  ];
  const cards = Object.values(noir.content.cards).flatMap((c) => (c.type === "junk" || c.rarity === "starter" || c.rarity === "special" ? [] : [c]));
  const shares = deckShares(boardObs);
  const score = (game: Game, id: string) => dot(RUN_POLICY.weights, cardFeatures(game, id, false, RUN_POLICY.rates, shares));

  it("never scores a reward card lower for a free scry, topdeck or the pocket keyword on it", () => {
    for (const c of cards) {
      const base = score(noir, c.id);
      for (const [name, op] of FREE) {
        const more = applyOverrides(noir, { tuning: [], content: [{ path: ["cards", c.id, "base", "effect"], value: [...c.base.effect, op] }] });
        expect(score(more, c.id), `${c.id} with ${name}`).toBeGreaterThanOrEqual(base - 1e-9);
      }
      const pocket = applyOverrides(noir, { tuning: [], content: [{ path: ["cards", c.id, "base", "keywords"], value: [...c.base.keywords, "pocket"] }] });
      expect(score(pocket, c.id), `${c.id} with pocket`).toBeGreaterThanOrEqual(base - 1e-9);
    }
  });

  // Her Mark 5's read (2026-12-11): the expert never rested, so it walked into Hard's forced elite and the Act 2 boss at
  // 1 to 25 HP. A player rests on the day he needs it (BRIEF 5.2): hurt on a day off it rests; whole, it does not.
  it("rests on a day off when hurt, and not when whole", () => {
    const rest: Action = { t: "offDuty", what: "rest" };
    expect(boardObs.legal.some((l) => actionKey(l.action) === actionKey(rest))).toBe(true);
    const max = boardObs.run.maxHp;
    for (const hp of [Math.round(max * 0.1), Math.round(max * 0.2), Math.round(max * 0.3)]) {
      expect(runChoice(noir, withRun(boardObs, { hp }))[0]!.legal.action, `at ${hp} of ${max}`).toEqual(rest);
    }
    for (const hp of [max, Math.round(max * 0.8)]) {
      expect(runChoice(noir, withRun(boardObs, { hp }))[0]!.legal.action, `at ${hp} of ${max}`).not.toEqual(rest);
    }
  });

  // Her Mark 5 (the read's defect 2, 2026-12-12): the table weighed healing at 0 and read a relic's heal after a case only
  // by a `delta`, so Head Start (Fill 2 a fight, no heal after a case) looked free and the expert took it blind, which cost
  // it about 7 points of Act 2 on Hard. A relic that takes the heal away scores lower than the same relic that does not,
  // and by more where the heal it takes is larger (3 a case on Hard, 5 on Regular).
  it("prices the heal after a case a boss relic takes away", () => {
    const float = "float" as RelicId;
    const healless = applyOverrides(noir, { tuning: [], content: [{ path: ["relics", float, "passives", "statics"], value: [] }] });
    const take: LegalAction = { key: actionKey({ t: "takeRelic", relic: float }), action: { t: "takeRelic", relic: float } };
    const at = (difficulty: "regular" | "hard"): Observation => ({
      ...boardObs,
      run: { ...boardObs.run, difficulty },
      screen: { view: "reward", choice: { choice: "bossRelic", options: [{ relic: float, name: "Head Start", text: "" }] } },
      legal: [take],
    });
    const scoreAt = (game: Game, o: Observation) => dot(RUN_POLICY.weights, runFeatures(game, o).find((f) => f.key === take.key)!.x);
    const cost = (d: "regular" | "hard") => scoreAt(healless, at(d)) - scoreAt(noir, at(d));
    expect(cost("hard")).toBeGreaterThan(0);
    expect(cost("regular")).toBeGreaterThan(cost("hard"));
  });

  // Her Mark 5 (2026-12-12): five of the ten boss relics (Gin Mill, Smoked Glasses, Retainer, Late Hours, Violin Case)
  // give an energy a turn, and the table weighed an energy at 0, so each scored exactly nothing and the expert took Head
  // Start or Lamp Pin over them. The fit never labels a boss relic (no fight is left in the act it is chosen in), so the
  // table prices an energy, and a spend, as it prices a card's cost of one.
  it("prices an energy a turn, and a spend, as a card's cost of one", () => {
    const glasses = "smoked_glasses" as RelicId;
    const nothing = applyOverrides(noir, { tuning: [], content: [{ path: ["relics", glasses, "passives", "statics"], value: [] }] });
    const take: LegalAction = { key: actionKey({ t: "takeRelic", relic: glasses }), action: { t: "takeRelic", relic: glasses } };
    const obs: Observation = { ...boardObs, screen: { view: "reward", choice: { choice: "bossRelic", options: [{ relic: glasses, name: "Smoked Glasses", text: "" }] } }, legal: [take] };
    const scoreIn = (game: Game) => dot(RUN_POLICY.weights, runFeatures(game, obs).find((f) => f.key === take.key)!.x);
    expect(scoreIn(noir)).toBeGreaterThan(scoreIn(nothing));
    expect(RUN_POLICY.weights["energy"]).toBeCloseTo(-RUN_POLICY.weights["cost"]!, 6);
    expect(RUN_POLICY.weights["spend"]).toBeCloseTo(-RUN_POLICY.weights["cost"]!, 6);
  });

  it("reads an elite's risk from the census's elite fights: a fight that cannot kill at full HP can at a low one", () => {
    expect(RUN_POLICY.rates.loss?.["elite"]?.length).toBeGreaterThan(0);
    expect(eliteRisk(70, RUN_POLICY.rates).death).toBe(0);
    expect(eliteRisk(12, RUN_POLICY.rates).death).toBeGreaterThan(0);
  });
});

describe("sim:fit", () => {
  it("fits to its labels: where the labels say only Block matters, the fitted policy takes the option with the most Block", () => {
    // Five runs: today's T2 dies in Big Sal's office on two of the first three (it will not fill Talk terms, which calls
    // Sal; encounter v2 B1, 2026-12-04), so three gave 10 card rewards, too few to fit on, and four 17.
    const rewards = [...seedsOf("dev", 5, 4100)].flatMap((s) => statesWhere(s, (o) => o.screen.view === "reward" && o.screen.choice.choice === "card"));
    const labels: FitLabel[] = rewards.map((state, i) => {
      const obs = observe(noir, state);
      const block = new Map(runFeatures(noir, obs).map(({ key, x }) => [key, x["block"] ?? 0]));
      // The truth: a card's value is its Block less 6, a skip 0; two samples with noise either way.
      return { seed: i, act: 1, day: obs.run.day, kind: "card", obs, options: obs.legal.map((l) => {
        const v = l.action.t === "skipCard" ? 0 : block.get(l.key)! - 6;
        return { key: l.key, values: [v + 1, v - 1], deaths: 0 };
      }) };
    });
    expect(labels.length).toBeGreaterThan(15);
    const fit = fitWeights(noir, labels, RUN_POLICY, PRIOR_WEIGHTS, (s) => s % 5 === 0, { lambdas: [0.01], passes: 1, minPresent: 0 });
    const fitted: RunPolicy = { weights: fit.weights, rates: RUN_POLICY.rates };
    // A choice is right when no option's label is more than a point above its own: 6 Block against the skip is a tie, and a
    // point is far inside what a policy that was not fitted loses (4 to 5 a reward, and it is right at one in five). Counted
    // to the last tenth the fit is right at 97 in 100, and one sample of 69 fell under the nine in ten asked (2026-12-22).
    let right = 0;
    for (const l of labels) {
      const best = Math.max(...l.options.map((o) => o.values[0]!));
      const chosen = runChoice(noir, l.obs, fitted)[0]!.legal.key;
      if (best - l.options.find((o) => o.key === chosen)!.values[0]! <= 1) right++;
    }
    expect(right / labels.length).toBeGreaterThan(0.9);
    // And the fit says how well it predicts the decisions it held out.
    expect(fit.heldOut["all"]!.fitted.lost).toBeLessThan(fit.heldOut["all"]!.start.lost);
  });

  it("counts what an act leaves on the stand-in bench: an option whose build does better there outranks one with the same act damage", () => {
    // Act 1 is the run's last act, so a policy fitted to act damage alone left both elites to go cold (they cost HP and pay in relics).
    const [a, b] = boardObs.legal;
    const label: FitLabel = {
      seed: 1, act: 1, day: boardObs.run.day, kind: "board", obs: boardObs,
      options: [{ key: a!.key, values: [-5, -5], deaths: 0, bench: [-20, -22] }, { key: b!.key, values: [-5, -5], deaths: 0, bench: [-12, -14] }],
    };
    const [benched] = decisionsOf(noir, [label], RUN_POLICY, 1);
    expect(benched!.rows[1]!.y).toBeGreaterThan(benched!.rows[0]!.y);
    // One act of bench fights: eight of them at the bench's value of a fight.
    expect(benched!.rows[1]!.y - benched!.rows[0]!.y).toBeCloseTo(8 * 8, 9);
    const [plain] = decisionsOf(noir, [label], RUN_POLICY, 0);
    expect(plain!.rows[1]!.y).toBe(plain!.rows[0]!.y);
  });

  it("values a build on the bench as the mean of its fights, and a dead run as every bench fight lost", () => {
    const bench = benchGame(noir);
    const build = { deck: noir.content.starterDeck.map((c) => [c, false] as const), relics: [] };
    const results = benchBuild(bench, build, new SearchBot(bench, BOT_DEFAULTS, true), 0, BENCH.slice(0, 2));
    expect(results.map((r) => r.fight)).toEqual(BENCH.slice(0, 2).map((f) => f.key));
    expect(benchMean(results)).toBeCloseTo(results.reduce((a, r) => a - r.hpLost - (r.died ? BENCH_DEATH : 0), 0) / 2, 9);
    expect(benchMean(null)).toBe(-(BENCH_HP + BENCH_DEATH));
  }, 60_000);

  // Bots-check D1 and D2 (2026-12-04): fitted with free signs, a free scry lowered every reward card's score, and a lead
  // scored higher the more enemy HP its case held. The fit holds each such weight's sign.
  it("never fits a benefit below zero or a lead's enemy HP above it, whatever its labels say", () => {
    const rewards = [...seedsOf("dev", 3, 4100)].flatMap((s) => statesWhere(s, (o) => o.screen.view === "reward" && o.screen.choice.choice === "card"));
    // Labels in which the cards that scry did worst: a free fit would weigh scry below zero.
    const labels: FitLabel[] = rewards.map((state, i) => {
      const obs = observe(noir, state);
      const x = new Map(runFeatures(noir, obs).map(({ key, x }) => [key, x]));
      return { seed: i, act: 1, day: obs.run.day, kind: "card", obs, options: obs.legal.map((l) => {
        const v = l.action.t === "skipCard" ? 0 : -10 * (x.get(l.key)!["scry"] ?? 0) + (x.get(l.key)!["block"] ?? 0);
        return { key: l.key, values: [v, v], deaths: 0 };
      }) };
    });
    const fit = fitWeights(noir, labels, RUN_POLICY, PRIOR_WEIGHTS, () => false, { lambdas: [0.01], passes: 1, minPresent: 0 });
    expect(fit.weights["scry"]).toBe(0);
    expect(fit.weights["block"]!).toBeGreaterThan(0);
    for (const [k, sign] of Object.entries(SIGNS)) expect(sign * (fit.weights[k] ?? 0), k).toBeGreaterThanOrEqual(0);
  }, 60_000);

  // game2-check (2026-12-04): a break that made a case's enemy HP a benefit (SIGNS caseHp +1) passed every test, since the
  // test above reads each weight against SIGNS itself. Bots-check D2: a lead must never score higher for the enemy HP it holds.
  it("holds a lead's enemy HP at zero or below though the labels reward it", () => {
    const boards = [...seedsOf("dev", 3, 4100)].flatMap((s) => statesWhere(s, (o) => o.screen.view === "board" && o.legal.length > 1));
    const labels: FitLabel[] = boards.map((state, i) => {
      const obs = observe(noir, state);
      const x = new Map(runFeatures(noir, obs).map(({ key, x }) => [key, x]));
      return { seed: i, act: 1, day: obs.run.day, kind: "board", obs, options: obs.legal.map((l) => {
        const v = x.get(l.key)!["caseHp"] ?? 0;
        return { key: l.key, values: [v, v], deaths: 0 };
      }) };
    });
    expect(labels.some((l) => new Set(l.options.map((o) => o.values[0])).size > 1)).toBe(true);
    const fit = fitWeights(noir, labels, RUN_POLICY, PRIOR_WEIGHTS, () => false, { lambdas: [0.01], passes: 1, minPresent: 0 });
    expect(fit.weights["caseHp"] ?? 0).toBeLessThanOrEqual(0);
  }, 60_000);

  it("reads a lead's case by every wave its enemies come in, the first and the later ones", () => {
    // Somebody's Been in Her Room: a Ragpicker (14), a second on turn 2, and a Ragpicker and a Mugger (26) last.
    const lead = Object.values(noir.content.leads).find((l) => l.target.kind === "case" && l.target.case === "somebodys_been_in_her_room");
    if (lead !== undefined) expect(caseHp(noir, lead.id, null)).toBe(14 + 14 + 14 + 26);
    const anyLead = Object.values(noir.content.leads).find((l) => l.target.kind === "case")!;
    const c = noir.content.cases[(anyLead.target as { case: string }).case as keyof typeof noir.content.cases]!;
    const hp = (slots: readonly { enemy: string }[]) => slots.reduce((a, e) => a + noir.content.enemies[e.enemy as keyof typeof noir.content.enemies]!.hp, 0);
    expect(caseHp(noir, anyLead.id, null)).toBe(hp(c.enemies) + c.waves.reduce((a, w) => a + hp(w.enemies), 0));
    const enemies = Object.fromEntries(Object.values(noir.content.enemies).map(enemy => [enemy.id, { ...enemy, hardBaseHp: 2 * enemy.hp }]));
    const tuned = { ...noir, content: { ...noir.content, enemies } };
    const regular = caseHp(noir, anyLead.id, null);
    expect(caseHp(tuned, anyLead.id, null, "regular")).toBe(regular);
    expect(caseHp(tuned, anyLead.id, null, "hard")).toBe(2 * regular);
  });

  it("scores a rollout by the fight log's act damage: HP lost over the act's fights, a death counting the HP going in", () => {
    // Act 1 as the run's one act, so the run's fights are the rollout's act (with three acts the run goes on past it).
    const game = { ...noir, content: { ...noir.content, acts: [noir.content.acts[0]] as typeof noir.content.acts } };
    const s = seedsOf("dev", 1, 4200)[0]!;
    const spec = parseFlags(splitFlags("--bot greedy")).spec;
    const start = newRun(game, { seed: seed(s), difficulty: "regular" });
    const bot = makeBot(game, spec);
    const first = observe(game, start);
    const firstKey = bot.decide(first, publicModel(game, start)).key;
    const r = rollout(game, start, legalAction(game, start, firstKey)!.action, makeBot(game, spec));
    const log = new FightLog(game);
    log.begin();
    const row = log.finish(playMeasuredRun(game, s, makeBot(game, spec), newStats(), { difficulty: "regular", cap: 20_000, tier0: "off", onStep: log.onStep }));
    expect(r.lost).toBe(row.fights.reduce((a, f) => a + Math.max(0, f.hpStart - f.hpEnd), 0));
    expect(r.died).toBe(row.result === "lost");
    // And it keeps the build the act left, for the bench.
    expect(r.end === null).toBe(r.died);
  }, 30_000);

  it("plays by a table given with --policy", () => {
    const dir = testDir("policy-");
    const path = join(dir, "never-takes.json");
    // A card that costs nothing and draws pays no `take` (policy.ts takeFeatures), so the table that never takes a card
    // also prices drawing far below nothing.
    writeFileSync(path, JSON.stringify({ version: 1, fitted: RUN_TABLE.fitted, about: {}, weights: { ...RUN_POLICY.weights, take: -1000, draw: -1000 }, rates: RUN_POLICY.rates }));
    const spec = parseFlags(["--bot", "greedy", "--policy", path]).spec;
    expect(botOptions(spec).run.weights["take"]).toBe(-1000);
    // A name reads a table in policy/: the prior table.
    expect(botOptions(parseFlags(["--policy", "prior"]).spec).run.weights).toEqual(PRIOR_WEIGHTS);
    let takes = 0;
    playMeasuredRun(noir, seedsOf("dev", 1, 4300)[0]!, makeBot(noir, spec), newStats(), {
      difficulty: "regular", cap: 20_000, tier0: "off", onStep: (st) => void (takes += st.action.t === "takeCard" ? 1 : 0),
    });
    expect(takes).toBe(0);
  }, 30_000);
});

// tune-cards (2026-12-06): a count no census has seen a card read was priced at 1 (policy.ts countMean). Paper Trail's
// scriedThisEncounter is read at every play, as the others are, so the census prices it by what it is.
describe("the census reads every count a card can read", () => {
  it("scriedThisEncounter: the cards scried so far this encounter, at the play", async () => {
    const { start, enc: encOf, edit } = await import("../../content-noir/test/verify/helpers.ts");
    const { newSums, playCounts } = await import("../src/index.ts");
    let s = start(noir, { case: "ashworth_study", deck: ["paper_trail", "jab", "duck", "snoop", "jab"] });
    s = edit(s, (c) => void (encOf(c).scried = 7));
    const sums = newSums();
    playCounts(noir, s, encOf(s).piles.hand[0]!.uid, encOf(s).enemies[0]!.uid, sums);
    expect(sums.counts["scriedThisEncounter"]).toEqual([7, 1]);
  });
});

// tune-cards (2026-12-06): Bleeding on an enemy is damage (rule 77: n stacks tick n, n-1, ... 1). Read as a "debuff" its
// weight fitted to 0 and the refit expert took The Long Con on 0 of 57 offers.
describe("the run policy prices Bleeding as damage", () => {
  it("4 Bleeding on the target is 10 damage, and on every enemy times the enemies", async () => {
    const { effectFeatures } = await import("../src/index.ts");
    const rates = { turns: 5, plays: 14, hooks: {}, counts: { enemies: 2 }, cond: {}, reach: [] };
    const one: Record<string, number> = {};
    effectFeatures([{ op: "applyStatus", status: "bleeding", stacks: 4, target: { sel: "chosen" } }], 1, rates, one);
    expect(one).toEqual({ dmg: 10 });
    const all: Record<string, number> = {};
    effectFeatures([{ op: "applyStatus", status: "bleeding", stacks: 3, target: { sel: "allEnemies" } }], 1, rates, all);
    expect(all).toEqual({ dmg: 12 });
  });
});
