// The enemy turn's length at each motion level: an act leads by its actor's class and the points of its blow
// (theme/weight.ts `actLead`), and one that steps out of the row to strike Augie by the steps' time more (STEP_OUT). With
// motion off everybody is timed as a man. Played in the real store with the stage driven beside it (stage-harness.ts), on
// the client's reference fights: the cellar's rats (small), five on the board with Big Sal (medium and heavy), the
// Peacoat (heavy), the Ragman's day (boss).

import { describe, expect, it } from "vitest";
import type { Delivered } from "../../src/shared/timeline/cue.ts";
import type { ReferenceId } from "../../src/shared/hooks/reference.ts";
import { referenceSession } from "../../src/shared/hooks/fixtures.ts";
import type { Weight } from "../../src/shared/theme/weight.ts";
import { STEP_OUT, actLead, weightOf } from "../../src/shared/theme/weight.ts";
import { skin } from "../../src/shared/theme/skin.ts";
import { stageReach } from "../../src/stage/reach.ts";
import { endTurnEmpty, mount } from "./stage-harness.ts";

type Level = "plain" | "off" | "light" | "lively";

/** Each act of the enemy turn: who, its class, its lead (start to first child), the points of its first blow on Augie (null for none), the step it was timed by. */
type Act = { readonly uid: number; readonly weight: Weight; readonly lead: number; readonly points: number | null; readonly step: number };

function turn(ref: ReferenceId, level: Level): { readonly total: number; readonly turn: number; readonly acts: readonly Act[] } {
  const m = mount({ reduced: level === "off" });
  m.store.setSettings({ motion: level === "off" ? "reduced" : level === "lively" ? "lively" : "full" });
  if (level === "plain") {
    // No class, no step: the store's own path at off, with the stage drawing.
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
    const first = cues.slice(i, end).find((x) => x.cue.t === "event" && x.cue.event.e === "hit" && x.cue.event.attack && x.cue.event.target.unit === "player");
    const points = first?.cue.t === "event" && first.cue.event.e === "hit" ? first.cue.event.amount : null;
    acts.push({ uid, weight: kinds.get(uid) ?? "medium", lead: next.at - c.at, points, step: points === null ? 0 : (asked.get(uid) ?? 0) });
  });
  return { total, turn: edge("end") - edge("start"), acts };
}

const REFS: readonly ReferenceId[] = ["v2-cellar", "v2-crowd5", "v2-elite", "v2-boss"];

describe("the enemy turn's length", () => {
  it("is one length for everybody at off, and grows only by each act's class and its step out of the row", () => {
    const stepped = new Map<Weight, number>();
    for (const ref of REFS) {
      const plain = turn(ref, "plain");
      expect(turn(ref, "off"), ref).toEqual(plain);
      for (const level of ["light", "lively"] as const) {
        const now = turn(ref, level);
        expect(now.acts.map((a) => a.uid), ref).toEqual(plain.acts.map((a) => a.uid));
        const acting = now.acts.filter((a) => a.lead > 0);
        const steps = acting.reduce((n, a) => n + a.step, 0);
        // A turn over the enemy turn's cap is drawn together, every act by one share; the steps out it holds come on top.
        const want = (a: Act) => actLead(a.weight, a.points) + a.step;
        const share = acting[0]!.lead / want(acting[0]!);
        for (const a of acting) {
          expect(a.lead, `${ref} ${level} ${a.uid} (${a.weight})`).toBeCloseTo(want(a) * share, 6);
          if (a.step > 0) {
            expect(a.step, `${ref} ${a.uid}`).toBeGreaterThanOrEqual(STEP_OUT[a.weight].base);
            stepped.set(a.weight, a.step);
          }
        }
        expect(share, ref).toBeLessThanOrEqual(1 + 1e-9);
        if (share < 1 - 1e-9) expect(now.turn, `${ref} ${level}`).toBeCloseTo(skin.motion.enemyTurnCap + steps, 6);
        if (process.env["YARD_TURN_LOG"] !== undefined) console.log(`${ref} ${level}: turn ${Math.round(now.turn)} ms, all ${Math.round(now.total)}, at off ${Math.round(plain.total)}; ${now.acts.map((a) => `${a.weight} ${a.points ?? "no blow"} +${a.step}`).join(", ")}`);
      }
    }
    // Every class strikes from the back of a row somewhere in these fights, and steps out to do it.
    for (const w of ["small", "medium", "heavy"] as const) expect(stepped.get(w) ?? 0, w).toBeGreaterThan(0);
  });
});
