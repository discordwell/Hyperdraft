// What cards do besides their points and print (docs/yard/only-skating/engines.md; mechanics/line/effects.ts), each card
// played on a real fight: its clause happens at its moment, by the number its words say, and a Style stays in play.

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "../../../packages/core/src/index.ts";
import { cardTextAt, observe } from "../../../packages/core/src/index.ts";
import { game as pack } from "../content/index.ts";
import type { CardKey } from "../content/keys.ts";
import { STARTER, card } from "../content/keys.ts";
import { POOL } from "../mechanics/line/cards.ts";
import { landingOf } from "../mechanics/line/landing.ts";
import type { LineState } from "../mechanics/types.ts";
import { LINE_EV } from "../mechanics/types.ts";
import { edit, endTurn, fightOf, inHand, lineIn, mechEvents, play, read } from "./helpers/fight.ts";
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
  it("Vertigo: a spin on the bar at each turn's start, after decay", () => {
    const s = ride(played(["vertigo"]));
    expect(line(s).bar.spin).toBe(1);
  });
});

describe("grind", () => {
  it("Handrail: 4 Block as she rides, before the closing-in hit; fixed, 3 for each grind on the bar", () => {
    // Its own 4 and the ride's 4, less the closing-in 2; Block falls at her next turn, so the ride is read before it.
    const s = played(["handrail"]);
    const v = observe(game, s).screen;
    const ridePrice = v.view === "encounter" ? (v.mech!["line"] as unknown as { ride: { takes: number } }).ride.takes : -1;
    expect(ridePrice).toBe(0);
    const three = played(["handrail", "handrail", "handrail"], "dummy", ["handrail"]);
    const fired = mechEvents(endTurn(game, three, "ride").events).filter((e) => e.ev === LINE_EV.fired);
    expect(fired.map((e) => e.n)).toEqual([9, 9, 9]);
  });
  it("Slow Grind: its points double each ride", () => {
    const once = ride(played(["slow_grind"]));
    expect(line(once).cards[0]!.points).toBe(8);
    expect(line(ride(once)).trickPoints).toBe(16);
  });
  it("Dead Weight: adds the Block she holds, its own among it", () => {
    const s = played(["bail_out", "dead_weight"]);
    expect(blockOf(s)).toBeGreaterThanOrEqual(15);
    expect(line(s).trickPoints).toBe(blockOf(s));
  });
  it("Sparks: a foe that hits her takes 2 for each grind on the bar, through its Block or into her Block alike", () => {
    const s = played(["sparks", "handrail", "handrail"], "seer");
    const before = read(game, s).enc.enemies[0]!.hp;
    const after = ride(s);
    const hits = (before - (read(game, after).enc.enemies[0]?.hp ?? 0)) / 4;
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
  it("Death Grip: a Grip each ride", () => {
    // Block covers the ride, so none of it is spent.
    expect(line(ride(played(["bail_out", "death_grip"]))).grip).toBe(2);
  });
  it("Let Go: spends every Grip for 7 points each, its own among them", () => {
    const s = played(["hang_on", "let_go"]);
    expect([line(s).grip, line(s).trickPoints]).toEqual([0, 3 + 7 * 3]);
  });
  it("Grudge: 8 points for each Grip spent, on Let Go's own", () => {
    const s = played(["grudge", "hang_on", "let_go"]);
    expect(line(s).trickPoints).toBe(3 + 7 * 3 + 8 * 3);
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
  it("Flip Out: 3 points for each trick played this turn, its own among them", () => {
    expect(line(played(["one_foot", "rail_ride", "flip_out"])).trickPoints).toBe(4 + 9);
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
