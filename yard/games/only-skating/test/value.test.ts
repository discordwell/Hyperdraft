// The line's value, progress and worth (unit line-view; synthesis 9.1 `value`, `progress`; X4-contract "A module's
// value at the search's leaf"; promise 40), sized from the rules and checked by behaviour, never by a win rate: with its
// value the searching player rides a line under cover where it lands without it, and over the fights it plays it rides
// on between none and all of its turn ends. Each behaviour is an example written as a function of the game, so a break
// runs the same example on a planted copy.
//
// Played on the line's fixture game (test/helpers/fixture.ts).

import { describe, expect, it } from "vitest";
import type { ActionDef, Game, GameState, LegalAction, Mechanic, RelicDef } from "../../../packages/core/src/index.ts";
import { actionId, addEnemy, arrivalOrigin, cardId, cloneState, endTurnThroughEnemyTurn, legalActions, mechValue, mechWonValue, observe, relicId } from "../../../packages/core/src/index.ts";
import { PRIOR_RATES, PRIOR_WEIGHTS, botOptions, dot, evaluate, makeBot, parseFlags, publicModel, relicFeatures, rewardFeatures } from "../../../packages/sim/src/index.ts";
import contractCheck from "../../../packages/lint/src/mechanic/contract.ts";
import type { Ctx, Verdict } from "../../../packages/lint/src/types.ts";
import { plan } from "../bible/plan.ts";
import { game as pack } from "../content/index.ts";
import { PART_KEYS, STARTER as PACK_STARTER, card, foe, part } from "../content/keys.ts";
import { line } from "../mechanics/line/index.ts";
import { deckOfNames, lineDeckWorth } from "../mechanics/line/deck.ts";
import { landingOf } from "../mechanics/line/landing.ts";
import { lineTuning } from "../mechanics/line/tuning.ts";
import { BLOCK_HP, FOE_HP, dueAtStart, lineProgress, lineRelicWorth, lineValue, lineWonValue, nextHand } from "../mechanics/line/value.ts";
import type { LineState } from "../mechanics/types.ts";
import { LINE, LINE_EV } from "../mechanics/types.ts";
import { act, edit, endTurn, fightOf, inHand, mechEvents, play, read } from "./helpers/fight.ts";
import { FIXTURE_CARDS, FOE, FX, PLAIN_STARTER, fixture, foesOn, lineState, plantHand, withContent, withLine } from "./helpers/fixture.ts";
import { testFight, withTestFoes } from "./helpers/foes.ts";

// The leaf's examples read a deck that prints nothing they did not put there: the starter before LN661 (T5 r7).
const STARTER = PLAIN_STARTER;

const YARD = new URL("../../../", import.meta.url).pathname;

// ---- helpers ---------------------------------------------------------------------------------------------------------

const valueOf = (game: Game, s: GameState, runWorth = 1): number => lineValue(read(game, s), lineState(game, s), runWorth);
/** The game's defining module's progress in the state's fight, as the engine and the gate read it. */
const progressOf = (game: Game, s: GameState): number => game.rules.mechanics.defining.progress!(read(game, s), lineState(game, s) as never);

/** The state after playing these cards from the hand, in order. */
function playAll(game: Game, s: GameState, keys: readonly string[]): GameState {
  let x = s;
  for (const k of keys) x = play(game, x, inHand(game, x, k)[0]!).state;
  return x;
}

/** The line with its value taken out: the leaf reads the chassis alone. */
const { value: _priced, ...unpricedLine } = line as unknown as Mechanic;
const blind = withLine(unpricedLine as Mechanic);
const zero = withLine({ ...(line as unknown as Mechanic), value: () => 0 });

/** A small seeded generator for the random walks. */
function seeded(seed: number): () => number {
  let x = seed >>> 0 || 1;
  return () => {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    return (x >>> 0) / 0x100000000;
  };
}

type Choose = (game: Game, s: GameState, legal: readonly LegalAction[]) => string | null;
const randomly = (seed: number): Choose => {
  const r = seeded(seed);
  return (_g, _s, legal) => {
    const keys = legal.filter((l) => l.action.t === "play" || l.action.t === "endTurn").map((l) => l.key);
    return keys.length === 0 ? null : keys[Math.floor(r() * keys.length)]!;
  };
};
const greedily = (game: Game): Choose => {
  const bot = makeBot(game, { bot: "greedy" });
  bot.reset();
  return (g, s) => bot.decide(observe(g, s), publicModel(g, s)).key;
};

const DECKS: readonly (readonly string[])[] = [
  STARTER,
  [...STARTER, "five_forty", "three_sixty", "kick_turn", "wind_up", "carve", "fifty_fifty", "boardslide"],
  [...STARTER, "hang_on", "indy", "tail_grab", "kickflip", "showboat", "dig_in", "long_way_round"],
];

/** Each step of the walks through the fixture's fights: the state before it, and after (null once the fight is over). */
function walkSteps(game: Game, visit: (before: GameState, key: string, after: GameState | null) => void, fights: readonly string[] = [FX.carry, FX.floor, FX.hard, FX.stair]): void {
  let seed = 1;
  for (const fight of fights) {
    for (const deck of DECKS) {
      const start = fightOf(game, fight, deck, { seed });
      for (const choose of [randomly(seed++), greedily(game)]) {
        let s = start;
        for (let i = 0; i < 80 && s.screen.screen === "encounter" && s.screen.enc.outcome === null; i++) {
          const key = choose(game, s, legalActions(game, s));
          if (key === null) break;
          const after = act(game, s, key).state;
          visit(s, key, after.screen.screen === "encounter" && after.screen.enc.outcome === null ? after : null);
          s = after;
        }
      }
    }
  }
}

/**
 * The leaf a search reads after ending the turn on `payload`: the turn's end and their turn run on a copy, her next
 * turn not started (core `endTurnThroughEnemyTurn`, as packages/sim/src/turn-search.ts reaches its leaves).
 */
function leafAfter(game: Game, s: GameState, payload: string): GameState {
  const c = cloneState(s);
  endTurnThroughEnemyTurn(read(game, c), payload);
  return c;
}

const SPIN_DECK = [...STARTER, "five_forty", "five_forty", "three_sixty", "three_sixty", "three_sixty", "kick_turn", "kick_turn"];

/** A line ridden at the search's leaf: these cards played and ridden, three Braces' Block beside them. */
function ridden(game: Game, fight: string, keys: readonly string[], deck: readonly string[] = SPIN_DECK): GameState {
  const s = plantHand(game, fightOf(game, fight, deck, { seed: 3 }), [...keys, "brace", "brace", "brace"]);
  return leafAfter(game, playAll(game, s, [...keys, "brace", "brace", "brace"]), "ride");
}

// ---- value: its terms on planted lines -------------------------------------------------------------------------------

describe("the line's value at a search's leaf", () => {
  it("it reads and writes nothing, is a finite number at every state the walks reach, and reads the same at runWorth 1 and 3 (the line carries nothing into the run)", () => {
    let seen = 0;
    walkSteps(fixture, (before) => {
      const json = JSON.stringify(before);
      const v = valueOf(fixture, before, 1);
      expect(Number.isFinite(v)).toBe(true);
      expect(valueOf(fixture, before, 3)).toBe(v);
      expect(JSON.stringify(before)).toBe(json);
      seen++;
    });
    expect(seen).toBeGreaterThan(100);
  }, 120_000);

  it("a fresh line, a landing's leaf and a won fight are worth nothing; the line carries nothing out of a won fight", () => {
    const s = fightOf(fixture, FX.carry, SPIN_DECK);
    expect(valueOf(fixture, s)).toBe(0);
    const played = playAll(fixture, plantHand(fixture, s, ["three_sixty", "ollie"]), ["three_sixty", "ollie"]);
    expect(valueOf(fixture, leafAfter(fixture, played, `land:${foesOn(fixture, played)[1]}`))).toBe(0);
    expect(valueOf(fixture, edit(fixture, played, (es) => void (es.enc.outcome = "victory")))).toBe(0);
    expect(lineWonValue(read(fixture, s), lineState(fixture, s))).toBe(0);
  });

  it("the win an open state bends under holds none of the open line's worth: the line states its won value (core mechWonValue)", () => {
    // T4 r4 integrator: unwired, the win's ceiling counted the open line's worth, so a big open line could outrank winning now.
    const s = ridden(fixture, FX.boss, ["five_forty"]);
    const es = read(fixture, s);
    const open = valueOf(fixture, s);
    expect(open).toBeGreaterThan(0);
    expect(mechWonValue(es)).not.toBeNull();
    expect(mechWonValue(es)!).toBeCloseTo(mechValue(es) - open, 6);
  });

  it("an open line is worth what it lands for next turn over a fresh line: the starter's plain line rides for its own points", () => {
    // No spin, no symbol, Block over the hits: the line lands next turn for its 12 beside the next hand's, at FOE_HP.
    const s = ridden(fixture, FX.carry, ["ollie", "ollie"], STARTER);
    const t = lineState(fixture, s);
    expect(t.rode).toBe(true);
    expect(t.tookOnRide).toBe(false);
    // The closing-in count is 1 now: the next hit is 4, 2 more than a fresh line's.
    expect(valueOf(fixture, s)).toBeCloseTo(FOE_HP * 12 - 2, 9);
  });

  it("spin kept is worth its multiplier on the next hand's tricks, decay taken first: a ridden 540 is worth far more than a plain line of its points", () => {
    const spun = ridden(fixture, FX.boss, ["five_forty"]);
    const flat = ridden(fixture, FX.boss, ["ollie"]);
    expect(lineState(fixture, spun).bar.spin).toBe(3);
    expect(valueOf(fixture, spun)).toBeGreaterThan(valueOf(fixture, flat) + 10);
    // The next hand of a deck rich in spin likely brings spin.
    expect(nextHand(read(fixture, spun), 3).bar.spin).toBeGreaterThan(0.5);
  });

  it("what her next turn's start owes is priced: the wipe-out's health, a Grip spent, and what Dead Hang holds", () => {
    const s = ridden(fixture, FX.carry, ["ollie", "ollie"], STARTER);
    const plain = valueOf(fixture, s);
    const set = (f: (t: LineState) => void) => edit(fixture, s, (es) => f(es.enc.mech![LINE] as unknown as LineState));
    const t = lineTuning(fixture);
    // Their turn took health: with no Grip she wipes out (its health, and the next hand on one energy less).
    const wipes = set((x) => void (x.tookOnRide = true));
    expect(dueAtStart(read(fixture, wipes), lineState(fixture, wipes))).toEqual({ grip: false, wipeOut: true, free: false });
    expect(valueOf(fixture, wipes)).toBeLessThan(plain - t.wipeOut.hp + 1e-9);
    // With Grip she spends one: less than the wipe-out costs.
    const grips = set((x) => {
      x.tookOnRide = true;
      x.grip = 2;
    });
    expect(valueOf(fixture, grips)).toBeLessThan(plain);
    expect(valueOf(fixture, grips)).toBeGreaterThan(valueOf(fixture, wipes));
    // What Dead Hang holds lands when she comes down with a foe standing.
    expect(valueOf(fixture, set((x) => void (x.held = 6)))).toBeCloseTo(plain - 6, 9);
  });

  it("Block Last Rail keeps through her next turn's start is worth BLOCK_HP a point; the closing-in count grown past a fresh line's costs its hit", () => {
    const s = ridden(fixture, FX.carry, ["ollie", "ollie"], STARTER);
    const plain = valueOf(fixture, s);
    const kept = edit(fixture, s, (es) => {
      (es.enc.mech![LINE] as unknown as LineState).riding = "lastRail";
      es.enc.player.block = 7;
    });
    expect(valueOf(fixture, kept)).toBeCloseTo(plain + 7 * BLOCK_HP, 9);
    const later = edit(fixture, s, (es) => void ((es.enc.mech![LINE] as unknown as LineState).closing = 3));
    // The next hit is 16 where a fresh line's is 2.
    expect(valueOf(fixture, later)).toBeCloseTo(plain + 2 - 14, 9);
  });

  it("what the leaf says her next turn's start owes is what that start does: a Grip spent, or the wipe-out", () => {
    let read_ = 0;
    walkSteps(
      fixture,
      (before, key, after) => {
        if (key !== "endTurn:ride" || after === null) return;
        const leaf = leafAfter(fixture, before, "ride");
        const due = dueAtStart(read(fixture, leaf), lineState(fixture, leaf));
        const heard = mechEvents(act(fixture, before, key).events).filter((e) => e.by === LINE);
        expect(heard.some((e) => e.ev === LINE_EV.wipedOut)).toBe(due.wipeOut);
        expect(heard.filter((e) => e.ev === LINE_EV.grip).length > 0).toBe(due.grip);
        read_++;
      },
      [FX.carry, FX.floor, FX.boss],
    );
    expect(read_).toBeGreaterThan(5);
  }, 120_000);
});

// ---- value: by behaviour ------------------------------------------------------------------------------------------------

// The core's own worth for a card that stays in play counts the turns a case's steps have left, and this game's fights
// have no steps: the searching player held every Style to be worth nothing and never put one in play until the line
// said what one is worth (`lineHabitWorth`).
describe("a Style in the searching player's hands", () => {
  const styled = withTestFoes(pack);
  const HAND = ["grudge", "ollie", "ollie", "nose_grab", "take_the_hit"] as const;
  const against = (game: Game, hp: number): GameState =>
    edit(game, plantHand(game, fightOf(game, testFight("bite"), [...PACK_STARTER, "grudge", "take_the_hit"]), HAND, 3), (es) => {
      for (const e of es.enc.enemies) e.hp = hp;
    });
  const puts = (game: Game, hp: number): boolean => turnOf(game, against(game, hp)).keys.includes(card("grudge"));

  it("goes in play against a foe that will stand for turns, and stays in hand against one this turn fells", () => {
    expect([puts(styled, 300), puts(styled, 8)]).toEqual([true, false]);
  });
  it("break: with no worth from the line it never goes in play", () => {
    const { habitWorth: _, ...rest } = styled.rules.mechanics.defining;
    const blindToStyles: Game = { ...styled, rules: { ...styled.rules, mechanics: { ...styled.rules.mechanics, defining: rest as Mechanic } } };
    expect(puts(blindToStyles, 300)).toBe(false);
  });
});

/** The turn the searching player plays from `s`: the card keys it played, then its end. */
function turnOf(game: Game, s: GameState): { readonly keys: readonly string[]; readonly end: string; readonly state: GameState } {
  const player = makeBot(game, { bot: "t2" });
  player.reset();
  const keys: string[] = [];
  let x = s;
  for (let i = 0; i < 20; i++) {
    const d = player.decide(observe(game, x), publicModel(game, x));
    const m = /^play:(\d+)/.exec(d.key);
    if (m !== null) keys.push(String(x.run.deck[Number(m[1]) as never]!.card));
    x = act(game, x, d.key).state;
    if (d.key.startsWith("endTurn")) return { keys, end: d.key.slice("endTurn:".length), state: x };
  }
  throw new Error("the turn did not end");
}

/**
 * The example (X4-contract: a thing the player with `value` does that one without it never does): a 540 in a hand with
 * three Braces at the bowl against the lord's 11, from a deck rich in spin. Landing now deals 12; riding behind 15 Block
 * (the 11 and the closing-in 2 are covered) carries spin into a hand that likely finishes a 720 at a spin spot.
 */
function spinUnderCover(game: Game): { readonly keys: readonly string[]; readonly end: string; readonly state: GameState } {
  const s = plantHand(game, fightOf(game, FX.boss, SPIN_DECK, { seed: 3 }), ["five_forty", "brace", "brace", "brace"], 5);
  return turnOf(game, s);
}

describe("the line's value, by behaviour", () => {
  it("with the line's value the searching player rides a spinning line under cover, and without it lands", () => {
    const priced = spinUnderCover(fixture);
    expect(priced.end).toBe("ride");
    expect(priced.keys).toContain(String(cardId("five_forty")));
    // Under cover: it came through with its line and no health lost.
    expect(lineState(fixture, priced.state).cards.length).toBeGreaterThan(0);
    expect(spinUnderCover(blind).end).toMatch(/^land:/);
  });

  it("the leaf it chose: the ride's leaf is over the landing's with the line's value, and under it without", () => {
    const ready = (game: Game) => playAll(game, plantHand(game, fightOf(game, FX.boss, SPIN_DECK, { seed: 3 }), ["five_forty", "brace", "brace", "brace"], 5), ["five_forty", "brace", "brace", "brace"]);
    for (const [game, rides] of [
      [fixture, true],
      [blind, false],
    ] as const) {
      const s = ready(game);
      const foe = foesOn(game, s)[0]!;
      const leaf = (p: string) => evaluate(read(game, leafAfter(game, s, p)));
      expect(leaf("ride") > leaf(`land:${foe}`)).toBe(rides);
    }
  });

  it("over the fights it plays, the searching player rides on between none and all of its turn ends", () => {
    const share = rideShare(fixture);
    expect(share.ends).toBeGreaterThan(10);
    expect(share.rides).toBeGreaterThan(0);
    expect(share.rides).toBeLessThan(share.ends);
    console.log(`line-view: the searching player rode on ${share.rides} of ${share.ends} turn ends (${((100 * share.rides) / share.ends).toFixed(0)}%) in the fixture's fights`);
  }, 120_000);
});

/** The searching player's turn ends over the fixture's fights with a deck of each route's cards: how many, and how many rode. */
function rideShare(game: Game): { readonly ends: number; readonly rides: number } {
  let ends = 0;
  let rides = 0;
  let seed = 11;
  for (const fight of [FX.carry, FX.floor, FX.hard, FX.boss]) {
    for (const deck of DECKS.slice(1)) {
      const player = makeBot(game, { bot: "t2" });
      player.reset();
      let s = fightOf(game, fight, deck, { seed: seed++ });
      for (let i = 0; i < 200 && s.screen.screen === "encounter" && s.screen.enc.outcome === null; i++) {
        const d = player.decide(observe(game, s), publicModel(game, s));
        if (d.key.startsWith("endTurn:")) {
          ends++;
          if (d.key === "endTurn:ride") rides++;
        }
        s = act(game, s, d.key).state;
      }
    }
  }
  return { ends, rides };
}

// ---- promise 40: progress ------------------------------------------------------------------------------------------------

/** The fixture with its Trooper biting every other turn: a hit of 4 that mends him 6 (core `mend`; the Greedyguts' bite). */
const mending = withContent((c) => {
  const e = c.enemies[FOE.plain]!;
  const bite: ActionDef = { id: actionId("bite"), name: "Bite", effect: [{ op: "attack", amount: 4, times: 1 }, { op: "mend", amount: 6, target: { sel: "self" } }] as ActionDef["effect"], how: "fist" };
  const first = e.pattern.actions[0]!;
  return { ...c, enemies: { ...c.enemies, [FOE.plain]: { ...e, pattern: { ...e.pattern, actions: [first, bite], then: { kind: "cycle", order: [first.id, bite.id] } } } } };
});

/** Promise 40 as a function of the game: every fall of the line's progress inside a fight the walks play, in words, and how often it rose. */
function progressFalls(game: Game): { readonly falls: string[]; readonly rises: number } {
  const falls: string[] = [];
  let rises = 0;
  walkSteps(
    game,
    (before, key, after) => {
      const p0 = progressOf(game, before);
      if (p0 < 0 || p0 > 1) falls.push(`progress ${p0} outside 0 to 1`);
      if (after === null) return;
      const p1 = progressOf(game, after);
      if (p1 < p0 - 1e-9) falls.push(`${key}: progress fell from ${p0} to ${p1}`);
      if (p1 > p0 + 1e-9) rises++;
    },
    [FX.carry, FX.hard, FX.rail],
  );
  return { falls, rises };
}

describe("promise 40: `progress` never falls", () => {
  it("promise 40: progress read at every state of the walks never falls, and rises as landings take the case's foes' health", () => {
    const { falls, rises } = progressFalls(fixture);
    expect(falls).toEqual([]);
    expect(rises).toBeGreaterThan(10);
  }, 120_000);

  it("promise 40: where a foe mends, a mend gives no progress back", () => {
    const { falls, rises } = progressFalls(mending);
    expect(falls).toEqual([]);
    expect(rises).toBeGreaterThan(0);
  }, 120_000);

  it("promise 40: a landing that leaves a foe standing counts, and his mend takes none of it back", () => {
    let s = playAll(mending, plantHand(mending, fightOf(mending, FX.rail, STARTER), ["ollie", "ollie"]), ["ollie", "ollie"]);
    const [foe] = foesOn(mending, s);
    s = endTurn(mending, s, `land:${foe}`).state;
    const after = read(mending, s).enc.enemies.find((e) => e.uid === foe)!;
    expect(after.hp).toBeGreaterThan(0);
    const p = progressOf(mending, s);
    expect(p).toBeGreaterThan(0);
    const mended = edit(mending, s, (es) => void (es.enc.enemies.find((e) => e.uid === foe)!.hp = after.maxHp));
    expect(progressOf(mending, mended)).toBe(p);
  });

  it("promise 40: a foe come in later (a Bailiff) counts for nothing, and the case's foes down is 1", () => {
    const s = fightOf(fixture, FX.carry, STARTER);
    expect(progressOf(fixture, s)).toBe(0);
    const [trooper, shield] = foesOn(fixture, s);
    const hurt = edit(fixture, s, (es) => {
      es.enc.enemies.find((e) => e.uid === trooper)!.hp -= 14;
      (es.enc.mech![LINE] as unknown as LineState).mostTaken = [14];
    });
    expect(progressOf(fixture, hurt)).toBeCloseTo(14 / 70, 9);
    const joined = edit(fixture, hurt, (es) => void addEnemy(es, FOE.bailiff.spin, { origin: arrivalOrigin(es, FOE.bailiff.spin), cast: null, ownStep: null, from: null, hp: 30 }));
    expect(progressOf(fixture, joined)).toBeCloseTo(14 / 70, 9);
    const down = edit(fixture, joined, (es) => void (es.enc.enemies = es.enc.enemies.filter((e) => e.uid !== trooper && e.uid !== shield)));
    expect(progressOf(fixture, down)).toBe(1);
    expect(lineProgress(read(fixture, down), lineState(fixture, down))).toBe(1);
  });
});

// ---- foes still to come ----------------------------------------------------------------------------------------------------

describe("who is still to come is counted as there already, so bringing them in is no loss", () => {
  // Regression, 2026-12-22: with Velvet at 1 the test player saw 1200 health come in with a landing on her and rode on for
  // ever behind her Block: 55 cards in the line by the tenth turn, and a search of 18 seconds a card.
  it("a landing on Velvet at 1 brings the Receiver out and is worth more than riding on past her", () => {
    const at1 = edit(pack, fightOf(pack, "a4_park", PACK_STARTER), (es) => {
      es.enc.enemies = es.enc.enemies.filter((e) => e.enemy === foe("velvet")).map((e) => ({ ...e, hp: 1 }));
      const l = es.enc.mech![LINE] as unknown as LineState;
      l.cards = [{ uid: 1, key: "ollie", tier: 0, points: 5, plain: false, put: { spin: 0, grind: 0, hands: 0, flip: 0 } }];
      l.trickPoints = 5;
    });
    const her = read(pack, at1).enc.enemies[0]!.uid as number;
    const [landed, rode] = [`land:${her}`, "ride"].map((end) => endTurn(pack, at1, end).state);
    expect(read(pack, landed!).enc.enemies.map((e) => e.enemy)).toEqual([foe("receiver")]);
    expect(evaluate(read(pack, landed!))).toBeGreaterThan(evaluate(read(pack, rode!)) - 25);
  });

  // Regression, 2026-12-22: behind Block that grew faster than the foes hit, with a line that grew by itself, she rode on
  // for ever: the line was worth all the foes' health together though one landing takes one foe's, and its worth never wore off.
  it("a line's worth is what a landing takes off the foes, and it wears off as she rides on and on", () => {
    const lined = (points: number, ridden: number): GameState =>
      edit(pack, fightOf(pack, "a4_park", PACK_STARTER), (es) => {
        const l = es.enc.mech![LINE] as unknown as LineState;
        l.cards = [{ uid: 1, key: "ollie", tier: 0, points, plain: false, put: { spin: 0, grind: 0, hands: 0, flip: 0 } }];
        Object.assign(l, { trickPoints: points, ridden });
      });
    const worth = (points: number, ridden = 0): number => evaluate(read(pack, lined(points, ridden)));
    const es = read(pack, lined(900, 0));
    const her = es.enc.enemies.find((e) => e.enemy === foe("velvet"))!;
    // All that a landing of 900 takes off Velvet is what takes her to 1.
    expect(landingOf(es, es.enc.mech![LINE] as unknown as LineState, her.uid as number).takes).toBe(her.hp - 1);
    expect(worth(90, 9)).toBeLessThan(worth(90, 4));
  });

  it("clearing a room with somebody to step in is worth no less than leaving its last foe up", () => {
    const s = fightOf(pack, "a2_larder", PACK_STARTER);
    const one = (hp: number): GameState => edit(pack, s, (es) => void (es.enc.enemies = es.enc.enemies.slice(0, 1).map((e) => ({ ...e, hp }))));
    const cleared = edit(pack, one(1), (es) => {
      const l = es.enc.mech![LINE] as unknown as LineState;
      l.cards = [{ uid: 1, key: "ollie", tier: 0, points: 5, plain: false, put: { spin: 0, grind: 0, hands: 0, flip: 0 } }];
      l.trickPoints = 5;
    });
    const after = endTurn(pack, cleared, `land:${read(pack, cleared).enc.enemies[0]!.uid as number}`).state;
    expect(read(pack, after).enc.waves.every((w) => w.came > 0)).toBe(true);
    expect(evaluate(read(pack, after))).toBeGreaterThan(evaluate(read(pack, one(1))) - 25);
  });
});

// ---- worth: the parts and the cards --------------------------------------------------------------------------------------

describe("what the parts and the cards are worth to the run policy", () => {
  it("each of the fourteen parts the line reads is worth health a fight; any other relic is not the line's to price", () => {
    for (const k of PART_KEYS) {
      const w = lineRelicWorth(fixture, part(k));
      expect(Number.isFinite(w), k).toBe(true);
      expect(w, k).toBeGreaterThan(0);
    }
    expect(lineRelicWorth(fixture, relicId("not_a_part"))).toBe(0);
  });

  it("the run policy weighs a part the line prices above none", () => {
    const def = (k: (typeof PART_KEYS)[number]) => fixture.content.relics[part(k)] as RelicDef;
    for (const k of PART_KEYS) expect(dot(PRIOR_WEIGHTS, relicFeatures(def(k), 12, PRIOR_RATES, 0, fixture)), k).toBeGreaterThan(0);
  });

  /** What a card is priced at beside these, in health a fight: the deck with it less the deck without. */
  const beside = (cards: readonly string[], k: string): number => {
    const deck = deckOfNames([...PACK_STARTER, ...cards]);
    return lineDeckWorth(pack, [...deck, ...deckOfNames([k])]) - lineDeckWorth(pack, deck);
  };
  const HANDS = ["japan", "stalefish", "white_knuckles", "hold_tight"];
  const SPINS = ["three_sixty", "frontside_180", "backspin", "five_forty"];
  const GRINDS = ["feeble", "smith", "body_armour", "slow_grind"];

  it("a card is priced by the deck it joins", () => {
    // What a Grip multiplies wants hands; what counts the spins past two wants spins.
    expect(beside(HANDS, "ambidextrous")).toBeGreaterThan(beside(SPINS, "ambidextrous") + 2);
    expect(beside(SPINS, "centrifuge")).toBeGreaterThan(beside(GRINDS, "centrifuge") + 1.5);
    // The same card is worth less where it is drawn in place of better ones.
    expect(beside(["deja_vu", "smith+", "smith+", "body_varial+", "dead_weight+", "white_knuckles+"], "feeble")).toBeLessThan(beside([], "feeble") / 2);
    // A fix is worth having.
    expect(beside(GRINDS, "smith+")).toBeGreaterThan(beside(GRINDS, "smith"));
  });

  it("the drafter takes a card that wins fights over one few decks can feed, and that over nothing", () => {
    const run = botOptions(parseFlags(["--game", "only-skating", "--bot", "t2", "--policy", "games/only-skating/players/run-policy.json"]).spec).run;
    const score = (k: Parameters<typeof card>[0]): number => dot(run.weights, rewardFeatures(pack, PACK_STARTER.map((c) => [c, false] as const), 1, [[card(k) as string, false]], run)[0]!);
    for (const good of ["handrail", "white_knuckles", "body_armour", "flip_out", "frontside_180"] as const)
      for (const narrow of ["rot", "crash_test", "centrifuge", "red_mist"] as const) expect(score(good), `${good} over ${narrow}`).toBeGreaterThan(score(narrow));
    expect(score("handrail")).toBeGreaterThan(0);
  });
});

// ---- the breaks ----------------------------------------------------------------------------------------------------------

describe("the breaks, each caught", () => {
  const stamp = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "", contentHash: "", commit: "", load: 0 };
  const ctx: Ctx = { gameId: "only-skating", plan, root: YARD, stamp, workers: 1, plant: null };
  const codes = (v: Verdict) => (v.faults ?? []).map((f) => f.code);

  it("break: a value of 0, caught by the behaviour example: the searching player lands the spinning line it rides with the value", () => {
    expect(spinUnderCover(fixture).end).toBe("ride");
    expect(spinUnderCover(zero).end).toMatch(/^land:/);
  });

  it("break: a value that writes what it reads, caught by mechanic.contract's probe", async () => {
    const m = line as unknown as Mechanic;
    const writes = withLine({ ...m, value: (es, s, rw) => (((s as unknown as LineState).sand += 1), m.value!(es, s, rw)) });
    expect(codes(await contractCheck.run(fixture, ctx))).not.toContain("mechanic.value");
    expect(codes(await contractCheck.run(writes, ctx))).toContain("mechanic.value");
  }, 300_000);

  it("break: a progress that falls, caught by promise 40's example (a mend read back) and by mechanic.contract's probe", async () => {
    const m = line as unknown as Mechanic;
    // The share of the foes' health off them now, with no rule for a mend.
    const mendBlind: Mechanic = {
      ...m,
      progress: (es) => {
        const max = es.enc.enemies.reduce((n, e) => n + e.maxHp, 0);
        return max <= 0 ? 0 : 1 - es.enc.enemies.reduce((n, e) => n + e.hp, 0) / max;
      },
    };
    expect(progressFalls(withLine(mendBlind, mending)).falls.length).toBeGreaterThan(0);
    // One that falls as the turns go.
    const falls = withLine({ ...m, progress: (es) => 1 / (1 + es.enc.turn) });
    expect(codes(await contractCheck.run(falls, ctx))).toContain("mechanic.progress");
  }, 300_000);
});
