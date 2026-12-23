// The event player ends where the state is (SPEC §3.2 rule 4, §16): for every
// step of whole runs, replaying the step's player events through the timeline
// leaves the displayed facts equal to observe() of the new state, at Normal,
// at Instant and with a skip injected mid-replay. Also: an enemy turn fits
// its 3-second budget (§8.6), and the derived actor of every enemyAct block
// is the enemy the block names (§8.3).

import { describe, expect, it } from "vitest";
import type { EnemyId, EnemyUid, Observation } from "@yard/core";
import { noir } from "@yard/content-noir";
import { ManualClock } from "../../src/shared/timeline/clock.ts";
import type { Speed } from "../../src/shared/timeline/durations.ts";
import { sameShown } from "../../src/shared/timeline/display.ts";
import { Timeline, layoutReplay } from "../../src/shared/timeline/timeline.ts";
import type { Policy } from "./runs.ts";
import { playRun } from "./runs.ts";
import { skin } from "../../src/shared/theme/skin.ts";

type Mode = { readonly speed: Speed; readonly skipAt: number | null };

function replayRuns(seeds: readonly number[], policy: Policy, mode: Mode): { steps: number; mismatches: string[] } {
  let steps = 0;
  const mismatches: string[] = [];
  for (const s of seeds) {
    const clock = new ManualClock();
    let timeline: Timeline | null = null;
    playRun(s, policy, ({ session, committed, index }) => {
      // The timeline starts from the view the screen showed before the run's first step.
      timeline ??= new Timeline(clock, committed.from, { strict: true });
      timeline.speed = mode.speed;
      timeline.play(committed.replay);
      let frames = 0;
      while (timeline.busy()) {
        if (mode.skipAt !== null && frames === mode.skipAt) timeline.skip();
        if (mode.skipAt !== null && frames === mode.skipAt + 2) timeline.skip();
        clock.advance(48);
        if (++frames > 1000) throw new Error("replay never settled");
      }
      steps++;
      const d = sameShown(timeline.view(), session.obs());
      if (d !== null) mismatches.push(`seed ${s} step ${index} (${committed.action.t}): ${d}`);
    });
  }
  return { steps, mismatches };
}

describe("the event player", () => {
  it("lands on observe() after every step of random and greedy runs, at every speed and with skips", () => {
    const modes: Mode[] = [
      { speed: "normal", skipAt: null },
      { speed: "instant", skipAt: null },
      { speed: "fast", skipAt: 3 },
    ];
    for (const mode of modes) {
      const random = replayRuns([1, 2, 3, 4], "random", mode);
      const greedy = replayRuns([5, 6], "greedy", mode);
      expect(random.mismatches.concat(greedy.mismatches)).toEqual([]);
      expect(random.steps + greedy.steps).toBeGreaterThan(200);
    }
  });

  it("fits every enemy turn in its cap at Normal, and names the right actor", () => {
    let turns = 0;
    let acts = 0;
    const wrong: string[] = [];
    // As many random runs as show fifty turns of theirs: how far one gets moves with the fights.
    for (let s = 11; s < 60 && (turns <= 50 || acts <= 50); s++) {
      let names = new Map<EnemyUid, string>();
      playRun(s, "random", ({ committed }) => {
        names = enemyNames(committed.before, names);
        const laid = layoutReplay(committed.from, committed.replay.events, [], "normal");
        let started: number | null = null;
        for (const c of laid.cues) {
          if (c.cue.t === "event" && c.cue.event.e === "arrived") names.set(c.cue.event.enemy, enemyName(c.cue.event.def));
          if (c.cue.t !== "block") continue;
          if (c.cue.block === "enemyTurn") {
            if (c.cue.edge === "start") started = c.at;
            else if (started !== null) {
              turns++;
              expect(c.at - started).toBeLessThanOrEqual(skin.motion.enemyTurnCap);
            }
          }
          if (c.cue.block === "enemyAct" && c.cue.edge === "start") {
            acts++;
            const actor = c.cue.actor;
            const name = typeof actor === "number" ? names.get(actor) : undefined;
            if (name !== c.cue.label) wrong.push(`seed ${s}: actor ${String(actor)} is ${name}, block says ${c.cue.label}`);
          }
        }
      });
    }
    expect(wrong).toEqual([]);
    expect(turns).toBeGreaterThan(50);
    expect(acts).toBeGreaterThan(50);
  });
});

function enemyName(def: EnemyId): string {
  return noir.content.enemies[def]?.name ?? def;
}

function enemyNames(obs: Observation, known: Map<EnemyUid, string>): Map<EnemyUid, string> {
  if (obs.screen.view !== "encounter") return new Map();
  const m = new Map(known);
  for (const e of obs.screen.enemies) m.set(e.uid, e.name);
  return m;
}
