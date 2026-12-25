// The probe pack's own test (T4 unit pack, round 2): what the pack holds, held to the simulation and to the mechanic's
// document, and whole runs played in the text game through its own path, on the Site's plan: the screen as text, the
// actions as a person types them (a listed number, or a fight's action typed as its key), and what happened, until the
// run is over, on each difficulty. Promise 14 is played to a shop here. The soak (game.soak.test.ts) plays whole runs
// by the sim's players.

import { describe, expect, it } from "vitest";
import type { ActionCardDef, Game, GameState, LegalAction, RelicId } from "../../../packages/core/src/index.ts";
import { cardDef, cloneState, createLog, defOf, encSim, legalAction, legalActions, newRun, observe, seed, step } from "../../../packages/core/src/index.ts";
import { renderObservation } from "../../../packages/protocol/src/index.ts";
import type { Bot } from "../../../packages/sim/src/index.ts";
import { encounterState, greedyPolicy, makeBot, publicModel, rand, seedsOf } from "../../../packages/sim/src/index.ts";
import { PREFIX, game } from "../content/index.ts";
import { fightId, trophyId } from "../content/keys.ts";
import { LOCKER_DRAWS, LOCKER_SURE, LOCKER_TEN } from "../content/relics.ts";
import { KIND_KEYS, STARTER, kindId } from "../mechanics/cage/cards.ts";
import { cagePort } from "../mechanics/cage/port.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";

const DEV = seedsOf("dev", 12);

describe("the probe pack", () => {

  it("offers three of the lockers' ten things as the run's first choice, drawn by the run, after the first fight's own rewards, under its line (LN125, LN340, LN364; ask T5-nan-take, A3-nan-draw)", () => {
    expect(game.content.firstChoice).toEqual({ at: "firstFight", relics: LOCKER_TEN.map(trophyId), drawRelics: LOCKER_DRAWS, sureRelics: LOCKER_SURE.map(trophyId) });
    expect(LOCKER_DRAWS).toBe(3);
    // A run's first fight, won by the searching player, then its rewards in order until the opening choice comes up.
    const offers = DEV.map((sd) => firstChoiceOf(sd)).filter((o) => o !== null);
    expect(offers.length).toBeGreaterThan(1);
    for (const o of offers) {
      expect(o.relics).toHaveLength(LOCKER_DRAWS);
      for (const r of o.relics) expect(LOCKER_TEN.map(trophyId)).toContain(r);
      // 2026-12-22: one opening in six held nothing for the deck he has that night.
      expect(o.relics.some((r) => LOCKER_SURE.map(trophyId).includes(r as RelicId))).toBe(true);
      expect(o.text).toContain(game.words!.opening!);
    }
    // A3 r2 regression (balance.pool-named-slot, LN340): the opening showed The Biscuit Tin, Old Boombox and Complete Multitool in
    // every run; drawn, two runs differ.
    expect(new Set(offers.map((o) => [...o.relics].sort().join(","))).size).toBeGreaterThan(1);
  });

  // Regression (ask G2-cell-act, A4 r1, the integrator): a cell recorded the plan's row and not the act, so a cell shut on
  // Act 1's row 9 read no days on Act 2's row 2. A fight's row is the run's: every row of the acts before, each act's boss on a row of its own (2026-12-22), then its own.
  it("a fight of Act 2 writes its cells on the run's row, past every row of Act 1 and its boss's", () => {
    const board = cloneState(newRun(game, { seed: seed(DEV[0]!), difficulty: "regular" }));
    const map = board.run.map!;
    map.at = map.stops.find((x) => x.row === 0)!.id;
    board.screen = { screen: "board" };
    board.run.day = 2;
    board.run.act = 2;
    const fights = legalActions(game, board)
      .filter((l) => l.action.t === "travel")
      .map((l) => step(game, board, l.action))
      .flatMap((r) => (r.ok && r.state.screen.screen === "encounter" ? [r.state] : []));
    expect(fights.length).toBeGreaterThan(0);
    for (const s of fights) expect(cagePort(encSim({ game, state: s, log: createLog(false) }), null).row()).toBe(game.content.map!.rows + 1 + 2);
  });
});

// ---- promise 14: the kept cards ------------------------------------------------------------------------------------

/** The starter's kinds the Shop never takes the last of (2.2, 12.3). */
const KEPT: readonly KindKey[] = ["put_up_bars", "duck", "hello"];

/** The fight's action the greedy player takes, or the policy's elsewhere: a run walked to its next screen of a kind. */
function decide(g: Game, s: GameState, bot: Bot, r: ReturnType<typeof rand>): LegalAction {
  if (s.screen.screen === "encounter" && s.screen.enc.pending === null) {
    const key = bot.decide(observe(g, s), publicModel(g, s)).key;
    const l = legalAction(g, s, key);
    if (l === null) throw new Error(`the greedy player chose ${key}, which is not legal`);
    return l;
  }
  return greedyPolicy(r, legalActions(g, s), s, g);
}

/** How many rows a stop is from the nearest stop of a kind along the map's paths, or Infinity. */
function rowsTo(s: GameState, from: string, kind: string): number {
  const stops = new Map((s.run.map?.stops ?? []).map((x) => [x.id, x]));
  const seen = new Set<string>();
  let front = [from];
  for (let d = 0; front.length > 0; d++) {
    const next: string[] = [];
    for (const id of front) {
      const x = stops.get(id);
      if (x === undefined || seen.has(id)) continue;
      seen.add(id);
      if (x.kind === kind) return d;
      next.push(...x.to);
    }
    front = next;
  }
  return Infinity;
}

/** A run played to its first shop: on the plan, each step toward the nearest Shop room. Null if the run ends first. */
function toShop(g: Game, runSeed: number): GameState | null {
  let s = newRun(g, { seed: seed(runSeed), difficulty: "regular" });
  const bot = makeBot(g, { bot: "greedy" });
  bot.reset();
  const r = rand(runSeed);
  for (let i = 0; i < 20_000 && s.screen.screen !== "over"; i++) {
    if (s.screen.screen === "fence") return s;
    let l = decide(g, s, bot, r);
    if (s.screen.screen === "board") {
      const ways = legalActions(g, s).filter((x) => x.action.t === "travel");
      const near = ways.map((x) => ({ x, d: x.action.t === "travel" ? rowsTo(s, x.action.stop, "shop") : Infinity })).sort((a, b) => a.d - b.d)[0];
      if (near !== undefined) l = near.x;
    }
    const out = step(g, s, l.action);
    if (!out.ok) throw new Error(`seed ${runSeed}: ${l.key} rejected: ${out.rejected.reason}`);
    s = out.state;
  }
  return null;
}

/**
 * Promise 14 at a shop the run reached: the kinds of the cards the Shop offers to take out, one entry a copy offered. The
 * page that says why is the text game's shop line (core FenceView `kept`, Words `keptWhy`) and the client's (T7).
 */
function takeOuts(g: Game, s: GameState): readonly KindKey[] {
  const offered = legalActions(g, s).flatMap((l) => (l.action.t === "removeCard" ? [defOf(g, s.run, l.action.card).id] : []));
  return offered.map((id) => id.slice(PREFIX.length) as KindKey);
}

/** The first dev seed whose run reaches a shop with a take-out offered, the shop, and what it offers. */
function shopOffers(g: Game): { readonly seed: number; readonly shop: GameState; readonly offers: readonly KindKey[] } {
  for (const sd of DEV) {
    const s = toShop(g, sd);
    if (s === null) continue;
    const offers = takeOuts(g, s);
    if (offers.length > 0) return { seed: sd, shop: s, offers };
  }
  throw new Error("no run of the first twelve dev seeds reached a shop that offered a take-out");
}

/**
 * Promise 14's example: a shop a run reached offers a take-out, never the last copy of a kept card (T5 r5, LN255: kept
 * by kind, six of the starter's ten could never leave), and its page names the kept cards and says why.
 */
function promise14(g: Game): void {
  const { shop, offers } = shopOffers(g);
  const inDeck = (k: KindKey) => Object.values(shop.run.deck).filter((c) => c.card === kindId(k)).length;
  // One card goes a visit, so every copy is offered while another of it stays, and the last copy never is.
  for (const k of KEPT) expect([k, offers.filter((x) => x === k).length]).toEqual([k, inDeck(k) > 1 ? inDeck(k) : 0]);
  expect(offers).toContain("surprise");
  const page = renderObservation(observe(g, shop));
  expect(page).toMatch(/Never your last .*Duck.*: one of each stays in every deck/);
}

describe("promise 14 on the probe pack", () => {
  it("promise 14: Put Up Bars, Duck and Hello, Everybody! are kept: a run played to a shop offers a take-out, never the last of a kept card, and the page says why", () => {
    for (const k of KEPT) expect([k, (cardDef(game.content, kindId(k)) as ActionCardDef).kept]).toEqual([k, true]);
    expect(KIND_KEYS.filter((k) => (cardDef(game.content, kindId(k)) as ActionCardDef).kept === true)).toEqual([...KEPT]);
    promise14(game);
  });

  it("promise 14: a deck of the kept cards alone frightens and cages a room of three moths", () => {
    const deck = [...STARTER.filter((k) => KEPT.includes(k))].map((k) => ({ card: kindId(k), upgraded: false }));
    expect(deck).toHaveLength(6);
    let won = 0;
    for (const sd of DEV.slice(0, 4)) {
      let s = encounterState(game, { caseId: fightId("moths"), difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: 70 }, sd);
      const bot = makeBot(game, { bot: "t2" });
      bot.reset();
      const r = rand(sd);
      for (let i = 0; s.screen.screen === "encounter"; i++) {
        if (i > 2000) throw new Error(`seed ${sd}: the moths' fight has no end`);
        const out = step(game, s, decide(game, s, bot, r).action);
        if (!out.ok) throw new Error(`seed ${sd}: rejected: ${out.rejected.reason}`);
        s = out.state;
      }
      if (s.run.lastEncounter?.result === "victory") won++;
    }
    expect(won).toBe(4);
  });
});

/** The opening choice a run offers after its first fight: its relics, the reward page's text, and the page's once one is taken. Null if the first fight is lost. */
function firstChoiceOf(runSeed: number): { readonly state: GameState; readonly relics: readonly RelicId[]; readonly text: string; readonly scenes: readonly string[] } | null {
  let s = newRun(game, { seed: seed(runSeed), difficulty: "regular" });
  const bot = makeBot(game, { bot: "t2" });
  bot.reset();
  const r = rand(runSeed);
  let fought = s.screen.screen === "encounter";
  for (let i = 0; i < 5000 && s.screen.screen !== "over"; i++) {
    if (s.screen.screen === "reward") {
      const now = s.screen.queue[0];
      if (now !== undefined && "opening" in now && now.opening === true && now.choice === "prizeRelic") {
        const took = step(game, s, legalActions(game, s).find((l) => l.action.t === "takeRelic")!.action);
        if (!took.ok) throw new Error(`seed ${runSeed}: rejected: ${took.rejected.reason}`);
        return { state: s, relics: now.options, text: renderObservation(observe(game, s)), scenes: [s, took.state].flatMap((x) => (observe(game, x).run.map?.scenes ?? []).map((y) => y.id)) };
      }
    }
    if (fought && s.screen.screen === "board") return null;
    const out = step(game, s, decide(game, s, bot, r).action);
    if (!out.ok) throw new Error(`seed ${runSeed}: rejected: ${out.rejected.reason}`);
    s = out.state;
    fought = fought || s.screen.screen === "encounter";
  }
  return null;
}
