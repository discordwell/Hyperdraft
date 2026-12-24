// Playing a card and laying one (mechanics/train/family/play.ts): what makes each cheaper, what may be played that could
// not be, and what comes back. Each rule stands on a card of the test's own, with the sides GROW gives a card that has it.

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "../../../../packages/core/src/index.ts";
import { legalAction, legalActions } from "../../../../packages/core/src/index.ts";
import type { Act } from "../../mechanics/types.ts";
import { endsAsSaid, playsAsSaid } from "../helpers/ahead.ts";
import { move, onCar } from "../../content/foes/rows.ts";
import { fightWith, gameWith, inHand } from "../helpers/own-cards.ts";
import { gameOfFoes } from "../helpers/own-foes.ts";
import { act, edit, endTurn, fixture, play, read, trainIn } from "../helpers/train-fixture.ts";

const hits = (n: number): Act => ({ do: "hit", n });
const foeOf = (game: Game, s: GameState) => read(s, game).enc.enemies[0]!;
const energy = (game: Game, s: GameState): number => read(s, game).enc.player.energy;
const handOf = (game: Game, s: GameState): number[] => read(s, game).enc.piles.hand.map((h) => h.uid as number);
const lay = (game: Game, s: GameState, uid: number, on: number): GameState => act(s, `mech:train:lay:${uid}@${on}`, game).state;
const lift = (game: Game, s: GameState, uid: number): GameState => act(s, `mech:train:lift:${uid}`, game).state;
/** Every way a card in the hand can be played now. */
const playsOf = (game: Game, s: GameState, uid: number): string[] => legalActions(game, s).filter((l) => l.action.t === "play" && (l.action.card as number) === uid).map((l) => l.key);

// ---- a card paid for in health --------------------------------------------------------------------------------------

describe("Dine and Dash, coupled: you can play cards you can't pay for, for 3 health for each energy you're short", () => {
  const game = gameWith({ dining_car: { coupled: [{ do: "while", what: "oweHealth", n: 3 }] }, steam_hammer: { cost: 2, played: [hits(10)] } });

  it("shows what the card takes, and takes the energy there is and the rest in health", () => {
    const { s, hand } = fightWith(game, { hand: ["steam_hammer", "brace"], cars: ["dining_car"], energy: 1 });
    expect(inHand(game, s, hand[0]!)).toMatchObject({ cost: 2, playable: true, health: 3 });
    // A card she can pay for takes none.
    expect(inHand(game, s, hand[1]!).health).toBeUndefined();
    const foe = foeOf(game, s);
    const after = play(s, hand[0]!, foe.uid, game).state;
    expect([energy(game, after), after.run.hp, foeOf(game, after).hp]).toEqual([0, s.run.hp - 3, foe.hp - 10]);
  });

  it("does not let her play a card that would take her last health, nor any she can't pay for without it", () => {
    const { s, hand } = fightWith(game, { hand: ["steam_hammer"], cars: ["dining_car"], energy: 0 });
    s.run.hp = 7;
    expect(playsOf(game, s, hand[0]!)).toHaveLength(1);
    s.run.hp = 6;
    expect(playsOf(game, s, hand[0]!)).toEqual([]);
    const without = fightWith(game, { hand: ["steam_hammer"], energy: 1 });
    expect(playsOf(game, without.s, without.hand[0]!)).toEqual([]);
    expect(inHand(game, without.s, without.hand[0]!).health).toBeUndefined();
  });

  it("never pays for a lay", () => {
    const { s, hand } = fightWith(game, { hand: ["steam_hammer"], cars: ["dining_car"], energy: 1 });
    expect(legalAction(game, s, `mech:train:lay:${hand[0]!}@2`)).toBeNull();
  });
});

// ---- Cinders played -------------------------------------------------------------------------------------------------

describe("Slingshot: you can play Cinders, each for 0 and 7 damage", () => {
  const slings = { do: "while", what: "playCinders", n: 7 } as const;
  const game = gameWith({ salvage_crew: { cost: 0, played: [{ do: "throw", n: 2, to: "hand" }, { ...slings, till: "turnEnd" }], coupled: [slings] } });

  it("played, it puts 2 Cinders in the hand, and each says what it does played and is thrown at a foe", () => {
    const { s, hand } = fightWith(game, { hand: ["salvage_crew", "cinder"] });
    const held = hand[1]!;
    expect(inHand(game, s, held)).toMatchObject({ playable: false });
    expect(inHand(game, s, held).text).toMatch(/^Can't be played\./);
    const slung = play(s, hand[0]!, null, game).state;
    expect(handOf(game, slung)).toHaveLength(3);
    for (const uid of handOf(game, slung)) {
      expect(inHand(game, slung, uid)).toMatchObject({ cost: 0, playable: true });
      expect(inHand(game, slung, uid).text).toMatch(/^Play: Deal 7 damage, and it's gone\./);
    }
    const foe = foeOf(game, slung);
    const after = playsAsSaid(game, slung, `play:${held}:e${foe.uid}`);
    expect(foeOf(game, after).hp).toBe(foe.hp - 7);
    // It is gone for the fight: not in the discard pile, and it burned nobody.
    const { piles } = read(after, game).enc;
    expect([piles.discard.includes(held), after.run.hp, trainIn(after, game).turn.count.played]).toEqual([false, s.run.hp, 2]);
  });

  it("lasts this turn when played and as long as it rides when coupled, and Cinders left in the hand still burn", () => {
    const { s, hand } = fightWith(game, { hand: ["salvage_crew", "cinder"] });
    const slung = play(s, hand[0]!, null, game).state;
    const next = endTurn(slung, "", game).state;
    expect(trainIn(next, game).lasting).toEqual([]);
    const { s: riding, hand: cinders } = fightWith(game, { hand: ["cinder"], cars: ["salvage_crew"] });
    expect(playsOf(game, riding, cinders[0]!)).toHaveLength(1);
    // The gang hits for 9 and each of the two Cinders held burned her for 2.
    expect(slung.run.hp - next.run.hp).toBe(9 + 3 * 2);
  });
});

// ---- a card that costs less, and one that comes back -------------------------------------------------------------------

describe("Graze: the next card you play this turn costs 1 less", () => {
  const game = gameWith({
    salvage_crew: { cost: 0, played: [{ do: "while", what: "cheaper", n: 1, till: "turnEnd", uses: 1 }], coupled: [{ do: "on", hears: "played", every: 3, then: [{ do: "block", n: 8 }] }] },
    steam_hammer: { cost: 2, played: [hits(10)] },
  });

  it("shows every card at its new cost until one is played, and a lay at its own", () => {
    const { s, hand } = fightWith(game, { hand: ["salvage_crew", "steam_hammer", "brace"], energy: 3 });
    const after = play(s, hand[0]!, null, game).state;
    expect([inHand(game, after, hand[1]!).cost, inHand(game, after, hand[2]!).cost]).toEqual([1, 0]);
    const laid = lay(game, after, hand[2]!, 1);
    expect(energy(game, laid)).toBe(2);
    expect(inHand(game, laid, hand[1]!).cost).toBe(1);
    const hammered = play(after, hand[1]!, foeOf(game, after).uid, game).state;
    expect([energy(game, hammered), inHand(game, hammered, hand[2]!).cost]).toEqual([2, 1]);
  });

  it("coupled, every third card played in a turn gains 8 Block", () => {
    const { s, hand } = fightWith(game, { hand: ["salvage_crew", "salvage_crew", "salvage_crew", "salvage_crew"], cars: ["salvage_crew"] });
    const blocks: number[] = [];
    let now = s;
    for (const uid of hand) {
      now = play(now, uid, null, game).state;
      blocks.push(read(now, game).enc.player.block);
    }
    expect(blocks).toEqual([0, 0, 8, 8]);
  });
});

describe("Return Ticket: the next card you play this turn that costs energy comes back to your hand and costs 1 less", () => {
  const game = gameWith({
    salvage_crew: { cost: 0, played: [{ do: "while", what: "comesBack", n: 1, till: "turnEnd", uses: 1 }] },
    mail_car: { cost: 0, played: [{ do: "block", n: 1 }] },
    steam_hammer: { cost: 2, played: [hits(10)] },
  });

  it("passes over a card that costs nothing, and brings the next one back once, a cheaper one", () => {
    const { s, hand } = fightWith(game, { hand: ["salvage_crew", "mail_car", "steam_hammer"], energy: 3 });
    const foe = foeOf(game, s);
    let now = play(play(s, hand[0]!, null, game).state, hand[1]!, null, game).state;
    expect(handOf(game, now)).toEqual([hand[2]]);
    now = play(now, hand[2]!, foe.uid, game).state;
    expect([energy(game, now), inHand(game, now, hand[2]!).cost]).toEqual([1, 1]);
    now = play(now, hand[2]!, foe.uid, game).state;
    expect([energy(game, now), handOf(game, now), foeOf(game, now).hp]).toEqual([0, [], foe.hp - 20]);
  });
});

// ---- laying -----------------------------------------------------------------------------------------------------------

describe("cards that cost nothing to lay", () => {
  const free = { do: "while", what: "freeLays" } as const;
  const game = gameWith({
    // Axle Grease.
    salvage_crew: { cost: 0, played: [{ ...free, till: "turnEnd", uses: 2 }], coupled: [{ ...free, first: 1 }] },
    // All Aboard!
    mail_car: { cost: 0, played: [{ do: "draw", n: 1 }, { ...free, till: "turnEnd" }], coupled: [{ do: "on", hears: "coupled", then: [{ do: "draw", n: 1 }] }] },
    // Loading Dock.
    coal_shovel: { coupled: [{ do: "while", what: "laidTimes", n: 2 }] },
    headbutt: { cost: 1, coupled: [hits(5)] },
  });

  it("Axle Grease played: the next 2 lays are free, the third is not, and one taken back gives its use back", () => {
    const { s, hand } = fightWith(game, { hand: ["salvage_crew", "headbutt", "headbutt", "headbutt"], energy: 3 });
    let now = play(s, hand[0]!, null, game).state;
    now = lay(game, lay(game, now, hand[1]!, 1), hand[2]!, 2);
    expect(energy(game, now)).toBe(3);
    now = lift(game, now, hand[2]!);
    now = lay(game, now, hand[3]!, 2);
    expect(energy(game, now)).toBe(3);
    now = lay(game, now, hand[2]!, 3);
    expect(energy(game, now)).toBe(2);
    // The energy it took is back too.
    expect(energy(game, lift(game, now, hand[2]!))).toBe(3);
  });

  it("coupled, the first lay of each turn is free, beside the card played: the first card laid is one of the next two", () => {
    const { s, hand } = fightWith(game, { hand: ["salvage_crew", "headbutt", "headbutt", "headbutt"], cars: ["salvage_crew"], energy: 3 });
    const greased = play(s, hand[0]!, null, game).state;
    expect(energy(game, lay(game, lay(game, greased, hand[1]!, 2), hand[2]!, 3))).toBe(3);
    // Alone it is one card a turn, and the next turn has its own.
    const bare = lay(game, lay(game, s, hand[1]!, 2), hand[2]!, 3);
    expect(energy(game, bare)).toBe(2);
    const next = endTurn(lay(game, s, hand[1]!, 2), "", game).state;
    const first = handOf(game, next)[0]!;
    expect(energy(game, lay(game, next, first, 3))).toBe(energy(game, next));
  });

  it("All Aboard! played: every lay is free for the rest of the turn; coupled, each card that couples draws one, for the next turn", () => {
    const { s, hand } = fightWith(game, { hand: ["mail_car", "headbutt", "headbutt"], draw: ["headbutt"], energy: 0 });
    let now = play(s, hand[0]!, null, game).state;
    expect(handOf(game, now)).toHaveLength(3);
    for (const [i, uid] of handOf(game, now).entries()) now = lay(game, now, uid, i + 1);
    expect(energy(game, now)).toBe(0);

    const riding = fightWith(game, { hand: ["headbutt", "headbutt"], cars: ["mail_car"], energy: 3 });
    const laid = lay(game, lay(game, riding.s, riding.hand[0]!, 2), riding.hand[1]!, 3);
    const plain = endTurn(riding.s, "", game).state;
    expect(handOf(game, endTurn(laid, "", game).state).length - handOf(game, plain).length).toBe(2);
  });

  it("Loading Dock coupled: a card laid activates twice as it couples", () => {
    const { s, hand } = fightWith(game, { hand: ["headbutt"], cars: ["coal_shovel"], energy: 3 });
    const foe = foeOf(game, s);
    const laid = lay(game, s, hand[0]!, 2);
    const { said, state } = endsAsSaid(game, laid);
    // Twice as it couples, and once in the next turn's pass.
    expect(said.cars.filter((c) => c.card === hand[0]).map((c) => c.when)).toEqual(["laid", "laid", "pass"]);
    expect(foeOf(game, state).hp).toBe(foe.hp - 15);
  });
});

describe("Rivet Gun", () => {
  it("played, it hits once more for each card laid this turn, and they stay laid", () => {
    const { s, hand } = fightWith(fixture, { hand: ["rivet_gun", "brace", "brace"], energy: 3 });
    const foe = foeOf(fixture, s);
    const took = (from: GameState): number => foe.hp - foeOf(fixture, play(from, hand[0]!, foe.uid).state).hp;
    const one = lay(fixture, s, hand[1]!, 1);
    const two = lay(fixture, one, hand[2]!, 3);
    expect([took(s), took(one), took(two)]).toEqual([5, 10, 15]);
    expect(legalAction(fixture, two, `mech:train:lift:${hand[1]!}`)).not.toBeNull();
    expect(legalAction(fixture, play(two, hand[0]!, foe.uid).state, `mech:train:lift:${hand[1]!}`)).toBeNull();
  });
});

// ---- what a card in the hand says laying it costs --------------------------------------------------------------------

// Regression (a stranger's fight, 2026-12-24): a card that had come back to the hand with a Knuckle Coupler said 1 and laid
// for nothing, so other cards were paid for first and the free ones thrown away with the hand.
describe("a card in the hand says what laying it costs now, where playing it costs something else", () => {
  const game = gameWith(
    { rivet_gun: { cost: 0, played: [{ do: "destroy", who: "front", to: "hand" }] }, brace: { cost: 1, played: [{ do: "while", what: "cheaper", n: 1, till: "turnEnd", uses: 1 }] }, headbutt: { cost: 1, played: [hits(6)], coupled: [hits(2)] } },
    { ash_pan: [{ do: "while", what: "freeBack" }], salt_lick: [{ do: "while", what: "freeLays", first: 1 }] },
  );
  /** Each card of the hand: what it costs to play, what it says laying it costs, and what laying it takes. */
  const prices = (s: GameState) =>
    handOf(game, s).map((uid) => {
      const { cost, text } = inHand(game, s, uid);
      const says = /\b(?:coupled?|lay it) for (\d+)\b/i.exec(text)?.[1];
      return [cost, says === undefined ? null : Number(says), energy(game, s) - energy(game, lay(game, s, uid, trainIn(s, game).flatcars))];
    });

  it("one that came back lays for nothing, and says so", () => {
    const { s, hand, cars } = fightWith(game, { hand: ["rivet_gun", "headbutt"], cars: ["headbutt"], energy: 5, fittings: ["ash_pan"] });
    expect(prices(s)).toEqual([[0, 1, 1], [1, null, 1]]);
    const off = playsAsSaid(game, s, `play:${hand[0]!}`);
    expect([handOf(game, off), prices(off)]).toEqual([[hand[1], cars[0]], [[1, null, 1], [1, 0, 0]]]);
  });

  it("every one says it while the next lay is free, a Cinder too, and none once that is used", () => {
    const { s, hand } = fightWith(game, { hand: ["rivet_gun", "headbutt", "headbutt", "cinder"], energy: 5, fittings: ["salt_lick"] });
    expect(prices(s)).toEqual([[0, null, 0], [1, 0, 0], [1, 0, 0], [null, 0, 0]]);
    expect(prices(lay(game, s, hand[1]!, 1))).toEqual([[0, 1, 1], [1, null, 1], [null, 1, 1]]);
  });

  it("one made cheaper to play is no cheaper to lay", () => {
    const { s, hand } = fightWith(game, { hand: ["brace", "headbutt"], energy: 5 });
    expect(prices(play(s, hand[0]!, null, game).state)).toEqual([[0, 1, 1]]);
  });
});

// ---- a card that came back to the hand ------------------------------------------------------------------------------

describe("Knuckle Coupler: every card that came back to your hand costs nothing to lay that turn", () => {
  const game = gameWith({ rivet_gun: { cost: 0, played: [{ do: "destroy", who: "front", to: "hand" }] }, headbutt: { cost: 2, played: [hits(6)], coupled: [hits(2)] } }, { ash_pan: [{ do: "while", what: "freeBack" }], salt_lick: [{ do: "while", what: "freeLays", first: 1 }] });
  const paid = (s: GameState, uid: number, on: number): number => energy(game, s) - energy(game, lay(game, s, uid, on));

  it("one taken off a carriage lays for nothing, one that was in the hand costs what it did, and neither is any cheaper to play", () => {
    const { s, hand, cars } = fightWith(game, { hand: ["rivet_gun", "headbutt"], cars: ["headbutt"], energy: 5, fittings: ["ash_pan"] });
    const off = playsAsSaid(game, s, `play:${hand[0]!}`);
    expect([paid(off, cars[0]!, 1), paid(off, hand[1]!, 1), inHand(game, off, cars[0]!).cost]).toEqual([0, 2, 2]);
    // With the end of the turn it is the same price, whatever stands beside it in the payload.
    const broke = edit(off, (es) => void (es.enc.player.energy = 2), game);
    expect(legalAction(game, broke, `endTurn:${cars[0]!}@1,${hand[1]!}@2`)).not.toBeNull();
    expect(legalAction(game, edit(off, (es) => void (es.enc.player.energy = 1), game), `endTurn:${cars[0]!}@1,${hand[1]!}@2`)).toBeNull();
    const without = fightWith(game, { hand: ["rivet_gun"], cars: ["headbutt"], energy: 5 });
    expect(paid(playsAsSaid(game, without.s, `play:${without.hand[0]!}`), without.cars[0]!, 1)).toBe(2);
  });

  it("takes no use of what makes the first lay free", () => {
    const { s, hand, cars } = fightWith(game, { hand: ["rivet_gun", "headbutt"], cars: ["headbutt"], energy: 5, fittings: ["ash_pan", "salt_lick"] });
    const off = playsAsSaid(game, s, `play:${hand[0]!}`);
    const one = lay(game, off, cars[0]!, 1);
    expect([energy(game, off) - energy(game, one), paid(one, hand[1]!, 2)]).toEqual([0, 0]);
  });

  it("is for that turn alone, and not for a card played and drawn again", () => {
    const { s, hand, cars } = fightWith(game, { hand: ["rivet_gun"], cars: ["headbutt"], energy: 5, fittings: ["ash_pan"] });
    const off = playsAsSaid(game, s, `play:${hand[0]!}`);
    const foe = foeOf(game, off).uid;
    const played = play(off, cars[0]!, foe, game).state;
    const again = edit(played, (es) => {
      es.enc.piles.discard = es.enc.piles.discard.filter((u) => u !== cars[0]);
      es.enc.piles.hand.push({ uid: cars[0]!, paired: false });
    }, game);
    expect([paid(again, cars[0]!, 1), trainIn(off, game).turn.returned, trainIn(played, game).turn.returned]).toEqual([2, [cars[0]], []]);
    expect(trainIn(endTurn(off, "", game).state, game).turn.returned ?? []).toEqual([]);
  });

  it("counts a carriage that burned up as the last turn ended, and one a foe took off in its turn", () => {
    const { s, cars } = fightWith(game, { hand: [], cars: ["headbutt", "headbutt"], energy: 5, fittings: ["ash_pan"] });
    const { state } = endsAsSaid(game, edit(s, (_es, t) => void (t.alight = { [String(cars[0])]: 1 }), game));
    expect([trainIn(state, game).turn.returned, paid(state, cars[0]!, 1)]).toEqual([[cars[0]], 0]);
    const own = gameWith({ brace: { coupled: [{ do: "on", hears: "lost", who: "self", then: [{ do: "return", who: "self", to: "hand" }] }] } }, { ash_pan: [{ do: "while", what: "freeBack" }] }, gameOfFoes({ own: { name: "Hand", role: "regular", hp: 60, data: { at: "alongside" }, cycle: [move("Bite", "fist", [onCar(9, "car:rear")])] } }, ["own"]));
    const f = fightWith(own, { hand: [], cars: ["brace"], energy: 5, fittings: ["ash_pan"], foes: "second" });
    const next = endsAsSaid(own, f.s).state;
    expect([handOf(own, next).includes(f.cars[0]!), energy(own, next) - energy(own, lay(own, next, f.cars[0]!, 1))]).toEqual([true, 0]);
  });
});
