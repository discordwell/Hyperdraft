// The routes measure read on model labs whose every reading is known (harness unit HR-A; harness-HP-check.md, "Still not
// held for a new game"; the third game's ask T3-routes-size):
//
// - The share of hands moved with the seed more than its interval said (63% and 24% of one scaler's hands at two seeds):
//   every hand was read on the same quick fights, so their luck was one draw, which the interval does not count. Each
//   hand is read on fights of its own now, and the share sits inside its interval at every seed.
// - The partner search padded a route with a partner that adds nothing at about half of seeds: the best of several
//   noisy gains, picked and judged on the same fights. A partner is taken only once its gain holds on fights it was not
//   picked on.
// - A game whose hand grows with its deck (the third game draws half its deck) read every deck larger than the base as
//   growth: a plain deck of seventeen read about 1.8 with no route in it. Where the draw grows with the deck, each
//   deck's growth is read against a base of its own size.
// - A game whose creatures stay on the board (ask T3-routes-board-growth: one cannot strike the turn it joins, one card is
//   drawn a turn) read its starter at about 5.5 against its own early turns: the board filling up cleared the line, so
//   any card did. Such a game states `measures.baseWindow: "late"`, and its base is read over the late window too.

import { describe, expect, it } from "vitest";
import type { Game } from "@yard/core";
import { contentHash } from "@yard/core";
import type { ArmOptions, Build, FightOut, Gauntlet, RoutesMeasured, Scaler } from "../src/index.ts";
import { Lab, ROUTE_SHAPE, drawGrowsWithDeck, handShare, judge, measureScalers } from "../src/index.ts";
import { TARGETS } from "../../../harness/targets.ts";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";

const SHARE = TARGETS["bold.spike-proved"].value;
const STARTER: Build = { deck: Array.from({ length: 10 }, (_, i) => [`plain${i % 2}`, false] as const), relics: [] };

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0) / 4294967296;
}

/** A model lab: each fight's damage on turn t is `perTurn(cards, gauntlet, t)`, moved by up to a twentieth by the fight. */
class ModelLab extends Lab {
  readonly perTurn: (cards: readonly string[], g: Gauntlet, t: number) => number;
  constructor(gauntlet: Gauntlet, perTurn: (cards: readonly string[], g: Gauntlet, t: number) => number) {
    super(undefined as never, { module: "model", export: "model" }, gauntlet, { bot: { bot: "t2" }, rules: [] });
    this.perTurn = perTurn;
  }
  override outs(build: Build, o: ArmOptions = {}): Promise<FightOut[]> {
    const g = o.gauntlet ?? this.gauntlet;
    const cards = build.deck.map(([c]) => c);
    const key = [...cards].sort().join(",");
    return Promise.resolve(
      Array.from({ length: g.fights.length * g.shuffles }, (_, f) => {
        const noise = 0.975 + 0.05 * hash(`${key}#${g.seedBase}#${f}`);
        return { won: false, stopped: true as const, hpLeft: 50, hpLost: 0, turns: 9, uses: {}, dealt: Array.from({ length: 9 }, (_, i) => noise * this.perTurn(cards, g, i + 1)) };
      }),
    );
  }
}

const fights = (n: number, seedBase: number): Gauntlet => ({ fights: Array.from({ length: 6 }, (_, i) => ({ case: `f${i}`, difficulty: "hard" as const, hp: 500 })), shuffles: n, seedBase, death: 0 });
const scaler = (id: string): Scaler => ({ id, kind: "card", reads: [`a count of ${id}`], adds: [], by: "module", how: "a model" });
const game = scaffold as unknown as Game;

async function measure(seed: number, ids: readonly string[], pool: readonly string[], perTurn: ModelLab["perTurn"], o: { readonly line?: number; readonly drawGrows?: boolean; readonly baseWindow?: "late" } = {}): Promise<RoutesMeasured> {
  const stressed = new ModelLab(fights(8, 6_100_000 + 1000 * seed), perTurn);
  const census = { scalers: ids.map(scaler), unread: [] };
  const line = o.line ?? TARGETS["routes.line"].value;
  const m = await measureScalers({
    game, gameId: "model", contentHash: contentHash(game.content), difficulty: "hard", stressed, plain: stressed, quick: fights(2, 6_300_000 + 1000 * seed),
    starter: STARTER, tier: false, census, pool, candidates: () => pool.filter((c) => !ids.includes(c)), shape: ROUTE_SHAPE, line, startsShare: SHARE, seed, log: () => {}, drawGrows: o.drawGrows ?? false,
    ...(o.baseWindow === undefined ? {} : { baseWindow: o.baseWindow }),
  });
  return { tool: "discover:routes", game: "model", line, contentHash: "", difficulty: "hard", shape: ROUTE_SHAPE, pilot: "t2", fights: [], census, starter: [], base: m.base, reads: m.reads, runs: null };
}

describe("the share of hands, read on each hand's own fights", () => {
  // `near` grows to just over the line on fights where luck is with it and just under where it is not: which, the
  // fights decide, never the hand. Its share of hands is a half, whatever the seed.
  const FEED = ["f1", "f2", "f3", "f4", "f5", "f6"];
  /** Luck by the fights alone: a well-mixed bit of their seed. */
  const lucky = (g: Gauntlet) => {
    let z = (g.seedBase * 0x9e3779b1) >>> 0;
    z = Math.imul(z ^ (z >>> 16), 0x85ebca6b) >>> 0;
    z = Math.imul(z ^ (z >>> 13), 0xc2b2ae35) >>> 0;
    return ((z ^ (z >>> 16)) >>> 0) % 2 === 0 ? 0.3 : -0.3;
  };
  const near = (cards: readonly string[], g: Gauntlet, t: number) => 10 + (cards.includes("near") ? (cards.some((c) => FEED.includes(c)) ? 1.875 + lucky(g) : 0.3) * t : 0);

  // Bug 2026-12-10: the share of hands moved with the seed more than its interval said (63% and 24%).
  it("holds the share inside its interval at every seed", async () => {
    for (let seed = 1; seed <= 6; seed++) {
      const m = await measure(seed, ["near"], ["near", ...FEED], near, { line: 2.5 });
      const h = handShare(m.reads[0]!.filler.hands, 2.5);
      expect(h.lo, `seed ${seed}: ${h.started} of ${h.read}`).toBeLessThanOrEqual(0.5);
      expect(h.hi, `seed ${seed}: ${h.started} of ${h.read}`).toBeGreaterThanOrEqual(0.5);
    }
  });
});

describe("partners, taken only on a gain that holds on fights they were not picked on", () => {
  // `needs` grows with `p1` and nothing else; `z` seems to feed it on the measure's own fights and does nothing on others.
  const POOL = ["needs", "p1", "z", "d1", "d2", "d3"];
  const looks = (g: Gauntlet, seed: number) => g.seedBase === 6_100_000 + 1000 * seed || g.seedBase === 6_300_000 + 1000 * seed;
  const model = (seed: number) => (cards: readonly string[], g: Gauntlet, t: number) =>
    10 + (cards.includes("needs") ? ((cards.includes("p1") ? 2 : 0.2) + (cards.includes("z") && looks(g, seed) ? 0.6 : 0)) * t : 0);

  // Bug 2026-12-10: a partner that adds nothing was named.
  it("names p1 alone", async () => {
    for (const seed of [1, 2, 3]) {
      const m = await measure(seed, ["needs"], POOL, model(seed));
      expect(m.reads[0]!.partners.cards, `seed ${seed}`).toEqual(["p1"]);
    }
  });
});

// Ask T4-routes-copies (the second game): a scaler that counts copies of a kind the player builds (Drive Home the Cairns
// standing) was read with one copy at most, since each partner was taken once.
describe("a partner taken again, when its next copy's gain holds", () => {
  const POOL = ["stack", "k", "d1", "d2"];
  const copies = (cards: readonly string[], c: string) => cards.filter((x) => x === c).length;
  const model = (cards: readonly string[], _g: Gauntlet, t: number) => 10 + (cards.includes("stack") ? 0.2 + 0.9 * copies(cards, "k") * t / 3 : 0);

  // Bug 2026-12-11: a card that counts copies of another was read with one copy at most.
  it("names three copies of the kind the scaler counts", async () => {
    for (const seed of [1, 2]) {
      const m = await measure(seed, ["stack"], POOL, model);
      expect(m.reads[0]!.partners.cards, `seed ${seed}`).toEqual(["k", "k", "k"]);
    }
  });
});

describe("a game whose hand grows with its deck", () => {
  // Every card deals 1 a turn and none grows: a deck's damage is its size, and nothing in it is a route.
  const bySize = (cards: readonly string[]) => cards.length;
  const POOL = ["s", "c1", "c2", "c3", "c4"];

  // Bug 2026-12-10: a bigger deck read as growth where the hand grows with the deck.
  it("reads each deck against a base of its own size: a plain card added is no growth", async () => {
    const m = await measure(1, ["s"], POOL, bySize, { line: 1.25, drawGrows: true });
    const r = m.reads[0]!;
    expect(r.alone.growth).toBeCloseTo(1, 1);
    expect(r.filler.with.growth).toBeCloseTo(1, 1);
    expect(judge(m, 1.25, 1, SHARE).scalers[0]!.verdict).toBe("dead");
  });

  it("reads a game whose hand does not grow with its deck against the starter's base, as before", async () => {
    const m = await measure(1, ["s"], POOL, bySize, { line: 1.25, drawGrows: false });
    expect(m.reads[0]!.filler.with.growth).toBeGreaterThan(1.25);
  });

  it("knows which game's hand grows with its deck from its first hand", async () => {
    const { herdGame } = await import("../../sim/test/contract/herd.ts");
    expect(drawGrowsWithDeck(herdGame, "hard")).toBe(false);
    const half: Game = {
      ...herdGame,
      rules: { ...herdGame.rules, mechanics: { ...herdGame.rules.mechanics, defining: { ...herdGame.rules.mechanics.defining, draw: (es) => Math.max(5, Math.ceil(es.enc.piles.unseen.length / 2)) } } },
    };
    expect(drawGrowsWithDeck(half, "hard")).toBe(true);
  });
});

describe("a game whose creatures stay on the board", () => {
  // Each deck's creatures fill the board: 3 a turn for each turn up to the sixth, whatever the deck holds. `plain` adds
  // nothing; `grows` adds 6 a turn for each turn past the first, a route of its own.
  const board = (cards: readonly string[], _g: Gauntlet, t: number) => 3 * Math.min(t, 6) + (cards.includes("grows") ? 6 * (t - 1) : 0);
  const POOL = ["plain", "grows", "c1", "c2", "c3"];

  // Bug 2026-12-22: a board that fills up by itself read as growth.
  it("reads the base over the late window where the game states it: the board filling up is no growth, a route still is", async () => {
    const m = await measure(1, ["plain", "grows"], POOL, board, { baseWindow: "late" });
    const [plain, grows] = m.reads;
    expect(m.base.growth).toBeCloseTo(1, 1);
    expect(plain!.alone.growth).toBeCloseTo(1, 1);
    expect(judge(m, TARGETS["routes.line"].value, 1, SHARE).scalers[0]!.verdict).toBe("dead");
    expect(grows!.alone.growth).toBeGreaterThan(TARGETS["routes.line"].value);
  });

  it("reads a game that states nothing against the base's early turns, as before: there the board alone clears the line", async () => {
    const m = await measure(1, ["plain", "grows"], POOL, board);
    const plain = m.reads[0]!;
    expect(plain.alone.growth).toBe(plain.alone.late / m.base.early);
    expect(plain.alone.growth).toBeGreaterThan(TARGETS["routes.line"].value);
  });
});
