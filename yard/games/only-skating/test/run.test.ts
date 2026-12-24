// The run around the fights (docs/yard/only-skating/mechanic/synthesis.md 2.11; T4 unit pack, round 4), through the
// engine on the pack's own content: the run's first selection (promise 33), a fight's coin drawn from a range (promise
// 34), the shop's stock (promise 35) and a fight whose pay does not grow with its length (promise 37), each with the
// break its reading catches. Every number read here is the pack's, never written twice.

import { describe, expect, it } from "vitest";
import type { ActNo, CaseTier, Game, GameState, Mechanic, Profile, RelicId } from "../../../packages/core/src/index.ts";
import { NEW_PROFILE, SCHEMA, aheadOf, contentHash, createLog, gainGold, goldRange, initialRun, legalActions, makeMap, newRun, openFence, openPrize, profileAfterRun, rewardCards, rollFenceStock, seed } from "../../../packages/core/src/index.ts";
import { seedsOf } from "../../../packages/sim/src/seeds.ts";
import { FIRST_PARTS, SHOP_ONLY, game } from "../content/index.ts";
import { STARTER, card, fight } from "../content/keys.ts";
import { lineRunOf } from "../mechanics/state.ts";
import type { LineState } from "../mechanics/types.ts";
import { LINE, emptyBar } from "../mechanics/types.ts";
import { act, edit, endTurn, fightOf, read } from "./helpers/fight.ts";

const DEV = seedsOf("dev", 24);

/** A planted line of `n` points of a plain card in this fight (a planted state): a landing of it deals `n`. */
function withLine(g: Game, s: GameState, n: number): GameState {
  return edit(g, s, (es) => {
    const line = es.enc.mech![LINE] as unknown as LineState;
    const uid = es.enc.piles.hand[0]?.uid ?? 0;
    line.cards.push({ uid: uid as number, key: "ollie", tier: 0, points: n, plain: true, put: emptyBar() });
    line.plainPoints += n;
  });
}

/** The first foe standing in this fight. */
const firstStanding = (g: Game, s: GameState): number => read(g, s).enc.enemies.find((e) => e.hp > 0)!.uid as number;

/** The fight won on the spot: a planted line far past every foe's health, landed on the first foe standing. */
function winNow(g: Game, s: GameState): GameState {
  const planted = withLine(g, s, 9999);
  return endTurn(g, planted, `land:${firstStanding(g, planted)}`).state;
}

// ---- promise 33 ---------------------------------------------------------------------------------------------------------

/** A new run's first fight won, and its rewards made up to the run's first selection: the screen, and the parts it shows. */
function firstSelection(g: Game, n: number, profile?: Profile): { readonly state: GameState; readonly shown: readonly RelicId[] } {
  let s = newRun(g, { seed: seed(n), difficulty: "regular", ...(profile === undefined ? {} : { profile }) });
  for (let i = 0; s.screen.screen !== "encounter"; i++) {
    if (i > 20) throw new Error(`seed ${n}: no first fight`);
    s = act(g, s, legalActions(g, s)[0]!.key).state;
  }
  s = winNow(g, s);
  for (let i = 0; s.screen.screen === "reward"; i++) {
    if (i > 10) throw new Error(`seed ${n}: no first selection`);
    const head = s.screen.queue[0];
    if (head?.choice === "prizeRelic" && head.opening === true) return { state: s, shown: head.options };
    s = act(g, s, legalActions(g, s).find((l) => l.action.t === "skipCard" || l.action.t === "leaveRelic")!.key).state;
  }
  throw new Error(`seed ${n}: the first fight's rewards held no first selection`);
}

describe("the run's first selection (LN545)", () => {
  it("promise 33: the run's first selection is three parts drawn at random, of which she takes one, and nothing else is asked beside them", () => {
    const threes = new Set<string>();
    for (const n of DEV.slice(0, 12)) {
      const { state, shown } = firstSelection(game, n);
      expect(shown, `seed ${n}`).toHaveLength(3);
      expect(new Set(shown).size, `seed ${n}`).toBe(3);
      for (const r of shown) expect(FIRST_PARTS, `seed ${n}`).toContain(r);
      threes.add([...shown].sort().join(" "));
      const took = act(game, state, `takeRelic:${shown[1]!}`).state;
      expect(took.run.relics.filter((r) => shown.includes(r)), `seed ${n}`).toEqual([shown[1]]);
      // A run's first map asks one thing (2026-12-23): the gods offer once her second fight is won (hub.test.ts, promise 24).
      expect(took.screen.screen, `seed ${n}`).toBe("board");
      expect(legalActions(game, took).some((l) => l.key.startsWith("mech:debt:")), `seed ${n}`).toBe(false);
    }
    // Drawn at random: the dev seeds show more than one three.
    expect(threes.size).toBeGreaterThan(1);
  });

  it("break: a first selection that lists the parts and draws none shows every part, caught by promise 33's reading", () => {
    const { drawRelics: _, ...all } = game.content.firstChoice!;
    const g: Game = { ...game, content: { ...game.content, firstChoice: all } };
    expect(firstSelection(g, DEV[0]!).shown.length).toBeGreaterThan(3);
  });
});

// ---- what is offered again, and what is of use to nobody (2026-12-22) ------------------------------------------------------

describe("parts offered over a run and over two (2026-12-22)", () => {
  it("no run opens on a part of the last run's first three", () => {
    for (const n of DEV) {
      const last = firstSelection(game, n);
      const now = firstSelection(game, n + 1, profileAfterRun(NEW_PROFILE, last.state));
      expect(now.shown, `seed ${n}`).toHaveLength(3);
      expect(now.shown.filter((r) => last.shown.includes(r)), `seed ${n}`).toEqual([]);
    }
  });

  it("a part passed by, in an offer or a shop, does not come back in the same act, and may in the next", () => {
    let again = 0;
    for (const n of DEV.slice(0, 12)) {
      const state: GameState = { schema: SCHEMA, contentHash: contentHash(game.content), run: initialRun(game, { seed: seed(n), difficulty: "regular", forced: {} }), screen: { screen: "board" } };
      const sim = { game, state, log: createLog(false) };
      const seen = new Map<ActNo, RelicId[]>();
      for (const act of [1, 2] as const) {
        state.run.act = act;
        const shown: RelicId[] = [];
        for (const stop of ["r1c0", "r3c0", "r5c0"]) {
          openPrize(sim, { does: "prize", relics: 3 }, stop);
          const head = state.screen.screen === "reward" ? state.screen.queue[0] : undefined;
          if (head?.choice !== "prizeRelic") throw new Error("no offer of parts");
          shown.push(...head.options);
        }
        openFence(sim);
        if (state.screen.screen === "fence") shown.push(...state.screen.stock.relics.map((r) => r.relic));
        expect(new Set(shown).size, `seed ${n} act ${act}`).toBe(12);
        seen.set(act, shown);
      }
      again += seen.get(2)!.filter((r) => seen.get(1)!.includes(r)).length;
    }
    expect(again).toBeGreaterThan(0);
  });
});

describe("a Stash's coin (2026-12-22)", () => {
  it("is offered only where a Shop still lies ahead, in this act or a later one", () => {
    const offered = { shop: 0, none: 0 };
    for (const n of DEV) for (const act of [1, 3] as const) {
      const run = { ...initialRun(game, { seed: seed(n), difficulty: "regular", forced: {} }), act };
      const map = makeMap(game, run, act);
      const byId = new Map(map.stops.map((s) => [s.id, s]));
      // Every stop stands in for a Stash's place on the road.
      for (const s of map.stops.filter((x) => x.row < 8)) {
        const state: GameState = { schema: SCHEMA, contentHash: contentHash(game.content), run: { ...structuredClone(run), map: { ...map, at: s.id } }, screen: { screen: "board" } };
        const stash = game.content.map!.kinds["stash"]!.does;
        if (stash.does !== "prize") throw new Error("a Stash is no prize");
        openPrize({ game, state, log: createLog(false) }, stash, s.id);
        const head = state.screen.screen === "reward" ? state.screen.queue[0] : undefined;
        if (head?.choice !== "thing") throw new Error("a Stash holds no things");
        expect(head.options).toHaveLength(3);
        const coin = head.options.some((o) => o.gives === "gold");
        const ahead = act < 3 || [...aheadOf(map, s.id)].some((t) => byId.get(t)!.kind === "shop");
        if (coin) offered[ahead ? "shop" : "none"]++;
      }
    }
    expect(offered.shop).toBeGreaterThan(0);
    expect(offered.none).toBe(0);
  });
});

// ---- promise 34 ---------------------------------------------------------------------------------------------------------

/** A fight of each tier, at Act 1, where a won fight pays coin: a plain fight, a hard fight and the boss (Act 3's last boss pays nothing). */
const OF_TIER: Readonly<Record<CaseTier, string>> = { normal: "a1-bridge", elite: "a1-orders", boss: "a1-boss" };

/** The coin a fight of a tier paid, won on its first turn on a dev seed. */
function coinOf(g: Game, tier: CaseTier, n: number): number {
  const s0 = fightOf(g, fight(OF_TIER[tier]), STARTER, { seed: n, act: 1, gold: 99 });
  return winNow(g, s0).run.gold - 99;
}

describe("a fight's coin (LN540)", () => {
  it("promise 34: a fight's coin is drawn from a range, more for a hard fight and more again for a boss", () => {
    const tiers = ["normal", "elite", "boss"] as const;
    const ranges = tiers.map((t) => goldRange(game.content.economy, t));
    // More for a hard fight and more again for a boss: each range wholly above the last.
    expect(ranges[0]!.hi).toBeLessThan(ranges[1]!.lo);
    expect(ranges[1]!.hi).toBeLessThan(ranges[2]!.lo);
    for (const [i, t] of tiers.entries()) {
      const paid = DEV.slice(0, 16).map((n) => coinOf(game, t, n));
      for (const c of paid) {
        expect(c, t).toBeGreaterThanOrEqual(ranges[i]!.lo);
        expect(c, t).toBeLessThanOrEqual(ranges[i]!.hi);
      }
      // A range, not a figure: the dev seeds draw more than one sum.
      expect(new Set(paid).size, t).toBeGreaterThan(1);
    }
  });

  it("break: a pack that pays one figure a tier pays the same on every seed, caught by promise 34's reading", () => {
    const { goldSpread: _, ...flat } = game.content.economy;
    const g: Game = { ...game, content: { ...game.content, economy: flat } };
    expect(new Set(DEV.slice(0, 8).map((n) => coinOf(g, "normal", n))).size).toBe(1);
  });
});

// ---- promise 35 ---------------------------------------------------------------------------------------------------------

/** A run in Act 1 at the shop: its stock rolled as the shop opens. */
function atShop(n: number, visits = 0): GameState {
  const run = initialRun(game, { seed: seed(n), difficulty: "regular" });
  run.fenceVisits = visits;
  return { schema: SCHEMA, contentHash: contentHash(game.content), run, screen: { screen: "fence", stock: rollFenceStock(game, run) } };
}

describe("the shop (LN538, LN539)", () => {
  const shopOnly = SHOP_ONLY.map(card);

  it("promise 35: the shop sells ten cards, three of them fixed already and two sold only there, three parts and one removal she can back out of", () => {
    for (const n of DEV.slice(0, 12)) {
      const s = atShop(n);
      if (s.screen.screen !== "fence") throw new Error("no shop");
      const { cards, relics, removalPrice } = s.screen.stock;
      expect(cards, `seed ${n}`).toHaveLength(10);
      expect(new Set(cards.map((c) => c.offer.card)).size, `seed ${n}`).toBe(10);
      expect(cards.filter((c) => c.offer.tier > 0), `seed ${n}`).toHaveLength(3);
      expect(cards.filter((c) => shopOnly.includes(c.offer.card)), `seed ${n}`).toHaveLength(2);
      expect(relics, `seed ${n}`).toHaveLength(3);
      expect(removalPrice, `seed ${n}`).toBe(game.content.economy.removal.base);
      // The removal is offered for a card of her deck, and she may leave without it, paying nothing.
      const keys = legalActions(game, s).map((l) => l.key);
      expect(keys.some((k) => k.startsWith("removeCard:")), `seed ${n}`).toBe(true);
      expect(keys, `seed ${n}`).toContain("leaveFence");
    }
  });

  it("and a fight's reward never offers a card sold only at the shop", () => {
    expect(rewardCards(game).filter((c) => shopOnly.includes(c.id))).toEqual([]);
    for (const n of DEV.slice(0, 8)) {
      const s = winNow(game, fightOf(game, fight("a1-orders"), STARTER, { seed: n, act: 1 }));
      if (s.screen.screen !== "reward") throw new Error("no reward");
      const offered = [...s.screen.queue, ...s.screen.later].flatMap((c) => ("options" in c && c.choice === "card" ? c.options.map((o) => o.card) : []));
      expect(offered.filter((c) => shopOnly.includes(c)), `seed ${n}`).toEqual([]);
    }
  });

  it("and its removal costs as much again more each time", () => {
    const { base, step: more } = game.content.economy.removal;
    const run = initialRun(game, { seed: seed(DEV[0]!), difficulty: "regular" });
    run.removals = 2;
    expect(rollFenceStock(game, run).removalPrice).toBe(base + 2 * more);
  });

  it("break: a shop with no card sold only there sells what a fight offers, caught by promise 35's reading", () => {
    const { shopOnly: _, ...fence } = game.content.economy.fence;
    const g: Game = { ...game, content: { ...game.content, economy: { ...game.content.economy, fence } } };
    const run = initialRun(g, { seed: seed(DEV[0]!), difficulty: "regular" });
    expect(rollFenceStock(g, run).cards.filter((c) => shopOnly.includes(c.offer.card))).toHaveLength(0);
  });
});

// ---- promise 37 ---------------------------------------------------------------------------------------------------------

/**
 * What a fight pays when it is won, read off the run: the coin it brought, and the choices its reward screen holds. The
 * fight is The Closed Bridge (one of the Unbending); the line is planted at `n` and landed on the first turn, or ridden
 * `rides` turns first.
 */
function payOf(g: Game, rides: number, n = 400): { readonly gold: number; readonly choices: readonly string[]; readonly turn: number; readonly lineAfter: boolean } {
  const before = fightOf(g, fight("a1-bridge"), STARTER, { seed: DEV[0]!, act: 1, gold: 99 });
  let s = withLine(g, before, n);
  for (let i = 0; i < rides; i++) s = endTurn(g, s, "ride").state;
  const turn = read(g, s).enc.turn;
  s = endTurn(g, s, `land:${firstStanding(g, s)}`).state;
  if (s.screen.screen !== "reward") throw new Error(`the fight did not end on its landing (${s.screen.screen})`);
  const screen = s.screen;
  return {
    gold: s.run.gold - before.run.gold,
    choices: [...screen.queue.map((q) => q.choice), ...screen.later.map((q) => q.choice)],
    turn,
    lineAfter: (lineRunOf(s.run)?.bar ?? null) !== null,
  };
}

describe("lingering earns nothing (LN563)", () => {
  it("promise 37: a fight won after the line rode two turns pays what it pays won on the first turn, a line twice the size pays the same, and the line ends with the fight", () => {
    const now = payOf(game, 0);
    const later = payOf(game, 2);
    const bigger = payOf(game, 0, 800);
    expect([now.turn, later.turn]).toEqual([1, 3]);
    expect(later.gold).toBe(now.gold);
    expect(later.choices).toEqual(now.choices);
    expect([bigger.gold, bigger.choices]).toEqual([now.gold, now.choices]);
    const { lo, hi } = goldRange(game.content.economy, "normal");
    expect(now.gold).toBeGreaterThanOrEqual(lo);
    expect(now.gold).toBeLessThanOrEqual(hi);
    expect([now.lineAfter, later.lineAfter]).toEqual([false, false]);
  });

  it("break: a fight's pay that grows with its length (a coin each turn the line comes through), caught by promise 37's example", () => {
    const line = game.rules.mechanics.defining;
    const start0 = line.hooks.turnStart!;
    const paid: Mechanic = { ...line, hooks: { ...line.hooks, turnStart: (es, s) => (start0(es, s), gainGold(es, 1)) } };
    const g: Game = { ...game, rules: { ...game.rules, mechanics: { ...game.rules.mechanics, defining: paid } } };
    expect(payOf(g, 2).gold).toBeGreaterThan(payOf(g, 0).gold);
  });
});
