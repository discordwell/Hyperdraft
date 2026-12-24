// The pool's cards (docs/yard/only-skating/pool.md), each played on a real fight: what it says happens, by the number its
// words say, at the moment they name.

import { describe, expect, it } from "vitest";
import type { CardUid, EncounterView, Game, GameState, LogEntry } from "../../../packages/core/src/index.ts";
import { cardTextAt, legalActions, observe } from "../../../packages/core/src/index.ts";
import { game as pack } from "../content/index.ts";
import type { CardKey, PartKey } from "../content/keys.ts";
import { STARTER, card, fight, part } from "../content/keys.ts";
import { featsOn } from "../mechanics/feats.ts";
import { lineTuning } from "../mechanics/line/tuning.ts";
import { landingOf } from "../mechanics/line/landing.ts";
import type { LineState, LineView } from "../mechanics/types.ts";
import { LINE, LINE_EV } from "../mechanics/types.ts";
import { act, edit, endTurn, fightOf, flat, inHand, lineIn, mechEvents, play, read } from "./helpers/fight.ts";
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
/** The hits on her as she rides on, in order. */
const hitsOn = (s: GameState): readonly number[] => flat(endTurn(game, s, "ride").events as unknown as readonly LogEntry[]).flatMap((e) => (e.e === "hit" && e.target.unit === "player" ? [e.amount] : []));
const sum = (ns: readonly number[]): number => ns.reduce((n, x) => n + x, 0);
const deals = (s: GameState): number => landingOf(read(game, s), line(s), foes(s)[0]!).deals;
const text = (k: CardKey, tier = 0): string => cardTextAt({ game, combat: null }, game.content.cards[card(k)]!, tier);
const canPlay = (s: GameState, k: CardKey): boolean => legalActions(game, s).some((l) => l.action.t === "play" && l.action.card === inHand(game, s, k)[0]);

describe("the pool's words", () => {
  it("say what each card does, as a person would", () => {
    expect(
      (["show_off", "tough_crowd", "come_at_me", "hospital_flip", "drop_in", "slam_section", "energy_drink", "put_money_on_it", "let_it_ride", "hung_up", "stomp", "cannonball", "call_it_a_night", "blindside", "hush_money", "barricade", "victory_lap", "do_a_kickflip", "primo", "getting_warmer", "hair_trigger", "noise_complaint", "curl_up", "loose_board", "lunch_money", "photo_incentive", "crowd_surf", "rail_burn", "layback", "look_no_hands", "tre_flip", "run_it_back", "muscle_memory", "hurricane", "axle_stall", "caveman", "timber", "everything_is_a_ledge", "jersey_barrier", "method", "break_a_leg", "roast_beef", "kick_out", "chicken", "stunt_double", "no_comply", "bomb_the_hill", "push", "shrapnel", "easy_come", "too_easy", "pop_out", "no_pads", "sweep_the_spot", "hold_my_drink", "full_send", "seeing_stars", "sleep_when_youre_dead", "dominoes", "say_yes", "disaster", "juggling_act", "duck", "steeze", "encore", "fingerflip", "cover_shot", "too_cool", "bank_it", "where_am_i", "on_a_roll", "broken_record", "ledge_hog", "eat_it", "gazelle_flip", "impossible", "did_you_see_that", "whiplash_claim", "salad_grind", "bluntslide", "nightmare_flip", "manual", "say_your_prayers", "when_in_rome", "not_yet", "long_way_round"] as const).map((k) => [text(k), text(k, 1)]),
    ).toMatchInlineSnapshot(`
      [
        [
          "+3 to the line, plus 4 for each card left in hand. A hand trick.",
          "+3 to the line, plus 4 for each card left in hand. A hand trick. Gain 2 Block for each too.",
        ],
        [
          "A spin. Put a spin on the bar and add 5 to the line for each foe standing.",
          "A spin. Put a spin on the bar and add 9 to the line for each foe standing.",
        ],
        [
          "A flip. Add what is coming at you this turn to the line.",
          "Pocket. A flip. Add what is coming at you this turn to the line.",
        ],
        [
          "+12 to the line. Two flips. Wipe out.",
          "+12 to the line. Two flips. Wipe out. Land: this is back in hand next turn.",
        ],
        [
          "Draw 3 cards and wipe out.",
          "Draw 3 cards, gain 1 energy and wipe out.",
        ],
        [
          "Style. When you wipe out, draw 2 cards and gain 1 energy.",
          "Style. When you wipe out, draw 2 cards and gain 1 energy. Wiping out costs no health.",
        ],
        [
          "Pay 10 coin to gain 2 energy and draw 1 card.",
          "Pocket. Pay 10 coin to gain 2 energy and draw 1 card.",
        ],
        [
          "Pay all your coin to add 1 to the multiplier for every 10.",
          "Pay all your coin to add 1 to the multiplier for every 5.",
        ],
        [
          "+8 to the line. A hand trick. Ride: add 1 to the multiplier for each ride on this line.",
          "+8 to the line. Two hand tricks. Ride: add 1 to the multiplier for each ride on this line.",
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
          "Three hand tricks. Land on every foe. Your turn goes on.",
          "Three hand tricks. Land on every foe. Your turn goes on.",
        ],
        [
          "Discard your hand to draw that many more cards and gain 1 more energy next turn.",
          "Discard your hand to draw 1 more card and gain 1 more energy next turn for each card.",
        ],
        [
          "+3 to the line. A spin. Discard your hand to put a spin on the bar for each card.",
          "+3 to the line. A spin. Discard your hand to put a spin on the bar for each card.",
        ],
        [
          "Pay 10 coin to halve their hits until your next turn.",
          "Pocket. Pay 10 coin to halve their hits until your next turn.",
        ],
        [
          "+3 to the line. A grind. Gain 6 Block for each foe standing.",
          "+3 to the line. A grind. Gain 6 Block for each foe standing. Ride: the same again.",
        ],
        [
          "Style. On your first shuffle each turn, gain 2 energy.",
          "Style. On your first shuffle each turn, gain 2 energy and draw 2 cards.",
        ],
        [
          "Put a Kickflip in your hand for this fight.",
          "Put two Kickflips in your hand for this fight.",
        ],
        [
          "+2 to the line. A flip. Lose 1 health for each other flip this turn. This is back in hand. Never stale.",
          "+2 to the line. Two flips. Lose 1 health for each other flip this turn. This is back in hand. Never stale.",
        ],
        [
          "Style. When you land, your next line starts with 3 points for each landing this fight.",
          "Style. When you land, your next line starts with 5 points for each landing this fight.",
        ],
        [
          "Style. Every third trick in a turn adds 2 to the multiplier and lands the line. Your turn goes on.",
          "Style. Every third trick in a turn adds 2 to the multiplier and lands the line. Your turn goes on.",
        ],
        [
          "Style. When you ride on, every foe loses health equal to half the points in your line.",
          "Style. When you ride on, every foe loses health equal to the points in your line.",
        ],
        [
          "A hand trick. Discard your hand to gain 6 Block for each card.",
          "A hand trick. Discard your hand to gain 6 Block for each card. Your Block lasts another turn.",
        ],
        [
          "Style. When you wipe out, the foe on least health takes 8 for each trick in the line.",
          "Style. When you wipe out, every foe takes 8 for each trick in the line.",
        ],
        [
          "+6 to the line. A flip. When this fells a foe, gain 20 coin.",
          "+6 to the line. A flip. When this fells a foe, gain 20 coin and this is back in hand next turn.",
        ],
        [
          "Snap. +6 damage. Gain 8 coin for each kind on the bar.",
          "Snap. +6 damage. Gain 7 coin for each symbol on the bar.",
        ],
        [
          "Style. Each turn, put a hand trick on the bar for each foe standing.",
          "Style. Each turn, put a hand trick on the bar and add 3 to the line for each foe standing.",
        ],
        [
          "+4 to the line. A grind. Gain 4 Block. Ride: lose 2 health and put two grinds on the bar.",
          "+4 to the line. A grind. Gain 4 Block. Ride: lose 2 health and put two grinds and a hand trick on the bar.",
        ],
        [
          "+3 to the line. A grind and a hand trick. Gain 4 Block. In the line: when you spend a Grip, gain 6 Block.",
          "+3 to the line. A grind and two hand tricks. Gain 4 Block. In the line: when you spend a Grip, gain 6 Block.",
        ],
        [
          "+3 to the line. A flip. Spend 1 Grip to gain 1 energy.",
          "+3 to the line. A flip. Spend all your Grip to gain 1 energy for each.",
        ],
        [
          "+5 to the line. A flip. In the line: every third trick in a turn puts two spins on the bar.",
          "+5 to the line. A flip. In the line: every third trick in a turn puts a spin on the bar for each flip on it.",
        ],
        [
          "+4 to the line. A hand trick. Land: everything but this stays in the line.",
          "+4 to the line. A hand trick. Land: everything but this stays in the line.",
        ],
        [
          "Style. On your first shuffle each turn, double everything on the bar.",
          "Style. On your first shuffle each turn, double everything on the bar.",
        ],
        [
          "Two grinds and a spin. Gain 10 Block. Ride: put a spin on the bar for each grind on it.",
          "Three grinds and a spin. Gain 10 Block. Ride: put a spin on the bar for each grind on it.",
        ],
        [
          "+3 to the line. A grind. Gain 5 Block. Ride: gain 6 Block for each ride on this line.",
          "+3 to the line. Two grinds. Gain 5 Block. Ride: gain 6 Block for each ride on this line.",
        ],
        [
          "+4 to the line. A grind. Gain 4 Block. Spend all your Block to add 1 to the multiplier for every 6.",
          "+4 to the line. A grind. Gain 4 Block. Spend all your Block to add 1 to the multiplier for every 6.",
        ],
        [
          "+3 to the line. A grind. Gain 6 Block. Spend all your Block. Every foe loses that much health.",
          "+3 to the line. A grind. Gain 6 Block. Spend all your Block. Every foe loses 1.5 times that much health.",
        ],
        [
          "Style. When you gain Block, put a grind on the bar.",
          "Style. When you gain Block, put a grind on the bar.",
        ],
        [
          "+2 to the line. A grind. Gain 3 Block. Double your Block.",
          "+2 to the line. A grind. Gain 3 Block. Double your Block. Your Block lasts another turn.",
        ],
        [
          "A hand trick. Spend all your Grip to put a spin on the bar for each.",
          "A hand trick. Spend all your Grip to put a spin on the bar and add 3 to the line for each.",
        ],
        [
          "A hand trick. Lose 3 health. Add 1 to the multiplier for each hand trick on the bar.",
          "Two hand tricks. Lose 3 health. Add 1 to the multiplier for each hand trick on the bar.",
        ],
        [
          "+5 to the line. A hand trick. Gain 1 Grip for each hand trick on the bar.",
          "+5 to the line. A hand trick. Gain 1 Grip for each symbol on the bar.",
        ],
        [
          "Two hand tricks. Ride: when a foe hits you, land on it.",
          "Two hand tricks. Ride: when a foe hits you, land on it. Land: this is back in hand next turn.",
        ],
        [
          "+4 to the line. A hand trick. Ride: spend 2 Grip to make every foe lose its turn.",
          "+4 to the line. Two hand tricks. Ride: spend 1 Grip to make every foe lose its turn.",
        ],
        [
          "Style. When a foe hits you, the last trick in your line happens again.",
          "Style. When a foe hits you, the last trick in your line happens again.",
        ],
        [
          "A flip. In the line: you can't wipe out and nothing leaves the bar.",
          "A flip. In the line: you can't wipe out and nothing leaves the bar. Ride: put a flip on the bar.",
        ],
        [
          "+5 damage. Ride: gain 1 energy next turn for each ride on this line.",
          "+5 damage. Ride: gain 1 energy and draw 1 card next turn for each ride on this line.",
        ],
        [
          "Gain 1 energy for each kind on the bar and empty the bar.",
          "Gain 1 energy for each kind on the bar and lose one of each.",
        ],
        [
          "Style. When you lose a symbol from the bar, the foe on least health takes 8.",
          "Style. When you lose a symbol from the bar, every foe takes 8.",
        ],
        [
          "Style. When you lose a symbol from the bar, draw 1 more card next turn.",
          "Style. When you lose a symbol from the bar, draw 1 more card next turn.",
        ],
        [
          "Style. Each turn, if no hit got through last turn, put one of each missing kind on the bar.",
          "Style. Each turn, if no hit got through last turn, put two of each missing kind on the bar.",
        ],
        [
          "+4 to the line. A flip. Draw 1 card for every 5 Block you hold.",
          "+4 to the line. A flip. Draw 1 card for every 3 Block you hold.",
        ],
        [
          "Style. Block you would gain goes into the line as points instead, twice over.",
          "Style. Block you would gain goes into the line as points instead, twice over.",
        ],
        [
          "+3 to the line. A grind. Gain 5 Block. Snap a card from your hand.",
          "+3 to the line. A grind. Gain 5 Block. Snap up to three cards from your hand.",
        ],
        [
          "+3 to the line. A hand trick. In the line: each card left in hand adds 1 to the multiplier.",
          "+3 to the line. A hand trick. In the line: each card left in hand adds 2 to the multiplier.",
        ],
        [
          "A spin. Spend all your energy to put a spin on the bar and add 6 to the line for each.",
          "A spin. Spend all your energy to put two spins on the bar for each.",
        ],
        [
          "Style. When you lose health, put two spins on the bar.",
          "Style. When you lose health, put two spins on the bar.",
        ],
        [
          "Style. Each turn, lose 3 health and gain 2 energy.",
          "Style. Each turn, lose 3 health, gain 2 energy and draw 1 card.",
        ],
        [
          "+5 to the line. A flip. When this fells a foe, the others lose the health it started with.",
          "+5 to the line. A flip. When this fells a foe, the others lose twice the health it started with.",
        ],
        [
          "Snap. Gain 2 energy and draw 2 cards. Two of the Catch's Bailiffs walk in for this fight.",
          "Gain 2 energy and draw 2 cards. Two of the Catch's Bailiffs walk in for this fight.",
        ],
        [
          "+8 to the line. Two spins. Ride: wipe out.",
          "+8 to the line. Two spins. Ride: wipe out and add 15 to the line.",
        ],
        [
          "+6 to the line. A flip. Put a flip on the bar for each card left in hand.",
          "+6 to the line. A flip. Put two flips on the bar for each card left in hand.",
        ],
        [
          "Snap. Gain Block equal to what is coming at you this turn. Draw 1 card.",
          "Gain Block equal to what is coming at you this turn. Draw 1 card.",
        ],
        [
          "Style. Each Style in play adds 1 to the multiplier.",
          "Style. Each Style in play adds 2 to the multiplier.",
        ],
        [
          "+2 to the line. A flip. Do the trick before it again for each Style in play.",
          "+2 to the line. A flip. Do the trick before it again for each Style in play.",
        ],
        [
          "A flip. Spend 2 Grip to do the trick before it again.",
          "A flip. Spend all your Grip to do the trick before it again for every 2.",
        ],
        [
          "+5 to the line. A spin. When you land a 720, gain 30 coin.",
          "+5 to the line. A spin. When you land a 720, gain 10 coin for each spin on the bar.",
        ],
        [
          "Style. When you land, gain 3 Block for each card left in hand.",
          "Style. When you land or ride on, gain 3 Block for each card left in hand.",
        ],
        [
          "+5 to the line for each symbol on the bar and empty the bar.",
          "+7 to the line for each symbol on the bar and empty the bar.",
        ],
        [
          "+2 to the line. A spin. Draw 1 card for every 2 spins on the bar.",
          "+2 to the line. A spin. Draw 1 card for each spin on the bar.",
        ],
        [
          "A spin. Put a spin on the bar for each landing this fight.",
          "A spin. Put two spins on the bar for each landing this fight.",
        ],
        [
          "+3 to the line. A spin. This stays in the line when you land. Land: double this trick's points.",
          "+3 to the line. A spin. This stays in the line when you land. Land: triple this trick's points.",
        ],
        [
          "A grind. Gain 6 Block. Turn the bar into grinds, each adding 1 to the multiplier.",
          "A grind. Gain 6 Block. Turn the bar into grinds, each adding 1 to the multiplier.",
        ],
        [
          "+4 to the line. A hand trick. In the line: when you lose health, draw 2 more cards next turn.",
          "+4 to the line. A hand trick. In the line: when you lose health, gain 1 Grip and draw 2 more cards next turn.",
        ],
        [
          "+14 to the line. Two flips and a spin. Costs 1 less for each kind on the bar.",
          "+14 to the line. Two flips and a spin. Costs 1 less for each symbol on the bar.",
        ],
        [
          "+20 to the line. Two flips. Costs 1 less for each trick in the line.",
          "+20 to the line. Two flips. Costs 1 less for each trick in the line.",
        ],
        [
          "Style. When you land a 720, halve their hits until your next turn.",
          "Style. When you land a 720, halve their hits until your next turn.",
        ],
        [
          "Style. When you lose health, gain three times that much coin.",
          "Style. When you lose health, gain five times that much coin.",
        ],
        [
          "Snap. +3 to the line. A grind. Gain 4 Block. Heal 4.",
          "Snap. +3 to the line. A grind. Gain 4 Block. Heal 3 for each kind on the bar.",
        ],
        [
          "+2 to the line. A grind. Gain 3 Block. Gain Block equal to the points of the trick before it.",
          "+2 to the line. A grind. Gain 3 Block. Gain Block equal to twice the points of the trick before it.",
        ],
        [
          "+12 to the line. Two flips. Put a Pebble on top of your draw pile for this fight.",
          "+12 to the line. Two flips. Put a Pebble in your discard pile for this fight.",
        ],
        [
          "Draw 1 card for each kind on the bar.",
          "Scry 2 for each kind on the bar. Draw 1 card for each kind on the bar.",
        ],
        [
          "+10 to the line. One of each kind. Gain 4 Block. Costs 1 less for each blessing you hold.",
          "+10 to the line. Two of each kind. Gain 4 Block. Costs 1 less for each blessing you hold.",
        ],
        [
          "+5 damage. Put one of each kind this spot favours on the bar.",
          "+5 damage. Put two of each kind this spot favours on the bar.",
        ],
        [
          "Put a card from your hand on top of your draw pile to gain 2 energy.",
          "Put up to two cards from your hand on top of your draw pile to gain 2 energy apiece.",
        ],
        [
          "Gain 7 Block. Add 3 to the multiplier for each ride on this line.",
          "Pocket. Gain 7 Block. Add 3 to the multiplier for each ride on this line.",
        ],
      ]
    `);
  });
});

describe("counts", () => {
  it("Show Off: 4 for each card left in hand, and the Block for each when fixed", () => {
    const s = cast(at(["show_off", "ollie", "ollie"]), "show_off").state;
    expect([line(s).trickPoints, read(game, s).enc.player.block]).toEqual([3 + 4 * 2, 0]);
    const f = cast(at(["show_off", "ollie", "ollie"], "dummy", ["show_off"]), "show_off").state;
    expect([line(f).trickPoints, read(game, f).enc.player.block]).toEqual([11, 4]);
  });
  it("Tough Crowd: a spin and 5 for each foe standing, past its own spin; fixed, 9", () => {
    const had = (foe: string, fixed: readonly CardKey[] = []): readonly number[] => { const l = line(played(["tough_crowd"], foe, fixed)); return [l.bar.spin, l.trickPoints]; };
    expect([had("dummy"), had("seer_pair"), had("seer_pair", ["tough_crowd"])]).toEqual([[2, 5], [3, 10], [3, 18]]);
  });
  it("Come At Me: adds what would hit her on a ride now, the closing-in hit with the foes' own", () => {
    const s = at(["come_at_me"], "bite");
    const hits = hitsOn(s);
    expect(hits).toHaveLength(2);
    expect(line(cast(s, "come_at_me").state).trickPoints).toBe(sum(hits));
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
    // A fall as she rides on is after her last play: what it pays waits for her next turn too.
    const rode = ride(edit(game, played(["slam_section", "disaster"]), (es) => void ((es.enc.mech!["line"] as unknown as LineState).grip = 1)));
    expect([hand(rode), energy(rode)]).toEqual([5 + 2, 3 - 1 + 1]);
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
  it("Put Money on It: all her coin, 1 to the multiplier for every 10 until she lands; fixed, for every 5", () => {
    const s = played(["put_money_on_it", "kickflip"]);
    expect(deals(s) - deals(played(["kickflip"]))).toBe(10 * 9);
    expect([line(ride(s)).mult, line(land(s)).mult, gold(s)]).toEqual([10, 0, 0]);
    expect(line(played(["put_money_on_it"], "dummy", ["put_money_on_it"])).mult).toBe(20);
  });
  it("Big Spender: every coin a card spends is a point in the line; fixed, two", () => {
    const spent = (fixed: readonly CardKey[] = []): number => line(played(["money_talks", "energy_drink", "hush_money", "put_money_on_it"], "dummy", fixed)).trickPoints;
    expect([spent(), spent(["money_talks"])]).toEqual([100, 200]);
  });
});

describe("what outlasts a landing", () => {
  it("Let It Ride: the first ride adds 1 to the multiplier and the second 2 more", () => {
    const s = played(["let_it_ride"]);
    expect([line(ride(s)).mult, line(ride(ride(s))).mult]).toEqual([1, 3]);
  });
  it("Long Way Round: 3 to the multiplier for each ride behind it, and nothing on a line just begun", () => {
    const mult = (rides: number): number => {
      const s = edit(game, at(["long_way_round"]), (es) => void ((es.enc.mech!["line"] as unknown as LineState).ridden = rides));
      return line(cast(s, "long_way_round").state).mult;
    };
    expect([mult(0), mult(3)]).toEqual([0, 9]);
  });
  it("Hung Up: it stays in the line with its points and its grind; fixed, the trick before it too", () => {
    const s = land(played(["kickflip", "hung_up"]));
    expect([line(s).cards.map((c) => c.key), line(s).trickPoints, line(s).bar]).toEqual([["hung_up"], 4, { spin: 0, grind: 1, hands: 0, flip: 0 }]);
    const f = land(played(["kickflip", "hung_up"], "dummy", ["hung_up"]));
    expect([line(f).cards.map((c) => c.key), line(f).trickPoints, line(f).bar]).toEqual([["kickflip", "hung_up"], 13, { spin: 0, grind: 1, hands: 0, flip: 1 }]);
    // It is there to land again, and by itself it does not: a landing wants a card played since the last.
    expect(legalActions(game, s).some((l) => l.key.startsWith("endTurn:land"))).toBe(false);
    const behind = playAll(plantHand(game, s, ["ollie"], 1), ["ollie"]);
    expect(line(behind).cards.map((c) => c.key)).toEqual(["hung_up", "ollie"]);
    expect(lost(land(behind))[0]!).toBeGreaterThan(lost(s)[0]!);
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
  it("Cannonball: the whole line, itself in it, on every foe; fixed, for 1 energy", () => {
    const s = at(["kickflip", "cannonball"], "seer_pair", ["cannonball"]);
    const after = cast(cast(s, "kickflip").state, "cannonball").state;
    const both = lost(after);
    expect(both[0]).toBe(both[1]);
    // 9, times a flip and three hand tricks, of two kinds.
    expect(both[0]).toBe(Math.floor(9 * (1 + 4 * 0.25 + 0.5)));
    expect([line(after).cards.length, hand(after)]).toEqual([0, 0]);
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
    expect([line(next).bar.spin, read(game, next).enc.player.block]).toEqual([2, 2 * lineTuning(game).parts.brassKicktail]);
  });
});

describe("the hand as a price", () => {
  it("Call It a Night: the hand goes, and as many more cards and an energy come next turn; fixed, an energy for each", () => {
    const s = cast(at(["call_it_a_night", "ollie", "ollie", "ollie"]), "call_it_a_night").state;
    expect([hand(s), hand(ride(s)), energy(ride(s))]).toEqual([0, 5 + 3, 4]);
    expect(energy(ride(cast(at(["call_it_a_night", "ollie", "ollie"], "dummy", ["call_it_a_night"]), "call_it_a_night").state))).toBe(5);
    expect(canPlay(at(["call_it_a_night"]), "call_it_a_night")).toBe(false);
  });
  it("Blindside: a spin for each card thrown away, and its own", () => {
    const s = cast(at(["blindside", "ollie", "ollie", "brace"]), "blindside").state;
    expect([line(s).bar.spin, hand(s)]).toEqual([4, 0]);
    expect(line(played(["blindside"])).bar.spin).toBe(1);
  });
});

describe("cards that come round again", () => {
  it("Primo: back in her hand as it is played, for a health a flip already on the bar; fixed, two flips a time", () => {
    const s = at(["primo"]);
    const three = playAll(s, ["primo", "primo", "primo"]);
    expect([hp(s) - hp(three), line(three).bar.flip, line(three).trickPoints, hand(three)]).toEqual([0 + 1 + 2, 3, 6, 1]);
    expect(line(playAll(at(["primo"], "dummy", ["primo"]), ["primo", "primo"])).bar.flip).toBe(4);
  });
  it("Do a Kickflip!: one in her hand, gone with the fight; two when fixed", () => {
    const s = cast(at(["do_a_kickflip"]), "do_a_kickflip").state;
    const [uid] = inHand(game, s, "kickflip");
    expect(read(game, s).run.deck[uid! as CardUid]!.lifetime).toBe("encounter");
    expect(inHand(game, cast(at(["do_a_kickflip"], "dummy", ["do_a_kickflip"]), "do_a_kickflip").state, "kickflip").length).toBe(2);
  });
  it("Second Wind: 2 energy each time the discard pile becomes the draw pile, by a draw or a scry; fixed, 2 cards", () => {
    const empty = (s: GameState): GameState => edit(game, s, (es) => void es.enc.piles.discard.push(...es.enc.piles.unseen.splice(0)));
    const before = empty(playAll(at(["victory_lap", "scout"]), ["victory_lap"]));
    const after = cast(before, "scout").state;
    expect([energy(after) - energy(before), hand(after)]).toEqual([2, 2]);
    expect(hand(cast(empty(playAll(at(["victory_lap", "scout"], "dummy", ["victory_lap"]), ["victory_lap"])), "scout").state)).toBe(4);
    // A draw that shuffles nothing pays nothing.
    const full = playAll(at(["victory_lap", "scout"]), ["victory_lap"]);
    expect(energy(cast(full, "scout").state)).toBe(energy(full));
  });
});

describe("landing often, and never", () => {
  it("Getting Warmer: the next line starts with 3 points a landing", () => {
    const once = land(played(["getting_warmer", "kickflip"]));
    expect([line(once).trickPoints, line(once).cards.length]).toEqual([3, 0]);
    const twice = land(playAll(plantHand(game, once, ["kickflip"], 20), ["kickflip"]));
    expect(line(twice).trickPoints).toBe(6);
  });
  it("Hair Trigger: the third trick does all it says, then the line lands, and the turn goes on", () => {
    const s = playAll(at(["hair_trigger", "kickflip", "ollie_180", "five_o", "ollie"]), ["hair_trigger", "kickflip", "ollie_180"]);
    const whole = playAll(at(["kickflip", "ollie_180", "five_o"]), ["kickflip", "ollie_180", "five_o"]);
    const after = cast(s, "five_o").state;
    // 2 more on the multiplier for the landing it makes, and none left after it.
    expect([lost(after)[0], line(after).cards.length, line(after).landings, read(game, after).enc.player.block]).toEqual([deals(whole) + 2 * line(whole).trickPoints, 0, 1, read(game, whole).enc.player.block]);
    expect([line(after).mult, line(cast(after, "ollie").state).cards.length]).toEqual([0, 1]);
  });
  it("Noise Complaint: as she rides every foe loses half her line's points; fixed, all of them", () => {
    const s = played(["noise_complaint", "kickflip", "ollie_180", "ollie"], "seer_pair");
    const points = line(s).trickPoints + line(s).plainPoints;
    expect(lost(ride(s))).toEqual([Math.floor(points / 2), Math.floor(points / 2)]);
    expect(lost(ride(played(["noise_complaint", "kickflip", "ollie_180", "ollie"], "seer_pair", ["noise_complaint"])))).toEqual([points, points]);
  });
  it("Barricade: 6 Block for each foe; fixed, again as she rides", () => {
    const up = (foe: string): number => read(game, played(["barricade"], foe)).enc.player.block - read(game, played(["darkslide"], foe)).enc.player.block;
    expect(up("seer_pair") - up("dummy")).toBe(6);
    const ridden = (fixed: readonly CardKey[]): number => hp(ride(edit(game, played(["barricade"], "bite", fixed), (es) => void (es.enc.player.block = 0))));
    expect(ridden(["barricade"]) - ridden([])).toBe(6);
  });
  it("Hush Money: 10 coin, and every foe hits for half", () => {
    const s = at(["hush_money"], "bite");
    const after = cast(s, "hush_money").state;
    expect(read(game, after).run.gold).toBe(90);
    expect(hp(after) - hp(ride(after))).toBeLessThan(hp(s) - hp(ride(s)));
  });
});

const block = (s: GameState): number => read(game, s).enc.player.block;
const gold = (s: GameState): number => s.run!.gold;
const grip = (s: GameState, n: number): GameState => edit(game, s, (es) => void ((es.enc.mech!["line"] as unknown as LineState).grip = n));

describe("landing 3", () => {
  it("Curl Up: 6 Block a card thrown away; fixed, the Block stays", () => {
    const s = cast(at(["curl_up", "ollie", "ollie"]), "curl_up").state;
    expect([block(s), hand(s)]).toEqual([12, 0]);
    expect(line(cast(at(["curl_up", "ollie"], "dummy", ["curl_up"]), "curl_up").state).keepBlock).toBe(true);
  });
  it("Loose Board: 8 a trick in the line to the weakest foe as she falls; fixed, to every foe", () => {
    const s = played(["loose_board", "kickflip", "hospital_flip"], "seer_pair");
    expect(lost(s).reduce((a, b) => a + b, 0)).toBe(16);
    expect(lost(played(["loose_board", "kickflip", "hospital_flip"], "seer_pair", ["loose_board"]))).toEqual([16, 16]);
  });
  it("Lunch Money: 20 coin for a foe its landing fells, the last of the fight too", () => {
    const weak = (foe: string): GameState => edit(game, played(["lunch_money"], foe), (es) => void Object.assign(es.enc.enemies[0]!, { hp: 1 }));
    const pair = weak("seer_pair");
    expect(gold(land(pair)) - gold(pair)).toBe(20);
    // What the case itself pays is the same with a trick that pays nothing in its place.
    const won = (keys: readonly CardKey[]): number => gold(land(edit(game, played(keys), (es) => void Object.assign(es.enc.enemies[0]!, { hp: 1 }))));
    expect(won(["lunch_money"]) - won(["kickflip"])).toBe(20);
  });
  it("Photo Incentive: 8 coin a kind on the bar; fixed, 7 a symbol", () => {
    const keys: readonly CardKey[] = ["ollie_180", "double_flip", "photo_incentive"];
    expect([gold(played(keys)), gold(played(keys, "dummy", ["photo_incentive"]))]).toEqual([116, 121]);
  });
  it("Crowd Surf: a hand trick a foe at the start of her turn; fixed, 3 points a foe", () => {
    const s = ride(played(["crowd_surf"], "seer_pair"));
    expect([line(s).bar.hands, line(s).trickPoints]).toEqual([2, 0]);
    expect(line(ride(played(["crowd_surf"], "seer_pair", ["crowd_surf"]))).trickPoints).toBe(6);
  });
  it("Rail Burn: 2 health and two grinds each ride", () => {
    const s = grip(played(["rail_burn"]), 9);
    const { events } = endTurn(game, s, "ride");
    expect(mechEvents(events).filter((e) => e.ev === LINE_EV.fired).length).toBe(1);
    expect(hp(ride(grip(played(["five_o"]), 9))) - hp(ride(s))).toBeGreaterThanOrEqual(2);
    // One of the three decays.
    expect(line(ride(s)).bar.grind).toBe(2);
  });
  it("Look, No Hands: a Grip for an energy; fixed, all of it", () => {
    const s = grip(at(["look_no_hands"]), 3);
    expect([energy(cast(s, "look_no_hands").state) - energy(s), line(cast(s, "look_no_hands").state).grip]).toEqual([1, 2]);
    const f = grip(at(["look_no_hands"], "dummy", ["look_no_hands"]), 3);
    expect([energy(cast(f, "look_no_hands").state) - energy(f), line(cast(f, "look_no_hands").state).grip]).toEqual([3, 0]);
  });
  it("Layback: 6 Block for a Grip spent while it is in the line", () => {
    const s = playAll(grip(at(["layback", "look_no_hands"]), 2), ["layback"]);
    expect(block(cast(s, "look_no_hands").state) - block(s)).toBe(6);
  });
  it("Tre Flip: the third trick of the turn puts two spins up; fixed, one for each flip", () => {
    const keys: readonly CardKey[] = ["tre_flip", "kickflip", "kickflip"];
    expect([line(played(keys)).bar.spin, line(played(keys, "dummy", ["tre_flip"])).bar.spin]).toEqual([2, 3]);
  });
  it("Run It Back: the whole line but itself stays, with its sum, its bar and its multiplier", () => {
    const s = played(["put_money_on_it", "kickflip", "ollie_180", "run_it_back"]);
    const next = land(s);
    expect([line(next).cards.map((c) => c.key), line(next).trickPoints, line(next).bar, line(next).mult]).toEqual([["kickflip", "ollie_180"], 13, { spin: 1, grind: 0, hands: 0, flip: 1 }, 10]);
    // Two of them do not keep each other.
    expect(line(land(played(["run_it_back", "run_it_back"]))).cards).toEqual([]);
  });
  it("Muscle Memory: the first shuffle of a turn doubles the bar", () => {
    const s = playAll(at(["muscle_memory", "kickflip", "scout"]), ["muscle_memory", "kickflip"]);
    const empty = edit(game, s, (es) => void es.enc.piles.discard.push(...es.enc.piles.unseen.splice(0)));
    expect(line(cast(empty, "scout").state).bar.flip).toBe(2);
  });
  // Regression, 2026-12-22: in a deck of eight, one Mixtape drew the other back at no cost, and each shuffle doubled the bar: a
  // bar of thousands, whose feats the park then looked for one by one until the stack gave out.
  it("Muscle Memory with two Mixtapes that draw each other back: it doubles the bar once a turn, and a bar of thousands is still read", () => {
    let s = playAll(at(["muscle_memory", "kickflip", "mixtape", "mixtape"]), ["muscle_memory", "kickflip"]);
    s = edit(game, s, (es) => void (es.enc.piles.unseen.splice(0), es.enc.piles.window.splice(0), es.enc.piles.discard.splice(0)));
    for (let i = 0; i < 5; i++) s = cast(s, "mixtape").state;
    expect(line(s).bar.flip).toBe(2);
    expect(featsOn({ spin: 9000, grind: 9000, hands: 9000, flip: 9000 }, 4).filter((f) => f.feat === "groove").length).toBeGreaterThan(1);
  });
});

const withBlock = (s: GameState, n: number): GameState => edit(game, s, (es) => void (es.enc.player.block = n));

describe("landing 4: the long ride, the grinds and the hands", () => {
  it("Hurricane: a ride winds up a spin for each grind on the bar", () => {
    // Three grinds and a spin: three more spins, then a spin and a grind decay.
    expect(line(ride(played(["five_o", "hurricane"]))).bar).toMatchObject({ spin: 3, grind: 2 });
  });
  it("Axle Stall: 6 Block as she rides for each ride on the line, this one with them", () => {
    const once = ride(played(["axle_stall"]));
    expect(mechEvents(endTurn(game, once, "ride").events).filter((e) => e.ev === LINE_EV.fired).map((e) => e.n)).toEqual([12]);
  });
  it("a ride counts whether it hurt or not, and a landing starts the count again", () => {
    const s = ride(withBlock(played(["ollie"]), 99));
    expect([line(s).ridden, line(ride(s)).ridden, line(land(ride(s))).ridden]).toEqual([1, 2, 0]);
  });
  it("Caveman: all her Block, its own 4 and the rail's 3 too, for 1 on the multiplier for every 6", () => {
    const cave = (n: number): GameState => cast(withBlock(at(["caveman"]), n), "caveman").state;
    expect([line(cave(0)).mult, line(cave(20)).mult, block(cave(20))]).toEqual([1, 4, 0]);
  });
  it("Timber: her Block falls on every foe, its own 6 and the rail's 3 with it; fixed, half as much again", () => {
    const fall = (fixed: readonly CardKey[] = []): GameState => cast(withBlock(at(["timber"], "seer_pair", fixed), 14), "timber").state;
    expect([lost(fall()), block(fall()), lost(fall(["timber"]))]).toEqual([[23, 23], 0, [34, 34]]);
  });
  it("It's All a Ledge: Block gained puts a grind up, and the Block a grind gives puts up no other", () => {
    const s = played(["everything_is_a_ledge", "brace"]);
    expect(line(s).bar.grind).toBe(1);
    const trucks = edit(game, at(["everything_is_a_ledge", "brace"]), (es) => void es.run.relics.push(part("organ_trucks")));
    expect(line(playAll(trucks, ["everything_is_a_ledge", "brace"])).bar.grind).toBe(1);
  });
  // Regression (2026-12-24, somebody's whole evening): she took the card for the circle its words and Organ Trucks' promise, and nothing told her why it ended.
  it("It's All a Ledge says where its circle ends: in its words where a grind gives Block, and as it stops", () => {
    const stops = (parts: readonly PartKey[], rail: boolean): readonly [number, string] => {
      const s0 = edit(game, at(["everything_is_a_ledge", "brace"]), (es) => (es.run.relics.push(...parts.map(part)), ((es.enc.mech![LINE] as unknown as LineState).spot.bonus = rail)));
      const s1 = cast(s0, "everything_is_a_ledge").state;
      return [mechEvents(cast(s1, "brace").events).filter((e) => e.ev === LINE_EV.stopped).length, (observe(game, s1).screen as EncounterView).habits[0]!.text];
    };
    const own = "Style. When you gain Block, put a grind on the bar.", ends = `${own} The Block that grind gives puts up no other.`;
    expect([stops([], false), stops([], true), stops(["organ_trucks"], false)]).toEqual([[0, own], [1, ends], [1, ends]]);
  });
  it("Jersey Barrier: doubles the Block, its own 3 and the rail's 3 too; fixed, it stays", () => {
    const s = cast(withBlock(at(["jersey_barrier"]), 10), "jersey_barrier").state;
    expect([block(s), line(s).keepBlock]).toEqual([32, false]);
    expect(line(played(["jersey_barrier"], "dummy", ["jersey_barrier"])).keepBlock).toBe(true);
  });
  it("Method: a spin for each Grip, its own hand trick's too; fixed, 3 points for each", () => {
    const s = cast(grip(at(["method"]), 3), "method").state;
    expect([line(s).bar.spin, line(s).grip]).toEqual([4, 0]);
    expect(line(cast(grip(at(["method"], "dummy", ["method"]), 3), "method").state).trickPoints).toBe(12);
  });
  it("Break a Leg: 3 health for 1 on the multiplier a hand trick up there", () => {
    const s = playAll(at(["hang_on", "break_a_leg"]), ["hang_on"]);
    const after = cast(s, "break_a_leg").state;
    expect([line(after).mult, hp(s) - hp(after)]).toEqual([3, 3]);
  });
  it("Roast Beef: a Grip for each hand trick on the bar; fixed, for each symbol", () => {
    // Its own hand trick gives one as ever, and counts.
    expect(line(played(["hang_on", "roast_beef"])).grip).toBe(3 + 3);
    expect(line(played(["kickflip", "hang_on", "roast_beef"], "dummy", ["roast_beef"])).grip).toBe(3 + 4);
  });
  it("Kick Out: a foe that hits her is landed on in its own turn, and the rest of that turn takes no Grip", () => {
    const s = grip(played(["kickflip", "kick_out"], "bite"), 2);
    const after = ride(s);
    expect(lost(after)[0]).toBeGreaterThan(14);
    expect([line(after).cards.length, line(after).grip, line(after).landings]).toEqual([0, 2, 1]);
    const back = ride(played(["kick_out"], "bite", ["kick_out"]));
    expect(inHand(game, back, "kick_out").length).toBe(1);
  });
  it("Kick Out fells a foe by its own hit: the rest of that foe's move is not done, and the fight goes on", () => {
    // Regression, 2026-12-22 (an earlier build's saves played on): a foe fell to the landing that answered its
    // hit, and what was left of its move stopped the game.
    const s = edit(game, played(["kickflip", "kick_out"], "sand"), (es) => {
      const one = es.enc.enemies[0]!;
      es.enc.enemies.push({ ...structuredClone(one), uid: 77 as typeof one.uid });
      one.hp = 1;
    });
    const after = ride(s);
    expect(foes(after)).toEqual([77]);
    // The second one's move is whole: its hit found no line to answer it.
    expect(line(after).sand).toBe(6);
  });
  // Regression (2026-12-24, somebody's whole evening): every foe lost its turn, and they closed in for 8 on the same ride.
  it("Chicken: 2 Grip as she rides, no foe makes its move and nobody closes in, till they have had enough; fixed, 1; with less they come on as ever", () => {
    const lostTo = (n: number, fixed: readonly CardKey[] = []): readonly number[] => { const s = grip(played(["chicken"], "bite", fixed), n), after = ride(s); return [hp(s) - hp(after), line(after).grip]; };
    expect([lostTo(6), lostTo(6, ["chicken"])]).toEqual([[0, 4], [0, 5]]);
    expect(lostTo(1)[0]).toBeGreaterThan(2);
    // What they would close in for goes on doubling, so the first ride without the Grip is dear, and the page says both before.
    const s = grip(played(["chicken"]), 2), next = ride(s), dear = (x: GameState): readonly number[] => { const v = (observe(game, x).screen as EncounterView).mech!["line"] as unknown as LineView; return [v.closing.next, v.ride.takes]; };
    expect([dear(s), line(next).closing, dear(grip(next, 0))[0]]).toEqual([[0, 0], 1, 4]);
    const late = edit(game, s, (es) => void (es.enc.turn = lineTuning(game).closing.enough));
    expect(hp(late) - hp(ride(late))).toBeGreaterThan(0);
  });
  it("Stunt Double: a hit plays her last trick again, and what it draws comes next turn", () => {
    const s = played(["stunt_double", "stalefish"], "bite");
    const plain = played(["crash_test", "stalefish"], "bite");
    expect(line(ride(s)).cards.length).toBeGreaterThan(1);
    expect(hand(ride(s))).toBeGreaterThan(hand(ride(plain)));
  });
  it("Hair Trigger with Stunt Double: a hit that makes the third trick lands the line in the foe's turn", () => {
    const s = playAll(at(["hair_trigger", "stunt_double", "kickflip", "ollie_180"], "bite"), ["hair_trigger", "stunt_double", "kickflip", "ollie_180"]);
    expect(line(s).landings).toBe(0);
    const after = ride(s);
    expect([line(after).landings, lost(after)[0]! > 0]).toEqual([1, true]);
  });
  it("No Comply: she can't wipe out and spends no Grip, nothing decays and nothing is emptied; fixed, a flip more each ride", () => {
    const safe = ride(played(["ollie_180", "no_comply"], "bite"));
    expect(energy(safe)).toBe(energy(ride(grip(played(["ollie_180"], "bite"), 5))));
    expect(line(ride(grip(played(["no_comply"], "bite"), 2))).grip).toBe(2);
    const s = withBlock(grip(played(["ollie_180", "five_o", "no_comply"], "bite"), 2), 0);
    expect([line(ride(s)).bar, line(ride(s)).grip]).toEqual([line(s).bar, 2]);
    expect(line(ride(ride(played(["no_comply"], "bite", ["no_comply"])))).bar.flip).toBe(3);
    const slid = played(["ollie_180", "no_comply", "powerslide"]);
    expect([block(slid), line(slid).bar]).toEqual([10, { spin: 1, grind: 0, hands: 0, flip: 1 }]);
  });
  it("Bomb the Hill: 1 energy next turn for the first ride, 2 for the second", () => {
    const usual = energy(ride(grip(played(["ollie"]), 9)));
    const one = ride(grip(played(["bomb_the_hill"]), 9));
    expect([energy(one) - usual, energy(ride(one)) - usual]).toEqual([1, 2]);
  });
});

/** Picks a card where one is asked for, or says that is all. */
const pick = (s: GameState, uid: number | null): GameState => act(game, s, legalActions(game, s).find((l) => (uid === null ? l.action.t === "doneChoosing" : l.action.t === "chooseCard" && (l.action.card as number) === uid))!.key).state;

describe("landing 5: what the bar loses, and what she does without", () => {
  const four: readonly CardKey[] = ["ollie_180", "five_o", "nose_grab", "ollie_flip"];
  it("Push: an energy for each kind, and the bar is empty; fixed, one of each goes", () => {
    const s = playAll(at([...four, "kickflip", "push"]), [...four, "kickflip"]);
    const after = cast(s, "push").state;
    expect([energy(after) - energy(s), line(after).bar]).toEqual([4, { spin: 0, grind: 0, hands: 0, flip: 0 }]);
    expect(line(playAll(at([...four, "kickflip", "push"], "dummy", ["push"]), [...four, "kickflip", "push"])).bar).toEqual({ spin: 0, grind: 0, hands: 0, flip: 1 });
    // Held up by a No Comply, it pays and nothing goes.
    expect(line(played(["ollie_180", "no_comply", "push"])).bar).toEqual({ spin: 1, grind: 0, hands: 0, flip: 1 });
  });
  it("Shrapnel: 8 to the weakest for each symbol the bar loses, by a card or a ride; fixed, to every foe", () => {
    const s = played(["shrapnel", "ollie_180", "five_o", "push"], "seer_pair");
    expect(lost(s).reduce((a, b) => a + b, 0)).toBe(16);
    expect(lost(played(["shrapnel", "ollie_180", "five_o", "push"], "seer_pair", ["shrapnel"]))).toEqual([16, 16]);
    expect(lost(ride(grip(played(["shrapnel", "ollie_180", "five_o"]), 5)))).toEqual([16]);
    // A flip spent to save the grind is one lost, and what it saved is not.
    expect(lost(ride(grip(played(["shrapnel", "five_o", "ollie_flip"]), 5)))).toEqual([8]);
    // A landing loses nothing: it is what the bar was for.
    expect(lost(land(played(["shrapnel", "ollie_180", "five_o"])))).toEqual(lost(land(played(["ollie_180", "five_o"]))));
  });
  it("Easy Come: a card more for each symbol lost", () => {
    const keys: readonly CardKey[] = ["ollie_180", "five_o"];
    const s = (style: readonly CardKey[]): number => hand(ride(grip(played([...style, ...keys]), 5)));
    expect(s(["easy_come"]) - s([])).toBe(2);
  });
  it("Too Easy: a turn with nothing through puts up a symbol of each kind missing; fixed, two", () => {
    const s = (foe: string, fixed: readonly CardKey[] = []): LineState => line(ride(withBlock(played(["too_easy"], foe, fixed), foe === "dummy" ? 99 : 0)));
    expect(s("dummy").bar).toEqual({ spin: 1, grind: 1, hands: 1, flip: 1 });
    expect(s("dummy", ["too_easy"]).bar).toEqual({ spin: 2, grind: 2, hands: 2, flip: 2 });
    expect(s("bite").bar).toEqual({ spin: 0, grind: 0, hands: 0, flip: 0 });
  });
  it("Pop Out: a card for every 5 Block; fixed, every 3", () => {
    const drew = (fixed: readonly CardKey[] = []): number => {
      const s = withBlock(at(["pop_out"], "dummy", fixed), 11);
      return hand(cast(s, "pop_out").state) - hand(s) + 1;
    };
    expect([drew(), drew(["pop_out"])]).toEqual([2, 3]);
  });
  it("No Pads: Block is points, twice over, and nothing that waits for Block hears it", () => {
    const s = played(["no_pads", "everything_is_a_ledge", "five_o"]);
    const plain = played(["five_o"]);
    expect([block(s), line(s).trickPoints - line(plain).trickPoints, line(s).bar.grind]).toEqual([0, 2 * block(plain), 1]);
  });
  it("Sweep the Spot: a card she picks is gone for the fight; fixed, up to three", () => {
    const s = cast(at(["sweep_the_spot", "ollie"]), "sweep_the_spot").state;
    const gone = pick(s, inHand(game, s, "ollie")[0]!);
    expect([read(game, gone).enc.piles.exhausted.length, legalActions(game, gone).some((l) => l.action.t === "chooseCard")]).toEqual([1, false]);
    const f = cast(at(["sweep_the_spot", "ollie", "ollie"], "dummy", ["sweep_the_spot"]), "sweep_the_spot").state;
    const one = pick(f, inHand(game, f, "ollie")[0]!);
    expect(read(game, pick(one, null)).enc.pending).toBe(null);
  });
  it("Hold My Drink: each card she keeps in hand adds 1 to the multiplier while it is in the line; fixed, 2", () => {
    const with_ = (held: number, fixed: readonly CardKey[] = []): number => deals(cast(at(["hold_my_drink", ...Array<CardKey>(held).fill("ollie")], "dummy", fixed), "hold_my_drink").state);
    expect([with_(4) - with_(0), with_(4, ["hold_my_drink"]) - with_(0)]).toEqual([4 * 3, 8 * 3]);
  });
  it("Full Send: all her energy, a spin and 6 points for each; fixed, two spins", () => {
    const s = edit(game, at(["full_send"]), (es) => void (es.enc.player.energy = 3));
    const after = cast(s, "full_send").state;
    expect([energy(after), line(after).bar.spin]).toEqual([0, 4]);
    const f = edit(game, at(["full_send"], "dummy", ["full_send"]), (es) => void (es.enc.player.energy = 3));
    expect(line(cast(f, "full_send").state).bar.spin).toBe(7);
  });
  it("Seeing Stars: each wound is two spins", () => {
    expect(line(played(["seeing_stars", "break_a_leg"])).bar.spin).toBe(2);
  });
  it("Sleep When You're Dead: 3 health for 2 energy every turn; fixed, a card too", () => {
    const s = ride(played(["sleep_when_youre_dead"]));
    const plain = ride(at([]));
    const f = ride(played(["sleep_when_youre_dead"], "dummy", ["sleep_when_youre_dead"]));
    expect([hp(plain) - hp(s), energy(s) - energy(plain), hand(f) - hand(s)]).toEqual([3, 2, 1]);
  });
  it("Dominoes: a foe it fells takes the health it started with off the others, and one it leaves standing takes nothing", () => {
    const pair = played(["dominoes"], "seer_pair");
    const up = (s: GameState) => read(game, s).enc.enemies;
    const started = up(pair)[0]!.maxHp;
    const weak = edit(game, pair, (es) => { es.enc.enemies[0]!.hp = 1; es.enc.enemies[1]!.hp = es.enc.enemies[1]!.maxHp = started + 500; });
    const carried = deals(weak) - 1;
    expect(started + 500 - up(land(weak))[0]!.hp).toBe(started + carried);
    expect(lost(land(pair))[1]).toBe(0);
    // The second to fall takes what it started with off the third, and so on down the row.
    const row = edit(game, played(["dominoes"], "brood_full"), (es) => es.enc.enemies.forEach((e, i, all) => Object.assign(e, i === all.length - 1 ? { hp: 5000, maxHp: 5000 } : { hp: i === 0 ? 1 : 300, maxHp: i === 0 ? 300 : 400 })));
    const last = up(land(row)).find((e) => e.maxHp === 5000)!;
    expect(up(land(row)).filter((e) => e.maxHp === 400)).toEqual([]);
    expect(5000 - last.hp).toBeGreaterThanOrEqual(300 + 400 * (up(row).length - 2));
  });
  it("The More the Merrier: two Bailiffs who collect nothing, for 2 energy and 2 cards, until the stage is full", () => {
    const s = at(["say_yes"]);
    const after = cast(s, "say_yes").state;
    expect([foes(after).length - foes(s).length, energy(after) - energy(s), hand(after) - hand(s)]).toEqual([2, 2, 1]);
    const full = Array.from({ length: 2 }).reduce<GameState>((x) => cast(x, "say_yes").state, at(["say_yes", "say_yes", "say_yes", "say_yes", "say_yes", "say_yes"]));
    expect([foes(full).length, canPlay(full, "say_yes")]).toEqual([5, false]);
  });
});

/** The fight as the screen reads it. */
const shown = (s: GameState): EncounterView => {
  const v = observe(game, s).screen;
  if (v.view !== "encounter") throw new Error("not in a fight");
  return v;
};

describe("landing 6: a dare, a full hand, and what each landing leaves bigger", () => {
  it("Disaster: a ride is a fall; fixed, 15 points for it", () => {
    const rode = (fixed: readonly CardKey[] = []): GameState => ride(grip(played(["disaster"], "dummy", fixed), 5));
    expect(hp(ride(grip(played(["three_sixty"]), 5))) - hp(rode())).toBe(4);
    expect(line(rode(["disaster"])).trickPoints - line(rode()).trickPoints).toBe(15);
  });
  it("Juggling Act: a flip for each card left; fixed, two", () => {
    const s = (fixed: readonly CardKey[] = []): number => line(cast(at(["juggling_act", "ollie", "ollie", "ollie"], "dummy", fixed), "juggling_act").state).bar.flip;
    expect([s(), s(["juggling_act"])]).toEqual([4, 7]);
  });
  it("Duck!: Block for all that is coming, and a card", () => {
    const s = at(["duck"], "bite");
    const after = cast(s, "duck").state;
    expect(hitsOn(s)).toHaveLength(2);
    expect([block(after), hand(after)]).toEqual([sum(hitsOn(s)), hand(s)]);
  });
  // Regression (2026-12-24): its Block was for the foes' own hits, and the one they close in with came on top of them: a
  // line ridden on behind it took 2 and fell.
  it("Duck! is enough by itself for a ride: in the pack's first fights nothing gets through it, and the card says how much it gives", () => {
    for (const key of ["a1-walker", "a1-first-boots", "a1-bridge"]) {
      const keys = ["kickflip", "duck"] as const;
      const s = plantHand(pack, fightOf(pack, fight(key), [...STARTER, ...keys]), keys);
      const up = play(pack, s, inHand(pack, s, "kickflip")[0]!).state;
      const says = /\((\d+) now\)/.exec(shown(up).hand[0]!.text ?? "")?.[1];
      const after = play(pack, up, inHand(pack, up, "duck")[0]!).state;
      const gives = block(after) - block(up);
      expect([Number(says), hp(after) - hp(endTurn(pack, after, "ride").state)], key).toEqual([gives, 0]);
      expect(hp(up) - hp(endTurn(pack, up, "ride").state), `${key} without it`).toBeGreaterThanOrEqual(gives);
    }
  });
  it("Duck! and Come At Me count no hit that no Block stops: from the turn they have had enough it is the foes' own alone", () => {
    const s = edit(game, at(["duck", "come_at_me"], "bite"), (es) => void (es.enc.turn = lineTuning(game).closing.enough));
    const theirs = hitsOn(s);
    expect(theirs).toHaveLength(1);
    expect([block(cast(s, "duck").state), line(cast(s, "come_at_me").state).trickPoints]).toEqual([theirs[0], theirs[0]]);
  });
  it("Steeze: each Style in play adds 1 to the multiplier, itself too; fixed, 2", () => {
    const keys: readonly CardKey[] = ["steeze", "too_cool", "seeing_stars", "kickflip"];
    const without = deals(played(keys.slice(1)));
    expect([deals(played(keys)) - without, deals(played(keys, "dummy", ["steeze"])) - without]).toEqual([3 * 9, 6 * 9]);
  });
  // Regression (2026-12-23, a person on Hard): the multiplier stood at 27 before a card was played, and nothing said that 14 of it were one Style's.
  it("Steeze and what a ride or a part gives: each part of the multiplier knows which card or part of hers it is from", () => {
    const from = (s: GameState): readonly unknown[] => landingOf(read(game, s), line(s), foes(s)[0]!).parts.flatMap((p) => (p.from ?? []).map((g) => [p.what, g.name, g.adds]));
    expect(from(played(["steeze", "too_cool", "seeing_stars", "kickflip"]))).toEqual([["styles", "Steeze", 3]]);
    expect(from(ride(ride(played(["let_it_ride"]))))).toEqual([["cards", "Let It Ride", 3]]);
  });
  it("Encore: the trick before it again for each Style", () => {
    expect(line(played(["too_cool", "steeze", "kickflip", "encore"])).cards.map((c) => c.key)).toEqual(["kickflip", "encore", "kickflip", "kickflip"]);
    expect(line(played(["kickflip", "encore"])).cards.length).toBe(2);
  });
  it("Fingerflip: 2 Grip for the trick before it again; fixed, all of it, again for every 2", () => {
    const s = (n: number, fixed: readonly CardKey[] = []): LineState => line(playAll(grip(at(["kickflip", "fingerflip"], "dummy", fixed), n), ["kickflip", "fingerflip"]));
    expect([s(1).cards.length, s(5).cards.length, s(5).grip]).toEqual([2, 3, 3]);
    expect([s(5, ["fingerflip"]).cards.length, s(5, ["fingerflip"]).grip]).toEqual([4, 0]);
  });
  it("Cover Shot: 30 coin for a 720; fixed, 10 for each spin that was on the bar", () => {
    const keys: readonly CardKey[] = ["nine_hundred", "cover_shot"];
    const paid = (fixed: readonly CardKey[] = []): number => {
      const s = played(keys, "dummy", fixed);
      return gold(land(s)) - gold(s);
    };
    const spins = line(played(keys)).bar.spin;
    expect(spins).toBeGreaterThanOrEqual(4);
    expect([paid(), paid(["cover_shot"])]).toEqual([30, 10 * spins]);
  });
  it("Too Cool: 3 Block a card she did not need, as she lands; fixed, as she rides too", () => {
    const s = (fixed: readonly CardKey[], end: (x: GameState) => GameState): number => hp(end(grip(playAll(at(["too_cool", "nose_grab", "ollie"], "bite", fixed), ["too_cool", "nose_grab"]), 5)));
    const without = (end: (x: GameState) => GameState): number => hp(end(grip(playAll(at(["nose_grab", "ollie"], "bite"), ["nose_grab"]), 5)));
    expect([s([], land) - without(land), s([], ride) - without(ride), s(["too_cool"], ride) - without(ride)]).toEqual([2, 0, 3]);
  });
  it("All In: 5 points for each symbol, and the bar is empty; fixed, 7", () => {
    const keys: readonly CardKey[] = ["ollie_180", "double_flip", "bank_it"];
    const plain = line(played(["ollie_180", "double_flip"]));
    expect([line(played(keys)).trickPoints - plain.trickPoints, line(played(keys)).bar.flip, line(played(keys, "dummy", ["bank_it"])).trickPoints - plain.trickPoints]).toEqual([15, 0, 21]);
  });
  it("Where Am I?: a card for every 2 spins up there, its own too; fixed, for each", () => {
    const drew = (fixed: readonly CardKey[] = []): number => {
      const s = playAll(at(["three_sixty", "where_am_i"], "dummy", fixed), ["three_sixty"]);
      return hand(cast(s, "where_am_i").state) - hand(s) + 1;
    };
    expect([drew(), drew(["where_am_i"])]).toEqual([1, 3]);
  });
  it("On a Roll: a spin more for each landing this fight; fixed, two", () => {
    const after = (n: number, fixed: readonly CardKey[] = []): GameState => edit(game, at(["on_a_roll"], "dummy", fixed), (es) => void ((es.enc.mech!["line"] as unknown as LineState).landings = n));
    expect([line(cast(after(0), "on_a_roll").state).bar.spin, line(cast(after(2), "on_a_roll").state).bar.spin]).toEqual([1, 3]);
    expect(line(cast(after(2, ["on_a_roll"]), "on_a_roll").state).bar.spin).toBe(5);
  });
  it("Broken Record: it stays, twice as big each landing; fixed, three times", () => {
    const s = land(played(["kickflip", "broken_record"]));
    expect([line(s).cards.map((c) => [c.key, c.points]), line(s).trickPoints, line(land(playAll(plantHand(game, s, ["ollie"], 1), ["ollie"]))).trickPoints]).toEqual([[["broken_record", 6]], 6, 12]);
    expect(line(land(played(["broken_record"], "dummy", ["broken_record"]))).trickPoints).toBe(9);
  });
  it("Ledge Hog: everything on the bar is a grind, and each adds 1 to the multiplier", () => {
    const keys: readonly CardKey[] = ["ollie_180", "double_flip", "ledge_hog"];
    expect(line(played(keys)).bar).toEqual({ spin: 0, grind: 4, hands: 0, flip: 0 });
    expect(line(played(keys)).mult).toBe(4);
  });
  it("Eat It: two cards more next turn for a wound; fixed, a Grip too", () => {
    const s = (keys: readonly CardKey[], fixed: readonly CardKey[] = []): GameState => ride(grip(played(keys, "bite", fixed), 5));
    expect(hand(s(["eat_it"])) - hand(s(["nose_grab"]))).toBeGreaterThan(0);
    expect(line(s(["eat_it"], ["eat_it"])).grip).toBeGreaterThan(line(s(["eat_it"])).grip);
  });
  const cost = (s: GameState, k: CardKey): number => shown(s).hand.find((h) => (h.uid as number) === inHand(game, s, k)[0])!.cost!;
  it("Gazelle Flip and Impossible: cheaper for what is up there, and never under 0", () => {
    const g = (fixed: readonly CardKey[] = []): number => cost(playAll(at(["ollie_180", "double_flip", "gazelle_flip"], "dummy", fixed), ["ollie_180", "double_flip"]), "gazelle_flip");
    expect([g(), g(["gazelle_flip"])]).toEqual([2, 1]);
    const i = (fixed: readonly CardKey[] = []): number => cost(playAll(at(["ollie_180", "ollie_flip", "impossible"], "dummy", fixed), ["ollie_180", "ollie_flip"]), "impossible");
    expect([i(), i(["impossible"])]).toEqual([2, 1]);
  });
  it("Did You See That?: a 720 halves what they do about it", () => {
    const s = (keys: readonly CardKey[]): number => { const x = grip(played([...keys, "nine_hundred"], "bite"), 5); return hp(x) - hp(land(x)); };
    expect(s(["did_you_see_that"])).toBeLessThan(s([]));
  });
  it("Whiplash Claim: three coin for each health lost; fixed, five", () => {
    const paid = (fixed: readonly CardKey[] = []): number => gold(played(["whiplash_claim", "break_a_leg"], "dummy", fixed)) - 100;
    expect([paid(), paid(["whiplash_claim"])]).toEqual([9, 15]);
  });
  it("Salad Grind: 4 health back, once; fixed, 3 for each kind", () => {
    const hurt = (keys: readonly CardKey[], fixed: readonly CardKey[] = []): GameState => edit(game, at(keys, "dummy", fixed), (es) => void (es.run.hp -= 20));
    const s = hurt(["salad_grind"]);
    const after = cast(s, "salad_grind").state;
    expect([hp(after) - hp(s), read(game, after).enc.piles.exhausted.length]).toEqual([4, 1]);
    const f = playAll(hurt(["ollie_180", "salad_grind"], ["salad_grind"]), ["ollie_180"]);
    expect(hp(cast(f, "salad_grind").state) - hp(f)).toBe(6);
  });
  it("Bluntslide: the points of the trick before it are Block; fixed, twice", () => {
    const own = block(played(["bluntslide"]));
    const points = line(played(["kickflip"])).trickPoints;
    expect([block(played(["kickflip", "bluntslide"])) - own, block(played(["kickflip", "bluntslide"], "dummy", ["bluntslide"])) - own]).toEqual([points, 2 * points]);
  });
  it("Nightmare Flip: a Pebble next, for this fight only; fixed, later", () => {
    const top = (s: GameState): string => { const es = read(game, s); return es.run.deck[[...es.enc.piles.window, ...es.enc.piles.unseen][0]!]!.card as string; };
    expect(top(played(["nightmare_flip"]))).toBe("pebble");
    const f = read(game, played(["nightmare_flip"], "dummy", ["nightmare_flip"]));
    expect(f.enc.piles.discard.map((u) => [f.run.deck[u]!.card as string, f.run.deck[u]!.lifetime]).filter(([c]) => c === "pebble")).toEqual([["pebble", "encounter"]]);
  });
  it("Manual: a card for each kind up there", () => {
    const s = playAll(at(["ollie_180", "ollie_flip", "manual"]), ["ollie_180", "ollie_flip"]);
    expect(hand(cast(s, "manual").state) - hand(s) + 1).toBe(2);
  });
  it("Say Your Prayers: one of each, two of each once fixed", () => {
    expect([line(played(["say_your_prayers"])).bar, line(played(["say_your_prayers"], "dummy", ["say_your_prayers"])).bar.hands]).toEqual([{ spin: 1, grind: 1, hands: 1, flip: 1 }, 2]);
  });
  it("When in Rome: one of each kind the spot favours; fixed, two", () => {
    const kinds = line(at([])).spot.kinds;
    const up = (fixed: readonly CardKey[] = []): number => line(played(["when_in_rome"], "dummy", fixed)).bar[kinds[0]!];
    expect([up(), up(["when_in_rome"])]).toEqual([1, 2]);
  });
  it("Not Yet: a card goes back on top for 2 energy; fixed, two may; with no other card it waits", () => {
    const s = at(["not_yet", "ollie"]);
    const asked = cast(s, "not_yet").state;
    const uid = inHand(game, asked, "ollie")[0]!;
    const done = pick(asked, uid);
    expect([energy(done) - energy(s), read(game, done).enc.pending, [...read(game, done).enc.piles.window, ...read(game, done).enc.piles.unseen][0]]).toEqual([2, null, uid]);
    const f = cast(at(["not_yet", "ollie", "ollie"], "dummy", ["not_yet"]), "not_yet").state;
    expect(energy(pick(pick(f, inHand(game, f, "ollie")[0]!), null)) - energy(f)).toBe(2);
    expect(canPlay(at(["not_yet"]), "not_yet")).toBe(false);
  });
});

describe("a plain card that counts something", () => {
  /** What of the line's points its cards say the multiplier takes, and what they say goes on after. */
  const said = (s: GameState): readonly [number, number] => line(s).cards.reduce<readonly [number, number]>(([a, b], c) => { const into = c.plain ? (c.into ?? 0) : c.points; return [a + into, b + c.points - into]; }, [0, 0]);

  // Regression (2026-12-23): the Block Lean On It counts is multiplied, and its sticker and the landing's count had it go on
  // after the multiplier; the count then jumped to the true sum at its last card.
  it("puts what it counts where the multiplier takes it, and every step of the landing's count has it there", () => {
    for (const [k, into] of [["lean_on_it", 4], ["ollie", 0]] as const) {
      const s = played(["ollie_180", "five_o", k, "ollie_flip"]);
      const own = line(s).cards.find((c) => c.key === k)!;
      expect(own.into ?? 0, k).toBeGreaterThanOrEqual(into);
      expect(said(s), k).toEqual([line(s).trickPoints, line(s).plainPoints]);
      const { tally } = landingOf(read(game, s), line(s), foes(s)[0]!);
      const at = tally.findIndex((x) => x.key === k), before = tally[at - 1]!, step = tally[at]!;
      expect([step.points - before.points, step.plain - before.plain], k).toEqual([own.into ?? 0, own.points - (own.into ?? 0)]);
    }
  });

  // Regression (2026-12-23): what stayed for the next line had the Block Lean On It had counted in it twice over.
  it("has it once in what stays of a landing", () => {
    const s = land(played(["five_o", "lean_on_it", "run_it_back"]));
    expect(line(s).cards.map((c) => c.key)).toEqual(["five_o", "lean_on_it"]);
    expect(said(s)).toEqual([line(s).trickPoints, line(s).plainPoints]);
  });
});
