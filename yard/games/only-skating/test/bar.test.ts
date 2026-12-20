// The bar (T4 unit line-bar; synthesis 2.2 to 2.5, 2.9, 3): what a play puts on it, spin's multiplier, the signature
// line, the riding god trick and decay, on planted fights of the fixture (test/helpers/fixture.ts `plantFight`), so each
// runs whatever state the turn's hooks are in. Promises 9, 12, 17 and 29 (spin's step, a grind spot's Block, the
// Ultimate bonus); the landing's own examples are test/landing.test.ts's.

import { describe, expect, it } from "vitest";
import type { EncSim, Game, GameState } from "../../../packages/core/src/index.ts";
import { STARTER } from "../content/keys.ts";
import { LINE_TUNING } from "../mechanics/line/tuning.ts";
import { applyDecay, decayOf, printOf, putOnBar, rideTrickOf, signatureFifths, spinTimes } from "../mechanics/line/bar.ts";
import { cardLineOf } from "../mechanics/line/data.ts";
import type { Bar, BlessingId, DebtRun, Kind, LineState, LineTuning } from "../mechanics/types.ts";
import { barOf, emptyBar } from "../mechanics/types.ts";
import type { FightOpts } from "./helpers/fight.ts";
import { read } from "./helpers/fight.ts";
import { FX, failsAsExample, fixture, handUid, lineState, plantFight, plantHand, playIn, withTuning } from "./helpers/fixture.ts";

/** A planted fight of `key` whose hand is these cards, with energy to play them all. */
function handed(key: string, cards: readonly string[], opts: FightOpts = {}, game: Game = fixture): GameState {
  return plantHand(game, plantFight(key, [...STARTER, ...cards], opts, game), cards);
}

/** Plays these cards of the hand in order. */
function playAll(game: Game, s: GameState, cards: readonly string[]): void {
  for (const k of cards) playIn(game, s, handUid(game, s, k));
}

/** A fight whose line state is changed before the test reads it, and its sim. */
function planted(key: string, change: (s: LineState) => void, opts: FightOpts = {}, game: Game = fixture): { readonly es: EncSim; readonly s: LineState } {
  const st = plantFight(key, STARTER, opts, game);
  const s = lineState(game, st);
  change(s);
  return { es: read(game, st), s };
}

/** The debt's run state with these blessings held, awake or asleep (session arm). */
const holding =
  (ids: readonly BlessingId[], awake = true): NonNullable<FightOpts["debt"]> =>
  (r: DebtRun) => ({ ...r, blessings: ids.map((id, i) => ({ id, god: "flip" as Kind, act: 1, debt: i + 1, awake })) });

const bar = (b: Partial<Bar>): Bar => barOf(b);
const T: LineTuning = LINE_TUNING;

describe("spin's multiplier", () => {
  it("promise 12: four spins is a 720, the session arm's jump to four times; the codex arm's to two; a quarter more a spin below it and a half more past it", () => {
    expect([0, 1, 2, 3, 4, 5, 6].map((n) => spinTimes(T, "session", n, false))).toEqual([1, 1.25, 1.5, 1.75, 4, 4.5, 5]);
    expect([0, 1, 3, 4, 5].map((n) => spinTimes(T, "codex", n, false))).toEqual([1, 1.125, 1.375, 2, 2.25]);
    // 2026-12-13, LN263 and LN264: the owner's 720 is at four spins (LINE_TUNING.seven20, with its dated comment).
    expect(T.seven20).toBe(4);
  });

  it("promise 29: at a spin spot spin's step is a third, and two thirds past the 720 (the codex arm a sixth, then a third)", () => {
    const at = (arm: "session" | "codex", n: number) => Math.round(spinTimes(T, arm, n, true) * 1000) / 1000;
    expect([1, 2, 3, 4, 5, 7].map((n) => at("session", n))).toEqual([1.333, 1.667, 2, 4.667, 5.333, 6.667]);
    expect([1, 3, 4, 5].map((n) => at("codex", n))).toEqual([1.167, 1.5, 2.333, 2.667]);
  });
});

describe("the signature line", () => {
  /** Promise 17's example: a fifth for each other kind beside four or more of one, none above two; none alone or for an even mix. */
  function promise17(t: LineTuning): void {
    expect(signatureFifths(t, bar({ spin: 4, grind: 1 }))).toBe(1);
    expect(signatureFifths(t, bar({ spin: 5, grind: 2, hands: 2 }))).toBe(2);
    expect(signatureFifths(t, bar({ hands: 4, spin: 1, grind: 1, flip: 1 }))).toBe(3);
    expect(signatureFifths(t, bar({ spin: 6 })), "one kind alone").toBe(0);
    expect(signatureFifths(t, bar({ spin: 4, grind: 3 })), "another kind above two").toBe(0);
    expect(signatureFifths(t, bar({ spin: 4, grind: 4, hands: 4, flip: 4 })), "an even mix has no lead").toBe(0);
    expect(signatureFifths(t, bar({ spin: 3, grind: 1, flip: 1 })), "three of a kind").toBe(0);
  }

  it("promise 17: a landing with four or more of one kind and no other above two is a fifth harder for each other kind", () => {
    promise17(T);
  });

  it("fork signature's arms: `two` pays two other kinds at most, `off` none", () => {
    expect(signatureFifths({ ...T, signature: { ...T.signature, arm: "two" } }, bar({ hands: 4, spin: 1, grind: 1, flip: 1 }))).toBe(2);
    expect(signatureFifths({ ...T, signature: { ...T.signature, arm: "off" } }, bar({ spin: 4, grind: 1 }))).toBe(0);
  });

  it("break: a signature line that pays an even mix, caught by promise 17", () => {
    failsAsExample(() => promise17({ ...T, signature: { ...T.signature, bound: 9 } }));
  });
});

describe("the riding god trick", () => {
  it("is the lead kind's at four or more and more than any other (promise 16): Last Rail, Dead Hang, Four Under; never the 720's", () => {
    expect(rideTrickOf(T, bar({ grind: 4, spin: 3 }))).toBe("lastRail");
    expect(rideTrickOf(T, bar({ hands: 5, flip: 4 }))).toBe("deadHang");
    expect(rideTrickOf(T, bar({ flip: 4 }))).toBe("fourUnder");
    expect(rideTrickOf(T, bar({ spin: 6, grind: 1 })), "spin's Ultimate lands; it covers no ride").toBeNull();
    expect(rideTrickOf(T, bar({ grind: 4, hands: 4 })), "a tie has no lead").toBeNull();
    expect(rideTrickOf(T, bar({ grind: 3 }))).toBeNull();
  });

  it("fork god-tricks: `off` and `oneshot` give a ride none by lead", () => {
    expect(rideTrickOf({ ...T, godTricks: "off" }, bar({ grind: 4 }))).toBeNull();
    expect(rideTrickOf({ ...T, godTricks: "oneshot" }, bar({ grind: 4 }))).toBeNull();
  });
});

describe("what a play puts on the bar", () => {
  it("promise 9: each Hands symbol played gives 1 Grip, and decay takes Hands, never Grip", () => {
    const s = handed(FX.rail, ["hang_on", "tail_grab"]);
    playAll(fixture, s, ["hang_on", "tail_grab"]);
    const line = lineState(fixture, s);
    expect([line.bar.hands, line.grip]).toEqual([3, 3]);
    const d = decayOf(read(fixture, s), line);
    expect(d.takes.hands).toBe(1);
    applyDecay(line, d);
    expect([line.bar.hands, line.grip]).toEqual([2, 3]);
  });

  it("promise 29: a grind spot gives 3 Block for each grind symbol played", () => {
    const at = (key: string): number => {
      const s = handed(key, ["long_rail"]);
      playAll(fixture, s, ["long_rail"]);
      return read(fixture, s).enc.player.block;
    };
    expect(at(FX.rail), "Long Rail's 6 Block and 3 for each of its three grinds at a rail").toBe(6 + 9);
    expect(at(FX.ramp), "a ramp pays flips, not grinds").toBe(6);
  });

  it("promise 29: at a spot with the Ultimate bonus the second trick of a kind this turn puts one more symbol of it, once a turn", () => {
    const spins = (key: string): number => {
      const s = handed(key, ["frontside_180", "kick_turn", "carve"]);
      playAll(fixture, s, ["frontside_180", "kick_turn", "carve"]);
      return lineState(fixture, s).bar.spin;
    };
    expect(spins(FX.park), "the Last Park: the Kick Turn, the second spin trick, puts two").toBe(4);
    expect(spins(FX.boss), "a bowl without it").toBe(3);
  });

  it("a Wind Up gives the next spin trick this turn its spins, and waits past a trick of another kind", () => {
    const s = handed(FX.rail, ["wind_up", "kickflip", "three_sixty", "frontside_180"]);
    playAll(fixture, s, ["wind_up", "kickflip", "three_sixty", "frontside_180"]);
    const line = lineState(fixture, s);
    expect(line.bar).toEqual(bar({ spin: 1 + 3 + 1, flip: 1 }));
    expect(line.windUps).toBe(0);
  });

  it("Bell-Metal Bearings: the first spin trick each turn has one more spin; Organ Trucks and Brass Kicktail give Block for grinds and spins", () => {
    const s = handed(FX.ramp, ["three_sixty", "smith"], { parts: ["bell_metal_bearings", "organ_trucks", "brass_kicktail"] });
    playAll(fixture, s, ["three_sixty", "smith"]);
    const line = lineState(fixture, s);
    expect(line.bar, "the 360 puts three; Smith's spin is the turn's second spin trick").toEqual(bar({ spin: 4, grind: 1 }));
    expect(read(fixture, s).enc.player.block, "Smith's 3; Organ Trucks 2 a grind; Brass Kicktail 2 a spin").toBe(3 + 2 * 1 + 2 * 4);
  });

  it("Again, awake: the first trick each turn puts its symbols twice; asleep it does nothing", () => {
    const once = (awake: boolean): Bar => {
      const s = handed(FX.ramp, ["three_sixty", "kickflip"], { debt: holding(["again"], awake) });
      playAll(fixture, s, ["three_sixty", "kickflip"]);
      return lineState(fixture, s).bar;
    };
    expect(once(true)).toEqual(bar({ spin: 4, flip: 1 }));
    expect(once(false)).toEqual(bar({ spin: 2, flip: 1 }));
  });

  it("a plain card puts nothing on the bar and is no trick of the turn", () => {
    const s = handed(FX.rail, ["ollie", "kickflip"]);
    playAll(fixture, s, ["ollie", "kickflip"]);
    const line = lineState(fixture, s);
    expect([line.tricksThisTurn, line.printed]).toEqual([1, bar({ flip: 1 })]);
  });

  it("printOf reads and writes nothing; putOnBar counts the turn's tricks by kind", () => {
    const { es, s } = planted(FX.park, (x) => {
      x.printed = bar({ spin: 1 });
      x.windUps = 1;
    });
    const before = JSON.stringify(s);
    const d = cardLineOf(fixture, fixture.content.cards["three_sixty" as never]!)!;
    expect(printOf(es, s, d, 0), "two, a Wind Up's one, and the Ultimate bonus's one").toEqual(bar({ spin: 4 }));
    expect(JSON.stringify(s)).toBe(before);
    putOnBar(es, s, bar({ spin: 2, flip: 1 }));
    expect([s.printed, s.tricksThisTurn]).toEqual([bar({ spin: 2, flip: 1 }), 1]);
  });
});

describe("decay", () => {
  const decayed = (b: Partial<Bar>, key: string = FX.rail, opts: FightOpts = {}, game: Game = fixture, more: (s: LineState) => void = () => {}) => {
    const { es, s } = planted(key, (x) => {
      x.bar = bar(b);
      more(x);
    }, opts, game);
    return decayOf(es, s);
  };

  it("session: one spin, grind and Hands go after a ride; a flip is spent in place of the first, spin saved first, then grind, then Hands", () => {
    expect(decayed({ spin: 2, grind: 1, hands: 1 })).toEqual({ takes: bar({ spin: 1, grind: 1, hands: 1 }), flipsSpent: 0 });
    expect(decayed({ spin: 2, grind: 1, hands: 1, flip: 1 })).toEqual({ takes: bar({ grind: 1, hands: 1 }), flipsSpent: 1 });
    expect(decayed({ spin: 2, grind: 1, hands: 1, flip: 2 })).toEqual({ takes: bar({ hands: 1 }), flipsSpent: 2 });
    expect(decayed({ grind: 1, flip: 3 }), "flips go no other way").toEqual({ takes: emptyBar(), flipsSpent: 1 });
  });

  it("each flip saves one more at a flip spot, with Folded Deck and with Afterglow awake", () => {
    expect(decayed({ spin: 1, grind: 1, hands: 1, flip: 1 }, FX.ramp)).toEqual({ takes: bar({ hands: 1 }), flipsSpent: 1 });
    expect(decayed({ spin: 1, grind: 1, hands: 1, flip: 1 }, FX.ramp, { parts: ["folded_deck"] })).toEqual({ takes: emptyBar(), flipsSpent: 1 });
    expect(decayed({ spin: 1, grind: 1, hands: 1, flip: 1 }, FX.rail, { debt: holding(["afterglow"]) })).toEqual({ takes: bar({ hands: 1 }), flipsSpent: 1 });
  });

  it("the Kick's Bailiff's hit through: her flips save nothing and none is spent; Four Under: nothing comes off; Edge: spins never decay", () => {
    expect(decayed({ spin: 1, flip: 2 }, FX.rail, {}, fixture, (s) => void (s.noSaves = true))).toEqual({ takes: bar({ spin: 1 }), flipsSpent: 0 });
    expect(decayed({ spin: 1, flip: 4 }, FX.rail, {}, fixture, (s) => void (s.riding = "fourUnder"))).toEqual({ takes: emptyBar(), flipsSpent: 0 });
    expect(decayed({ spin: 3, grind: 1 }, FX.rail, { debt: holding(["edge"]) })).toEqual({ takes: bar({ grind: 1 }), flipsSpent: 0 });
  });

  it("codex: every kind decays, flips too; each flip held saves one kind and stays, two at a flip spot", () => {
    const codex = withTuning({ bargain: "codex" });
    expect(decayed({ spin: 2, grind: 1, hands: 1 }, FX.rail, {}, codex)).toEqual({ takes: bar({ spin: 1, grind: 1, hands: 1 }), flipsSpent: 0 });
    expect(decayed({ spin: 2, grind: 1, hands: 1, flip: 1 }, FX.rail, {}, codex)).toEqual({ takes: bar({ grind: 1, hands: 1, flip: 1 }), flipsSpent: 0 });
    expect(decayed({ spin: 2, grind: 1, hands: 1, flip: 1 }, FX.ramp, {}, codex)).toEqual({ takes: bar({ hands: 1, flip: 1 }), flipsSpent: 0 });
  });

  it("decayOf writes nothing, and applyDecay takes what it priced: symbols only, never a point", () => {
    const { es, s } = planted(FX.rail, (x) => {
      x.bar = bar({ spin: 2, grind: 1, flip: 1 });
      x.trickPoints = 20;
      x.plainPoints = 6;
    });
    const before = JSON.stringify(s);
    const d = decayOf(es, s);
    expect(JSON.stringify(s)).toBe(before);
    applyDecay(s, d);
    expect([s.bar, s.trickPoints, s.plainPoints]).toEqual([bar({ spin: 2 }), 20, 6]);
  });
});
