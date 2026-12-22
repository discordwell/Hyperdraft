// Dining Car: cards drawn, held and played (content/cards/dining.ts). Each card's two sides as they read, with # for every
// number, and each new card played and ridden at both tiers, held to what the page said of it.

import { describe, expect, it } from "vitest";
import { DINING_CARDS } from "../../content/cards/dining.ts";
import { SCALE_COUNTS } from "../../mechanics/types.ts";
import { endsAsSaid, playsAsSaid } from "../helpers/ahead.ts";
import { theCards } from "../helpers/cards.ts";
import { inHand } from "../helpers/own-cards.ts";
import type { Named } from "../helpers/plus.ts";
import { at, block, energy, foe, heat, held, lay, stand, still, tiers } from "../helpers/plus.ts";
import { trainIn } from "../helpers/train-fixture.ts";

describe("the Dining Car's cards", () => {
  theCards(DINING_CARDS, {
    mail_car: { says: "Play: Draw # cards. Couple: Draw a card.", plus: "Play: Draw # cards. Couple: Draw # cards." },
    salvage_crew: {
      says: "Play: Draw a card, and one more for each carriage that dealt damage in the last pass. Couple: Whenever a carriage deals damage, draw a card.",
      plus: "Play: Draw # cards, and one more for each carriage that dealt damage in the last pass. Couple: Whenever a carriage deals damage, draw a card and gain # Block.",
      grows: [SCALE_COUNTS.hits],
    },
    dining_car: {
      says: "Play: Draw a card. Gain # energy for every # cards you've drawn this turn. Couple: Whenever you draw your third card this turn, gain # energy.",
      plus: "Play: Draw # cards. Gain # energy for every # cards you've drawn this turn. Couple: Whenever you draw your third or ninth card this turn, gain # energy.",
      grows: [SCALE_COUNTS.drawn],
    },
    whistle_stop: { says: "Play: Deal # damage for each card drawn this turn past your hand. Couple: Deal # damage for each card drawn this turn past your hand.", grows: [SCALE_COUNTS.drawnPast] },
    kitchen_car: { says: "Play: Deal # damage for each card you've played this turn. Couple: Whenever you play a card, deal # damage.", grows: [SCALE_COUNTS.cardsPlayed] },
    milk_run: { says: "Play: Deal # damage and draw a card. Couple: Deal # damage; # if you've drawn past your hand this turn." },
    graze: {
      says: "Play: Gain # Block. The next card you play this turn costs # less. Couple: Every third card you play in a turn, gain # Block.",
      plus: "Play: Gain # Block. The next card you play this turn costs # less. Couple: Every second card you play in a turn, gain # Block.",
      grows: [SCALE_COUNTS.cardsPlayed],
    },
    hot_lunch: { says: "Play: Draw # cards and gain # Heat. Couple: Whenever you draw a card past your hand, generate # Heat.", grows: [SCALE_COUNTS.drawnPast] },
    chew_the_cud: {
      says: "Play: Draw a card now and # more next turn. Couple: At the end of your turn, each energy you have left draws you a card next turn.",
      plus: "Play: Draw a card now and # more next turn. Couple: At the end of your turn, each energy you have left draws you # cards next turn.",
      grows: [SCALE_COUNTS.energy],
    },
    ticket_punch: { says: "Play: Deal # damage for each other card in your hand. Couple: Deal # damage for each card in your hand.", grows: [SCALE_COUNTS.hand] },
    dine_and_dash: { says: "Play: Gain # energy. Lose # health. Couple for #: You can play cards you can't pay for. Lose # health for each energy you're short." },
    porter: { says: "Play: Draw until you hold # cards. Couple: Whenever you draw a card past your hand, gain # Block.", grows: [SCALE_COUNTS.drawnPast] },
    greener_grass: {
      says: "Play: Discard your hand. Draw that many cards and # more. Couple: If you hold a Cinder, discard it and draw a card.",
      plus: "Play: Discard your hand. Draw that many cards and # more. Couple: If you hold a Cinder, discard it and draw # cards.",
      grows: [SCALE_COUNTS.hand],
    },
    return_ticket: {
      says: "Play: The next card you play this turn that costs energy comes back to your hand. Couple for #: Your next turn starts with the last card you played back in your hand.",
      plus: "Play: The next card you play this turn that costs energy comes back to your hand and costs # less. Couple for #: Your next turn starts with the last two cards you played back in your hand.",
    },
    all_aboard: {
      says: "Play: Draw # cards. Laying a card costs nothing for the rest of this turn. Couple: Whenever you couple a card, draw a card.",
      plus: "Play: Draw # cards. Laying a card costs nothing for the rest of this turn. Couple: Whenever you couple a card, draw # cards.",
      grows: [SCALE_COUNTS.laid],
    },
    baggage_car: { says: "Play: Draw # cards. You keep your hand at the end of this turn. Couple: You keep your hand at the end of each turn." },
    gravy_train: { says: "Play: Gain # energy. Couple: Whenever you shuffle your deck, gain # energy." },
    round_trip: {
      says: "Play: Shuffle your discard pile into your draw pile. Draw # cards. Couple: Whenever you shuffle your deck, every other carriage activates.",
      plus: "Play: Shuffle your discard pile into your draw pile. Draw # cards. Couple: Whenever you shuffle your deck, every other carriage activates twice.",
    },
  });

  /** The cards a turn's first hand has here. */
  const HAND = 5;

  it("Milk Run: played, a hit and a card; coupled, it hits harder behind a carriage that draws, and not ahead of one", () => {
    for (const [card, [hit, more]] of tiers("milk_run", [8, 9], [11, 13])) {
      const { s, hand } = stand({ hand: [card] });
      const after = playsAsSaid(still, s, at(hand[0]!, foe(s)));
      expect([foe(s).hp - foe(after).hp, held(after).length]).toEqual([hit, 1]);
      const rides = (cars: readonly Named[]): number => {
        const { s: from } = stand({ cars });
        return foe(from).hp - foe(endsAsSaid(still, from).state).hp;
      };
      expect([rides(["mail_car", card]), rides([card, "mail_car"]), rides([card])]).toEqual([more, 3, 3]);
    }
  });

  it("Graze: played, Block and a cheaper card after it; coupled, Block for every third card played (every second)", () => {
    for (const [card, n, blocks] of [["graze", 5, [0, 0, 8, 8, 8]], ["graze+", 8, [0, 8, 8, 16, 16]]] as const) {
      const { s, hand } = stand({ hand: [card, "steam_hammer"], energy: 2 });
      const after = playsAsSaid(still, s, at(hand[0]!));
      expect([block(after), inHand(still, after, hand[1]!).cost]).toEqual([n, 0]);
      const free = stand({ hand: ["sand_the_rails", "semaphore", "cow_pie", "semaphore", "semaphore"], cars: [card] });
      let now = free.s;
      const past = free.hand.map((uid, i) => {
        now = playsAsSaid(still, now, at(uid, i === 0 ? undefined : foe(now)));
        // Sand the Rails gains 4 of its own.
        return block(now) - 4;
      });
      expect(past).toEqual(blocks);
    }
  });

  it("Hot Lunch: played, two cards and Heat; coupled, Heat for each card drawn past the hand, by a card played or by a carriage", () => {
    for (const [card, [gains, each]] of tiers("hot_lunch", [3, 1], [6, 2])) {
      const { s, hand } = stand({ hand: [card] });
      const after = playsAsSaid(still, s, at(hand[0]!));
      expect([held(after).length, heat(after)]).toEqual([2, gains]);
      const riding = stand({ hand: ["mail_car"], cars: [card, "mail_car"] });
      expect([heat(playsAsSaid(still, riding.s, at(riding.hand[0]!))), heat(endsAsSaid(still, riding.s).state)]).toEqual([2 * each, each]);
    }
  });

  it("Chew the Cud: played, a card now and more in the next hand; coupled, energy left at the turn's end becomes cards in it", () => {
    for (const [card, [later, each]] of tiers("chew_the_cud", [3, 1], [4, 2])) {
      const { s, hand } = stand({ hand: [card] });
      const after = playsAsSaid(still, s, at(hand[0]!));
      expect([held(after).length, held(endsAsSaid(still, after).state).length]).toEqual([1, HAND + later]);
      const { s: rides } = stand({ cars: [card], energy: 2 });
      expect(held(endsAsSaid(still, rides).state)).toHaveLength(HAND + 2 * each);
      // A Highball spends it.
      expect(held(endsAsSaid(still, rides, ":hb").state)).toHaveLength(HAND);
    }
  });

  it("Ticket Punch: a hit for each other card in the hand, a Cinder among them; coupled, for each card of the hand the turn starts with", () => {
    for (const [card, [each, rides]] of tiers("ticket_punch", [3, 1], [4, 2])) {
      const { s, hand } = stand({ hand: [card, "brace", "brace", "cinder"] });
      expect(foe(s).hp - foe(playsAsSaid(still, s, at(hand[0]!, foe(s)))).hp).toBe(3 * each);
      const { s: from } = stand({ cars: [card] });
      expect(foe(from).hp - foe(endsAsSaid(still, from).state).hp).toBe(HAND * rides);
    }
  });

  it("Dine and Dash: played, energy for 4 health; coupled, a card she can't pay for takes health for each energy short", () => {
    for (const [card, [gains, each]] of tiers("dine_and_dash", [2, 3], [3, 2])) {
      const { s, hand } = stand({ hand: [card], energy: 0 });
      const after = playsAsSaid(still, s, at(hand[0]!));
      expect([energy(after), s.run.hp - after.run.hp]).toEqual([gains, 4]);
      const owing = stand({ hand: ["full_freight"], cars: [card], energy: 0 });
      const paid = playsAsSaid(still, owing.s, at(owing.hand[0]!, foe(owing.s)));
      expect([owing.s.run.hp - paid.run.hp, foe(owing.s).hp - foe(paid).hp]).toEqual([2 * each, 12]);
    }
  });

  it("Porter: played, the hand is filled to 6 (8); coupled, Block for each card drawn past the hand", () => {
    for (const [card, [fills, each]] of tiers("porter", [6, 3], [8, 4])) {
      const { s, hand } = stand({ hand: [card, "brace", "brace"] });
      expect(held(playsAsSaid(still, s, at(hand[0]!)))).toHaveLength(fills);
      const riding = stand({ hand: ["mail_car"], cars: [card] });
      expect(block(playsAsSaid(still, riding.s, at(riding.hand[0]!)))).toBe(2 * each);
    }
  });

  it("Greener Grass: played, the hand for as many cards and more; coupled, a Cinder for cards, and that one does not burn", () => {
    for (const [card, [more, each]] of tiers("greener_grass", [2, 1], [4, 2])) {
      const { s, hand } = stand({ hand: [card, "brace", "cinder"] });
      const after = playsAsSaid(still, s, at(hand[0]!));
      expect([held(after).length, held(after).some((uid) => hand.includes(uid as never))]).toEqual([2 + more, false]);
      const { s: rides } = stand({ hand: ["cinder"], cars: [card] });
      const { said } = endsAsSaid(still, rides, ":hb");
      expect([said.next.draw, said.burned]).toEqual([each, 0]);
    }
  });

  it("Return Ticket: played, the next card that cost energy is back in the hand (for 1 less); coupled, the last card (two) played is in the next hand", () => {
    for (const [card, cost, n] of [["return_ticket", 2, 1], ["return_ticket+", 1, 2]] as const) {
      const { s, hand } = stand({ hand: [card, "semaphore", "full_freight"], energy: 3 });
      let now = playsAsSaid(still, s, at(hand[0]!));
      now = playsAsSaid(still, now, at(hand[1]!, foe(now)));
      now = playsAsSaid(still, now, at(hand[2]!, foe(now)));
      expect([held(now), inHand(still, now, hand[2]!).cost]).toEqual([[hand[2]], cost]);
      const riding = stand({ hand: ["headbutt", "headbutt", "headbutt"], cars: [card], energy: 3 });
      now = riding.s;
      for (const uid of riding.hand) now = playsAsSaid(still, now, at(uid, foe(now)));
      const next = held(endsAsSaid(still, now).state);
      expect([riding.hand.map((uid) => next.includes(uid)), next.length]).toEqual([[false, n === 2, true], HAND + n]);
    }
  });

  it("All Aboard!: played, cards, and every lay after it is free; coupled, each card that couples draws for the next hand, itself too", () => {
    for (const [card, [draws, each]] of tiers("all_aboard", [4, 1], [6, 2])) {
      const { s, hand } = stand({ hand: [card], energy: 2 });
      let now = playsAsSaid(still, s, at(hand[0]!));
      expect(held(now)).toHaveLength(draws);
      for (const [i, uid] of held(now).slice(0, 3).entries()) now = lay(now, uid, i + 1);
      expect([energy(now), held(now).length]).toEqual([0, draws - 3]);
      const rides = stand({ hand: ["brace", "brace"], cars: [card] });
      const laid = lay(lay(rides.s, rides.hand[0]!, 2), rides.hand[1]!, 3);
      expect(held(endsAsSaid(still, laid).state)).toHaveLength(HAND + 2 * each);
      const own = stand({ hand: [card], energy: 3 });
      expect(held(endsAsSaid(still, lay(own.s, own.hand[0]!, 1)).state)).toHaveLength(HAND + each);
    }
  });

  it("Baggage Car: played, cards, and the hand stays this once; coupled, it stays every turn, and the next draw comes on top of it", () => {
    for (const [card, drawn] of tiers("baggage_car", 3, 4)) {
      const { s, hand } = stand({ hand: [card, "brace"], energy: 3 });
      const after = playsAsSaid(still, s, at(hand[0]!));
      expect([held(after).length, energy(after)]).toEqual([1 + drawn, 2]);
      const next = endsAsSaid(still, after).state;
      expect([held(next).length, held(next).includes(hand[1]!)]).toEqual([HAND + 1 + drawn, true]);
      expect(held(endsAsSaid(still, next).state)).toHaveLength(HAND);
      const riding = stand({ hand: ["brace", "brace"], cars: [card] });
      const kept = endsAsSaid(still, riding.s).state;
      expect(riding.hand.every((uid) => held(kept).includes(uid))).toBe(true);
      expect(riding.hand.every((uid) => held(endsAsSaid(still, kept).state).includes(uid))).toBe(true);
    }
  });

  it("Gravy Train: played, energy; coupled, energy each time the deck is shuffled, by the turn's draw or by a card", () => {
    for (const [card, gains] of tiers("gravy_train", 2, 3)) {
      const { s, hand } = stand({ hand: [card], energy: 1 });
      expect(energy(playsAsSaid(still, s, at(hand[0]!)))).toBe(gains);
      const riding = stand({ hand: ["brace", "round_trip"], cars: [card], energy: 3 });
      const one = playsAsSaid(still, riding.s, at(riding.hand[0]!));
      expect(energy(playsAsSaid(still, one, at(riding.hand[1]!)))).toBe(1 + gains);
    }
  });

  it("Round Trip: played, the discard pile is drawn from again; coupled, every other carriage activates (twice) each time the deck is shuffled, and it does not activate itself", () => {
    for (const [card, [draws, times]] of tiers("round_trip", [3, 1], [5, 2])) {
      const { s, hand } = stand({ hand: ["brace", card] });
      const spent = playsAsSaid(still, s, at(hand[0]!));
      expect(held(playsAsSaid(still, spent, at(hand[1]!)))).toHaveLength(draws);
      const riding = stand({ hand: ["brace", "greener_grass", "round_trip"], cars: [card, "cattle_prod", "mail_car"], energy: 3 });
      const one = playsAsSaid(still, riding.s, at(riding.hand[0]!));
      const round = playsAsSaid(still, one, at(riding.hand[2]!));
      expect(foe(one).hp - foe(round).hp).toBe(2 * times);
      expect(trainIn(round, still).turn.acted[String(riding.cars[0])] ?? 0).toBe(0);
      expect(riding.cars.slice(1).map((uid) => trainIn(round, still).turn.acted[String(uid)])).toEqual([times, times]);
    }
  });
});
