// Whole runs, and what a run is offered on its way: the promises of docs/yard/TESTS.md (no run stands still, the same seed
// gives the same run, a saved run opens), the slope's map, and the offers. test/kept.md has the bug or the ruling of each.

import { describe, expect, it } from "vitest";
import type { Action, CaseTier, Game, GameState, RewardChoice, RunState } from "../../../packages/core/src/index.ts";
import { bossCase, createLog, initialRun, legalActions, makeMap, newRun, nextChoice, observe, relicId, relicPool, rngKeys, rollCardOffer, seed, settleRun, step } from "../../../packages/core/src/index.ts";
import { strandedStops } from "../../../packages/lint/src/map-made.ts";
import { actionNames, renderObservation } from "../../../packages/protocol/src/index.ts";
import { come } from "../client/test/stood.ts";
import { fightId } from "../content/fights.ts";
import { DECK_CARDS, dealing, game } from "../content/index.ts";
import { STOP } from "../content/keys.ts";
import { FROM_THE_WHALE } from "../content/map.ts";
import { idOf } from "../mechanics/fall/data.ts";
import type { FallFoe } from "../mechanics/types.ts";
import { FALL } from "../mechanics/types.ts";
import { fresh, id, taking } from "./helpers/run.ts";

const ACTS = [1, 2, 3] as const;
/** The keepsakes that lie before her. */
const offeredAt = (s: GameState): readonly string[] => (s.screen.screen === "reward" && s.screen.queue[0]?.choice === "prizeRelic" ? s.screen.queue[0].options : []);
const seeds = (n: number): readonly number[] => Array.from({ length: n }, (_, i) => i + 1);

/** The pack with health enough that no fight is lost, and hunters that a player who picks at random can sink: with little health, and
 *  without the rules that small strikes never get past, that heal faster than he strikes, or that strike harder for food: with
 *  Chum each hurt feeds the next, and a million health is gone in thirteen turns. */
const SHUTS: ReadonlySet<string> = new Set(["wards", "lights", "tall", "steals", "feeds", "smells"]);
function sturdy(g: Game): Game {
  const enemies = Object.fromEntries(
    Object.entries(g.content.enemies).map(([k, e]) => {
      const { own, second, ...rest } = (e.mech?.[FALL] ?? {}) as unknown as FallFoe;
      const foe = { ...rest, ...(own === undefined || SHUTS.has(own.word) ? {} : { own }), ...(second === undefined ? {} : { second: { health: 10, each: 0 } }) };
      return [k, { ...e, hp: Math.min(e.hp, 40), hardBaseHp: Math.min(e.hardBaseHp ?? e.hp, 40), mech: { ...e.mech, [FALL]: foe } }];
    }),
  );
  return { ...g, content: { ...g.content, enemies: enemies as never, economy: { ...g.content.economy, maxHp: 1_000_000 } } };
}

/** One run by a player who takes any of what is listed, and nearly always plays a card before he ends a turn. Between the fights
 *  he goes on from what was saved, and has words to read and something to do. */
function played(g: Game, start: GameState, n: number): { readonly end: GameState; readonly did: readonly Action[]; readonly fights: readonly string[] } {
  let x = n;
  const roll = (of: number): number => ((x = (Math.imul(x, 1103515245) + 12345) >>> 0) >>> 8) % of;
  let s = start;
  const did: Action[] = [];
  const fights: string[] = [];
  while (s.screen.screen !== "over") {
    const at = `act ${s.run.act}, ${s.screen.screen === "encounter" ? `${s.screen.enc.caseId} turn ${s.screen.enc.turn}` : s.screen.screen}`;
    if (s.screen.screen === "encounter") {
      if (fights.at(-1) !== s.screen.enc.caseId) fights.push(s.screen.enc.caseId);
      if (s.screen.enc.turn > 150) throw new Error(`${at}: the fight has no end`);
    } else {
      s = JSON.parse(JSON.stringify(s)) as GameState;
      const obs = observe(g, s);
      expect([renderObservation(obs).length > 0, actionNames(obs).length > 0], at).toEqual([true, true]);
    }
    const legal = legalActions(g, s).map((l) => l.action);
    const plays = legal.filter((a) => a.t !== "endTurn");
    const action = plays.length > 0 && (plays.length === legal.length || roll(10) > 0) ? plays[roll(plays.length)] : legal.find((a) => a.t === "endTurn");
    if (action === undefined) throw new Error(`${at}: nothing can be done`);
    const r = step(g, s, action);
    if (!r.ok) throw new Error(`${at}: ${JSON.stringify(action)} is listed and refused: ${r.rejected.reason}`);
    did.push(action);
    s = r.state;
  }
  return { end: s, did, fights };
}

describe("a whole run", () => {
  it.each([["regular", "boss-1", "boss-2"], ["hard", "boss-1b", "boss-2b"], ["regular", "boss-1c", "boss-2c"], ["hard", "boss-1d", "boss-2d"]] as const)("on %s, by %s and %s, goes to its end, saved and opened at every stop, and the same again from its seed", (difficulty, ...bosses) => {
    const g = sturdy({ ...game, content: { ...game.content, acts: dealing(bosses).content.acts } });
    const start = () => newRun(g, { seed: seed(5), difficulty });
    const run = played(g, start(), 5);
    expect([run.end.screen, run.fights.filter((f) => f.startsWith("boss")).slice(0, 2)]).toEqual([expect.objectContaining({ result: "won" }), bosses.map(fightId)]);
    const again = run.did.reduce<GameState>((s, a) => {
      const r = step(g, s, a, { events: false });
      if (!r.ok) throw new Error(r.rejected.reason);
      return r.state;
    }, start());
    expect(again).toEqual(run.end);
  });

  it("that was begun before an act had two bosses goes on to the one its act listed", () => {
    const { deal: _none, ...before } = newRun(game, { seed: seed(5), difficulty: "hard" }).run;
    expect(ACTS.map((act) => bossCase(game, { ...before, act }))).toEqual(["boss_1", "boss_2", "boss_3"]);
  });
});

// Counted on the Mac, 2026-12-24: "Another way always leads past it", and on 447 of 600 maps none did.
it("every stop of a map is on a way to the boss, and another way always leads past a hard fight", () => {
  for (const n of seeds(60)) for (const act of ACTS) {
    const map = makeMap(game, initialRun(game, { seed: seed(n), difficulty: "regular" }), act);
    expect(strandedStops(map), `seed ${n}, act ${act}`).toEqual([]);
    const kind = new Map(map.stops.map((s) => [s.id, s.kind]));
    const only = map.stops.filter((s) => s.to.length > 0 && s.to.every((t) => kind.get(t) === STOP.hard));
    expect(only.map((s) => s.id), `seed ${n}, act ${act}`).toEqual([]);
  }
});

// The lead's brief, 2026-12-28: every run comes by one place early where three things out of the whale lie, so that a tenth run
// is another game from its third stop on.
it("comes by the whale's things on the third row of Act 1 and nowhere else, whichever way it goes: three of them, no two alike", () => {
  const pool: readonly string[] = FROM_THE_WHALE.map((k) => relicId(idOf(k)));
  const seen = new Set<string>();
  for (const n of seeds(60)) {
    const start = fresh(game, n);
    const rows = ACTS.map((act) => makeMap(game, start.run, act).stops.flatMap((s) => (s.kind === STOP.whale || (act === 1 && s.row === 2) ? [`${s.kind} ${s.row}`] : [])));
    expect(rows, `seed ${n}`).toEqual([[`${STOP.whale} 2`], [], []]);
    const shown = offeredAt(come(STOP.whale, n));
    expect([shown.length, new Set(shown).size, shown.filter((r) => !pool.includes(r))], `seed ${n}`).toEqual([3, 3, []]);
    for (const r of shown) seen.add(r);
  }
  expect(seen.size).toBe(pool.length);
});

describe("what a run is offered", () => {
  const PAGES = 300;
  const colours = new Map(Object.entries(DECK_CARDS).map(([k, c]) => [id(k) as string, c.data.colours]));
  const page = (run: RunState, n: number, tier: CaseTier = "normal"): readonly string[] => rollCardOffer(game, { ...structuredClone(run), seed: seed(n) }, rngKeys.offer("page" as never), tier).map((o) => o.card);
  const at = (act: 1 | 2 | 3, keys: readonly string[] = []): RunState => Object.assign(taking(game, fresh(game), keys).run, { act });

  // The owner: rewards lean to the colours she has. The forced runs of 2026-12-22: the sources she starts with counted as taken,
  // so a card of Heat was a third as likely as any other before she had taken one.
  it("leans to the colour of the cards she has taken, and to none before the first", () => {
    const share = (run: RunState, colour: string): number => {
      const all = seeds(PAGES).flatMap((n) => page(run, n));
      const of = [...colours].filter(([, c]) => c.join() === colour).map(([k]) => k);
      return all.filter((c) => of.includes(c)).length / of.length;
    };
    const before = share(at(2), "heat");
    expect(before / share(at(2), "glow")).toBeGreaterThan(0.7);
    expect(share(at(2, ["giant-tube-worm"]), "heat")).toBeGreaterThan(1.3 * before);
  });

  // The owner, 2026-12-23 (5.111): a pair that breaks the game keeps its strength. And 2026-12-27: "if you find a combo enabler early you
  // can build your run around it": nothing waits for a later act.
  it("holds the other half of a pair far more often from the next act on, and any keepsake from the first page on", () => {
    const begun = (n: number, relics: readonly string[], cards: readonly string[] = []): GameState => {
      const state = { ...taking(game, fresh(game, n), cards) };
      Object.assign(state.run, { act: 2, day: 1 });
      state.run.relics.push(...relics.map((k) => relicId(idOf(k))));
      settleRun({ game, state, log: createLog(false) }, "day");
      const stop = { id: "1a", row: 0, col: 0, kind: STOP.hard, case: null, to: [] };
      state.run.map = { act: 2, stops: [stop], at: stop.id, taken: [stop.id], passed: [] };
      return state;
    };
    const relics = (state: GameState): readonly unknown[] => {
      const screen = { screen: "reward" as const, queue: [] as RewardChoice[], later: [{ choice: "eliteRelic" as const, key: rngKeys.relic("fight" as never), of: fightId("a2-seal") }], followUps: [], bossClosed: false };
      nextChoice({ game, state, log: createLog(false) }, screen);
      return screen.queue[0]?.options ?? [];
    };
    const often = (is: (n: number) => boolean): number => seeds(200).filter(is).length;
    const card = (has: readonly string[]) => often((n) => page(begun(n, has).run, n, "elite").includes(id("nine-brains")));
    const keepsake = (has: readonly string[]) => often((n) => relics(begun(n, [], has)).includes("ambergris"));
    expect(card(["ambergris"])).toBeGreaterThan(3 * card([]));
    expect(keepsake(["nine-brains"])).toBeGreaterThan(3 * keepsake([]));
    const [first, ...later] = ACTS.map((act) => [...relicPool(game, at(act), ["common", "uncommon", "rare"])].sort());
    for (const pool of later) expect(pool).toEqual(first);
  });
});
