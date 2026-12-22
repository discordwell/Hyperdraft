// What each card of the fall grows with (T4 unit fall-words; synthesis 14.6): the fall's `scales`, read against the
// card's own words by the plan's `scalesSaid` (the gate's `mechanic.scales-said`). The cards are the fixture's, every
// named card through `cardDefOf` (test/helpers/fixture.ts), until the pack lands. Each break runs the same example on a
// planted copy and is shown caught.

import { describe, expect, it } from "vitest";
import type { CardDef, Game } from "../../../packages/core/src/index.ts";
import type { Ctx, Verdict } from "../../../harness/checks/types.ts";
import saidCheck from "../../../harness/checks/mechanic/scales-said.check.ts";
import scalesCheck from "../../../harness/checks/mechanic/scales.check.ts";
import { plan } from "../bible/plan.ts";
import { NAMED_CARDS } from "../content/cards.ts";
import { cardDefOf, idOf } from "../mechanics/fall/data.ts";
import { fall } from "../mechanics/fall/index.ts";
import { fallScales } from "../mechanics/fall/scales.ts";
import { fallTuning } from "../mechanics/fall/tuning.ts";
import type { FallTuning, PelagicTuning, ScaleCount } from "../mechanics/types.ts";
import { FALL, SCALE_COUNTS } from "../mechanics/types.ts";
import { failsItsCheck, game, withFallModule } from "./helpers/fixture.ts";

const YARD = new URL("../../..", import.meta.url).pathname;
const stamp = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "", contentHash: "", commit: "", load: 0 };
const ctx: Ctx = { gameId: "pelagic", plan, root: YARD, stamp, workers: 1, plant: null };

/** `g` under one of the fall's fork arms (a value by path, 14.3). */
const tuned = (g: Game, arm: Partial<FallTuning>): Game => {
  const tuning = g.content.tuning as PelagicTuning;
  return { ...g, content: { ...g.content, tuning: { ...tuning, mech: { ...tuning.mech, [FALL]: { ...fallTuning(g), ...arm } } } as PelagicTuning } };
};

const def = (key: string): CardDef => cardDefOf(key, NAMED_CARDS[key]!);

const { fall: theFall, food, putDown, gulpBites, shoalStriking, shoal, inks } = SCALE_COUNTS;

/**
 * What each card of the slice grows with, read off 8.1, 11.4 and 11.6 (either tier): every other card's numbers are fixed.
 * A Vent N takes up to N food from the fall, so every card that vents states food.
 */
const GROWS: Readonly<Record<string, readonly ScaleCount[]>> = {
  "curl-up": [food],
  grenadier: [food],
  "vent-shrimp": [food],
  jet: [food],
  "hairy-crab": [food],
  "tripod-fish": [food],
  "basket-star": [food],
  "squat-lobster": [food],
  eelpout: [food],
  "vent-octopus": [food],
  "boil-up": [food],
  "hot-seep": [food],
  "sea-cucumber": [food],
  "brittle-star": [food],
  settle: [food],
  gobble: [food],
  spout: [food],
  "pelican-eel": [food, gulpBites],
  "glass-shrimp": [food, shoalStriking],
  pyrosome: [food, shoalStriking],
  "hot-light": [food, shoal],
  "what-falls": [theFall],
  "hot-plume": [theFall],
  "vent-keeper": [putDown],
  "black-water": [inks],
  "out-of-the-cloud": [inks],
  "long-jet": [inks],
  lanternfish: [shoalStriking],
  hatchetfish: [shoalStriking],
  "firefly-squid": [shoalStriking],
  "lantern-shark": [shoalStriking],
  "slime-eel": [food, shoalStriking],
  krill: [shoalStriking],
  barreleye: [shoalStriking],
};

/** The gate's verdict holds: every statement agrees with its card's words, and it read the fall's cards. */
function statesWhatItSays(v: Verdict): void {
  expect(v.faults ?? []).toEqual([]);
  expect(v.state).toBe("pass");
  expect(v.examined).toBeGreaterThan(0);
}

describe("the fall's statement (14.6)", () => {
  it("each named card states what its data reads, in SCALE_COUNTS' order, and a fixed card states nothing", () => {
    for (const key of Object.keys(NAMED_CARDS)) expect([key, fallScales(game, def(key))]).toEqual([key, GROWS[key] ?? []]);
    expect(fall.scales).toBe(fallScales);
  });

  it("a card with no fall data states nothing", () => {
    const junk = Object.values(game.content.cards).find((c) => c.type === "junk")!;
    expect(fallScales(game, junk)).toEqual([]);
  });

  it("mechanic.scales-said and mechanic.scales pass on every card of the fixture", async () => {
    statesWhatItSays(await saidCheck.run(game, ctx));
    const said = await scalesCheck.run(game, ctx);
    expect(said.faults ?? []).toEqual([]);
    expect(said.state).toBe("pass");
  });

  it("each arm of F5 and F10 still states what the Eel and the practised faces say", async () => {
    for (const arm of [{ eel: "doubled" }, { eel: "grows" }, { practice: "numbers" }] as const) statesWhatItSays(await saidCheck.run(tuned(game, arm), ctx));
    expect(fallScales(tuned(game, { eel: "grows" }), def("pelican-eel"))).toEqual([food, putDown]);
    expect(fallScales(tuned(game, { eel: "doubled" }), def("pelican-eel"))).toEqual([food]);
  });

  it("break: a reader's statement dropped, caught by mechanic.scales-said", async () => {
    const black = idOf("black-water");
    const planted = withFallModule(game, { scales: (g, card) => (card.id === black ? [] : fallScales(g, card)) });
    const v = await saidCheck.run(planted, ctx);
    failsItsCheck(() => statesWhatItSays(v));
    expect((v.faults ?? []).map((f) => [f.code, f.path])).toEqual([["mechanic.scales-missed", `cards.${black}`]]);
  });

  it("break: a count stated that the card's words never say, caught by mechanic.scales-said", async () => {
    // Nip's numbers are fixed at both tiers, so the planted fall is the only count it states.
    const nip = idOf("nip");
    const planted = withFallModule(game, { scales: (g, card) => (card.id === nip ? [theFall] : fallScales(g, card)) });
    const v = await saidCheck.run(planted, ctx);
    failsItsCheck(() => statesWhatItSays(v));
    expect((v.faults ?? []).map((f) => [f.code, f.path])).toEqual([["mechanic.scales-stray", `cards.${nip}`]]);
  });
});
