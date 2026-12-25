// Tools: the cards any train can use (content/cards/tools.ts). Each card's two sides as they read, with # for every
// number, and each new card played and ridden at both tiers, held to what the page said of it.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { TOOLS_CARDS } from "../../content/cards/tools.ts";
import { RATTLED, STRENGTH } from "../../content/foes.ts";
import type { TrainState } from "../../mechanics/types.ts";
import { SCALE_COUNTS } from "../../mechanics/types.ts";
import { endsAsSaid, playsAsSaid } from "../helpers/ahead.ts";
import { theCards } from "../helpers/cards.ts";
import type { Named } from "../helpers/plus.ts";
import { at, block, energy, foe, held, lay, riding, stand, still, tiers } from "../helpers/plus.ts";
import { edit, read, trainIn } from "../helpers/train-fixture.ts";

const FLAGGED = "exposed" as const;
const mark = (s: GameState, id: typeof FLAGGED | typeof RATTLED | typeof STRENGTH, i = 0): number => foe(s, i).statuses[id] ?? 0;
/** The fight with its foes at these healths. */
const healths = (s: GameState, ...hp: readonly number[]): GameState => edit(s, (es) => hp.forEach((n, i) => (es.enc.enemies[i]!.hp = n)), still);
const withTrain = (s: GameState, change: (t: TrainState) => void): GameState => edit(s, (_, t) => change(t), still);
const withMoney = (s: GameState, gold: number): GameState => edit(s, (es) => (es.run.gold = gold), still);
const ends = (s: GameState, payload = ""): GameState => endsAsSaid(still, s, payload).state;
const total = (s: GameState): number => read(s, still).enc.enemies.reduce((n, e) => n + e.hp, 0);
/** What the end of the turn, the next one's pass with it, takes from the foes. */
const takes = (s: GameState, payload = ""): number => total(s) - total(ends(s, payload));
/** What the foes take from her as the turn ends. */
const loses = (s: GameState): number => s.run.hp - ends(s).run.hp;
/** The cards a turn's first hand has here, and its energy. */
const [HAND, ENERGY] = [5, 3];

describe("the tools", () => {
  theCards(TOOLS_CARDS, {
    rivet_gun: {
      says: "Play: Deal # damage, and again for each card coupled this turn. Couple: Deal # damage. Whenever you couple another card, this carriage activates again.",
      grows: [SCALE_COUNTS.laid],
    },
    semaphore: { says: "Play: Flag a foe for # turns. Couple for #: Flag the foe your train aims at for # turn.", plus: "Play: Flag a foe for # turns. Couple for #: Flag every foe for # turn." },
    cattle_prod: {
      says: "Play: Deal # damage and Flag the foe for # turn. Couple: Deal # damage; # to a Flagged foe.",
      plus: "Play: Deal # damage and Flag the foe for # turns. Couple: Deal # damage; # to a Flagged foe.",
    },
    deja_moo: {
      says: "Play: Gain # Block. What a foe does this turn, it does again next turn. Couple: Each turn it does the Play line of the last card you played other than Déjà Moo.",
      plus: "Play: Gain # Block. What a foe does this turn, it does again for the next two turns. Couple: Each turn it does the Play lines of the last two cards you played other than Déjà Moo.",
    },
    rattle_the_rails: {
      says: "Play: Gain # Block and Rattle a foe for # turn. Couple: Rattle the foe your train aims at for # turn.",
      plus: "Play: Gain # Block and Rattle a foe for # turns. Couple: Rattle every foe for # turn.",
    },
    sand_the_rails: { says: "Play: Clear your Drag and gain # Block. Couple for #: Clear # Drag and gain # Block." },
    moving_violation: { says: "Play: Deal # damage; # to a foe that is going for one of your carriages. Couple: Deal # damage; # if a foe is going for a carriage." },
    cow_pie: { says: "Play: Deal # damage and Rattle the foe for # turn. Couple for #: The foes' first hit each turn deals # less." },
    full_freight: { says: "Play: Deal # damage; # if every carriage is loaded. Couple: Deal # damage; # if every carriage is loaded." },
    milk_it: {
      says: "Play: The next card you couple this turn does its Play line too. Couple for #: Each card you couple does its Play line too.",
      plus: "Play: The next two cards you couple this turn do their Play lines too. Couple for #: Each card you couple does its Play line too.",
    },
    axle_grease: {
      says: "Play: The next two cards you couple this turn cost nothing. Couple for #: The first card you couple each turn costs nothing.",
      plus: "Play: The next three cards you couple this turn cost nothing. Couple for #: The first two cards you couple each turn cost nothing.",
    },
    get_off_my_train: { says: "Play: Deal # damage and throw the foe off your carriage. Couple: Deal # damage to every foe aboard. Carriages with a foe aboard still activate." },
    buffalo_gun: { says: "Play: Deal # damage and Flag the foe for # turn. Couple: Deal # damage. It activates every other time." },
    buffalo_wings: { says: "Play: Deal # damage to every foe. Couple: Deal # damage to every foe. Whenever a foe falls, deal # damage to every other." },
    raise_the_steaks: {
      says: "Play: Gain # energy. Every foe gains # Strength. Couple for #: Gain # energy. Every foe gains # Strength.",
      plus: "Play: Gain # energy. Every foe gains # Strength. Couple for #: Gain # energy and draw a card. Every foe gains # Strength.",
    },
    train_robbery: { says: "While this is in your deck, gain # more money after each fight. Play: Deal # damage. Couple: Deal # damage." },
    youre_hired: { says: "Play: Deal # damage. If that fells a foe about to hit, it joins your train and deals that blow each time it activates. Couple: Deal # damage. Every foe that falls about to hit joins your train." },
    hired_hand: { says: "Play or couple: Deal damage equal to the blow this foe had for you.", plus: "Play for #, or couple for #: Deal damage equal to the blow this foe had for you." },
    tune_up: {
      says: "Play: Upgrade your two front carriages for this fight and draw a card. Couple: The carriages on either side work as if upgraded.",
      plus: "Play: Upgrade your three front carriages for this fight and draw a card. Couple: Every other carriage works as if upgraded.",
    },
    copycow: {
      says: "Play: Put a copy of your front carriage's card in your hand. It lasts only this fight. Couple: Does what the carriage ahead of it does.",
      plus: "Play: Put # copies of your front carriage's card in your hand. They last only this fight. Couple: Does what the carriage ahead of it does, twice.",
    },
    yardmaster: {
      says: "Play: Couple the top # cards of your draw pile on empty carriages. Couple: As your turn starts, couple the top card of your draw pile on an empty carriage.",
      plus: "Play: Couple the top # cards of your draw pile on empty carriages. Couple: As your turn starts, couple the top # cards of your draw pile on empty carriages.",
    },
    loading_dock: {
      says: "Play: Couple the rest of your hand on empty carriages. Each activates twice as it couples. Couple: Cards you couple activate three times as that turn ends.",
      plus: "Play: Couple the rest of your hand on empty carriages. Each activates twice as it couples. Couple: Cards you couple activate four times as that turn ends.",
    },
    all_change: {
      says: "Play: Your hand and your train change places. Couple: You may couple on a loaded carriage. The old card comes back to your hand and costs # less to play this turn.",
      plus: "Play: Your hand and your train change places. The cards you get cost # less to play this turn. Couple: You may couple on a loaded carriage. The old card comes back, free to play this turn.",
    },
    carry_on: {
      says: "Starts each fight coupled, with the top card of your draw pile ahead of it. Play: Draw # cards. Couple: Gain # Block. You keep your energy between turns.",
      plus: "Starts each fight coupled, with the top # cards of your draw pile ahead of it. Play: Draw # cards. Couple: Gain # Block. You keep your energy between turns.",
    },
    golden_calf: { says: "Play: Pay # money to deal # damage. Couple: Deal # damage for every # money you have.", grows: [SCALE_COUNTS.money] },
    high_steaks: {
      says: "Play: Lose # health. Draw # cards and gain # energy. Couple for #: Lose # health. Gain # energy and draw a card.",
      plus: "Play: Lose # health. Draw # cards and gain # energy. Couple for #: Lose # health. Gain # energy and draw # cards.",
    },
  });

  it("Cattle Prod: played, a hit and a Flag; coupled, it hits a Flagged foe harder", () => {
    // A Flagged foe takes half again. A Flag of 1 turn is gone by the next pass: a Highball meets it, and so does a card laid now.
    for (const [card, [hit, turns, whistle, pass]] of [["cattle_prod", [5, 1, 9, 2]], ["cattle_prod+", [7, 2, 13, 13]]] as const) {
      const { s, hand } = stand({ hand: [card], cars: [card] });
      const after = playsAsSaid(still, s, at(hand[0]!, foe(s)));
      expect([foe(s).hp - foe(after).hp, mark(after, FLAGGED)]).toEqual([hit, turns]);
      expect([takes(s), takes(after), takes(after, ":hb")]).toEqual([2, pass, whistle + pass]);
    }
  });

  it("Rattle the Rails: played, Block and a weaker foe; coupled, the foe the train aims at (every foe) is Rattled before it acts", () => {
    for (const [card, [gains, turns, both]] of [["rattle_the_rails", [5, 1, 0]], ["rattle_the_rails+", [8, 2, 1]]] as const) {
      const { s, hand } = stand({ hand: [card] });
      const after = playsAsSaid(still, s, at(hand[0]!, foe(s)));
      expect([block(after), mark(after, RATTLED)]).toEqual([gains, turns]);
      const rides = ends(stand({ cars: [card, "brace", "brace", "brace"], foes: "pair" }).s);
      expect([mark(rides, RATTLED, 0) + mark(rides, RATTLED, 1), mark(ends(rides), RATTLED, 0) + mark(ends(rides), RATTLED, 1)]).toEqual([1 + both, 1 + both]);
      const alone = ends(stand({ cars: [card, "brace"] }).s);
      // The Gang's 6 lands for 4.
      expect(loses(alone)).toBe(4);
    }
  });

  it("Release the Brakes: played, no Drag and Block; coupled, 1 Drag (2) goes each time it activates", () => {
    for (const [card, [gains, clears, each]] of [["sand_the_rails", [4, 1, 2]], ["sand_the_rails+", [7, 2, 3]]] as const) {
      const { s, hand } = stand({ hand: [card] });
      const after = playsAsSaid(still, withTrain(s, (t) => (t.drag = 3)), at(hand[0]!));
      expect([trainIn(after, still).drag, block(after)]).toEqual([0, gains]);
      const rides = withTrain(stand({ cars: [card, "brace", "brace", "brace", "brace"] }).s, (t) => (t.drag = 3));
      const next = ends(rides);
      expect([trainIn(next, still).drag, block(next)]).toEqual([3 - clears, each]);
    }
  });

  it("Moving Violation: it hits harder a foe that goes for a carriage; coupled, whichever foe goes for one", () => {
    for (const [card, [hit, more, rides]] of [["moving_violation", [7, 13, 6]], ["moving_violation+", [9, 18, 9]]] as const) {
      const { s, hand } = stand({ hand: [card], cars: ["brace", "brace", "brace"], flatcars: 5, foes: "pair" });
      const [gang, heeler] = [foe(s, 0), foe(s, 1)];
      expect(gang.hp - foe(playsAsSaid(still, s, at(hand[0]!, gang)), 0).hp).toBe(hit);
      expect(heeler.hp - foe(playsAsSaid(still, s, at(hand[0]!, heeler)), 1).hp).toBe(more);
      // Laid now, it activates while the Heeler goes for the back carriage, which it is: it is gone before the next pass.
      expect(takes(lay(s, hand[0]!, 4))).toBe(rides);
      expect(takes(stand({ cars: [card] }).s)).toBe(3);
    }
  });

  it("Cow Pie: played, a small hit and a Rattle; coupled, the first hit of the foes' turn is smaller and the next is whole", () => {
    for (const [card, [hit, less]] of tiers("cow_pie", [3, 4], [5, 7])) {
      const { s, hand } = stand({ hand: [card] });
      const after = playsAsSaid(still, s, at(hand[0]!, foe(s)));
      expect([foe(s).hp - foe(after).hp, mark(after, RATTLED)]).toEqual([hit, 1]);
      expect(loses(stand({ cars: [card] }).s)).toBe(9 - less);
      // The Heeler's 5 goes for the back carriage, which soaks up 3.
      const pair = stand({ cars: [card, "brace"], foes: "pair" }).s;
      expect(loses(pair)).toBe(9 - less + loses(stand({ cars: ["brace", "brace"], foes: "pair" }).s) - 9);
    }
  });

  it("Full Freight: a big hit, bigger with every carriage loaded, a Cinder's too, and with a card laid this very turn", () => {
    for (const [card, [hit, more, rides, full]] of [["full_freight", [12, 20, 5, 9]], ["full_freight+", [17, 28, 7, 13]]] as const) {
      const short = stand({ hand: [card, "cinder"], cars: [card], flatcars: 2 });
      expect([foe(short.s).hp - foe(playsAsSaid(still, short.s, at(short.hand[0]!, foe(short.s)))).hp, takes(short.s)]).toEqual([hit, rides]);
      const laid = lay(short.s, short.hand[1]!, 2);
      expect([foe(laid).hp - foe(playsAsSaid(still, laid, at(short.hand[0]!, foe(laid)))).hp, takes(laid)]).toEqual([more, full]);
    }
  });

  it("Axle Grease: played, the next two (three) lays are free; coupled, the first (the first two) of each turn", () => {
    for (const [card, [played, coupled]] of tiers("axle_grease", [2, 1], [3, 2])) {
      const hands: readonly Named[] = ["brace", "brace", "brace", "brace"];
      const free = (s: GameState, uids: readonly number[], from: number): number[] => uids.map((uid, i) => ((s = lay(s, uid, from + i)), energy(s)));
      const { s, hand } = stand({ hand: [card, ...hands], energy: 4, flatcars: 5 });
      const after = playsAsSaid(still, s, at(hand[0]!));
      expect(free(after, hand.slice(1), 1)).toEqual([0, 1, 2, 3].map((i) => 4 - Math.max(0, i + 1 - played)));
      const rides = stand({ hand: hands, cars: [card], energy: 4, flatcars: 5 });
      expect(free(rides.s, rides.hand, 2)).toEqual([0, 1, 2, 3].map((i) => 4 - Math.max(0, i + 1 - coupled)));
    }
  });

  it("Get Off My Train: played, a hit that throws the foe off its carriage; coupled, every foe aboard is hit and the carriage under it works", () => {
    for (const [card, [hit, each]] of tiers("get_off_my_train", [9, 4], [13, 7])) {
      const { s, hand } = stand({ hand: [card], cars: ["cattle_prod"] });
      const boarded = withTrain(s, (t) => (t.boarders = { 1: foe(s).uid as number }));
      expect(takes(boarded)).toBe(0);
      const after = playsAsSaid(still, boarded, at(hand[0]!, foe(s)));
      expect([foe(s).hp - foe(after).hp, trainIn(after, still).boarders, takes(after)]).toEqual([hit, {}, 2]);
      const rides = stand({ cars: ["cattle_prod", card] }).s;
      expect(takes(rides)).toBe(2);
      expect(takes(withTrain(rides, (t) => (t.boarders = { 1: foe(rides).uid as number })))).toBe(2 + each);
    }
  });

  it("Buffalo Gun: played, a big hit and a Flag; coupled, it hits every other pass, and a Highball loads it again", () => {
    for (const [card, [hit, rides_]] of tiers("buffalo_gun", [18, 13], [25, 19])) {
      const { s, hand } = stand({ hand: [card] });
      const after = playsAsSaid(still, s, at(hand[0]!, foe(s)));
      expect([foe(s).hp - foe(after).hp, mark(after, FLAGGED)]).toEqual([hit, 1]);
      // It hits in one pass, sits out the next and hits in the one after. The carriage behind it takes the Gang's Drag.
      const rides = stand({ cars: [card, "brace"] }).s;
      const one = ends(rides);
      const two = ends(one);
      expect([takes(rides), takes(one), takes(two)]).toEqual([rides_, 0, rides_]);
      expect(takes(one, ":hb")).toBe(rides_);
    }
  });

  it("Buffalo Wings: every foe is hit; coupled, a foe that falls hurts every other", () => {
    for (const [card, [hit, blast]] of tiers("buffalo_wings", [8, 12], [11, 18])) {
      const { s, hand } = stand({ hand: [card, "headbutt"], cars: [card, "brace"], foes: "pair" });
      const after = playsAsSaid(still, s, at(hand[0]!));
      expect([0, 1].map((i) => foe(s, i).hp - foe(after, i).hp)).toEqual([hit, hit]);
      const weak = healths(s, 75, 6);
      const felled = playsAsSaid(still, weak, at(hand[1]!, foe(weak, 1)));
      expect([read(felled, still).enc.enemies.length, 75 - foe(felled).hp]).toEqual([1, blast]);
      const dying = healths(s, 75, 2);
      expect(75 - foe(ends(dying)).hp).toBe(2 + blast);
    }
  });

  it("Raise the Steaks: energy, and every foe hits for 1 more, now and from the pass", () => {
    for (const [card, [gains, draws]] of tiers("raise_the_steaks", [3, 0], [4, 1])) {
      const { s, hand } = stand({ hand: [card], energy: 1, foes: "pair" });
      const after = playsAsSaid(still, s, at(hand[0]!));
      expect([energy(after), mark(after, STRENGTH, 0), mark(after, STRENGTH, 1)]).toEqual([1 + gains, 1, 1]);
      const rides = stand({ cars: [card] }).s;
      const next = ends(rides);
      expect([energy(next), held(next).length, mark(next, STRENGTH)]).toEqual([ENERGY + 2, HAND + draws, 1]);
    }
  });

  it("Train Robbery: a hit, played and coupled; and money after the fight, wherever the card is by then", () => {
    /** The money there is more of once the fight is won with one hit. */
    const pay = (o: Parameters<typeof stand>[0]): number => {
      const { s, hand } = stand({ ...o, hand: ["headbutt", ...(o.hand ?? [])] });
      const weak = healths(s, 1);
      const won = playsAsSaid(still, weak, at(hand[0]!, foe(weak)));
      expect(won.screen.screen).toBe("reward");
      return won.run.gold - weak.run.gold;
    };
    for (const [card, [hit, pays, each]] of [["train_robbery", [11, 1, 4]], ["train_robbery+", [15, 2, 6]]] as const) {
      const { s, hand } = stand({ hand: [card] });
      expect(foe(s).hp - foe(playsAsSaid(still, s, at(hand[0]!, foe(s)))).hp).toBe(hit);
      expect(takes(stand({ cars: [card] }).s)).toBe(each);
      const without = pay({});
      for (const where of [{ hand: [card] }, { cars: [card] }, { draw: [card] }]) expect(pay(where) - without, card).toBe(pays);
      expect(pay({ hand: [card], draw: [card] }) - without).toBe(2 * pays);
    }
  });

  it("Tune-Up: a carriage works as its upgraded side says, played for the fight and coupled while it rides beside them (anywhere)", () => {
    const [plain, better] = [3, 5];
    for (const [card, [played, coupled]] of tiers("tune_up", [2, 0], [3, 1])) {
      const cars: readonly Named[] = ["rivet_gun", "rivet_gun", "rivet_gun"];
      const { s, hand } = stand({ hand: [card], cars });
      const after = playsAsSaid(still, s, at(hand[0]!));
      expect([held(after).length, takes(s), takes(after)]).toEqual([1, 3 * plain, 3 * plain + played * (better - plain)]);
      const rides = stand({ cars: ["rivet_gun", card, "rivet_gun", "rivet_gun"] }).s;
      expect(takes(rides)).toBe(3 * plain + (2 + coupled) * (better - plain));
    }
  });

  it("Copycow: played, the front carriage's card is in the hand at its tier for this fight alone; coupled, it does what the carriage ahead does (twice)", () => {
    for (const [card, n] of tiers("copycow", 1, 2)) {
      const { s, hand } = stand({ hand: [card], cars: ["mail_car+", "brace"] });
      const after = playsAsSaid(still, s, at(hand[0]!));
      const deck = read(after, still).run.deck;
      const copies = Object.values(deck).filter((x) => held(after).includes(x.uid));
      expect(copies.map((x) => [x.card, x.tier])).toEqual(Array.from({ length: n }, () => ["mail_car", 1]));
      const rides = stand({ cars: ["buffalo_wings", card] }).s;
      expect(takes(rides)).toBe(2 + 2 * n);
      expect(takes(stand({ cars: [card] }).s)).toBe(0);
    }
  });

  it("Yardmaster: played, the top cards of the draw pile couple on the empty carriages; coupled, one (two) more as each turn starts", () => {
    for (const [card, [now, each]] of tiers("yardmaster", [3, 1], [5, 2])) {
      const { s, hand, draw } = stand({ hand: [card], draw: ["cattle_prod", "semaphore", "full_freight", "cinder", "semaphore"], flatcars: 5, energy: 2 });
      const after = playsAsSaid(still, s, at(hand[0]!));
      expect([riding(after), energy(after)]).toEqual([draw.slice(0, now), 1]);
      const rides = stand({ cars: [card], flatcars: 5 }).s;
      expect(riding(ends(rides))).toHaveLength(1 + each);
    }
  });

  it("Loading Dock: played, the hand couples from the front as far as there is room, each twice; coupled, a card laid activates three times (four) as it couples", () => {
    for (const [card, [now, each]] of tiers("loading_dock", [2, 3], [2, 4])) {
      const { s, hand } = stand({ hand: [card, "cattle_prod", "cattle_prod", "cinder"], flatcars: 3 });
      const after = playsAsSaid(still, s, at(hand[0]!));
      expect([riding(after), held(after), foe(s).hp - foe(after).hp]).toEqual([hand.slice(1, 4), [], 2 * 2 * now]);
      const rides = stand({ hand: ["cattle_prod"], cars: [card] });
      // As it couples, and once more in the pass that follows.
      expect(takes(lay(rides.s, rides.hand[0]!, 2))).toBe(2 * (each + 1));
    }
  });

  it("Golden Calf: played, 6 money for 30 damage (45), and nothing for less; coupled, 1 damage for every 5 (3) she has", () => {
    for (const [card, [hit, every]] of tiers("golden_calf", [30, 5], [45, 3])) {
      const { s, hand } = stand({ hand: [card], cars: [card], energy: 2 });
      const rich = withMoney(s, 26);
      const after = playsAsSaid(still, rich, at(hand[0]!, foe(rich)));
      expect([foe(rich).hp - foe(after).hp, after.run.gold, energy(after)]).toEqual([hit, 20, 1]);
      expect([takes(rich), takes(after), takes(withMoney(s, every - 1))]).toEqual([Math.floor(26 / every), Math.floor(20 / every), 0]);
    }
  });

  it("High Steaks: health for cards and energy, played and with each pass", () => {
    for (const [card, [draws, each]] of tiers("high_steaks", [3, 1], [5, 2])) {
      const { s, hand } = stand({ hand: [card], energy: 0 });
      const after = playsAsSaid(still, s, at(hand[0]!));
      expect([s.run.hp - after.run.hp, held(after).length, energy(after)]).toEqual([3, draws, 1]);
      const rides = stand({ cars: [card] }).s;
      const next = ends(rides);
      expect([energy(next), held(next).length, rides.run.hp - next.run.hp]).toEqual([ENERGY + 1, HAND + each, 9 + 1]);
    }
  });
});
