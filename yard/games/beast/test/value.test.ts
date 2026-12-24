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
import type { Kind, KindKey } from "../mechanics/cage/cards.ts";
import { KINDS, kindId } from "../mechanics/cage/cards.ts";
import { cage } from "../mechanics/cage/index.ts";
import { cageTuning } from "../mechanics/cage/tuning.ts";
import { BAR, FOE_HP, FOE_STANDS, barsHeld, cageValue, prizeWorth } from "../mechanics/cage/value.ts";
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

  it("LN38: the searching player frightens the last thing into the cage with the cage's value, and leaves it loose without it", () => {
    const priced = turnOf(fixture, lastMoth(fixture));
    expect(priced.keys).toContain(kindId("hello"));
    expect(read(priced.state).enc.waves[0]!.came).toBe(1);
    const unread = turnOf(blind, lastMoth(blind));
    expect(unread.keys).not.toContain(kindId("hello"));
    expect(read(unread.state, blind).enc.waves[0]!.came).toBe(0);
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
    // The moth in the cage on bars two over its push, the eyes loose, Hype 10: Go Viral's Loud makes the door cost its price
    // a bar short. A3 r1 (B1): Go Viral is Loud 4 at its base face, 2 bars short: the door costs 4, which the doubled Hype
    // a reader makes something of is worth more than, and which a deck with no reader pays for nothing but its noise.
    const loud = (KINDS.go_viral as Kind).base.loud;
    const at = (reader: KindKey) =>
      handOf(edit(fightOf("eyes", ["go_viral", reader, reader, "duck", "duck", "duck", "duck", "duck", "duck", "duck"]), (es, c) => {
        putIn(es, c, es.enc.enemies[1]!.uid);
        c.bars = THING.moth.push + loud - 2;
        c.hype = 10;
      }), "go_viral");
    expect(turnOf(fixture, at("unboxing")).keys).toEqual([kindId("go_viral"), "endTurn:hold"]);
    expect(turnOf(fixture, at("surprise")).keys).toEqual(["endTurn:press"]);
  });

  // A2 r1: the bars were worth half of every loose thing's push and nothing past it, so six bars stood for the Eyes two
  // from its nerve and the searching player left Put Up Bars in hand; and four bars a door would have left were worth
  // nothing, so it played Duck before the noise. Now each loose thing comes in with its chance (at half its nerve or
  // more surely, else a half), and the bars are worth what they hold on average.
  it("bars standing hold what the next hand brings in: a thing at half its nerve surely, any other at a half, nothing past all", () => {
    // The moth 4 from its nerve (half of 8: it comes in), the eyes untouched (a half), nothing in hand.
    const at = (bars: number) =>
      value(emptyHand(edit(fightOf("eyes", STARTER_DECK), (es, c) => {
        frighten(es, es.enc.enemies[1]!.uid, THING.moth.nerve - 4);
        c.bars = bars;
      })));
    expect(at(4) - at(0)).toBeCloseTo(4 * BAR, 9);
    expect(at(8) - at(0)).toBeCloseTo((0.5 * 4 + 0.5 * 8) * BAR, 9);
    expect(at(40) - at(0)).toBeCloseTo((0.5 * THING.moth.push + 0.5 * (THING.moth.push + THING.eyes.push)) * BAR, 9);
    expect(barsHeld(100, [{ push: 4, runs: 1 }, { push: 11, runs: 0.5 }])).toBeCloseTo(9.5, 9);
  });

  // LN354 (T5 r7; ask T5-leaf-after-end): the search reads the value after the turn's end and the things' turn, with the
  // hand discarded and the cage empty. Three terms priced a hand or a cage the turn's end had not judged, and no leaf
  // read them: the door as the turn's end would leave it, the Fright the hand could land, and the turn's Loud and
  // Star Power by the readers in hand. Each moved the value here before they went.
  it("LN354: the value reads no card in hand and no cage the turn's end has not judged", () => {
    const base = (hand: readonly KindKey[], f: (c: ReturnType<typeof cageIn>, es: ReturnType<typeof read>) => void = () => {}) =>
      edit(fightOf("eyes", [...hand, ...STARTER_DECK]), (es, c) => {
        frighten(es, es.enc.enemies[1]!.uid, THING.moth.nerve - 4);
        c.bars = 4;
        f(c, es);
        const p = es.enc.piles;
        const all = [...p.hand.map((h) => h.uid), ...p.window, ...p.unseen, ...p.discard];
        const want = hand.map((k) => all.find((u) => es.run.deck[u]!.card === kindId(k))!);
        p.hand = want.map((uid) => ({ uid, paired: false }));
        p.unseen = all.filter((u) => !want.includes(u));
        p.window = [];
        p.discard = [];
      });
    const none = value(emptyHand(base([])));
    // A hand that reaches the moth's nerve, and one of Echo under a Loud of 12 with Star Power down.
    expect(value(base(["surprise"]))).toBeCloseTo(none, 9);
    expect(value(base(["air_horn", "wall_of_sound"], (c) => {
      c.noise = 12;
      c.megaphone = 1;
    }))).toBeCloseTo(value(base(["air_horn", "wall_of_sound"])), 9);
    // Both things in a cage: the leaf never sees one, and the value does not price its door, held, shut or burst.
    const inCage = (bars: number) =>
      value(emptyHand(base([], (c, es) => {
        for (const e of es.enc.enemies) putIn(es, c, e.uid);
        c.bars = bars;
      })));
    expect(inCage(THING.moth.push + THING.eyes.push)).toBeCloseTo(inCage(0), 9);
  });

  it("who waits in the cage behind Foot in the Door is worth the cell the bars up will shut on it, more with one loose beside it, and less where they are short", () => {
    const at = (key: "eyes" | "moth", foot: boolean, bars: number) =>
      value(emptyHand(edit(fightOf(key, STARTER_DECK), (es, c) => {
        putIn(es, c, es.enc.enemies[0]!.uid);
        c.bars = bars;
        if (foot) c.fam = { ...c.fam, build: { ...c.fam?.build, ajar: true } } as NonNullable<typeof c.fam>;
      })));
    const push = THING.moth.push, alone = prizeWorth(read(fightOf("moth", STARTER_DECK), fixture));
    expect(at("moth", true, push) - at("moth", false, push)).toBeCloseTo(FOE_STANDS + alone, 9);
    expect(at("moth", true, push + 5)).toBeCloseTo(at("moth", true, push), 9);
    expect(at("moth", true, 0)).toBeLessThan(at("moth", true, push));
    const beside = (foot: boolean) => at("eyes", foot, THING.eyes.push);
    expect(beside(true) - beside(false)).toBeGreaterThan(FOE_STANDS + alone - BAR * THING.moth.push);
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

  // A2 r1: priced by the turns the room had left, a power fell as Fright landed, so the searching player under Make Some
  // Noise! left Hello, Everybody! in hand to keep the Eyes four nerve further from its cage.
  it("a power down is worth its whole while anything is loose, however near the room's end, and nothing once nothing is", () => {
    // The boss's room: the Counting Man and two moths, each untouched, or each one Fright from its nerve, or all caged.
    const at = (left: number | null, scaffold: boolean, caged = false) =>
      value(edit(fightOf("boss", STARTER_DECK), (es, c) => {
        for (const e of es.enc.enemies) {
          if (caged) putIn(es, c, e.uid);
          else if (left !== null) frighten(es, e.uid, e.maxHp - left);
        }
        c.powers.scaffold = scaffold ? 1 : 0;
      }));
    const whole = at(null, true) - at(null, false);
    expect(whole).toBeGreaterThan(0);
    expect(at(1, true) - at(1, false)).toBeCloseTo(whole, 9);
    expect(at(null, true, true) - at(null, false, true)).toBeCloseTo(0, 9);
  });

  it("Make Some Noise! down is worth nothing to a deck with no card of Loud 3 or more", () => {
    const at = (deck: readonly Entry[], amp: boolean) => value(edit(fightOf("boss", deck), (_es, c) => void (c.powers.amp = amp ? 1 : 0)));
    expect(at(STARTER_DECK, true) - at(STARTER_DECK, false)).toBeCloseTo(0, 9);
    const loud: readonly Entry[] = [...STARTER_DECK, "jump_scare"];
    expect(at(loud, true) - at(loud, false)).toBeGreaterThan(0);
  });

  it("a won fight's leaf carries the cells' prize money, by the square of their heads, and only that is multiplied by runWorth", () => {
    const won = (cells: readonly (readonly ("safe" | "euclid" | "keter")[])[]) =>
      edit(fightOf("moth", STARTER_DECK), (es, c) => {
        c.cells = cells.map((classes) => ({ heads: classes.length, kinds: [], classes: [...classes], row: 0, hundred: false }));
        es.enc.enemies = [];
        es.enc.outcome = "victory";
      });
    const prize = prizeWorth(read(won([])));
    // Cells of 3, 1 and 1 pay 11, the synthesis's own example (20.2).
    const s = won([["safe", "safe", "safe"], ["safe"], ["safe"]]);
    expect(value(s)).toBeCloseTo(11 * prize, 9);
    expect(value(s, fixture, 3)).toBeCloseTo(33 * prize, 9);
    // At an open leaf with no cell, runWorth changes nothing.
    const open = fightOf("moths", STARTER_DECK);
    expect(value(open, fixture, 3)).toBeCloseTo(value(open), 9);
    // A point of prize money is what it buys of a common card at the game's own price (the chassis's dollar at a
    // tenth of a point of health, its common card at 50).
    expect(prize).toBeCloseTo((0.1 * 50) / fixture.content.economy.cardPrice.common, 9);
  });
});
