// The pen's value: its fight state in the Beast's health at a search's leaf (the contract's `value`, X4b; synthesis
// 11.1), sized from the rules and checked by behaviour, never by a win rate (X4-contract, "A module's value at the
// leaf"). A player that reads it shuts the last door where one that does not holds (LN38), and holds a door with a moth
// behind it for a deck of day cards where it shuts it for a plain deck.

import { describe, expect, it } from "vitest";
import type { Game, GameState, Mechanic } from "../../../packages/core/src/index.ts";
import { actionId, observe } from "../../../packages/core/src/index.ts";
import { evaluate, makeBot, publicModel } from "../../../packages/sim/src/index.ts";
import { pen } from "../mechanics/pen/index.ts";
import { FOE_HP, FOE_STANDS, penValue } from "../mechanics/pen/value.ts";
import type { PenState } from "../mechanics/types.ts";
import { PEN } from "../mechanics/types.ts";
import type { Entry } from "./helpers/pen-fixture.ts";
import { STARTER_DECK, THING, edit, fightOf, fixture, holdIn, penIn, press, read, withPen } from "./helpers/pen-fixture.ts";

const value = (s: GameState, game: Game = fixture): number => penValue(read(s, game), penIn(s, game));
const { value: _priced, ...unpriced } = pen;
/** The fixture with a pen that states no value: the leaf reads the chassis alone. */
const blind = withPen(unpriced as Mechanic);

/** His hand put down: an opening position where the turn's only choice is the door. */
const emptyHand = (s: GameState, game: Game = fixture): GameState =>
  edit(s, (es) => {
    for (const h of es.enc.piles.hand) es.enc.piles.discard.push(h.uid);
    es.enc.piles.hand = [];
  }, game);

/** The door the searching player chooses. */
function door(game: Game, s: GameState): string {
  const player = makeBot(game, { bot: "t2" });
  player.reset();
  return player.decide(observe(game, s), publicModel(game, s)).key;
}

/** A moth in a held pen with bars to spare: the wave fight's last thing, three moths to walk in once it is shut. */
const lastMoth = (game: Game): GameState =>
  emptyHand(edit(fightOf("wave", ["duck", "duck", "duck", "duck", "duck"], { game }), (es, p) => {
    holdIn(es, p, es.enc.enemies[0]!.uid);
    p.bars = 20;
  }, game), game);

/**
 * A moth in a held pen with bars over its push, and the eyes loose at Fright 14, within a turn of the deck's Fright of
 * their nerve: the door's choice, for a deck. (At Fright 10 the eyes were out of a turn's reach, and since T5 r3 a thing
 * out of reach is no reason to shut: looker-rules finding 3.)
 */
const mothAndEyes = (deck: readonly Entry[]): GameState =>
  emptyHand(edit(fightOf("eyes", deck), (es, p) => {
    holdIn(es, p, es.enc.enemies[1]!.uid);
    p.bars = 12;
    es.enc.enemies[0]!.hp = es.enc.enemies[0]!.maxHp - 14;
  }));

const DAYS_DECK: readonly Entry[] = ["week", "week", "tally", "tally", "jump_cut", "jump_cut", "day_hundred", "lean", "lean", "duck", "put_up_bars", "put_up_bars"];

describe("the pen's value: its state in health at a search's leaf", () => {
  it("it reads and writes nothing, and is a finite number, at every state of a walk", () => {
    let s = fightOf("eyes", [...STARTER_DECK, "prize", "turn_up", "week"]);
    for (let i = 0; i < 5 && s.screen.screen === "encounter"; i++) {
      const before = JSON.stringify(s);
      expect(Number.isFinite(value(s))).toBe(true);
      expect(JSON.stringify(s)).toBe(before);
      s = press(s, "hold").state;
    }
  });

  it("a cage is worth more than the full room that walks in after it (LN38): the leaf after the last door shuts beats the leaf that holds it", () => {
    const s = lastMoth(fixture);
    const shut = press(s, "shut").state;
    const held = press(s, "hold").state;
    expect(read(shut).enc.enemies.length).toBe(3);
    // The leaf's own price of the three moths that walk in.
    const room = 3 * (FOE_HP * THING.moth.nerve + FOE_STANDS);
    expect(value(shut) - value(held)).toBeGreaterThan(room);
    expect(evaluate(read(shut))).toBeGreaterThan(evaluate(read(held)));
    expect(evaluate(read(shut, blind))).toBeLessThan(evaluate(read(held, blind)));
  });

  it("the searching player shuts the last door with the pen's value, and holds it without (LN38)", () => {
    expect(door(fixture, lastMoth(fixture))).toBe("endTurn:shut");
    expect(door(blind, lastMoth(blind))).toBe("endTurn:hold");
  });

  it("the searching player holds a door with a moth behind it for a deck of day cards, and shuts it for a plain deck", () => {
    expect(door(fixture, mothAndEyes(DAYS_DECK))).toBe("endTurn:hold");
    expect(door(fixture, mothAndEyes(STARTER_DECK))).toBe("endTurn:shut");
  });

  // T5 r1, F2 (LN90): the reference player held the door on none of the presses it could with the starter and the plain
  // deck, though a shut throws away the bars a hold keeps for the next thing in. A pen that after the next rattle still
  // holds what is in it, and with a turn of the deck's bars could take the biggest thing still loose beside it, holds a
  // whole catch; beside a thing it could not take (the eyes, above) a hold only puts off a burst.
  it("the searching player holds a moth while the bars could take the next moth beside it, and the hold is worth the whole catch", () => {
    const s = emptyHand(edit(fightOf("three", STARTER_DECK), (es, p) => {
      holdIn(es, p, es.enc.enemies[0]!.uid);
      p.bars = 14;
    }));
    expect(door(fixture, s)).toBe("endTurn:hold");
    const held = press(s, "hold").state;
    const shut = press(s, "shut").state;
    // Both leaves hold the one moth's catch; the hold keeps its bars for the next moth in, the shut throws them away.
    expect(value(held)).toBeGreaterThan(value(shut));
  });

  // T5 r1 (LN37 (2), LN90): with Found You! the reference player frightened the Counting Man toward his nerve before the
  // bars could hold him, and every loud card after brought the burst nearer. A thing within a turn's noise of its nerve
  // that the pen cannot take with a turn of the deck's bars costs the pen the turns it must wait; with the bars up it
  // costs nothing.
  it("a big thing frightened within a turn's noise of its nerve costs the pen while the bars cannot take it, and not once they can", () => {
    const eyesAt = (left: number, bars: number): GameState =>
      emptyHand(edit(fightOf("eyes_alone", STARTER_DECK), (es, p) => {
        es.enc.enemies[0]!.hp = left;
        p.bars = bars;
      }));
    // The starter's noise a turn is 5 (half its Loud numbers): 2 left is in reach, 12 is not.
    expect(value(eyesAt(2, 0))).toBeLessThan(value(eyesAt(12, 0)));
    expect(value(eyesAt(2, 20))).toBeGreaterThanOrEqual(value(eyesAt(12, 20)));
  });

  // T5 r1, F12 (LN37 (2), LN90): the reference player played Everybody Back In into a room near its nerve and could
  // then play no loud card without a burst; the leaf priced the chain as a flat power. Read by the press itself, run on
  // the room at its nerve: a power while the pen and a turn of bars hold it all, a cost while they do not.
  it("Everybody Back In down is worth a power while the bars hold the room at its nerve, and costs while they do not", () => {
    const chained = (bars: number, chain: number): GameState =>
      emptyHand(edit(fightOf("three", STARTER_DECK), (es, p) => {
        for (const e of es.enc.enemies) e.hp = 2;
        p.bars = bars;
        p.chain = chain;
      }));
    expect(value(chained(0, 2))).toBeLessThan(value(chained(0, 0)));
    expect(value(chained(40, 2))).toBeGreaterThan(value(chained(40, 0)));
  });

  it("a pen that will burst is worth less than one that holds the same things, and a held thing with nothing loose is worth no more than its hit and the bars that hold it", () => {
    const s = mothAndEyes(STARTER_DECK);
    const short = edit(s, (_es, p) => void (p.bars = 2));
    expect(value(short)).toBeLessThan(value(s));
    const alone = lastMoth(fixture);
    const p: PenState = penIn(alone);
    expect(p.inside.length).toBe(1);
    // The moth's hit next turn, and the bars at 0.5 a bar up to its push and 6 over (sim.py's leaf).
    expect(value(alone)).toBeLessThanOrEqual(Math.max(...THING.moth.hits) + 0.5 * (THING.moth.strain + 6));
    expect(value(mothAndEyes(STARTER_DECK))).toBeGreaterThan(value(alone) + FOE_HP * (THING.moth.nerve + THING.moth.strain));
  });

  it("a pen that will burst is priced by the hits it lets out: the same burst with a moth showing its harder move is worth less", () => {
    // A moth held and the other at its nerve, running in: a push of 12 against 2 bars, short by more than the
    // starter's bars a turn, so the press bursts the pen and lets both out riled.
    const bursting = (move: "flutter" | "dive"): GameState =>
      emptyHand(edit(fightOf("moths", STARTER_DECK), (es, p) => {
        holdIn(es, p, es.enc.enemies[0]!.uid);
        es.enc.enemies[1]!.hp = 0;
        es.enc.enemies[1]!.intent = { action: actionId(move), hesitate: false };
        p.bars = 2;
      }));
    const soft = bursting("flutter");
    const hard = bursting("dive");
    expect(penIn(soft).inside).toHaveLength(1);
    // Flutter hits 5 and Dive 7: the riled hit it lets out is half again as hard.
    expect(value(soft) - value(hard)).toBeCloseTo(1.5 * (THING.moth.hits[1] - THING.moth.hits[0]), 9);
  });

  it("the counts are worth what the deck reads them into: days with a reader, the pot with a reader, Hype with a reader", () => {
    const at = (deck: readonly Entry[], change: (p: PenState) => void) => value(edit(fightOf("eyes", deck), (_es, p) => change(p))) - value(fightOf("eyes", deck));
    expect(at(DAYS_DECK, (p) => void (p.days = 40))).toBeGreaterThan(at(STARTER_DECK, (p) => void (p.days = 40)));
    expect(at([...STARTER_DECK, "raise_stakes"], (p) => void (p.pot = 10))).toBeGreaterThan(at(STARTER_DECK, (p) => void (p.pot = 10)));
    expect(at([...STARTER_DECK, "unboxing"], (p) => void (p.hype = 5))).toBeGreaterThan(at(STARTER_DECK, (p) => void (p.hype = 5)));
    expect(at(STARTER_DECK, (p) => void (p.hype = 5))).toBe(0);
  });

  it("a won fight's leaf carries its catches and nothing else of the pen", () => {
    const s = edit(fightOf("moth", ["duck", "duck", "duck", "duck", "duck"]), (es, p) => {
      es.enc.enemies[0]!.hp = 0;
      p.bars = 20;
      p.days = 50;
      p.pot = 9;
    });
    const won = press(s, "shut").state;
    expect(won.screen.screen).not.toBe("encounter");
    const es = read(s);
    const caged = edit(s, (x, p) => {
      x.enc.defeated.push({ enemy: x.enc.enemies[0]!.enemy, cast: null, caged: x.enc.enemies[0]!.uid });
      x.enc.enemies.splice(0, 1);
      x.enc.outcome = "victory";
      p.inside = [];
    });
    const own = FOE_HP * (THING.moth.nerve + THING.moth.strain) + FOE_STANDS;
    expect(value(caged)).toBeCloseTo(2 * own, 9);
    expect(es.enc.mech![PEN]).toBeDefined();
  });
});
