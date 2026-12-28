// The rule of the line as the owner gave it (docs/yard/BRIEF.md 5.53, 5.54, 5.59, 5.62), each part once and by hand. His figures
// stand in mechanics/line/tuning.ts beside their numbers. Played on two troopers whose place has no rule of its own, and for what a
// place gives in the three fights of Act 1 whose place gives that and nothing else.

import { expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { legalActions, observe } from "../../../packages/core/src/index.ts";
import { rand } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { CARD_KEYS, STARTER } from "../content/keys.ts";
import { landingOf } from "../mechanics/line/landing.ts";
import { counts } from "../mechanics/line/stale.ts";
import { lineTuning } from "../mechanics/line/tuning.ts";
import type { Bar, Kind } from "../mechanics/types.ts";
import { KINDS, LINE_EV, barOf } from "../mechanics/types.ts";
import type { FightOpts } from "./helpers/fight.ts";
import { act, edit, endTurn, inHand, lineIn, mechEvents, plantHand, play, read } from "./helpers/fight.ts";
import { lineFor, spotFight, standing, tricksFor, unhurt, viewOf } from "./helpers/spots.ts";

const PLAIN = "a1-new-boots", LEDGES = "a1-example", RAIL = "a1-walker", STAIRS = "a1-orders";
/** The fight past the turn its foes only come in on, with more health on both sides than a turn takes. */
const on = (key: string, opts: FightOpts = {}, deck: readonly string[] = STARTER): GameState =>
  edit(game, unhurt(spotFight(key, opts, deck)), (es) => es.enc.enemies.forEach((e) => void Object.assign(e, { justIn: false, hp: 5000, maxHp: 5000, block: 0 })));
/** The line of one trick that scores so much, over this bar, with so much Grip and Block. */
const riding = (s: GameState, bar: Partial<Bar>, { grip = 9, block = 0, points = 10 } = {}): GameState =>
  edit(game, tricksFor(s, [[points, "spin"]]), (es) => (Object.assign(lineIn(game, es.state), { bar: barOf(bar), grip }), void (es.enc.player.block = block)));
const ride = (s: GameState): GameState => endTurn(game, s).state;
const barOn = (s: GameState): Bar => ({ ...lineIn(game, s).bar });
/** What they close in with as she rides on. */
const closed = (s: GameState): number => mechEvents(endTurn(game, s).events).find((e) => e.ev === "rode")!.n;
const plays = (s: GameState, keys: readonly string[]): GameState => keys.reduce((x, k) => play(game, x, inHand(game, x, k)[0]!).state, plantHand(game, s, keys));
const after = (key: string, keys: readonly string[], opts: FightOpts = {}): GameState => plays(on(key, opts, [...keys, ...STARTER]), keys);
/** What the line's landing takes off the first of them. */
const deals = (s: GameState): number => { const { uid, hp } = standing(s)[0]!; return hp - standing(endTurn(game, s, `land:${uid}`).state).find((e) => e.uid === uid)!.hp; };
const { closing } = lineTuning(game);

it("a card deals nothing as it is played, and a landing deals the whole line: through Block, on to the right, and round from the left", () => {
  const up = after(PLAIN, ["kickflip", "ollie"]);
  expect(standing(up).map((e) => e.hp)).toEqual([5000, 5000]);
  const lands = (points: number, on1: 0 | 1): number[] => {
    const s = lineFor(edit(game, up, (es) => (void (es.enc.enemies[0]!.hp = 40), void Object.assign(es.enc.enemies[1]!, { hp: 30, block: 8 }))), points), uids = standing(s).map((e) => e.uid);
    const left = endTurn(game, s, `land:${uids[on1]!}`).state;
    return uids.map((uid) => standing(left).find((e) => e.uid === uid)?.hp ?? 0);
  };
  expect(lands(60, 0)).toEqual([0, 18]);
  expect(lands(50, 1)).toEqual([28, 0]);
});

// LN605: 1.25, 1.5, 1.75 for the spins, four of them a 720 at 4, and a half for each after. LN665, LN666: a quarter for each trick, and a half
// for two kinds in the line, 1 for three, 2 for all four. LN599: a plain card's points come after. LN618: at a spin spot a spin is a third.
it.each([
  [{ flip: 1 }, 1.25], [{ flip: 1, grind: 1 }, 2], [{ flip: 1, grind: 1, hands: 1 }, 2.75], [{ flip: 1, grind: 1, hands: 1, spin: 1 }, 4.25],
  [{ spin: 1 }, 1.5], [{ spin: 2 }, 2], [{ spin: 3 }, 2.5], [{ spin: 4 }, 5], [{ spin: 5 }, 5.75],
] as const)("%j multiplies the tricks by %d", (bar, times) => {
  const s = edit(game, riding(on(PLAIN), bar, { points: 100 }), (es) => void (lineIn(game, es.state).plainPoints = 6));
  expect(deals(s)).toBe(100 * times + 6);
});
it("a spin counts for more at a spin spot, and no trick on any bar makes a landing less", () => {
  expect(deals(riding(on(LEDGES), { spin: 4 }, { points: 300 }))).toBe(300 * (14 / 3 + 1));
  const s = riding(on(PLAIN), {}), es = read(game, s), line = lineIn(game, s), foe = standing(s)[0]!.uid;
  const worth = (bar: Bar): number => landingOf(es, { ...line, bar }, foe).deals;
  for (let n = 0; n < 256; n++) {
    const bar = barOf({ spin: n % 8, grind: (n >> 3) % 4, hands: (n >> 5) % 4, flip: (n >> 7) * 4 });
    for (const k of KINDS) expect(worth({ ...bar, [k]: bar[k] + 1 }), `${JSON.stringify(bar)} and a ${k}`).toBeGreaterThanOrEqual(worth(bar));
  }
});

it("a grind gives Block at a grind spot, a hand trick Grip, and with the Bearings the second of a kind in a turn a third (LN607, LN600, LN663)", () => {
  const block = (key: string): number => read(game, after(key, ["fifty_fifty"])).enc.player.block;
  expect(block(RAIL) - block(PLAIN)).toBe(3);
  expect(lineIn(game, after(PLAIN, ["tail_grab"])).grip - lineIn(game, on(PLAIN)).grip).toBe(1);
  const bearings = (keys: readonly string[]): number => barOn(after(PLAIN, keys, { parts: ["bell_metal_bearings"] })).grind;
  expect([bearings(["fifty_fifty"]), bearings(["fifty_fifty", "boardslide"]), bearings(["fifty_fifty", "boardslide", "smith"])]).toEqual([1, 3, 4]);
});

// LN500, LN501, LN598: a ride keeps every trick and its points, and one symbol of each kind goes; a flip goes in place of one.
it("a ride keeps the line and takes one symbol of each kind, and a flip goes in the place of one, at a flip spot of two", () => {
  const rode = ride(riding(on(PLAIN), { spin: 3, grind: 1, hands: 1 }));
  expect([lineIn(game, rode).cards.length, lineIn(game, rode).trickPoints, barOn(rode)]).toEqual([1, 10, barOf({ spin: 2 })]);
  expect(barOn(ride(riding(on(PLAIN), { spin: 2, grind: 1, flip: 1 })))).toEqual(barOf({ spin: 2 }));
  expect(barOn(ride(riding(on(STAIRS), { spin: 2, grind: 1, flip: 1 })))).toEqual(barOf({ spin: 2, grind: 1 }));
  expect(barOn(ride(riding(on(PLAIN), { flip: 3 })))).toEqual(barOf({ flip: 3 }));
});

it("they close in for 2, 4, 8, 16 from her last landing on, an empty line or a fall or not; at a hand spot each Grip takes one off (LN619, LN618)", () => {
  for (const [bar, grip, points] of [[{ spin: 1 }, 9, 10], [{ spin: 1 }, 0, 10], [{}, 0, 0]] as const) {
    let s = on(PLAIN);
    const hits = [1, 2, 3, 4].map(() => { const at = points === 0 ? s : riding(s, bar, { grip }), n = closed(at); s = ride(at); return n; });
    expect(hits).toEqual([2, 4, 8, 16]);
    const at = riding(s, bar);
    expect(closed(endTurn(game, at, `land:${standing(at)[0]!.uid}`).state)).toBe(2);
  }
  expect(closed(riding(on(STAIRS), { spin: 1 }, { grip: 1 }))).toBe(1);
});

it("a turn that takes her health takes one Grip, and with none she falls: more health, an energy next turn, and the line stays (LN600, LN601)", () => {
  const turn = (grip: number, block = 0, nth = 1) => {
    const s = edit(game, riding(on(PLAIN), { spin: 1 }, { grip, block }), (es) => void (es.enc.turn = nth)), r = endTurn(game, s);
    return { grip: lineIn(game, r.state).grip, fell: mechEvents(r.events).some((e) => e.ev === LINE_EV.wipedOut), lost: s.run.hp - r.state.run.hp, energy: read(game, r.state).enc.player.energy, line: lineIn(game, r.state).trickPoints };
  };
  const held = turn(2), fell = turn(0), { hp, energy } = lineTuning(game).wipeOut;
  expect(held).toMatchObject({ grip: 1, fell: false, line: 10 });
  expect(fell).toEqual({ grip: 0, fell: true, lost: held.lost + hp, energy: held.energy - energy, line: 10 });
  expect(turn(1, 500)).toMatchObject({ grip: 1, fell: false, lost: 0 });
  // Regression (2026-12-24): from the turn no Block stops it, what closes in took her health and nothing else, so a line rode on with no Grip.
  expect([turn(1, 500, closing.enough), turn(0, 500, closing.enough + 2)]).toMatchObject([{ grip: 0, fell: false }, { grip: 0, fell: true }]);
});

// 5.54: "every kind has its own": the kind that leads a riding line with four or more covers the ride in its own way, one kind at most.
it("four of the kind that leads cover the ride: grinds keep her Block, hand tricks hold off what closes in, flips keep the bar; two kinds alike cover nothing", () => {
  const rode = (bar: Partial<Bar>) => { const s = ride(riding(on(PLAIN), bar, { block: 100 })); return { block: read(game, s).enc.player.block > 0, held: lineIn(game, s).held, bar: barOn(s) }; };
  const four = (kind: Kind, other: Kind): Partial<Bar> => ({ [kind]: 5, [other]: 4 });
  expect(rode(four("grind", "hands"))).toMatchObject({ block: true, held: 0 });
  expect(rode(four("hands", "grind"))).toMatchObject({ block: false, held: closing.first });
  expect(rode(four("flip", "grind"))).toEqual({ block: false, held: 0, bar: barOf(four("flip", "grind")) });
  expect(rode({ grind: 4, hands: 4 })).toMatchObject({ block: false, held: 0 });
});
it("what the hand tricks hold off comes down as she rides without them or lands with anybody standing, and not with the landing that wins", () => {
  const s = ride(ride(riding(on(PLAIN), { hands: 7 }))), held = lineIn(game, s).held, foe = standing(s)[0]!.uid;
  expect(held).toBe(closing.first * (1 + closing.times));
  const down = (x: GameState, end: string): number => mechEvents(endTurn(game, x, end).events).find((e) => e.ev === LINE_EV.heldLanded)?.n ?? 0;
  expect([down(riding(s, { hands: 3 }), "ride"), down(riding(s, {}), `land:${foe}`), down(riding(s, {}, { points: 99999 }), `land:${foe}`)]).toEqual([held, held, 0]);
});

// Regressions: Brass Kicktail gave nothing for a spin that a card or a Style put on the bar; the fixed Back to Basics nothing for a plain card that
// Locals Only had made a trick.
it("what a part or a card gives for each of something, it gives wherever that comes from", () => {
  const block = (parts: readonly string[]): number => read(game, ride(after(PLAIN, ["ollie", "vertigo"], { parts }))).enc.player.block, each = lineTuning(game).parts.brassKicktail;
  expect(block(["brass_kicktail"]) - block([])).toBe(each * barOn(ride(after(PLAIN, ["ollie", "vertigo"]))).spin);
  const keys = ["ollie", "ollie_180", "back_to_basics"], times = (fixed: readonly number[], parts: readonly string[]): number => viewOf(after(PLAIN, keys, { fixed, parts })).times.n;
  expect(times([2], ["locals_only"]) - times([], ["locals_only"])).toBe(times([2], []) - times([], []));
  expect(times([2], [])).toBeGreaterThan(times([], []));
});

// Regression (2026-12-24, somebody's whole evening): she took the card for the circle that its words and Organ Trucks' promise, and nothing told
// her why it ended.
it("It's All a Ledge says where its circle ends, in its words and as it stops", () => {
  const s = plays(on(PLAIN, { parts: ["organ_trucks"] }, ["everything_is_a_ledge", "brace", ...STARTER]), ["everything_is_a_ledge", "brace"]), page = observe(game, s).screen;
  expect([lineIn(game, s).bar.grind, page.view === "encounter" && page.habits[0]!.text]).toEqual([1, expect.stringContaining("puts up no other")]);
});

// Regression (2026-12-25): it lay in the line for as long as she rode, so beside Slow Grind and Let It Ride riding on was all there was to do.
it("Crumple Zone keeps the hits of one ride off her, and none of the next", () => {
  const once = ride(after(PLAIN, ["kickflip", "crumple_zone"])), twice = ride(edit(game, once, (es) => void (es.enc.player.block = 0)));
  expect([once.run.hp, twice.run.hp < once.run.hp]).toEqual([999, true]);
});

// Cards join, grow, crumple and leave in many files, and what the hand says a play is worth is worked out in another.
it("under a Jammed Scoreboard no card that counts ever has fewer points than the first, whatever she plays and however she rides", () => {
  const r = rand(20261228);
  let raised = 0;
  for (let fight = 0; fight < 60; fight++) {
    const hand = Array.from({ length: 9 }, () => CARD_KEYS[r.below(CARD_KEYS.length)]!);
    let s = plantHand(game, on(r.below(2) === 0 ? PLAIN : LEDGES, { parts: ["jammed_scoreboard"], gold: 200 }, [...hand, ...STARTER]), hand);
    for (let i = 0; i < 40 && s.screen.screen === "encounter"; i++) {
      const legal = legalActions(game, s).filter((l) => !(l.key as string).startsWith("endTurn:land") || r.below(4) === 0);
      if (legal.length === 0) break;
      s = act(game, s, legal[r.below(legal.length)]!.key as string).state;
      if (s.screen.screen !== "encounter") break;
      const [first, ...rest] = lineIn(game, s).cards.filter((c) => c.stale !== true && counts(c)), least = first?.points ?? 0;
      expect(rest.filter((c) => c.points < least).map((c) => [c.key, c.points, least]), `fight ${fight}, step ${i}`).toEqual([]);
      raised += rest.length;
    }
  }
  expect(raised).toBeGreaterThan(200);
});

it("with Hand-Me-Downs a landing counts what is in her hand, and says so before; nothing of it lies on the bar", () => {
  const s = plantHand(game, riding(on(PLAIN, { parts: ["hand_me_downs"] }, ["nine_hundred", ...STARTER]), { flip: 1 }, { points: 100 }), ["nine_hundred", "brace"]), bare = plantHand(game, riding(on(PLAIN), { flip: 1, spin: 4 }, { points: 100 }), []);
  expect([deals(s), viewOf(s).lands[0]!.landing.deals]).toEqual([deals(bare), deals(bare)]);
  expect([barOn(s), barOn(ride(s)).spin]).toEqual([barOf({ flip: 1 }), 0]);
});

// Regression (played by hand, 2026-12-28): Long Game had shuffled the discard while Blur stood in the line, and the 720 it was landed with left it in the draw pile.
it("a card that is back in hand after its landing is back from whichever pile it lies in by then", () => {
  const played = ((s) => play(game, s, inHand(game, s, "blur")[0]!).state)(plantHand(game, on(PLAIN, {}, ["blur", ...STARTER]), ["blur"]));
  const s = edit(game, played, (es) => {
    lineIn(game, es.state).bar.spin = 8;
    for (const e of es.enc.enemies) Object.assign(e, { hp: 9000, maxHp: 9000 });
  });
  const after = (["discard", "under", "over"] as const).map((lies) => {
    const at = edit(game, s, ({ enc: { piles } }) => {
      if (lies === "under") piles.unseen.push(...piles.discard.splice(0));
      if (lies === "over") piles.unseen.unshift(...piles.discard.splice(0));
    });
    return inHand(game, endTurn(game, at, `land:${read(game, at).enc.enemies[0]!.uid}`).state, "blur").length;
  });
  expect(after).toEqual([1, 1, 1]);
});
