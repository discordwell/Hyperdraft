// F1's deck foe (T4 unit rival, 2026-12-19; synthesis 10, LN2081): under `tuning.mech.fall.foe` "rival" the hunter
// plays a public hand from a deck of its own plays and four sources, lays a source a turn, and pays with the sources it
// has laid, never with a turn count. Its rule's example is a function of the deck foe it plays, so the deliberate breaks
// run the same example on a planted deck foe whose ramp reads the turn count, or Bold's rises (the T4 verifier's finding
// 4: a player who kept Bold at 0 held it to its smallest strike), and see each fail.

import { describe, expect, it } from "vitest";
import type { ActionId, CaseDef, EncSim, EnemyUid, Game, GameState, Json, Op } from "../../../packages/core/src/index.ts";
import { indexById, seed } from "../../../packages/core/src/index.ts";
import { BASIC } from "../content/keys.ts";
import { idOf } from "../mechanics/fall/data.ts";
import { join, theHunter } from "../mechanics/fall/floor.ts";
import type { RivalState } from "../mechanics/fall/rival.ts";
import { RIVAL, RIVAL_RULES, RIVAL_SOURCE, SOURCE_NAME, rivalCost, rivalDeck, rivalHand, rivalIntents, rivalOf, rivalPlay } from "../mechanics/fall/rival.ts";
import { fallView } from "../mechanics/fall/observe.ts";
import { fallOf } from "../mechanics/state.ts";
import type { FallState, FallTuning } from "../mechanics/types.ts";
import { FALL } from "../mechanics/types.ts";
import { edit, endTurn, fallIn, fightOf, read } from "./helpers/fight.ts";
import { failsItsCheck, game as fixture, ids } from "./helpers/fixture.ts";
import { FOES, call, eat, foe, grow, hunt, strike, testKey, withTestFoes } from "./helpers/foes.ts";

// ---- the deck foes these tests meet ----------------------------------------------------------------------------------

const hunter = { role: "hunter", family: "teeth", power: 2 } as const;
/** Three plays, so the deck holds more than the hand and a draw is a choice of the seed. */
const THREE = foe("rival-three", "Test Rival Three", 20, hunter, [strike(2), strike(4), eat(2)]);
/** A Strike 7 and a Grow 2 it must pay for, beside the Strike 2 it never needs to. */
const DEAR = foe("rival-dear", "Test Rival Dear", 20, hunter, [strike(2), strike(7), grow(2)]);
/** Every kind of play, for the costs. */
const LADDER = foe("rival-ladder", "Test Rival Ladder", 20, hunter, [strike(2), strike(4), strike(4, "through"), strike(6), grow(2), eat(3), call("small")]);

const FIGHTS: readonly CaseDef[] = [hunt("rival-three", THREE), hunt("rival-dear", DEAR)];

function withFights(g: Game): Game {
  const enemies = { ...g.content.enemies, ...indexById([THREE, DEAR, LADDER]) };
  const cases = { ...g.content.cases, ...indexById(FIGHTS) };
  return { ...g, content: { ...g.content, enemies, cases } };
}

/** A game with the fall's tuning changed (a fork's arm, set by path as T5 sets it). */
function tuned(g: Game, fall: Partial<FallTuning>): Game {
  const t = g.content.tuning as typeof g.content.tuning & { readonly mech?: Readonly<Record<string, Json>> };
  const mech = { ...(t.mech ?? {}), [FALL]: { ...((t.mech?.[FALL] as object | undefined) ?? {}), ...fall } };
  return { ...g, content: { ...g.content, tuning: { ...t, mech } as typeof g.content.tuning } };
}

/** The built arm, where only these tests call the deck foe; and F1's `rival` arm, where every turn's start does. */
const game = withFights(withTestFoes(fixture));
const rival = tuned(game, { foe: "rival" });

/** Drift sources and Rockfish: nothing wounds a foe, so only strikes and the Bite reach the hunter. */
const PLAIN_DECK = ids([BASIC.drift, BASIC.drift, BASIC.drift, BASIC.drift, "rockfish", "rockfish", "rockfish", "rockfish", "rockfish", "rockfish"]);

type DeckFoe = (es: EncSim, s: FallState, hunter: EnemyUid) => readonly Op[];

const huntersUid = (es: EncSim): EnemyUid => {
  const h = theHunter(es);
  if (h === null) throw new Error("no hunter in this fight");
  return h;
};
const patternOf = (key: string) => {
  const e = game.content.enemies[testKey(key) as keyof typeof game.content.enemies];
  if (e === undefined) throw new Error(`no test foe ${key}`);
  return e.pattern;
};

/** On a copy of the fight: the fall's state, the hunter, and the deck foe's answer to `run`. */
function onFight<T>(g: Game, s: GameState, run: (es: EncSim, f: FallState, h: EnemyUid) => T): T {
  let out: T | undefined;
  edit(g, s, (es) => {
    const f = fallOf(es);
    if (f === null) throw new Error("no fall in this fight");
    out = run(es, f, huntersUid(es));
  });
  return out as T;
}

/** The deck foe's state planted on the fall's (the shape `rivalOf` reads). */
const plant = (f: FallState, r: RivalState): void => {
  f.rival = r;
};
const cards = (...ids: readonly ActionId[]): string[] => [...ids];

/** The action the hunter shows now. */
const shown = (g: Game, s: GameState): string | undefined => {
  const es = read(g, s);
  return es.enc.enemies.find((e) => e.uid === theHunter(es))?.intent?.action;
};

// ---- the rule's example (synthesis 10, LN2081) ----------------------------------------------------------------------

/**
 * Its dear cards wait on its sources, never on the turn or on Bold: against the hunter of a Strike 2 and a Strike 5, a
 * deck with no source shows the Strike 2 for twelve turns, Bold risen or not; a source drawn is laid as the next turn
 * starts, and the Strike 5 comes.
 */
function dearCardsWaitOnSources(deckFoe: DeckFoe): void {
  const s0 = fightOf(game, testKey("two-strikes"), PLAIN_DECK, { hp: 60 });
  onFight(game, s0, (es, f, h) => {
    plant(f, { deck: cards(strike(2).id, strike(5).id, strike(2).id, strike(5).id), hand: [], spent: [], playing: null, turn: 0, draws: 0, laid: 0 });
    for (let turn = 1; turn <= 12; turn++) {
      es.enc.turn = turn;
      f.bold = turn % 3;
      expect(deckFoe(es, f, h), `turn ${turn}, no source`).toEqual(strike(2).effect);
    }
    const r = rivalOf(f)!;
    r.hand = [...r.hand, RIVAL_SOURCE];
    es.enc.turn = 13;
    expect(deckFoe(es, f, h), "a source laid").toEqual(strike(5).effect);
    expect(rivalOf(f)!.laid).toBe(1);
  });
}

describe("the deck foe pays with its sources (synthesis 10, LN2081)", () => {
  it("its dear cards wait on its sources, never on the turn or on Bold", () => {
    dearCardsWaitOnSources(rivalIntents);
  });

  it("break: a ramp on a turn count (draft-2's one more every third turn), caught by the example 'its dear cards wait on its sources'", () => {
    failsItsCheck(() => dearCardsWaitOnSources((es, s, h) => rivalPlay(es, s, h, () => Math.floor(es.enc.turn / 3))));
  });

  it("break: paying with Bold's rises (round 1's deck foe), caught by the example 'its dear cards wait on its sources'", () => {
    failsItsCheck(() => dearCardsWaitOnSources((es, s, h) => rivalPlay(es, s, h, () => s.bold)));
  });

  it("in play, a player who keeps Bold at 0 still meets its Strike 5 once it has laid a source", () => {
    let s = fightOf(rival, testKey("two-strikes"), PLAIN_DECK, { hp: 60 });
    const seen: string[] = [];
    // No follower of hers could strike, so Bold cannot rise, whatever the turn.
    for (let turn = 1; turn <= 8; turn++) {
      const laid = rivalOf(fallIn(rival, s))?.laid ?? 0;
      const play = shown(rival, s)!;
      if (play === strike(5).id) expect(laid, `turn ${turn}`).toBeGreaterThan(0);
      seen.push(play);
      s = endTurn(rival, s, "").state;
    }
    expect(fallIn(rival, s).bold).toBe(0);
    expect(seen).toContain(strike(5).id);
  });
});

// ---- the deck, the hand, the draw ------------------------------------------------------------------------------------

describe("the deck foe's deck and hand", () => {
  it("its deck is each play its hunter's pattern lists, twice, and four sources; its hand opens with three, face up", () => {
    expect(rivalDeck(patternOf("rival-three"))).toEqual([strike(2).id, strike(4).id, eat(2).id, strike(2).id, strike(4).id, eat(2).id, ...Array.from({ length: RIVAL.sources }, () => RIVAL_SOURCE)]);
    const s0 = fightOf(game, testKey("rival-three"), PLAIN_DECK, { hp: 60 });
    const r = onFight(game, s0, (es, f, h) => {
      rivalIntents(es, f, h);
      return rivalOf(f)!;
    });
    // A source in the opening hand is laid as the first turn starts.
    expect(r.hand.length + r.laid).toBe(RIVAL.hand);
    expect([...r.deck, ...r.hand, ...Array.from({ length: r.laid }, () => RIVAL_SOURCE)].sort()).toEqual([...rivalDeck(patternOf("rival-three"))].sort());
  });

  it("a card's cost: a strike one for each smaller strike in its deck, a Grow its N, an Eat and a Call nothing", () => {
    const p = LADDER.pattern;
    expect(rivalCost(p, strike(2).id)).toBe(0);
    expect(rivalCost(p, strike(4).id)).toBe(1);
    expect(rivalCost(p, strike(4, "through").id)).toBe(1);
    expect(rivalCost(p, strike(6).id)).toBe(2);
    expect(rivalCost(p, grow(2).id)).toBe(2);
    expect(rivalCost(p, eat(3).id)).toBe(0);
    expect(rivalCost(p, call("small").id)).toBe(0);
  });

  it("as each turn starts its last play is spent and it draws one; asked again in the same turn, it shows the same play", () => {
    const s0 = fightOf(game, testKey("rival-three"), PLAIN_DECK, { hp: 60 });
    onFight(game, s0, (es, f, h) => {
      plant(f, { deck: cards(eat(2).id, strike(2).id, strike(4).id), hand: cards(strike(4).id, strike(2).id, eat(2).id), spent: [], playing: null, turn: 0, draws: 0, laid: 1 });
      es.enc.turn = 1;
      expect(rivalIntents(es, f, h)).toEqual(strike(4).effect);
      expect(rivalIntents(es, f, h)).toEqual(strike(4).effect);
      expect(rivalOf(f)!.hand).toHaveLength(3);
      es.enc.turn = 2;
      rivalIntents(es, f, h);
      const r = rivalOf(f)!;
      expect(r.spent).toEqual([strike(4).id]);
      expect(r.hand).toHaveLength(3);
      expect(r.deck).toHaveLength(2);
      expect(r.draws).toBe(1);
    });
  });

  it("an empty deck takes the spent cards, a laid source stays laid, and no card is lost or made over twenty turns", () => {
    const s0 = fightOf(game, testKey("rival-three"), PLAIN_DECK, { hp: 60 });
    onFight(game, s0, (es, f, h) => {
      const whole = [...rivalDeck(patternOf("rival-three"))].sort();
      for (let turn = 1; turn <= 20; turn++) {
        es.enc.turn = turn;
        f.bold = turn % 3;
        f.fall = turn % 2 === 0 ? 3 : 0;
        const play = rivalIntents(es, f, h);
        const r = rivalOf(f)!;
        expect([...r.deck, ...r.hand, ...r.spent, ...Array.from({ length: r.laid }, () => RIVAL_SOURCE)].sort(), `turn ${turn}`).toEqual(whole);
        expect(r.hand.filter((c) => c === RIVAL_SOURCE).length + r.laid, `turn ${turn}: one source laid a turn`).toBeLessThanOrEqual(RIVAL.sources);
        if (r.playing === null) expect(play, `turn ${turn}`).toEqual(strike(2).effect);
        else expect(r.hand, `turn ${turn}`).toContain(r.playing);
      }
    });
  });

  it("its save keeps no order of its deck: the next draw follows the seed, so a sample with a seed of its own draws its own", () => {
    const s0 = fightOf(game, testKey("rival-three"), PLAIN_DECK, { hp: 60 });
    const opened = edit(game, s0, (es) => rivalIntents(es, fallOf(es)!, huntersUid(es)));
    const deck = rivalOf(fallIn(game, opened))!.deck;
    expect(deck).toEqual([...deck].sort());
    const drawn = new Set<string>();
    for (let k = 1; k <= 12; k++) {
      const sample = edit(game, opened, (es) => {
        (es.run as { seed: number }).seed = seed(k);
        es.enc.turn = 2;
        rivalIntents(es, fallOf(es)!, huntersUid(es));
      });
      drawn.add(rivalOf(fallIn(game, sample))!.hand.at(-1)!);
    }
    expect(drawn.size).toBeGreaterThan(1);
  });
});

// ---- its play --------------------------------------------------------------------------------------------------------

describe("the deck foe's play", () => {
  it("it eats while the fall holds food, and never over an empty fall", () => {
    const s0 = fightOf(game, testKey("rival-three"), PLAIN_DECK, { hp: 60 });
    const hand = cards(strike(2).id, eat(2).id, strike(4).id);
    const playAt = (fall: number, laid: number): readonly Op[] =>
      onFight(game, s0, (es, f, h) => {
        plant(f, { deck: [], hand: [...hand], spent: [], playing: null, turn: 0, draws: 0, laid });
        f.fall = fall;
        es.enc.turn = 1;
        return rivalIntents(es, f, h);
      });
    expect(playAt(3, 1)).toEqual(eat(2).effect);
    expect(playAt(0, 1)).toEqual(strike(4).effect);
    expect(playAt(0, 0)).toEqual(strike(2).effect);
  });

  it("with nothing it can play, it strikes its smallest strike and keeps its cards", () => {
    const s0 = fightOf(game, testKey("rival-dear"), PLAIN_DECK, { hp: 60 });
    onFight(game, s0, (es, f, h) => {
      plant(f, { deck: cards(strike(2).id), hand: cards(strike(7).id, grow(2).id, strike(7).id), spent: [], playing: null, turn: 0, draws: 0, laid: 0 });
      es.enc.turn = 1;
      expect(rivalIntents(es, f, h)).toEqual(strike(2).effect);
      expect(rivalOf(f)!.playing).toBeNull();
      es.enc.turn = 2;
      rivalIntents(es, f, h);
      expect(rivalOf(f)!.spent).toEqual([]);
      expect(rivalOf(f)!.hand).toHaveLength(4);
    });
  });

  it("a Grow waits on its sources as a dear strike does", () => {
    const s0 = fightOf(game, testKey("rival-dear"), PLAIN_DECK, { hp: 60 });
    const playAt = (laid: number): readonly Op[] =>
      onFight(game, s0, (es, f, h) => {
        plant(f, { deck: [], hand: cards(grow(2).id, strike(2).id), spent: [], playing: null, turn: 0, draws: 0, laid });
        es.enc.turn = 1;
        return rivalIntents(es, f, h);
      });
    expect(playAt(1)).toEqual(strike(2).effect);
    expect(playAt(2)).toEqual(grow(2).effect);
  });
});

// ---- what the screen shows -------------------------------------------------------------------------------------------

describe("the deck foe's hand on the screen", () => {
  it("names its cards in play order: this round's play first, then the rest as it would play them", () => {
    const s0 = fightOf(game, testKey("two-strikes"), PLAIN_DECK, { hp: 60 });
    const handAt = (laid: number, more: readonly string[] = []): readonly string[] =>
      onFight(game, s0, (es, f, h) => {
        plant(f, { deck: [], hand: cards(strike(5).id, strike(2).id, strike(5).id, ...(more as ActionId[])), spent: [], playing: null, turn: 0, draws: 0, laid });
        es.enc.turn = 1;
        rivalIntents(es, f, h);
        return rivalHand(es, f, h);
      });
    expect(handAt(0)).toEqual(["Strike 2", "Strike 5", "Strike 5"]);
    expect(handAt(1)).toEqual(["Strike 5", "Strike 5", "Strike 2"]);
    // Two sources held: one is laid as the turn starts, and the other is named last.
    expect(handAt(0, [RIVAL_SOURCE, RIVAL_SOURCE])).toEqual(["Strike 5", "Strike 5", "Strike 2", SOURCE_NAME]);
  });

  it("before its first play it shows its opening hand, and asking writes nothing", () => {
    const s0 = fightOf(game, testKey("rival-three"), PLAIN_DECK, { hp: 60 });
    onFight(game, s0, (es, f, h) => {
      expect(rivalHand(es, f, h)).toHaveLength(RIVAL.hand);
      expect(rivalOf(f)).toBeNull();
    });
  });

  it("a dark hunter's strikes show no number in its hand until the floor glows (promise 24 under the deck foe)", () => {
    const s0 = fightOf(game, testKey("dark"), PLAIN_DECK, { hp: 60 });
    const handAt = (glowing: boolean): readonly string[] =>
      onFight(game, s0, (es, f, h) => {
        plant(f, { deck: [], hand: cards(strike(3).id, eat(2).id), spent: [], playing: null, turn: 0, draws: 0, laid: 0 });
        f.glowing = glowing;
        return rivalHand(es, f, h);
      });
    expect(handAt(false)).toEqual(["Strike", "Eat 2"]);
    expect(handAt(true)).toEqual(["Strike 3", "Eat 2"]);
  });

  it("the fall's view carries the hand under F1's rival arm, and none under the built arm", () => {
    const viewOf = (g: Game) => {
      const s = fightOf(g, testKey("rival-three"), PLAIN_DECK, { hp: 60 });
      return fallView(read(g, s), fallIn(g, s)).rivalHand;
    };
    expect(viewOf(game)).toBeNull();
    expect(viewOf(rival)).toHaveLength(RIVAL.hand);
  });

  it("its rules are one a sentence, each naming the hunter", () => {
    for (const r of RIVAL_RULES) {
      expect(r.text.split(/(?<=\.) /), r.id).toHaveLength(1);
      expect(r.text, r.id).toMatch(/hunter/);
    }
  });
});

// The deck foe's hunter in F1's fights is any hunter the pack names: every test foe the hunt's tests read plays under it.
describe("the deck foe over every test hunter", () => {
  it("shows a play of its own pattern every turn of eight, under F1's arm", () => {
    for (const key of ["plain", "eater", "grower", "caller", "through", "dark"] as const) {
      const fight = { plain: "plain", eater: "eats", grower: "grows", caller: "calls", through: "through", dark: "dark" }[key];
      let s = fightOf(rival, testKey(fight), PLAIN_DECK, { hp: 80 });
      const actions = FOES[key].pattern.actions.map((a) => a.id as string);
      for (let turn = 1; turn <= 8 && read(rival, s).enc.outcome === null; turn++) {
        expect(actions, `${key}, turn ${turn}`).toContain(shown(rival, s));
        s = endTurn(rival, s, "").state;
      }
    }
  });
});
