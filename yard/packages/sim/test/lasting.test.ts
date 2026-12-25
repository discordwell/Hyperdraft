// What a fight does to the run's deck for good is priced (src/lasting.ts), and kept apart by the search's keys. Found
// 2026-12-22 on a hosted build with a part that takes the first card played each fight out of the deck for good: the
// search saw one fight, opened with its best card, and had lost half of those it chose by the run's end.

import { describe, expect, it } from "vitest";
import type { CardUid, EncSim, EnemyDef, Game, GameState, Mechanic } from "@yard/core";
import { caseId, cloneState, createCard, gainPlace, legalAction, legalActions, loseForRun, newRun, observe, playCard, seed, step } from "@yard/core";
import { LOOKAHEAD_DEFAULTS, defaultsFor, encounterState, evaluate, makeBot, nodeKey, optionValues, outcomeKey, publicModel, rolloutBot, simIn } from "../src/index.ts";
import { lastingValue } from "../src/lasting.ts";
import { noir } from "@yard/content-noir";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";

/** The scaffold in two acts, so the first act's fights have others after them. */
const twoActs: Game = { ...scaffold, content: { ...scaffold.content, acts: [scaffold.content.acts[0]!, { ...scaffold.content.acts[0]!, act: 2 }] } };

/** The same, with a rule that sends the first card played each fight out of the deck for good. */
const chipping: Game = (() => {
  const playedTo: Mechanic["playedTo"] = (es, _s, card) => {
    if (es.enc.piles.exhausted.length > 0) return null;
    loseForRun(es, card);
    return "exhausted";
  };
  return { ...twoActs, rules: { ...twoActs.rules, mechanics: { ...twoActs.rules.mechanics, defining: { ...twoActs.rules.mechanics.defining, playedTo } } } } as Game;
})();

/** The game with each of its foes changed so. */
const withFoes = (game: Game, change: (e: EnemyDef) => EnemyDef): Game => ({ ...game, content: { ...game.content, enemies: Object.fromEntries(Object.entries(game.content.enemies).map(([id, e]) => [id, change(e)])) } });

/** The first turn of a fight on this hand ("+" after a bettered card), the foe and the player at these healths, with so much energy. */
function turn(game: Game, hand: readonly string[], at: { readonly foe: number; readonly hp: number; readonly energy: number }): GameState {
  const deck = [...hand, "look", "look"].map((k) => ({ card: `scaffold_${k.replace("+", "")}` as never, upgraded: k.endsWith("+") }));
  const s = cloneState(encounterState(game, { caseId: caseId("scaffold_first"), difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: 60 }, 7));
  if (s.screen.screen !== "encounter") throw new Error("no fight");
  const { enc } = s.screen;
  s.run.hp = at.hp;
  enc.player.energy = at.energy;
  enc.enemies[0]!.hp = at.foe;
  const uids = Object.values(s.run.deck).map((c) => c.uid);
  enc.piles = { ...enc.piles, hand: uids.slice(0, hand.length).map((uid) => ({ uid, paired: false })), window: [], unseen: uids.slice(hand.length), discard: [], exhausted: [] };
  return s;
}

const cardAt = (s: GameState, uid: CardUid): string => `${String(s.run.deck[uid]!.card).replace("scaffold_", "")}${s.run.deck[uid]!.tier > 0 ? "+" : ""}`;

/** Plays the fight's first turn as the turn-search bot does: the cards in order, until the fight or the turn ends. */
function opens(game: Game, start: GameState): string[] {
  const bot = makeBot(game, { bot: "t2" });
  const played: string[] = [];
  let s = start;
  while (s.screen.screen === "encounter" && s.screen.enc.turn === 1) {
    const { action } = legalAction(game, s, bot.decide(observe(game, s), publicModel(game, s)).key)!;
    if (action.t === "play") played.push(cardAt(s, action.card));
    const r = step(game, s, action, { events: false });
    if (!r.ok) throw new Error("refused");
    s = r.state;
  }
  return played;
}

/** The fight after these cards of the hand, by their place in it. */
function after(game: Game, s: GameState, places: readonly number[]): EncSim {
  const es = simIn(game, cloneState(s));
  const hand = es.enc.piles.hand.map((h) => h.uid);
  for (const i of places) playCard(es, hand[i]!, es.enc.enemies[0]?.uid ?? null);
  return es;
}

describe("a fight that takes the first card played out of the run's deck", () => {
  const HAND = ["heavy", "strike"];

  it("is opened with the poor card where either order wins, and with the good one where only that saves the run", () => {
    expect(opens(chipping, turn(chipping, HAND, { foe: 13, hp: 60, energy: 3 }))).toEqual(["strike", "heavy"]);
    // The foe strikes for 6 and cannot be felled this turn.
    expect(opens(chipping, turn(chipping, ["strike", "guard+"], { foe: 100, hp: 3, energy: 1 }))).toEqual(["guard+"]);
  });

  it("is opened with the good card where that keeps off a hard blow, and with the poor one where the blow is light", () => {
    // Energy for one card, and Guard+ keeps off up to 8.
    const opening = (blow: number): string[] => {
      const game = withFoes(chipping, (e) => ({ ...e, pattern: { ...e.pattern, actions: e.pattern.actions.map((a) => ({ ...a, effect: [{ op: "attack", amount: blow, times: 1 }] })) } }) as unknown as EnemyDef);
      return opens(game, turn(game, ["strike", "guard+"], { foe: 100, hp: 60, energy: 1 }));
    };
    expect(opening(10)).toEqual(["guard+"]);
    expect(opening(3)).toEqual(["strike"]);
  });

  it("is charged by the search only where the game's own modules do not count the card", () => {
    // This game's own count is small and the other way round: a strike held is worth more to it than the heavy card.
    const { defining } = chipping.rules.mechanics;
    const own: Mechanic["wonValue"] = (es) => Object.values(es.run.deck).reduce((n, c) => n + (c.lifetime !== "run" ? 0 : c.card === ("scaffold_strike" as never) ? 0.5 : 0.1), 0);
    const game = { ...chipping, rules: { ...chipping.rules, mechanics: { ...chipping.rules.mechanics, defining: { ...defining, value: own, wonValue: own } } } } as Game;
    expect(opens(game, turn(game, HAND, { foe: 13, hp: 60, energy: 3 }))).toEqual(["heavy", "strike"]);
    for (const foe of [100, 12]) for (const card of [0, 1]) expect(lastingValue(after(game, turn(game, HAND, { foe, hp: 60, energy: 3 }), [card]))).toBe(0);
  });

  it("goes by what the whole deck is worth where a module of the game says that, whatever the card prints", () => {
    for (const [drags, order] of [["strike", ["strike", "heavy"]], ["heavy", ["heavy", "strike"]]] as const) {
      const { defining } = chipping.rules.mechanics;
      const deckWorth: Mechanic["deckWorth"] = (_g, deck) => -2 * deck.filter((c) => c.card === `scaffold_${drags}`).length;
      const game = { ...chipping, rules: { ...chipping.rules, mechanics: { ...chipping.rules.mechanics, defining: { ...defining, deckWorth } } } } as Game;
      expect(opens(game, turn(game, HAND, { foe: 13, hp: 60, energy: 3 }))).toEqual(order);
    }
  });

  it("prices the poor card as a gain to lose and the good one as a loss, and neither at the run's last fight", () => {
    const s = turn(chipping, HAND, { foe: 100, hp: 60, energy: 3 });
    const [good, poor] = [after(chipping, s, [0]), after(chipping, s, [1])];
    expect(lastingValue(good)).toBeLessThan(0);
    expect(lastingValue(poor)).toBeGreaterThan(0);
    for (const es of [good, poor]) {
      es.run.act = 2;
      (es.enc as { tier: string }).tier = "boss";
      expect(lastingValue(es)).toBeCloseTo(0, 9);
    }
  });

  it("charges a win as it charges a fight that goes on, and a lost run nothing", () => {
    const free = (es: EncSim): number => {
      // The same leaf with the card that is gone back in the deck: only the price is another.
      const s = cloneState(es.state);
      for (const c of Object.values(s.run.deck)) if (c.lifetime === "encounter") s.run.deck[c.uid] = { ...c, lifetime: "run" };
      return evaluate(simIn(es.game, s));
    };
    for (const foe of [100, 13]) {
      const es = after(chipping, turn(chipping, HAND, { foe, hp: 60, energy: 3 }), [0, 1]);
      expect(es.enc.outcome).toBe(foe === 13 ? "victory" : null);
      expect(evaluate(es) - free(es)).toBeCloseTo(lastingValue(es), 6);
      es.run.hp = 0;
      expect(evaluate(es)).toBe(free(es));
    }
  });

  it("leaves two positions that differ only in the card that is gone two, won or not", () => {
    const first = (order: readonly number[], foe: number): EncSim => {
      const es = after(chipping, turn(chipping, HAND, { foe, hp: 60, energy: 3 }), order);
      // The cards played lie in the same pile whichever is gone.
      es.enc.piles.exhausted = [...es.enc.piles.exhausted, ...es.enc.piles.discard].sort((a, b) => a - b);
      es.enc.piles.discard = [];
      return es;
    };
    for (const foe of [100, 13]) {
      const [a, b] = [first([0, 1], foe), first([1, 0], foe)];
      expect([a.enc.outcome, b.enc.outcome]).toEqual(foe === 13 ? ["victory", "victory"] : [null, null]);
      expect(nodeKey(a)).not.toBe(nodeKey(b));
      expect(outcomeKey(a)).not.toBe(outcomeKey(b));
    }
  });
});

describe("a fight that leaves the run's deck as it was", () => {
  it("is worth what the fight is worth, to the last figure, a card for the fight alone made in it or not", () => {
    const es = after(twoActs, turn(twoActs, ["strike", "guard"], { foe: 40, hp: 60, energy: 3 }), [0]);
    expect(lastingValue(es)).toBe(0);
    createCard(es.run, "scaffold_heavy" as never, 0, "encounter", gainPlace(es.state));
    expect(lastingValue(es)).toBe(0);
  });

  it("is worth more for a good card that came in for good, and less for a junk card", () => {
    const came = (card: string): number => {
      const es = after(twoActs, turn(twoActs, ["strike", "guard"], { foe: 40, hp: 60, energy: 3 }), [0]);
      createCard(es.run, card as never, 0, "run", gainPlace(es.state));
      return lastingValue(es);
    };
    expect(came("scaffold_heavy")).toBeGreaterThan(0);
    expect(came("scaffold_junk")).toBeLessThan(0);
  });
});

describe("a choice between fights weighed by playing on", () => {
  it.each([["on an early play", 30], ["on the play that wins the fight", 1]])("counts what the fights on the way did to the deck for good, beside the health they left: a card lost %s", (_when, hp) => {
    // Every fight takes one card for good, the same one whatever is played: here a bettered card, there a plain one.
    const losing = (which: "good" | "poor"): Game => {
      const { defining } = twoActs.rules.mechanics;
      const cardPlayed: Mechanic["hooks"]["cardPlayed"] = (es) => {
        const cards = Object.values(es.run.deck);
        if (cards.every((c) => c.lifetime === "run")) loseForRun(es, cards.find((c) => c.tier === (which === "good" ? 1 : 0) && es.enc.piles.resolving !== c.uid)!.uid);
      };
      const game = { ...twoActs, rules: { ...twoActs.rules, mechanics: { ...twoActs.rules.mechanics, defining: { ...defining, hooks: { ...defining.hooks, cardPlayed } } } } } as Game;
      return withFoes(game, (e) => ({ ...e, hp }));
    };
    const mean = (which: "good" | "poor"): number => {
      const game = losing(which);
      const deck = ["strike", "strike", "strike", "strike", "strike", "strike", "strike"].map((k, i) => ({ card: `scaffold_${k}` as never, upgraded: i > 3 }));
      let s: GameState = newRun(game, { seed: seed(3), difficulty: "regular", deck });
      while (s.screen.screen !== "board") {
        const legal = legalActions(game, s);
        const { action } = legal.find((l) => l.action.t === "play") ?? legal.find((l) => l.action.t === "endTurn" || l.action.t === "skipCard") ?? legal[0]!;
        const r = step(game, s, action, { events: false });
        if (!r.ok) throw new Error("refused");
        s = r.state;
      }
      const p = { ...LOOKAHEAD_DEFAULTS, samples: 1, horizon: 0, boss: false };
      const follow = legalActions(game, s).find((l) => l.action.t === "follow")!;
      return optionValues(game, publicModel(game, s), [follow.action], rolloutBot(game, defaultsFor(game), p), p)[0]!.mean;
    };
    expect(mean("poor")).toBeGreaterThan(mean("good"));
  });
});

// Regression (2026-12-25): the room counted a paper lent for the fight like one that stays, so the search did not see that
// it is counted there, priced it itself at some 300 health, and no player ever signed.
describe("a paper signed at Captain Royce", () => {
  const night = (): GameState => encounterState(noir, { caseId: caseId("captain_royce"), difficulty: "hard", soured: false, deck: Array.from({ length: 12 }, () => ({ card: "duck" as never, upgraded: false })), relics: [], flags: [], hp: 60 }, 7);

  it("is priced by his room alone, and a player who reads it signs for what lies on the drawer", () => {
    const es = simIn(noir, night());
    playCard(es, es.enc.piles.hand.find((h) => es.run.deck[h.uid]!.card === "sign_it")!.uid, null);
    expect(Object.values(es.run.deck).filter((c) => c.card === "signed_statement").map((c) => c.lifetime)).toEqual(["run"]);
    expect(lastingValue(es)).toBe(0);
    expect(opens(noir, night())).toContain("sign_it");
  });
});
