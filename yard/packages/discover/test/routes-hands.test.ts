// The routes measure's filler, read hand by hand (HP-A; the second game's T3 r4 referee, finding 1: its starter's scaler
// read "arranged" at the tool's seed and "self-starting" at 4 of 12 seeds, because the pool's common cards feed its
// count and the measure read one draw of four hands). On a lab whose fights are a model, so twenty seeds cost nothing
// and every reading is known: a scaler that grows by itself, one whose count most of the pool's commons feed (it starts
// on about a third of hands, and its hands pooled read under the line), and one that needs two named partners. The tool
// gives each the same verdict at every seed of twenty; one draw of four hands, read as before, does not.

import { describe, expect, it } from "vitest";
import type { Game } from "@yard/core";
import { contentHash } from "@yard/core";
import type { ArmOptions, Build, FightOut, Gauntlet, RoutesMeasured, Scaler } from "../src/index.ts";
import { Lab, ROUTE_SHAPE, curveOf, judge, measureScalers, readingOf, windowMean } from "../src/index.ts";
import { TARGETS } from "../../../harness/targets.ts";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";

const LINE = TARGETS["routes.line"].value;
const SHARE = TARGETS["bold.spike-proved"].value;
const FEED = ["c1", "c2", "c3", "c4", "c5"];
const PLAIN = ["d1", "d2", "d3", "d4", "d5"];
const PARTNERS = ["p1", "p2"];
const POOL = [...FEED, ...PLAIN, ...PARTNERS, "self", "fed", "needs"];
const STARTER: Build = { deck: [..."sssss".split("").map((_, i) => [`strike${i}`, false] as const), ..."ggggg".split("").map((_, i) => [`guard${i}`, false] as const)], relics: [] };

/** A small hash of a string, for each fight's own noise. */
function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0) / 4294967296;
}

/**
 * A lab of model fights: the starter deals 10 a turn; `self` adds 4 a turn more each turn; `fed` adds 3.5 more each turn
 * with two or more of the commons that feed it in the deck, and 0.5 otherwise; `needs` adds 5 more each turn with both
 * its partners, 1.1 with one and 0.3 with neither. Each fight's damage moves by up to a tenth, by the deck and the fight. A scaler held at
 * nothing (a mask) adds nothing.
 */
class ModelLab extends Lab {
  constructor(gauntlet: Gauntlet) {
    super(undefined as never, { module: "model", export: "model" }, gauntlet, { bot: { bot: "t2" }, rules: [] });
  }
  override outs(build: Build, o: ArmOptions = {}): Promise<FightOut[]> {
    const g = o.gauntlet ?? this.gauntlet;
    const cards = build.deck.map(([c]) => c);
    const held = new Set((o.masks ?? []).map((m) => m.card));
    const has = (c: string) => cards.includes(c) && !held.has(c);
    const fed = cards.filter((c) => FEED.includes(c)).length >= 2;
    const partners = PARTNERS.filter((p) => cards.includes(p)).length;
    const key = [...cards].sort().join(",");
    const outs: FightOut[] = [];
    for (let f = 0; f < g.fights.length * g.shuffles; f++) {
      const noise = 0.9 + 0.2 * hash(`${key}#${g.seedBase}#${f}`);
      const dealt = Array.from({ length: 9 }, (_, i) => {
        const t = i + 1;
        return noise * (10 + (has("self") ? 4 * t : 0) + (has("fed") ? (fed ? 3.5 : 0.5) * t : 0) + (has("needs") ? (partners === 2 ? 5 : partners === 1 ? 1.1 : 0.3) * t : 0));
      });
      outs.push({ won: false, stopped: true, hpLeft: 50, hpLost: 0, turns: 9, uses: {}, dealt });
    }
    return Promise.resolve(outs);
  }
}

const fights = (n: number, seedBase: number): Gauntlet => ({ fights: Array.from({ length: 6 }, (_, i) => ({ case: `f${i}`, difficulty: "hard" as const, hp: 500 })), shuffles: n, seedBase, death: 0 });
const scaler = (id: string): Scaler => ({ id, kind: "card", reads: [`a count of ${id}`], adds: [], by: "module", how: "a model" });
const census = { scalers: ["self", "fed", "needs"].map(scaler), unread: [] };
const game = scaffold as unknown as Game;

async function measure(seed: number): Promise<RoutesMeasured> {
  const stressed = new ModelLab(fights(8, 6_100_000 + 1000 * seed));
  const m = await measureScalers({
    game, gameId: "model", contentHash: contentHash(game.content), difficulty: "hard", stressed, plain: stressed, quick: fights(2, 6_300_000 + 1000 * seed),
    starter: STARTER, tier: false, census, pool: POOL, candidates: () => [...FEED, ...PLAIN, ...PARTNERS], shape: ROUTE_SHAPE, line: LINE, startsShare: SHARE, seed, log: () => {}, drawGrows: false,
  });
  return { tool: "discover:routes", game: "model", line: LINE, contentHash: "", difficulty: "hard", shape: ROUTE_SHAPE, pilot: "t2", fights: [], census, starter: [], base: m.base, reads: m.reads, runs: null };
}

describe("filler read hand by hand", () => {
  // Bug 2026-12-10: what starts by itself (BRIEF 5.24) was told from what a deck arranges by the seed, at 4 of 12.
  it("gives each scaler the same verdict at twenty seeds: self-starting, started by the pool's own cards, arranged", async () => {
    const seen = new Map<string, Set<string>>();
    for (let seed = 1; seed <= 20; seed++) {
      const m = await measure(seed);
      const j = judge(m, LINE, 1, SHARE);
      for (const v of j.scalers) seen.set(v.id, (seen.get(v.id) ?? new Set()).add(v.verdict));
      const fed = j.scalers.find((v) => v.id === "fed")!;
      // About a third of hands hold two of the five commons that feed it, shown over the share line at every seed; its
      // hands pooled read near the line (under it at most seeds), which alone turned the old reading.
      expect(fed.hands.lo, `seed ${seed}`).toBeGreaterThanOrEqual(SHARE);
      expect(fed.growth.alone, `seed ${seed}`).toBeLessThan(LINE);
      expect(j.scalers.find((v) => v.id === "needs")!.partners).toEqual(expect.arrayContaining(PARTNERS));
    }
    expect(Object.fromEntries([...seen].map(([k, v]) => [k, [...v]]))).toEqual({ self: ["self-starting"], fed: ["pool-fed"], needs: ["arranged"] });
  });

  it("as one draw of four hands pooled, read as before, the scaler the pool feeds turns on the seed", async () => {
    const verdicts = new Set<string>();
    for (let seed = 1; seed <= 20; seed++) {
      const m = await measure(seed);
      const fed = m.reads.find((r) => r.scaler.id === "fed")!;
      const stressed = new ModelLab(fights(8, 6_100_000 + 1000 * seed));
      // The old reading: the first four hands, each on the full fights, pooled.
      const outs = (await Promise.all(fed.filler.draws.slice(0, 4).map((d) => stressed.outs({ ...STARTER, deck: [...STARTER.deck, ["fed", false], ...d.map((c) => [c, false] as const)] })))).flat();
      const base = windowMean(curveOf(await stressed.outs(STARTER)), ROUTE_SHAPE.early);
      verdicts.add(readingOf([], outs, base, ROUTE_SHAPE).growth >= LINE ? "self-starting" : "arranged");
    }
    expect([...verdicts].sort()).toEqual(["arranged", "self-starting"]);
  });
});
