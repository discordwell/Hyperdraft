// The gods' offer between fights (unit debt-hub; mechanics/debt/hub.ts; synthesis 2.7; promises 24, 33; LN317
// to LN327, LN345, LN594, LN597, LN612): where it stands, what it lists and in which order, what taking a blessing
// and walking on do, and what the harness's players answer. Each promise's example is a function of
// the game it plays, so its break runs the same example on a planted copy of the debt and sees it fail.

import { describe, expect, it } from "vitest";
import type { ActNo, Game, GameState, HubActs, Json, MapState, MapStop, Mechanic, RunState, StopKind } from "../../../packages/core/src/index.ts";
import { LAST_STOP, SCHEMA, cardId, caseId, contentHash, hubOffers, initialRun, legalAction, makeMap, newRun, observe, rowOf, seed, step, stopId } from "../../../packages/core/src/index.ts";
import { makeBot, publicModel, runChoice } from "../../../packages/sim/src/index.ts";
import { gods } from "../bible/story.ts";
import { FIRST_OFFER_SCENE, STARTER } from "../content/keys.ts";
import { blessingDef, blessingsOf } from "../mechanics/debt/blessings.ts";
import type { Answer } from "../mechanics/debt/hub.ts";
import { WALK_ON, answerPassed, debtHub, offerPlace, placesLeft, shownAt } from "../mechanics/debt/hub.ts";
import { debt } from "../mechanics/debt/index.ts";
import { PUMP_ACT } from "../mechanics/debt/price.ts";
import { debtRunInit } from "../mechanics/debt/run.ts";
import { DEBT_TUNING } from "../mechanics/debt/tuning.ts";
import { askWords } from "../mechanics/feats.ts";
import { weighBlessing } from "../mechanics/debt/weigh.ts";
import type { BlessingId, DebtRun, DebtTuning } from "../mechanics/types.ts";
import { BLESSINGS, DEBT, LINE } from "../mechanics/types.ts";
import { act, debtIn, debtRunIn, flat, nextFight, read } from "./helpers/fight.ts";
import { FX, failsAsExample, fixture, withContent, withTuning } from "./helpers/fixture.ts";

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
/** The fight whose stop is Act 1's stash, its second; a later act's is its first. */
const STASH = 1;
const LATER_STASH = 0;
const REST = 5;
const LAST_REST = 10;
/** The fights a plain stop of the road may hold; a road's variant picks one for each, as the run's seed lays a map. */
const PLAIN = [FX.rail, FX.carry, FX.floor] as const;

/** The fixture of three acts, travelled on a map. */
const onMap = (game: Game): Game =>
  withContent((c) => ({ ...c, map: { kinds: KINDS, last: { word: "Boss" }, rows: ROAD.length, width: [1, 1], spacing: { through: { 0: "first" } } }, acts: [c.acts[0], { ...c.acts[0], act: 2 }, { ...c.acts[0], act: 3 }] }), game);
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

type At = { readonly act?: ActNo; readonly deck?: readonly string[]; readonly seed?: number; readonly debt?: DebtRun; readonly won?: boolean };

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
const takes = (game: Game, s: GameState) => menu(game, s).filter((o) => o.payload.startsWith("take:"));
const debtRunOf = (s: GameState): DebtRun => debtRunIn(s.run);
const idOf = (payload: string): BlessingId => payload.slice("take:".length) as BlessingId;

/** Takes one listed act between fights; the state after it. */
function take(game: Game, s: GameState, payload: string): GameState {
  const l = legalAction(game, s, `mech:${DEBT}:${payload}`);
  if (l === null) throw new Error(`the board lists no ${payload}`);
  const r = step(game, s, l.action);
  if (!r.ok) throw new Error(`${payload} was refused: ${r.rejected.reason}`);
  return r.state;
}

/** The stop of the second fight a run of the pack has won in this act. */
const secondFight = (run: RunState): string => run.map!.taken.filter((id) => {
  const s = run.map!.stops.find((x) => x.id === id)!;
  const kase = s.case ?? run.map!.dealt?.[s.id];
  return kase != null && run.closed.includes(kase);
})[1]!;

/** The run's debt state carried to another stop of the same act or a later one. */
const carried = (s: GameState): DebtRun => debtRunOf(s);

/** The game with the debt's hub swapped for a planted one. */
const withHub = (game: Game, hub: HubActs<DebtRun>): Game => ({
  ...game,
  rules: { ...game.rules, mechanics: { ...game.rules.mechanics, risk: { ...(debt as unknown as Mechanic), hub: hub as unknown as HubActs } } },
});

/** Decks: the starter and a deep spin package, which pays the Carver's feat; the starter alone pays none. */
const SPIN = [...STARTER, "five_forty", "five_forty", "three_sixty", "three_sixty", "nine_hundred", "frontside_180", "kick_turn", "carve"];

// ---- the examples ------------------------------------------------------------------------------------------------------

/**
 * Promise 24, where: the offer stands at Act 1's stash (its second fight won) and at every Rest, two blessings she does
 * not hold and Walk on, and nowhere else; each says its god's debt and what it gives.
 */
function offerStandsOnlyThere(game: Game): void {
  const t = DEBT_TUNING;
  const twelve = new Set(blessingsOf(t).map((b) => b.id));
  for (let row = 0; row < ROAD.length; row++) {
    const s = boardAt(game, row);
    const listed = takes(game, s);
    const want = row === STASH || ROAD[row] === "rest" ? t.shown : 0;
    expect(listed, `${ROAD[row]} at row ${row}`).toHaveLength(want);
    expect(payloads(game, s).includes(WALK_ON), `${ROAD[row]} at row ${row}`).toBe(want > 0);
    for (const o of listed) {
      const def = blessingDef(idOf(o.payload));
      expect(twelve.has(def.id)).toBe(true);
      expect(o.name).toBe(def.name);
      // The price is on it: the feat his god asks here, and the Bailiff who comes until it is landed.
      expect(o.price).toContain(askWords(def.god, 1));
      expect(o.price).toContain(`Until then ${gods[def.god].name}'s Bailiff is in every fight`);
      expect(o.gives).toBe(def.says);
    }
  }
  // Not before the second fight is won, not before the first row, not at the boss; in a later act after its first.
  expect(menu(game, boardAt(game, STASH, { won: false }))).toEqual([]);
  expect(menu(game, boardAt(game, null))).toEqual([]);
  expect(menu(game, boardAt(game, ROAD.length))).toEqual([]);
  expect(takes(game, boardAt(game, LATER_STASH, { act: 2 }))).toHaveLength(t.shown);
  expect(takes(game, boardAt(game, REST, { act: 2 }))).toHaveLength(t.shown);
}

/**
 * Promise 24, how many (LN612, the owner's number: two an act, eight a run): both shown may be taken, one after the
 * other; a third is never listed in the same act, and the act's Rest has no offer; the next act lists two again; and the run's places bound it.
 */
function twoAnActEightARun(game: Game): void {
  let s = boardAt(game, STASH);
  const shown = takes(game, s).map((o) => o.payload);
  expect(shown).toHaveLength(2);
  for (const p of shown) {
    expect(payloads(game, s)).toContain(WALK_ON);
    s = take(game, s, p);
    expect(payloads(game, s)).not.toContain(p);
  }
  expect(menu(game, s)).toEqual([]);
  expect(debtRunOf(s).owed.map((d) => `take:${d.blessing}`)).toEqual(shown);
  // Act 1's places are full: its Rest offers nothing.
  expect(menu(game, boardAt(game, REST, { debt: carried(s) }))).toEqual([]);
  // Act 2 lists two again.
  expect(takes(game, boardAt(game, REST, { act: 2, debt: carried(s) }))).toHaveLength(2);
}

/** Promise 24, refusing: Walk on is listed beside what is shown and ends the offer; moving on refuses too (LN594, LN597). */
function walkOnAndMovingOn(game: Game): void {
  for (const row of [STASH, REST, LAST_REST]) {
    const s = boardAt(game, row);
    expect(payloads(game, s).at(takes(game, s).length)).toBe(WALK_ON);
    const walked = take(game, s, WALK_ON);
    expect(menu(game, walked)).toEqual([]);
    expect(debtRunOf(walked).owed).toEqual([]);
    expect(debtRunOf(walked).offers).toEqual([{ act: 1, at: row === STASH ? "stash" : "rest", stop: stopId(row, 0), shown: 2, taken: 0 }]);
  }
  // At the stop after a Rest the offer is gone, and the fight there answers it as refused.
  const next = boardAt(game, REST + 1);
  expect(menu(game, next)).toEqual([]);
  expect(answerPassed(game, next.run, debtRunOf(next)).offers).toEqual([{ act: 1, at: "rest", stop: stopId(REST, 0), shown: 2, taken: 0 }]);
}

/**
 * Promise 24, the cost (LN262): a blessing taken is a debt to its god that costs her later. Nothing is taken at the
 * offer: her health, most health, coin, deck and parts are as they were, less what the blessing itself gives; in her
 * next fight its god's Bailiff stands.
 */
function aDebtThatCostsLater(game: Game): void {
  const s = boardAt(game, REST);
  for (const o of takes(game, s)) {
    const after = take(game, s, o.payload);
    const more = idOf(o.payload) === "regrowth" ? DEBT_TUNING.blessings.regrowth!["maxHp"]! : 0;
    expect([after.run.hp, after.run.maxHp, after.run.gold]).toEqual([s.run.hp + more, s.run.maxHp + more, s.run.gold]);
    expect(after.run.deck).toEqual(s.run.deck);
    expect(after.run.relics).toEqual(s.run.relics);
    const def = blessingDef(idOf(o.payload));
    expect(debtRunOf(after).owed).toEqual([{ id: 1, god: def.god, blessing: def.id, act: 1, from: "rest" }]);
    expect(debtRunOf(after).blessings).toEqual([{ id: def.id, god: def.god, act: 1, debt: 1 }]);
    const fight = nextFight(game, after, FX.rail);
    expect(debtIn(game, fight).standing.map((b) => [b.debt, b.god])).toEqual([[1, def.god]]);
    const enemies = read(game, fight).enc.enemies.map((e) => e.uid as number);
    expect(enemies).toContain(debtIn(game, fight).standing[0]!.uid);
  }
}

describe("the gods' offer", () => {
  it("promise 24: the gods' offer stands at Act 1's stash and at a Rest, two blessings she does not hold, each a debt to its god", () => {
    offerStandsOnlyThere(game3);
  });

  it("break: an offer listed on a plain stop, caught by promise 24", () => {
    const everywhere = withHub(game3, { ...debtHub, menu: (g, run, r, at) => debtHub.menu(g, { ...run, map: { ...run.map!, at: stopId(REST, 0) } }, r, at) });
    failsAsExample(() => offerStandsOnlyThere(everywhere));
  });

  it("promise 24: she may take any of those shown, two an act and eight a run at most", () => {
    twoAnActEightARun(game3);
    // The run's places: with three a run, the second act's Rest lets one more be taken and then lists none.
    const three = tuned({ perRun: 3 });
    let s = boardAt(three, STASH);
    for (const o of takes(three, s)) s = take(three, s, o.payload);
    let rest = boardAt(three, REST, { act: 2, debt: carried(s) });
    expect(placesLeft(three, rest.run, debtRunOf(rest))).toBe(1);
    rest = take(three, rest, takes(three, rest)[0]!.payload);
    expect(takes(three, rest)).toEqual([]);
    expect(debtRunOf(rest).blessings).toHaveLength(3);
  });

  it("break: a third blessing listed in an act, caught by promise 24", () => {
    const greedy = withHub(game3, { ...debtHub, menu: (g, run, r, at) => debtHub.menu(g, run, r === null ? r : { ...r, blessings: r.blessings.filter((b) => b.act !== run.act) }, at) });
    failsAsExample(() => twoAnActEightARun(greedy));
  });

  it("promise 24: Walk on is always listed beside what is shown and ends the offer, and moving on refuses", () => {
    walkOnAndMovingOn(game3);
  });

  it("promise 24 (LN262): each blessing taken is a debt to its god that costs her later: nothing is taken at the offer, and his Bailiff is in her next fight", () => {
    aDebtThatCostsLater(game3);
  });

  it("promise 47: a blessing taken is kept: no act at this offer or a later one hands it back", () => {
    const after = take(game3, boardAt(game3, STASH), takes(game3, boardAt(game3, STASH))[0]!.payload);
    const held = debtRunOf(after).blessings.map((b) => b.id);
    for (const s of [after, boardAt(game3, REST, { debt: carried(after) }), boardAt(game3, REST, { act: 2, debt: carried(after) })])
      for (const o of takes(game3, s)) expect(debtRunOf(take(game3, s, o.payload)).blessings.map((b) => b.id)).toEqual([...held, idOf(o.payload)]);
    expect(payloads(game3, after).every((p) => p === WALK_ON || p.startsWith("take:"))).toBe(true);
  });

  // The first build where a gift works at once (22 Dec 2026) raised it as the debt was paid, where nothing ever ran again.
  it("Regrowth raises her most health the moment she takes it, once", () => {
    const { maxHp } = DEBT_TUNING.blessings.regrowth!;
    const s = Array.from({ length: 60 }, (_, n) => boardAt(game3, REST, { seed: n + 1 })).find((x) => payloads(game3, x).includes("take:regrowth"))!;
    const after = take(game3, s, "take:regrowth");
    expect([after.run.maxHp, after.run.hp]).toEqual([s.run.maxHp + maxHp!, s.run.hp + maxHp!]);
    const fight = nextFight(game3, after, FX.rail);
    expect(fight.run.maxHp).toBe(after.run.maxHp);
  });

  it("break: an offer's apply that writes the line's state, caught by mechanic.contract (it takes every listed act under the engine's L62 comparison)", () => {
    const sly = withHub(game3, {
      ...debtHub,
      apply: (sim, r, payload) => {
        sim.state.run.mech = { ...sim.state.run.mech, [LINE]: { taken: payload } as unknown as Json };
        return debtHub.apply(sim, r, payload);
      },
    });
    const s = boardAt(sly, REST);
    expect(() => take(sly, s, takes(sly, s)[0]!.payload)).toThrow(/^L62: the risk module debt wrote the defining module line's state in hub\.apply/);
  });

  it("promise 24: the pump room, Act 4's Rest, is an offer place of its own", () => {
    const s = boardAt(game3, REST, { act: 4 as ActNo });
    expect(offerPlace(game3, s.run)).toEqual({ at: "pump", stop: stopId(REST, 0) });
    expect(takes(game3, s)).toHaveLength(DEBT_TUNING.shown);
  });

  // 2026-12-24, a person's whole evening on Hard: a debt there is a Bailiff of 600 in the last fight. "It cannot tempt anybody."
  it("at the pump room a blessing takes health there and then and is no debt, unless she can still hold all of a run's", () => {
    const { atOnce, perRun, perAct } = DEBT_TUNING, act4 = 4 as ActNo;
    const holding = (n: number): DebtRun => ({ ...debtRunInit(game3, boardAt(game3, REST).run), blessings: BLESSINGS.slice(0, n).map((id, i) => ({ id, god: blessingDef(id).god, act: 1 + Math.floor(i / perAct), debt: i + 1 })), nextId: n + 1 });
    const both = (n: number): readonly GameState[] => {
      const s = boardAt(game3, REST, { act: act4, debt: holding(n) }), one = take(game3, s, takes(game3, s)[0]!.payload);
      return [s, one, take(game3, one, takes(game3, one)[0]!.payload)];
    };
    for (const n of [0, perRun - perAct - 1]) {
      const seen = both(n), [s, , end] = seen;
      expect(seen.map((x) => x.run.hp), `${n} held`).toEqual([0, 1, 2].map((k) => s!.run.hp - k * atOnce.hp));
      expect([debtRunOf(end!).owed, debtRunOf(end!).blessings.length]).toEqual([[], n + 2]);
      for (const o of takes(game3, s!)) expect(o.price).toContain(`${atOnce.hp} health`);
    }
    // Eight of them, free and clear, are what the secret ending is for: they are owed for (LN614).
    const [s, , end] = both(perRun - perAct);
    expect(end!.run.hp).toBe(s!.run.hp);
    expect(debtRunOf(end!).owed.map((d) => d.from)).toEqual(["pump", "pump"]);
  });

  it("there, never health for health, and nothing she has not the health for", () => {
    const act4 = 4 as ActNo, shown = new Set(Array.from({ length: 240 }, (_, n) => takes(game3, boardAt(game3, REST, { act: act4, seed: n + 1 })).map((o) => idOf(o.payload))).flat());
    expect([...shown].sort()).toEqual(BLESSINGS.filter((id) => id !== "regrowth").sort());
    const s = boardAt(game3, REST, { act: act4 }), at = (hp: number) => menu(game3, { ...s, run: { ...s.run, hp } });
    expect([at(DEBT_TUNING.atOnce.hp), at(DEBT_TUNING.atOnce.hp + 1).length]).toEqual([[], 3]);
  });

  it("the pump room's two follow the fights the run has won: Act 4's one road showed the same two in every run (found 2026-12-22)", () => {
    const s = boardAt(game3, REST, { act: 4 as ActNo });
    const wins = Object.values(game3.content.cases).slice(0, 12).map((c) => c.id);
    const shown = wins.map((c) => takes(game3, { ...s, run: { ...s.run, closed: [c] } }).map((o) => o.payload).sort().join());
    expect(new Set(shown).size).toBeGreaterThan(3);
  });

  it("promise 33: the gods' offer after a fight stands on the map alone, never on a reward screen, the run's first selection included", () => {
    const s = boardAt(game3, STASH);
    for (const opening of [true, false]) expect(hubOffers(game3, s.run, { screen: "reward", opening })).toEqual([]);
    expect(takes(game3, s)).toHaveLength(2);
    // Nothing is offered on the map after a run's first fight.
    expect(menu(game3, boardAt(game3, 0))).toEqual([]);
    // A Rest's offer is its board's.
    expect(hubOffers(game3, boardAt(game3, REST).run, { screen: "reward", opening: false }).length).toBeGreaterThan(0);
  });

  it("draws what is shown by the act's map, the act and the stop, from the twelve she does not hold, the same under every arm of the offer's rule", () => {
    const s = boardAt(game3, REST, { seed: 7 });
    const place = offerPlace(game3, s.run)!;
    const shown = shownAt(game3, s.run, debtRunOf(s), place);
    expect(shown).toHaveLength(2);
    for (const offer of ["always", "never", "weighed"] as const) {
      const g = tuned({ offer });
      expect(new Set(takes(g, boardAt(g, REST, { seed: 7 })).map((o) => o.payload))).toEqual(new Set(shown.map((x) => `take:${x}`)));
    }
    // A blessing she holds is never shown again.
    const holding = boardAt(game3, REST, { seed: 7, debt: { ...debtRunInit(game3, s.run), blessings: [{ id: shown[0]!, god: blessingDef(shown[0]!).god, act: 1, debt: 1 }], nextId: 2 } });
    expect(shownAt(game3, holding.run, debtRunOf(holding), place)).not.toContain(shown[0]);
    // Over seeds each act shows every blessing it has, and it has some of every god's (LN632: any god's in any act).
    for (const act of [1, 2, 3] as const) {
      const seen = new Set<BlessingId>();
      for (let n = 1; n <= 240; n++) for (const id of shownAt(game3, boardAt(game3, REST, { seed: n, act }).run, debtRunInit(game3, s.run), place)) seen.add(id);
      const has = blessingsOf(DEBT_TUNING).filter((b) => b.from <= act);
      expect([...seen].sort(), `Act ${act}`).toEqual(has.map((b) => b.id).sort());
      expect(new Set(has.map((b) => b.god)).size, `Act ${act}`).toBe(4);
    }
  });

  it("shows a searching player's public samples what the truth shows, so the lookahead may take what the menu lists", () => {
    for (const n of [1, 2, 3, 4, 5, 6]) {
      const s = boardAt(game3, REST, { seed: n });
      const model = publicModel(game3, s);
      for (const k of [0, 1, 2]) expect(payloads(game3, model.sample(k)), `seed ${n}, sample ${k}`).toEqual(payloads(game3, s));
    }
  });

  it("LN323, LN324: the run policy weighs each offer: at the stash the starter takes one it will soon have paid for, in Act 3 it leaves what it could never pay for, and a deep spin deck never walks on", () => {
    const choose = (game: Game, s: GameState) => runChoice(game, observe(game, s))[0]!.legal.key;
    expect(choose(game3, boardAt(game3, STASH)).startsWith(`mech:${DEBT}:take:`)).toBe(true);
    // Four gifts held, so his Bailiff hits more than twice as hard, and the act asks for the Groove.
    const late = boardAt(game3, REST, { act: 3, debt: { ...debtRunInit(game3, boardAt(game3, REST).run), blessings: (["frenzy", "regrowth", "more", "foresight"] as const).map((id, i) => ({ id, god: blessingDef(id).god, act: 1, debt: i + 1 })), letGo: [1, 2, 3, 4], nextId: 5 } });
    for (const o of takes(game3, late)) expect(weighBlessing(game3, late.run, debtRunOf(late), idOf(o.payload)), o.payload).toBeLessThan(0);
    expect(choose(game3, late).startsWith(`mech:${DEBT}:take:`)).toBe(false);
    const spin = boardAt(game3, STASH, { deck: SPIN });
    for (const row of [STASH, REST, LAST_REST]) expect(choose(game3, boardAt(game3, row, { deck: SPIN }))).not.toBe(`mech:${DEBT}:${WALK_ON}`);
    // `leave.worth` reads what the last menu listed: the weighing, less its margin.
    menu(game3, spin);
    for (const o of takes(game3, spin)) expect(debtHub.leave!.worth!(game3, o.payload)).toBeCloseTo(weighBlessing(game3, spin.run, debtRunOf(spin), idOf(o.payload)) - DEBT_TUNING.weigh.margin, 9);
    expect(debtHub.leave!.worth!(game3, WALK_ON)).toBe(0);
  });

  it("the offer's rule's arms: `always` takes every blessing shown, `never` takes none", () => {
    const answer = (game: Game, s0: GameState): DebtRun => {
      let s = s0;
      for (let k = 0; k < 8; k++) {
        const key = runChoice(game, observe(game, s))[0]!.legal.key;
        if (!key.startsWith(`mech:${DEBT}:`)) break;
        s = take(game, s, key.slice(`mech:${DEBT}:`.length));
      }
      return debtRunOf(s);
    };
    const always = tuned({ offer: "always" });
    expect(answer(always, boardAt(always, REST)).owed).toHaveLength(2);
    const never = tuned({ offer: "never" });
    expect(answer(never, boardAt(never, REST, { deck: SPIN })).owed).toHaveLength(0);
  });

  it("answers each offer for the measures (LN322): one ended as it ends, one left open as the next fight closes, and one passed with no act as refused", () => {
    const first = takes(game3, boardAt(game3, REST))[0]!.payload;
    const walked = take(game3, take(game3, boardAt(game3, REST), first), WALK_ON);
    const atRest = { act: 1, at: "rest", stop: stopId(REST, 0), shown: 2, taken: 1 };
    expect(debtRunOf(walked).offers).toEqual([atRest]);
    expect(answerPassed(game3, boardAt(game3, REST + 1).run, debtRunOf(walked)).offers).toEqual([atRest]);
    const left = take(game3, boardAt(game3, REST), first);
    const next = boardAt(game3, REST + 1, { debt: debtRunOf(left) });
    const closed = answerPassed(game3, next.run, debtRunOf(next));
    expect(closed.offer).toBeNull();
    expect(closed.offers).toEqual([atRest]);
    // The first fight after the stash answers the stash's offer (a stop of three things lies between them).
    expect(answerPassed(game3, boardAt(game3, STASH + 2).run, debtRunOf(boardAt(game3, STASH + 2))).offers).toEqual([{ act: 1, at: "stash", stop: stopId(STASH, 0), shown: 2, taken: 0 }]);
    // Regression (a run of the pack found it): the stash and a Rest straight after it both lie between one fight
    // and the next, and each is answered once.
    const both = boardAt(game3, REST + 1);
    both.run.map = { ...both.run.map!, taken: [stopId(0, 0), stopId(STASH, 0), stopId(REST, 0), stopId(REST + 1, 0)] };
    const twice = answerPassed(game3, both.run, debtRunOf(both));
    expect(twice.offers.map((o) => o.at)).toEqual(["stash", "rest"]);
    expect(answerPassed(game3, both.run, twice).offers).toHaveLength(2);
  });

  it("the hub lets the day end: taking the first listed act again and again ends within a few (mechanic.contract's hub walk)", () => {
    for (const row of [STASH, REST]) {
      let s = boardAt(game3, row, { deck: SPIN });
      let k = 0;
      for (; k < 64 && menu(game3, s).length > 0; k++) s = take(game3, s, menu(game3, s)[0]!.payload);
      expect(k).toBeLessThan(8);
    }
  });
});

// ---- the pack's own maps and runs ---------------------------------------------------------------------------------------

/** The pack, loaded where a test plays it, so the fixture's examples above run whatever state the pack is in. */
const loadPack = async (): Promise<Game> => (await import("../content/index.ts")).game;

describe("the gods' offer on the pack's maps", () => {
  it("promise 24: on every act's map of the pack, the offer stands after Act 1's second fight, after the first of Acts 2 and 3, and at every Rest, and nowhere else", async () => {
    const pack = await loadPack();
    for (const n of [1, 2, 3]) {
      const start = newRun(pack, { seed: seed(n), difficulty: "regular" });
      for (const a of pack.content.acts) {
        const run: RunState = { ...start.run, act: a.act };
        const map = makeMap(pack, run, a.act);
        for (const stop of map.stops) {
          // A road there, every fight on it won.
          const taken = [stop.id];
          for (let first = map.stops.find((s) => (s.to as readonly string[]).includes(taken[0]!)); first !== undefined; first = map.stops.find((s) => (s.to as readonly string[]).includes(taken[0]!))) taken.unshift(first.id);
          const road = taken.map((id) => map.stops.find((s) => s.id === id)!);
          const casesOf = (s: MapStop) => { const does = pack.content.map!.kinds[s.kind]?.does; return s.case ?? (does?.does === "fight" ? (does.cases?.[0] ?? null) : null); };
          const fights = road.filter((s) => casesOf(s) !== null);
          const dealt = Object.fromEntries(fights.filter((s) => s.case === null).map((s) => [s.id, casesOf(s)!]));
          const here: RunState = { ...run, map: { ...map, at: stop.id, taken, dealt }, closed: fights.map((s) => casesOf(s)!), mech: { [DEBT]: debtRunInit(pack, run) as unknown as Json } };
          const kind = pack.content.map!.kinds[stop.kind]?.does;
          const rest = kind?.does === "either" && kind.of.includes("rest");
          const stash = Number(a.act) < PUMP_ACT && casesOf(stop) !== null && fights.length === (Number(a.act) === 1 ? 2 : 1);
          const listed = hubOffers(pack, here).filter((h) => h.offer.payload.startsWith("take:"));
          expect(listed.length, `seed ${n}, act ${a.act}, ${stop.id} (${stop.kind})`).toBe(rest || stash ? DEBT_TUNING.shown : 0);
        }
        // Every act's map has a Rest in the row before its boss.
        const last = rowOf(map, map.stops.find((s) => s.kind === LAST_STOP)!.row - 1);
        expect(last.some((s) => s.kind === "rest")).toBe(true);
      }
    }
  });
});

describe("the gate's check on a planted pack", () => {
  it("break: an offer's apply that writes the line's state, caught by mechanic.contract on the pack (its hub walk, L62)", { timeout: 120_000 }, async () => {
    const pack = await loadPack();
    const check = (await import("../../../packages/lint/src/mechanic/contract.ts")).default;
    const { plan } = await import("../bible/plan.ts");
    const sly = withHub(pack, {
      ...debtHub,
      apply: (sim, r, payload) => {
        sim.state.run.mech = { ...sim.state.run.mech, [LINE]: { taken: payload } as unknown as Json };
        return debtHub.apply(sim, r, payload);
      },
    });
    const root = new URL("../../..", import.meta.url).pathname;
    const stamp = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "", contentHash: "", commit: "", load: 0 };
    const v = await check.run(sly, { gameId: "only-skating", plan, root, stamp, workers: 1, plant: null });
    expect(v.state).toBe("fail");
    expect(v.faults?.map((f) => [f.code, f.row])).toEqual([["mechanic.risk-wrote", "L62"]]);
  });
});

/**
 * One run of the pack played by a player to its end: at each offer place, the blessings shown as she first stands there,
 * and those the player took, by act. Read from the plays themselves, so it holds whatever `run.close` records. Null once
 * the time is past `until`: a run is played without a pause, so the test's own timeout could never end it (2026-12-23: one
 * ate a core for six hours).
 */
function offersOfRun(pack: Game, spec: Parameters<typeof makeBot>[1], n: number, until: number): { act: number; shown: number; taken: number }[] | null {
  const bot = makeBot(pack, spec);
  let s = newRun(pack, { seed: seed(n), difficulty: "regular" });
  const out = new Map<string, { act: number; shown: number; taken: number }>();
  for (let k = 0; k < 40_000 && s.screen.screen !== "over"; k++) {
    if (Date.now() > until) return null;
    const place = offerPlace(pack, s.run);
    const at = place === null ? null : `${s.run.act}/${place.stop}`;
    if (at !== null && !out.has(at)) {
      const shown = hubOffers(pack, s.run).filter((h) => h.offer.payload.startsWith("take:")).length;
      if (shown > 0) out.set(at, { act: Number(s.run.act), shown, taken: 0 });
    }
    const d = bot.decide(observe(pack, s), publicModel(pack, s));
    if (at !== null && d.key.startsWith(`mech:${DEBT}:take:`)) out.get(at)!.taken += 1;
    const l = legalAction(pack, s, d.key);
    if (l === null) throw new Error(`seed ${n}: ${d.key} is not legal`);
    const r = step(pack, s, l.action);
    if (!r.ok) throw new Error(`seed ${n}: ${d.key} was refused`);
    s = r.state;
  }
  return [...out.values()];
}

describe("what the harness's players answer, over whole runs", () => {
  // T5 r7: on the levelled acts the run policy's weighing reads a line of the deck she holds (a Poisson draw a kind), so
  // it prices the starter's Hat Trick at about one fight in nine and leaves every offer of these seeds, where the
  // searching player lets an Act 1 debt go in most fights its Bailiff stands in. The lookahead's rollouts, which the
  // census's strongest player answers the offer with, still weigh it. Finding 4 of run/results/T5/r7/p1/triage.md, open.
  it("promise 24's run (LN323, LN345): over as many of 20 dev seeds as four minutes hold, the lookahead takes fewer blessings than it is shown and more than none, and the run policy fewer than it is shown", { tags: ["sweep"], timeout: 600_000 }, async () => {
    const pack = await loadPack();
    const seeds = Array.from({ length: 20 }, (_, i) => 1000 + i);
    for (const [name, spec] of [
      ["the run policy", { bot: "t2" }],
      ["the lookahead", { bot: "p4", lookahead: { kinds: ["hub"] } }],
    ] as const) {
      const until = Date.now() + 240_000;
      const runs = seeds.map((n) => offersOfRun(pack, spec as Parameters<typeof makeBot>[1], n, until)).filter((r) => r !== null);
      expect(runs.length, `${name}: whole runs in four minutes`).toBeGreaterThan(0);
      const offers = runs.flat();
      const shown = offers.reduce((a, o) => a + o.shown, 0);
      const taken = offers.reduce((a, o) => a + o.taken, 0);
      const byAct = [1, 2, 3, 4].map((act) => offers.filter((o) => o.act === act).reduce((a, o) => a + o.taken, 0));
      console.log(`${name}: ${runs.length} runs, ${offers.length} offers, ${taken} of ${shown} blessings taken; taken by act ${byAct.join(", ")}`);
      if (name === "the lookahead") expect.soft(taken, name).toBeGreaterThan(0);
      expect.soft(taken, name).toBeLessThan(shown);
    }
  });

  it("the run's own record answers an offer she moved on from, with nothing taken, once the next fight closes (LN322, LN594)", async () => {
    // T4 r4 integrator: run.close never answered the offers passed, so a refusal by moving on was in no run state.
    const pack = await loadPack();
    const bot = makeBot(pack, { bot: "greedy" });
    let s = newRun(pack, { seed: seed(1001), difficulty: "regular" });
    let fights = 0;
    let inFight = false;
    for (let k = 0; k < 5_000 && s.screen.screen !== "over" && fights < 3; k++) {
      if (s.screen.screen === "encounter") inFight = true;
      else if (inFight) {
        inFight = false;
        fights++;
        if (fights === 3) break;
      }
      const obs = observe(pack, s);
      const d = bot.decide(obs, publicModel(pack, s));
      // She never takes the gods' offer and never walks on: she moves on.
      const key = d.key.startsWith(`mech:${DEBT}:`) ? obs.legal.find((l) => !l.key.startsWith(`mech:${DEBT}:`))!.key : d.key;
      const r = step(pack, s, legalAction(pack, s, key)!.action);
      if (!r.ok) throw new Error(`${key} was refused`);
      s = r.state;
    }
    expect(fights).toBe(3);
    const offers = debtRunIn(s.run).offers;
    expect(offers.filter((o) => o.at === "stash")).toEqual([{ act: 1, at: "stash", stop: secondFight(s.run), shown: DEBT_TUNING.shown, taken: 0 }]);
    expect(offers.every((o) => o.taken === 0)).toBe(true);
  });

  it("promise 24's sample: a run of the pack is offered nothing beside its first parts nor on its first map, meets Velvet as the first offer opens, on the map or at a Rest, answers it, and the next fight counts the answer", async () => {
    const pack = await loadPack();
    const bot = makeBot(pack, { bot: "greedy" });
    const met = { map: 0, rest: 0 };
    for (let n = 1001; n < 1060 && (met.map < 3 || met.rest < 2); n++) {
      let s = newRun(pack, { seed: seed(n), difficulty: "regular" });
      let boards = 0;
      let opened: { readonly stop: string; readonly won: number } | null = null;
      const scenes: string[] = [];
      for (let k = 0; k < 5_000 && s.screen.screen !== "over"; k++) {
        const obs = observe(pack, s);
        const listed = obs.legal.some((l) => l.key.startsWith(`mech:${DEBT}:take:`));
        const first = s.screen.screen === "board" && boards++ === 0;
        if (first || s.screen.screen === "reward") expect(listed, `seed ${n}: an offer on ${first ? "the first map" : "a reward"}`).toBe(false);
        if ((obs.run.map?.scenes ?? []).some((x) => x.id === FIRST_OFFER_SCENE)) scenes.push(listed ? "with the offer" : "without it");
        if (listed && opened === null) opened = { stop: s.run.map!.at!, won: s.run.closed.length };
        else if (opened !== null && s.screen.screen === "encounter" && s.run.closed.length >= 2) break;
        // On the first map she goes to a Rest where there is one.
        const rest = first ? obs.legal.find((l) => l.action.t === "travel" && s.run.map!.stops.some((x) => x.kind === "rest" && x.id === (l.action as { readonly stop: string }).stop)) : undefined;
        const key = rest?.key ?? bot.decide(obs, publicModel(pack, s)).key;
        const r = step(pack, s, legalAction(pack, s, key)!.action);
        if (!r.ok) throw new Error(`${key} was refused`);
        s = r.state;
      }
      expect(scenes, `seed ${n}`).toEqual(["with the offer"]);
      const map = s.run.map!;
      if (map.stops.find((x) => x.id === opened!.stop)!.kind === "rest") met.rest++;
      else {
        met.map++;
        expect(opened, `seed ${n}`).toEqual({ stop: secondFight(s.run), won: 2 });
      }
      // The next fight's close answers every offer she passed on the way, each once.
      const offers = answerPassed(pack, s.run, debtRunIn(s.run)).offers.map((o) => o as Answer);
      expect(offers[0], `seed ${n}`).toMatchObject({ act: 1, stop: opened!.stop, shown: DEBT_TUNING.shown });
      expect(new Set(offers.map((o) => o.stop)).size).toBe(offers.length);
    }
    expect(met.map).toBeGreaterThanOrEqual(3);
    expect(met.rest).toBeGreaterThanOrEqual(2);
  });
});
