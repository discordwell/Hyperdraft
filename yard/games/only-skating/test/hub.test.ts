// The gods' offer between fights (unit debt-hub; mechanics/debt/hub.ts and run.ts; 2.5, LN317 to LN327): where it
// stands, what it lists and in which order, what taking a gift or walking on does, and what the harness's players
// answer. Each promise's example is a function of the game it plays, so its break runs the same example on a planted
// copy of the debt and sees it fail.

import { describe, expect, it } from "vitest";
import type { ActNo, Game, GameState, HubActs, Json, MapState, MapStop, Mechanic, RunState, StopKind } from "../../../packages/core/src/index.ts";
import { LAST_STOP, SCHEMA, caseId, cardId, contentHash, hubOffers, initialRun, legalAction, makeMap, newRun, observe, rowOf, seed, step, stopId } from "../../../packages/core/src/index.ts";
import { makeBot, publicModel } from "../../../packages/sim/src/index.ts";
import type { CardKey } from "../content/keys.ts";
import { STARTER } from "../content/keys.ts";
import { GIFT_NAME, GIFT_PRICE, WALK_ON, debtCost, debtHub, giftGives, offerPlace, shownAt } from "../mechanics/debt/hub.ts";
import { debt } from "../mechanics/debt/index.ts";
import { debtCarried, debtRunClose, debtRunInit } from "../mechanics/debt/run.ts";
import type { DebtRun, DebtState, DebtTuning, Gift } from "../mechanics/types.ts";
import { DEBT, GIFTS } from "../mechanics/types.ts";
import { debtIn, debtRunIn, nextFight, read } from "./helpers/fight.ts";
import { FX, fixture, withContent, withTuning } from "./helpers/fixture.ts";

// ---- a run planted on a map -------------------------------------------------------------------------------------------

/** The pack's kinds of stop (content/map.ts): fights by tier, the Stash a prize of parts, the Rest rest or fix, the Shop. */
const KINDS = {
  first: { does: { does: "fight", tier: "normal" }, word: "Fight", weight: 0 },
  fight: { does: { does: "fight", tier: "normal" }, word: "Fight", weight: 6 },
  hard: { does: { does: "fight", tier: "elite" }, word: "Hard fight", weight: 3 },
  stash: { does: { does: "prize", relics: 2 }, word: "Stash", weight: 2 },
  rest: { does: { does: "either", of: ["rest", "study"] }, word: "Rest", weight: 2 },
  shop: { does: { does: "fence" }, word: "Shop", weight: 2 },
} as const;

/** An act's road, one stop a row, then the boss: every kind of stop, a Rest at 5 and the last Rest at 10. */
const ROAD: readonly StopKind[] = ["first", "fight", "stash", "fight", "fight", "rest", "hard", "fight", "shop", "fight", "rest"];
const STASH = 0;
const REST = 5;
const LAST_REST = 10;
/** The fights a plain stop of the road may hold; a road's variant picks one for each, as the run's seed lays a map. */
const PLAIN = [FX.rail, FX.carry, FX.twins] as const;

/** The fixture of three acts, travelled on a map. */
const onMap = (game: Game): Game =>
  withContent((c) => ({ ...c, map: { kinds: KINDS, last: { word: "Boss" }, rows: ROAD.length, width: [1, 1] }, acts: [c.acts[0], { ...c.acts[0], act: 2 }, { ...c.acts[0], act: 3 }] }), game);
const game3 = onMap(fixture);
/** The same with the debt's switches set. */
const tuned = (d: Partial<DebtTuning>): Game => onMap(withTuning({}, fixture, d));

/** The road as a map, standing on `at`: each plain fight's case picked by the variant's digits in threes. */
function roadMap(act: ActNo, at: number | null, variant: number): MapState {
  const caseOf = (kind: StopKind, row: number): string | null => (kind === "hard" ? FX.hard : kind === "first" || kind === "fight" ? PLAIN[Math.floor(variant / 3 ** row) % 3]! : null);
  const stops: MapStop[] = ROAD.map((kind, row) => {
    const c = caseOf(kind, row);
    return { id: stopId(row, 0), row, col: 0, kind, case: c === null ? null : caseId(c), to: [stopId(row + 1, 0)] };
  });
  stops.push({ id: stopId(ROAD.length, 0), row: ROAD.length, col: 0, kind: LAST_STOP, case: null, to: [] });
  const taken = at === null ? [] : stops.slice(0, at + 1).map((s) => s.id);
  return { act, stops, at: at === null ? null : stopId(at, 0), taken, passed: [] };
}

type At = { readonly act?: ActNo; readonly deck?: readonly CardKey[]; readonly seed?: number; readonly debt?: DebtRun; readonly won?: boolean };

/**
 * A board between fights, standing on the road's stop `row` (null: before the first), its fights behind it won (`won`
 * false: the stop's own fight not yet). `seed` is the run's and lays the road's fights, as a run's seed lays its map.
 */
function boardAt(game: Game, row: number | null, o: At = {}): GameState {
  const act = o.act ?? 1;
  const run = initialRun(game, {
    seed: seed(o.seed ?? 1),
    difficulty: "regular",
    forced: {},
    deck: (o.deck ?? STARTER).map((k) => ({ card: cardId(k), upgraded: false, tier: 0 })),
    hp: 70,
    gold: 99,
    relics: [],
    flags: [],
  });
  run.act = act;
  run.map = roadMap(act, row, o.seed ?? 1);
  run.day = row === null ? 1 : row + 2;
  const behind = row === null ? [] : run.map.stops.filter((s) => s.row <= row - (o.won === false ? 1 : 0));
  run.closed = [...new Set(behind.flatMap((s) => (s.case === null ? [] : [s.case])))];
  run.mech = { ...run.mech, [DEBT]: (o.debt ?? debtRunInit(game, run)) as unknown as Json };
  return { schema: SCHEMA, contentHash: contentHash(game.content), run, screen: { screen: "board" } };
}

const menu = (game: Game, s: GameState) => hubOffers(game, s.run).map((h) => h.offer);
const payloads = (game: Game, s: GameState) => menu(game, s).map((o) => o.payload);
const giftsListed = (game: Game, s: GameState) => menu(game, s).filter((o) => o.payload !== WALK_ON);
const debtRunOf = (s: GameState): DebtRun => debtRunIn(s.run);

/** Takes one listed act between fights; the state after it. */
function take(game: Game, s: GameState, payload: string): GameState {
  const l = legalAction(game, s, `mech:${DEBT}:${payload}`);
  if (l === null) throw new Error(`the board lists no ${payload}`);
  const r = step(game, s, l.action);
  if (!r.ok) throw new Error(`${payload} was refused: ${r.rejected.reason}`);
  return r.state;
}

/** The game with the debt's hub swapped for a planted one. */
const withHub = (game: Game, hub: HubActs<DebtRun>): Game => ({
  ...game,
  rules: { ...game.rules, mechanics: { ...game.rules.mechanics, risk: { ...(debt as unknown as Mechanic), hub: hub as unknown as HubActs } } },
});

/** The first seed whose Rest shows these gifts. */
function seedShowing(game: Game, want: readonly Gift[], row = REST): number {
  for (let n = 1; n < 500; n++) {
    const s = boardAt(game, row, { seed: n });
    const shown = shownAt(game, s.run, debtRunOf(s), offerPlace(game, s.run)!);
    if (want.every((g) => shown.includes(g))) return n;
  }
  throw new Error(`no seed shows ${want.join(", ")}`);
}

// ---- the examples ------------------------------------------------------------------------------------------------------

/**
 * Promise 25: the offer stands at Act 1's stash (its first fight won) with one gift and Walk on, and at a Rest with
 * two gifts and Walk on, and nowhere else; each gift says what it gives and that it is a debt.
 */
function offerStandsOnlyThere(game: Game): void {
  for (let row = 0; row < ROAD.length; row++) {
    const s = boardAt(game, row);
    const gifts = giftsListed(game, s);
    const want = row === STASH ? 1 : ROAD[row] === "rest" ? 2 : 0;
    expect(gifts, `${ROAD[row]} at row ${row}`).toHaveLength(want);
    expect(payloads(game, s).includes(WALK_ON), `${ROAD[row]} at row ${row}`).toBe(want > 0);
    for (const g of gifts) {
      expect(g.price).toBe(GIFT_PRICE);
      expect(g.gives).toBe(`${giftGives(game, g.payload.slice("take:".length) as Gift)} ${debtCost(game, s.run, 0)}`);
    }
  }
  // Not before the first fight is won, not before the first row, not at the boss, and no stash in a later act.
  expect(menu(game, boardAt(game, STASH, { won: false }))).toEqual([]);
  expect(menu(game, boardAt(game, null))).toEqual([]);
  expect(menu(game, boardAt(game, ROAD.length))).toEqual([]);
  expect(menu(game, boardAt(game, STASH, { act: 2 }))).toEqual([]);
  expect(giftsListed(game, boardAt(game, REST, { act: 2 }))).toHaveLength(2);
}

/**
 * Promise 29: the offer always lists Walk on; any number of the gifts shown may be taken, one after the other, each
 * leaving the menu; Walk on, or the last gift taken, empties it.
 */
function walkOnAndAnyNumber(game: Game): void {
  for (const row of [STASH, REST, LAST_REST]) {
    let s = boardAt(game, row);
    const gifts = giftsListed(game, s).map((o) => o.payload);
    for (const g of gifts) {
      expect(payloads(game, s)).toContain(WALK_ON);
      s = take(game, s, g);
      expect(payloads(game, s)).not.toContain(g);
    }
    expect(menu(game, s)).toEqual([]);
    expect(debtRunOf(s).owed.map((d) => `take:${d.gift}`)).toEqual(gifts);
    const walked = take(game, boardAt(game, row), WALK_ON);
    expect(menu(game, walked)).toEqual([]);
    expect(debtRunOf(walked).owed).toEqual([]);
  }
}

/** Promise 13: taking a gift takes nothing: her health, coin and deck are as they were, and it is a debt. */
function nothingTakenAtTheGift(game: Game): void {
  const s = boardAt(game, REST);
  for (const g of giftsListed(game, s)) {
    const after = take(game, s, g.payload);
    expect(after.run.hp).toBe(s.run.hp);
    expect(after.run.maxHp).toBe(s.run.maxHp);
    expect(after.run.gold).toBe(s.run.gold);
    expect(after.run.deck).toEqual(s.run.deck);
    expect(after.run.relics).toEqual(s.run.relics);
    expect(debtRunOf(after).owed).toEqual([{ id: 1, gift: g.payload.slice("take:".length), from: "rest" }]);
  }
}

describe("the gods' offer", () => {
  it("promise 25: the gods' offer stands only at Act 1's stash and at a Rest, and says what it gives and that it is a debt", () => {
    offerStandsOnlyThere(game3);
  });

  it("break: a menu listed on a plain stop, caught by promise 25", () => {
    const everywhere = withHub(game3, { ...debtHub, menu: (g, run, r) => debtHub.menu(g, { ...run, map: { ...run.map!, at: stopId(REST, 0) } }, r) });
    expect(() => offerStandsOnlyThere(everywhere)).toThrow();
  });

  it("promise 29: the offer always lists Walk on, any number of the gifts shown may be taken, and the menu lists nothing once it is ended", () => {
    walkOnAndAnyNumber(game3);
    walkOnAndAnyNumber(tuned({ offer: "always" }));
    walkOnAndAnyNumber(tuned({ offer: "never" }));
  });

  it("break: a menu with no Walk on, caught by promise 29", () => {
    const noWay = withHub(game3, { ...debtHub, menu: (g, run, r) => debtHub.menu(g, run, r).filter((o) => o.payload !== WALK_ON) });
    expect(() => walkOnAndAnyNumber(noWay)).toThrow();
  });

  it("promise 13: a gift works from the moment it is taken and is a debt; nothing is taken at the gift, and it can always be refused", () => {
    nothingTakenAtTheGift(game3);
    // Luck and Nerve taken at a Rest work in the next fight's first turn: a card more, and Nerve's Block.
    const n = seedShowing(game3, ["luck", "nerve"]);
    const plain = nextFight(game3, boardAt(game3, REST, { seed: n }), FX.rail);
    const took = nextFight(game3, take(game3, take(game3, boardAt(game3, REST, { seed: n }), "take:luck"), "take:nerve"), FX.rail);
    const hand = (s: GameState) => read(game3, s).enc.piles.hand.length;
    expect(hand(took)).toBe(hand(plain) + 1);
    expect(read(game3, took).enc.player.block).toBe(read(game3, plain).enc.player.block + 2);
    expect(debtIn(game3, took).owed.map((d) => d.gift)).toEqual(["luck", "nerve"]);
  });

  it("break: an apply that takes health, caught by promise 13", () => {
    const takes = withHub(game3, {
      ...debtHub,
      apply: (sim, r, payload) => {
        sim.state.run.hp -= 5;
        return debtHub.apply(sim, r, payload);
      },
    });
    expect(() => nothingTakenAtTheGift(takes)).toThrow();
  });

  it("promise 29: with the weighing, a starter deck at the last Rest lists Walk on first, and a deck holding a 540, a 360, a Wind Up and two Kickflips that owes nothing lists a gift first", () => {
    expect(payloads(game3, boardAt(game3, LAST_REST))[0]).toBe(WALK_ON);
    // T5 r2: the weighing stands a Bailiff the turns the deck needs to fell him (weigh.ts `landsATurn`), so the spin
    // deck is one that lands his health in a turn and a little more: two Kickflips beside its spin.
    const spin: CardKey[] = [...STARTER, "five_forty", "three_sixty", "wind_up", "kickflip", "kickflip"];
    expect(payloads(game3, boardAt(game3, LAST_REST, { deck: spin }))[0]).toMatch(/^take:/);
    // The other arms order it by their rule: every gift before Walk on, or Walk on first.
    expect(payloads(tuned({ offer: "always" }), boardAt(tuned({ offer: "always" }), LAST_REST)).at(-1)).toBe(WALK_ON);
    expect(payloads(tuned({ offer: "never" }), boardAt(tuned({ offer: "never" }), LAST_REST, { deck: spin }))[0]).toBe(WALK_ON);
  });

  it("promise 29: the run policy plays the menu: always takes every gift shown and never takes none", () => {
    const answer = (game: Game, s0: GameState): DebtRun => {
      const bot = makeBot(game, { bot: "t2" });
      let s = s0;
      for (let k = 0; k < 8 && menu(game, s).length > 0; k++) {
        const d = bot.decide(observe(game, s), publicModel(game, s));
        const l = legalAction(game, s, d.key);
        if (l === null || l.action.t !== "mech") break;
        const r = step(game, s, l.action);
        if (!r.ok) throw new Error(r.rejected.reason);
        s = r.state;
      }
      return debtRunOf(s);
    };
    const always = tuned({ offer: "always" });
    expect(answer(always, boardAt(always, REST)).owed).toHaveLength(2);
    const never = tuned({ offer: "never" });
    expect(answer(never, boardAt(never, REST)).owed).toHaveLength(0);
    expect(answer(never, boardAt(never, REST)).offers).toEqual([{ act: 1, shown: 2, taken: 0 }]);
    // The weighing: the starter walks on at the last Rest; the spin deck takes what the weighing lists first.
    expect(answer(game3, boardAt(game3, LAST_REST)).owed).toHaveLength(0);
    expect(answer(game3, boardAt(game3, LAST_REST, { deck: [...STARTER, "five_forty", "three_sixty", "wind_up", "kickflip", "kickflip"] })).owed.length).toBeGreaterThan(0);
  });

  it("draws the gifts shown by the act's map the run's seed laid, the act and the stop, from those she does not hold, the same for every arm", () => {
    const s = boardAt(game3, REST, { seed: 7 });
    const place = offerPlace(game3, s.run)!;
    const shown = shownAt(game3, s.run, debtRunOf(s), place);
    expect(shown).toHaveLength(2);
    for (const offer of ["always", "never", "weighed"] as const) {
      const g = tuned({ offer });
      expect(new Set(giftsListed(g, boardAt(g, REST, { seed: 7 })).map((o) => o.payload))).toEqual(new Set(shown.map((x) => `take:${x}`)));
    }
    // A gift she holds is never shown again.
    const holding = boardAt(game3, REST, { seed: 7, debt: { ...debtRunInit(game3, s.run), owed: [{ id: 1, gift: shown[0]!, from: "stash" }], nextId: 2 } });
    expect(shownAt(game3, holding.run, debtRunOf(holding), place)).not.toContain(shown[0]);
    // Over seeds, each of the five is shown.
    const seen = new Set<Gift>();
    for (let n = 1; n <= 30; n++) for (const g of shownAt(game3, boardAt(game3, REST, { seed: n }).run, debtRunInit(game3, s.run), place)) seen.add(g);
    expect([...seen].sort()).toEqual([...GIFTS].sort());
  });

  it("shows a searching player's public samples the gifts the truth shows, so the lookahead may take the gift the menu lists (LN345)", () => {
    // The samples draw the run's seed again (core public-sample.ts); the gifts shown were drawn from it, and the
    // lookahead's rollout of a listed gift was refused on every sample that showed others.
    for (const n of [1, 2, 3, 4, 5, 6]) {
      const s = boardAt(game3, REST, { seed: n });
      const model = publicModel(game3, s);
      for (const k of [0, 1, 2]) expect(payloads(game3, model.sample(k)), `seed ${n}, sample ${k}`).toEqual(payloads(game3, s));
    }
    const lookahead = makeBot(game3, { bot: "p4", lookahead: { kinds: ["hub"] } });
    const s = boardAt(game3, REST, { seed: 2 });
    const d = lookahead.decide(observe(game3, s), publicModel(game3, s));
    expect(payloads(game3, s).map((p) => `mech:${DEBT}:${p}`)).toContain(d.key);
  });

  it("LN318: under the unasked arm the gods give the first gift shown, with no offer: one act, no Walk on, a debt from the gods' own hand", () => {
    const g = tuned({ offer: "unasked" });
    for (const row of [STASH, REST]) {
      const s = boardAt(g, row);
      expect(menu(g, s)).toHaveLength(1);
      expect(payloads(g, s)).not.toContain(WALK_ON);
      const after = take(g, s, payloads(g, s)[0]!);
      expect(menu(g, after)).toEqual([]);
      expect(debtRunOf(after).owed[0]!.from).toBe("unasked");
      expect(debtRunOf(after).offers).toEqual([{ act: 1, shown: 1, taken: 1 }]);
    }
  });

  // The T4 verifier's finding 19 (2026-12-13): the gift was an act like any other, and a person who went on to the next
  // stop never owed it. Given, it is all the board offers until she has it.
  it("LN318, LN319: under the unasked arm the board offers nothing but the gods' gift until she has it, so no way on walks past it", () => {
    const g = tuned({ offer: "unasked" });
    const legal = (s: GameState) => observe(g, s).legal.map((l) => l.key);
    for (const row of [STASH, REST]) {
      const s = boardAt(g, row);
      expect(menu(g, s).every((o) => o.forced === true)).toBe(true);
      expect(legal(s), `row ${row}`).toEqual([`mech:${DEBT}:${payloads(g, s)[0]!}`]);
      const after = take(g, s, payloads(g, s)[0]!);
      expect(legal(after).length).toBeGreaterThan(0);
      expect(legal(after).some((k) => k.startsWith(`mech:${DEBT}:`))).toBe(false);
    }
    // The weighed offer gives nothing: its gifts and Walk on stand beside the ways on.
    const w = boardAt(game3, REST);
    expect(menu(game3, w).some((o) => o.forced === true)).toBe(false);
    expect(observe(game3, w).legal.some((l) => !l.key.startsWith(`mech:${DEBT}:`))).toBe(true);
  });

  it("keeps each offer's answer for the measures: an ended one as it ends, and one left open as the next fight closes", () => {
    const s = take(game3, take(game3, boardAt(game3, REST), giftsListed(game3, boardAt(game3, REST))[0]!.payload), WALK_ON);
    expect(debtRunOf(s).offers).toEqual([{ act: 1, shown: 2, taken: 1 }]);
    // One gift taken and the offer left open: the fight after it answers it as it stood, and the next Rest is fresh.
    const left = take(game3, boardAt(game3, REST), giftsListed(game3, boardAt(game3, REST))[0]!.payload);
    const fight = nextFight(game3, left, FX.rail);
    const closed = debtRunClose(read(game3, fight), debtIn(game3, fight), debtRunOf(left));
    expect(closed.offer).toBeNull();
    expect(closed.offers).toEqual([{ act: 1, shown: 2, taken: 1 }]);
  });

  it("says what she owes beside the coin: 'debts: 2' between fights and the fight's own count in a fight, nothing while she owes none", () => {
    const s = take(game3, take(game3, boardAt(game3, REST, { seed: seedShowing(game3, ["luck", "nerve"]) }), "take:luck"), "take:nerve");
    expect(debtCarried(game3, debtRunOf(s))).toBe("debts: 2");
    expect(debtCarried(game3, debtRunInit(game3, s.run))).toBeNull();
    const fight = nextFight(game3, s, FX.rail);
    const d: DebtState = { ...debtIn(game3, fight), owed: debtIn(game3, fight).owed.slice(1) };
    expect(debtCarried(game3, debtRunOf(s), { es: read(game3, fight), s: d })).toBe("debts: 1");
  });

  it("names each gift by the story's word and says what it gives at the sizes the game plays", () => {
    expect(GIFTS.map((g) => GIFT_NAME[g])).toEqual(["Speed", "Air", "Grip", "Nerve", "Luck"]);
    expect(giftGives(game3, "speed")).toBe("1 more energy on a turn after your line rode through their turn.");
    expect(giftGives(game3, "grip")).toBe("Every new line starts with 1 Hold, and a hit that spends a Hold is a third less.");
    const r1 = tuned({ gifts: "round1" });
    expect(giftGives(r1, "speed")).toBe("1 more energy every turn.");
    expect(giftGives(r1, "nerve")).toBe("5 Block at the start of each turn.");
    expect(giftGives(r1, "air")).toBe("A riding line's spin does not unwind.");
  });
});

// ---- the pack's own maps ------------------------------------------------------------------------------------------------

/** The probe pack, loaded where a test plays it, so the fixture's examples above run whatever state the pack is in. */
const loadPack = async (): Promise<Game> => (await import("../content/index.ts")).game;

describe("the gods' offer on the pack's maps", () => {
  it("promise 25: on every act's map of the pack, the offer stands at Act 1's stash and at every Rest, and nowhere else", async () => {
    const pack = await loadPack();
    for (const n of [1, 2, 3, 4, 5]) {
      const start = newRun(pack, { seed: seed(n), difficulty: "regular" });
      for (const a of pack.content.acts) {
        const run: RunState = { ...start.run, act: a.act };
        const map = makeMap(pack, run, a.act);
        for (const stop of map.stops) {
          const here: RunState = { ...run, map: { ...map, at: stop.id }, closed: stop.case === null ? [] : [stop.case], mech: { [DEBT]: debtRunInit(pack, run) as unknown as Json } };
          const kind = pack.content.map!.kinds[stop.kind]?.does;
          const rest = kind?.does === "either" && kind.of.includes("rest");
          const stash = a.act === pack.content.acts[0].act && stop.row === 0;
          const gifts = hubOffers(pack, here).filter((h) => h.offer.payload !== WALK_ON);
          expect(gifts.length, `seed ${n}, act ${a.act}, ${stop.id} (${stop.kind})`).toBe(rest ? 2 : stash ? 1 : 0);
        }
        // Every act's map has a Rest before its boss.
        const last = rowOf(map, map.stops.find((s) => s.kind === LAST_STOP)!.row - 1);
        expect(last.every((s) => s.kind === "rest")).toBe(true);
      }
    }
  });
});

// ---- whole runs: what the harness's players answer (LN323, LN345) ------------------------------------------------------

/** One run of the pack played by a player to its end; every offer it answered, by act. */
function offersOfRun(pack: Game, spec: Parameters<typeof makeBot>[1], n: number): DebtRun["offers"] {
  const bot = makeBot(pack, spec);
  let s = newRun(pack, { seed: seed(n), difficulty: "regular" });
  for (let k = 0; k < 40_000 && s.screen.screen !== "over"; k++) {
    const d = bot.decide(observe(pack, s), publicModel(pack, s));
    const l = legalAction(pack, s, d.key);
    if (l === null) throw new Error(`seed ${n}: ${d.key} is not legal`);
    const r = step(pack, s, l.action);
    if (!r.ok) throw new Error(`seed ${n}: ${d.key} was refused`);
    s = r.state;
  }
  return debtRunIn(s.run).offers;
}

/** The share of gifts shown that were left, by act and in all. */
function refusing(offers: DebtRun["offers"]): { readonly all: number; readonly byAct: Readonly<Record<number, string>> } {
  const shown = (xs: DebtRun["offers"]) => xs.reduce((a, o) => a + o.shown, 0);
  const taken = (xs: DebtRun["offers"]) => xs.reduce((a, o) => a + o.taken, 0);
  const byAct: Record<number, string> = {};
  for (const act of [...new Set(offers.map((o) => o.act))].sort()) {
    const xs = offers.filter((o) => o.act === act);
    byAct[act] = `${shown(xs) - taken(xs)} of ${shown(xs)} left`;
  }
  return { all: shown(offers) === 0 ? NaN : 1 - taken(offers) / shown(offers), byAct };
}

describe("what the harness's players answer, over whole runs", () => {
  it("promise 29: over 20 dev seeds the run policy and the lookahead each take fewer gifts than they are shown and more than none (LN323, LN345)", { tags: ["sweep"], timeout: 3_600_000 }, async () => {
    const pack = await loadPack();
    const seeds = Array.from({ length: 20 }, (_, i) => 1000 + i);
    for (const [name, spec] of [
      ["the run policy", { bot: "t2" }],
      ["the lookahead", { bot: "p4", lookahead: { kinds: ["hub"] } }],
    ] as const) {
      const offers = seeds.flatMap((n) => offersOfRun(pack, spec as Parameters<typeof makeBot>[1], n));
      const shown = offers.reduce((a, o) => a + o.shown, 0);
      const taken = offers.reduce((a, o) => a + o.taken, 0);
      const r = refusing(offers);
      console.log(`${name}: ${offers.length} offers, ${taken} of ${shown} gifts taken; refusing share ${r.all.toFixed(2)}; by act ${JSON.stringify(r.byAct)}`);
      expect(taken, name).toBeGreaterThan(0);
      expect(taken, name).toBeLessThan(shown);
    }
  });

  it("promise 29's sample: the run policy answers Act 1's stash in a run of the pack and leaves the board for its next fight", async () => {
    const pack = await loadPack();
    const bot = makeBot(pack, { bot: "greedy" });
    let s = newRun(pack, { seed: seed(1001), difficulty: "regular" });
    let sawOffer = false;
    for (let k = 0; k < 5_000 && s.screen.screen !== "over" && debtRunIn(s.run).offers.length === 0; k++) {
      if (hubOffers(pack, s.run).length > 0) sawOffer = true;
      const d = bot.decide(observe(pack, s), publicModel(pack, s));
      const r = step(pack, s, legalAction(pack, s, d.key)!.action);
      if (!r.ok) throw new Error(`${d.key} was refused`);
      s = r.state;
    }
    expect(sawOffer).toBe(true);
    expect(debtRunIn(s.run).offers).toHaveLength(1);
    expect(debtRunIn(s.run).offers[0]!.shown).toBe(1);
  });
});
