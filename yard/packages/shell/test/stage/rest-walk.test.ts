// The page rests once every figure stands where the scene puts it (stage/timeline.ts `REST_HOLD_MS`, director.ts
// `placed`). Regression (ask T7-rest-walk, the second game's slice, 2026-12-10): when a Work ended and the foes closed
// up, the page reported rest before the last walk's last pixels, so a foe stood bare (no plate, health or intent) for
// 0.15 to 0.22 s of the turn, in 14 of 51 Works at 1024; and the hero walked home from a blow after rest. Here, on the
// stage's driver and a real replayer: a foe felled, the one behind it closing up, and a blow struck from a step out, at
// each motion level. At the first moment the replay is no longer busy every figure stands in its place (counted present,
// so its parts are drawn), none moves after, and the rest came no later than the last walk's end.

import { describe, expect, it } from "vitest";
import type { Log, MotionSetting } from "../../src/game.ts";
import { Told } from "../../src/stage/told.ts";
import type { Mounted } from "./stage-harness.ts";
import type { FxEvent } from "./fixture.ts";
import { act } from "./fixture.ts";
import { mount } from "./stage-harness.ts";

/** The hero's blow on e1, which fells it (on the blow's own cue, or after it); e2 closes up to e1's place. */
function felled(killing = true): Log<FxEvent> {
  const [blow] = act("hero", "e1", { amount: 20 });
  const strike = (blow as { readonly children: readonly FxEvent[] }).children[0]!;
  const fall: FxEvent[] = killing ? [{ e: "kill", who: "e1", amount: 20 }] : [{ e: "hurt", who: "e1", amount: 20 }, { e: "fall", who: "e1", how: "fall" }];
  return [{ block: "act", label: "hero", children: [strike, ...fall] }];
}

/** Where each figure is drawn (its place and its step out), at stage time `t`. */
function drawn(m: Mounted, t: number): Record<string, number> {
  return Object.fromEntries([...m.driver.director.rigs.values()].map((r) => [r.who, r.slot.at(t) + r.lunge.at(t)]));
}

/** Runs the replay frame by frame and reads the moment it rests, and when the stage's last move ended. */
function rest(motion: MotionSetting, log: Log<FxEvent>): { readonly rest: number; readonly placedAt: number; readonly present: readonly string[]; readonly after: number; readonly m: Mounted } {
  const m = mount([{ id: "e1" }, { id: "e2" }], { motion, closeUp: true, prune: true });
  // The fight's start has run: everyone stands in place.
  m.run(3000);
  m.driver.director.present(m.now());
  m.play(log);
  let placedAt = Number.NaN;
  for (let i = 0; i < 1000 && m.replayer.busy(); i++) {
    m.run(16);
    const t = m.now();
    m.driver.director.present(t);
    if (Number.isNaN(placedAt) && m.driver.director.placed(t)) placedAt = t;
    if (!m.driver.director.placed(t)) placedAt = Number.NaN;
  }
  const at = m.now();
  const present = m.driver.director.present(at);
  const still = drawn(m, at);
  let after = 0;
  for (let t = at; t < at + 2000; t += 16) {
    const now = drawn(m, t);
    for (const [who, x] of Object.entries(now)) if (still[who] !== undefined) after = Math.max(after, Math.abs(x - still[who]!));
  }
  return { rest: at, placedAt, present, after, m };
}

describe("the page's rest after a step", () => {
  for (const motion of ["full", "lively"] as const)
    for (const killing of [true, false])
    it(`waits for a foe closing up and the hero's walk home, at ${motion === "full" ? "light" : motion}, the fall ${killing ? "on" : "after"} the blow`, () => {
      const r = rest(motion, felled(killing));
      expect(r.m.driver.director.rigs.get("e2")!.slot.final(), "e2 closes up to e1's place").toBe(900);
      expect(r.m.driver.director.placed(r.rest), "every figure in its place at rest").toBe(true);
      expect([...r.present].sort(), "every standing figure counted present at rest, so its parts are drawn").toEqual(["e2", "hero"]);
      expect(r.after, "no figure moves after rest (px)").toBeLessThan(0.5);
      // No later than it must: rest comes within a frame of the last walk's end.
      expect(r.rest - r.placedAt).toBeLessThanOrEqual(16);
    });

  it("waits for nothing at off, where every figure stands in its place at once and nothing waits for a fall", () => {
    const r = rest("reduced", felled(false));
    expect(r.m.driver.director.placed(r.rest)).toBe(true);
    // The fallen foe holds its pose 80 ms after rest at off, as before; the two left stand in their places.
    expect([...r.present].sort()).toEqual(["e1", "e2", "hero"]);
    expect(r.m.driver.director.rigs.get("e2")!.slot.at(r.rest)).toBe(900);
    expect(r.after).toBeLessThan(0.5);
    // The step rests as its cues end (the hit's number read), as before the hold: the fallen foe's 80 ms is not waited for.
    const cues = r.m.cues.at(-1)!;
    expect(r.rest - (cues.t + cues.d.dur)).toBeLessThanOrEqual(16);
  });

  // The last foe's blow, then a fall that closes the row up while it walks home (ask T7-rest-walk: "After its blow the
  // last foe still walks back to its old place and then on to its new one", x 810 then x 650).
  for (const motion of ["full", "lively"] as const)
    it(`walks a foe coming home from its blow straight to its new place when the row closes up, at ${motion === "full" ? "light" : motion}`, () => {
      const m = mount([{ id: "e1" }, { id: "e2" }], { motion, closeUp: true, prune: true });
      m.run(3000);
      m.driver.director.present(m.now());
      const [blow] = act("e2", "hero", { amount: 4 });
      m.play([blow!, { e: "fall", who: "e1", how: "fall" }]);
      const old = 1060;
      const path: { readonly t: number; readonly x: number }[] = [];
      for (let i = 0; i < 400 && m.replayer.busy(); i++) {
        m.run(16);
        const r = m.driver.director.rigs.get("e2")!;
        path.push({ t: m.now(), x: r.slot.at(m.now()) + r.lunge.at(m.now()) });
      }
      const far = path.reduce((a, b) => (Math.abs(b.x - old) > Math.abs(a.x - old) ? b : a));
      expect(Math.abs(far.x - old), "it steps out to strike").toBeGreaterThan(100);
      const back = path.filter((p) => p.t > far.t);
      // From its blow it heads for its new place: it never stands at its old one on the way.
      const atOld = back.filter((p) => Math.abs(p.x - old) < 20).length * 16;
      expect(atOld, `ms within 20 px of its old place on the way to its new one`).toBeLessThan(120);
      for (let i = 1; i < back.length; i++) expect(Math.sign(back[i]!.x - back[i - 1]!.x) * Math.sign(900 - far.x), `it turns back at ${Math.round(back[i]!.t)} ms`).toBeGreaterThanOrEqual(0);
      expect(back.at(-1)!.x).toBeCloseTo(900, 0);
      expect(m.driver.director.placed(m.now())).toBe(true);
    });

  // Regression (gfx/input/rest.spec.ts on the game whose foes come in as the room is cleared, 2026-12-22): where one frame
  // outlasted a newcomer's whole walk in, its cue landed and the replay ended in that frame, before the scene had placed
  // it, so the page rested with a foe whose plate and intent it had yet to show.
  for (const frame of [16, 900, 4000])
    it(`does not rest before the page has shown the parts of a foe who came in on the last cue, at ${frame} ms a frame`, () => {
      const m = mount([{ id: "e1" }, { id: "e2" }], { motion: "full", gone: ["e2"], prune: true });
      const director = m.driver.director;
      // The page as either stage tells it (stage/app.ts, cinema/stage.tsx): who stands, and whether their parts are up.
      let shown: readonly string[] = [];
      const told = new Told(m.clock, (ids) => (shown = ids));
      m.replayer.setPlaced(() => director.placed(m.now()) && told.shown(director.present(m.now())));
      m.run(3000);
      told.tell(director.present(m.now()));
      m.play([...act("hero", "e1", { amount: 5 }), { e: "enter", who: "e2", from: "right" }]);
      for (let i = 0; i < 1000 && m.replayer.busy(); i++) {
        m.run(frame, frame);
        // As either stage does with every picture it draws.
        told.tell(director.present(m.now()));
      }
      expect(m.replayer.busy()).toBe(false);
      expect([...shown].sort(), "everyone who stands has been told").toEqual(["e1", "e2", "hero"]);
      expect(told.shown(director.present(m.now())), "and their parts have had their fade").toBe(true);
    });

  it("rests no later than its hold when a figure never comes to its place", () => {
    const m = mount([{ id: "e1" }, { id: "e2" }], { motion: "full", closeUp: true });
    m.run(3000);
    const director = m.driver.director;
    const placed = director.placed.bind(director);
    director.placed = () => false;
    m.play(felled());
    const t0 = m.now();
    m.settle(20_000);
    director.placed = placed;
    expect(m.replayer.busy()).toBe(false);
    expect(m.now() - t0).toBeLessThan(8000);
  });
});
