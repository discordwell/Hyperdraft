// What a card reward offers: a card in the colours she has taken likelier, one of three in Act 1 a card a build starts with,
// and once she owns three cards of one build, another of it on every other page. All through core's own roll.

import { describe, expect, it } from "vitest";
import type { CaseTier, Game, RunState } from "../../../packages/core/src/index.ts";
import { createCard, newRun, rngKeys, rollCardOffer, seed } from "../../../packages/core/src/index.ts";
import { DECK_CARDS, game } from "../content/index.ts";
import { idOf } from "../mechanics/fall/data.ts";
import { buildsHeld, cardWeight } from "../mechanics/fall/lean.ts";
import type { Build } from "../mechanics/types.ts";
import { fallTuning } from "../mechanics/fall/tuning.ts";
import { id } from "./helpers/run.ts";

const PAGES = 1500;
const byId = new Map(Object.entries(DECK_CARDS).map(([k, c]) => [idOf(k), { key: k, ...c }]));
const card = (at: string) => byId.get(at)!;

/** A run in this act that owns these cards beside the ones it started with. */
function owning(act: 1 | 2 | 3, keys: readonly string[] = [], g: Game = game): RunState {
  const { run } = newRun(g, { seed: seed(1), difficulty: "regular" });
  run.act = act;
  for (const k of keys) createCard(run, id(k), 0, "run", "test" as never);
  return run;
}

/** Page after page of a run as it stands, each rolled on a key of its own. */
const pages = (run: RunState, tier: CaseTier = "normal"): string[][] =>
  Array.from({ length: PAGES }, (_, n) => rollCardOffer(game, { ...run, seed: seed(n + 1) }, rngKeys.offer(`page-${n}` as never), tier).map((o) => o.card as string));
const share = <T>(all: readonly T[], is: (t: T) => boolean): number => all.filter(is).length / all.length;
const has = (build: Build) => (page: readonly string[]) => page.some((c) => card(c).data.builds.includes(build));

describe("a page of three cards", () => {
  it("holds three different cards, never one she starts with or a plain source", () => {
    for (const page of pages(owning(1)).slice(0, 300)) {
      expect(new Set(page).size).toBe(3);
      for (const c of page) expect(card(c).rarity).not.toBe("starter");
    }
  });

  it("in Act 1 always has one that starts a build, at any of the three places, after a plain fight and a hard one", () => {
    for (const tier of ["normal", "elite"] as const) {
      const all = pages(owning(1), tier);
      expect(all.filter((p) => !p.some((c) => card(c).data.starts === true))).toEqual([]);
      for (const place of [0, 1, 2]) expect(share(all, (p) => card(p[place]!).data.starts === true)).toBeGreaterThan(1 / 3);
    }
    expect(share(pages(owning(2)), (p) => !p.some((c) => card(c).data.starts === true))).toBeGreaterThan(0.05);
  });

  it("after a hard fight holds no common", () => {
    for (const page of pages(owning(2), "elite")) for (const c of page) expect(card(c).rarity).not.toBe("common");
  });
});

describe("once she owns three cards of one build", () => {
  const BUILDS = ["shoal", "gulp", "vent", "rise", "bones", "sting", "ink"] as const;
  const started = BUILDS.filter((b) => Object.values(DECK_CARDS).some((c) => c.data.starts === true && c.data.builds[0] === b));
  // The rarest build of the pool, where a page that keeps a place for it shows most.
  const count = (b: Build) => Object.values(DECK_CARDS).filter((c) => c.rarity !== "starter" && c.data.builds.includes(b)).length;
  const build = started.filter((b) => count(b) >= 4).sort((a, b) => count(a) - count(b))[0]!;
  const keys = Object.keys(DECK_CARDS).filter((k) => DECK_CARDS[k]!.rarity !== "starter" && DECK_CARDS[k]!.data.builds.includes(build));
  // Three that share no other build often enough to count for it too.
  const three = keys.flatMap((a, i) => keys.slice(i + 1).flatMap((b, j) => keys.slice(i + j + 2).map((c) => [a, b, c]))).find((k) => buildsHeld(game, owning(2, k)).length === 1)!;

  it("a page in two holds another of it that would not have", () => {
    const two = share(pages(owning(2, three.slice(0, 2))), has(build));
    const owned = share(pages(owning(2, three)), has(build));
    // Half of the pages without one now have one; the pages of a run that owns two of them are near those of one that owns three.
    expect(Math.abs(owned - (two + (1 - two) / 2))).toBeLessThan(0.06);
  });

  it("no place is kept for a build that nothing in the game starts, whatever cards name it", () => {
    for (const b of BUILDS.filter((x) => !started.includes(x))) {
      const all = Object.keys(DECK_CARDS).filter((k) => DECK_CARDS[k]!.rarity !== "starter" && DECK_CARDS[k]!.data.builds.includes(b));
      expect(buildsHeld(game, owning(2, all)).map((h) => h.build)).not.toContain(b);
    }
  });

  it("the cards she started with count for no build", () => {
    expect(buildsHeld(game, owning(1))).toEqual([]);
  });
});

describe("how likely a card is", () => {
  const weights = (run: RunState, is: (colours: readonly string[]) => boolean) =>
    new Set(Object.entries(DECK_CARDS).filter(([, c]) => c.rarity !== "starter" && is(c.data.colours)).map(([k]) => cardWeight(game, run, id(k))));

  it("is three to two to one for the colours of the cards she has taken: all of them, some or none asked, none of them", () => {
    const run = owning(2, ["giant_tube_worm"]);
    expect(weights(run, (c) => c.join() === "heat")).toEqual(new Set([3]));
    expect(weights(run, (c) => c.length === 0 || (c.length > 1 && c.includes("heat")))).toEqual(new Set([2]));
    expect(weights(run, (c) => c.length > 0 && !c.includes("heat"))).toEqual(new Set([1]));
  });

  // The players' forced runs of 2026-12-22: Vent met its cards on 47 of 100 pages of Act 1 and Bones on 67, for the sources
  // she starts with are Glow and Drift and a card of Heat alone weighed a third.
  it("is the same for every colour before she has taken one, whatever sources she started with", () => {
    for (const colour of ["glow", "drift", "heat"]) expect(weights(owning(1), (c) => c.join() === colour)).toEqual(new Set([3]));
    expect(weights(owning(1, ["source-glow"]), (c) => c.join() === "heat")).toEqual(new Set([3]));
  });

  it("is six times as much for Bristlemouth once she owns one", () => {
    const more = fallTuning(game).offers.bristlemouth;
    expect(cardWeight(game, owning(2, ["bristlemouth"]), id("bristlemouth"))).toBe(more * cardWeight(game, owning(2), id("bristlemouth")));
    const seen = (run: RunState) => share(pages(run), (p) => p.includes("bristlemouth"));
    expect(seen(owning(2, ["bristlemouth"]))).toBeGreaterThan(3 * seen(owning(2)));
  });
});
