// The sim's readers of the Fence with a second shelf (LN538): each reads every card on sale through core's one helper
// (`cardsForSale`), so a card on the second shelf is counted, priced, recorded and weighed as the first shelf's are. The
// game is the first game with four shop-only copies of its cards and a second shelf of two; a player that goes to the
// Fence on every day off and buys from the second shelf alone. Also a fight's gold as a range (LN540) in the words a
// page draws a pay by. Unit: sim (U8).

import { describe, expect, it } from "vitest";
import { noir } from "./fixtures/first-game.ts";
import type { ActionKey, CardDef, CardId, Economy, FenceDef, Game, GameState, Observation } from "@yard/core";
import { newRun, observe, seed } from "@yard/core";
import { assembleLog } from "@yard/protocol";
import type { LoadedLog } from "../src/index.ts";
import type { Bot, Decision, PublicModel } from "../src/index.ts";
import { FightLog, RUN_DEFAULTS, RUN_POLICY, boardInput, fenceFeatures, fightPays, goldSpendable, harnessRecorder, makeBot, newStats, optionsOf, payWords, playMeasuredRun, readRun, runAccount } from "../src/index.ts";

/** The first game's cards the shop sells copies of, its own. */
const COPIED = ["canvass", "peephole", "stakeout", "bluff"];

/** The first game with shop-only copies of four cards, its Fence as `fence` changes it (a second shelf of two) and gold to spend. */
function shelved(fence: Partial<FenceDef> = { secondShelf: { cards: 2 } }, eco: Partial<Economy> = {}): Game {
  const c = noir.content;
  const own = Object.fromEntries(
    COPIED.map((id): [string, CardDef] => {
      const d = c.cards[id as CardId]!;
      return [`shelf_${id}`, { ...d, id: `shelf_${id}` as CardId, name: `Shelf ${d.name}`, fenceOnly: true } as CardDef];
    }),
  );
  return { ...noir, content: { ...c, cards: { ...c.cards, ...own }, economy: { ...c.economy, startGold: 999, ...eco, fence: { ...c.economy.fence, ...fence } } } } as Game;
}

const take = (key: ActionKey): Decision => ({ key, steps: 0, search: null });

/**
 * Plays as the greedy player, but goes to the Fence on every day off, buys a second-shelf card as it arrives, and leaves.
 * It counts the visits and the relics each visit showed as it arrived.
 */
class ShelfBuyer implements Bot {
  readonly name = "shelf-buyer";
  visits = 0;
  relicsShown = 0;
  bought: string[] = [];
  private readonly inner: Bot;
  private atFence = false;
  constructor(game: Game) {
    this.inner = makeBot(game, { bot: "greedy" });
  }
  reset(): void {
    this.inner.reset();
    this.atFence = false;
  }
  decide(obs: Observation, model: PublicModel): Decision {
    const s = obs.screen;
    if (s.view !== "fence") {
      this.atFence = false;
      const fence = s.view === "board" ? obs.legal.find((l) => l.action.t === "offDuty" && l.action.what === "fence") : undefined;
      return fence === undefined ? this.inner.decide(obs, model) : take(fence.key);
    }
    if (!this.atFence) {
      this.atFence = true;
      this.visits++;
      this.relicsShown += s.relics.length;
      const second = new Set((s.secondShelf ?? []).map((c) => c.card.card as string));
      const buy = obs.legal.find((l) => l.action.t === "buyCard" && second.has(l.action.card));
      if (buy !== undefined && buy.action.t === "buyCard") {
        this.bought.push(buy.action.card);
        return take(buy.key);
      }
    }
    return take(obs.legal.find((l) => l.action.t === "leaveFence")!.key);
  }
}

const SEEDS = [1_000_003, 1_000_033];
const CAP = 700;

/** The buyer's runs on the shelved game, with the fight log's record and a Fence state seen on the way. */
function played() {
  const game = shelved();
  const bot = new ShelfBuyer(game);
  const stats = newStats();
  const log = new FightLog(game);
  const rows = [];
  let fence: GameState | null = null;
  for (const n of SEEDS) {
    log.begin();
    const row = playMeasuredRun(game, n, bot, stats, {
      ...RUN_DEFAULTS,
      cap: CAP,
      onStep: (s) => {
        log.onStep(s);
        if (fence === null && s.before.screen.screen === "fence") fence = s.before;
      },
    });
    rows.push(log.finish(row));
  }
  return { game, bot, stats, rows, fence: fence as GameState | null };
}

const run = played();

describe("the sim reads the second shelf (LN538)", () => {
  it("plays visits that buy from the second shelf alone", () => {
    expect(run.bot.visits).toBeGreaterThan(1);
    expect(run.bot.bought.length).toBeGreaterThan(1);
    expect(run.bot.bought.every((c) => c.startsWith("shelf_"))).toBe(true);
  });

  it("counts each visit's relics once, though the visit's first buy was from the second shelf (harness.ts)", () => {
    const stocked = Object.values(run.stats.relics).reduce((a, r) => a + r.stocked, 0);
    expect(stocked).toBe(run.bot.relicsShown);
  });

  it("records every card on sale at a visit, a second-shelf card marked, so what was bought is in its stock (fight-log.ts)", () => {
    const visits = run.rows.flatMap((r) => r.fence);
    expect(visits.length).toBe(run.bot.visits);
    for (const v of visits) {
      const onSale = v.cards.map((c) => c[0]);
      for (const b of v.bought) expect(onSale).toContain(b);
      expect(v.cards.filter((c) => c[3] === "second").map((c) => c[0])).toEqual(v.cards.filter((c) => c[0].startsWith("shelf_")).map((c) => c[0]));
      expect(v.cards.filter((c) => c[3] === "second")).toHaveLength(2);
    }
  });

  it("prices a second-shelf buy among a decision's options (runlog-read.ts optionsOf)", () => {
    const s = run.fence!;
    const obs = observe(run.game, s);
    const view = obs.screen;
    if (view.view !== "fence") throw new Error("expected the Fence");
    const buys = optionsOf(run.game, s, obs).filter((o) => "buy" in o);
    expect(buys.length).toBeGreaterThan(view.cards.filter((c) => !c.sold).length);
    for (const o of buys) expect(o["price"], String(o["buy"])).not.toBeNull();
    for (const c of view.secondShelf!) if (!c.sold) expect(buys.find((o) => o["buy"] === c.card.card)).toMatchObject({ price: c.price });
  });

  it("names a second-shelf card among what a visit offered, beside what it took (runlog-read.ts runAccount)", () => {
    const game = run.game;
    const rec = harnessRecorder(game, SEEDS[0]!, { difficulty: "regular" }, { kind: "bot", name: "shelf-buyer" }, { commit: "test0003", runId: "r-shelf-0000" });
    playMeasuredRun(game, SEEDS[0]!, new ShelfBuyer(game), newStats(), { ...RUN_DEFAULTS, cap: CAP, onStep: rec.onStep });
    const loaded: LoadedLog = { file: "shelf.jsonl", log: assembleLog(rec.finish()!), converted: false };
    const r = readRun(game, loaded, null);
    if (!r.ok) throw new Error(r.refusal.reason);
    const fences = runAccount(r.run).offers.filter((o) => o.kind === "fence");
    expect(fences.length).toBeGreaterThan(0);
    for (const f of fences) {
      for (const t of f.taken) if (t.startsWith("shelf_")) expect(f.offered).toContain(t);
      expect(f.offered.filter((c) => c.startsWith("shelf_"))).toHaveLength(2);
    }
  });
});

describe("the board weighs the second shelf (policy.ts fenceFeatures; LN538)", () => {
  const board = { ...boardInput(observe(noir, newRun(noir, { seed: seed(3), difficulty: "regular" }))), gold: 400 };
  const allShopOnly = (fence: Partial<FenceDef>): Game => {
    const c = noir.content;
    const cards = Object.fromEntries(Object.entries(c.cards).map(([id, d]) => [id, d.type !== "junk" && (d.rarity === "common" || d.rarity === "uncommon" || d.rarity === "rare") ? ({ ...d, fenceOnly: true } as CardDef) : d]));
    return { ...noir, content: { ...c, cards, economy: { ...c.economy, fence: { ...c.economy.fence, ...fence } } } } as Game;
  };

  it("weighs a second shelf of every reward card as a first shelf of them, at the same count and price", () => {
    const first = { ...noir, content: { ...noir.content, economy: { ...noir.content.economy, fence: { ...noir.content.economy.fence, cards: 3, halfPrice: 0 } } } } as Game;
    const second = allShopOnly({ cards: 0, halfPrice: 0, secondShelf: { cards: 3 } });
    const weighed = fenceFeatures(first, board, RUN_POLICY);
    expect(Object.keys(weighed).length).toBeGreaterThan(0);
    expect(fenceFeatures(second, board, RUN_POLICY)).toEqual(weighed);
  });

  it("never weighs a card only the shop sells as on the first shelf", () => {
    const none = { ...noir, content: { ...noir.content, economy: { ...noir.content.economy, fence: { ...noir.content.economy.fence, cards: 0, halfPrice: 0 } } } } as Game;
    const unshelved = allShopOnly({ cards: 6, halfPrice: 0 });
    expect(fenceFeatures(unshelved, board, RUN_POLICY)).toEqual(fenceFeatures(none, board, RUN_POLICY));
  });
});

describe("a fight's pay read with the second shelf and a gold range (fight-pay.ts)", () => {
  it("a shop whose only cards are on its second shelf is somewhere to spend gold", () => {
    const g = shelved({ cards: 0, relics: 0, halfPrice: 0, secondShelf: { cards: 2 } });
    expect(goldSpendable(g)).toBe(true);
    expect(goldSpendable(shelved({ cards: 0, relics: 0, halfPrice: 0, secondShelf: { cards: 0 } }))).toBe(false);
  });

  it("says a range as core words it, so a page that prints only the middle does not draw it", () => {
    const g = { ...noir, content: { ...noir.content, economy: { ...noir.content.economy, gold: { ...noir.content.economy.gold, elite: { min: 20, max: 40 } } } } } as Game;
    const elite = fightPays(g).find((p) => p.tier === "elite" && p.pay.goldSpent)!;
    expect(elite.pay.gold).toBe(30);
    expect(elite.pay.goldRange).toEqual({ min: 20, max: 40 });
    expect(payWords(g, elite.pay)).toContain("20 to 40");
    expect(payWords(g, elite.pay)).not.toContain("30");
    // A range that may pay 0 still pays: decided by its most.
    const low = { ...g, content: { ...g.content, economy: { ...g.content.economy, gold: { ...g.content.economy.gold, elite: { min: 0, max: 1 } } } } } as Game;
    expect(payWords(low, fightPays(low).find((p) => p.tier === "elite" && p.pay.goldSpent)!.pay)).toContain("0 to 1");
    // A flat tier is said as before.
    const flat = fightPays(noir).find((p) => p.tier === "elite" && p.pay.goldSpent)!;
    expect(flat.pay.goldRange).toBeUndefined();
    expect(payWords(noir, flat.pay)).toContain(String(flat.pay.gold));
  });
});
