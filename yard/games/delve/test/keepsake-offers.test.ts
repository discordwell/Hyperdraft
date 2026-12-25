// No keepsake is offered that can do nothing from here on (mechanics/course/offers.ts). Regression (from play,
// 2026-12-22): the Foreman, Act 2's hard fight, offered one keepsake, the Hard Hat, and what it did was on the meadow,
// which the run had left. Each offer is read where core rolls it: `relicPool`, at a real map's stops.

import { describe, expect, it } from "vitest";
import type { GameState, MapStop, RelicRarity, RunState } from "../../../packages/core/src/index.ts";
import { cloneState, makeMap, newRun, relicPool, rngKeys, rollRelics, seed, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { keepsakeId } from "../mechanics/course/keepsakes.ts";
import type { CourseKeepsake } from "../mechanics/course/keepsakes.ts";
import { kindId } from "../mechanics/course/kinds.ts";
import { canAct, keepsakeSuits } from "../mechanics/course/offers.ts";
import { COURSE } from "../mechanics/types.ts";

type Act = 1 | 2 | 3;
const ANY: readonly RelicRarity[] = ["common", "uncommon", "rare"];
const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8];
const start: GameState = newRun(game, { seed: seed(1), difficulty: "regular" });

/** A run on a stop of an act's map, `n` its map's seed. */
function runAt(act: Act, stop: (s: MapStop) => boolean, n: number, change: (run: RunState) => void = () => undefined): RunState | null {
  const run = cloneState(start).run;
  Object.assign(run, { seed: seed(n), act });
  run.mech = { ...run.mech, [COURSE]: { ore: {} } };
  const map = makeMap(game, run, act);
  const at = map.stops.find(stop);
  if (at === undefined) return null;
  map.at = at.id;
  run.map = map;
  change(run);
  return run;
}
/** The runs at such a stop, over the seeds that have one. */
function runsAt(act: Act, stop: (s: MapStop) => boolean, change?: (run: RunState) => void): readonly RunState[] {
  const runs = SEEDS.flatMap((n) => runAt(act, stop, n, change) ?? []);
  expect(runs.length, `act ${act}: a stop to read`).toBeGreaterThan(0);
  return runs;
}
const offered = (run: RunState, keepsake: string, rarities: readonly RelicRarity[] = ANY): boolean => (relicPool(game, run, rarities) as readonly string[]).includes(keepsake);
const hard = (s: MapStop): boolean => s.kind === "vein";

describe("a keepsake is offered while what it does can still come", () => {
  it("at the Foreman's stop, Act 2's hard fight: one that acts on the meadow is not, and the Hard Hat as it works now is", () => {
    for (const run of runsAt(2, hard)) {
      expect(canAct(game, run, "On the meadow, every foe's move shows.")).toBe(false);
      expect(canAct(game, run, "In the Old Country, every foe's move shows.")).toBe(true);
      expect(offered(run, keepsakeId("hardhat"))).toBe(true);
    }
    for (const run of runsAt(1, hard)) expect(canAct(game, run, "On the meadow, every foe's move shows.")).toBe(true);
  });
});

// Regression (a first-time player, 2026-12-22): the second boss offered the Mason's Ladder he had passed over at the first.
describe("a boss's keepsake passed over", () => {
  /** What the second boss shows of the first's three, the first of them taken. */
  function again(g: typeof game, n: number): readonly string[] {
    const s = cloneState(start);
    Object.assign(s.run, { seed: seed(n) });
    const three = rollRelics(g, s.run, rngKeys.bossRelics(1), relicPool(g, s.run, ["boss"]), 3, 0);
    const r = step(g, { ...s, screen: { screen: "reward", queue: [{ choice: "bossRelic", options: three }], later: [{ choice: "bossRelic", key: rngKeys.bossRelics(2) }], followUps: [], bossClosed: false } }, { t: "takeRelic", relic: three[0]! });
    const open = r.ok && r.state.screen.screen === "reward" ? r.state.screen.queue[0] : undefined;
    if (open?.choice !== "bossRelic") throw new Error("no second boss's choice");
    expect(open.options, `seed ${n}`).toHaveLength(3);
    return open.options.filter((x) => three.includes(x));
  }

  it("is not among the next boss's three", () => {
    expect(SEEDS.flatMap((n) => again(game, n))).toEqual([]);
    const { leftLast: _, ...economy } = game.content.economy;
    expect(SEEDS.flatMap((n) => again({ ...game, content: { ...game.content, economy } }, n)).length, "drawn as any other, some come again").toBeGreaterThan(0);
  });
});

// 2026-12-23: of the two keepsakes a hard fight lays out, one does something for the deck at hand while one is left.
describe("a keepsake that does nothing for the deck at hand", () => {
  const suits = (run: RunState, k: string): boolean => keepsakeSuits(game, run)(keepsakeId(k as CourseKeepsake) as never);
  const FOR_WALLS = ["dovetail", "masonplumb"], FOR_PICKS = ["stamp"], FOR_EDGES = ["file", "bellows", "heavyhammer"], FOR_DIGS = ["strap", "mossy"];
  const ALL = [...FOR_WALLS, ...FOR_PICKS, ...FOR_EDGES, ...FOR_DIGS];

  it("is one that names a card or a kind the deck has none of; the deck she starts with has a use for every one", () => {
    const run = newRun(game, { seed: seed(1), difficulty: "regular" }).run;
    // What the plan of a run says (wiki/plan.ts `taken`). Regression (2026-12-23): Frost Wedge, which brings its own Cracks, asked for a card that gives them.
    const suitsStart = keepsakeSuits(game, run);
    expect(Object.values(game.content.relics).filter((r) => !suitsStart(r.id)).map((r) => r.id)).toEqual([]);
    for (const c of Object.values(run.deck)) (c as { card: string }).card = kindId("brace");
    expect(ALL.filter((k) => suits(run, k))).toEqual([]);
    const one = Object.values(run.deck)[0] as { card: string };
    for (const [card, its] of [["wall", FOR_WALLS], ["pick", [...FOR_PICKS, ...FOR_EDGES, ...FOR_DIGS]], ["chisel", FOR_EDGES]] as const) {
      one.card = kindId(card);
      expect([card, ALL.filter((k) => suits(run, k))]).toEqual([card, its]);
    }
    expect(suits(run, "hobnails")).toBe(true);
  });
});
