// The cage's value: its fight state in the Beast's health at a search's leaf (the contract's `value`, X4b; synthesis
// 13.1), sized from the rules and checked by behaviour, never by a win rate (X4-contract, "A module's value at the
// search's leaf"). A searching player that reads it shuts the last door where one that does not leaves the last thing
// loose (LN38); it holds a short door for a few health and lets the cage burst where holding costs more; it raises its
// Hype when the deck holds a card that reads it, and not when it holds none.

import { describe, expect, it } from "vitest";
import type { Game, GameState, Mechanic, StatusStacks } from "../../../packages/core/src/index.ts";
import { observe } from "../../../packages/core/src/index.ts";
import { evaluate, makeBot, publicModel } from "../../../packages/sim/src/index.ts";
import { CORNERED } from "../content/keys.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { kindId } from "../mechanics/cage/cards.ts";
import { cage } from "../mechanics/cage/index.ts";
import { cageTuning } from "../mechanics/cage/tuning.ts";
import { BAR, FOE_HP, FOE_STANDS, cageValue, prizeWorth } from "../mechanics/cage/value.ts";
import type { TrophyKey } from "../mechanics/types.ts";
import type { Entry } from "./helpers/cage-fixture.ts";
import { STARTER_DECK, THING, act, cageIn, edit, endTurn, fightOf, fixture, frighten, putIn, read, withCage, withTuning } from "./helpers/cage-fixture.ts";

const value = (s: GameState, game: Game = fixture, runWorth = 1): number => cageValue(read(s, game), cageIn(s, game), runWorth);
const { value: _priced, ...unpriced } = cage;
/** The fixture with a cage that states no value: the leaf reads the chassis alone. */
const blind = withCage(unpriced as Mechanic);

/** His hand put down: a position where the turn's only choice is the door. */
const emptyHand = (s: GameState, game: Game = fixture): GameState =>
  edit(s, (es) => {
    for (const h of es.enc.piles.hand) es.enc.piles.discard.push(h.uid);
    es.enc.piles.hand = [];
  }, game);

/** The hand made of one kind's first card, every other card in the draw pile (a position). */
const handOf = (s: GameState, k: KindKey, game: Game = fixture): GameState =>
  edit(s, (es) => {
    const p = es.enc.piles;
    const all = [...p.hand.map((h) => h.uid), ...p.window, ...p.unseen, ...p.discard];
    const uid = all.find((u) => s.run.deck[u]!.card === kindId(k))!;
    p.hand = [{ uid, paired: false }];
    p.unseen = all.filter((u) => u !== uid);
    p.window = [];
    p.discard = [];
  }, game);

/** The searching player's turn from `s`, played to its end: the kinds it played, then its end. */
function turnOf(game: Game, s: GameState): { readonly keys: readonly string[]; readonly state: GameState } {
  const player = makeBot(game, { bot: "t2" });
  player.reset();
  const keys: string[] = [];
  let x = s;
  for (let i = 0; i < 20; i++) {
    const d = player.decide(observe(game, x), publicModel(game, x));
    const m = /^play:(\d+)/.exec(d.key);
    keys.push(m === null ? d.key : x.run.deck[Number(m[1]) as never]!.card);
    x = act(x, d.key, game).state;
    if (d.key.startsWith("endTurn")) break;
  }
  return { keys, state: x };
}

/** The wave fight's moth one Fright short of its nerve with 20 bars up, and a hand of Hello, Everybody! and four Duck. */
const lastMoth = (game: Game): GameState =>
  edit(fightOf("wave", ["duck", "duck", "duck", "duck", "hello"], { game }), (es, c) => {
    frighten(es, es.enc.enemies[0]!.uid, THING.moth.nerve - 1);
    c.bars = 20;
  }, game);

/** The moths fight's first moth in the cage on bars that hold its push, `panic` past its nerve, and nothing in hand. */
const shortBy = (panic: number, opts: { readonly hp?: number; readonly trophies?: readonly TrophyKey[] } = {}): GameState =>
  emptyHand(edit(fightOf("moths", STARTER_DECK, opts), (es, c) => {
    putIn(es, c, es.enc.enemies[0]!.uid, panic);
    c.bars = THING.moth.push;
  }));

describe("the cage's value: its state in health at a search's leaf", () => {
  it("it reads and writes nothing, and is a finite number, at every state of a fight the greedy player plays", () => {
    const decks: readonly (readonly [string, readonly Entry[]])[] = [
      ["boss", STARTER_DECK],
      ["mixed", [...STARTER_DECK, "turn_it_up", "unboxing", "scaffolding", "hype_man", "air_horn", "megaphone"]],
    ];
    for (const [fight, deck] of decks) {
      const player = makeBot(fixture, { bot: "greedy" });
      player.reset();
      let s = fightOf(fight, deck, { seed: 3 });
      for (let i = 0; i < 120 && s.screen.screen === "encounter"; i++) {
        const before = JSON.stringify(s);
        for (const rw of [1, 3]) expect(Number.isFinite(value(s, fixture, rw))).toBe(true);
        expect(JSON.stringify(s)).toBe(before);
        s = act(s, player.decide(observe(fixture, s), publicModel(fixture, s)).key).state;
      }
    }
  });

  it("LN38: a cage is worth more than the room that walks in after it, so the leaf after the last door beats the leaf that leaves the last thing loose", () => {
    const shut = (game: Game) => endTurn(emptyHand(edit(lastMoth(game), (es, c) => putIn(es, c, es.enc.enemies[0]!.uid), game), game), "press", game).state;
    const loose = (game: Game) => endTurn(emptyHand(lastMoth(game), game), "press", game).state;
    // The door brought the wave's two moths in.
    expect(read(shut(fixture)).enc.enemies).toHaveLength(2);
    expect(read(loose(fixture)).enc.enemies).toHaveLength(1);
    expect(evaluate(read(shut(fixture)))).toBeGreaterThan(evaluate(read(loose(fixture))));
    expect(evaluate(read(shut(blind), blind))).toBeLessThan(evaluate(read(loose(blind), blind)));
    // What the cage credits for that room: the leaf's price of its two moths standing whole and a thing's standing
    // more, beside the cell's prize money.
    const s = shut(fixture);
    expect(value(s)).toBeCloseTo(2 * (FOE_HP * THING.moth.nerve + FOE_STANDS) + FOE_STANDS + prizeWorth(read(s)), 9);
  });

  // Regression (T4 r2 verifier, finding 12): the door's term below passed every test with each thing's standing price
  // taken out of it, since the room the door brought in outweighed it in the test above.
  it("LN38: a door whose bars hold is worth each thing it shuts in at its standing price, and its cell's prize money", () => {
    const shut = (n: number) =>
      emptyHand(edit(fightOf("moths", STARTER_DECK), (es, c) => {
        for (const e of es.enc.enemies.slice(0, n)) putIn(es, c, e.uid);
        c.bars = n * THING.moth.push;
      }));
    const prize = prizeWorth(read(shut(2)));
    expect(value(shut(2))).toBeCloseTo(2 * FOE_STANDS + 4 * prize, 9);
    expect(value(shut(2)) - value(shut(1))).toBeGreaterThan(FOE_STANDS);
  });

  it("LN38: the searching player frightens the last thing into the cage with the cage's value, and leaves it loose without it", () => {
    const priced = turnOf(fixture, lastMoth(fixture));
    expect(priced.keys).toContain(kindId("hello"));
    expect(read(priced.state).enc.waves[0]!.came).toBe(1);
    const unread = turnOf(blind, lastMoth(blind));
    expect(unread.keys).not.toContain(kindId("hello"));
    expect(read(unread.state, blind).enc.waves[0]!.came).toBe(0);
  });

  it("a short cage's worth falls by the door's price for each bar short while he may hold it, and is the burst's once holding costs more: never off an edge", () => {
    const t = cageTuning(fixture);
    // Covered, then one bar short: the door's price and nothing more.
    expect(value(shortBy(0)) - value(shortBy(1))).toBeCloseTo(t.doorPrice, 9);
    expect(value(shortBy(1)) - value(shortBy(4))).toBeCloseTo(3 * t.doorPrice, 9);
    // Spare Key's price a bar.
    const key = { trophies: ["spare_key"] as const };
    expect(value(shortBy(1, key)) - value(shortBy(4, key))).toBeCloseTo(3 * t.spareKey, 9);
    // Where holding costs more than the burst, the burst: its worth no longer falls with the bars short.
    expect(value(shortBy(20))).toBeCloseTo(value(shortBy(30)), 9);
    expect(value(shortBy(20))).toBeGreaterThan(value(shortBy(0)) - 20 * t.doorPrice);
    // A door he cannot hold, its price would end the run, is the burst's.
    expect(value(shortBy(1, { hp: t.doorPrice }))).toBeCloseTo(value(shortBy(30)), 9);
  });

  it("the searching player holds a short door for a few health, and lets the cage burst where holding costs more than the burst", () => {
    expect(turnOf(fixture, shortBy(1)).keys).toEqual(["endTurn:hold"]);
    expect(turnOf(fixture, shortBy(3)).keys).toEqual(["endTurn:hold"]);
    const burst = turnOf(fixture, shortBy(20));
    expect(burst.keys).toEqual(["endTurn:press"]);
    expect(cageIn(burst.state).cornered[String(read(shortBy(20)).enc.enemies[0]!.uid)]).toBe(1);
  });

  it("Hype is worth what the best reader the deck holds makes of it, and nothing in a deck with none", () => {
    const at = (deck: readonly Entry[], hype: number) => value(edit(fightOf("eyes", deck), (_es, c) => void (c.hype = hype)));
    const withReader: readonly Entry[] = [...STARTER_DECK, "unboxing"];
    expect(at(withReader, 5)).toBeGreaterThan(at(withReader, 0));
    expect(at(withReader, 10)).toBeGreaterThan(at(withReader, 5));
    expect(at(STARTER_DECK, 10)).toBeCloseTo(at(STARTER_DECK, 0), 9);
    // Never more than the room can still take: the eyes' nerve and push, and the moth's.
    const room = FOE_HP * (THING.eyes.nerve + THING.moth.nerve) + BAR * (THING.eyes.push + THING.moth.push);
    expect(at(withReader, 1000) - at(withReader, 0)).toBeLessThanOrEqual(room + 1e-9);
  });

  it("the searching player doubles its Hype into a cage it must then hold when the deck holds a card that reads it, and keeps Go Viral in hand when it holds none", () => {
    // The moth in the cage on bars that just hold it, the eyes loose, Hype 10: Go Viral's Loud 1 makes the door cost 2.
    const at = (reader: KindKey) =>
      handOf(edit(fightOf("eyes", ["go_viral", reader, reader, "duck", "duck", "duck", "duck", "duck", "duck", "duck"]), (es, c) => {
        putIn(es, c, es.enc.enemies[1]!.uid);
        c.bars = THING.moth.push;
        c.hype = 10;
      }), "go_viral");
    expect(turnOf(fixture, at("unboxing")).keys).toEqual([kindId("go_viral"), "endTurn:hold"]);
    expect(turnOf(fixture, at("surprise")).keys).toEqual(["endTurn:press"]);
  });

  it("bars are worth as far as they stand after the turn and cover what is loose: whole for a thing this hand can bring to its nerve, half for one it cannot", () => {
    // The moth 4 from its nerve, the eyes untouched; a hand of one Surprise! reaches 6.
    const at = (bars: number) =>
      value(handOf(edit(fightOf("eyes", STARTER_DECK), (es, c) => {
        frighten(es, es.enc.enemies[1]!.uid, THING.moth.nerve - 4);
        c.bars = bars;
      }), "surprise"));
    expect(at(4) - at(0)).toBeCloseTo(4 * BAR, 9);
    expect(at(40) - at(0)).toBeCloseTo((THING.moth.push + THING.eyes.push / 2) * BAR, 9);
    // In a cage whose door will shut, every bar goes with the cell, so bars past its push are worth nothing; under the
    // fork's arm where a cell takes only what it needs, they stand for what is loose.
    const inDoor = (bars: number, game: Game = fixture) =>
      value(emptyHand(edit(fightOf("eyes", STARTER_DECK, { game }), (es, c) => {
        putIn(es, c, es.enc.enemies[1]!.uid);
        c.bars = bars;
      }, game), game), game);
    expect(inDoor(30)).toBeCloseTo(inDoor(THING.moth.push), 9);
    const needed = withTuning({ cellBars: "needed" });
    expect(inDoor(30, needed) - inDoor(THING.moth.push, needed)).toBeCloseTo((THING.eyes.push / 2) * BAR, 9);
  });

  it("a Cornered thing costs its worse hits on its next move", () => {
    const at = (stacks: number) =>
      value(edit(fightOf("moth", STARTER_DECK), (es) => {
        (es.enc.enemies[0]!.statuses as unknown as StatusStacks)[CORNERED] = stacks;
      }));
    expect(at(0) - at(3)).toBeCloseTo(3, 9);
  });

  // T5 r6: the Chalk's Fright now waits for his next card, where it landed at the door before the leaf priced the room.
  it("The Stick of Chalk ready for his next card is worth its Fright on each loose thing, as far as the thing's nerve", () => {
    const at = (ready: number) => value(edit(fightOf("moth", STARTER_DECK, { trophies: ["chalk"] }), (_es, c) => void (c.chalk = { ready, pending: 0 })));
    const nerve = THING.moth.nerve;
    expect(at(3) - at(0)).toBeCloseTo(FOE_HP * Math.min(3, nerve), 9);
    expect(at(nerve + 10) - at(0)).toBeCloseTo(FOE_HP * nerve, 9);
  });

  it("a power down is worth less as the room nears its end, and nothing once nothing is left loose", () => {
    // The boss's room: the Counting Man and two moths, each untouched, or each one Fright from its nerve, or all caged.
    const at = (left: number | null, scaffold: boolean, caged = false) =>
      value(edit(fightOf("boss", STARTER_DECK), (es, c) => {
        for (const e of es.enc.enemies) {
          if (caged) putIn(es, c, e.uid);
          else if (left !== null) frighten(es, e.uid, e.maxHp - left);
        }
        c.powers.scaffold = scaffold;
      }));
    const whole = at(null, true) - at(null, false);
    expect(whole).toBeGreaterThan(0);
    expect(at(1, true) - at(1, false)).toBeLessThan(whole);
    expect(at(1, true) - at(1, false)).toBeGreaterThan(0);
    expect(at(null, true, true) - at(null, false, true)).toBeCloseTo(0, 9);
  });

  it("a won fight's leaf carries the cells' prize money, by the square of their heads, and only that is multiplied by runWorth", () => {
    const won = (cells: readonly (readonly ("safe" | "euclid" | "keter")[])[], trophies: readonly TrophyKey[] = []) =>
      edit(fightOf("moth", STARTER_DECK, { trophies }), (es, c) => {
        c.cells = cells.map((classes) => ({ heads: classes.length, kinds: [], classes: [...classes], row: 0, hundred: false }));
        es.enc.enemies = [];
        es.enc.outcome = "victory";
      });
    const prize = prizeWorth(read(won([])));
    // Cells of 3, 1 and 1 pay 11, the synthesis's own example (20.2).
    const s = won([["safe", "safe", "safe"], ["safe"], ["safe"]]);
    expect(value(s)).toBeCloseTo(11 * prize, 9);
    expect(value(s, fixture, 3)).toBeCloseTo(33 * prize, 9);
    // Mixed Bag doubles a cell of two classes or more.
    expect(value(won([["safe", "keter"]], ["mixed_bag"]))).toBeCloseTo(8 * prize, 9);
    // At an open leaf with no cell, runWorth changes nothing.
    const open = fightOf("moths", STARTER_DECK);
    expect(value(open, fixture, 3)).toBeCloseTo(value(open), 9);
    // A point of prize money is what it buys of a common card at the game's own price (the chassis's dollar at a
    // tenth of a point of health, its common card at 50).
    expect(prize).toBeCloseTo((0.1 * 50) / fixture.content.economy.cardPrice.common, 9);
  });
});
