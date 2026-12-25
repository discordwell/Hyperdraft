// The Riverboat Queen (content/foes/act1.ts, mechanics/train/foe-words/bets.ts): she bets each turn on the damage she will
// take, and from two thirds of her health on the Block it will meet. Met, she loses as much and hits nobody; not met, she hits for
// it. Every end of a turn here is held to what the page said before it (helpers/ahead.ts), at the notch it is made at.

import { describe, expect, it } from "vitest";
import type { Difficulty, GameState } from "../../../../packages/core/src/index.ts";
import { observe, seed } from "../../../../packages/core/src/index.ts";
import { HARD } from "../../content/foes.ts";
import { game } from "../../content/index.ts";
import type { CardKey, FittingKey } from "../../content/keys.ts";
import { card, fight, fitting } from "../../content/keys.ts";
import { changesAt } from "../../mechanics/train/foe-words/bets.ts";
import type { TrainView } from "../../mechanics/train/view.ts";
import { TRAIN, at } from "../../mechanics/types.ts";
import { fightStart } from "../../players/record.ts";
import { encOf, endsAsSaid } from "../helpers/ahead.ts";
import { edit } from "../helpers/train-fixture.ts";

type Set = { readonly cars?: readonly CardKey[]; readonly hand?: readonly CardKey[]; readonly hp?: number; readonly block?: number; readonly difficulty?: Difficulty; readonly fittings?: readonly FittingKey[] };
/** What she has, bets first and starts each new bet above the last by, on Hard. */
const { hp: HP, data: { bets } } = HARD.riverboat_queen;
const { first: BET, step: STEP } = bets!;
/** The health she changes the game at. */
const THERE = changesAt(HP);
const LEVERS = ["", ":hb", ":wo"] as const;

/** Her fight as it opens, with a deck of Braces: `cars` coupled, a hand, and the health she has left, the rest dealt to her this turn. */
function river({ cars = [], hand = [], hp, block = 0, difficulty = "hard", fittings = [] }: Set = {}): GameState {
  const deck = [...hand, ...cars, ...Array.from({ length: 24 }, () => "brace" as const)];
  const s = fightStart(game, { caseId: fight("a1_queen"), deck: deck.map((c) => ({ card: card(c), tier: 0 })), hp: 900, maxHp: 900, flatcars: 6, seed: 1, difficulty, relics: fittings.map(fitting) });
  return edit(s, (es, t) => {
    const all = Object.values(es.run.deck).map((c) => c.uid);
    const [held, on, rest] = [all.slice(0, hand.length), all.slice(hand.length, hand.length + cars.length), all.slice(hand.length + cars.length)];
    Object.assign(es.enc.piles, { hand: held.map((uid) => ({ ...es.enc.piles.hand[0], uid })), exhausted: [...on], discard: [], unseen: [], window: rest });
    t.cars = Object.fromEntries(on.map((uid, i) => [at(i + 1), uid]));
    t.order = [...on];
    es.enc.player.block = block;
    es.enc.player.energy = 9;
    if (hp !== undefined) es.enc.enemies[0]!.hp = hp;
  }, game);
}

const her = (s: GameState) => encOf(s)!.enemies[0]!;
const screen = (s: GameState) => {
  const v = observe(game, s).screen;
  if (v.view !== "encounter") throw new Error("the fight is over");
  return v;
};
/** Her bet as the page has it, without whose it is and which of them. */
const bet = (s: GameState) => {
  const { foe, nth: _nth, ...b } = (screen(s).mech![TRAIN] as unknown as TrainView).bets[0]!;
  expect(foe).toBe(her(s).uid);
  return b;
};
const end = (s: GameState, lever: string = "") => {
  const { said, state } = endsAsSaid(game, s, lever);
  return { said, state, act: said.acts[0], hits: said.acts.flatMap((a) => a.hits.map((h) => h.amount)) };
};
const all = (n: number, c: CardKey): CardKey[] => Array.from({ length: n }, () => c);

describe("her second game, at two thirds of her health", () => {
  /** Her fight with this much health left her and so much of it dealt to her this turn. */
  const down = (hp: number, dealt: number, more: Set = {}): GameState => edit(river({ hp, ...more }), (es, t) => void (t.fight.notes[`betMark:${es.enc.enemies[0]!.uid}`] = hp + dealt), game);
  const SECOND = BET + STEP;

  // Regression (a reader who knew nothing of her, 2026-12-24): "bets 40 next", and then a bet of 12 on Block lay there.
  it("starts as what she pays takes her there, and no sooner, and what she bets next is told before it", () => {
    for (const [hp, next] of [[THERE + BET, { on: "block", n: SECOND }], [THERE + BET + 1, { on: "damage", n: 2 * BET }]] as const) {
      const s = down(hp, BET);
      expect([bet(s).met, bet(end(s).state)]).toMatchObject([next, next]);
      // The same with the bet still to be met, from as much more health.
      expect(bet(down(hp + BET, 0)).met).toEqual(next);
    }
  });

  // Regression (a reader who knew nothing of her, 2026-12-24): a Highball brought her to it, the Block that stood met the bet
  // she had made in that same pass, and the next turn opened on 24 where the page had said 12.
  it("starts in the lever's pass too: she does nothing that turn, whatever Block there is, and the same bet is counted as the next turn ends", () => {
    for (const block of [0, SECOND]) {
      const s = down(THERE + 1, 0, { cars: ["headbutt"], block });
      const [plain, ...pulled] = LEVERS.map((l) => end(s, l));
      expect([plain!.act!.bet, plain!.hits]).toMatchObject([{ on: "damage", n: BET, waits: false }, [BET]]);
      for (const { act, hits, said, state } of pulled) {
        expect([act!.bet, hits, state.run.hp]).toMatchObject([{ on: "block", n: SECOND, waits: true }, [], s.run.hp]);
        // Nothing but the train has taken health off her: the pass, and the one that opens the next turn.
        expect(her(state).hp).toBe(said.foes[String(her(s).uid)]!.n);
        expect(bet(state)).toMatchObject({ on: "block", n: SECOND, chips: 1, waits: false });
        const met = edit(state, (es) => void (es.enc.player.block = SECOND), game);
        expect([bet(end(met).state).n, bet(end(state).state).n]).toEqual([2 * SECOND, SECOND + STEP]);
      }
    }
  });
});
