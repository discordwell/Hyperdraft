// The hand and the purse (mechanics/train/family/hand.ts), and what a foe takes of them (foe-words/toll.ts). Each rule
// stands on a card of the test's own, with the sides GROW gives a card that has it, and wherever a turn ends or a card is
// played, what the page said of it is held to what it did (helpers/ahead.ts).

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "../../../../packages/core/src/index.ts";
import { createCard, gainPlace, legalAction } from "../../../../packages/core/src/index.ts";
import { hit, move, onCar, word } from "../../content/foes/rows.ts";
import type { FoeRows, Move } from "../../content/foes/rows.ts";
import { CINDER, STARTER } from "../../content/keys.ts";
import type { Act, TrainState } from "../../mechanics/types.ts";
import { TRAIN } from "../../mechanics/types.ts";
import { playAhead } from "../../mechanics/train/forecast.ts";
import { trainValue } from "../../mechanics/train/value.ts";
import { endsAsSaid, playsAsSaid } from "../helpers/ahead.ts";
import { fightWith, gameWith, inHand, seen } from "../helpers/own-cards.ts";
import { gameOfFoes } from "../helpers/own-foes.ts";
import { act, edit, endTurn, fightOf, flat, play, read, trainIn } from "../helpers/train-fixture.ts";

const hits = (n: number): Act => ({ do: "hit", n });
const lay = (game: Game, s: GameState, uid: number, on: number): GameState => act(s, `mech:train:lay:${uid}@${on}`, game).state;
const enc = (game: Game, s: GameState) => read(s, game).enc;
const block = (game: Game, s: GameState): number => enc(game, s).player.block;
const energy = (game: Game, s: GameState): number => enc(game, s).player.energy;
const foeOf = (game: Game, s: GameState) => enc(game, s).enemies[0]!;
const handOf = (game: Game, s: GameState): number[] => enc(game, s).piles.hand.map((h) => h.uid as number);
const discarded = (game: Game, s: GameState): number[] => enc(game, s).piles.discard as readonly number[] as number[];
/** The cards on the train, by carriage. */
const carsOf = (game: Game, s: GameState): Record<string, number> => trainIn(s, game).cars as Record<string, number>;
/** The hand a plain turn starts with here. */
const HAND = 5;

// ---- health and money -----------------------------------------------------------------------------------------------

describe("High Steaks", () => {
  const steaks = { cost: 0, played: [{ do: "loseHealth", n: 6 }, { do: "draw", n: 3 }, { do: "energy", n: 1 }], coupled: [{ do: "loseHealth", n: 2 }, { do: "energy", n: 1 }, { do: "draw", n: 1 }] } as const;
  const game = gameWith({ salvage_crew: steaks, headbutt: { coupled: [] } });

  it("played, it costs 6 health her Block does not stop, draws 3 cards and gains 1 energy", () => {
    const { s, hand } = fightWith(game, { hand: ["salvage_crew"], energy: 1 });
    expect(inHand(game, s, hand[0]!).text).toMatch(/^Play: Lose 6 health\. Draw 3 cards and gain 1 energy\./);
    const held = edit(s, (es) => void (es.enc.player.block = 20), game);
    const after = playsAsSaid(game, held, `play:${hand[0]}`);
    expect([after.run.hp, handOf(game, after).length, energy(game, after), block(game, after)]).toEqual([s.run.hp - 6, 3, 2, 20]);
  });

  it("coupled, it takes 2 health in every pass, and the page counts that as her own cards' work", () => {
    const { s } = fightWith(game, { hand: [], cars: ["salvage_crew"] });
    const { said, state } = endsAsSaid(game, s);
    expect([said.daisy.own, said.daisy.hits, state.run.hp]).toEqual([2, 9, s.run.hp - 11]);
    expect([energy(game, state), handOf(game, state).length]).toEqual([4, HAND + 1]);
  });

  it("can fell her in the middle of its side, and the rest of the side and of the train does nothing", () => {
    const { s } = fightWith(game, { hand: [], cars: ["salvage_crew", "salvage_crew"] });
    s.run.hp = 3;
    const { said } = endsAsSaid(game, s, ":hb");
    expect([said.daisy.n, said.daisy.falls]).toEqual([0, true]);
    // The first takes 2 and pays; the second takes the last 1.
    expect(said.cars.map((c) => [c.energy, c.draws])).toEqual([[1, 1], [0, 0]]);
  });
});

describe("money and health", () => {
  it("Train Robbery pays for the foe it fells, and coupled for every foe that falls, the last one of a fight too", () => {
    const game = gameWith({ headbutt: { cost: 0, played: [{ do: "hit", n: 99, fells: [{ do: "scrip", n: 3 }] }], coupled: [{ do: "on", hears: "felled", then: [{ do: "scrip", n: 1 }] }] } });
    const { s, hand } = fightWith(game, { foes: "pair", hand: ["headbutt", "headbutt"], cars: ["headbutt"] });
    const [first, second] = enc(game, s).enemies;
    const one = playsAsSaid(game, s, `play:${hand[0]}:e${first!.uid}`);
    expect(one.run.gold - s.run.gold).toBe(4);
    // The fight's own pay comes after.
    const paid = flat(play(one, hand[1]!, second!.uid, game).events).flatMap((e) => (e.e === "gold" ? [e.delta] : []));
    expect(paid.slice(0, 2)).toEqual([1, 3]);
  });

  it("Golden Calf hits for 1 for every 5 money you have, and Cowlossus for 1 for every 2 health", () => {
    const game = gameWith({ headbutt: { cost: 0, played: [{ do: "hit", n: 1, per: "scrip", every: 5 }] }, steam_hammer: { cost: 0, played: [{ do: "hit", n: 1, per: "health", every: 2 }] } });
    const { s, hand } = fightWith(game, { hand: ["headbutt", "steam_hammer"] });
    s.run.gold = 19;
    s.run.hp = 41;
    const foe = foeOf(game, s);
    expect(inHand(game, s, hand[0]!).text).toMatch(/Deal 1 damage for every 5 money you have/);
    expect(inHand(game, s, hand[1]!).text).toMatch(/Deal 1 damage for every 2 health you have/);
    expect(foe.hp - foeOf(game, playsAsSaid(game, s, `play:${hand[0]}:e${foe.uid}`)).hp).toBe(3);
    expect(foe.hp - foeOf(game, playsAsSaid(game, s, `play:${hand[1]}:e${foe.uid}`)).hp).toBe(20);
  });
});

// ---- the hand ---------------------------------------------------------------------------------------------------------

describe("Greener Grass", () => {
  const game = gameWith({ salvage_crew: { cost: 0, played: [{ do: "discard", what: "hand" }, { do: "draw", n: 1, per: "took", plus: 2 }], coupled: [{ do: "discard", what: "cinder", then: [{ do: "draw", n: 1 }] }] }, brace: { coupled: [] } });

  it("played, it discards the hand and draws that many cards and 2 more; a card laid is no longer in the hand, and stays laid", () => {
    const { s, hand } = fightWith(game, { hand: ["salvage_crew", "brace", "brace", "cinder"], energy: 3 });
    expect(inHand(game, s, hand[0]!).text).toMatch(/^Play: Discard your hand\. Draw that many cards and 2 more\./);
    const laid = lay(game, s, hand[1]!, 1);
    expect(legalAction(game, laid, `mech:train:lift:${hand[1]}`)).not.toBeNull();
    const after = playsAsSaid(game, laid, `play:${hand[0]}`);
    expect(handOf(game, after)).toHaveLength(4);
    expect(discarded(game, after)).toEqual(expect.arrayContaining([hand[2], hand[3], hand[0]]));
    expect(legalAction(game, after, `mech:train:lift:${hand[1]}`)).toBeNull();
    // With nothing to discard it still draws the 2.
    const alone = fightWith(game, { hand: ["salvage_crew"] });
    expect(handOf(game, playsAsSaid(game, alone.s, `play:${alone.hand[0]}`))).toHaveLength(2);
  });

  it("coupled, it discards one Cinder of the hand for a card, so that one does not burn; with none it draws nothing", () => {
    const { s, hand } = fightWith(game, { hand: ["cinder", "cinder"], cars: ["salvage_crew"] });
    // On its highball it takes one, and draws for the next turn; the other burns, and is gone.
    const { said, state } = endsAsSaid(game, s, ":hb");
    expect([said.burned, said.daisy.cinders, said.next.draw]).toEqual([1, 2, 1]);
    expect(discarded(game, state).filter((uid) => hand.includes(uid as never))).toHaveLength(1);
    const none = fightWith(game, { hand: ["brace"], cars: ["salvage_crew"] });
    expect(endsAsSaid(game, none.s, ":hb").said.next.draw).toBe(0);
  });
});

describe("Porter: draw until you hold 6 cards", () => {
  const game = gameWith({ salvage_crew: { cost: 0, played: [{ do: "drawTo", n: 6 }] }, brace: { coupled: [] } });

  it("counts the cards still in the hand, a laid one not, and draws none past 6", () => {
    const { s, hand } = fightWith(game, { hand: ["salvage_crew", "brace", "brace", "brace"], energy: 3 });
    expect(handOf(game, playsAsSaid(game, s, `play:${hand[0]}`))).toHaveLength(6);
    const laid = lay(game, s, hand[1]!, 1);
    const after = playsAsSaid(game, laid, `play:${hand[0]}`);
    expect(handOf(game, after)).toHaveLength(6);
    // Taken back it would be a seventh.
    expect(legalAction(game, after, `mech:train:lift:${hand[1]}`)).toBeNull();
    const full = fightWith(game, { hand: ["salvage_crew", "brace", "brace", "brace", "brace", "brace", "brace", "brace"] });
    expect(handOf(game, playsAsSaid(game, full.s, `play:${full.hand[0]}`))).toHaveLength(7);
  });
});

describe("Ticket Punch", () => {
  const game = gameWith({ headbutt: { cost: 0, played: [{ do: "hit", n: 3, per: "hand" }], coupled: [{ do: "hit", n: 1, per: "hand" }] }, brace: { coupled: [] } });

  it("played, it hits for 3 for each other card in the hand, Cinders among them; coupled, for 1 for each card in it", () => {
    const { s, hand } = fightWith(game, { hand: ["headbutt", "brace", "cinder"], cars: ["headbutt"] });
    const foe = foeOf(game, s);
    expect(inHand(game, s, hand[0]!).text).toMatch(/Deal 3 damage for each other card in your hand/);
    expect(foe.hp - foeOf(game, playsAsSaid(game, s, `play:${hand[0]}:e${foe.uid}`)).hp).toBe(6);
    // The pass finds the next turn's whole hand: five drawn, and the Cinder thrown by nothing.
    const { state } = endsAsSaid(game, s);
    expect(foe.hp - foeOf(game, state).hp).toBe(handOf(game, state).length);
  });
});

describe("the hand kept, and cards handed back", () => {
  it("Baggage Car: the hand stays at the turn's end, and the next one is drawn on top of it, up to ten", () => {
    const game = gameWith({ salvage_crew: { cost: 0, played: [{ do: "while", what: "keepHand", till: "turnEnd" }], coupled: [{ do: "while", what: "keepHand" }] } });
    const { s, hand } = fightWith(game, { hand: ["salvage_crew", "brace", "brace", "cinder"] });
    const kept = playsAsSaid(game, s, `play:${hand[0]}`);
    const next = endTurn(kept, "", game).state;
    expect(handOf(game, next)).toEqual(expect.arrayContaining([hand[1], hand[2]]));
    // The Cinder she kept burned.
    expect(handOf(game, next)).toHaveLength(2 + HAND);
    // Played, it holds for the one turn; coupled, for as long as it rides.
    expect(handOf(game, endTurn(next, "", game).state)).toHaveLength(HAND);
    const riding = fightWith(game, { hand: ["brace", "brace", "brace", "brace", "brace", "brace", "brace"], cars: ["salvage_crew"] });
    const full = endsAsSaid(game, riding.s).state;
    expect([handOf(game, full).length, riding.hand.every((uid) => handOf(game, full).includes(uid))]).toEqual([10, true]);
  });

  it("Return Ticket coupled: the next turn starts with the last card you played, past the hand it draws", () => {
    const game = gameWith({ salvage_crew: { coupled: [{ do: "while", what: "handBack", n: 1 }] }, mail_car: { cost: 0, played: [{ do: "block", n: 1 }] } });
    const { s, hand } = fightWith(game, { hand: ["mail_car", "mail_car"], cars: ["salvage_crew"] });
    const both = play(play(s, hand[0]!, null, game).state, hand[1]!, null, game).state;
    const { state } = endsAsSaid(game, both);
    expect([handOf(game, state).includes(hand[1]!), handOf(game, state).includes(hand[0]!), handOf(game, state).length]).toEqual([true, false, HAND + 1]);
    expect(handOf(game, endsAsSaid(game, s).state)).toHaveLength(HAND);
  });

  // Regression (found beside Ghost Car's, 2026-12-23): a card played and then shuffled in with the discard pile stayed in the draw pile.
  it("Return Ticket coupled: a card you played comes back though the discard pile has been shuffled in since", () => {
    const game = gameWith({ salvage_crew: { coupled: [{ do: "while", what: "handBack", n: 2 }] }, mail_car: { cost: 0, played: [{ do: "block", n: 1 }] }, coal_shovel: { cost: 0, played: [{ do: "shuffle" }] } });
    const { s, hand } = fightWith(game, { hand: ["mail_car", "coal_shovel"], cars: ["salvage_crew"] });
    const shuffled = play(play(s, hand[0]!, null, game).state, hand[1]!, null, game).state;
    expect(discarded(game, shuffled)).not.toContain(hand[0]);
    const next = handOf(game, endsAsSaid(game, shuffled).state);
    expect([next.includes(hand[0]!), next.includes(hand[1]!), next.length]).toEqual([true, true, HAND + 2]);
  });
});

// ---- what comes next turn ---------------------------------------------------------------------------------------------

describe("what is promised for the next turn", () => {
  const next = (what: "draw" | "block" | "energy", n: number): Act => ({ do: "next", what, n });

  it("Chew the Cud, Buffer Stop: cards and Block now and more next turn, there as it starts, and once", () => {
    const game = gameWith({ salvage_crew: { cost: 0, played: [{ do: "draw", n: 1 }, next("draw", 3)] }, mail_car: { cost: 0, played: [{ do: "block", n: 5 }, next("block", 5)] }, coal_shovel: { cost: 0, played: [next("energy", 1)] } });
    const { s, hand } = fightWith(game, { hand: ["salvage_crew", "mail_car", "coal_shovel"] });
    expect(inHand(game, s, hand[0]!).text).toMatch(/^Play: Draw a card\. Draw 3 more cards next turn\./);
    expect(inHand(game, s, hand[1]!).text).toMatch(/^Play: Gain 5 Block\. Gain 5 more Block next turn\./);
    let now = s;
    for (const uid of hand) now = playsAsSaid(game, now, `play:${uid}`);
    expect([handOf(game, now).length, block(game, now)]).toEqual([1, 5]);
    const { said, state } = endsAsSaid(game, now);
    expect(said.next).toEqual({ draw: 3, block: 5, energy: 1, back: 0, drawn: null });
    expect([handOf(game, state).length, block(game, state), energy(game, state)]).toEqual([HAND + 3, 5, 4]);
    const after = endsAsSaid(game, state).state;
    expect([handOf(game, after).length, block(game, after), energy(game, after)]).toEqual([HAND, 0, 3]);
  });

  it("Emergency Brake: the train makes no pass as the next turn starts, and makes the one after", () => {
    const game = gameWith({ salvage_crew: { cost: 0, played: [{ do: "block", n: 14 }, { do: "next", what: "noPass" }] }, headbutt: { coupled: [hits(5)] }, brace: { coupled: [] } });
    // The Drag the gang lays holds the back one.
    const { s, hand } = fightWith(game, { hand: ["salvage_crew"], cars: ["headbutt", "brace"] });
    expect(inHand(game, s, hand[0]!).text).toMatch(/Your train doesn't activate as your next turn starts\./);
    const foe = foeOf(game, s).hp;
    const braked = playsAsSaid(game, s, `play:${hand[0]}`);
    const still = endsAsSaid(game, braked).state;
    expect(foeOf(game, still).hp).toBe(foe);
    expect(foeOf(game, endsAsSaid(game, still).state).hp).toBe(foe - 5);
    // A highball is a pass of its own, and is made.
    expect(foeOf(game, endsAsSaid(game, braked, ":hb").state).hp).toBe(foe - 5);
  });

  it("Chew the Cud coupled: as the turn ends, each energy left draws a card next turn", () => {
    const game = gameWith({ salvage_crew: { coupled: [{ do: "on", hears: "turnEnd", then: [{ do: "next", what: "draw", n: 1, per: "energy" }] }] } });
    const { s } = fightWith(game, { hand: [], cars: ["salvage_crew"], energy: 2 });
    const { said, state } = endsAsSaid(game, s);
    expect([said.next.draw, handOf(game, state).length]).toEqual([2, HAND + 2]);
  });

  it("Insurance Job: a carriage lost in the foes' turn pays energy and a card, told as it is lost", () => {
    const game = gameWith({ salvage_crew: { coupled: [{ do: "on", hears: "lost", who: "others", then: [next("energy", 1), next("draw", 1)] }] }, headbutt: { coupled: [] } });
    const { s } = fightWith(game, { foes: "second", hand: [], cars: ["salvage_crew", "headbutt"] });
    const { said, state } = endsAsSaid(game, s);
    expect(said.next).toEqual({ draw: 1, block: 0, energy: 1, back: 0, drawn: null });
    expect([energy(game, state), handOf(game, state).length]).toEqual([4, HAND + 1]);
    const told = flat(endTurn(s, "", game).events).flatMap((e) => (e.e === "mech" ? [e.ev] : []));
    expect(told.filter((ev) => ["loose", "later", "laterEnergy"].includes(ev))).toEqual(["loose", "laterEnergy", "later"]);
  });

  it("Buffer Stop's promise on a Couple side counts its cows, as every Block number there does", () => {
    const game = gameWith({ salvage_crew: { coupled: [next("block", 4)] } });
    const { s, cars } = fightWith(game, { hand: [], cars: ["salvage_crew"] });
    const herd = edit(s, (_es, t) => void (t.cows = { [String(cars[0])]: 3 }), game);
    // On its highball it is promised, and is there after the foes' turn; the pass then promises the turn after its own.
    const { said, state } = endsAsSaid(game, herd, ":hb");
    expect([said.next.block, block(game, state), trainIn(state, game).next.block]).toEqual([7, 7, 7]);
  });
});

describe("what a fight starts and ends with", () => {
  const on = (hears: "fight" | "won", then: readonly Act[]) => [{ do: "on", hears, then }] as never;

  it("Dinner Triangle, Nose Ring, Cab Lantern: 2 more cards, 8 Block and 1 more energy on the first turn only", () => {
    const game = gameWith({}, { cab_lantern: on("fight", [{ do: "next", what: "draw", n: 2 }]), big_stack: on("fight", [{ do: "next", what: "block", n: 8 }]), ash_pan: on("fight", [{ do: "next", what: "energy", n: 1 }]) });
    const s = fightOf("first", STARTER, { game, seed: 1, fittings: ["cab_lantern", "big_stack", "ash_pan"] });
    expect([handOf(game, s).length, block(game, s), energy(game, s)]).toEqual([HAND + 2, 8, 4]);
    const next = endTurn(s, "", game).state;
    expect([handOf(game, next).length, block(game, next), energy(game, next)]).toEqual([HAND, 0, 3]);
  });

  it("Hay Bale: heals 4 more after each fight, past what the fight itself mends", () => {
    const strong = { headbutt: { cost: 0, played: [hits(99)] } } as const;
    const plain = gameWith(strong);
    const baled = gameWith(strong, { cab_lantern: on("won", [{ do: "heal", n: 4 }]) });
    const after = (game: Game): number => {
      const { s, hand } = fightWith(game, { hand: ["headbutt"], ...(game === baled ? { fittings: ["cab_lantern"] } : {}) });
      s.run.hp = 30;
      return play(s, hand[0]!, foeOf(game, s).uid, game).state.run.hp;
    };
    expect(after(baled) - after(plain)).toBe(4);
  });

  // Regression (random trains, 2026-12-22): a Cinder leaves the deck as the fight ends and stayed in the hand, so a won
  // fight that something then asked for the hand's cards could not end.
  it("a fight won with a Cinder in hand ends, whatever asks for the hand as it does", () => {
    const game = gameWith({ headbutt: { cost: 0, played: [hits(99)] } }, { cab_lantern: on("won", [{ do: "discard", what: "hand" }, { do: "draw", n: 3 }]) });
    const { s, hand } = fightWith(game, { hand: ["headbutt", "cinder", "brace"], draw: ["cinder"], fittings: ["cab_lantern"] });
    expect(play(s, hand[0]!, foeOf(game, s).uid, game).state.screen.screen).not.toBe("encounter");
  });

  // Regression (random trains, 2026-12-22): a Cinder coupled as a dead carriage was still read off the train as the win was
  // heard, when its card had left the deck.
  it("a fight won with a Cinder on the train ends, whatever counts the carriages as it does", () => {
    const game = gameWith({ headbutt: { cost: 0, played: [hits(99)] } }, { cab_lantern: on("won", [{ do: "heal", n: 2, per: "wallCars" }, { do: "heal", n: 1, per: "cars" }]) });
    const { s: dealt, hand } = fightWith(game, { hand: ["headbutt", "cinder"], cars: ["brace"], fittings: ["cab_lantern"] });
    const s = edit(dealt, (_es, t) => void (t.cars["2"] = hand[1]! as number), game);
    expect(play(s, hand[0]!, foeOf(game, s).uid, game).state.screen.screen).not.toBe("encounter");
  });

  it("Company Time and the Milk Bar: 1 more energy every turn, or 1 less on the first", () => {
    const more = gameWith({}, { cab_lantern: [{ do: "while", what: "moreEnergy", n: 1 }] });
    const s = fightOf("first", STARTER, { game: more, seed: 1, fittings: ["cab_lantern"] });
    expect([energy(more, s), energy(more, endTurn(s, "", more).state)]).toEqual([4, 4]);
    const less = gameWith({}, { cab_lantern: on("fight", [{ do: "while", what: "moreEnergy", n: -1, till: "turnEnd" }]) });
    const t = fightOf("first", STARTER, { game: less, seed: 1, fittings: ["cab_lantern"] });
    expect([energy(less, t), energy(less, endTurn(t, "", less).state)]).toEqual([2, 3]);
  });
});

// ---- the draw pile ------------------------------------------------------------------------------------------------------

describe("shuffles, and what hears them", () => {
  const game = gameWith({
    // Round Trip.
    salvage_crew: { cost: 0, played: [{ do: "shuffle" }, { do: "draw", n: 3 }], coupled: [{ do: "on", hears: "shuffled", then: [{ do: "activate", who: "others" }] }] },
    // Gravy Train.
    dining_car: { coupled: [{ do: "on", hears: "shuffled", then: [{ do: "energy", n: 2 }] }] },
    headbutt: { coupled: [hits(5)] },
    mail_car: { cost: 0, played: [{ do: "draw", n: 3 }] },
  });
  /** The draw pile down to n cards, the rest in the discard pile. */
  const drawnDown = (s: GameState, n: number): GameState =>
    edit(s, (es) => {
      const { piles } = es.enc;
      const all = [...piles.window, ...piles.unseen];
      piles.window = all.slice(0, n);
      piles.unseen = [];
      piles.discard = all.slice(n);
    }, game);

  it("Round Trip played: the discard pile goes into the draw pile, then 3 cards come; Gravy Train pays 2 energy for the one shuffle", () => {
    const { s, hand } = fightWith(game, { hand: ["salvage_crew"], cars: ["dining_car"], energy: 0 });
    const after = playsAsSaid(game, drawnDown(s, 0), `play:${hand[0]}`);
    expect([handOf(game, after).length, energy(game, after), discarded(game, after)]).toEqual([3, 2, [hand[0]]]);
    // Nothing in the discard pile: nothing is shuffled, and nobody hears it.
    expect(energy(game, playsAsSaid(game, s, `play:${hand[0]}`))).toBe(0);
  });

  it("a draw that runs out shuffles too: Round Trip coupled activates every other carriage once for it", () => {
    const { s, hand } = fightWith(game, { hand: ["mail_car"], cars: ["headbutt", "salvage_crew", "headbutt"] });
    const foe = foeOf(game, s).hp;
    const after = playsAsSaid(game, drawnDown(s, 1), `play:${hand[0]}`);
    expect([handOf(game, after).length, foe - foeOf(game, after).hp]).toEqual([3, 10]);
    expect(foe - foeOf(game, playsAsSaid(game, s, `play:${hand[0]}`)).hp).toBe(0);
  });

  it("two Round Trips each hear the shuffle, and neither hears the other", () => {
    const { s, hand } = fightWith(game, { hand: ["mail_car"], cars: ["salvage_crew", "headbutt", "salvage_crew"] });
    const foe = foeOf(game, s).hp;
    expect(foe - foeOf(game, playsAsSaid(game, drawnDown(s, 1), `play:${hand[0]}`)).hp).toBe(10);
  });

  it("Hot Potato draws a card for each Cinder drawn, past the hand; Clinker's Cap for the first each turn", () => {
    const grate: Act = { do: "on", hears: "cinderDrawn", then: [{ do: "draw", n: 1 }] };
    const ash = gameWith({ salvage_crew: { coupled: [grate] }, mail_car: { cost: 0, played: [{ do: "draw", n: 3 }] } }, { cab_lantern: [{ ...grate, first: 1 }] as never });
    const sooty = (s: GameState): GameState => edit(s, (es) => void (es.enc.piles.window = [createCard(es.run, CINDER, 0, "encounter", gainPlace(es.state)), createCard(es.run, CINDER, 0, "encounter", gainPlace(es.state)), ...es.enc.piles.window]), ash);
    const riding = fightWith(ash, { hand: ["mail_car"], cars: ["salvage_crew"] });
    expect(handOf(ash, playsAsSaid(ash, sooty(riding.s), `play:${riding.hand[0]}`))).toHaveLength(5);
    const capped = fightWith(ash, { hand: ["mail_car"], fittings: ["cab_lantern"] });
    expect(handOf(ash, playsAsSaid(ash, sooty(capped.s), `play:${capped.hand[0]}`))).toHaveLength(4);
  });
});

// ---- cards that couple free ----------------------------------------------------------------------------------------------

/** The cards of the train front to back, null for an empty carriage, as far as the last. */
const train = (game: Game, s: GameState): (number | null)[] => {
  const cars = carsOf(game, s);
  return Array.from({ length: Math.max(0, ...Object.keys(cars).map(Number)) }, (_, i) => cars[String(i + 1)] ?? null);
};
/** What each carriage did as a card was played: the card, once for each activation. */
const activated = (events: ReturnType<typeof play>["events"]): number[] => flat(events).flatMap((e) => (e.e === "mech" && e.ev === "firing" ? [e.about!.card as number] : []));
const inDiscard = (game: Game, s: GameState, uids: readonly number[]): GameState =>
  edit(s, (es) => {
    const { piles } = es.enc;
    piles.hand = piles.hand.filter((h) => !uids.includes(h.uid));
    piles.discard = [...uids] as typeof piles.discard;
  }, game);

describe("cards that couple free", () => {
  const game = gameWith({
    // Spare Parts, Loading Dock, Yardmaster.
    salvage_crew: { cost: 0, played: [{ do: "couple", from: "discard", n: 2 }], coupled: [{ do: "on", hears: "lost", who: "others", first: 1, then: [{ do: "return", who: "heard", to: "train" }] }] },
    coal_shovel: { cost: 0, played: [{ do: "couple", from: "hand", n: "all", times: 2 }], coupled: [] },
    dining_car: { cost: 0, played: [{ do: "couple", from: "draw", n: 3 }], coupled: [{ do: "on", hears: "turnStart", then: [{ do: "couple", from: "draw", n: 1 }] }] },
    headbutt: { coupled: [hits(5)] },
    mail_car: { cost: 0, played: [{ do: "draw", n: 1 }], coupled: [{ do: "draw", n: 1 }] },
    brace: { coupled: [] },
  });

  it("Spare Parts: the last 2 cards discarded couple on the first empty carriages, the last first, and each activates once", () => {
    const { s, hand, cars } = fightWith(game, { hand: ["salvage_crew", "brace", "headbutt", "headbutt"], cars: ["brace"] });
    const foe = foeOf(game, s).hp;
    const thrown = inDiscard(game, s, hand.slice(1));
    expect(inHand(game, thrown, hand[0]!).text).toMatch(/^Play: Couple the last 2 cards in your discard pile on empty carriages\./);
    const after = playsAsSaid(game, thrown, `play:${hand[0]}`);
    expect(train(game, after)).toEqual([cars[0], hand[3], hand[2]]);
    expect([foe - foeOf(game, after).hp, discarded(game, after)]).toEqual([10, [hand[1], hand[0]]]);
  });

  it("stops where no carriage is empty, and passes a laid card by, which stays laid", () => {
    const { s, hand } = fightWith(game, { hand: ["salvage_crew", "brace", "headbutt", "headbutt"], energy: 3 });
    const small = edit(inDiscard(game, s, hand.slice(2)), (_es, t) => void (t.flatcars = 2), game);
    const laid = lay(game, small, hand[1]!, 1);
    const after = playsAsSaid(game, laid, `play:${hand[0]}`);
    expect([train(game, after), discarded(game, after)]).toEqual([[null, hand[3]], [hand[2], hand[0]]]);
    expect(legalAction(game, after, `mech:train:lift:${hand[1]}`)).toBeNull();
    expect(train(game, endsAsSaid(game, after).state)).toEqual([hand[1], hand[3]]);
  });

  it("Loading Dock: the rest of the hand couples front to back, each activating twice, and a card one of them draws stays in the hand", () => {
    const { s, hand } = fightWith(game, { hand: ["coal_shovel", "mail_car", "headbutt", "cinder"] });
    const foe = foeOf(game, s).hp;
    const { events } = play(s, hand[0]!, null, game);
    expect(activated(events)).toEqual([hand[1], hand[1], hand[2], hand[2]]);
    const after = playsAsSaid(game, s, `play:${hand[0]}`);
    expect([train(game, after), handOf(game, after).length, foe - foeOf(game, after).hp]).toEqual([hand.slice(1), 2, 10]);
  });

  it("the last foe felled as one of them couples ends the fight there: the rest stay in the hand", () => {
    const { s, hand } = fightWith(game, { hand: ["coal_shovel", "headbutt", "brace"] });
    const weak = edit(s, (es) => void (es.enc.enemies[0]!.hp = 5), game);
    const { events, state } = play(weak, hand[0]!, null, game);
    expect(state.screen.screen).not.toBe("encounter");
    expect(flat(events).filter((e) => e.e === "mech" && e.ev === "couple")).toHaveLength(1);
  });

  it("Yardmaster: the top 3 cards couple, and since nobody knows which they are the page names their carriages and is sure of no number they could change", () => {
    const { s, hand, cars, draw } = fightWith(game, { hand: ["dining_car"], cars: ["brace"], draw: ["headbutt", "mail_car", "brace", "headbutt"] });
    const long = edit(s, (_es, t) => void (t.flatcars = 6), game);
    const after = playsAsSaid(game, long, `play:${hand[0]}`);
    // The second draws the one under it, so the third is the next.
    expect([train(game, after), handOf(game, after)]).toEqual([[cars[0], draw[0], draw[1], draw[3]], [draw[2]]]);
    const said = playAhead(game, long, `play:${hand[0]}`, "")!;
    expect([said.fromPile, said.now.foes[String(foeOf(game, s).uid)]!.sure, said.daisy.sure, said.heat.sure]).toEqual([[2, 3, 4], false, false, false]);
  });

  it("Yardmaster coupled: one couples as each turn starts, before the pass, which is its first activation; the pile run out is shuffled", () => {
    const { s, cars, draw } = fightWith(game, { hand: [], cars: ["dining_car"], draw: ["brace", "brace", "brace", "brace", "brace", "headbutt"] });
    const foe = foeOf(game, s).hp;
    const { said, state } = endsAsSaid(game, s);
    expect(train(game, state)).toEqual([cars[0], draw[5]]);
    expect([said.fromPile, foe - foeOf(game, state).hp]).toEqual([[2], 5]);
    const dry = edit(s, (es) => {
      const { piles } = es.enc;
      const all = [...piles.window, ...piles.unseen];
      piles.window = all.slice(0, 5);
      piles.unseen = [];
      piles.discard = all.slice(5);
    }, game);
    expect(train(game, endsAsSaid(game, dry).state)).toHaveLength(2);
  });
});

describe("cards that come back", () => {
  const back: Act = { do: "return", who: "heard", to: "train" };
  const game = gameWith({
    // Spare Parts, and Ghost Car.
    salvage_crew: { coupled: [{ do: "on", hears: "lost", who: "others", first: 1, then: [back] }] },
    coal_shovel: { cost: 0, played: [{ do: "couple", from: "lost", n: 2 }], coupled: [hits(5), { do: "on", hears: "lost", who: "self", then: [{ do: "return", who: "self", to: "train" }] }] },
    brace: { coupled: [] },
    headbutt: { coupled: [hits(5)] },
  });

  it("Spare Parts coupled: the carriage the Heeler destroys stands in its place again as the next turn starts, for that turn's pass", () => {
    const { s, cars } = fightWith(game, { foes: "second", hand: [], cars: ["salvage_crew", "headbutt"] });
    const foe = foeOf(game, s).hp;
    const { said, state } = endsAsSaid(game, s);
    expect(said.acts[0]!.hits[0]!.cars[0]).toMatchObject({ flatcar: 2, card: cars[1] });
    expect([train(game, state), foe - foeOf(game, state).hp]).toEqual([cars, 5]);
    expect(discarded(game, state)).not.toContain(cars[1]);
  });

  it("Ghost Car coupled couples again too; beside Spare Parts it comes back once", () => {
    const alone = fightWith(game, { foes: "second", hand: [], cars: ["brace", "coal_shovel"] });
    expect(train(game, endsAsSaid(game, alone.s).state)).toEqual(alone.cars);
    const both = fightWith(game, { foes: "second", hand: [], cars: ["salvage_crew", "coal_shovel"] });
    const { state } = endsAsSaid(game, both.s);
    expect(train(game, state)).toEqual(both.cars);
    expect(flat(endTurn(both.s, "", game).events).filter((e) => e.e === "mech" && e.ev === "couple")).toHaveLength(1);
  });

  it("Ghost Car played: the last 2 cards destroyed this fight couple again, out of the hand and the draw pile too; one back on the train is not destroyed", () => {
    const { s, hand, cars } = fightWith(game, { foes: "second", hand: ["coal_shovel", "headbutt", "headbutt", "headbutt"], cars: ["headbutt"] });
    const lost = edit(inDiscard(game, s, hand.slice(1, 3)), (es, t) => {
      t.fight.gone = [hand[1]!, hand[2]!, hand[3]!, cars[0]!];
      es.enc.piles.discard = es.enc.piles.discard.filter((c) => c !== hand[2]);
      es.enc.piles.unseen.push(hand[2] as never);
    }, game);
    const after = playsAsSaid(game, lost, `play:${hand[0]}`);
    expect([train(game, after), handOf(game, after)]).toEqual([[cars[0], hand[3], hand[2]], []]);
  });

  it("Salvage Hook: the first carriage destroyed in a turn is in the next hand, past the cards it draws; one lost in your turn is in this one", () => {
    const hook = gameWith({ headbutt: { coupled: [] }, mail_car: { cost: 0, played: [{ do: "destroy", who: "rear" }] } }, { cab_lantern: [{ do: "on", hears: "lost", first: 1, then: [{ do: "return", who: "heard", to: "hand" }] }] });
    const { s, hand, cars } = fightWith(hook, { foes: "second", hand: ["mail_car"], cars: ["headbutt", "headbutt"], fittings: ["cab_lantern"] });
    const { state } = endsAsSaid(hook, s);
    expect([handOf(hook, state).includes(cars[1]!), handOf(hook, state).length]).toEqual([true, HAND + 1]);
    const now = playsAsSaid(hook, s, `play:${hand[0]}`);
    expect(handOf(hook, now)).toEqual([cars[1]]);
    // The Heeler takes the other in the same turn: a second one stays lost.
    expect(discarded(hook, endTurn(now, "", hook).state)).toContain(cars[0]);
  });
});

// ---- in company -----------------------------------------------------------------------------------------------------------

describe("in company", () => {
  const steaks: readonly Act[] = [{ do: "loseHealth", n: 2 }, { do: "energy", n: 1 }, { do: "draw", n: 1 }];
  const alight = (s: GameState, uid: number, turns: number, game: Game): GameState => edit(s, (_es, t) => void (t.alight = { ...t.alight, [String(uid)]: turns }), game);

  it("a card laid pays as the turn ends: its cards and energy come with the next turn, and its health goes now", () => {
    const game = gameWith({ salvage_crew: { coupled: steaks } });
    const { s, hand } = fightWith(game, { hand: ["salvage_crew"], energy: 1 });
    const { said, state } = endsAsSaid(game, lay(game, s, hand[0]!, 1));
    // Once as it couples and once in the pass.
    expect([said.daisy.own, said.next]).toEqual([4, { draw: 1, energy: 1, block: 0, back: 0, drawn: null }]);
    expect([energy(game, state), handOf(game, state).length]).toEqual([5, HAND + 2]);
  });

  it("alight it works twice in a pass, and a Wide open is two passes of it before the next turn's end", () => {
    const game = gameWith({ salvage_crew: { coupled: steaks } });
    const { s } = fightWith(game, { hand: [], cars: ["salvage_crew"] });
    const { said } = endsAsSaid(game, s, ":wo");
    expect([said.daisy.own, said.next.draw, said.next.energy]).toEqual([8, 2, 2]);
  });

  it("with a foe aboard, or held by Drag, a carriage hears nothing: no card couples off the pile, no energy for a shuffle", () => {
    const game = gameWith({ salvage_crew: { coupled: [{ do: "on", hears: "turnStart", then: [{ do: "couple", from: "draw", n: 1 }] }] }, dining_car: { coupled: [{ do: "while", what: "keepHand" }] }, brace: { coupled: [] } });
    const { s, cars } = fightWith(game, { hand: ["brace"], cars: ["dining_car", "salvage_crew"] });
    const foe = foeOf(game, s).uid as number;
    const boarded = edit(s, (_es, t) => void (t.boarders = { 2: foe }), game);
    expect(train(game, endsAsSaid(game, boarded).state)).toEqual(cars);
    const dragged = edit(s, (_es, t) => void (t.drag = 1), game);
    expect(train(game, endsAsSaid(game, dragged).state)).toEqual(cars);
    expect(train(game, endsAsSaid(game, s).state)).toHaveLength(3);
  });

  it("Spare Parts brings back a carriage that burned up, no longer alight; burned up before it, it hears nothing", () => {
    const game = gameWith({ salvage_crew: { coupled: [{ do: "on", hears: "lost", who: "others", first: 1, then: [{ do: "return", who: "heard", to: "train" }] }] }, brace: { coupled: [] } });
    const { s, cars } = fightWith(game, { hand: [], cars: ["salvage_crew", "brace"] });
    const { state } = endsAsSaid(game, alight(s, cars[1]!, 1, game));
    expect([train(game, state), trainIn(state, game).alight]).toEqual([cars, {}]);
    const both = endsAsSaid(game, alight(alight(s, cars[0]!, 1, game), cars[1]!, 1, game)).state;
    expect(train(game, both)).toEqual([]);
  });

  it("the measuring players put a number on each of them, with Cinders in the hand and none in the pile", () => {
    const game = gameWith({
      salvage_crew: { coupled: [{ do: "couple", from: "hand", n: "all" }, { do: "discard", what: "cinder", then: [{ do: "draw", n: 1 }] }] },
      coal_shovel: { coupled: [{ do: "discard", what: "hand" }, { do: "drawTo", n: 6 }, { do: "shuffle" }, { do: "couple", from: "discard", n: 2 }] },
      dining_car: { coupled: [{ do: "couple", from: "draw", n: 1 }, { do: "return", who: "self", to: "hand" }, { do: "next", what: "draw", n: 2 }, ...steaks] },
    });
    const { s } = fightWith(game, { hand: ["cinder", "headbutt", "cinder"], cars: ["dining_car", "salvage_crew", "coal_shovel"] });
    const es = read(edit(s, (e) => void Object.assign(e.enc.piles, { window: [], unseen: [], discard: [] }), game), game);
    expect(trainValue(es, es.enc.mech![TRAIN] as unknown as TrainState)).toSatisfy(Number.isFinite);
  });
});

describe("what the page can't know", () => {
  it("regression: Daisy's health past a foe's hidden act was given as at most what the reading came to, and the act took the carriage that would have cost her more", () => {
    const game = gameOfFoes({ drover: { name: "Drover", role: "regular", hp: 60, data: { at: "alongside", smoke: true }, cycle: [move("Snap", "bite", [onCar(5, "car:rear")])] } }, ["drover"], gameWith({ salvage_crew: { coupled: [{ do: "loseHealth", n: 2 }] } }));
    const { s } = fightWith(game, { foes: "second", hand: [], cars: ["salvage_crew"] });
    const { said, state } = endsAsSaid(game, s);
    expect([said.daisy.sure, said.daisy.n, state.run.hp]).toEqual([false, s.run.hp, s.run.hp]);
  });

  describe("a Cinder that may come up", () => {
    const game = gameWith({ salvage_crew: { coupled: [{ do: "burn", n: 1, each: [hits(9)] }] }, dining_car: { coupled: [{ do: "discard", what: "cinder", then: [{ do: "draw", n: 3 }] }] }, brace: { coupled: [] } });
    /** One Cinder among n cards, five of them drawn: with it the carriage in front fells the first foe in the pass, without it the foe stands till the middle one burns up. The Heeler snaps at the back one. */
    const among = (n: number, first: boolean): GameState => {
      const { s, cars } = fightWith(game, { foes: "pair", hand: [], cars: ["salvage_crew", "brace", "brace"] });
      return edit(s, (es, t) => {
        const { piles } = es.enc;
        es.enc.enemies[0]!.hp = 3;
        t.alight = { [String(cars[1])]: 2 };
        const cinder = createCard(es.run, CINDER, 0, "encounter", gainPlace(es.state));
        piles.unseen = first ? [cinder, ...piles.window.slice(0, n - 1)] : [...piles.window.slice(0, n - 1), cinder];
        piles.window = [];
      }, game);
    };

    it("regression: a carriage was sure to fell a foe as it burns up next turn where only some draws leave the foe standing till then", () => {
      for (let n = 8; n <= 12; n++) endsAsSaid(game, among(n, true));
    });

    it("regression: a foe was sure to fall where a Cinder was likely to come up and not certain, for the few draws played all had it", () => {
      for (const first of [true, false]) {
        const { said } = endsAsSaid(game, among(6, first));
        expect(said.foes[String(foeOf(game, among(6, first)).uid)]).toEqual({ n: 3, sure: false, falls: null });
      }
      // With no more cards than are drawn it is certain.
      expect(endsAsSaid(game, among(5, false)).said.foes[String(foeOf(game, among(5, false)).uid)]).toMatchObject({ n: 0, sure: true });
    });

    it("regression: a Cinder the lever had just thrown, discarded in the pass and shuffled in again, was not seen to turn anything on the draw", () => {
      const swaps: Act = { do: "discard", what: "cinder", then: [{ do: "draw", n: 1 }] };
      const heats = gameWith({ dining_car: { coupled: [swaps, swaps, swaps] }, headbutt: { coupled: [{ do: "on", hears: "drawnPast", then: [{ do: "heat", n: 2 }] }] }, brace: { coupled: [] } });
      for (let n = 1; n <= 8; n++) {
        const { s } = fightWith(heats, { foes: "second", hand: ["brace", "brace", "brace"], cars: ["headbutt", "dining_car", "dining_car", "brace"], energy: 3, seed: n });
        endsAsSaid(heats, edit(s, (es, t) => {
          t.flatcars = 4;
          const { piles } = es.enc;
          piles.discard = piles.window.slice(4);
          piles.window = piles.window.slice(0, 4);
        }, heats), ":hb");
      }
    });
  });
});

// ---- what a foe takes -----------------------------------------------------------------------------------------------

describe("the foes that take something", () => {
  const quiet = gameWith({ brace: { played: [{ do: "block", n: 10 }] }, headbutt: { coupled: [] } });
  const taker = (does: Move, hp = 40): FoeRows => ({ taker: { name: "Taker", role: "regular", hp, data: { at: "ahead" }, cycle: [does] } });
  const intent = (game: Game, s: GameState, i = 0) => seen(game, s).enemies[i]!.intent!;

  it("the Auditor deals 2 damage for each carriage loaded, in one hit, and his intent says what that comes to as you lay", () => {
    const game = gameOfFoes(taker(move("Audit", "fist", [word("bill", 2)], 1)), ["taker"], quiet);
    const { s, hand } = fightWith(game, { foes: "second", hand: ["headbutt"], cars: ["headbutt", "headbutt"] });
    expect(intent(game, s).text).toMatch(/^Audit: deals 2 damage for each loaded carriage \(4 now\)/);
    const laid = lay(game, s, hand[0]!, 3);
    expect(intent(game, laid).parts[0]).toMatchObject({ part: "hit", hits: 1, perHit: 6 });
    const { said, state } = endsAsSaid(game, laid);
    expect(said.acts[0]!.hits).toEqual([{ struck: null, amount: 6, none: 0, blocked: 0, cars: [], reached: 6 }]);
    // His Strength counts once.
    expect(intent(game, state).parts[0]).toMatchObject({ hits: 1, perHit: 7 });
  });

  it("the Auditor has nothing to bill on an empty train", () => {
    const game = gameOfFoes(taker(move("Audit", "fist", [word("bill", 2)], 1)), ["taker"], quiet);
    const { s } = fightWith(game, { foes: "second", hand: [] });
    const again = endsAsSaid(game, s).state;
    expect(intent(game, again).parts[0]).toMatchObject({ hits: 0, perHit: 0 });
    expect(endsAsSaid(game, again).state.run.hp).toBe(s.run.hp);
  });

  it("each Hound hits for 3 for each Hound still standing, so one felled makes the rest weaker, before they act or between them", () => {
    const pack: FoeRows = { ...taker(move("Worry", "bite", [word("pack", 3)]), 12), other: { name: "Other", role: "regular", hp: 60, data: { at: "ahead" }, cycle: [move("Hit", "fist", [hit(1)])] } };
    const game = gameOfFoes(pack, ["taker", "taker", "taker", "other"], gameWith({ headbutt: { played: [{ do: "hit", n: 12 }] } }));
    const { s, hand } = fightWith(game, { foes: "second", hand: ["headbutt"] });
    expect(intent(game, s).parts[0]).toMatchObject({ hits: 1, perHit: 9 });
    expect(endsAsSaid(game, s).state.run.hp).toBe(s.run.hp - 28);
    const fewer = playsAsSaid(game, s, `play:${hand[0]}:e${seen(game, s).enemies[1]!.uid}`);
    expect(intent(game, fewer).parts[0]).toMatchObject({ perHit: 6 });
    expect(endTurn(fewer, "", game).state.run.hp).toBe(s.run.hp - 13);
  });

  it("the Bailiff takes his money only if his hit gets past your Block, and never more than you have", () => {
    const game = gameOfFoes(taker(move("Serve", "fist", [hit(10), word("rob", 8)])), ["taker"], quiet);
    const { s, hand } = fightWith(game, { foes: "second", hand: ["brace"] });
    s.run.gold = 50;
    const { said, state } = endsAsSaid(game, s);
    expect([said.acts[0]!.robs, state.run.gold]).toEqual([8, 42]);
    const held = playsAsSaid(game, s, `play:${hand[0]}`);
    expect(block(game, held)).toBe(10);
    expect([endsAsSaid(game, held).said.acts[0]!.robs, endTurn(held, "", game).state.run.gold]).toEqual([0, 50]);
    s.run.gold = 3;
    expect([endsAsSaid(game, s).said.acts[0]!.robs, endTurn(s, "", game).state.run.gold]).toEqual([3, 0]);
  });

  it("the Ice Car halves the Heat the turn's end leaves, rounded down, and nothing hears it spent", () => {
    const game = gameOfFoes(taker(move("Blow Cold", null, [word("halve")])), ["taker"], gameWith({ headbutt: { coupled: [{ do: "heat", n: 2 }, { do: "on", hears: "spent", then: [{ do: "block", n: 5 }] }] } }));
    const { s, hand } = fightWith(game, { foes: "second", hand: ["headbutt"] });
    const hot = lay(game, edit(s, (_es, t) => void (t.heat = 7), game), hand[0]!, 1);
    const { said, state } = endsAsSaid(game, hot);
    // 9 as he acts: 4 go, 5 stay, and the next pass makes 2 more.
    expect([said.acts[0]!.lets, said.heat, trainIn(state, game).heat, block(game, state)]).toEqual([4, { n: 7, sure: true }, 7, 0]);
  });
});
