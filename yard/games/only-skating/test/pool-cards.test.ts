// The pool's cards (docs/yard/only-skating/pool.md), each played on a real fight: what it says happens, by the number its
// words say, at the moment they name.

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "../../../packages/core/src/index.ts";
import { cardTextAt, legalActions, observe } from "../../../packages/core/src/index.ts";
import { game as pack } from "../content/index.ts";
import type { CardKey } from "../content/keys.ts";
import { STARTER, card, part } from "../content/keys.ts";
import { landingOf } from "../mechanics/line/landing.ts";
import type { LineState } from "../mechanics/types.ts";
import { LINE_EV } from "../mechanics/types.ts";
import { edit, endTurn, fightOf, inHand, lineIn, mechEvents, play, read } from "./helpers/fight.ts";
import { plantHand } from "./helpers/fixture.ts";
import { testFight, withTestFoes } from "./helpers/foes.ts";

const game: Game = withTestFoes(pack);

/** A fight against these foes (`bite` hits hard, `dummy` softly, `seer_pair` is two), 999 health each, with these cards in hand and energy to play them all. */
const at = (keys: readonly CardKey[], foe = "dummy", fixed: readonly CardKey[] = []): GameState => {
  const s = plantHand(game, fightOf(game, testFight(foe), [...STARTER, ...keys]), keys, 20);
  return edit(game, s, (es) => {
    for (const c of Object.values(es.run.deck)) if (fixed.includes(c.card as string as CardKey)) Object.assign(c, { tier: 1 });
    for (const e of es.enc.enemies) Object.assign(e, { hp: 999, maxHp: 999 });
    es.run.gold = 100;
  });
};
const cast = (s: GameState, k: CardKey, on?: number): ReturnType<typeof play> => play(game, s, inHand(game, s, k)[0]!, on);
const playAll = (s: GameState, keys: readonly CardKey[]): GameState => keys.reduce((x, k) => cast(x, k).state, s);
const played = (keys: readonly CardKey[], foe?: string, fixed?: readonly CardKey[]): GameState => playAll(at(keys, foe, fixed), keys);
const line = (s: GameState): LineState => lineIn(game, s);
const foes = (s: GameState): readonly number[] => read(game, s).enc.enemies.map((e) => e.uid as number);
const land = (s: GameState): GameState => endTurn(game, s, `land:${foes(s)[0]!}`).state;
const ride = (s: GameState): GameState => endTurn(game, s, "ride").state;
const energy = (s: GameState): number => read(game, s).enc.player.energy;
const hand = (s: GameState): number => read(game, s).enc.piles.hand.length;
const hp = (s: GameState): number => read(game, s).run.hp;
const lost = (s: GameState): readonly number[] => read(game, s).enc.enemies.map((e) => e.maxHp - e.hp);
const deals = (s: GameState): number => landingOf(read(game, s), line(s), foes(s)[0]!).deals;
const text = (k: CardKey, tier = 0): string => cardTextAt({ game, combat: null }, game.content.cards[card(k)]!, tier);
const canPlay = (s: GameState, k: CardKey): boolean => legalActions(game, s).some((l) => l.action.t === "play" && l.action.card === inHand(game, s, k)[0]);

describe("the pool's words", () => {
  it("say what each card does, as a person would", () => {
    expect(
      (["show_off", "tough_crowd", "come_at_me", "hospital_flip", "drop_in", "slam_section", "energy_drink", "put_money_on_it", "let_it_ride", "hung_up", "stomp", "cannonball"] as const).map((k) => [text(k), text(k, 1)]),
    ).toMatchInlineSnapshot(`
      [
        [
          "+3 to the line, plus 2 for each card left in your hand. A hand trick.",
          "+3 to the line, plus 2 for each card left in your hand. A hand trick. Gain 2 Block for each card left in your hand.",
        ],
        [
          "+3 to the line, plus 3 for each foe standing. A spin.",
          "+3 to the line, plus 3 for each foe standing. A spin. Put a spin on the bar for each foe past the first.",
        ],
        [
          "A flip. Add what is coming at you this turn to the line.",
          "Pocket. A flip. Add what is coming at you this turn to the line.",
        ],
        [
          "+12 to the line. Two flips. Wipe out.",
          "+12 to the line. Two flips. Wipe out. Land: this is back in your hand next turn.",
        ],
        [
          "Draw 3 cards and wipe out.",
          "Draw 3 cards, gain 1 energy and wipe out.",
        ],
        [
          "Style. When you wipe out, draw 2 cards and gain 1 energy.",
          "Style. When you wipe out, draw 2 cards and gain 1 energy. Wiping out takes no health from you.",
        ],
        [
          "Pay 10 coin to gain 2 energy and draw 1 card.",
          "Pocket. Pay 10 coin to gain 2 energy and draw 1 card.",
        ],
        [
          "Pay 15 coin to add 1 to the multiplier.",
          "Pay all your coin to add 1 to the multiplier for every 15.",
        ],
        [
          "+4 to the line. A hand trick. Ride: add 1 to the multiplier.",
          "+4 to the line. Two hand tricks. Ride: add 1 to the multiplier.",
        ],
        [
          "+4 to the line. A grind. Gain 4 Block. This stays in the line when you land.",
          "+4 to the line. A grind. Gain 4 Block. This and the trick before it stay in the line when you land.",
        ],
        [
          "Land the line now. Your turn goes on.",
          "Land the line now and draw 2 cards. Your turn goes on.",
        ],
        [
          "+6 to the line. Two hand tricks. Land the line on every foe. Your turn goes on.",
          "+6 to the line. Two hand tricks. Land the line on every foe and draw 1 card for each foe it hits. Your turn goes on.",
        ],
      ]
    `);
  });
});

describe("counts", () => {
  it("Show Off: 2 for each card left in hand, and the Block for each when fixed", () => {
    const s = cast(at(["show_off", "ollie", "ollie"]), "show_off").state;
    expect([line(s).trickPoints, read(game, s).enc.player.block]).toEqual([3 + 2 * 2, 0]);
    const f = cast(at(["show_off", "ollie", "ollie"], "dummy", ["show_off"]), "show_off").state;
    expect([line(f).trickPoints, read(game, f).enc.player.block]).toEqual([7, 4]);
  });
  it("Tough Crowd: 3 for each foe standing; fixed, a spin for each", () => {
    expect([line(played(["tough_crowd"])).trickPoints, line(played(["tough_crowd"], "seer_pair")).trickPoints]).toEqual([6, 9]);
    expect(line(played(["tough_crowd"], "seer_pair", ["tough_crowd"])).bar.spin).toBe(2);
    expect(line(played(["tough_crowd"], "dummy", ["tough_crowd"])).bar.spin).toBe(1);
  });
  it("Come At Me: adds what the foes will hit her for, without the closing-in hit", () => {
    const s = at(["come_at_me"], "bite");
    const v = observe(game, s).screen;
    const coming = v.view === "encounter" ? v.incoming.total : -1;
    expect(coming).toBeGreaterThan(0);
    expect(line(cast(s, "come_at_me").state).trickPoints).toBe(coming);
  });
});

describe("the slam", () => {
  it("Hospital Flip: she falls as it is played: 4 health now, an energy next turn, and the line kept", () => {
    const s = at(["hospital_flip"]);
    const after = cast(s, "hospital_flip").state;
    expect([hp(s) - hp(after), energy(s) - energy(after), line(after).trickPoints, line(after).bar.flip]).toEqual([4, 0, 12, 2]);
    expect(energy(land(after))).toBe(2);
    expect(energy(land(played(["hospital_flip", "hospital_flip"])))).toBe(1);
  });
  it("Hospital Flip, fixed: a landing brings it back to her hand next turn", () => {
    expect(inHand(game, land(played(["hospital_flip"], "dummy", ["hospital_flip"])), "hospital_flip").length).toBe(1);
  });
  it("Slam Section: a fall from a card pays at once, and one from a ride with the next draw; fixed, it takes no health", () => {
    const s = at(["slam_section", "drop_in"]);
    const down = playAll(s, ["slam_section"]);
    const after = cast(down, "drop_in").state;
    expect([hand(after), energy(after) - energy(down)]).toEqual([5, 1]);
    const hit = edit(game, played(["slam_section", "ollie"], "bite"), (es) => void ((es.enc.mech!["line"] as unknown as LineState).grip = 0));
    const next = ride(hit);
    expect([hand(next), energy(next)]).toEqual([5 + 2, 3 - 1 + 1]);
    const soft = at(["slam_section", "drop_in"], "dummy", ["slam_section"]);
    expect(hp(soft) - hp(playAll(soft, ["slam_section", "drop_in"]))).toBe(0);
  });
});

describe("the purse", () => {
  it("Energy Drink: 10 coin for 2 energy and a card, and no play without the coin", () => {
    const s = at(["energy_drink"]);
    const after = cast(s, "energy_drink").state;
    expect([read(game, after).run.gold, energy(after) - energy(s), hand(after)]).toEqual([90, 2, 1]);
    expect([canPlay(s, "energy_drink"), canPlay(edit(game, s, (es) => void (es.run.gold = 9)), "energy_drink")]).toEqual([true, false]);
  });
  it("Put Money on It: 15 coin add 1 to the multiplier until she lands; fixed, every 15 she has", () => {
    const s = played(["put_money_on_it", "kickflip"]);
    const plain = played(["kickflip"]);
    expect(deals(s) - deals(plain)).toBe(9);
    expect([line(ride(s)).mult, line(land(s)).mult]).toEqual([1, 0]);
    const all = cast(at(["put_money_on_it"], "dummy", ["put_money_on_it"]), "put_money_on_it").state;
    expect([line(all).mult, read(game, all).run.gold]).toEqual([6, 0]);
  });
});

describe("what outlasts a landing", () => {
  it("Let It Ride: each ride adds 1 to the multiplier", () => {
    const s = played(["let_it_ride"]);
    expect([line(ride(s)).mult, line(ride(ride(s))).mult]).toEqual([1, 2]);
  });
  it("Hung Up: it stays in the line with its points and its grind; fixed, the trick before it too", () => {
    const s = land(played(["kickflip", "hung_up"]));
    expect([line(s).cards.map((c) => c.key), line(s).trickPoints, line(s).bar]).toEqual([["hung_up"], 4, { spin: 0, grind: 1, hands: 0, flip: 0 }]);
    const f = land(played(["kickflip", "hung_up"], "dummy", ["hung_up"]));
    expect([line(f).cards.map((c) => c.key), line(f).trickPoints, line(f).bar]).toEqual([["kickflip", "hung_up"], 13, { spin: 0, grind: 1, hands: 0, flip: 1 }]);
    // It is there to land again with nothing played.
    expect(lost(land(s))[0]!).toBeGreaterThan(lost(s)[0]!);
  });
  it("a trick that stayed is none of the next landing's for the golden hand", () => {
    const s = land(played(["ollie_180", "ollie_flip", "five_o", "kickflip", "hung_up"]));
    const gold = read(game, s).run.gold;
    expect(gold).toBeGreaterThan(100);
    const four = playAll(plantHand(game, s, ["ollie_180", "ollie_flip", "five_o", "kickflip"], 20), ["ollie_180", "ollie_flip", "five_o", "kickflip"]);
    expect(read(game, land(four)).run.gold).toBe(gold);
  });
});

describe("a landing in the middle of her turn", () => {
  it("Stomp: lands on the foe it is played at, and the turn goes on with her hand, energy and Block", () => {
    const s = playAll(at(["kickflip", "stomp", "bail_out", "ollie"], "seer_pair"), ["kickflip", "bail_out"]);
    const whole = deals(s);
    const { state, events } = cast(s, "stomp", foes(s)[1]);
    expect([lost(state), line(state).cards.length, line(state).landings, energy(state), hand(state), read(game, state).enc.player.block]).toEqual([[0, whole], 0, 1, energy(s), 1, read(game, s).enc.player.block]);
    expect(mechEvents(events).filter((e) => e.ev === LINE_EV.landed).length).toBe(1);
    expect(line(cast(state, "ollie").state).plainPoints).toBe(6);
  });
  it("Stomp: not on an empty line", () => {
    const s = at(["stomp", "kickflip"]);
    expect([canPlay(s, "stomp"), canPlay(cast(s, "kickflip").state, "stomp")]).toEqual([false, true]);
  });
  it("Cannonball: the whole line, itself in it, on every foe; fixed, a card for each foe hit", () => {
    const s = at(["kickflip", "cannonball"], "seer_pair", ["cannonball"]);
    const after = cast(cast(s, "kickflip").state, "cannonball").state;
    const both = lost(after);
    expect(both[0]).toBe(both[1]);
    // 9 and 6, times a flip and two hand tricks, of two kinds.
    expect(both[0]).toBe(Math.floor(15 * (1 + 3 * 0.25 + 0.5)));
    expect([line(after).cards.length, hand(after)]).toEqual([0, 2]);
  });
  it("is a landing in full: the closing-in hit starts again, and what lands with it happens", () => {
    const s = cast(plantHand(game, ride(playAll(at(["windmill", "stomp"]), ["windmill"])), ["stomp"], 20), "stomp", foes(at(["stomp"]))[0]).state;
    expect([line(s).closing, line(s).bar.spin]).toEqual([0, 1]);
  });
});

describe("symbols a card puts on the bar", () => {
  it("give the Block her parts give for them, as a trick's do", () => {
    // Regression: Brass Kicktail gave nothing for a spin a card or a Style put there.
    const s = edit(game, at(["vertigo"]), (es) => void es.run.relics.push(part("brass_kicktail")));
    const next = ride(cast(s, "vertigo").state);
    expect([line(next).bar.spin, read(game, next).enc.player.block]).toEqual([2, 2 * 2]);
  });
});
