// Works: carriages that activate again (content/cards/works.ts). Each card's two sides as they read, with # for every number.

import { describe, expect, it } from "vitest";
import { WORKS_CARDS } from "../../content/cards/works.ts";
import { SCALE_COUNTS } from "../../mechanics/types.ts";
import type { After, Ride } from "../helpers/card-fights.ts";
import { companyOf, end, order, playCard, ride } from "../helpers/card-fights.ts";
import { theCards } from "../helpers/cards.ts";

describe("the Works' cards", () => {
  theCards(WORKS_CARDS, {
    trip_hammer: {
      says: "Play: Deal # damage, twice if a carriage has repeated this turn. Couple: Deal # damage. The first card you play each turn activates this carriage again.",
      plus: "Play: Deal # damage, twice if a carriage has repeated this turn. Couple: Deal # damage. The first two cards you play each turn activate this carriage once each.",
      grows: [SCALE_COUNTS.cardsPlayed],
    },
    double_shift: {
      says: "Play: Activate your back carriage. Couple: Activate the preceding carriage again.",
      plus: "Play: Activate your back carriage twice. Couple: Activate the preceding carriage twice more.",
    },
    coupling_rod: {
      says: "Play: Swap your front and back carriages and activate both. Couple: Swap two carriages. Activate both.",
      plus: "Play: Swap your front and back carriages and activate both, then the front one again. Couple: Swap two carriages. Activate both, then the one ahead again.",
    },
    flywheel: { says: "Play: Deal # damage, plus # for each repeat this turn. Couple: Deal # damage for each new repeat this turn.", grows: [SCALE_COUNTS.repeats] },
    ratchet: { says: "Play: Deal # damage. Your front carriage activates. Couple: Whenever a carriage repeats, deal # damage." },
    moove_over: {
      says: "Play: Gain # Block. You can move your carriages this turn. Couple: You can move your carriages. The first you move each turn activates.",
      plus: "Play: Gain # Block. You can move your carriages this turn, and the first you move activates. Couple: You can move your carriages. The first two you move each turn activate.",
    },
    switchback: { says: "Play: Gain # Block. Swap your front and back carriages. Couple: Gain # Block, plus # for each time it has repeated this turn.", grows: [SCALE_COUNTS.repeats] },
    governor: {
      says: "Play: Draw # cards, plus # for each repeat this turn. Couple: The first repeat each turn gives you # energy.",
      plus: "Play: Draw # cards, plus # for each repeat this turn. Couple: The first repeat each turn gives you # energy and draws you a card.",
      grows: [SCALE_COUNTS.repeats],
    },
    overtime: {
      says: "Play: Your two front carriages activate. Couple: At the end of your turn, the carriage ahead activates.",
      plus: "Play: Your three front carriages activate. Couple: At the end of your turn, the carriage ahead activates twice.",
    },
    friction: { says: "Play: Deal # damage. Generate # Heat for each repeat this turn. Couple: Deal # damage. Whenever a carriage repeats, generate # Heat.", grows: [SCALE_COUNTS.repeats] },
    crankshaft: { says: "Play: Deal # damage. Double it for each time your front carriage has repeated this turn. Couple: Deal # damage. Double it for each time it has repeated this turn.", grows: [SCALE_COUNTS.repeats] },
    double_header: { says: "Play: Every carriage activates twice. Couple: Every carriage ahead of it activates again." },
    look_no_hooves: {
      says: "Play: Next turn you draw no hand, and your train activates four times. Couple: You draw a hand only after a Highball. As each turn starts, your train activates three times.",
      plus: "Play: Next turn you draw no hand, and your train activates six times. Couple: You draw a hand only after a Highball. As each turn starts, your train activates four times.",
    },
    asleep_at_the_switch: {
      says: "Play: For two turns, every carriage activates as your turn ends. Couple: Every carriage activates as your turn ends, unless you've played a card.",
      plus: "Play: For three turns, every carriage activates as your turn ends. Couple: Every carriage activates as your turn ends, unless you've played two cards.",
    },
    perpetual_mootion: { says: "Play: Draw a card for each loaded carriage. Couple: Whenever a carriage repeats, draw a card.", plus: "Play: Draw a card for each loaded carriage. Couple for #: Whenever a carriage repeats, draw a card.", grows: [SCALE_COUNTS.cars] },
  });

  /** A turn in which that many carriages have repeated. */
  const repeats = (n: number): Pick<Ride, "was"> => ({ was: (t) => void (t.turn.count.repeat = n) });

  it("Ratchet: damage, and the front carriage activates; coupled, damage for every repeat", () => {
    expect(playCard(ride({ hand: ["ratchet"], cars: ["coal_shovel", "headbutt"] }), 0, 1)).toMatchObject({ dealt: 6, heat: 3 });
    expect(playCard(ride({ hand: ["ratchet+"], cars: ["headbutt"] }), 0, 1).dealt).toBe(9 + 2);
    expect(end(ride({ cars: ["ratchet", "coal_shovel", "double_shift"] })).dealt).toBe(5);
    expect(end(ride({ cars: ["ratchet+", "coal_shovel", "double_shift", "double_shift"] })).dealt).toBe(3 * 7);
    // A Highball after the turn's pass: every carriage of the four repeats, the Double Shift's own two times over.
    const train = end(ride({ cars: ["coal_shovel", "coal_shovel", "coal_shovel", "ratchet"] }));
    expect(end(train, ":hb").dealt).toBe(4 * 5);
  });

  it("Switchback: Block, and the front and back carriages change places; coupled, Block that grows as it repeats", () => {
    const f = playCard(ride({ hand: ["switchback"], cars: ["headbutt", "brace", "coal_shovel"] }), 0);
    expect([f.block, order(f).slice(0, 3)]).toEqual([7, [3, 2, 1]]);
    expect(playCard(ride({ hand: ["switchback+"] }), 0).block).toBe(10);
    expect(end(ride({ cars: ["switchback"] })).block).toBe(2);
    expect(end(ride({ cars: ["switchback", "double_shift"] })).block).toBe(2 + 4);
    expect(end(ride({ cars: ["switchback+", "double_shift"] })).block).toBe(3 + 6);
  });

  it("Flywheel: coupled, each repeat pays it once, however often it activates", () => {
    expect(end(ride({ cars: ["headbutt", "double_shift", "flywheel"] })).dealt).toBe(2 * 2 + 5 * 1);
    // Activated twice more from behind, it has only its own repeat to pay for each time: the Headbutt's is spent.
    expect(end(ride({ cars: ["headbutt", "double_shift", "flywheel", "double_shift+"] })).dealt).toBe(2 * 2 + 5 * 1 + 5 * 1 + 5 * 1);
  });

  it("Governor: two cards and one for each repeat; coupled, the turn's first repeat pays", () => {
    expect(playCard(ride({ hand: ["governor"], ...repeats(2) }), 0).cards).toBe(4);
    expect(playCard(ride({ hand: ["governor+"], ...repeats(2) }), 0).cards).toBe(5);
    expect(end(ride({ cars: ["headbutt", "double_shift", "double_shift", "governor"] }))).toMatchObject({ energy: 4, cards: 5 });
    expect(end(ride({ cars: ["headbutt", "double_shift", "double_shift", "governor+"] }))).toMatchObject({ energy: 4, cards: 6 });
    expect(end(ride({ cars: ["headbutt", "governor"] })).energy).toBe(3);
  });

  it("Overtime: the two or three front carriages activate; coupled, the carriage ahead works as the turn ends, in time for the foes", () => {
    const cars = ["headbutt", "headbutt", "headbutt", "headbutt"] as const;
    expect(playCard(ride({ hand: ["overtime"], cars }), 0).dealt).toBe(4);
    expect(playCard(ride({ hand: ["overtime+"], cars }), 0).dealt).toBe(6);
    expect(end(ride({ cars: ["headbutt", "overtime"] })).dealt).toBe(2 + 2);
    expect(end(ride({ cars: ["headbutt", "overtime+"] })).dealt).toBe(2 * 2 + 2);
    // The foe's 1 meets a Brace's Block, where a pass's Block would be gone before it.
    expect([end(ride({ cars: ["brace", "overtime"] })).lost, end(ride({ cars: ["brace", "headbutt"] })).lost]).toEqual([0, 1]);
  });

  it("Friction: damage, and Heat for the repeats so far; coupled, damage, and the same Heat at every repeat", () => {
    expect(playCard(ride({ hand: ["friction"], ...repeats(3) }), 0, 1)).toMatchObject({ dealt: 7, heat: 3 * 3 });
    expect(playCard(ride({ hand: ["friction+"], ...repeats(3) }), 0, 1)).toMatchObject({ dealt: 10, heat: 3 * 4 });
    expect(end(ride({ cars: ["headbutt", "double_shift", "friction"] }))).toMatchObject({ dealt: 2 + 2 + 2, heat: 4 });
    // The Headbutt's second and third time, and the first Double Shift's second.
    expect(end(ride({ cars: ["headbutt", "double_shift", "double_shift", "friction"] })).heat).toBe(3 * 4);
    expect(end(ride({ cars: ["headbutt", "double_shift", "double_shift", "friction+"] })).heat).toBe(3 * 6);
  });

  it("Crankshaft: damage that doubles for each repeat of the front carriage; coupled, for each of its own", () => {
    const cranked = (card: "crankshaft" | "crankshaft+") => playCard(ride({ hand: [card], cars: ["brace", "headbutt"], was: (t, cars) => void (t.turn.acted = { [cars[0]!]: 3, [cars[1]!]: 1 }) }), 0, 1).dealt;
    expect([cranked("crankshaft"), cranked("crankshaft+")]).toEqual([4 * 4, 6 * 4]);
    expect(end(ride({ cars: ["crankshaft", "double_shift"] })).dealt).toBe(2 + 4);
    expect(end(ride({ cars: ["crankshaft+", "double_shift", "double_shift"] })).dealt).toBe(4 + 8 + 16);
  });

  it("Double-Header: every carriage activates twice; coupled, every one ahead of it does again; better, it costs 1 less", () => {
    const cars = ["headbutt", "headbutt", "coal_shovel"] as const;
    expect(playCard(ride({ hand: ["double_header"], cars, energy: 3 }), 0)).toMatchObject({ dealt: 8, heat: 6, energy: 0 });
    expect(playCard(ride({ hand: ["double_header+"], cars, energy: 3 }), 0)).toMatchObject({ dealt: 8, heat: 6, energy: 1 });
    for (const header of ["double_header", "double_header+"] as const) expect(end(ride({ cars: ["headbutt", "headbutt", header, "headbutt"] })).dealt).toBe(4 + 4 + 2);
  });

  it("Perpetual Mootion: a card for each carriage; coupled, a card for every repeat, a Highball's in the next hand; better, it costs 1 less", () => {
    const cars = ["headbutt", "headbutt", "headbutt"] as const;
    expect(playCard(ride({ hand: ["perpetual_mootion"], cars, energy: 3 }), 0)).toMatchObject({ cards: 3, energy: 2 });
    expect(playCard(ride({ hand: ["perpetual_mootion+"], cars, energy: 3 }), 0)).toMatchObject({ cards: 3, energy: 3 });
    for (const mootion of ["perpetual_mootion", "perpetual_mootion+"] as const) {
      const f = end(ride({ cars: ["headbutt", "double_shift", mootion] }));
      expect(f.cards).toBe(6);
      // Three carriages repeat in the Highball, and the Double Shift works the first once more; then the next pass's one.
      expect(end(f, ":hb").cards).toBe(5 + 4 + 1);
    }
  });

  it("Asleep at the Switch: the whole train again as the next turns end; coupled, as one ends in which no card was played, or one at the most", () => {
    for (const [card, times] of [["asleep_at_the_switch", 2], ["asleep_at_the_switch+", 3]] as const) {
      const f = playCard(ride({ hand: [card], cars: ["headbutt", "headbutt"], energy: 3 }), 0);
      const turns = [f, end(f)];
      for (let i = 0; i < times; i++) turns.push(end(turns.at(-1)!));
      // Two carriages, 2 each: as the turn ends and in the next one's pass, then the pass alone.
      expect([f.energy, turns.slice(1).map((x) => x.dealt)]).toEqual([1, [...Array.from({ length: times }, () => 8), 4]]);
    }
    const idle = (card: "asleep_at_the_switch" | "asleep_at_the_switch+", played: number): number => {
      let f: After = playCard(ride({ hand: ["brace", "brace", "brace"], cars: ["headbutt", card] }), 0);
      if (played === 0) return end(ride({ hand: ["brace"], cars: ["headbutt", card] })).dealt;
      for (let i = 1; i < played; i++) f = playCard(f, i);
      return end(f).dealt;
    };
    expect([idle("asleep_at_the_switch", 0), idle("asleep_at_the_switch", 1)]).toEqual([4, 2]);
    expect([idle("asleep_at_the_switch+", 0), idle("asleep_at_the_switch+", 1), idle("asleep_at_the_switch+", 2)]).toEqual([4, 4, 2]);
    // A card laid is not a card played.
    expect(end(ride({ hand: ["brace"], cars: ["headbutt", "asleep_at_the_switch"] }), "", { 0: 3 }).dealt).toBe(4);
  });

  it.each([
    ["asleep_at_the_switch", ["headbutt", "coal_shovel"], ["double_shift"]],
    ["ratchet", ["headbutt"], ["double_shift"]],
    ["switchback", ["double_shift"], ["double_shift", "brace"]],
    ["governor", ["headbutt", "double_shift"], ["mail_car"]],
    ["overtime", ["brace", "headbutt"], ["double_shift"]],
    ["friction", ["headbutt", "double_shift", "double_shift"], ["steam_hammer"]],
    ["crankshaft", [], ["double_shift", "double_shift"]],
    ["double_header", ["headbutt", "coal_shovel", "double_shift"], ["ratchet"]],
    ["perpetual_mootion", ["headbutt", "double_shift"], ["whistle_stop"]],
  ] as const)("%s does what the page says it will in any company", (card, ahead, behind) => {
    for (const c of [card, `${card}+`] as const) companyOf(c, ahead, behind, { heat: 4, foes: 2 });
  });
});
