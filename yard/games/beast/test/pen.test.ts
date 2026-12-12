// The pen module over the fight (T4 unit pen; synthesis 11.1 and 19.2): the promises the engine proves through the
// module, each an example written as a function of the game it plays, so a deliberate break (19.3) runs the same
// example on a planted copy and fails. The promises of the press alone are proved on a fake room (press.test.ts).

import { describe, expect, it } from "vitest";
import type { EventBlock, Game, GameEvent, GameState, LogEntry, Mechanic } from "../../../packages/core/src/index.ts";
import { createLog, endTurnPlan, intentHidden, legalActions, observe } from "../../../packages/core/src/index.ts";
import { pen, pressRules } from "../mechanics/pen/index.ts";
import { penCheck } from "../mechanics/pen/data.ts";
import { penPort } from "../mechanics/pen/port.ts";
import { press as thePress } from "../mechanics/pen/press.ts";
import { penTuning } from "../mechanics/pen/tuning.ts";
import { renderObservation } from "../../../packages/protocol/src/index.ts";
import type { PenRun, PenState, TrophyKey } from "../mechanics/types.ts";
import { PEN } from "../mechanics/types.ts";
import type { Entry } from "./helpers/pen-fixture.ts";
import { STARTER_DECK, THING, act, deckOf, edit, fightOf, fixture, flat, frightOf, handKinds, holdIn, inHand, penEvents, penIn, play, press, read, thingAt, toHand, withPen, withTuning } from "./helpers/pen-fixture.ts";

const SURPRISES: readonly Entry[] = ["surprise", "surprise", "surprise", "surprise", "surprise", "surprise"];

/** The pen's events of a step before the things' turn: what the press did. */
function pressEvents(events: readonly LogEntry[]): string[] {
  const out: string[] = [];
  const walk = (xs: readonly LogEntry[]): boolean => {
    for (const x of xs) {
      if ("block" in x) {
        if ((x as EventBlock).block === "enemyTurn") return false;
        if (!walk(x.children)) return false;
      } else if (x.e === "mech" && x.by === PEN) out.push(`${x.ev}:${x.n}${x.about?.foe === undefined ? "" : `@${x.about.foe}`}`);
    }
    return true;
  };
  walk(events);
  return out;
}

const defeats = (events: readonly LogEntry[]): Extract<GameEvent, { e: "defeated" }>[] => flat(events).flatMap((e) => (e.e === "defeated" ? [e] : []));
const won = (s: GameState): boolean => s.screen.screen !== "encounter" || read(s).enc.outcome === "victory";

// ---- promise 1 -----------------------------------------------------------------------------------------------------

/** A moth frightened far past its nerve (three Hello, Everybody!: Loud 4 each) stays on the board until the press; the shut door cages it; the check is clean. */
function promise1(game: Game): void {
  const s0 = edit(fightOf("moth", ["hello", "hello", "hello", "hello", "hello", "hello"], { game }), (_es, p) => void (p.bars = 30), game);
  const moth = thingAt(s0, 0, game);
  const standing = (x: GameState): boolean => x.screen.screen === "encounter" && read(x, game).enc.enemies.some((e) => e.uid === moth);
  let s = s0;
  for (let i = 0; i < 3; i++) {
    s = play(s, inHand(s, "hello", game)[0]!, null, game).state;
    expect(standing(s)).toBe(true);
  }
  expect(frightOf(s, moth, game)).toBe(12);
  const { state, events } = press(s, "shut", game);
  expect(won(state)).toBe(true);
  const d = defeats(events);
  expect(d.length).toBe(1);
  expect(d.every((e) => e.caged === true)).toBe(true);
  expect(penCheck(game)).toEqual([]);
}

describe("promise 1: nothing is killed; a thing leaves a fight only through a shut door", () => {
  it("promise 1: a moth frightened past its nerve stays on the board until the press, and the won fight's every defeat is a cage", () => promise1(fixture));

  it("break: a thing at zero removed as killed, caught by promise 1", () => {
    const { atZero: _stays, ...killed } = pen;
    expect(() => promise1(withPen(killed as Mechanic))).toThrow();
  });
});

// ---- promise 2 -----------------------------------------------------------------------------------------------------

describe("promise 2: there is no energy; a card's price is its Loud number on every loose thing", () => {
  it("promise 2: five cards played from a hand of five; no energy on the screen; a Loud 2 card moves every loose thing 2 and no held thing", () => {
    let s = fightOf("three", ["put_up_bars", "put_up_bars", "put_up_bars", "put_up_bars", "put_up_bars", "lean", "lean", "lean", "lean", "lean"]);
    expect(read(s).enc.piles.hand.length).toBe(5);
    for (let i = 0; i < 5; i++) s = play(s, read(s).enc.piles.hand[0]!.uid).state;
    expect(read(s).enc.piles.hand.length).toBe(0);
    const obs = observe(fixture, s);
    expect(obs.screen.view === "encounter" ? obs.screen.unused : []).toContain("energy");

    const [a, b, c] = [0, 1, 2].map((i) => thingAt(s, i));
    const set = edit(fightOf("three", ["steel_bars", ...STARTER_DECK]), (es, p) => {
      holdIn(es, p, a!);
      p.bars = 50;
      toHand(es, deckOf(fightOf("three", ["steel_bars", ...STARTER_DECK]), "steel_bars")[0]!);
    });
    const before = [a!, b!, c!].map((u) => frightOf(set, u));
    const after = play(set, inHand(set, "steel_bars")[0]!).state;
    expect([a!, b!, c!].map((u) => frightOf(after, u) - before[[a, b, c].indexOf(u)]!)).toEqual([0, 2, 2]);
  });
});

// ---- promise 9's carry ---------------------------------------------------------------------------------------------

describe("promise 9: days last the fight", () => {
  it("promise 9: a shut door takes its days to the cell, and the next pen's door starts at the same tally", () => {
    const s = edit(fightOf("moths", ["duck", "duck", "duck", "duck", "duck"]), (es, p) => {
      holdIn(es, p, es.enc.enemies[0]!.uid);
      p.bars = 20;
      p.days = 7;
    });
    const { state } = press(s, "shut");
    const p = penIn(state);
    expect(p.cells).toEqual([{ heads: 1, kinds: [read(s).enc.enemies[0]!.enemy], days: 7 }]);
    expect(p.days).toBe(7);
    expect(p.inside).toEqual([]);
  });
});

/** A Week Goes By on an empty pen chalks nothing; played again with a moth behind the door it chalks 7. */
function promise9Cards(game: Game): void {
  const deck: readonly Entry[] = ["week", "week", "duck", "duck", "duck"];
  const weeks = deckOf(fightOf("moths", deck, { game }), "week");
  let s = edit(fightOf("moths", deck, { game }), (es) => {
    for (const u of weeks) toHand(es, u);
  }, game);
  s = play(s, weeks[0]!, null, game).state;
  expect(penIn(s, game).days).toBe(0);
  s = edit(s, (es, p) => holdIn(es, p, es.enc.enemies[0]!.uid), game);
  s = play(s, weeks[1]!, null, game).state;
  expect(penIn(s, game).days).toBe(7);
}

/**
 * Jump Cut, the day card that doubles: a moth shut in with 7 days on the door leaves the next pen empty at 7; Jump Cut
 * played on it doubles nothing, and played again with the other moth behind the door it makes 14 (4.1 names Jump Cut
 * among the day cards).
 */
function promise9Doubler(game: Game): void {
  const deck: readonly Entry[] = ["jump_cut", "jump_cut", "duck", "duck", "duck"];
  const cuts = deckOf(fightOf("moths", deck, { game }), "jump_cut");
  const shut = press(edit(fightOf("moths", deck, { game }), (es, p) => {
    holdIn(es, p, es.enc.enemies[0]!.uid);
    p.bars = 20;
    p.days = 7;
  }, game), "shut", game).state;
  expect([penIn(shut, game).days, penIn(shut, game).inside, penIn(shut, game).cells.length]).toEqual([7, [], 1]);
  let s = edit(shut, (es) => {
    for (const u of cuts) toHand(es, u);
  }, game);
  s = play(s, cuts[0]!, null, game).state;
  expect(penIn(s, game).days).toBe(7);
  s = edit(s, (es, p) => holdIn(es, p, es.enc.enemies[0]!.uid), game);
  s = play(s, cuts[1]!, null, game).state;
  expect(penIn(s, game).days).toBe(14);
}

describe("promise 9: a day card chalks only while someone is behind the door", () => {
  it("promise 9: A Week Goes By on an empty pen chalks nothing, and 7 with a moth behind the door", () => promise9Cards(fixture));

  it("promise 9: Jump Cut doubles nothing on an empty pen after a shut door, and doubles the days with a moth behind the door", () => promise9Doubler(fixture));

  it("break: a day chalked by a day card on an empty pen (round 1's rule), caught by promise 9", () => {
    expect(() => promise9Cards(withTuning({ days: "any-pen" }))).toThrow();
    expect(() => promise9Doubler(withTuning({ days: "any-pen" }))).toThrow();
  });
});

// ---- the press's promises through the engine's port ------------------------------------------------------------------

const DUCKS: readonly Entry[] = ["duck", "duck", "duck", "duck", "duck"];

/**
 * A moth 6 past its nerve of 8 (Fright 14) held behind 5 bars, against its push of 12: the pen bursts, and through the
 * real port it keeps its Fright and its panic, so the next press takes it straight back in with that push (T5 r1 closed
 * fork burst on "stays"; 19.3 had listed a burst that leaves things at their nerve as a break, under the arm it replaced).
 */
/**
 * Promise 4 as the pack plays it since T7 r4 (LN152 to LN156): a burst calms what it lets out to half its nerve, its
 * panic gone, so it does not run straight back in. Regression (the owner's soft lock, The Tenant, Hard seed 3919102971,
 * 2026-12-12): under "stays" the moth kept its Fright through the burst and burst the pen again at every press.
 */
function promise4Calms(game: Game): void {
  const s = edit(fightOf("moths", DUCKS, { game }), (es, p) => {
    const uid = es.enc.enemies[0]!.uid;
    holdIn(es, p, uid);
    p.past[String(uid)] = 6;
    p.bars = 5;
  }, game);
  const moth = thingAt(s, 0, game);
  expect(frightOf(s, moth, game)).toBe(14);
  const r = press(s, "hold", game);
  expect(penEvents(r.events)).toContain("burst:1");
  expect(frightOf(r.state, moth, game)).toBe(4);
  expect(penIn(r.state, game).past).toEqual({});
  const next = press(edit(r.state, (_es, p) => void (p.bars = 99), game), "hold", game).state;
  expect(penIn(next, game).inside).not.toContain(moth);
}

describe("promise 4 through the engine: a burst calms what it lets out to half its nerve", () => {
  it("promise 4: a moth panicked 6 past its nerve of 8 bursts out at Fright 4, its panic gone, and does not run straight back in", () => promise4Calms(fixture));

  it("break: a burst that keeps the Fright (the owner's soft lock), or that spends only the panic, caught by promise 4", () => {
    expect(() => promise4Calms(withTuning({ burst: "stays" }))).toThrow();
    expect(() => promise4Calms(withTuning({ burst: "spent" }))).toThrow();
  });
});

describe("promise 3 through the engine: what the pot brings in", () => {
  it("promise 3: a thing the pot brings in gives up its last nerve as the chassis's health, so it stands at its nerve in the pen, and the pot is spent", () => {
    // The eyes at Fright 17 of 29, with a pot of 12: 12 short, covered.
    const s = edit(fightOf("eyes_alone", DUCKS), (es, p) => {
      es.enc.enemies[0]!.hp = 12;
      p.pot = 12;
      p.bars = 20;
    });
    const eyes = thingAt(s, 0);
    const r = press(s, "hold");
    expect([penIn(r.state).inside, penIn(r.state).pot, frightOf(r.state, eyes)]).toEqual([[eyes], 0, THING.eyes.nerve]);
    // Read as health lost (X4-contract HR-A: a lure's last nerve through `loseHp`), so the routes measure sees the pot's work.
    const lost = flat(r.events).flatMap((e) => (e.e === "hp" && e.unit.unit === "enemy" && e.unit.uid === eyes ? [e.delta] : []));
    expect(lost).toEqual([-12]);
  });
});

describe("promise 7 through the engine: the turn's start in its order", () => {
  it("promise 7: the rattle runs before the scarecrow, so under the High Ceiling a moth that walked out of the pen is not counted in it", () => {
    const s = edit(fightOf("moths", DUCKS, { trophies: ["ceiling"] }), (es, p) => {
      holdIn(es, p, es.enc.enemies[0]!.uid);
      p.bars = 1;
    });
    const loose = thingAt(s, 1);
    const r = press(s, "hold");
    expect(penEvents(r.events)).toContain("walked:1");
    expect(penIn(r.state).inside).toEqual([]);
    expect(frightOf(r.state, loose)).toBe(frightOf(s, loose));
    // With bars to spare the moth stays in, and the scarecrow counts it.
    const kept = press(edit(s, (_es, p) => void (p.bars = 20)), "hold").state;
    expect(penIn(kept).inside).toHaveLength(1);
    expect(frightOf(kept, loose) - frightOf(s, loose)).toBe(1);
  });
});

// ---- promise 10 ----------------------------------------------------------------------------------------------------

/** The Beast's health lost to the eyes' first hit (10) after a press that holds an empty pen, at a Fright, with cards played first. */
function eyesHit(game: Game, fright: number, scares = 0): number {
  let s = edit(fightOf("eyes_alone", SURPRISES, { game }), (es) => void (es.enc.enemies[0]!.hp = es.enc.enemies[0]!.maxHp - fright), game);
  const eyes = thingAt(s, 0, game);
  for (let i = 0; i < scares; i++) s = play(s, inHand(s, "surprise", game)[0]!, eyes, game).state;
  const hp = s.run.hp;
  const after = press(s, "hold", game).state;
  return hp - after.run.hp;
}

describe("promise 10: a thing at half its nerve or more hits a quarter softer, read as it acts", () => {
  it("promise 10: the eyes' 10 lands as 10 one under half their nerve and as 7 at half; scared past half this turn, they hit softer this turn", () => {
    const half = Math.ceil(THING.eyes.nerve / 2);
    expect(eyesHit(fixture, half - 1)).toBe(10);
    expect(eyesHit(fixture, half)).toBe(7);
    // At 10, a Surprise! (5 and its Loud 1) takes them to 16, past half, as this turn is played.
    expect(eyesHit(fixture, 10, 1)).toBe(7);
  });
});

// ---- promise 11 ----------------------------------------------------------------------------------------------------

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

const PLAN_EVS = new Set(["ran", "lured", "locked", "burst", "shut", "held"]);

/**
 * Over walks of random plays in several fights: at each turn's end, for each payload the menu lists, the pen's events
 * of `endTurnPlan` (who runs, a burst, the lock, the catches, the held) equal the events of the press that follows.
 * Returns the number of presses compared.
 */
function promise11(game: Game): number {
  let compared = 0;
  const walks: readonly [string, readonly Entry[], readonly TrophyKey[]][] = [
    ["three", [...STARTER_DECK, "steel_bars", "found_you"], []],
    ["eyes", [...STARTER_DECK, "prize", "raise_stakes", "heard_prize"], []],
    ["porter", STARTER_DECK, []],
    ["monitor", [...STARTER_DECK, "week", "tally", "jump_cut", "day_hundred"], []],
    ["guard", [...STARTER_DECK, "pile_in", "squeeze_in"], []],
    // Indoor Voice's price lands at the press: the plan before it reads the same Fright.
    ["three", [...STARTER_DECK, "hello"], ["indoor"]],
  ];
  walks.forEach(([key, deck, trophies], w) => {
    const r = rng(w + 1);
    let s = fightOf(key, deck, { game, seed: w + 1, trophies });
    for (let turn = 0; turn < 8 && !won(s) && s.screen.screen === "encounter"; turn++) {
      // Play a random share of the hand, each card on a random thing where it is aimed.
      for (;;) {
        const plays = legalActions(game, s).filter((l) => l.action.t === "play");
        if (plays.length === 0 || r() < 0.25) break;
        s = act(s, plays[Math.floor(r() * plays.length)]!.key, game).state;
        if (won(s)) return;
      }
      const ends = legalActions(game, s).filter((l) => l.action.t === "endTurn");
      for (const l of ends) {
        const payload = (l.action as { payload: string }).payload;
        const plan = (endTurnPlan(game, s, payload)?.mech ?? []).filter((e) => e.by === PEN && PLAN_EVS.has(e.ev)).map((e) => `${e.ev}:${e.n}${e.about?.foe === undefined ? "" : `@${e.about.foe}`}`);
        const real = pressEvents(act(s, l.key, game).events).filter((e) => PLAN_EVS.has(e.split(":")[0]!));
        expect(plan).toEqual(real);
        compared++;
      }
      const next = ends[Math.floor(r() * ends.length)]!;
      s = act(s, next.key, game).state;
    }
  });
  return compared;
}

/** The Hall Monitor's Lock Up has shut the door for the next press: a moth held behind 39 bars, the monitor loose. */
function monitorShut(game: Game): GameState {
  const bars = (x: GameState): GameState => edit(x, (_es, p) => void (p.bars = 39), game);
  let x = edit(fightOf("monitor", DUCKS, { game }), (es, p) => {
    holdIn(es, p, es.enc.enemies[1]!.uid);
    es.enc.enemies[0]!.hp = 20;
  }, game);
  // The monitor's third move shuts the door: holds bring it round.
  for (let i = 0; i < 3 && !penIn(x, game).forcedShut; i++) x = press(bars(x), "hold", game).state;
  return bars(x);
}

describe("promise 11: what the screen shows before the press is what the press does", () => {
  it("promise 11: over walks in six fights, each payload's plan before the press names the same runners, bursts, locks and catches as the press", () => {
    expect(promise11(fixture)).toBeGreaterThan(20);
  });

  it("promise 11: a door the Hall Monitor has shut is on the screen: the control offers the shut alone, and the pen's line says the door is shut on the moth whatever he chooses", () => {
    const x = monitorShut(fixture);
    expect(penIn(x).forcedShut).toBe(true);
    const obs = observe(fixture, x);
    expect(obs.legal.filter((l) => l.action.t === "endTurn").map((l) => l.key)).toEqual(["endTurn:shut"]);
    const text = renderObservation(obs);
    expect(text).toContain("At the press: nothing more runs in; the push will be 6 against 39 bars: it holds, and the door is shut on one whatever you choose.");
    expect(text).toContain("End turn: shut the door");
    expect(text).not.toContain("End turn: hold the door");
    // And it is what the press does, whichever door is typed.
    for (const door of ["hold", "shut"] as const) expect(penEvents(press(x, door).events)).toContain("shut:1");
  });

  it("break: a plan before the press that leaves out a runner, caught by promise 11", () => {
    // The planted pen's press, on every other call (the plan's, which comes first), says nothing of who runs.
    let calls = 0;
    const planted: Mechanic = {
      ...pen,
      hooks: {
        ...pen.hooks,
        turnEnd: (es, s, end) => {
          calls++;
          const p = s as unknown as PenState;
          const port = penPort(es, p);
          const quiet = calls % 2 === 1 ? { ...port, emit: (ev: Parameters<typeof port.emit>[0], n: number, foe?: number) => (ev === "ran" || ev === "lured" ? undefined : port.emit(ev, n, foe)) } : port;
          thePress(p, end.payload === "shut" ? "shut" : "hold", quiet, penTuning(es.game), pressRules(es));
        },
      },
    };
    expect(() => promise11(withPen(planted))).toThrow();
  });
});

// ---- promise 12 ----------------------------------------------------------------------------------------------------

/** The last thing held: the fight goes on; shut: won. */
function promise12(game: Game): void {
  const s = edit(fightOf("moth", ["duck", "duck", "duck", "duck", "duck"], { game }), (es, p) => {
    es.enc.enemies[0]!.hp = 0;
    p.bars = 20;
  }, game);
  const held = press(s, "hold", game).state;
  expect(won(held)).toBe(false);
  expect(penIn(held, game).inside).toEqual([thingAt(s, 0, game)]);
  expect(read(held, game).enc.enemies.length).toBe(1);
  expect(won(press(held, "shut", game).state)).toBe(true);
}

describe("promise 12: the fight is won only when the last thing is shut in", () => {
  it("promise 12: the last thing held keeps the fight going; shut, the fight is won", () => promise12(fixture));

  it("break: a room cleared around a held thing, caught by promise 12", () => {
    const planted: Mechanic = {
      ...pen,
      hooks: {
        ...pen.hooks,
        turnEnd: (es, s, end) => {
          pen.hooks.turnEnd!(es, s, end);
          const p = s as unknown as PenState;
          if (p.inside.length > 0 && es.enc.enemies.every((e) => p.inside.includes(e.uid))) {
            const out = [...p.inside];
            p.inside = [];
            penPort(es, p).cage(out);
          }
        },
      },
    };
    expect(() => promise12(withPen(planted))).toThrow();
  });
});

// ---- promise 13 ----------------------------------------------------------------------------------------------------

describe("promise 13: the first hand of a fight holds a quiet Block card when the deck has one", () => {
  it("promise 13: twenty shuffles of the starter: every first hand holds Lean on It or Duck, and the deck's cards are the same cards", () => {
    for (let seed = 1; seed <= 20; seed++) {
      const s = fightOf("eyes", STARTER_DECK, { seed });
      const hand = handKinds(s);
      expect(hand.some((k) => k === "lean" || k === "duck")).toBe(true);
      const p = read(s).enc.piles;
      const all = [...p.hand.map((h) => h.uid), ...p.unseen, ...p.discard].sort((x, y) => x - y);
      expect(all).toEqual(Object.keys(s.run.deck).map(Number).sort((x, y) => x - y));
    }
  });

  // Regression (found by the pack unit's soak, t2 on dev seed 2: "events do not add up"): the opening swapped the hand's
  // last card with a quiet Block card below it, so that card sat deep in the draw pile where the shuffle's event said it
  // was next, and Tier 0's fold read another pile than the fight's. The opening moves the Block card up instead.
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
    const bare = Array.from({ length: 20 }, (_, i) => handKinds(fightOf("eyes", STARTER_DECK, { seed: i + 1, game: off }), off)).filter((h) => !h.some((k) => k === "lean" || k === "duck"));
    expect(bare.length).toBeGreaterThan(0);
  });
});

// ---- promise 14 ----------------------------------------------------------------------------------------------------

describe("promise 14: a hider's intent shows from the moment a card is aimed at it", () => {
  it("promise 14: Lights Out leaves the coat rack hidden; Surprise! on it shows its intent, and it stays shown", () => {
    let s = edit(fightOf("rack", ["lights_out", ...SURPRISES]), (es) => toHand(es, deckOf(fightOf("rack", ["lights_out", ...SURPRISES]), "lights_out")[0]!));
    const rack = thingAt(s, 0);
    const moth = thingAt(s, 1);
    expect(intentHidden(read(s), rack)).toBe(true);
    expect(intentHidden(read(s), moth)).toBe(false);
    s = play(s, inHand(s, "lights_out")[0]!).state;
    expect(intentHidden(read(s), rack)).toBe(true);
    s = play(s, inHand(s, "surprise")[0]!, rack).state;
    expect(intentHidden(read(s), rack)).toBe(false);
    s = edit(s, (_es, p) => void (p.bars = 99));
    s = press(s, "hold").state;
    if (read(s).enc.enemies.some((e) => e.uid === rack)) expect(intentHidden(read(s), rack)).toBe(false);
  });

  it("with nothing hidden (fork hidden's other arm), the rack shows its intent from the start", () => {
    const g = withTuning({ hidden: "none" });
    const s = fightOf("rack", SURPRISES, { game: g });
    expect(intentHidden(read(s, g), thingAt(s, 0, g))).toBe(false);
  });
});

// ---- promise 15 ----------------------------------------------------------------------------------------------------

/** With Megaphone down and Hype 5: what Surprise! on the eyes, then Put Up Bars, add to the eyes' Fright. */
function megaphoneOn(game: Game, down: boolean): { readonly aimed: number; readonly plain: number } {
  const deck: readonly Entry[] = ["surprise", "put_up_bars", "duck", "duck", "duck"];
  const s0 = edit(fightOf("eyes_alone", deck, { game }), (es, p) => {
    p.megaphone = down;
    p.hype = 5;
    for (const u of [...deckOf(fightOf("eyes_alone", deck, { game }), "surprise"), ...deckOf(fightOf("eyes_alone", deck, { game }), "put_up_bars")]) toHand(es, u);
  }, game);
  const eyes = thingAt(s0, 0, game);
  const s1 = play(s0, inHand(s0, "surprise", game)[0]!, eyes, game).state;
  const s2 = play(s1, inHand(s1, "put_up_bars", game)[0]!, null, game).state;
  return { aimed: frightOf(s1, eyes, game) - frightOf(s0, eyes, game), plain: frightOf(s2, eyes, game) - frightOf(s1, eyes, game) };
}

function promise15(game: Game): void {
  const up = megaphoneOn(game, false);
  const down = megaphoneOn(game, true);
  expect(down.aimed - up.aimed).toBe(5);
  expect(down.plain - up.plain).toBe(0);
}

describe("promise 15: Megaphone works only through a card he aims at a thing", () => {
  it("promise 15: with Megaphone down and Hype 5, Surprise! frightens its target 5 more; Put Up Bars frightens nothing more", () => promise15(fixture));

  it("break: Megaphone firing on a card with no target (fork megaphone's other arm), caught by promise 15", () => {
    expect(() => promise15(withTuning({ megaphone: "nearest" }))).toThrow();
  });
});

// ---- promise 19 ----------------------------------------------------------------------------------------------------

/** The gold a fight's close pays for cells of 3, 1 and 1, shut on a turn, with days on their doors. */
function closePays(game: Game, turn: number, days: number): number {
  const s = edit(fightOf("three", STARTER_DECK, { game }), (es, p) => {
    es.enc.turn = turn;
    p.cells = [3, 1, 1].map((heads) => ({ heads, kinds: ["fx_moth"], days }));
  }, game);
  const es = read(s, game);
  const before = es.run.gold;
  const r = game.rules.mechanics.defining.run!.close(es, es.enc.mech![PEN]!, { cells: [] });
  expect((r as unknown as PenRun).cells.length).toBe(3);
  return es.run.gold - before;
}

/** One cell of three shut on a turn with days on the door, through the engine: the gold the won fight pays. */
function wonPays(game: Game, turn: number, days: number): number {
  const s = edit(fightOf("three", ["duck", "duck", "duck", "duck", "duck"], { game }), (es, p) => {
    es.enc.turn = turn;
    p.days = days;
    p.bars = 60;
    for (const e of es.enc.enemies) e.hp = 0;
  }, game);
  const after = press(s, "shut", game).state;
  expect(won(after)).toBe(true);
  return after.run.gold - s.run.gold;
}

function promise19(game: Game): void {
  expect(closePays(game, 3, 0)).toBe(11);
  expect(closePays(game, 30, 0)).toBe(11);
  expect(closePays(game, 3, 100)).toBe(11);
  expect(closePays(game, 30, 100)).toBe(11);
  const pays = [wonPays(game, 3, 0), wonPays(game, 30, 0), wonPays(game, 3, 99), wonPays(game, 30, 99)];
  expect(pays).toEqual([9, 9, 9, 9]);
}

describe("promise 19: a cell pays by the square of its head count as the fight closes, and nothing else", () => {
  it("promise 19: cells of 3, 1 and 1 pay 11 on turn 3 and turn 30, with no days and a hundred; a won fight's cell of three pays 9 however long it took", () => promise19(fixture));

  it("Mixed Bag pays a cell of two kinds or more twice", () => {
    const s = edit(fightOf("three", STARTER_DECK, { trophies: ["mixed_bag"] }), (_es, p) => void (p.cells = [{ heads: 2, kinds: ["fx_moth", "fx_eyes"], days: 0 }, { heads: 2, kinds: ["fx_moth"], days: 0 }]));
    const es = read(s);
    const before = es.run.gold;
    pen.run!.close(es, es.enc.mech![PEN]!, { cells: [] });
    expect(es.run.gold - before).toBe(8 + 4);
  });

  it("break: pay that reads the days on a door or the turns a fight took, caught by promise 19", () => {
    const byDays: Mechanic = { ...pen, run: { ...pen.run!, close: (es, s, r) => { const out = pen.run!.close(es, s, r); const p = s as unknown as PenState; if (p.days >= 99) es.run.gold += 5; return out; } } };
    const byTurns: Mechanic = { ...pen, run: { ...pen.run!, close: (es, s, r) => { const out = pen.run!.close(es, s, r); es.run.gold += Math.floor(es.enc.turn / 10); return out; } } };
    expect(() => promise19(withPen(byDays))).toThrow();
    expect(() => promise19(withPen(byTurns))).toThrow();
  });
});

// ---- promise 20 ----------------------------------------------------------------------------------------------------

/** One moth caught, then the other two run into a pen too short for them and burst it: progress stays at a third. */
function promise20(game: Game): void {
  const s = edit(fightOf("three", ["duck", "duck", "duck", "duck", "duck"], { game }), (es, p) => {
    es.enc.enemies[0]!.hp = 0;
    p.bars = 10;
  }, game);
  const m = game.rules.mechanics.defining;
  const progress = (x: GameState) => m.progress!(read(x, game), read(x, game).enc.mech![PEN]!);
  expect(progress(s)).toBe(0);
  const one = press(s, "shut", game).state;
  expect(progress(one)).toBeCloseTo(1 / 3, 9);
  const held = press(edit(one, (es, p) => { for (const e of es.enc.enemies) e.hp = 0; p.bars = 30; }, game), "hold", game).state;
  expect(penIn(held, game).inside.length).toBe(2);
  expect(progress(held)).toBeCloseTo(1 / 3, 9);
  const burst = press(edit(held, (_es, p) => void (p.bars = 1), game), "hold", game);
  expect(penEvents(burst.events)).toContain("burst:2");
  expect(progress(burst.state)).toBeCloseTo(1 / 3, 9);
}

describe("promise 20: progress never falls", () => {
  it("promise 20: a burst after a catch leaves progress where it was", () => promise20(fixture));

  it("break: progress that counts the held and falls at a burst, caught by promise 20", () => {
    const planted: Mechanic = {
      ...pen,
      progress: (_es, s) => {
        const p = s as unknown as PenState;
        return Math.min(1, (p.cells.reduce((n, c) => n + c.heads, 0) + p.inside.length) / Math.max(1, p.written));
      },
    };
    expect(() => promise20(withPen(planted))).toThrow();
  });
});

// ---- promise 21 ----------------------------------------------------------------------------------------------------

describe("promise 21: the Porter opens the pen, and walks into an empty pen held open when nothing else is loose", () => {
  it("promise 21: a held pen of two: his After You bursts it. Alone with him, door held: he is in the pen; shut: caught", () => {
    const two = edit(fightOf("porter", ["duck", "duck", "duck", "duck", "duck"]), (es, p) => {
      for (const e of es.enc.enemies.slice(1)) e.hp = 0;
      p.bars = 30;
    });
    const r = press(two, "hold");
    expect(penEvents(r.events)).toContain("burst:2");
    expect(penIn(r.state).inside).toEqual([]);
    expect(penIn(r.state).bars).toBe(0);
    // A burst lets them out at half their nerve (promise 4; fork burst on "half" since T7 r4, LN156).
    for (const u of [thingAt(two, 1), thingAt(two, 2)]) expect(frightOf(r.state, u)).toBe(THING.moth.nerve / 2);

    const alone = fightOf("porter_alone", ["duck", "duck", "duck", "duck", "duck"]);
    const porter = thingAt(alone, 0);
    expect(pen.endTurn!.menu(read(alone))).toEqual(["hold"]);
    const inPen = press(alone, "hold").state;
    expect(penIn(inPen).inside).toEqual([porter]);
    expect(won(inPen)).toBe(false);
    const caught = press(inPen, "shut");
    expect(won(caught.state)).toBe(true);
    expect(defeats(caught.events).map((d) => d.enemy)).toEqual([porter]);
  });
});

describe("the Porter's After You on an empty pen", () => {
  it("lets no one out and leaves the bars standing", () => {
    const s = edit(fightOf("porter", ["duck", "duck", "duck", "duck", "duck"]), (_es, p) => void (p.bars = 10));
    const r = press(s, "hold");
    expect(penEvents(r.events).some((e) => e.startsWith("burst"))).toBe(false);
    expect(penIn(r.state).bars).toBe(10);
  });
});

// ---- promise 23 ----------------------------------------------------------------------------------------------------

/**
 * The starter and three Read Me the Rules: turn 1 held, so on turn 2 the discard pile holds the first hand; all three
 * played on turn 2 run the pile out, and then every card he can play. The shuffle holds none of the three, and the turn
 * ends after at most thirteen plays.
 */
function promise23(game: Game): void {
  const deck: readonly Entry[] = [...STARTER_DECK, "read_rules", "read_rules", "read_rules"];
  const rules = deckOf(fightOf("moths", deck, { game }), "read_rules");
  const one = press(edit(fightOf("moths", deck, { game }), (_es, p) => void (p.bars = 999), game), "hold", game).state;
  // The draw pile holds two cards: the first Read Me the Rules empties it, and the second's draw shuffles.
  let s = edit(one, (es) => {
    for (const u of rules) toHand(es, u);
    const p = es.enc.piles;
    while (p.unseen.length > 2) p.discard.push(p.unseen.pop()!);
    while (p.unseen.length < 2) p.unseen.push(p.discard.pop()!);
  }, game);
  expect(read(s, game).enc.piles.unseen.length).toBe(2);
  const events: GameEvent[] = [];
  let plays = 0;
  for (const u of rules) {
    const r = act(s, `play:${u}`, game);
    events.push(...flat(r.events));
    s = r.state;
    plays++;
  }
  const shuffles = events.flatMap((e) => (e.e === "shuffled" ? [e.order] : []));
  expect(shuffles.length).toBeGreaterThan(0);
  for (const order of shuffles) for (const u of rules) expect(order).not.toContain(u);
  for (;;) {
    const l = legalActions(game, s).find((x) => x.action.t === "play");
    if (l === undefined) break;
    s = act(s, l.key, game).state;
    plays++;
    expect(plays).toBeLessThanOrEqual(13);
    if (won(s)) break;
  }
  expect(plays).toBeLessThanOrEqual(13);
}

describe("promise 23: no card is played twice in a turn", () => {
  it("promise 23: three Read Me the Rules played with the pile run out: the shuffle holds none of them, and the turn ends after at most thirteen plays", () => promise23(fixture));

  it("break: a card played and shuffled back in the same turn, caught by promise 23", () => {
    const t = fixture.content.tuning;
    const loose: Game = { ...fixture, content: { ...fixture.content, tuning: { ...t, playedStaysOut: false } } };
    expect(() => promise23(loose)).toThrow();
  });
});

// ---- the door and the module's other members ------------------------------------------------------------------------

describe("the door, the draw and the run line", () => {
  it("the menu lists hold, and shut while anyone is in a pen that holds or will run in to one; the problem refuses any other door; a typed door reads back", () => {
    const s = fightOf("moths", ["duck", "duck", "duck", "duck", "duck"]);
    const doors = pen.endTurn!;
    expect(doors.menu(read(s))).toEqual(["hold"]);
    const running = edit(s, (es, p) => {
      es.enc.enemies[0]!.hp = 0;
      p.bars = 10;
    });
    const holding = edit(s, (es, p) => {
      holdIn(es, p, es.enc.enemies[0]!.uid);
      p.bars = 10;
    });
    expect(doors.menu(read(running))).toEqual(["hold", "shut"]);
    expect(doors.menu(read(holding))).toEqual(["hold", "shut"]);
    expect(doors.problem(read(holding), "shut")).toBeNull();
    // A pen the press bursts, and an empty one, are never shut (T5 r2, L4 and S7): shut is not offered, and refused typed.
    const bursting = edit(s, (es, p) => holdIn(es, p, es.enc.enemies[0]!.uid));
    expect(doors.menu(read(bursting))).toEqual(["hold"]);
    expect(doors.problem(read(bursting), "shut")).toMatch(/cannot be shut: the pen will burst/);
    expect(doors.problem(read(s), "shut")).toMatch(/cannot be shut: nothing is in the pen/);
    expect(doors.problem(read(s), "open")).not.toBeNull();
    expect(doors.read!("End turn: shut the door", () => null)).toBe("shut");
    expect(doors.read!("hold", () => null)).toBe("hold");
    expect(doors.name("hold", () => "")).toBe("End turn: hold the door");
    expect(doors.cards("shut")).toEqual([]);
  });

  it("the draw is half his deck by count: 9 then 8 from seventeen cards", () => {
    const deck: Entry[] = [...STARTER_DECK, "duck", "duck", "duck", "duck", "duck", "duck", "duck"];
    const s = fightOf("moths", deck);
    expect(read(s).enc.piles.hand.length).toBe(9);
    const next = press(s, "hold").state;
    if (!won(next)) expect(read(next).enc.piles.hand.length).toBe(8);
  });

});

// ---- promise 22 through the engine ------------------------------------------------------------------------------------

/**
 * Seventeen cards with Read Me the Rules played on turn 1 (2 more drawn that turn): turn 2's hand is half his deck as
 * ever, 8, and turn 1 held the 9 of half his deck plus the card's 2. Synthesis 19.3's break "a hand that is smaller
 * the turn after a card that draws" is the module's `draw` read from what is left of the draw pile alone.
 */
function promise22(game: Game): void {
  const deck: readonly Entry[] = [...STARTER_DECK, "read_rules", "duck", "duck", "duck", "duck", "duck", "duck"];
  const start = fightOf("moths", deck, { game });
  const rules = deckOf(start, "read_rules")[0]!;
  // Read Me the Rules is drawn into the first hand in place of its last card (an opening position).
  let s = edit(start, (es, p) => {
    const hand = es.enc.piles.hand;
    const last = hand.pop()!;
    toHand(es, rules);
    es.enc.piles.unseen.unshift(last.uid);
    p.bars = 999;
  }, game);
  expect(read(s, game).enc.piles.hand.length).toBe(9);
  s = play(s, rules, null, game).state;
  expect(read(s, game).enc.piles.hand.length).toBe(8 + 2);
  s = press(s, "hold", game).state;
  expect(won(s)).toBe(false);
  expect(read(s, game).enc.piles.hand.length).toBe(8);
}

describe("promise 22 through the engine: a card that draws takes nothing from the next hand", () => {
  it("promise 22: Read Me the Rules on turn 1 of seventeen cards; turn 2 still draws half his deck, 8", () => promise22(fixture));

  it("break: a hand that is smaller the turn after a card that draws (the draw read from the draw pile alone), caught by promise 22", () => {
    const fromPile: Mechanic = { ...pen, draw: (es) => Math.ceil(es.enc.piles.unseen.length / 2) };
    expect(() => promise22(withPen(fromPile))).toThrow();
  });
});

describe("the block and the run line", () => {
  it("the block keeps every cell, and the run line says how many and how many went down at a hundred days", () => {
    const close = pen.run!;
    const s = edit(fightOf("three"), (_es, p) => void (p.cells = [{ heads: 1, kinds: ["fx_moth"], days: 100 }, { heads: 2, kinds: ["fx_moth"], days: 3 }]));
    const r = close.close(read(s), read(s).enc.mech![PEN]!, { cells: [{ heads: 1, kinds: ["fx_moth"], days: 0 }] });
    expect((r as unknown as PenRun).cells.length).toBe(3);
    expect(close.carried!(fixture, r)).toBe("3 cells, one at a hundred days");
    expect(close.carried!(fixture, { cells: [] })).toBeNull();
  });

  it("an enemy's word to the pen: a guard cuts bars, the Hall Monitor shuts the door at the next press whatever the payload", () => {
    const s = edit(fightOf("monitor", ["duck", "duck", "duck", "duck", "duck"]), (es, p) => {
      p.bars = 40;
      holdIn(es, p, es.enc.enemies[1]!.uid);
      es.enc.enemies[0]!.hp = 20;
    });
    // The monitor's third move shuts the door: three holds bring it round, and the next hold is a shut.
    let x = s;
    for (let i = 0; i < 3; i++) {
      expect(penIn(x).forcedShut).toBe(false);
      x = press(edit(x, (_es, p) => void (p.bars = 40)), "hold").state;
    }
    expect(penIn(x).forcedShut).toBe(true);
    const shut = press(edit(x, (_es, p) => void (p.bars = 40)), "hold");
    expect(penEvents(shut.events)).toContain("shut:1");
    expect(penIn(shut.state).forcedShut).toBe(false);

    const g = edit(fightOf("guard", ["duck", "duck", "duck", "duck", "duck"]), (_es, p) => void (p.bars = 10));
    const cut = press(press(g, "hold").state, "hold").state;
    expect(penIn(cut).bars).toBe(8);
  });

  it("a burst riles what it lets out for the things' turn only: two moths hit half again as hard, softened by Shaken, and Riled is gone by the next turn", () => {
    const s = edit(fightOf("moths", ["duck", "duck", "duck", "duck", "duck"]), (es, p) => {
      for (const e of es.enc.enemies) holdIn(es, p, e.uid);
      p.bars = 1;
    });
    const hand = read(s).enc.piles.hand.length;
    expect(hand).toBe(5);
    const r = press(edit(s, (es) => { for (const h of es.enc.piles.hand) es.enc.piles.discard.push(h.uid); es.enc.piles.hand = []; }), "hold");
    expect(penEvents(r.events)).toContain("burst:2");
    // Flutter's 5 and Riled's 3 (half of 5, up), Shaken at half their nerve or more: (5 + 3) times three quarters, each.
    expect(s.run.hp - r.state.run.hp).toBe(2 * Math.floor((5 + Math.ceil(5 / 2)) * 0.75));
    for (const e of read(r.state).enc.enemies) expect((e.statuses as unknown as Record<string, number>)["riled"] ?? 0).toBe(0);
    expect(penIn(r.state).riled).toEqual([]);
  });

  it("the module's state stays plain JSON through a fight, and value is a finite number that changes nothing", () => {
    let s = fightOf("eyes", [...STARTER_DECK, "prize", "turn_up", "megaphone"]);
    for (let i = 0; i < 6 && !won(s); i++) {
      const before = JSON.stringify(s);
      const v = pen.value!(read(s), read(s).enc.mech![PEN]!);
      expect(Number.isFinite(v)).toBe(true);
      expect(JSON.stringify(s)).toBe(before);
      const p = penIn(s);
      expect(JSON.parse(JSON.stringify(p))).toEqual(p);
      const plays = legalActions(fixture, s).filter((l) => l.action.t === "play");
      s = plays.length > 0 ? act(s, plays[0]!.key).state : press(s, "hold").state;
    }
  });
});

