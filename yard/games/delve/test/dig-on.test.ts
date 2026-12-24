// Dig on (2026-12-22; mechanics/course/digon.ts), in the pack's own runs: where it is offered, what it says before it is
// pressed and what it does, how often, its price for the test players, and that a run saved on a reward goes on.
//
// The run is played with every foe at 1 health, so the engine's quick player wins it in seconds; its rewards are then read
// and pressed in the pack itself.

import { describe, expect, it } from "vitest";
import type { Game, GameState, Json } from "../../../packages/core/src/index.ts";
import { cloneState, createLog, enemyDef, enemyId, legalAction, newRun, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { makeBot, publicModel } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { DIG_ON, digOnHere } from "../mechanics/course/digon.ts";
import { oreOf } from "../mechanics/course/forge.ts";
import { courseTuning } from "../mechanics/course/tuning.ts";
import { digOnWorth } from "../mechanics/course/value.ts";
import { RISE, arrivalView, caseNoise, fightHeard, weightOf } from "../mechanics/noise/index.ts";
import { waitsIn } from "../mechanics/noise/waits.ts";
import type { CourseRun, NoiseRun } from "../mechanics/types.ts";
import { COURSE, NOISE } from "../mechanics/types.ts";
import { noiseTuning } from "../mechanics/noise/tuning.ts";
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
/** The first page after a plain or a harder fight of an act, with nobody waiting ahead yet, that fight as loud as it was or `loud` noises. */
function after(act: number, loud?: number): GameState {
  // Whole, and not core's own copy: what a module keeps through a run is shared there, and it is written on below.
  const s = structuredClone(pages.find((x) => x.run.act === act && offer(x) !== undefined)!);
  const n = s.run.mech![NOISE] as unknown as NoiseRun;
  delete n.waits;
  if (loud !== undefined) n.fight = loud * noiseTuning(game).unit;
  return s;
}
/** What each dig still to be made on a page adds to the health of him who waits. */
function adds(s: GameState): number[] {
  const out: number[] = [];
  for (; offer(s) !== undefined; s = press(s, KEY)) out.push(here(s).more.who.hp - (here(s).more.was?.hp ?? 0));
  return out;
}

describe("dig on (rule course.dig-on)", () => {
  it("stands on the page after every fight won but a boss's, and on no other page", () => {
    const kinds = pages.map((s) => s.run.map?.stops.find((x) => x.id === s.run.map!.at)?.kind ?? "none");
    pages.forEach((s, i) => expect(offer(s) !== undefined, `act ${s.run.act}, ${kinds[i]}`).toBe(["open", "middle", "hollow", "vein"].includes(kinds[i]!)));
    // What the walk of this seed meets of the others moves with the map's dealing.
    expect(kinds).toEqual(expect.arrayContaining(["last", "none", "open", "vein"]));
  });

  it("says its ore and who goes ahead before it is pressed, and does both, three times at a fight", () => {
    let s = after(1, 9);
    expect([t.digOnOre, t.digOnMost]).toEqual([[1, 2, 3], 3]);
    // After a fight of 9 noise: the first dig, the tenth noise, wakes a wolf with ten times the step; the second gives it eleven times, the third twelve.
    const has = [10, 21, 33].map((n) => t.digOnHealth[0]! * n);
    expect(offer(s)!.price).toBe(`A Starving Wolf (${has[0]} health) joins the boss of this act`);
    const ore = oreIn(s, t.seamMetal[0]!);
    for (const n of [1, 2, 3]) {
      s = press(s, KEY);
      expect([s.screen.screen, oreIn(s, t.seamMetal[0]!) - ore, waitsIn(s.run)]).toEqual(["reward", n, { kind: "delve_wolf", level: 1, more: has[n - 1]! - 16 }]);
      // Each 20 of what she has given him past his own 16 makes his hits 1 harder.
      if (n < 3) expect(offer(s)!.price).toBe(`The Starving Wolf waiting with the boss of this act comes with ${has[n]} health, not ${has[n - 1]}, and each hit ${n === 1 ? "1 harder" : "2 harder, not 1"}`);
    }
    expect(offer(s)).toBeUndefined();
    expect(legalAction(game, s, KEY)).toBeNull();
  });

  it("gives each place's ore in its seam's metal", () => {
    for (const act of [1, 2, 3]) {
      const s = after(act);
      const d = here(s);
      expect([act, d.ore, d.metal]).toEqual([act, t.digOnOre[act - 1], t.seamMetal[act - 1]]);
      expect(oreIn(press(s, KEY), d.metal) - oreIn(s, d.metal)).toBe(d.ore);
    }
  });

  // 2026-12-23: the price went by the act's digs, so the first two of Act 1 were taken in every run and none after them.
  it("costs more the louder the fight was, and each dig there more than the one before", () => {
    for (const act of [1, 2, 3]) {
      const [step, ore] = [t.digOnHealth[act - 1]!, t.digOnOre[act - 1]!];
      const own = weightOf(game, after(act).run, here(after(act)).wait.kind, 1).hp;
      const price = (loud: number) => [1, 2, 3].map((n) => step * (loud + ore * n));
      // He who is woken has no less than his own health.
      expect(adds(after(act, 0))).toEqual([Math.max(own, price(0)[0]!), ...price(0).slice(1)]);
      expect(adds(after(act, 40))).toEqual(price(40));
      // With one there already, the same: at the next fight as at this one, whatever she dug before.
      const s = press(after(act, 40), KEY);
      s.run.mech![COURSE] = { ...(s.run.mech![COURSE] as CourseRun), on: { act, stop: "another", n: 3 } } as unknown as Json;
      (s.run.mech![NOISE] as unknown as NoiseRun).fight = 4 * noiseTuning(game).unit;
      expect(adds(s)).toEqual(price(4));
    }
  });

  it("reads the last fight's own noise, as it went on to the act's count, and not its cell", () => {
    const seen = pages.filter((x) => x.run.act === 1 && offer(x) !== undefined);
    expect(seen.length).toBeGreaterThan(1);
    seen.forEach((s, i) => {
      const n = s.run.mech![NOISE] as unknown as NoiseRun;
      const tuning = noiseTuning(game);
      const cell = game.content.cases[s.run.lastEncounter!.case]!.tier === "elite" ? tuning.cellHarder : tuning.cell;
      const before = i === 0 ? 0 : (seen[i - 1]!.run.mech![NOISE] as unknown as NoiseRun).count;
      expect(n.fight, `the act's fight ${i + 1}`).toBe(n.count - before - cell);
      expect(here(s).loud).toBe(fightHeard(game, s.run) + t.digOnOre[0]!);
    });
  });

  // Regression (2026-12-23): a Starving Wolf's next move is drawn each turn, so none is his first, and his page said that he strikes for 0.
  it("says what a blow is of every kind that may wait, one more for each step of health she feeds him", () => {
    const kinds = new Set(Object.values(game.content.cases).flatMap((c) => { const n = caseNoise(c); return "fault" in n ? [] : [n.sends]; })), run = after(1).run, { moreAHit } = noiseTuning(game);
    expect(kinds).toContain("delve_wolf");
    for (const difficulty of ["regular", "hard"] as const) for (const kind of kinds) {
      const blow = (more: number) => arrivalView(game, { ...run, difficulty }, { kind, level: 1, more }).hit;
      const hits = enemyDef(game.content, enemyId(kind)).pattern.actions.flatMap((a) => ((difficulty === "hard" ? a.hardEffect : undefined) ?? a.effect).flatMap((op) => (op.op === "attack" ? [op.amount] : [])));
      expect(hits, `${kind}, ${difficulty}`).toContain(blow(0));
      expect([blow(moreAHit - 1), blow(2 * moreAHit)], `${kind}, ${difficulty}`).toEqual([blow(0), blow(0) + 2]);
    }
  });

  // 2026-12-22: the players met the price only in the boss's fight, so what the page adds up is what steps in front of him.
  // Regression (a stranger, 2026-12-23): fed from 16 health to 131, the wolf hit as softly as before.
  it("adds up on the page to the health and the harder hits the one who waits has in the boss's fight", () => {
    for (const act of [1, 2, 3]) {
      let s = after(act);
      let shown = 0, rise = 0;
      while (offer(s) !== undefined) {
        const m = here(s).more;
        shown += m.who.hp - (m.was?.hp ?? 0);
        rise = m.who.rise;
        s = press(s, KEY);
      }
      const boss = game.content.acts.find((a) => a.act === act)!.boss.fallback;
      const steps = (more: number) => {
        const held = cloneState(s);
        (held.run.mech![NOISE] as unknown as NoiseRun).waits = { ...waitsIn(s.run)!, more };
        startEncounter({ game, state: held, log: createLog(false) }, { caseId: boss, soured: false, street: null });
        const he = read(work(held, "", game).state, game).enc.enemies[0]!;
        return { kind: he.enemy, hp: he.maxHp, rise: (he.statuses as Readonly<Record<string, number>>)[RISE] ?? 0 };
      };
      const fed = waitsIn(s.run)!.more!;
      expect([act, steps(fed).kind, steps(fed).hp]).toEqual([act, waitsIn(s.run)!.kind, shown]);
      // Less what the boss's own fight gives him by then.
      expect([act, steps(fed).rise - steps(0).rise]).toEqual([act, rise]);
      expect(rise, `act ${act}`).toBe(Math.floor(fed / noiseTuning(game).moreAHit));
      expect(rise, `act ${act}`).toBeGreaterThan(0);
    }
  });

  it("is taken by the test players after a quiet fight and left after a loud one, in every act", () => {
    for (const act of [1, 2, 3]) {
      // One waits already, so what is weighed is the noise alone.
      const worth = (loud: number) => {
        const s = after(act, loud);
        (s.run.mech![NOISE] as unknown as NoiseRun).waits = { kind: here(s).wait.kind, level: 1 };
        return digOnWorth(game, s.run, here(s));
      };
      expect([act, worth(2) > 0, worth(18) > 0]).toEqual([act, true, false]);
    }
  });

  it("opens on a run saved on a reward before it was, and leaves what the pack held", () => {
    const s = after(1);
    const held = s.run.mech![COURSE] as CourseRun;
    expect(held.on).toBeUndefined();
    const then = press(s, KEY).run.mech![COURSE] as CourseRun;
    expect(then).toEqual({ ...held, ore: then.ore, on: { act: 1, stop: s.run.map!.at, n: 1 } });
  });

  // A run saved before the last fight's noise was kept goes on: its dig is priced as after a silent one.
  it("goes on in a run saved before a fight's noise was kept", () => {
    const s = after(1);
    delete (s.run.mech![NOISE] as unknown as NoiseRun).fight;
    expect([here(s).loud, adds(s)]).toEqual([1, [16, 2 * t.digOnHealth[0]!, 3 * t.digOnHealth[0]!]]);
  });
});
