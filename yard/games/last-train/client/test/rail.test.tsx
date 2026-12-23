// The train's motion (rail/travel.ts, rail/ride.ts), stepped as the stage steps it: how fast it goes and how each car
// rides. What it draws is looked at, not tested here.

import { Container, Sprite } from "pixi.js";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { StageFigure } from "../../../../packages/shell/src/game.ts";
import { Bearing } from "../rail/bearing.ts";
import { makeGear } from "../rail/gear.ts";
import FOES from "../rail/foes.json" with { type: "json" };
import { landFiles } from "../rail/land.ts";
import type { Going } from "../rail/parts.ts";
import { HARD, RUN } from "../rail/parts.ts";
import { gaitOf, Ride } from "../rail/ride.ts";
import { inPainting } from "../rail/scenery.ts";
import { Travel } from "../rail/travel.ts";
import { Trip } from "../rail/trip.ts";
import { ART } from "../shape.tsx";
import { SIZES } from "../sizes.tsx";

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

describe("the land under a train that goes to a new page's place", () => {
  // Regression (a film on a slow machine, 2026-12-23): it went by a clock of its own, and the train hung in the sky over its rails.
  it("is as far on its way as the engine is, however few frames are drawn, and stays there", () => {
    const [low, high] = [{ y: 560, height: 180 }, { y: 100, height: 60 }];
    const trip = new Trip();
    trip.aim({ rail: 560, scale: 1, land: 1 }, null, low, true);
    expect(trip.value(low)).toEqual({ rail: 560, scale: 1, land: 1 });
    trip.aim({ rail: 100, scale: 0.4, land: 0.8 }, low, high, false);
    for (const u of [0, 0.31, 0.9]) {
      const at = trip.value({ y: 560 - 460 * u, height: 180 - 120 * u });
      expect(at.rail).toBeCloseTo(560 - 460 * u, 6);
      expect(at.scale).toBeCloseTo(1 - 0.6 * u, 6);
      expect(at.land).toBeCloseTo(1 - 0.2 * u, 6);
    }
    expect(trip.value(high)).toEqual({ rail: 100, scale: 0.4, land: 0.8 });
    // A knock that moves her once she is there moves no land.
    expect(trip.value({ y: 104, height: 60 })).toEqual({ rail: 100, scale: 0.4, land: 0.8 });
  });
});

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

  it("rolls back as a turn comes again, and runs on, with a speed every blur can be drawn from", () => {
    const travel = new Travel();
    for (let t = 0; t < 4000; t += 16) travel.step(16);
    const was = travel.way;
    travel.back();
    for (let t = 0; t < 400; t += 16) (travel.step(16), expect(travel.quick).toBeGreaterThanOrEqual(1));
    expect(was - travel.way).toBeGreaterThan(300);
    for (let t = 0; t < 2000; t += 16) (travel.step(16), expect(travel.quick).toBeGreaterThanOrEqual(1));
    expect(travel.pace).toBeCloseTo(1, 3);
    expect(travel.way).toBeGreaterThan(was);
  });

  it("comes to a stand where a page has her stand, all of her still, and runs on from it", () => {
    const travel = new Travel();
    travel.stand(true, false);
    for (let t = 0; t < 2000; t += 16) travel.step(16);
    const at = travel.way;
    for (let t = 0; t < 500; t += 16) travel.step(16);
    expect(travel.way).toBe(at);
    travel.stand(false, false);
    for (let t = 0; t < 2000; t += 16) travel.step(16);
    expect(travel.pace).toBeCloseTo(1, 3);
    // A page opened from the save finds her standing.
    const saved = new Travel();
    saved.stand(true, true);
    saved.step(16);
    expect(saved.way).toBe(0);
  });

  // Regression (a look at a won run's page, 2026-12-23): she slid into the last field on locked wheels.
  it("rolls in on turning wheels: as far along the line as she comes nearer, slower and slower, and then she stands", () => {
    const travel = new Travel();
    travel.arrives(1500, 1000);
    const from = travel.way;
    let pace = Number.POSITIVE_INFINITY;
    for (let t = 0; t < 990; t += 16) {
      travel.step(16);
      expect(travel.way - from + travel.left).toBeCloseTo(1500, 6);
      if (t > 0) expect(travel.pace).toBeLessThanOrEqual(pace + 1e-9);
      pace = travel.pace;
    }
    for (let t = 0; t < 200; t += 16) travel.step(16);
    expect([travel.left, travel.pace, travel.stands]).toEqual([0, 0, true]);
    expect(travel.way - from).toBeCloseTo(1500, 6);
    // Where nothing moves she stands there at once.
    const there = new Travel();
    there.arrives(1500, 0);
    expect([there.left, there.stands]).toEqual([0, true]);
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
    let was = ride.foe("e1", "enemy/coyote", 100, 0)?.pose;
    for (let t = 0; t < 1000; t += 16) {
      travel.step(16);
      const now = ride.foe("e1", "enemy/coyote", 100, 0)?.pose;
      if (now !== was) changes++;
      was = now;
    }
    // Two drawings a bound, a bound every 430 ms at its cruise and under two and a half times as quick at the height.
    expect(changes).toBeGreaterThan(3);
    expect(changes).toBeLessThan(12);
  });
});

describe("a foe that is struck", () => {
  /** How far it is turned as it gets up, back (more than 0) and forward, and how high it goes, at most. */
  const getsUp = (kind: string): { readonly back: number; readonly forward: number; readonly high: number } => {
    const bearing = new Bearing();
    const f: StageFigure = { id: "e1", art: `enemy/${kind}`, faces: "left", feet: { x: 1000, y: 700 }, height: 200, weight: "medium", kind: "fighter", dark: false };
    bearing.struck({ beat: "hit", who: "e1", amount: 9, blocked: false, by: null }, f, 0);
    const out = { back: 0, forward: 0, high: 0 };
    for (let t = 0; t < 1200; t += 16) {
      const c = bearing.carry(f, { dx: 0, dy: 0, turn: 0, breathes: true, value: 1 }, t, [f]);
      out.back = Math.max(out.back, c.turn);
      out.forward = Math.max(out.forward, -c.turn);
      out.high = Math.max(out.high, -c.dy);
    }
    return out;
  };
  const kinds = (of: (kind: string) => boolean) => Object.keys(FOES).filter((k) => SIZES[`char.${k}.idle`] !== undefined && of(k));
  const machine = (k: string) => gaitOf(`enemy/${k}`) === "wheels";
  const painted = (k: string) => SIZES[`char.${k}.hit`] !== undefined;

  it("springs up out of its struck painting, and where it has none only leans", () => {
    for (const kind of kinds((k) => !machine(k))) {
      const { back, forward, high } = getsUp(kind);
      expect([Math.max(back, forward) > 0.1, high > 10], kind).toEqual([painted(kind), painted(kind)]);
    }
  });

  // Regression (seen on the stage, 2026-12-23): the Rail Gang's car, drawn at rest in every pose, stood on its nose at 15
  // degrees with its front wheels through the rail.
  it("is tipped back on its hind wheels where it is a machine, painted so or not, and never forward", () => {
    for (const kind of kinds(machine)) {
      const { back, forward } = getsUp(kind);
      expect(back, kind).toBeGreaterThan(0.05);
      expect(back, kind).toBeLessThan(0.09);
      expect(forward, kind).toBeLessThan(0.001);
    }
  });
});

describe("the wheels on a drawing", () => {
  afterEach(() => vi.unstubAllGlobals());

  // Regression (2026-12-22, the two lines joined): the build sends the engine at three quarters of its painting's size
  // and a car at under half (client/sent.ts), and the wheels, cut in the painting's px, stood off both, too large.
  it("stand where the painting has them at whatever size the picture is sent", () => {
    vi.stubGlobal("Image", class { width = 4096; height = 4096; onload: (() => void) | null = null; set src(_: string) { queueMicrotask(() => this.onload?.()); } });
    const gear = makeGear();
    return Promise.resolve().then(() => {
      for (const art of [ART.engine, ART.car("headbutt"), ART.flat]) {
        const { w, h } = art === ART.flat ? { w: 1144, h: 255 } : SIZES[`char.${art}.idle`]!;
        const at = { id: "engine", art, x: 0, y: 0, w: 500, h: 160, turn: 0 };
        const going = { moving: true, way: 0, scale: 1, pace: 1, rush: 0, stride: 0, standing: [at] } as unknown as Going;
        const wheels = (share: number): number[][] => {
          const layer = new Container();
          const drawn = { art, pose: "idle", w: w * share, h: h * share };
          inPainting(drawn, layer);
          gear.dress("engine", drawn, layer, going);
          const out: number[][] = [];
          const walk = (c: Container): void => {
            if (c instanceof Sprite) {
              const m = c.getGlobalTransform();
              out.push([m.tx, m.ty, Math.hypot(m.a, m.b)]);
            }
            c.children.forEach((x) => walk(x as Container));
          };
          walk(layer);
          return out;
        };
        const whole = wheels(1);
        expect(whole.length, art).toBeGreaterThan(0);
        for (const [x] of whole) expect(x).toBeLessThan(w);
        wheels(0.45).forEach((xs, i) => xs.forEach((v, k) => expect(v, `${art} ${i}`).toBeCloseTo(whole[i]![k]! * 0.45, 3)));
      }
    });
  });
});

describe("the land going by", () => {
  const all = (act: number, but = ""): Record<string, string> =>
    Object.fromEntries(["far", "floor", "gorge", "line", "mist", "near", "rim", "sheet", "side-track", "sky", "track"].filter((key) => key !== but).map((key) => [`../../art/land/${act}-${key}.webp`, `/assets/${act}-${key}.webp`]));

  it("asks for each picture of its act by its own address", () => {
    for (const act of [1, 2, 3] as const) {
      const files = landFiles(act, all(act));
      expect(Object.keys(files!), `act ${act}`).toEqual(expect.arrayContaining(["sheet", "side-track", "sky"]));
      for (const [key, url] of Object.entries(files!)) expect(url).toBe(`/assets/${act}-${key}.webp`);
    }
  });

  // Regression (2026-12-22, a run played on a build of a checkout without the art): the page asked for a picture named "undefined".
  it("asks for none where the build has not all of them", () => {
    expect(landFiles(1, {})).toBeNull();
    expect(landFiles(1, all(1, "sheet"))).toBeNull();
    expect(landFiles(4 as never, all(4))).toBeNull();
  });
});
