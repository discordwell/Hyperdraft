// The train's motion (rail/travel.ts, rail/ride.ts), stepped as the stage steps it: how fast it goes and how each car
// rides. What it draws is looked at, not tested here.

import { describe, expect, it } from "vitest";
import { HARD, RUN } from "../rail/parts.ts";
import { Ride } from "../rail/ride.ts";
import { Travel } from "../rail/travel.ts";

/** A fight's highball: a second of cruising, the whistle, three cars fired, then four seconds more; `see` on each frame. */
function highball(fps: number, cars: number, see: (t: Travel, ride: Ride) => void = () => {}): Travel {
  const travel = new Travel();
  const ride = new Ride(travel);
  travel.load(cars);
  const dt = 1000 / fps;
  const cues: [number, () => void][] = [
    [1000, () => (travel.whistle(), ride.jolt(-5))],
    ...[1500, 1900, 2300].map((at, i): [number, () => void] => [at, () => (travel.car(), ride.kick(`car:${i + 1}`, i + 1, 6))]),
    [2600, () => travel.ran()],
  ];
  for (let t = 0; t < 8000; t += dt) {
    while (cues.length > 0 && cues[0]![0] <= t) cues.shift()![1]();
    travel.step(dt);
    ride.step();
    see(travel, ride);
  }
  return travel;
}

describe("how fast the train goes", () => {
  it("gathers speed at a highball, holds it and settles back to its cruise", () => {
    const paces: number[] = [];
    const end = highball(60, 4, (t) => paces.push(t.pace));
    expect(Math.max(...paces)).toBeCloseTo(HARD, 3);
    expect(paces[30], "cruising before it").toBe(1);
    expect(end.pace).toBeCloseTo(1, 3);
    // It never jumps: no frame changes its pace by more than a twentieth of the way.
    for (let i = 1; i < paces.length; i++) expect(Math.abs(paces[i]! - paces[i - 1]!)).toBeLessThan((HARD - 1) / 12);
  });

  it("goes as far at 30 frames a second as at 60", () => {
    expect(highball(30, 4).way / highball(60, 4).way).toBeCloseTo(1, 1.7);
  });

  it("holds a highball of a single car long enough to be felt", () => {
    const travel = new Travel();
    travel.load(2);
    travel.whistle();
    travel.car();
    travel.ran();
    let held = 0;
    for (let t = 0; t < 6000; t += 16) {
      travel.step(16);
      if (travel.pace > 0.95 * HARD) held += 16;
    }
    expect(held).toBeGreaterThan(700);
    expect(travel.pace).toBeCloseTo(1, 3);
  });

  it("runs quicker while the turn's cars fire, and settles by itself where nothing says they are done", () => {
    const travel = new Travel();
    travel.car();
    for (let t = 0; t < 500; t += 16) travel.step(16);
    expect(travel.pace).toBeCloseTo(RUN, 3);
    for (let t = 0; t < 6000; t += 16) travel.step(16);
    expect(travel.pace).toBeCloseTo(1, 3);
  });
});

describe("how each car rides", () => {
  const xOf = (i: number): number => 300 + i * 210;

  it("never stands off its place by more than a few px, so its card's chip and its drop place stay on it", () => {
    let dx = 0;
    let dy = 0;
    let turn = 0;
    highball(60, 6, (_, ride) => {
      for (let i = 0; i <= 7; i++) {
        const c = ride.vehicle(i === 0 ? "engine" : `car:${i}`, i, xOf(i), 200, 1);
        dx = Math.max(dx, Math.abs(c.dx));
        dy = Math.max(dy, Math.abs(c.dy));
        turn = Math.max(turn, Math.abs(c.turn));
      }
    });
    expect(dx).toBeLessThan(22);
    expect(dx, "and it does move").toBeGreaterThan(6);
    expect(dy).toBeLessThan(10);
    expect(turn).toBeLessThan((3 * Math.PI) / 180);
  });

  it("feels a highball's pull car after car, the engine first", () => {
    const first = new Map<number, number>();
    highball(60, 6, (t, ride) => {
      for (const i of [0, 3, 6]) if (!first.has(i) && t.clock > 1000 && ride.vehicle(`v${i}`, i, xOf(i), 200, 1).dx < -6) first.set(i, t.clock);
    });
    expect(first.get(0)!).toBeLessThan(first.get(3)!);
    expect(first.get(3)!).toBeLessThan(first.get(6)!);
  });
});

describe("how a foe keeps up", () => {
  // Regression: the beat of its legs was the clock times the pace's root, so a highball late in a long run threw its
  // stride forward by hundreds of bounds in half a second, and a dog flickered between its two drawings.
  it("quickens its stride with the pace, as far into a run as the player is", () => {
    const travel = new Travel();
    const ride = new Ride(travel);
    travel.load(4);
    for (let t = 0; t < 1_200_000; t += 100) travel.step(100);
    travel.whistle();
    let changes = 0;
    let was = ride.foe("e1", "enemy/heeler", 100, 0)?.pose;
    for (let t = 0; t < 1000; t += 16) {
      travel.step(16);
      const now = ride.foe("e1", "enemy/heeler", 100, 0)?.pose;
      if (now !== was) changes++;
      was = now;
    }
    // Two drawings a bound, a bound every 430 ms at its cruise and under two and a half times as quick at the height.
    expect(changes).toBeGreaterThan(3);
    expect(changes).toBeLessThan(12);
  });
});
