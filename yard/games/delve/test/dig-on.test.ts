// Dig on (2026-12-22; mechanics/course/digon.ts), in the pack's own runs: where it is offered, what it says before it is
// pressed and what it does, how often, its price for the test players, and that a run saved on a reward goes on.
//
// The run is played with every foe at 1 health, so the engine's quick player wins it in seconds; its rewards are then read
// and pressed in the pack itself.

import { describe, expect, it } from "vitest";
import type { Game, GameState, Json } from "../../../packages/core/src/index.ts";
import { cloneState, createLog, legalAction, newRun, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { makeBot, publicModel } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { DIG_ON, digOnHere } from "../mechanics/course/digon.ts";
import { oreOf } from "../mechanics/course/forge.ts";
import { courseTuning } from "../mechanics/course/tuning.ts";
import { digOnWorth } from "../mechanics/course/value.ts";
import { weightOf } from "../mechanics/noise/index.ts";
import { waitsIn } from "../mechanics/noise/waits.ts";
import type { CourseRun } from "../mechanics/types.ts";
import { COURSE, NOISE } from "../mechanics/types.ts";
import { read, work } from "./helpers/course-fixture.ts";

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
const here = (s: GameState) => digOnHere(game, s.run, s.run.mech![COURSE]!, { screen: "reward", opening: false })!;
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
    expect([t.digOnOre, t.digOnMost]).toEqual([[1, 2, 3], 3]);
    const has = t.digOnHealth[0]!.map((_, i) => 16 + t.digOnHealth[0]!.slice(0, i + 1).reduce((a, n) => a + n, 0));
    expect(offer(s)!.price).toBe(`A Starving Wolf (${has[0]} health) goes to wait with the Great Tor`);
    const ore = oreIn(s, t.seamMetal[0]!);
    for (const n of [1, 2, 3]) {
      s = press(s, KEY);
      expect([s.screen.screen, oreIn(s, t.seamMetal[0]!) - ore, waitsIn(s.run)]).toEqual(["reward", n, { kind: "delve_wolf", level: 1, more: has[n - 1]! - 16 }]);
      if (n < 3) expect(offer(s)!.price).toBe(`The Starving Wolf waiting with the Great Tor comes with ${has[n]} health, not ${has[n - 1]}`);
    }
    expect(offer(s)).toBeUndefined();
    expect(legalAction(game, s, KEY)).toBeNull();
  }, 120_000);

  it("gives each place's ore in its seam's metal", () => {
    for (const act of [1, 2, 3]) {
      const s = after(act);
      const d = here(s);
      expect([act, d.ore, d.metal]).toEqual([act, t.digOnOre[act - 1], t.seamMetal[act - 1]]);
      expect(oreIn(press(s, KEY), d.metal) - oreIn(s, d.metal)).toBe(d.ore);
    }
  }, 120_000);

  it("costs more each time at one fight, and starts again at the next", () => {
    for (const act of [1, 2, 3]) {
      const first = after(act);
      const adds: number[] = [];
      let s = first;
      while (offer(s) !== undefined) {
        const m = here(s).more;
        adds.push(m.who.hp - (m.was?.hp ?? 0));
        s = press(s, KEY);
      }
      const own = weightOf(game, first.run, waitsIn(s.run)!.kind, 1).hp;
      expect(adds).toEqual(t.digOnHealth[act - 1]!.map((n, i) => n + (i === 0 ? own : 0)));
      // The act's first dig brings the foe itself too, and is still the cheapest.
      expect([...adds].sort((a, b) => a - b)).toEqual(adds);
      // Another fight won in the act: its face is fresh, and the one who waits is the same.
      s.run.mech![COURSE] = { ...(s.run.mech![COURSE] as CourseRun), on: { act, stop: "another", n: 3 } } as unknown as Json;
      const again = here(s);
      expect([again.left, again.more.who.hp - again.more.was!.hp]).toEqual([3, t.digOnHealth[act - 1]![0]]);
    }
  }, 120_000);

  // 2026-12-22: the players met the price only in the boss's fight, so what the page adds up is what steps in front of him.
  it("adds up on the page to the health the one who waits has in the boss's fight", () => {
    for (const act of [1, 2, 3]) {
      let s = after(act);
      let shown = 0;
      while (offer(s) !== undefined) {
        const m = here(s).more;
        shown += m.who.hp - (m.was?.hp ?? 0);
        s = press(s, KEY);
      }
      const boss = game.content.acts.find((a) => a.act === act)!.boss.fallback;
      const held = cloneState(s);
      startEncounter({ game, state: held, log: createLog(false) }, { caseId: boss, soured: false, street: null });
      const then = work(held, "", game).state;
      expect([act, read(then, game).enc.enemies[0]!.enemy, read(then, game).enc.enemies[0]!.maxHp]).toEqual([act, waitsIn(s.run)!.kind, shown]);
    }
  }, 120_000);

  it("is worth less to the test players each time at one fight: the ore is the same and its price goes up", () => {
    let s = after(1);
    const worth = [0, 1, 2].map(() => {
      const w = digOnWorth(game, s.run, here(s));
      s = press(s, KEY);
      return w;
    });
    expect(worth[0]).toBeGreaterThan(worth[1]!);
    expect(worth[1]).toBeGreaterThan(worth[2]!);
    // The first is taken, the last left.
    expect([worth[0]! > 0, worth[2]! > 0]).toEqual([true, false]);
  }, 120_000);

  it("opens on a run saved on a reward before it was, and leaves what the pack held", () => {
    const s = after(1);
    const held = s.run.mech![COURSE] as CourseRun;
    expect(held.on).toBeUndefined();
    const then = press(s, KEY).run.mech![COURSE] as CourseRun;
    expect(then).toEqual({ ...held, ore: then.ore, on: { act: 1, stop: s.run.map!.at, n: 1 } });
  }, 120_000);
});
