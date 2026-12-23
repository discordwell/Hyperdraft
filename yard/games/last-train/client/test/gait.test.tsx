import { describe, expect, it } from "vitest";
import { allLegPoses, bodyLift, boundPose, feetFor, footInto, beatOf, periodFor, phaseOf, solveTwoBone, type FootSpec } from "../rail/gait.ts";
import { RUNNER_SIZE } from "../rail/runner-cuts.ts";
import { Travel } from "../rail/travel.ts";
import { SIZES } from "../sizes.tsx";

const deg = Math.PI / 180;

describe("heeler foot paths", () => {
  const foot: FootSpec = { phase: 0, front: 10, back: 70, ground: 100, lift: 40, stance: 0.46 };

  it("carries a planted paw backwards at one height, then folds it forward", () => {
    const a = { x: 0, y: 0, contact: false, folded: 0 };
    const b = { x: 0, y: 0, contact: false, folded: 0 };
    footInto(a, 0.08, foot);
    footInto(b, 0.32, foot);
    expect(a.contact).toBe(true);
    expect(b.contact).toBe(true);
    expect(b.x).toBeGreaterThan(a.x);
    expect(a.y).toBe(foot.ground);
    expect(b.y).toBe(foot.ground);
    footInto(a, 0.72, foot);
    expect(a.contact).toBe(false);
    expect(a.y).toBeLessThan(foot.ground);
    expect(a.folded).toBeGreaterThan(0);
  });

  it("uses the prescribed hind flight fore flight windows", () => {
    const fs = feetFor("heeler");
    expect(fs[2]!.phase).toBe(0);
    expect(fs[2]!.stance).toBeCloseTo(0.27);
    expect(fs[3]!.phase).toBeCloseTo(0.05);
    expect(fs[0]!.phase).toBeCloseTo(0.46);
    expect(fs[1]!.phase).toBeCloseTo(0.56);
    const p = { x: 0, y: 0, contact: false, folded: 0 };
    expect(fs.every((f) => !footInto(p, 0.40, f).contact)).toBe(true);
    expect(fs.every((f) => !footInto(p, 0.90, f).contact)).toBe(true);
    expect(bodyLift(0.40, fs)).toBeGreaterThan(0);
    expect(bodyLift(0.90, fs)).toBeGreaterThan(0);
  });

  it("runs quicker at a highball without a leap of the legs, and keeps neighbouring dogs out of step", () => {
    // Ten minutes in, a train gathers to a highball: from one frame to the next no dog goes a tenth of a bound.
    const travel = new Travel();
    travel.load(5);
    for (let i = 0; i < 36000; ++i) travel.step(1000 / 60);
    const steps: number[] = [];
    travel.whistle();
    for (let i = 0; i < 180; ++i) {
      const before = beatOf(travel.stride, periodFor("heeler", 0.6), 0.6);
      travel.step(1000 / 60);
      steps.push(beatOf(travel.stride, periodFor("heeler", 0.6), 0.6) - before);
    }
    expect(Math.min(...steps)).toBeGreaterThan(0);
    expect(Math.max(...steps)).toBeLessThan(0.11);
    expect(Math.max(...steps)).toBeGreaterThan(1.7 * steps[0]!);
    expect(phaseOf(0.5961801263)).not.toBeCloseTo(phaseOf(0.3978893638), 4);
    expect(periodFor("heeler", 0.5961801263)).not.toBeCloseTo(periodFor("heeler", 0.3978893638), 3);
  });

  it("solves the knee on the requested side of the reach", () => {
    const knee = solveTwoBone([0, 0], { x: 80, y: 100 }, 90, 90, 1);
    expect(Math.hypot(knee.x, knee.y)).toBeCloseTo(90, 3);
    expect(knee.x * 100 - knee.y * 80).toBeLessThan(0);
  });

  it("keeps each painted leg reachable and within its turn limits for 240 phases", () => {
    const previous: Record<string, { hip: number; stifle: number; paw: number }> = {};
    for (let i = 0; i < 240; ++i) {
      const u = i / 240;
      for (const [name, pose] of Object.entries(allLegPoses(u, i % 2))) {
        expect(pose.foot.y).toBeGreaterThanOrEqual(pose.hip.y);
        expect(pose.hipTurn / deg).toBeGreaterThanOrEqual(-45.01);
        expect(pose.hipTurn / deg).toBeLessThanOrEqual(45.01);
        expect(pose.stifleTurn / deg).toBeGreaterThanOrEqual(-70.01);
        expect(pose.stifleTurn / deg).toBeLessThanOrEqual(30.01);
        expect(pose.pawTurn / deg).toBeGreaterThanOrEqual(-40.01);
        expect(pose.pawTurn / deg).toBeLessThanOrEqual(40.01);
        const old = previous[name];
        if (pose.foot.contact) expect(pose.foot.y).toBeCloseTo(feetFor("heeler")[name === "farFore" ? 0 : name === "nearFore" ? 1 : name === "farHind" ? 2 : 3]!.ground, 6);
        if (old !== undefined) {
          expect(Math.abs(pose.hipTurn / deg - old.hip)).toBeLessThan(12.1);
          expect(Math.abs(pose.stifleTurn / deg - old.stifle)).toBeLessThan(12.1);
          expect(Math.abs(pose.pawTurn / deg - old.paw)).toBeLessThan(12.1);
        }
        previous[name] = { hip: pose.hipTurn / deg, stifle: pose.stifleTurn / deg, paw: pose.pawTurn / deg };
      }
      expect(boundPose(u, 1).lift).toBeGreaterThanOrEqual(0);
    }
  });
});

describe("runner painting size", () => {
  it("keeps the generated heeler sheet tied to its idle painting", () => {
    const [w, h] = RUNNER_SIZE.heeler!;
    expect(SIZES["char.heeler.idle"]).toMatchObject({ w, h });
  });
});
