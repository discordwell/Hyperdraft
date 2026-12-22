// The stage's beats (SPEC §8.1-8.6), checked on the director's rigs while the
// real store replays real steps: an enemy's hit reads as wind-up, strike,
// impact and return; an arrival walks in; a skip, Fast and reduced motion do
// what §8.1 says; and every replay of random runs leaves the stage at rest.

import { describe, expect, it } from "vitest";
import { legalOf } from "../../src/shared/app/legal.ts";
import { noir } from "@yard/content-noir";
import { saveSession } from "../../src/shared/hooks/fixtures.ts";
import { frameSessions } from "../shared/frames.ts";
import type { Delivered } from "../../src/shared/timeline/cue.ts";
import { beat } from "../../src/stage/director.ts";
import { endTurnEmpty, firstEncounter, mount, upToASwing } from "./stage-harness.ts";

const isHit = (d: Delivered) => d.cue.t === "event" && d.cue.event.e === "hit";
const isArrival = (d: Delivered) => d.cue.t === "event" && d.cue.event.e === "arrived";

describe("the stage", () => {
  it("plays an enemy's hit as wind-up, strike, impact with hit-stop, and return (S12)", () => {
    const m = firstEncounter();
    upToASwing(m);
    const slot = m.look(1, m.now())!.x;
    const augieAt = m.look("augie", m.now())!.x;
    endTurnEmpty(m);
    m.settle();
    const hit = m.cues.find((c) => isHit(c.d));
    expect(hit, "the Ragpicker's hit").toBeDefined();
    const t = hit!.t;
    // Out of the row: the Ragpicker cannot reach Augie from its slot, so in the act's lead it steps out toward him (the
    // owner, BRIEF 5.4: a blow reaches the man it hits), then winds up from there, pulled back, still in its idle pose,
    // and in the lead's last 40 ms travels in (notes/motion-design.md 4.6).
    const act = m.cues.find((c) => c.d.cue.t === "block" && c.d.cue.block === "enemyAct" && c.d.cue.edge === "start")!.t;
    expect(m.look(1, act)!.x).toBeCloseTo(slot, 3);
    let out = slot;
    for (let u = act; u < t - 45; u += 8) out = Math.min(out, m.look(1, u)!.x);
    expect(out).toBeLessThan(slot - 40);
    const windUp = m.look(1, t - 45)!;
    expect(windUp.x).toBeGreaterThan(out + 10);
    expect(windUp.x).toBeLessThan(slot);
    expect(windUp.pose).toBe("idle");
    // The travel in ends on the blow the timeline lays, wherever it lands in the act (stage/driver.ts `firstBlow`).
    expect(m.look(1, t - 5)!.x).toBeLessThan(windUp.x - 20);
    // S12, 40 ms after the hit starts: the attack pose at full lunge; Augie in his hurt pose, flashing paper, knocked back.
    const enemy = m.look(1, t + 40)!;
    const augie = m.look("augie", t + 40)!;
    expect(enemy.pose).toBe("attack");
    expect(slot - enemy.x).toBeGreaterThan(60);
    expect(augie.pose).toBe("hurt");
    // A figure keeps its latest flash alone, so it is read on the turn's last blow.
    expect(m.look("augie", m.cues.filter((c) => isHit(c.d)).at(-1)!.t + 40)!.flash).toBe(true);
    expect(augieAt - augie.x).toBeGreaterThan(10);
    // Hit-stop: the attacker holds its lunge until the stop ends.
    expect(m.look(1, t + beat.strike + 60)!.x).toBe(enemy.x);
    // Return: back in its slot, idle, by the end of the enemies' turn; Augie stands where he stood.
    const end = m.cues.filter((c) => c.d.cue.t === "block" && c.d.cue.block === "enemyTurn" && c.d.cue.edge === "end").at(-1)!.t;
    const after = m.look(1, end)!;
    expect(after.pose).toBe("idle");
    expect(Math.abs(after.x - slot)).toBeLessThan(1);
    expect(Math.abs(m.look("augie", end + 400)!.x - augieAt)).toBeLessThan(1);
    expect(m.look("augie", end + 400)!.pose).toBe(m.driver()!.director.rigs.get("augie")!.rest);
  });

  // Regression (2026-12-03): the `arrived` cue runs before React places the new enemy, so the skeleton's arrive() found no figure and arrivals never moved.
  it("walks an arriving enemy in from the right edge, out of the dark", () => {
    const m = firstEncounter();
    endTurnEmpty(m);
    m.settle();
    const arrival = m.cues.find((c) => isArrival(c.d));
    expect(arrival, "the Scene's second Ragpicker").toBeDefined();
    const uid = (arrival!.d.cue as { event: { enemy: number } }).event.enemy;
    const landed = m.look(uid, arrival!.t + beat.walk + 50)!;
    const walking = m.look(uid, arrival!.t + 60)!;
    expect(walking.x).toBeGreaterThan(landed.x + 100);
    // ui-v2 section 9: it brightens to full colour as it walks in.
    expect(walking.value).toBeLessThan(0.5);
    expect(landed.value).toBe(1);
    expect(landed.ink).toBe(false);
    expect(m.driver()!.director.rigs.get(uid)!.id).toBe("ragpicker");
  });

  // Regression (2026-12-03): a skip delivers the rest of the replay as snaps, and the skeleton ignored snaps, so the enemyAct end that resets the pose never ran.
  it("leaves no one mid-move after a skip", () => {
    const m = firstEncounter();
    upToASwing(m);
    endTurnEmpty(m);
    // Into the Ragpicker's act, past its hit.
    for (let i = 0; i < 200 && !m.cues.some((c) => isHit(c.d)); i++) m.run(16);
    m.run(40);
    expect(m.look(1, m.now())!.pose).toBe("attack");
    m.store.skip();
    m.store.skip();
    m.run(16);
    expect(m.store.getSnapshot().busy).toBe(false);
    const t = m.now();
    for (const [who, r] of m.driver()!.director.rigs) {
      const s = m.look(who, t)!;
      // At rest: an enemy idle, Augie in his step's pose (encounter v2 2.6).
      expect(s.pose, String(who)).toBe(r.rest);
      expect(s.x, String(who)).toBeCloseTo(r.slot.final(), 5);
      expect(s.ink).toBe(false);
    }
  });

  // Regression (2026-12-03): the skeleton timed motion on the client's clock, so Fast and a skip's 4 times speed left the stage behind the replay.
  it("runs the stage at the replay's speed: Fast doubles it, a skip quadruples it", () => {
    const m = firstEncounter({ speed: "fast" });
    endTurnEmpty(m);
    m.run(16);
    const a = m.now();
    m.run(96);
    expect(m.now() - a).toBeCloseTo(192, 0);
    m.store.skip();
    const b = m.now();
    m.run(48);
    expect(m.now() - b).toBeCloseTo(48 * 4 * 2, 0);
  });

  it("keeps every cut and drops every move under reduced motion (SPEC §8.1)", () => {
    const m = firstEncounter({ reduced: true });
    upToASwing(m);
    const slot = m.look(1, m.now())!.x;
    const augieAt = m.look("augie", m.now())!.x;
    endTurnEmpty(m);
    for (let i = 0; i < 300 && !m.cues.some((c) => isHit(c.d)); i++) m.run(8);
    m.run(40);
    const enemy = m.look(1, m.now())!;
    const augie = m.look("augie", m.now())!;
    expect(enemy.pose).toBe("attack");
    expect(enemy.x).toBe(slot);
    expect(augie.pose).toBe("hurt");
    expect(augie.x).toBe(augieAt);
    expect(augie.flash).toBe(false);
    expect(augie.rotation).toBe(0);
  });

  it("ends every replay from the recorded fight states with each figure at rest and the lamp on Augie", () => {
    let checked = 0;
    // Every fight state real play recorded (loops/frames.jsonl): from each, the turn ended (most) or a card played.
    let n = 0;
    for (const { frame, obs } of frameSessions((o) => o.screen.view === "encounter" && o.legal.length > 0)) {
      const m = mount({ prune: true });
      m.store.load(saveSession(noir, structuredClone(frame.save)));
      m.settle();
      m.run(400);
      const ends = legalOf(obs, "endTurn");
      const plays = legalOf(obs, "play");
      const key = n++ % 3 === 2 && plays.length > 0 ? plays[0]!.key : ends.length > 0 ? ends[ends.length - 1]!.key : obs.legal[0]!.key;
      expect(m.store.press(key)).toBeNull();
      m.settle();
      // 1600, not 1200 (the one tuning's frames, 2026-12-08): from run/careless/hard/1056080/94 a figure's slide to its
      // slot ends between 1200 and 1600 ms after the replay (1.44 px short at 1200, at rest by 1600).
      m.run(1600);
      const d = m.driver();
      if (d === null || m.store.getSnapshot().screen !== "encounter") continue;
      const t = m.now();
      expect(d.director.lampHolder(), frame.id).toBe("augie");
      for (const [who, rig] of d.director.rigs) {
        const s = m.look(who, t)!;
        const at = `${frame.id} ${String(who)}`;
        expect(rig.leaveAt, at).toBeNull();
        expect(s.pose, at).toBe(rig.rest);
        expect(s.x, at).toBeCloseTo(rig.slot.final(), 3);
        expect(s.y, at).toBeCloseTo(rig.feetY, 3);
        expect(s.ink, at).toBe(false);
        expect(s.drain, at).toBe(0);
        expect(s.pool, at).toBeCloseTo(who === "augie" ? 1 : rig.kind === "fighter" ? 0.55 : 0, 3);
      }
      expect(d.director.fx.filter((f) => f.t1 > t)).toEqual([]);
      checked++;
      m.run(400);
    }
    expect(checked).toBeGreaterThan(60);
    // Every recorded fight state is replayed: 2.3 s alone on the doubled pool's frames (2026-12-20); the default 5 s cut
    // the test off beside the suite's other files on a loaded machine.
  }, 30_000);
});
