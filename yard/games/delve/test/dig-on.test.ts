// Dig on (2026-12-22; mechanics/course/digon.ts), in the pack's own runs: where it is offered, what it says before it is
// pressed and what it does, how often, its price for the test players, and that a run saved on a reward goes on.
//
// The run is played with every foe at 1 health, so the engine's quick player wins it in seconds; its rewards are then read
// and pressed in the pack itself.

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "../../../packages/core/src/index.ts";
import { cloneState, createLog, enemyDef, enemyId, legalAction, newRun, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { makeBot, publicModel } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { DIG_ON, digOnHere } from "../mechanics/course/digon.ts";
import { courseTuning } from "../mechanics/course/tuning.ts";
import { RISE, arrivalView, caseNoise } from "../mechanics/noise/index.ts";
import { waitsIn } from "../mechanics/noise/waits.ts";
import type { NoiseRun } from "../mechanics/types.ts";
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

describe("dig on (rule course.dig-on)", () => {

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
});
