// What cards do besides their points and print (docs/yard/only-skating/engines.md; mechanics/line/effects.ts), each card
// played on a real fight: its clause happens at its moment, by the number its words say, and a Style stays in play.

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "../../../packages/core/src/index.ts";
import { cardTextAt, forecastTurn, observe } from "../../../packages/core/src/index.ts";
import { game as pack } from "../content/index.ts";
import type { CardKey } from "../content/keys.ts";
import { STARTER, card } from "../content/keys.ts";
import { POOL } from "../mechanics/line/cards.ts";
import { landingOf } from "../mechanics/line/landing.ts";
import { lineOf } from "../mechanics/state.ts";
import type { LineState, LineView } from "../mechanics/types.ts";
import { LINE_EV } from "../mechanics/types.ts";
import { FOE_STATUS } from "../mechanics/line/foes.ts";
import { act, edit, endTurn, fightOf, inHand, lineIn, mechEvents, play, read } from "./helpers/fight.ts";
import { plantHand } from "./helpers/fixture.ts";
import { testFight, withTestFoes } from "./helpers/foes.ts";

const game: Game = withTestFoes(pack);

/** A fight against a foe that hits (`bite`) or never does (`dummy`), with these cards in hand and energy to play them all. */
const at = (keys: readonly CardKey[], foe = "dummy", fixed: readonly CardKey[] = []): GameState => {
  const s = plantHand(game, fightOf(game, testFight(foe), [...STARTER, ...keys]), keys, 20);
  return edit(game, s, (es) => {
    for (const c of Object.values(es.run.deck)) if (fixed.includes(c.card as string as CardKey)) Object.assign(c, { tier: 1 });
  });
};
const playAll = (s: GameState, keys: readonly CardKey[]): GameState => keys.reduce((x, k) => play(game, x, inHand(game, x, k)[0]!).state, s);
const played = (keys: readonly CardKey[], foe?: string, fixed?: readonly CardKey[]): GameState => playAll(at(keys, foe, fixed), keys);
const line = (s: GameState): LineState => lineIn(game, s);
const foeUid = (s: GameState): number => read(game, s).enc.enemies[0]!.uid as number;
const land = (s: GameState): GameState => endTurn(game, s, `land:${foeUid(s)}`).state;
const ride = (s: GameState): GameState => endTurn(game, s, "ride").state;
const blockOf = (s: GameState): number => read(game, s).enc.player.block;
const text = (k: CardKey, tier = 0): string => cardTextAt({ game, combat: null }, game.content.cards[card(k)]!, tier);

describe("a Style", () => {
  it("stays in play until the fight ends, joins no line, is no trick, and is seen in play", () => {
    const s = played(["vertigo"]);
    const es = read(game, s);
    expect(es.enc.piles.habits.map((u) => es.run.deck[u]!.card)).toEqual([card("vertigo")]);
    expect([line(s).cards.length, line(s).tricksThisTurn]).toEqual([0, 0]);
    const view = observe(game, s).screen;
    expect(view.view === "encounter" ? view.habits.map((c) => [c.name, c.text]) : null).toEqual([["Vertigo", text("vertigo")]]);
  });
});

/** How many clauses a turn's end sets off. */
const firedAt = (s: GameState, end: string): number => mechEvents(endTurn(game, s, end).events).filter((e) => e.ev === LINE_EV.fired).length;
const sturdy = (s: GameState): GameState => edit(game, s, (es) => void (es.enc.enemies[0]!.hp = 999));

describe("what cards say is so, heard where it made a difference", () => {
  it("by a landing: the multiplier's cards and Kinetic, each on the line it changes and not on one it does not", () => {
    const lands = (keys: readonly CardKey[]): number => {
      const s = sturdy(played(keys));
      return firedAt(s, `land:${foeUid(s)}`);
    };
    expect([lands(["centrifuge", "ollie_180", "three_sixty"]), lands(["centrifuge", "ollie_180"])]).toEqual([1, 0]);
    expect([lands(["ambidextrous", "one_foot"]), lands(["ambidextrous", "kickflip"])]).toEqual([1, 0]);
    expect([lands(["kinetic", "ollie_180"]), lands(["kinetic", "kickflip"])]).toEqual([1, 0]);
    expect([lands(["storm_eye", "kickflip"]), lands(["storm_eye", "ollie_180"])]).toEqual([1, 0]);
  });
  it("by a ride under Hangtime, and by a card that cost less", () => {
    expect(firedAt(played(["hangtime", "kickflip"]), "ride")).toBe(1);
    const cost = (s: GameState, k: CardKey): number => mechEvents(play(game, s, inHand(game, s, k)[0]!).events).filter((e) => e.ev === LINE_EV.fired).length;
    const waxed = playAll(at(["wax", "handrail", "handrail"]), ["wax"]);
    expect([cost(waxed, "handrail"), cost(playAll(waxed, ["handrail"]), "handrail")]).toEqual([1, 0]);
    const spun = at(["big_spin"]);
    expect([cost(spun, "big_spin"), cost(edit(game, spun, (es) => void ((es.enc.mech!["line"] as unknown as LineState).landings = 1)), "big_spin")]).toEqual([0, 1]);
  });
});

describe("spin", () => {
  it("Windmill: the line after a landing starts with a spin, two when fixed", () => {
    expect(line(land(played(["windmill"]))).bar.spin).toBe(1);
    expect(line(land(played(["windmill"], "dummy", ["windmill"]))).bar.spin).toBe(2);
  });
  it("Overrotate: two spins for 3 health", () => {
    const s = at(["overrotate"]);
    const after = playAll(s, ["overrotate"]);
    expect([line(after).bar.spin, s.run!.hp - after.run!.hp]).toEqual([2, 3]);
  });
  it("Backspin: adds the points of the trick before it, and nothing with no trick before it", () => {
    expect(line(played(["kickflip", "backspin"])).trickPoints).toBe(18);
    expect(line(played(["backspin"])).trickPoints).toBe(0);
    // A plain card between them is no trick.
    expect(line(played(["kickflip", "ollie", "backspin"])).trickPoints).toBe(18);
  });
  it("Blur: back in hand after a 720, and not after less", () => {
    expect(inHand(game, land(played(["nine_hundred", "blur"], "bite")), "blur")).toHaveLength(1);
    const less = land(played(["blur", "blur"]));
    expect(line(less).next.back).toEqual([]);
  });
  it("Big Spin: 1 less for each landing this fight, on the hand's own price", () => {
    const cost = (n: number): number | null => {
      const s = edit(game, at(["big_spin"]), (es) => void ((es.enc.mech!["line"] as unknown as LineState).landings = n));
      const v = observe(game, s).screen;
      return v.view === "encounter" ? v.hand.find((c) => c.name === "Big Spin")!.cost : -1;
    };
    expect([cost(0), cost(1), cost(2), cost(5)]).toEqual([2, 1, 0, 0]);
  });
  it("Revert: every flip on the bar is a spin", () => {
    const s = played(["kickflip", "one_foot", "sticky_feet", "revert"]);
    expect([line(s).bar.flip, line(s).bar.spin, line(s).bar.hands]).toEqual([0, 3, 1]);
  });
  it("Who's Next?: 3 cards and 3 energy next turn for each foe a landing fells, a landing that fells none paying nothing", () => {
    const s = edit(game, played(["red_mist", "kickflip"], "seer_pair"), (es) => void (es.enc.enemies[0]!.hp = 1));
    const after = land(s);
    expect([read(game, after).enc.piles.hand.length, read(game, after).enc.player.energy]).toEqual([8, 6]);
    const none = land(played(["red_mist", "one_foot"], "seer_pair"));
    expect([read(game, none).enc.piles.hand.length, read(game, none).enc.player.energy]).toEqual([5, 3]);
  });
  it("Spin Cycle: each spin past the second adds 2 more, and nothing up to it", () => {
    const times = (keys: readonly CardKey[]): number => {
      const s = played(keys);
      return landingOf(read(game, s), line(s), foeUid(s)).times;
    };
    expect(times(["centrifuge", "three_sixty"])).toBe(times(["three_sixty"]));
    expect(times(["centrifuge", "nine_hundred", "three_sixty"]) - times(["nine_hundred", "three_sixty"])).toBe(8);
  });
  it("Eye of the Storm: with it in the line every symbol counts as a spin, so two spins and two others are a 720", () => {
    const s = played(["storm_eye", "kickflip", "one_foot"]);
    const l = landingOf(read(game, s), line(s), foeUid(s));
    expect(l.seven20).toBe(true);
    expect(l.parts.find((p) => p.what === "spin")!.n).toBe(4);
    // The bar itself is as it was: the gods and the grinds read the tricks she did.
    expect([line(s).bar.spin, line(s).bar.flip, line(s).bar.hands]).toEqual([2, 1, 1]);
  });
  it("Kinetic: a landing leaves the spins on the bar, and nothing else", () => {
    const s = land(edit(game, played(["kinetic", "nine_hundred", "kickflip"], "bite"), (es) => void (es.enc.enemies[0]!.hp = 999)));
    expect([line(s).bar, line(s).cards]).toEqual([{ spin: 4, grind: 0, hands: 0, flip: 0 }, []]);
  });
  it("Vertigo: two spins on the bar at each turn's start, after decay", () => {
    const s = ride(played(["vertigo"]));
    expect(line(s).bar.spin).toBe(2);
    expect(line(ride(s)).bar.spin).toBe(3);
  });
});

describe("grind", () => {
  it("Handrail: 8 Block as she rides, before the closing-in hit; fixed, 5 for each grind on the bar", () => {
    // Its own 4 and the ride's 8, less the closing-in 2; Block falls at her next turn, so the ride is read before it.
    const s = played(["handrail"]);
    const v = observe(game, s).screen;
    const ridePrice = v.view === "encounter" ? (v.mech!["line"] as unknown as { ride: { takes: number } }).ride.takes : -1;
    expect(ridePrice).toBe(0);
    const three = played(["handrail", "handrail", "handrail"], "dummy", ["handrail"]);
    const fired = mechEvents(endTurn(game, three, "ride").events).filter((e) => e.ev === LINE_EV.fired);
    expect(fired.map((e) => e.n)).toEqual([15, 15, 15]);
  });
  it("Slow Grind: its points triple each ride", () => {
    const once = ride(played(["slow_grind"]));
    expect(line(once).cards[0]!.points).toBe(12);
    expect(line(ride(once)).trickPoints).toBe(36);
  });
  it("Dead Weight: adds the Block she holds, its own among it", () => {
    const s = played(["bail_out", "dead_weight"]);
    expect(blockOf(s)).toBeGreaterThanOrEqual(15);
    expect(line(s).trickPoints).toBe(blockOf(s));
  });
  it("Not a Scratch: pays a card and an energy when nothing got through last turn, and not when something did", () => {
    const pays = (s: GameState): readonly number[] => {
      const before = read(game, s).enc;
      const uid = inHand(game, s, "not_a_scratch")[0]!;
      const after = read(game, play(game, s, uid).state).enc;
      return [after.piles.hand.length - before.piles.hand.length, after.player.energy - before.player.energy];
    };
    const fresh = at(["not_a_scratch"]);
    expect(pays(fresh)).toEqual([0, 0]);
    const hurt = edit(game, fresh, (es) => void ((es.enc.mech!["line"] as unknown as LineState).scratched = true));
    expect(pays(hurt)).toEqual([-1, -1]);
    // A real hit through sets it, and a turn that lets nothing through clears it.
    expect(line(ride(at([], "bite"))).scratched).toBe(true);
    expect(line(land(played(["bail_out", "kickflip"]))).scratched).toBe(false);
  });
  it("Body Armour: 3 Block for each Grip she holds, its own among them", () => {
    expect(blockOf(played(["hang_on", "body_armour"])) - blockOf(played(["hang_on"]))).toBeGreaterThanOrEqual(9);
  });
  it("Wax: the first grind trick each turn costs nothing, the second its price", () => {
    const s = at(["wax", "handrail", "handrail"]);
    const on = playAll(s, ["wax"]);
    const one = playAll(on, ["handrail"]);
    const two = playAll(one, ["handrail"]);
    expect([on, one, two].map((x) => read(game, x).enc.player.energy)).toEqual([19, 19, 18]);
    // One of the two, whichever: each says its price, and the line that the first is free.
    const once = (x: GameState) => (observe(game, x).screen as unknown as { mech: { line: LineView } }).mech.line.once;
    expect([on, one].map((x) => [once(x).grind, Object.values(once(x).full)])).toEqual([[true, [1, 1]], [false, []]]);
  });
  it("Wallride: lands and its Block is still there at her next turn", () => {
    expect(blockOf(land(played(["wallride"])))).toBeGreaterThanOrEqual(12);
    expect(blockOf(land(played(["bail_out", "handrail"])))).toBe(0);
  });
  it("Rot: every foe loses 5, plus 5 for each grind on the bar, as she rides, through Block", () => {
    const s = edit(game, played(["rot", "handrail", "handrail"], "seer_pair"), (es) => void es.enc.enemies.forEach((e) => (e.block = 50)));
    const before = read(game, s).enc.enemies.map((e) => e.hp);
    const after = read(game, ride(s)).enc.enemies.map((e) => e.hp);
    expect(before.map((hp, i) => hp - after[i]!)).toEqual([15, 15]);
  });
  it("Gravel Rash: Block gained hits the foe with the least health for as much", () => {
    const s = edit(game, at(["gravel_rash", "bail_out"], "seer_pair"), (es) => void (es.enc.enemies[1]!.hp = 20));
    const end = playAll(s, ["gravel_rash", "bail_out"]);
    const after = read(game, end).enc.enemies;
    expect(after[1]!.hp).toBe(20 - blockOf(end));
    expect(after[0]!.hp).toBe(read(game, s).enc.enemies[0]!.hp);
  });
  it("Hot to the Touch: a foe that hits her takes 6, plus 6 for each grind on the bar, through its Block or into her Block alike", () => {
    const s = played(["sparks", "handrail", "handrail"], "seer");
    const before = read(game, s).enc.enemies[0]!.hp;
    const after = ride(s);
    const hits = (before - (read(game, after).enc.enemies[0]?.hp ?? 0)) / 18;
    expect(hits).toBeGreaterThanOrEqual(1);
    expect(Number.isInteger(hits)).toBe(true);
  });
});

describe("hands", () => {
  it("Take the Hit: health lost while it is in the line adds twice as much to it", () => {
    const s = at(["take_the_hit"], "bite");
    const after = ride(playAll(s, ["take_the_hit"]));
    const lost = s.run!.hp - after.run!.hp;
    expect(lost).toBeGreaterThan(0);
    expect(line(after).cards[0]!.points).toBe(3 + 2 * lost);
  });
  it("Death Grip: 2 Grip each ride", () => {
    // Block covers the ride, so none of it is spent.
    expect(line(ride(played(["bail_out", "death_grip"]))).grip).toBe(3);
  });
  it("Let Go: spends every Grip for 7 points each, its own among them", () => {
    const s = played(["hang_on", "let_go"]);
    expect([line(s).grip, line(s).trickPoints]).toEqual([0, 3 + 7 * 3]);
  });
  it("White Knuckles: spends 2 Grip for 2 cards, and nothing with fewer", () => {
    const one = played(["white_knuckles"]);
    expect([line(one).grip, read(game, one).enc.piles.hand.length]).toEqual([1, 0]);
    const s = played(["hang_on", "white_knuckles"]);
    expect([line(s).grip, read(game, s).enc.piles.hand.length]).toEqual([1, 2]);
  });
  it("Long Game: looks at a card for each Grip, then draws", () => {
    const s = played(["hang_on", "long_game"]);
    const p = read(game, s).enc.pending;
    expect(p?.choice.choice === "scryPlace" ? p.choice.revealed.length : null).toBe(3);
  });
  it("Disarm: a landing spends a Grip and every foe deals half until her next turn", () => {
    const hurt = (keys: readonly CardKey[]): number => {
      const s = played(keys, "bite");
      return s.run!.hp - land(s).run!.hp;
    };
    expect(hurt(["yank"])).toBe(Math.floor(hurt(["one_foot"]) / 2));
    const s = land(played(["yank"], "bite"));
    expect([line(s).grip, (read(game, s).enc.enemies[0]!.statuses as unknown as Record<string, number>)[FOE_STATUS.yanked] ?? 0]).toEqual([0, 0]);
  });
  it("Crash Test: health lost gives 3 Grip, and one pays for the ride that cost it", () => {
    const s = played(["crash_test", "kickflip"], "bite");
    const after = ride(s);
    expect(s.run!.hp - after.run!.hp).toBe(7);
    expect(mechEvents(endTurn(game, s, "ride").events).filter((e) => e.ev === LINE_EV.wipedOut)).toEqual([]);
    // The closing-in hit and the foe's: six Grip, one spent on the ride.
    expect(line(after).grip).toBe(5);
    expect(line(played(["crash_test", "overrotate"])).grip).toBe(3);
  });
  it("Hangtime: the closing-in hit is five times its size in points and no harm to her, each ride's bigger", () => {
    const s = played(["hangtime", "bail_out", "bail_out", "kickflip"]);
    const once = ride(s);
    const twice = ride(once);
    expect(once.run!.hp).toBe(s.run!.hp);
    // On the second ride the foe's own hit gets through; the closing-in one is not in the health it takes.
    expect(mechEvents(endTurn(game, once, "ride").events).filter((e) => e.ev === LINE_EV.rode).map((e) => e.n)).toEqual([0]);
    expect([line(once).trickPoints - 9, line(twice).trickPoints - 9]).toEqual([5 * 2, 5 * (2 + 4)]);
  });
  it("Both Hands: each Grip she holds adds 1 to the multiplier, named in the sum", () => {
    const s = played(["ambidextrous", "hang_on"]);
    const l = landingOf(read(game, s), line(s), foeUid(s));
    expect(l.parts.find((p) => p.what === "grip")).toEqual({ what: "grip", n: 2, adds: 2, from: [{ key: "ambidextrous", name: "Both Hands", adds: 2 }] });
    expect(l.times).toBe(1 + l.parts.reduce((n, p) => n + p.adds, 0));
  });
  it("Grudge: 20 points for each Grip spent, on Let Go's own", () => {
    const s = played(["grudge", "hang_on", "let_go"]);
    expect(line(s).trickPoints).toBe(3 + 7 * 3 + 20 * 3);
  });
});

describe("flip", () => {
  it("Sticky Feet: on top of the draw pile once landed, so the next turn draws it; fixed, back in hand", () => {
    for (const fixed of [[], ["sticky_feet"]] as const) {
      const s = land(played(["sticky_feet"], "dummy", fixed));
      expect(inHand(game, s, "sticky_feet")).toHaveLength(1);
      expect(read(game, s).enc.piles.hand).toHaveLength(fixed.length === 0 ? 5 : 6);
    }
  });
  it("Quick Feet: the third trick of a turn draws 2, and the fourth and fifth nothing", () => {
    const keys = ["quick_feet", "kickflip", "one_foot", "rail_ride"] as const;
    const s = played(keys);
    expect(read(game, s).enc.piles.hand).toHaveLength(2);
  });
  it("Quick Feet has an end: the ninth trick of a turn draws 2, the twelfth nothing, so no small deck plays its turn for ever", () => {
    const drew = (tricks: number): number => {
      const s = edit(game, playAll(at(["quick_feet", "kickflip"]), ["quick_feet"]), (es) => void (lineOf(es)!.tricksThisTurn = tricks - 1));
      return read(game, playAll(s, ["kickflip"])).enc.piles.hand.length;
    };
    expect([drew(3), drew(9), drew(12)]).toEqual([2, 2, 0]);
  });
  it("Flip Out: 3 points for each trick played this turn, its own among them", () => {
    expect(line(played(["one_foot", "rail_ride", "flip_out"])).trickPoints).toBe(4 + 9);
    // A trick that happens again is one of them, so the card counts the turn's tricks and not the ones she played.
    expect(line(played(["kickflip", "double_take", "flip_out"])).cards.at(-1)).toMatchObject({ key: "flip_out", points: 3 * 4 });
  });
  it("Switch Up: the hand goes to the discard and as many come back", () => {
    const s = playAll(at(["switch_up", "brace", "ollie", "ollie"]), ["switch_up"]);
    const p = read(game, s).enc.piles;
    expect([p.hand.length, p.discard.length]).toEqual([3, 4]);
  });
  it("Clean Catch: each flip on the bar adds 1 more, named in the sum", () => {
    const s = played(["clean_catch", "kickflip", "kickflip", "one_foot"]);
    expect(landingOf(read(game, s), line(s), foeUid(s)).parts.find((p) => p.what === "flips")).toEqual({ what: "flips", n: 2, adds: 2, from: [{ key: "clean_catch", name: "Clean Catch", adds: 2 }] });
  });
  it("Ghost Ride: does the trick before it again, each ride", () => {
    const s = ride(ride(played(["kickflip", "ghost_ride"])));
    expect([line(s).trickPoints, line(s).cards.map((c) => c.key)]).toEqual([9 + 2 + 9 + 9, ["kickflip", "ghost_ride", "kickflip", "kickflip"]]);
  });
  // Regression (2026-12-23): the rest of what the trick does waited until after the next draw, so END TURN said 0 where a
  // ride took 7 of her health, and its Block met no hit.
  it("Ghost Ride: all the trick does is done as she rides, its price told and its Block up before they close in", () => {
    // Nobody swings, so only the closing-in hit comes, on a line ridden a few times.
    const quiet = (keys: readonly CardKey[]): GameState =>
      edit(game, played(keys), (es) => {
        es.enc.enemies[0]!.intent!.hesitate = true;
        lineOf(es)!.closing = 4;
      });
    const told = (s: GameState): number => forecastTurn(read(game, s), { payload: "ride" }).lost;
    const lost = (s: GameState): number => s.run.hp - ride(s).run.hp;
    const lines = ([["overrotate", "ghost_ride"], ["overrotate", "kickflip"], ["smith", "ghost_ride"], ["smith", "kickflip"]] as const).map(quiet);
    const [pays, paid, guards, guarded] = lines.map(lost);
    expect(lines.map(told)).toEqual([pays, paid, guards, guarded]);
    expect(pays).toBe(paid! + 3);
    // Smith's own 3 Block, and 3 for the grind it puts on the bar.
    expect(guards).toBe(guarded! - 6);
  });
  // Regression (2026-12-23, a whole run): Long Game done again as she rode asked her to sort the top of her draw pile before the
  // foes had their turn. Their hits waited behind the choice, and once the turn's draw had taken those cards there was nothing
  // left to choose and no way on.
  it("Ghost Ride: a trick that has her look at her draw pile asks her nothing as she rides, and the foes have their turn", () => {
    const looks = playAll(at(["hang_on", "long_game", "ghost_ride"], "bite"), ["hang_on", "long_game"]);
    const s = playAll(act(game, looks, observe(game, looks).legal[0]!.key).state, ["ghost_ride"]);
    const after = ride(s);
    expect([read(game, after).enc.pending, read(game, after).enc.turn]).toEqual([null, 2]);
    expect(after.run.hp).toBeLessThan(s.run.hp);
  });
  it("Kitchen Sink: one of each kind the bar was missing, a Hands with its Grip", () => {
    const s = played(["kickflip", "kitchen_sink"]);
    expect([line(s).bar, line(s).grip]).toEqual([{ spin: 1, grind: 1, hands: 1, flip: 2 }, 1]);
  });
  it("Déjà Vu: the first trick each turn happens twice, the second once", () => {
    const s = played(["deja_vu", "kickflip", "kickflip"]);
    expect([line(s).bar.flip, line(s).trickPoints]).toEqual([3, 27]);
    // A plain card is no trick: the first trick after it is still the first.
    expect(line(played(["deja_vu", "ollie", "kickflip"])).bar.flip).toBe(2);
  });
  it("All at Once: the whole bar doubled, and the card gone until the next fight", () => {
    const s = played(["hang_on", "kickflip", "everything_at_once"]);
    expect([line(s).bar, line(s).grip]).toEqual([{ spin: 0, grind: 0, hands: 4, flip: 2 }, 4]);
    expect(read(game, s).enc.piles.exhausted).toHaveLength(1);
  });
  it("Powerslide: 5 Block for each symbol, the bar empty and the points kept", () => {
    const s = played(["hang_on", "kickflip", "powerslide"]);
    expect([blockOf(s), line(s).bar, line(s).trickPoints]).toEqual([15, { spin: 0, grind: 0, hands: 0, flip: 0 }, 12]);
  });
  it("Double Take: the trick before it again, its points, print, Block and clauses, and never another copy", () => {
    const one = blockOf(played(["handrail"]));
    const s = played(["handrail", "double_take"]);
    expect([line(s).bar.grind, line(s).bar.flip, line(s).trickPoints, blockOf(s)]).toEqual([2, 1, 6, 2 * one]);
    // Two in a row copy the same trick.
    const two = played(["handrail", "double_take", "double_take"]);
    expect([line(two).bar.grind, line(two).bar.flip]).toEqual([3, 2]);
    // What it copied rides too: two Handrails in the line, two clauses a ride.
    expect(line(two).cards.filter((c) => c.key === "handrail")).toHaveLength(3);
  });
});

describe("the number beside a card in hand", () => {
  it("is what the play adds: read on the hand, then played", () => {
    const cases: readonly { readonly before: readonly CardKey[]; readonly key: CardKey }[] = [
      { before: ["kickflip"], key: "backspin" },
      { before: ["bail_out"], key: "dead_weight" },
      { before: ["hang_on"], key: "let_go" },
      { before: ["one_foot", "rail_ride"], key: "flip_out" },
    ];
    for (const { before, key } of cases) {
      const s = playAll(at([...before, key]), before);
      const v = observe(game, s).screen;
      const shown = v.view === "encounter" ? v.hand.find((c) => c.name === POOL[key].name)?.text : null;
      const was = line(s).trickPoints;
      const got = line(playAll(s, [key])).trickPoints - was;
      expect([key, shown?.includes(`(${got} now)`)]).toEqual([key, true]);
    }
  });
});

describe("the landing", () => {
  it("adds up what the line holds, whatever put it there", () => {
    const s = played(["kickflip", "backspin", "double_take"]);
    const l = landingOf(read(game, s), line(s), foeUid(s));
    expect(l.trickPoints).toBe(line(s).cards.reduce((n, c) => n + c.points, 0));
  });
});
