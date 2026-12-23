// The cage module over the engine (T4 unit cage; synthesis 13.1, 20.2 and 20.3): the promises the engine proves through
// the module, each an example written as a function of the game it plays, so a deliberate break runs the same example
// on a planted copy and fails. The promises of the rules alone are proved on a fake room (rules.test.ts); the dare's in
// dare.test.ts.

import { describe, expect, it } from "vitest";
import type { CardUid, EncSim, EnemyUid, EventBlock, Game, GameEvent, GameState, Json, LogEntry, Mechanic } from "../../../packages/core/src/index.ts";
import { cannotPlay, changeStacks, createLog, endTurnPlan, intentHidden, legalActions, mechState, observe } from "../../../packages/core/src/index.ts";
import type { PlainUse } from "../content/relics.ts";
import { PLAIN } from "../content/relics.ts";
import { COUNTED } from "../content/keys.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { kindId } from "../mechanics/cage/cards.ts";
import { cageCheck } from "../mechanics/cage/data.ts";
import { ruleCtx } from "../mechanics/cage/data.ts";
import { cage, cageOf } from "../mechanics/cage/index.ts";
import { cagePort, shownHit } from "../mechanics/cage/port.ts";
import { applyCardEv, endOfTurn } from "../mechanics/cage/rules.ts";
import { cageTuning } from "../mechanics/cage/tuning.ts";
import { REFUSED } from "../mechanics/cage/words.ts";
import type { CageState, Cell, ThingClass } from "../mechanics/types.ts";
import { CAGE } from "../mechanics/types.ts";
import type { Entry } from "./helpers/cage-fixture.ts";
import { STARTER_DECK, THING, act, cageEvents, cageIn, deckOf, edit, endTurn, fightOf, fixture, flat, frighten, frightOf, handKinds, inHand, play, putIn, read, stacksOn, thingAt, thingIdOf, toHand, withCage, withContent, withRisk, withTuning, won, stubDare } from "./helpers/cage-fixture.ts";

const DUCKS: readonly Entry[] = ["duck", "duck", "duck", "duck", "duck"];

const defeats = (events: readonly LogEntry[]): Extract<GameEvent, { e: "defeated" }>[] => flat(events).flatMap((e) => (e.e === "defeated" ? [e] : []));

/** What a step added to a thing's Fright. */
const moved = (before: GameState, after: GameState, uid: EnemyUid, game: Game = fixture): number => frightOf(after, uid, game) - frightOf(before, uid, game);

/** Moves a deck card into the hand, putting the hand's last card back where it was, so the hand stays its size. */
function swapIn(es: EncSim, uid: CardUid): void {
  const p = es.enc.piles;
  if (p.hand.some((h) => h.uid === uid)) return;
  const i = p.unseen.indexOf(uid);
  const out = p.hand.pop()!;
  if (i >= 0) p.unseen.splice(i, 1, out.uid);
  else {
    p.discard.splice(p.discard.indexOf(uid), 1);
    p.discard.push(out.uid);
  }
  p.hand.push({ uid, paired: false });
}

/** The defining module's progress in the state's fight. */
const progressOf = (s: GameState, game: Game = fixture): number => {
  const es = read(s, game);
  return game.rules.mechanics.defining.progress!(es, mechState(es, game.rules.mechanics.defining));
};

/** A small seeded generator: the same seed walks the same way. */
function rng(n: number): () => number {
  let a = n >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), a | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The probe's walks (20.2): fights of every kind of thing, decks with the cage's cash-ins and trophies. */
const WALKS: readonly (readonly [string, readonly Entry[], readonly string[]])[] = [
  ["three", [...STARTER_DECK, "steel_bars", "found_you"], []],
  ["eyes", [...STARTER_DECK, "prize", "unboxing", "turn_it_up"], ["biscuit"]],
  ["guard", [...STARTER_DECK, "slam", "hundred_days"], ["chalk"]],
  ["boss", [...STARTER_DECK, "jump_scare", "house"], ["ring_light"]],
  ["caller", STARTER_DECK, ["padded"]],
  ["mixed", [...STARTER_DECK, "squeeze_in", "pile_in", "slam"], ["padlock", "spare_key"]],
  ["rack", [...STARTER_DECK, "creepy_mask", "never_seen"], ["earplugs", "bullhorn"]],
];

/**
 * Walks the probe's fights with random plays, each card on a random thing where it is aimed, and calls `atEnd` at each
 * end of the turn with the state and the payloads listed; `atEnd` returns the next state.
 */
function walk(game: Game, atEnd: (s: GameState, ends: readonly string[], r: () => number) => GameState): number {
  let turns = 0;
  WALKS.forEach(([k, deck, trophies], w) => {
    const r = rng(w + 1);
    let s = fightOf(k, deck, { game, seed: w + 1, trophies: trophies as never });
    for (let turn = 0; turn < 8 && s.screen.screen === "encounter"; turn++) {
      for (;;) {
        const plays = legalActions(game, s).filter((l) => l.action.t === "play" || l.action.t === "chooseCard");
        if (plays.length === 0 || r() < 0.2) break;
        s = act(s, plays[Math.floor(r() * plays.length)]!.key, game).state;
        if (s.screen.screen !== "encounter") return;
      }
      if (legalActions(game, s).some((l) => l.action.t === "chooseCard")) continue;
      const ends = legalActions(game, s).filter((l) => l.action.t === "endTurn").map((l) => l.key);
      s = atEnd(s, ends, r);
      turns++;
    }
  });
  return turns;
}

// ---- promise 1 -----------------------------------------------------------------------------------------------------

/** A moth frightened far past its nerve (three Lights Out: Loud 5 each) stays on the board until the end of the turn; the shut door cages it; the check is clean. */
function promise1(game: Game): void {
  const s0 = edit(fightOf("moth", ["lights_out", "lights_out", "lights_out", "lights_out", "lights_out"], { game }), (_es, c) => void (c.bars = 30), game);
  const moth = thingAt(s0, 0, game);
  const standing = (x: GameState): boolean => x.screen.screen === "encounter" && read(x, game).enc.enemies.some((e) => e.uid === moth);
  let s = s0;
  for (let i = 0; i < 3; i++) {
    s = play(s, inHand(s, "lights_out", game)[0]!, null, game).state;
    expect(standing(s)).toBe(true);
  }
  expect(frightOf(s, moth, game)).toBe(15);
  expect(cageIn(s, game).inCage).toEqual([moth]);
  const { state, events } = endTurn(s, "press", game);
  expect(won(state)).toBe(true);
  const d = defeats(events);
  expect(d.length).toBe(1);
  expect(d.every((e) => e.caged === true)).toBe(true);
  expect(cageCheck(game)).toEqual([]);
}

describe("promise 1: nothing is killed; a thing leaves a fight only through a shut door", () => {
  it("promise 1: a moth frightened 4 past its nerve stays on the board until the end of the turn, and the won fight's every defeat is a cage", () => promise1(fixture));

  it("break: a thing at zero removed as killed, caught by promise 1", () => {
    const { atZero: _z, ...killing } = cage;
    expect(() => promise1(withCage(killing as Mechanic))).toThrow();
  });
});

// ---- promise 2 -----------------------------------------------------------------------------------------------------

/** Five cards played from a hand of five; the screen has no energy; a Loud 2 card moves every loose thing 2 and a thing in the cage 2. */
function promise2(game: Game): void {
  let s = fightOf("eyes_alone", ["surprise", "surprise", "put_up_bars", "duck", "hello"], { game });
  expect(read(s, game).enc.piles.hand).toHaveLength(5);
  for (let i = 0; i < 5; i++) {
    const plays = legalActions(game, s).filter((l) => l.action.t === "play");
    expect(plays.length).toBeGreaterThan(0);
    s = act(s, plays[0]!.key, game).state;
  }
  expect(read(s, game).enc.piles.hand).toHaveLength(0);
  const view = observe(game, s).screen as { readonly unused?: readonly string[] };
  expect(view.unused).toContain("energy");

  const set = edit(fightOf("mixed", ["found_you", ...DUCKS], { game }), (es, c) => {
    toHand(es, deckOf(fightOf("mixed", ["found_you", ...DUCKS], { game }), "found_you")[0]!);
    putIn(es, c, es.enc.enemies[2]!.uid);
  }, game);
  const [eyes, guard, moth] = [thingAt(set, 0, game), thingAt(set, 1, game), thingAt(set, 2, game)];
  const after = play(set, inHand(set, "found_you", game)[0]!, eyes, game).state;
  // Its 6 (no turn before this one) and its Loud 2 on its target; its Loud 2 on the loose guard and on the moth in the cage, as panic.
  expect([moved(set, after, eyes, game), moved(set, after, guard, game), moved(set, after, moth, game)]).toEqual([8, 2, 2]);
  expect(cageIn(after, game).panic[String(moth)]).toBe(2);
}

describe("promise 2: there is no energy; a card's price is its Loud number on everything not shut in", () => {
  it("promise 2: five cards played from a hand of five; no energy on the screen; a Loud 2 card moves every loose thing 2 and a thing in the cage 2", () => promise2(fixture));
});

// ---- promise 9 -----------------------------------------------------------------------------------------------------

/** A spy risk module: at each turn's end, after the cage's, what stands in the cage and who hesitates without a prize. */
function spyOn(seen: { inCage: number; unprized: number }[]): Mechanic {
  return {
    ...stubDare,
    hooks: {
      turnEnd: (es) => {
        const c = es.enc.mech![CAGE] as unknown as CageState;
        seen.push({ inCage: c.inCage.length, unprized: es.enc.enemies.filter((e) => e.intent?.hesitate === true && !c.prized.includes(e.uid)).length });
      },
    },
  };
}

/** Over the walks, no enemy phase begins with a thing in the cage, and nothing hesitates but a thing holding a prize. */
function promise9Walks(game: Game): number {
  const seen: { inCage: number; unprized: number }[] = [];
  const spied = withRisk(spyOn(seen), game);
  walk(spied, (s, ends, r) => act(s, ends[Math.floor(r() * ends.length)]!, spied).state);
  for (const x of seen) expect(x).toEqual({ inCage: 0, unprized: 0 });
  return seen.length;
}

/** A Prize Nobody Asked For, played in a deck that holds one, is not there for the rest of the fight. */
function promise9Prize(game: Game): void {
  const deck: Entry[] = ["prize", "duck", "duck", "duck", "put_up_bars", "put_up_bars"];
  let s = edit(fightOf("moths", deck, { game }), (es) => swapIn(es, deckOf(fightOf("moths", deck, { game }), "prize")[0]!), game);
  const prize = inHand(s, "prize", game)[0]!;
  s = play(s, prize, thingAt(s, 0, game), game).state;
  expect(read(s, game).enc.piles.exhausted).toContain(prize);
  for (let turn = 0; turn < 4 && s.screen.screen === "encounter"; turn++) {
    s = endTurn(s, "press", game).state;
    if (s.screen.screen !== "encounter") break;
    expect(inHand(s, "prize", game)).toEqual([]);
  }
}

/** The Counting Man holding a prize on turn 2: he counts the move he lost, so at turn 3 his count is 2, not 1. */
function promise9Count(game: Game): number {
  const deck: Entry[] = ["prize", "duck", "duck", "duck", "duck", "duck"];
  let s = fightOf("counting", deck, { game });
  const boss = thingAt(s, 0, game);
  s = endTurn(s, "press", game).state;
  expect(stacksOn(s, boss, COUNTED, game)).toBe(1);
  s = edit(s, (es) => swapIn(es, deckOf(s, "prize")[0]!), game);
  s = play(s, inHand(s, "prize", game)[0]!, boss, game).state;
  expect(read(s, game).enc.enemies[0]!.intent?.hesitate).toBe(true);
  const { state, events } = endTurn(s, "press", game);
  // He lost his move: nothing hit.
  expect(flat(events).filter((e) => e.e === "hit")).toEqual([]);
  return stacksOn(state, boss, COUNTED, game);
}

describe("promise 9: nothing is in the cage during the things' turn; only a prize takes a move", () => {
  it("promise 9: over the probe's walks, no enemy phase begins with a thing in the cage, and nothing hesitates but a thing holding a prize", () => {
    expect(promise9Walks(fixture)).toBeGreaterThan(20);
  });

  it("promise 9: A Prize Nobody Asked For is used up: in a deck that holds one, the second is not there", () => promise9Prize(fixture));

  it("promise 9: the Counting Man with a prize counts the move he loses: his count is 2 at the turn after, not 1", () => {
    expect(promise9Count(fixture)).toBe(2);
  });

  it("break: a thing in the cage that keeps its place and loses its move over the things' turn (v0.5's held door), caught by promise 9", () => {
    // The planted cage holds the door: a short cage keeps its things in, each hesitating.
    const held: Mechanic = {
      ...cage,
      hooks: {
        ...cage.hooks,
        turnEnd: (es, s, end) => {
          const c = cageOf(s);
          const port = cagePort(es, null);
          if (c.inCage.length > 0 && end.payload === "press" && c.bars < c.inCage.length * 99) {
            for (const uid of c.inCage) port.hesitate(uid);
            return;
          }
          cage.hooks.turnEnd!(es, s, end);
        },
      },
    };
    expect(() => promise9Walks(withCage(held))).toThrow();
  });

  it("break: a prize card that comes round again, caught by promise 9", () => {
    const kept = withContent((c) => {
      const def = c.cards[kindId("prize")]!;
      return { ...c, cards: { ...c.cards, [def.id]: { ...def, base: { ...(def as { base: object }).base, keywords: [] } } as never } };
    });
    expect(() => promise9Prize(kept)).toThrow();
  });

  it("break: a boss whose count waits while he holds a prize, caught by promise 9", () => {
    const waits: Mechanic = {
      ...cage,
      hooks: {
        ...cage.hooks,
        turnStart: (es, s) => {
          const prized = [...cageOf(s).prized];
          cage.hooks.turnStart!(es, s);
          for (const uid of prized) if (es.enc.enemies.some((e) => e.uid === uid)) changeStacks(es, { unit: "enemy", uid: uid as EnemyUid }, COUNTED, -1);
        },
      },
    };
    expect(promise9Count(withCage(waits))).toBe(1);
  });
});

// ---- promise 10 ----------------------------------------------------------------------------------------------------

/** A trophy's prize money as a fight is won, told beside the cells' own ("paid"): no part of what the end of the turn does. */
const paysMoney = (ev: string): boolean => (PLAIN as Readonly<Record<string, PlainUse>>)[ev.replace(/^plain:/, "")]?.money !== undefined && ev.startsWith("plain:");

/** The cage's events of a step before the things' turn, each with what it is about: what the end of the turn did. */
function turnEndEvents(events: readonly LogEntry[]): string[] {
  const out: string[] = [];
  const go = (xs: readonly LogEntry[]): boolean => {
    for (const x of xs) {
      if ("block" in x) {
        if ((x as EventBlock).block === "enemyTurn") return false;
        if (!go(x.children)) return false;
      } else if (x.e === "mech" && x.by === CAGE && x.ev !== "paid" && !paysMoney(x.ev)) out.push(`${x.ev}:${x.n}${x.about?.foe === undefined ? "" : `@${x.about.foe}`}`);
    }
    return true;
  };
  go(events);
  return out;
}

/**
 * Over the walks: at each end of the turn, for each payload the menu lists, the cage's events of `endTurnPlan` (who is
 * shut in, the health at the door, the burst) equal the events of the end of the turn that follows. Each payload's plan
 * is made and then played from the same state, so the module's turn end runs plan, play, plan, play. Returns the number
 * of ends compared.
 */
function promise10(game: Game): number {
  let compared = 0;
  walk(game, (s, ends, r) => {
    const results = ends.map((k) => {
      const plan = (endTurnPlan(game, s, k.slice("endTurn:".length))?.mech ?? []).filter((e) => e.by === CAGE).map((e) => `${e.ev}:${e.n}${e.about?.foe === undefined ? "" : `@${e.about.foe}`}`);
      const real = act(s, k, game);
      expect(plan).toEqual(turnEndEvents(real.events));
      compared++;
      return real.state;
    });
    return results[Math.floor(r() * results.length)]!;
  });
  return compared;
}

describe("promise 10: what the screen shows before the end of the turn is what the end of the turn does", () => {
  it("promise 10: over the probe's walks, each payload's plan names the same doors, cells, held price and bursts as the end of the turn", () => {
    expect(promise10(fixture)).toBeGreaterThan(30);
  });

  it("break: a plan before the end of the turn that leaves out a thing its door shuts in, caught by promise 10", () => {
    // The planted cage's end of the turn, on every other call (each plan's, which comes first), tells no door.
    let calls = 0;
    const planted: Mechanic = {
      ...cage,
      hooks: {
        ...cage.hooks,
        turnEnd: (es, s, end) => {
          calls++;
          const port = cagePort(es, null);
          const quiet = calls % 2 === 1 ? { ...port, emit: (ev: Parameters<typeof port.emit>[0], n: number, foe?: number) => (ev === "shut" ? undefined : port.emit(ev, n, foe)) } : port;
          endOfTurn(cageOf(s), quiet, end.payload === "hold" ? "hold" : "press", ruleCtx(es));
        },
      },
    };
    expect(() => promise10(withCage(planted))).toThrow();
  });
});

// ---- promise 11 ----------------------------------------------------------------------------------------------------

/** The last thing in the cage on short bars: the fight goes on. Held, or shut on bars that hold: won. */
function promise11(game: Game): void {
  const opening = (bars: number): GameState => edit(fightOf("moth", DUCKS, { game }), (es, c) => {
    putIn(es, c, es.enc.enemies[0]!.uid, 2);
    c.bars = bars;
  }, game);
  const burst = endTurn(opening(2), "press", game).state;
  expect(won(burst)).toBe(false);
  expect(read(burst, game).enc.enemies).toHaveLength(1);
  expect(cageIn(burst, game).inCage).toEqual([]);
  expect(won(endTurn(opening(2), "hold", game).state)).toBe(true);
  expect(won(endTurn(opening(10), "press", game).state)).toBe(true);
}

describe("promise 11: the fight is won only when the last thing is shut in", () => {
  it("promise 11: the last thing in a short cage bursts out and the fight goes on; held or shut, the fight is won", () => promise11(fixture));
});

// ---- promise 12 ----------------------------------------------------------------------------------------------------

const deckOfSize = (n: number): Entry[] => [...STARTER_DECK, ...Array.from({ length: n - STARTER_DECK.length }, (): Entry => "steel_bars")];

/** Decks of 10, 17 and 24 draw five a turn. */
function promise12Draw(game: Game): void {
  for (const n of [10, 17, 24]) {
    const s = fightOf("eyes_alone", deckOfSize(n), { game });
    expect([n, read(s, game).enc.piles.hand.length]).toEqual([n, 5]);
    const next = endTurn(s, "press", game).state;
    expect([n, read(next, game).enc.piles.hand.length]).toEqual([n, 5]);
  }
}

/** Give It Away played, with nothing given away: it draws two and asks for one to put back (Read Me the Rules' face until 2026-12-22). */
function giveNone(s: GameState, uid: CardUid, game: Game): GameState {
  const asked = play(s, uid, null, game).state;
  // With no other card in his hand it asks nothing.
  return legalActions(game, asked).some((l) => l.key === "doneChoosing") ? act(asked, "doneChoosing", game).state : asked;
}

/** Give It Away from a hand of five: six cards seen, one put back, which is the first card of the next hand. */
function promise12Rules(game: Game): void {
  const deck: Entry[] = ["give_away", "take_cover", "take_cover", "take_cover", "take_cover", "steel_bars", "steel_bars", "steel_bars", "steel_bars"];
  let s = edit(fightOf("eyes_alone", deck, { game }), (es) => swapIn(es, deckOf(fightOf("eyes_alone", deck, { game }), "give_away")[0]!), game);
  expect(read(s, game).enc.piles.hand).toHaveLength(5);
  s = giveNone(s, inHand(s, "give_away", game)[0]!, game);
  const seen = read(s, game).enc.piles.hand.map((h) => h.uid);
  expect(seen).toHaveLength(6);
  const back = seen[0]!;
  s = act(s, `chooseCard:${back}`, game).state;
  expect(read(s, game).enc.piles.hand).toHaveLength(5);
  expect(legalActions(game, s).filter((l) => l.action.t === "play")).toHaveLength(5);
  const next = endTurn(s, "press", game).state;
  expect(read(next, game).enc.piles.hand[0]!.uid).toBe(back);
}

/** Three Give It Away played with the draw pile run out: no card played this turn comes back into the hand. */
function promise12Once(game: Game): void {
  let s = fightOf("eyes_alone", ["give_away", "give_away", "give_away", "take_cover", "take_cover"], { game });
  expect(read(s, game).enc.piles.unseen).toHaveLength(0);
  const played: CardUid[] = [];
  for (let i = 0; i < 3; i++) {
    const uid = inHand(s, "give_away", game).find((u) => !played.includes(u))!;
    played.push(uid);
    s = giveNone(s, uid, game);
    // The card put back waits for the next hand (cage.put-back), so a Take Cover goes back and every Give It Away
    // is played this turn.
    const reads = inHand(s, "give_away", game);
    const choose = legalActions(game, s).filter((l) => l.action.t === "chooseCard" && !reads.includes(l.action.card));
    if (choose.length > 0) s = act(s, choose[choose.length - 1]!.key, game).state;
    const hand = read(s, game).enc.piles.hand.map((h) => h.uid);
    expect(hand.filter((u) => played.includes(u))).toEqual([]);
  }
}

describe("promise 12: he draws five a turn; a plain draw of two puts a card back; no card is played twice in a turn", () => {
  it("promise 12: decks of 10, 17 and 24 draw five, at the first turn and the next", () => promise12Draw(fixture));

  it("promise 12: Give It Away from a hand of five: six cards seen, one put back and the first card of the next hand, five left to play", () => promise12Rules(fixture));

  it("promise 12: three Give It Away played with the draw pile run out: the shuffle holds none of them", () => promise12Once(fixture));

  it("break: a hand of half the deck, caught by promise 12", () => {
    const half: Mechanic = {
      ...cage,
      draw: (es, _s, chassis) => {
        const p = es.enc.piles;
        return Math.max(chassis, Math.ceil((p.unseen.length + p.discard.length + p.window.length + p.hand.length) / 2));
      },
    };
    expect(() => promise12Draw(withCage(half))).toThrow();
  });

  it("break: Give It Away that puts no card back, caught by promise 12", () => {
    const keeps = withContent((c) => {
      const def = c.cards[kindId("give_away")]! as { base: { effect: readonly { op: string }[] }; upgraded: { effect: readonly { op: string }[] } };
      const drop = (f: { effect: readonly { op: string }[] }) => ({ ...f, effect: f.effect.filter((o) => o.op !== "topdeck") });
      return { ...c, cards: { ...c.cards, [kindId("give_away")]: { ...def, base: drop(def.base), upgraded: drop(def.upgraded) } as never } };
    });
    expect(() => promise12Rules(keeps)).toThrow();
  });
});

// ---- promise 13 ----------------------------------------------------------------------------------------------------

describe("promise 13: the first hand of a fight holds a quiet Block card when the deck has one", () => {
  it("promise 13: twenty shuffles of the starter: every first hand holds Duck, and the draw pile's cards are the same cards", () => {
    for (let seed = 1; seed <= 20; seed++) {
      const s = fightOf("eyes", STARTER_DECK, { seed });
      expect([seed, handKinds(s).includes("duck")]).toEqual([seed, true]);
      const p = read(s).enc.piles;
      const all = [...p.hand.map((h) => h.uid), ...p.unseen, ...p.discard].sort((x, y) => x - y);
      expect(all).toEqual(Object.keys(s.run.deck).map(Number).sort((x, y) => x - y));
    }
  });

  // Round 1's regression, kept (found by the pack unit's soak, t2 on dev seed 2: "events do not add up"): an opening
  // that swapped the hand's last card with a quiet Block card below it left that card deep in the draw pile where the
  // shuffle's event said it was next. The opening moves the Block card up instead.
  it("the opening keeps the shuffle's order below the first hand: the draw pile is the shuffle's event's order less the hand", () => {
    let opened = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const log = createLog(true);
      const s = fightOf("eyes", STARTER_DECK, { seed, log });
      const order = flat(log.take()).find((e): e is Extract<GameEvent, { e: "shuffled" }> => e.e === "shuffled")!.order;
      const hand = read(s).enc.piles.hand.map((h) => h.uid);
      if (!order.slice(0, hand.length).every((u) => hand.includes(u))) opened++;
      expect(read(s).enc.piles.unseen).toEqual(order.filter((u) => !hand.includes(u)));
    }
    expect(opened).toBeGreaterThan(0);
  });

  it("without the rule some first hand of the twenty holds no quiet Block card, so the example is not empty", () => {
    const off = withTuning({ firstHandBlock: false });
    const bare = Array.from({ length: 20 }, (_, i) => handKinds(fightOf("eyes", STARTER_DECK, { seed: i + 1, game: off }), off)).filter((h) => !h.includes("duck"));
    expect(bare.length).toBeGreaterThan(0);
  });
});

// ---- promise 15 ----------------------------------------------------------------------------------------------------

describe("promise 15: a hider's intent shows from the moment a card is aimed at it", () => {
  it("promise 15: Lights Out leaves the coat rack hidden; Selfie on it shows its intent, and it stays shown", () => {
    const deck: Entry[] = ["lights_out", "selfie", "duck", "duck", "duck", "duck"];
    const s0 = fightOf("rack", deck);
    let s = edit(s0, (es) => {
      swapIn(es, deckOf(s0, "lights_out")[0]!);
      swapIn(es, deckOf(s0, "selfie")[0]!);
    });
    const [rack, moth] = [thingAt(s, 0), thingAt(s, 1)];
    expect([intentHidden(read(s), rack), intentHidden(read(s), moth)]).toEqual([true, false]);
    s = play(s, inHand(s, "lights_out")[0]!).state;
    expect(intentHidden(read(s), rack)).toBe(true);
    s = play(s, inHand(s, "selfie")[0]!, rack).state;
    expect(intentHidden(read(s), rack)).toBe(false);
    s = endTurn(s, "press").state;
    expect(read(s).enc.enemies.some((e) => e.uid === rack)).toBe(true);
    expect(intentHidden(read(s), rack)).toBe(false);
  });
});

// ---- promise 16 ----------------------------------------------------------------------------------------------------

/**
 * Megaphone at Hype 5: this turn Surprise! frightens its target 5 more and Put Up Bars frightens nothing; next turn
 * Surprise! frightens its own 5, and Megaphone was never used up. Ten turns with no Hype card leave Hype as it was.
 */
function promise16(game: Game): void {
  const deck: Entry[] = ["megaphone", "surprise", "surprise", "put_up_bars", "duck", "duck", "duck"];
  const s0 = fightOf("eyes", deck, { game });
  const mega = deckOf(s0, "megaphone")[0]!;
  const [first, second] = deckOf(s0, "surprise");
  const bars = deckOf(s0, "put_up_bars")[0]!;
  let s = edit(s0, (es, c) => {
    for (const u of [mega, first!, bars]) toHand(es, u);
    c.hype = 5;
  }, game);
  const [eyes, moth] = [thingAt(s, 0, game), thingAt(s, 1, game)];
  s = play(s, mega, null, game).state;
  let before = s;
  s = play(s, first!, eyes, game).state;
  expect([moved(before, s, eyes, game), moved(before, s, moth, game)]).toEqual([5 + 5 + 1, 1]);
  before = s;
  s = play(s, bars, null, game).state;
  expect([moved(before, s, eyes, game), moved(before, s, moth, game)]).toEqual([0, 0]);
  s = endTurn(s, "press", game).state;
  s = edit(s, (es) => toHand(es, second!), game);
  before = s;
  s = play(s, second!, eyes, game).state;
  expect(moved(before, s, eyes, game)).toBe(5 + 1);
  const p = read(s, game).enc.piles;
  expect(p.exhausted).not.toContain(mega);
  expect([...p.discard, ...p.unseen, ...p.hand.map((h) => h.uid)]).toContain(mega);

  let quiet = edit(fightOf("moth", DUCKS, { game }), (_es, c) => void (c.hype = 5), game);
  for (let i = 0; i < 10 && quiet.screen.screen === "encounter"; i++) quiet = endTurn(quiet, "press", game).state;
  expect(cageIn(quiet, game).hype).toBe(5);
}

describe("promise 16: Megaphone lasts its turn, works only through an aimed card, and is not used up; Hype never falls by itself", () => {
  it("promise 16: Megaphone at Hype 5 lifts Surprise! by 5 this turn and Put Up Bars not at all; next turn Surprise! is 5; Hype holds over ten turns", () => promise16(fixture));

  it("break: Megaphone firing on a card with no target, caught by promise 16", () => {
    const anyCard: Mechanic = {
      ...cage,
      cardOp: {
        ...cage.cardOp!,
        apply: (es, s, ev, n, at) => {
          const c = cageOf(s);
          if (ev === "loud" && at.target === null && c.megaphone) {
            const first = es.enc.enemies.find((e) => !c.inCage.includes(e.uid));
            if (first !== undefined) applyCardEv(c, cagePort(es, at.card), "scare", c.hype, first.uid, ruleCtx(es));
          }
          cage.cardOp!.apply(es, s, ev, n, at);
        },
      },
    };
    expect(() => promise16(withCage(anyCard))).toThrow();
  });

  it("break: Megaphone lasting past its turn, caught by promise 16", () => {
    const lasts: Mechanic = {
      ...cage,
      hooks: {
        ...cage.hooks,
        turnStart: (es, s) => {
          const on = cageOf(s).megaphone;
          cage.hooks.turnStart!(es, s);
          cageOf(s).megaphone = on;
        },
      },
    };
    expect(() => promise16(withCage(lasts))).toThrow();
  });
});

// ---- promise 18 ----------------------------------------------------------------------------------------------------

/**
 * A Hundred Days with the eyes and a moth in the cage on 3 bars: the eyes are shut in a cell of their own with a hundred
 * days on its door, the moth is still in the cage and the bars stand; with the cage empty it cannot be played. Last One
 * In with a moth at half its nerve and the Counting Man under half: the moth runs in, and the card names no thing.
 */
function promise18(game: Game): void {
  const deck: Entry[] = ["hundred_days", "last_one", ...DUCKS];
  const s0 = fightOf("eyes", deck, { game });
  const hundred = deckOf(s0, "hundred_days")[0]!;
  const empty = edit(s0, (es) => toHand(es, hundred), game);
  expect(cannotPlay(read(empty, game), hundred)).toBe(REFUSED.lockEmpty());
  expect(legalActions(game, empty).some((l) => l.key.startsWith(`play:${hundred}`))).toBe(false);
  const both = edit(empty, (es, c) => {
    for (const e of es.enc.enemies) putIn(es, c, e.uid);
    c.bars = 3;
  }, game);
  const [eyes, moth] = [thingAt(both, 0, game), thingAt(both, 1, game)];
  const locked = play(both, hundred, null, game).state;
  expect(read(locked, game).enc.enemies.map((e) => e.uid)).toEqual([moth]);
  expect(cageIn(locked, game).cells).toEqual([{ heads: 1, kinds: ["fx_eyes"], classes: ["keter"], row: 0, hundred: true } satisfies Cell]);
  expect(cageTuning(game).hundred).toBe(100);
  expect(cageIn(locked, game).inCage).toEqual([moth]);
  expect(cageIn(locked, game).bars).toBe(3);
  expect(read(locked, game).enc.defeated.map((d) => d.caged)).toEqual([eyes]);

  const b0 = fightOf("boss", deck, { game });
  const last = deckOf(b0, "last_one")[0]!;
  const none = edit(b0, (es) => toHand(es, last), game);
  expect(cannotPlay(read(none, game), last)).toBe(REFUSED.runNone());
  const half = edit(none, (es) => {
    frighten(es, es.enc.enemies[0]!.uid, 10);
    frighten(es, es.enc.enemies[1]!.uid, 4);
  }, game);
  const [boss, first, second] = [thingAt(half, 0, game), thingAt(half, 1, game), thingAt(half, 2, game)];
  const keys = legalActions(game, half).map((l) => l.key).filter((k) => k.startsWith(`play:${last}`));
  expect(keys).toEqual([`play:${last}`]);
  const ran = play(half, last, null, game).state;
  expect(cageIn(ran, game).inCage).toEqual([first]);
  expect(read(ran, game).enc.enemies.map((e) => e.uid)).toEqual([boss, first, second]);
}

describe("promise 18: A Hundred Days and Last One In pick their own thing, and are refused by the room alone", () => {
  it("promise 18: A Hundred Days shuts the eyes in a cell of a hundred days and leaves the moth and the bars; refused on an empty cage; Last One In picks the moth at half its nerve", () => promise18(fixture));

  it("break: a card that may be played on one loose thing and not on another (Last One In aimed), caught by promise 18 and cage.check", () => {
    const aimedLast = withContent((c) => {
      const def = c.cards[kindId("last_one")]! as { base: { effect: readonly Json[] }; upgraded: { effect: readonly Json[] } };
      const aim = (f: { effect: readonly Json[] }) => ({ ...f, effect: [{ op: "mech", id: CAGE, ev: "aimed", n: 0, target: { sel: "chosen" } }, ...f.effect] });
      return { ...c, cards: { ...c.cards, [kindId("last_one")]: { ...def, type: "attack", base: aim(def.base), upgraded: aim(def.upgraded) } as never } };
    });
    expect(() => promise18(aimedLast)).toThrow();
    expect(cageCheck(aimedLast).some((f) => f.message.includes("may be played on one loose thing and not on another"))).toBe(true);
  });
});

// ---- promise 22 ----------------------------------------------------------------------------------------------------

const cell = (heads: number, classes: readonly ThingClass[] = Array.from({ length: heads }, () => "safe")): Cell => ({ heads, kinds: classes.map(() => "fx_moth"), classes, row: 0, hundred: false });

/** Cells of 3 and 1 shut earlier, and the moth's door of 1 that wins on turn `turn`: the prize money the fight paid. */
function payOn(game: Game, turn: number, cells: readonly Cell[] = [cell(3), cell(1)], trophies: readonly string[] = []): { readonly paid: number; readonly screen: string } {
  const s = edit(fightOf("moth", DUCKS, { game, trophies: trophies as never }), (es, c) => {
    c.cells = [...cells];
    putIn(es, c, es.enc.enemies[0]!.uid);
    c.bars = 20;
    es.enc.turn = turn;
  }, game);
  const after = endTurn(s, "press", game).state;
  expect(won(after)).toBe(true);
  return { paid: after.run.gold - s.run.gold, screen: JSON.stringify(after.screen) };
}

function promise22(game: Game): void {
  const early = payOn(game, 3);
  const late = payOn(game, 30);
  expect([early.paid, late.paid]).toEqual([11, 11]);
  expect(late.screen).toBe(early.screen);
}

describe("promise 22: a cell pays prize money by the square of its head count, and nothing else", () => {
  it("promise 22: cells of 3, 1 and 1 pay 11, on turn 3 and on turn 30, and the fight's reward is the same", () => promise22(fixture));

  it("Mixed Bag pays a cell of two classes or more twice, and a cell of one class once", () => {
    const mixed = [cell(2, ["keter", "safe"])];
    expect(payOn(fixture, 3, mixed).paid).toBe(4 + 1);
    expect(payOn(fixture, 3, mixed, ["mixed_bag"]).paid).toBe(8 + 1);
  });

  it("break: a pay that grows with the turns a fight took, caught by promise 22", () => {
    const slow: Mechanic = {
      ...cage,
      run: {
        ...cage.run!,
        close: (es, s, r) => {
          const out = cage.run!.close(es, s, r);
          if (es.enc.outcome === "victory") es.state.run.gold += es.enc.turn;
          return out;
        },
      },
    };
    expect(() => promise22(withCage(slow))).toThrow();
  });
});

// ---- promise 23 ----------------------------------------------------------------------------------------------------

/** Progress at each state of a fight with a door, a burst after it, and a boss's call: never lower than the last. */
function promise23(game: Game): void {
  const steps: number[] = [];
  let s = edit(fightOf("moths", DUCKS, { game }), (es, c) => {
    putIn(es, c, es.enc.enemies[0]!.uid);
    c.bars = 10;
  }, game);
  steps.push(progressOf(s, game));
  s = endTurn(s, "press", game).state;
  steps.push(progressOf(s, game));
  s = edit(s, (es, c) => {
    putIn(es, c, es.enc.enemies[0]!.uid, 3);
    c.bars = 0;
  }, game);
  steps.push(progressOf(s, game));
  s = endTurn(s, "press", game).state;
  expect(cageIn(s, game).cornered).not.toEqual({});
  steps.push(progressOf(s, game));
  expect(steps).toEqual([0, 0.5, 0.5, 0.5]);

  // The caller's second move calls a moth in; the moth of the room was caged on the first turn.
  const calls: number[] = [];
  let t = edit(fightOf("caller", DUCKS, { game }), (es, c) => {
    putIn(es, c, es.enc.enemies[1]!.uid);
    c.bars = 10;
  }, game);
  for (let turn = 0; turn < 2; turn++) {
    calls.push(progressOf(t, game));
    t = endTurn(t, "press", game).state;
  }
  calls.push(progressOf(t, game));
  expect(Object.keys(cageIn(t, game).arrived)).toHaveLength(1);
  expect(read(t, game).enc.enemies).toHaveLength(2);
  for (let i = 1; i < calls.length; i++) expect(calls[i]).toBeGreaterThanOrEqual(calls[i - 1]!);
  expect(calls.at(-1)).toBeCloseTo(1 / 3);
}

describe("promise 23: progress never falls", () => {
  it("promise 23: a burst after a cage, and a boss's call, each leave progress where it was", () => promise23(fixture));

  it("break: progress that counts the things in the cage, and falls at a burst, caught by promise 23", () => {
    const counting: Mechanic = { ...cage, progress: (_es, s) => { const c = cageOf(s); return Math.min(1, (c.cells.reduce((n, x) => n + x.heads, 0) + c.inCage.length) / c.written); } };
    expect(() => promise23(withCage(counting))).toThrow();
  });

  it("break: progress whose count of things grows at an arrival, and falls at a call, caught by promise 23", () => {
    const growing: Mechanic = { ...cage, progress: (es, s) => { const c = cageOf(s); return c.cells.reduce((n, x) => n + x.heads, 0) / (es.enc.enemies.length + es.enc.defeated.length); } };
    expect(() => promise23(withCage(growing))).toThrow();
  });
});

// ---- the module's other members ------------------------------------------------------------------------------------

describe("the cage over the engine: the end-turn control, the opening state, the run and a guard's cut", () => {
  it("the control lists the press alone with nothing short, and the held door beside it while the cage is short and the price leaves him alive", () => {
    const s = edit(fightOf("moth", DUCKS), (es, c) => {
      putIn(es, c, es.enc.enemies[0]!.uid);
      c.bars = 1;
    });
    const ends = (x: GameState, game: Game = fixture) => legalActions(game, x).filter((l) => l.action.t === "endTurn").map((l) => l.key);
    expect(ends(s)).toEqual(["endTurn:press", "endTurn:hold"]);
    expect(ends(edit(s, (_es, c) => void (c.bars = 4)))).toEqual(["endTurn:press"]);
    // 3 short at 2 a bar is 6: at 6 health it would end the run.
    const low = edit(s, (es) => void (es.run.hp = 6));
    expect(ends(low)).toEqual(["endTurn:press"]);
    expect(cage.endTurn!.problem(read(low), "hold")).toBe(REFUSED.hold("would-end-run"));
    expect(cage.endTurn!.problem(read(edit(s, (_es, c) => void (c.bars = 4))), "hold")).toBe(REFUSED.hold("not-short"));
    const none = withTuning({ door: "none" });
    expect(ends(s, none)).toEqual(["endTurn:press"]);
    expect(cage.endTurn!.problem(read(s, none), "hold")).toBe(REFUSED.hold("no-held-door"));
    // A press typed as what it does is taken only where press does it (T5 r5 triage F1): the cage is short, so it bursts.
    expect(cage.endTurn!.problem(read(s), "shut")).toBe(REFUSED.press("shut", "burst"));
    expect(cage.endTurn!.problem(read(s), "burst")).toBeNull();
    expect(cage.endTurn!.problem(read(s), "dance")).toBe(REFUSED.unknown("dance"));
    expect(cage.endTurn!.none(read(s))).toBe("press");
  });

  it("a held door costs the price past Block, and keeps the Block for the hit", () => {
    const s = edit(fightOf("moth", DUCKS), (es, c) => {
      putIn(es, c, es.enc.enemies[0]!.uid);
      c.bars = 1;
      es.enc.player.block = 10;
    });
    const { state, events } = endTurn(s, "hold");
    expect(won(state)).toBe(true);
    expect(state.run.hp).toBe(s.run.hp - 6);
    expect(cageEvents(events)).toContain("held:6");
  });

  // T5 r5 triage F1: a typed shut and a typed burst are their own payloads, which `problem` takes only where press does
  // that (probes-r5.test.ts holds the refusal). T5 r7: a bare "End turn" is its own too, refused where the control offers
  // two ends (probes-r7.test.ts holds it).
  it("a typed end of the turn is read in the control's words", () => {
    const r = cage.endTurn!.read!;
    const none = () => null;
    expect([r("End turn: hold the door (take 4)", none), r("hold", none), r("End turn", none), r("End turn: press", none), r("End turn: shut the door on two", none), r("End turn: the cage bursts (2 get out)", none), r("dance", none)]).toEqual(["hold", "hold", "end", "press", "shut", "burst", null]);
  });

  it("a fight starts with an empty cage, every thing it writes counted, and The Biscuit Tin's Hype", () => {
    expect(cageIn(fightOf("wave")).written).toBe(3);
    expect(cageIn(fightOf("caller")).written).toBe(3);
    expect(cageIn(fightOf("moths")).hype).toBe(0);
    expect(cageIn(fightOf("moths", STARTER_DECK, { trophies: ["biscuit"] })).hype).toBe(cageTuning(fixture).tin);
  });

  it("a guard's Cut the Bars takes 2 bars down on its second move, and says so", () => {
    let s = edit(fightOf("guard", DUCKS), (_es, c) => void (c.bars = 10));
    s = endTurn(s, "press").state;
    expect(cageIn(s).bars).toBe(10);
    const { state, events } = endTurn(s, "press");
    expect(cageIn(state).bars).toBe(8);
    expect(cageEvents(events)).toContain("cut:2");
  });

  it("a lost fight's cells go to the block and pay nothing (LN229)", () => {
    const s = edit(fightOf("moths", DUCKS, { hp: 1 }), (es, c) => {
      c.cells = [cell(1)];
      es.enc.player.block = 0;
    });
    const lost = endTurn(s, "press").state;
    expect(lost.screen.screen).toBe("over");
    expect(lost.run.gold).toBe(s.run.gold);
    expect((lost.run.mech![CAGE] as unknown as { cells: readonly Cell[] }).cells).toEqual([cell(1)]);
  });

  it("a won fight's cells join the block after the run's earlier cells", () => {
    const first = endTurn(edit(fightOf("moth", DUCKS), (es, c) => { putIn(es, c, es.enc.enemies[0]!.uid); c.bars = 10; }), "press").state;
    expect((first.run.mech![CAGE] as unknown as { cells: readonly Cell[] }).cells).toEqual([cell(1)]);
  });

  it("A Hundred Days and Last One In are refused by the room before any target: canPlay reads the cage alone", () => {
    const s = fightOf("moths", ["hundred_days", "last_one", ...DUCKS]);
    const es = read(s);
    const face = (k: KindKey) => (fixture.content.cards[kindId(k)] as { base: Parameters<NonNullable<typeof cage.canPlay>>[3] }).base;
    expect(cage.canPlay!(es, mechState(es, cage), deckOf(s, "hundred_days")[0]!, face("hundred_days"))).toBe(REFUSED.lockEmpty());
    expect(cage.canPlay!(es, mechState(es, cage), deckOf(s, "last_one")[0]!, face("last_one"))).toBe(REFUSED.runNone());
    expect(cage.canPlay!(es, mechState(es, cage), deckOf(s, "duck")[0]!, face("duck"))).toBeNull();
  });
});

// Regressions (T4 r2 verifier, findings 2 to 5, 7 and 12): what the rules prove on the fake room, read again through the
// real port and the engine, where a break of the port or the module passed every earlier test.
describe("the cage through the engine's own port", () => {
  /** The cells the run's block holds. */
  const block = (s: GameState): readonly Cell[] => (s.run.mech![CAGE] as unknown as { cells: readonly Cell[] }).cells;
  /** Presses `n` turns, the hand played as nothing. */
  const press = (s: GameState, n: number): GameState => Array.from({ length: n }).reduce<GameState>((x) => endTurn(x, "press").state, s);
  /** The things on the board of an enemy kind. */
  const ofKind = (s: GameState, k: Parameters<typeof thingIdOf>[0]) => read(s).enc.enemies.filter((e) => e.enemy === thingIdOf(k));

  it("promise 7: a burst lets a moth out at half its nerve through core's heal, so a quiet Put Up Bars does not send it back in (LN152)", () => {
    const s = edit(fightOf("moth", ["put_up_bars", ...DUCKS]), (es, c) => {
      putIn(es, c, es.enc.enemies[0]!.uid, 2);
      c.bars = 0;
    });
    const moth = thingAt(s, 0);
    const out = endTurn(s, "press").state;
    const half = THING.moth.nerve - Math.floor((THING.moth.nerve * cageTuning(fixture).burstBps) / 10000);
    expect(read(out).enc.enemies[0]!.hp).toBe(half);
    expect(frightOf(out, moth)).toBe(THING.moth.nerve - half);
    const bars = play(edit(out, (es) => toHand(es, deckOf(out, "put_up_bars")[0]!)), deckOf(out, "put_up_bars")[0]!).state;
    expect(cageIn(bars).inCage).toEqual([]);
  });

  it("Fright lowers a thing's nerve through core's loseHp with its card as the source (LN36, LN115)", () => {
    const s = edit(fightOf("moth", ["surprise", ...DUCKS]), (es) => toHand(es, deckOf(fightOf("moth", ["surprise", ...DUCKS]), "surprise")[0]!));
    const card = inHand(s, "surprise")[0]!;
    const moth = thingAt(s, 0);
    const lost = flat(play(s, card, moth).events).filter((e) => e.e === "hp" && e.unit.unit === "enemy" && e.unit.uid === moth);
    expect(lost.map((e) => (e.e === "hp" ? [e.delta, e.by] : null))).toEqual([[-5, { src: "card", card, attack: false }], [-1, { src: "card", card, attack: false }]]);
  });

  it("Previously On through the engine frightens more for each card a card has drawn this turn (L26)", () => {
    const deck: readonly Entry[] = ["encore", "previously_on", ...DUCKS, ...DUCKS];
    const s = edit(fightOf("eyes_alone", deck), (es) => {
      for (const k of ["encore", "previously_on"] as const) toHand(es, deckOf(fightOf("eyes_alone", deck), k)[0]!);
    });
    const hand = (x: GameState): number => read(x).enc.piles.hand.length;
    const encored = play(s, inHand(s, "encore")[0]!).state;
    expect([hand(encored) - hand(s), cageIn(encored).drawn]).toEqual([0, 1]);
    const eyes = thingAt(encored, 0);
    const after = play(encored, inHand(encored, "previously_on")[0]!, eyes).state;
    expect(frightOf(after, eyes) - frightOf(encored, eyes)).toBe(4 + 3);
  });

  it("13.1: a boss's call brings each place on its list at most once: the moth he calls on his second and fourth moves comes once", () => {
    const s = press(fightOf("callers", [...DUCKS, ...DUCKS]), 4);
    expect(s.screen.screen).toBe("encounter");
    expect([ofKind(s, "moth").length, ofKind(s, "guard").length]).toEqual([1, 0]);
    expect(cageIn(s).called).toEqual([0]);
  });

  it("12.4: a thing a boss calls in counts from the turn after it came: the Counting Man called on turn 2 counts first at turn 4's start", () => {
    const counted = (x: GameState): number => stacksOn(x, ofKind(x, "counting")[0]!.uid, COUNTED);
    const in2 = press(fightOf("call_counting", [...DUCKS, ...DUCKS]), 2);
    expect(ofKind(in2, "counting")).toHaveLength(1);
    expect(counted(in2)).toBe(0);
    expect(counted(press(in2, 1))).toBe(1);
  });

  it("12.2: a won fight's cells join the block after the cells of the run's earlier fights", () => {
    const earlier: Cell = { heads: 2, kinds: ["fx_guard", "fx_guard"], classes: ["euclid", "euclid"], row: 1, hundred: false };
    const s = edit(fightOf("moth", DUCKS), (es, c) => {
      putIn(es, c, es.enc.enemies[0]!.uid);
      c.bars = 10;
      es.run.mech = { ...es.run.mech, [CAGE]: { cells: [earlier] } as unknown as Json };
    });
    expect(block(endTurn(s, "press").state)).toEqual([earlier, cell(1)]);
  });

  it("12.1: a guard's Cut the Bars takes the bars down to none and no lower, and says what it took", () => {
    const s = press(edit(fightOf("guard", DUCKS), (_es, c) => void (c.bars = 1)), 1);
    expect(cageIn(s).bars).toBe(1);
    const { state, events } = endTurn(s, "press");
    expect(cageIn(state).bars).toBe(0);
    expect(cageEvents(events)).toContain("cut:1");
  });

  it("a thing's shown hit is its move's largest and how many times it lands, and nothing for a thing holding a prize", () => {
    // The Counting Man's third move hits 4 twice.
    const third = press(fightOf("counting", [...DUCKS, ...DUCKS]), 2);
    const es = read(third);
    expect(shownHit(es, es.enc.enemies[0]!)).toEqual({ hit: 4, times: 2 });
    const prized = edit(fightOf("moth", ["prize", ...DUCKS]), (x) => toHand(x, deckOf(fightOf("moth", ["prize", ...DUCKS]), "prize")[0]!));
    const after = play(prized, inHand(prized, "prize")[0]!, thingAt(prized, 0)).state;
    const ex = read(after);
    expect(shownHit(ex, ex.enc.enemies[0]!)).toEqual({ hit: 0, times: 0 });
  });
});
