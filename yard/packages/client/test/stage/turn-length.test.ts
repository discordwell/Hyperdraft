// The enemy turn's length at each motion level against the trunk's (the earlier rule for this work: no beat grows
// without its name and size, input is never held, a skip clears everything, the off level is no slower than the trunk).
// An enemy that steps out of the row to strike Augie leads its act by the steps' time (theme/weight.ts STEP_OUT); the
// trunk's timing is the replay laid with no class and no step (the store's path at off), which is the trunk's own
// durations.ts and timeline.ts. Played in the real store with the stage driven beside it (stage-harness.ts), on the
// client's reference fights: the cellar's rats (small), five on the board with Big Sal (medium and heavy), the Peacoat
// (heavy), the Ragman's day (boss).

import { describe, expect, it } from "vitest";
import type { Delivered } from "../../src/shared/timeline/cue.ts";
import type { ReferenceId } from "../../src/shared/hooks/reference.ts";
import { referenceSession } from "../../src/shared/hooks/fixtures.ts";
import type { Weight } from "../../src/shared/theme/weight.ts";
import { ACT_LEAD, STEP_OUT, weightOf } from "../../src/shared/theme/weight.ts";
import { blockTimings } from "../../src/shared/timeline/durations.ts";
import { skin } from "../../src/shared/theme/skin.ts";
import { stageReach } from "../../src/stage/reach.ts";
import { endTurnEmpty, mount } from "./stage-harness.ts";

type Level = "trunk" | "off" | "light" | "lively";

/** Each act of the enemy turn: who, its class, its lead (start to first child), whether it struck Augie, the step it was timed by. */
type Act = { readonly uid: number; readonly weight: Weight; readonly lead: number; readonly strikes: boolean; readonly step: number };

function turn(ref: ReferenceId, level: Level): { readonly total: number; readonly turn: number; readonly acts: readonly Act[] } {
  const m = mount({ reduced: level === "off" });
  m.store.setSettings({ motion: level === "off" ? "reduced" : level === "lively" ? "lively" : "full" });
  if (level === "trunk") {
    // The trunk's timing: no class, no step (the store's own path at off, with the stage drawing).
    const play = m.store.timeline.play.bind(m.store.timeline);
    m.store.timeline.play = ({ weight: _w, step: _s, dash: _d, ...r }) => play(r);
  }
  m.store.load(referenceSession(ref));
  m.run(400);
  const d = m.driver()!.director;
  d.level = level === "lively" ? "lively" : "light";
  // The step each enemy's act was timed by, as the store asked the stage.
  const asked = new Map<number, number>();
  const fn = stageReach(m.store).get();
  if (fn !== null)
    stageReach(m.store).set({
      ...fn,
      step: (uid) => {
        const ms = fn.step(uid);
        asked.set(uid, ms);
        return ms;
      },
    });
  const kinds = new Map([...d.rigs.values()].filter((r) => typeof r.who === "number").map((r) => [r.who as number, weightOf(r.id, r.role)]));
  const from = m.cues.length;
  endTurnEmpty(m);
  const total = m.store.timeline.progress().total;
  m.settle();
  const cues = m.cues.slice(from).map((c) => c.d);
  const acts: Act[] = [];
  const edge = (e: "start" | "end") => cues.find((x) => x.cue.t === "block" && x.cue.block === "enemyTurn" && x.cue.edge === e)!.at;
  cues.forEach((c: Delivered, i) => {
    if (c.cue.t !== "block" || c.cue.block !== "enemyAct" || c.cue.edge !== "start" || typeof c.cue.actor !== "number") return;
    const uid = c.cue.actor;
    const next = cues[i + 1]!;
    const end = cues.findIndex((x, j) => j > i && x.cue.t === "block" && x.cue.block === "enemyAct" && x.cue.edge === "end");
    const strikes = cues.slice(i, end).some((x) => x.cue.t === "event" && x.cue.event.e === "hit" && x.cue.event.attack && x.cue.event.target.unit === "player");
    acts.push({ uid, weight: kinds.get(uid) ?? "medium", lead: next.at - c.at, strikes, step: asked.get(uid) ?? 0 });
  });
  return { total, turn: edge("end") - edge("start"), acts };
}

const REFS: readonly ReferenceId[] = ["v2-cellar", "v2-crowd5", "v2-elite", "v2-boss"];

describe("the enemy turn's length", () => {
  it("is the trunk's at off, and grows at light and lively only by each act's class lead and its step out of the row", () => {
    const grew = new Map<Weight, number[]>();
    for (const ref of REFS) {
      const trunk = turn(ref, "trunk");
      expect(turn(ref, "off"), ref).toEqual(trunk);
      for (const level of ["light", "lively"] as const) {
        const now = turn(ref, level);
        expect(now.acts.map((a) => a.uid), ref).toEqual(trunk.acts.map((a) => a.uid));
        let named = 0;
        let steps = 0;
        // A turn over the enemy turn's cap (SPEC §8.6) is drawn together, every act by one share: the trunk's at 3000 ms,
        // this one's at 3000 and the steps out it holds.
        const ft = trunk.acts[0]!.lead / blockTimings.enemyAct.lead;
        const fl = now.acts[0]!.lead / (ACT_LEAD[now.acts[0]!.weight] + (now.acts[0]!.strikes ? now.acts[0]!.step : 0));
        now.acts.forEach((a, i) => {
          const t = trunk.acts[i]!;
          // The trunk leads every act by 100 ms; the class's lead (named, 4.10) and the steps' time, on an act that strikes.
          expect(t.lead, `${ref} ${a.uid}`).toBeCloseTo(blockTimings.enemyAct.lead * ft, 6);
          const step = a.strikes ? a.step : 0;
          expect(a.lead, `${ref} ${level} ${a.uid} (${a.weight})`).toBeCloseTo((ACT_LEAD[a.weight] + step) * fl, 6);
          if (step > 0) expect(step, `${ref} ${a.uid}`).toBeGreaterThanOrEqual(STEP_OUT[a.weight].base);
          named += ACT_LEAD[a.weight] - blockTimings.enemyAct.lead + step;
          steps += step;
          if (a.strikes && level === "light") grew.set(a.weight, [...(grew.get(a.weight) ?? []), step]);
        });
        if (process.env["YARD_TURN_LOG"] !== undefined) console.log(`${ref} ${level}: turn ${Math.round(now.total)} ms against the trunk's ${Math.round(trunk.total)}; ${now.acts.map((a) => `${a.weight}${a.strikes ? ` +${a.step}` : " (no blow)"}`).join(", ")}`);
        if (ft < 1) expect(trunk.turn, ref).toBeCloseTo(skin.motion.enemyTurnCap, 6);
        if (fl < 1) expect(now.turn, `${ref} ${level}`).toBeCloseTo(skin.motion.enemyTurnCap + steps, 6);
        // Never shorter, and longer by no more than its acts' named leads, a heavy blow's pause (+40 a blow at most) and a
        // boss's fall (+400): input waits for nothing else.
        expect(now.total, `${ref} ${level}`).toBeGreaterThanOrEqual(trunk.total);
        expect(now.total - trunk.total, `${ref} ${level}`).toBeLessThanOrEqual(named + 40 * now.acts.length + 400 + 1e-6);
      }
    }
    // Every class strikes from the back of a row somewhere in these fights, and steps out to do it.
    for (const w of ["small", "medium", "heavy"] as const) expect(Math.max(...(grew.get(w) ?? [0])), w).toBeGreaterThan(0);
  });
});
