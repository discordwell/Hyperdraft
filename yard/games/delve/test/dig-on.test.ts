// Dig on (2026-12-22; mechanics/course/digon.ts), in the pack's own runs: where it is offered, what it says before it is
// pressed and what it does, how often, its price for the test players, and that a run saved on a reward goes on.
//
// The run is played with every foe at 1 health, so the engine's quick player wins it in seconds; its rewards are then read
// and pressed in the pack itself.

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "../../../packages/core/src/index.ts";
import { cloneState, legalAction, newRun, observe, seed, step } from "../../../packages/core/src/index.ts";
import { makeBot, publicModel } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { DIG_ON, digOnHere } from "../mechanics/course/digon.ts";
import { oreOf } from "../mechanics/course/forge.ts";
import { courseTuning } from "../mechanics/course/tuning.ts";
import { digOnWorth, orePrice } from "../mechanics/course/value.ts";
import { arrivalCost } from "../mechanics/noise/index.ts";
import { waitsIn } from "../mechanics/noise/waits.ts";
import type { CourseRun } from "../mechanics/types.ts";
import { COURSE, NOISE } from "../mechanics/types.ts";

const KEY = `mech:${COURSE}:${DIG_ON}`;
const quick: Game = { ...game, content: { ...game.content, enemies: Object.fromEntries(Object.entries(game.content.enemies).map(([k, v]) => [k, { ...v, hp: 1 }])) as Game["content"]["enemies"] } };
const t = courseTuning(game);

const press = (s: GameState, key: string, g: Game = game): GameState => {
  const a = legalAction(g, s, key);
  if (a === null) throw new Error(`${key} is not legal here`);
  const r = step(g, s, a.action, { events: false });
  if (!r.ok) throw new Error(`${key} was refused`);
  return r.state;
};
const offer = (s: GameState) => {
  const v = observe(game, s).screen;
  return "hub" in v ? v.hub?.find((h) => h.key === KEY) : undefined;
};
const oreIn = (s: GameState, metal: number): number => oreOf(s.run.mech![COURSE]!)[metal] ?? 0;

/** Every reward page of one run, as it opens. The player there takes no act of a module's but what it must. */
function rewards(): GameState[] {
  const bot = makeBot(quick, { bot: "t2", t2: { beam: 2, maxNodes: 6 } });
  let s = newRun(quick, { seed: seed(1), difficulty: "regular" });
  const out: GameState[] = s.screen.screen === "reward" ? [s] : [];
  for (let i = 0; i < 4000 && s.screen.screen !== "over"; i++) {
    const seen = observe(quick, s);
    const free = seen.legal.filter((l) => l.action.t !== "mech");
    const was = s.screen.screen;
    s = press(s, bot.decide(free.length === 0 ? seen : { ...seen, legal: free }, publicModel(quick, s)).key, quick);
    if (s.screen.screen === "reward" && was !== "reward") out.push(s);
  }
  expect(s.screen.screen).toBe("over");
  return out;
}

const pages = rewards();
/** The first page after a plain or a harder fight of an act, with nobody waiting ahead yet. */
function after(act: number): GameState {
  const s = cloneState(pages.find((x) => x.run.act === act && offer(x) !== undefined)!);
  delete (s.run.mech![NOISE] as { waits?: unknown }).waits;
  return s;
}

describe("dig on (rule course.dig-on)", () => {
  it("stands on the page after every fight won but a boss's, and on no other page", () => {
    const kinds = pages.map((s) => s.run.map?.stops.find((x) => x.id === s.run.map!.at)?.kind ?? "none");
    pages.forEach((s, i) => expect(offer(s) !== undefined, `act ${s.run.act}, ${kinds[i]}`).toBe(["open", "middle", "hollow", "vein"].includes(kinds[i]!)));
    // What the walk of this seed meets of the others moves with the map's dealing.
    expect(kinds).toEqual(expect.arrayContaining(["last", "none", "open", "vein"]));
  }, 120_000);

  it("says its ore and who goes ahead before it is pressed, and does both, three times at a fight", () => {
    let s = after(1);
    expect([t.digOnOre, t.digOnMost, t.digOnLevels]).toEqual([[1, 2, 3], 3, 4]);
    expect(offer(s)!.price).toBe("A Starving Wolf (16 health) goes to wait with the Great Tor");
    const ore = oreIn(s, t.seamMetal[0]!);
    for (const n of [1, 2, 3]) {
      s = press(s, KEY);
      expect([s.screen.screen, oreIn(s, t.seamMetal[0]!) - ore, waitsIn(s.run)]).toEqual(["reward", n, { kind: "delve_wolf", level: 1 + 4 * (n - 1) }]);
      if (n < 3) expect(offer(s)!.price).toBe(`The Starving Wolf waiting with the Great Tor comes with ${n === 1 ? "35 health, not 16" : "54 health, not 35"}`);
    }
    expect(offer(s)).toBeUndefined();
    expect(legalAction(game, s, KEY)).toBeNull();
  }, 120_000);

  it("gives each place's ore in its seam's metal", () => {
    for (const act of [1, 2, 3]) {
      const s = after(act);
      const d = digOnHere(game, s.run, s.run.mech![COURSE]!, { screen: "reward", opening: false })!;
      expect([act, d.ore, d.metal]).toEqual([act, t.digOnOre[act - 1], t.seamMetal[act - 1]]);
      expect(oreIn(press(s, KEY), d.metal) - oreIn(s, d.metal)).toBe(d.ore);
    }
  }, 120_000);

  it("is worth its ore at the run's price less what the one who waits costs more for it", () => {
    const s = after(1);
    const at = (x: GameState): number => digOnWorth(game, x.run, digOnHere(game, x.run, x.run.mech![COURSE]!, { screen: "reward", opening: false })!);
    const ore = orePrice(game, s.run, "fell") * game.content.tuning.runWorth!;
    const wolf = (level: number): number => arrivalCost(game, s.run, "delve_wolf", level);
    expect(at(s)).toBeCloseTo(ore - wolf(1));
    expect(at(press(s, KEY))).toBeCloseTo(ore - (wolf(5) - wolf(1)));
  }, 120_000);

  it("opens on a run saved on a reward before it was, and leaves what the pack held", () => {
    const s = after(1);
    const held = s.run.mech![COURSE] as CourseRun;
    expect(held.on).toBeUndefined();
    const then = press(s, KEY).run.mech![COURSE] as CourseRun;
    expect(then).toEqual({ ...held, ore: then.ore, on: { act: 1, stop: s.run.map!.at, n: 1 } });
  }, 120_000);
});
