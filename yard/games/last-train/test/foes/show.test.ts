// Doctor Sulfur (content/foes/act1.ts, mechanics/train/foe-words/bottles.ts): each turn he puts free bottles in the
// player's hand. One drunk is this turn's act once more, one left he drinks himself, for Strength. Every end of a turn here
// is held to what the page said before it (helpers/ahead.ts), at the notch it is made at.

import { describe, expect, it } from "vitest";
import type { CardUid, Difficulty, GameState } from "../../../../packages/core/src/index.ts";
import { bossCase, cardTextAt, legalActions, newRun, NEW_PROFILE, observe, panelsOf, profileAfterRun, seed } from "../../../../packages/core/src/index.ts";
import { HARD, STRENGTH } from "../../content/foes.ts";
import { game } from "../../content/index.ts";
import type { CardKey } from "../../content/keys.ts";
import { BOTTLES, BOTTLE_KEYS, bottle, card, fight } from "../../content/keys.ts";
import type { TrainView } from "../../mechanics/train/view.ts";
import { TRAIN, at } from "../../mechanics/types.ts";
import { fightStart } from "../../players/record.ts";
import { encOf, endsAsSaid, playsAsSaid } from "../helpers/ahead.ts";
import { edit } from "../helpers/train-fixture.ts";

const { hp: HP, cycle, data } = HARD.medicine_show;
const BY_TURN = data.bottles!;
/** The bottles of a turn, the last named from then on. */
const handed = (turn: number): string[] => BY_TURN[Math.min(BY_TURN.length, turn) - 1]!.map((k) => bottle(k as keyof typeof BOTTLES));
/** The first turn with one of each, and the first that is a hit again after it. */
const [BOTH, AGAIN] = [BY_TURN.findIndex((b) => b.length === BOTTLE_KEYS.length) + 1, cycle.length + 1];
const does = cycle.flatMap((m) => m.does);
const hits = does.flatMap((d) => ("hit" in d ? [d] : []));
const said = (ev: string): number => does.flatMap((d) => ("train" in d && d.train === ev ? [d.n!] : []))[0]!;
/** What the Strong Man hits for, the Juggler and how often, what the Cure gives, and the Strength of a bottle left. */
const [STRONG, JUGGLE, THROWS, CURE, EACH] = [hits[0]!.hit, hits[1]!.hit, hits[1]!.times!, said("cure"), said("drinks")];
const LEVERS = ["", ":hb", ":wo"] as const;

type Set = { readonly deck?: readonly CardKey[]; readonly difficulty?: Difficulty };
const all = (n: number, c: CardKey): CardKey[] => Array.from({ length: n }, () => c);
/** His fight as it opens, 900 health and a deck of Braces unless told. */
const show = ({ deck = all(20, "brace"), difficulty = "hard" }: Set = {}): GameState =>
  fightStart(game, { caseId: fight("a1_show"), deck: deck.map((c) => ({ card: card(c), tier: 0 })), hp: 900, maxHp: 900, flatcars: 6, seed: 1, difficulty });

const his = (s: GameState) => encOf(s)!.enemies[0]!;
const strength = (s: GameState): number => (his(s).statuses as Record<string, number>)[STRENGTH] ?? 0;
const screen = (s: GameState) => {
  const v = observe(game, s).screen;
  if (v.view !== "encounter") throw new Error("the fight is over");
  return v;
};
const view = (s: GameState) => (screen(s).mech![TRAIN] as unknown as TrainView).shows[0]!;
const intent = (s: GameState): string => screen(s).enemies[0]!.intent!.text!;
const handOf = (s: GameState): string[] => encOf(s)!.piles.hand.map((h) => s.run.deck[h.uid]!.card);
const bottlesIn = (s: GameState): string[] => handOf(s).filter((c) => BOTTLE_KEYS.some((k) => bottle(k) === c));
const everywhere = (s: GameState): CardUid[] => {
  const { hand, window, unseen, discard } = encOf(s)!.piles;
  return [...hand.map((h) => h.uid), ...window, ...unseen, ...discard].filter((uid) => BOTTLE_KEYS.some((k) => bottle(k) === s.run.deck[uid]!.card));
};
const drink = (s: GameState, times = 1): GameState => {
  for (let i = 0; i < times; i++) {
    const uid = encOf(s)!.piles.hand.find((h) => BOTTLE_KEYS.some((k) => bottle(k) === s.run.deck[h.uid]!.card))!.uid;
    s = playsAsSaid(game, s, `play:${uid}`);
  }
  return s;
};
const end = (s: GameState, lever = "") => {
  const { said: ahead, state } = endsAsSaid(game, s, lever);
  return { state, hits: ahead.acts.flatMap((a) => a.hits.map((h) => h.amount)) };
};
/** His fight as his nth turn stands, `drinks` bottles drunk on each turn before it. */
const on = (n: number, set: Set = {}, drinks = 0): GameState => {
  let s = show(set);
  for (let i = 1; i < n; i++) s = end(drink(s, Math.min(drinks, bottlesIn(s).length))).state;
  return s;
};

describe("the bottles he hands out", () => {
  it("are in the hand from the first turn on, more of them as his show goes on, beside the cards drawn", () => {
    let s = show();
    for (let turn = 1; turn <= BY_TURN.length + 2; turn++) {
      expect([turn, bottlesIn(s)]).toEqual([turn, handed(turn)]);
      expect(handOf(s)).toHaveLength(5 + bottlesIn(s).length);
      s = end(s).state;
    }
  });

  it("cost nothing, count as cards played, and give what they say", () => {
    const s = on(BOTH);
    const [energy, hand] = [encOf(s)!.player.energy, handOf(s).length];
    const one = drink(s);
    expect(encOf(one)!.player.energy).toBe(energy + BOTTLES.horsepower.played[0][0].n);
    expect(handOf(drink(one))).toHaveLength(hand - 2 + BOTTLES.eye_opener.played[0][0].n);
    expect(cardTextAt({ game, combat: null }, game.content.cards[bottle("horsepower")]!, 0)).toBe("Play: Gain 2 energy. Doctor Sulfur does this turn's act once more. If you don't play it, he drinks it and gains Strength.");
    expect(cardTextAt({ game, combat: null }, game.content.cards[bottle("eye_opener")]!, 0)).toBe("Play: Draw 3 cards. Doctor Sulfur does this turn's act once more. If you don't play it, he drinks it and gains Strength.");
  });

  it("are gone as the turn ends, drunk or left, though the hand is kept, and are never coupled", () => {
    const s = show();
    const uid = encOf(s)!.piles.hand.at(-1)!.uid;
    const keys = [...legalActions(game, s).map((l) => l.key)];
    expect(keys).toContain(`play:${uid}`);
    expect(keys.filter((k) => k.includes(`${uid}@`))).toEqual([]);
    expect(everywhere(s)).toHaveLength(1);
    // A deck that goes round, so a bottle in a pile would be drawn again.
    let x = show({ deck: all(6, "brace") });
    for (let turn = 1; turn < 6; turn++) {
      expect(everywhere(x)).toEqual(encOf(x)!.piles.hand.map((h) => h.uid).filter((u) => everywhere(x).includes(u)));
      expect(bottlesIn(x)).toHaveLength(handed(turn).length);
      x = end(turn % 2 === 0 ? drink(x) : x).state;
    }
  });
});

describe("a bottle drunk", () => {
  it("is this turn's act once more, on his plate at once and as it lands, and no Strength", () => {
    const s = drink(show());
    expect(view(s)).toMatchObject({ times: 2, left: 0 });
    expect(intent(s)).toContain(`${STRONG} damage twice`);
    const { state, hits: landed } = end(s);
    expect([landed, strength(state), state.run.hp]).toEqual([[STRONG, STRONG], 0, 900 - 2 * STRONG]);
    // It is over with that act: the next stands once.
    expect(view(state)).toMatchObject({ times: 1, left: handed(2).length });
  });

  it("is three more hits from the Juggler, and as much Block again from the Cure", () => {
    const second = on(2, {}, 1);
    expect(end(drink(second)).hits).toEqual(Array(2 * THROWS).fill(JUGGLE));
    const third = on(3, {}, 1);
    expect([his(end(third).state).block, his(end(drink(third)).state).block]).toEqual([CURE, 2 * CURE]);
  });

  it("is one encore for each: two bottles make three of it", () => {
    const s = drink(on(AGAIN, {}, 9), 2);
    expect(view(s).times).toBe(3);
    expect(end(s).hits).toEqual([STRONG, STRONG, STRONG]);
  });
});

describe("a bottle left", () => {
  it("is his as his act ends: that act is the one shown, and every one after it is harder", () => {
    const s = show();
    expect(intent(s)).toContain(`for ${EACH} Strength`);
    const { state, hits: landed } = end(s);
    expect([landed, strength(state)]).toEqual([[STRONG], EACH]);
    expect(end(state).hits).toEqual(Array(THROWS).fill(JUGGLE + EACH));
  });

  it("is each one not drunk: two left are twice the Strength, and with one drunk the other", () => {
    const s = on(BOTH, {}, 9);
    expect([strength(s), strength(end(s).state), strength(end(drink(s)).state)]).toEqual([0, 2 * EACH, EACH]);
  });

  it("is his though the hand had no room for it", () => {
    // Her hand is full, and a Baggage Car riding keeps it: turn 2's draw takes the place of turn 1's bottle, and his two have none.
    const full = edit(show({ deck: ["baggage_car", ...all(19, "brace")] }), (es, t) => {
      const { hand, window, unseen } = es.enc.piles;
      const lies = [...hand.map((h) => h.uid), ...window, ...unseen];
      const keeps = lies.find((uid) => es.run.deck[uid]!.card === card("baggage_car"))!;
      const holds = [...lies.filter((uid) => uid !== keeps && !everywhere(es.state).includes(uid)).slice(0, 9), ...everywhere(es.state)];
      Object.assign(es.enc.piles, { hand: holds.map((uid) => ({ ...hand[0]!, uid })), window: window.filter((u) => u !== keeps && !holds.includes(u)), unseen: unseen.filter((u) => u !== keeps && !holds.includes(u)) });
      t.cars[at(1)] = keeps;
      t.order.push(keeps);
    }, game);
    expect(handOf(full)).toHaveLength(10);
    const next = end(full).state;
    expect([handOf(next).length, bottlesIn(next).length]).toEqual([10, 0]);
    expect(strength(end(next).state) - strength(next)).toBe(handed(2).length * EACH);
  });
});

describe("All Change! in his fight", () => {
  // Regression (found by any-train, 2026-12-24): it coupled his bottles with the hand, though a bottle can't be coupled, and one
  // that burned up on the train was promised back to the hand and never came.
  it("leaves his bottles in the hand, to be drunk or left, and couples the rest", () => {
    const s = edit(on(BOTH, { deck: all(20, "all_change") }), (es) => void (es.enc.player.energy = 9), game);
    const uid = encOf(s)!.piles.hand.find((h) => s.run.deck[h.uid]!.card === card("all_change"))!.uid;
    const then = playsAsSaid(game, s, `play:${uid}`);
    expect(handOf(then)).toEqual(handed(BOTH));
    const { cars } = encOf(then)!.mech![TRAIN] as unknown as { cars: Record<string, CardUid> };
    expect(Object.values(cars).map((c) => then.run.deck[c]!.card)).toEqual(all(4, "all_change").map((c) => card(c)));
    expect(strength(end(drink(then, 2)).state)).toBe(strength(s));
  });
});

describe("what his plate says is what lands", () => {
  it("at every notch of the lever, on each act, with none, some and all of the bottles drunk", () => {
    const deck = [...all(8, "headbutt"), ...all(8, "brace")];
    for (let turn = 1; turn <= 2 * cycle.length; turn++) {
      // Three carriages of the draw pile's stand, and there is energy for Wide open.
      const s = edit(on(turn, { deck }, 1), (es, t) => {
        const { window, unseen } = es.enc.piles;
        const cars = [...window, ...unseen].slice(0, 3);
        Object.assign(es.enc.piles, { window: window.filter((u) => !cars.includes(u)), unseen: unseen.filter((u) => !cars.includes(u)), exhausted: [...es.enc.piles.exhausted, ...cars] });
        cars.forEach((uid, i) => (t.cars[at(i + 1)] = uid));
        t.order.push(...cars);
        es.enc.player.energy = 9;
      }, game);
      for (let n = 0; n <= bottlesIn(s).length; n++) for (const lever of LEVERS) expect(end(drink(s, n), lever).hits.length % (n + 1)).toBe(0);
    }
  });
});

describe("his trick", () => {
  it("has happened by the end of the first turn, whatever the train does: he does an act again, or he drinks", () => {
    for (const n of [0, 1]) {
      const s = drink(show(), n);
      const { state, hits: landed } = end(s);
      expect(landed.length > 1 || strength(state) > 0).toBe(true);
    }
  });

  // Regression (counted, 2026-12-24): one bottle a turn to turn 3, and that the Horsepower, was drunk 93 times of 96 by a player
  // who tried both, and 17 of 48 fights were over before a second came.
  it("is a choice of both bottles by turn 2, so that a fight over in three has met it", () => {
    expect(BOTH).toBeLessThanOrEqual(2);
    expect(new Set(handed(BOTH)).size).toBe(BOTTLE_KEYS.length);
  });
});

describe("his place in the deal", () => {
  it("is one of the three who may wait at the end of Act 1, never twice running, and the Devil says he will send him", () => {
    const waited: string[] = [];
    const told = new Set<string>();
    let profile = NEW_PROFILE;
    for (let i = 0; i < 24; i++) {
      const s = newRun(game, { seed: seed(i), difficulty: "regular", profile });
      const boss = bossCase(game, s.run);
      waited.push(boss);
      if (boss === fight("a1_show")) told.add(panelsOf(game, s.run, game.content.map!.scenes!.find((x) => x.id === "a1-mid")!.panels).flatMap((p) => p.lines.map((l) => l.says)).at(-1)!);
      profile = profileAfterRun(profile, s);
    }
    expect(waited.filter((k) => k === fight("a1_show")).length).toBeGreaterThan(3);
    expect(waited.filter((k, i) => k === waited[i - 1])).toEqual([]);
    expect([...told]).toEqual(["Then I'll send Doctor Sulfur."]);
    // He takes nobody's carriage, so none comes home as he falls.
    expect(game.content.cases[fight("a1_show")]!.mech![TRAIN]).toEqual({ trouble: "alongside" });
  });
});
