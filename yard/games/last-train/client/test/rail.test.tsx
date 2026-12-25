// The train's motion (rail/travel.ts, rail/ride.ts), stepped as the stage steps it: how fast it goes and how each car
// rides. What it draws is looked at, not tested here.

import { Container, Graphics, Sprite } from "pixi.js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { hasLanded } from "../../../../packages/shell/src/art/coming.ts";
import type { StageFigure } from "../../../../packages/shell/src/game.ts";
import { Director } from "../../../../packages/shell/src/stage/director.ts";
import { aspectOf } from "../art.tsx";
import { weightOf } from "../blow.ts";
import { trainLayout } from "../layout.tsx";
import { NUMBER_MS } from "../numbers.tsx";
import { Bearing } from "../rail/bearing.ts";
import { Drives } from "../rail/drives.ts";
import type { Marks } from "../rail/marks.ts";
import { makeGear } from "../rail/gear.ts";
import FOES from "../rail/foes.json" with { type: "json" };
import { landFiles, makeLand } from "../rail/land.ts";
import type { Going, Standing } from "../rail/parts.ts";
import { HARD, RUN, SHOVED } from "../rail/parts.ts";
import { Plates } from "../rail/plates.ts";
import { gaitOf, onBack, Ride, starred } from "../rail/ride.ts";
import { inPainting } from "../rail/scenery.ts";
import { Signs } from "../rail/signs.ts";
import { Travel } from "../rail/travel.ts";
import { Trip } from "../rail/trip.ts";
import { reachOf, roomAhead, worksTo } from "../reach.ts";
import { figuresOf } from "../scene.tsx";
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

  it("goes on in the fight she died in when UNDO brings it back, with nobody run on ahead of her", () => {
    const travel = new Travel();
    travel.fire(false, false, false);
    for (let t = 0; t < 4000; t += 16) travel.step(16);
    expect(travel.stands).toBe(true);
    expect(travel.ahead).toBeGreaterThan(1000);
    travel.fire(true, false, true);
    expect([travel.dying, travel.ahead, travel.pace]).toEqual([false, 0, 1]);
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

// Regression (a film of a turn's end, 2026-12-23): the Heeler that had bitten trotted home over the front one's drawing
// while the train shot at that one, two heads on one body for half a second.
// Regression (a film of a held blow, 2026-12-23): of the plates left over as her turn starts all but the first were gone from
// the engine at once, and each came back out of nothing already falling; and they fell with the number of the blow they
// had held still over them, as if it had beaten them off.
describe("the plates of the Block that is left as a turn starts", () => {
  const engine: Standing = { id: "engine", art: "engine", x: 424, y: 364, w: 578, h: 187, turn: 0 };
  const sees = () => engine;
  /** Her Block of 12 held a blow at 1000, and is gone at 1280: how many plates hang on her, and since when each that fell does. */
  const scene = () => {
    const fell: number[] = [];
    const layer = new Container();
    const plates = new Plates({ add: (from: number) => fell.push(from) } as unknown as Marks);
    const hang = (t: number): number => {
      plates.frame(t, sees);
      plates.dress(layer, t, true);
      return (layer.children[0] as Graphics).context.instructions.length;
    };
    // What is drawn with none of them on her, with the first, and so on to all four: those under the cab are of another cut.
    const drawn = [0, 3, 6, 9, 12].map((block) => (plates.place(block, 0, true, sees), hang(0)));
    plates.struck(1000, 1, 1);
    return { plates, fell, hangs: (t: number) => drawn.indexOf(hang(t)) };
  };

  it("hang till the number of the blow they held is gone, and each until it falls", () => {
    const { plates, fell, hangs } = scene();
    plates.place(0, 1280, false, sees);
    for (let t = 1280; t < 2000; t += 16) expect(hangs(t) + fell.length, String(t)).toBe(4);
    expect(hangs(2000)).toBe(0);
    expect(Math.min(...fell)).toBe(1000 + NUMBER_MS.gone);
    expect(new Set(fell).size).toBe(4);
  });

  it("make way at once for new ones, and those a blow takes go with it", () => {
    const more = scene();
    more.plates.place(0, 1280, false, sees);
    more.plates.place(6, 1500, false, sees);
    expect(more.fell).toEqual([1500, 1500, 1500, 1500]);
    const taken = scene();
    taken.plates.place(3, 1010, false, sees);
    expect(taken.fell).toEqual([1000, 1000, 1000]);
    expect(taken.hangs(1016)).toBe(1);
  });
});

describe("the sign of what a foe gains on his way home", () => {
  afterEach(() => vi.restoreAllMocks());

  // Regression (a film, 2026-12-23): Strength's fist flew to the biter's place over bare grass, 400 ms ahead of him, and
  // drawn at his chest it lay on the dog he passed behind.
  it("goes over his head till he is there, then in at his chest, and lands on his plate after that", () => {
    // There is no page here to read the glyph's own drawing with.
    vi.spyOn(Graphics.prototype, "svg").mockReturnThis();
    const signs = new Signs();
    const HOME = 300, chest = { x: 0, y: 500 };
    let t = 0;
    const x = (): number => Math.min(0, t - HOME);
    signs.gained({ who: "e1" as never, glyph: "strength", from: () => ({ x: x(), y: chest.y }), to: () => ({ x: 40, y: 700 }), carried: () => (t < HOME ? { x: x(), y: 300 } : null) }, 0, 1);
    const seen: { readonly t: number; readonly x: number; readonly y: number }[] = [];
    for (; t < 1200; t += 10) {
      signs.draw(t, true);
      const g = signs.root.children[0];
      if (g?.visible === true) seen.push({ t, x: g.position.x, y: g.position.y });
    }
    for (const s of seen) if (s.t < HOME) expect([s.x, s.y < 300], `${s.t} ms`).toEqual([s.t - HOME, true]);
    expect(seen.find((s) => s.t === HOME + 130)).toMatchObject(chest);
    const gone = seen.at(-1)!;
    expect(gone.t).toBeGreaterThanOrEqual(HOME + 390);
    expect(gone.t).toBeLessThan(HOME + 430);
    expect(gone.y).toBeGreaterThan(650);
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
    for (const kind of kinds((k) => !machine(k) && onBack(`enemy/${k}`) === null)) {
      const { back, forward, high } = getsUp(kind);
      expect([Math.max(back, forward) > 0.1, high > 10], kind).toEqual([painted(kind), painted(kind)]);
    }
  });

  // Regression (films, 2026-12-24 and 25): the Heeler, thrown on his back with his legs in the air, was on them again from
  // one frame to the next; and then he turned back onto them like a playing card, through a single line, and nobody heard him land.
  it("curls up and springs onto its feet where it is painted struck on its back, never flat nor upside down, and comes down once", () => {
    const f: StageFigure = { id: "e1", art: "enemy/heeler", faces: "left", feet: { x: 1000, y: 700 }, height: 200, weight: "small", kind: "fighter", dark: false };
    expect(onBack(f.art)).not.toBeNull();
    const bearing = new Bearing();
    bearing.struck({ beat: "hit", who: "e1", amount: 9, blocked: false, by: null }, f, 0, { strides: true });
    const seen: { t: number; tall: number; up: number }[] = [], down: number[] = [];
    for (let t = 0; t < 900; t += 8) {
      const c = bearing.carry(f, { dx: 0, dy: 0, turn: 0, breathes: true, value: 1 }, t, [f]);
      seen.push({ t, tall: c.tall ?? 1, up: -c.dy });
      if (bearing.comesDown(f, 0, t, true)) down.push(t);
    }
    expect(seen[0]!.tall).toBe(1);
    expect(Math.min(...seen.map((s) => s.tall)), "no thinner than a dog on its side").toBeGreaterThan(0.6);
    expect(seen.filter((s) => s.tall < 0.9).length * 8, "it is seen to").toBeGreaterThan(50);
    const high = seen.reduce((a, b) => (b.up > a.up ? b : a));
    expect(high.up).toBeGreaterThan(40);
    expect(down).toHaveLength(1);
    expect(down[0]).toBeGreaterThan(high.t);
    expect(seen.find((s) => s.t === down[0])!.up).toBeLessThan(6);
    expect(seen.at(-1)!.tall).toBe(1);
    expect(Math.abs(seen.at(-1)!.up)).toBe(0);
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

// Regression (2026-12-24, seen in stills): the Bronc Rider, the Night Rider and the Ramrod strike from their own ground, so
// with only the star of their pictures the blow burst out on the grass and nothing marked the train.
describe("a foe whose picture has its star painted", () => {
  it("goes up to the train with it, or throws what it strikes with", () => {
    const rows = Object.keys(FOES).filter((k) => starred(`enemy/${k}`));
    expect(rows.length).toBeGreaterThan(15);
    for (const k of rows) expect(gaitOf(`enemy/${k}`), k).not.toBe("hooves");
  });
});

// Regression (a player's look, 2026-12-24): the Hook Car's own hook hung there while the one it threw flew out and back,
// and it ran on over the tender of the engine it is coupled to.
describe("a crane that throws its hook", () => {
  const crane = { id: "e1", art: "enemy/hook_car", faces: "left", feet: { x: 1200, y: 600 }, height: 160, weight: "medium", kind: "fighter", dark: false } as StageFigure;
  const LANDS = 1000;
  const film = (ahead: number) => {
    const drawn: { from: number; to: number; draw: (pen: never, t: number) => void }[] = [];
    const drives = new Drives({ add: (from: number, to: number, draw: never) => void drawn.push({ from, to, draw }) } as unknown as Marks);
    drives.strikes(crane, { lands: LANDS, pace: 1, first: true, size: 1, at: () => ({ id: "e1", art: crane.art, x: 1200, y: 600, w: 300, h: 160, turn: 0 }), hangs: () => ({ x: 1060, y: 560 }), to: () => ({ x: 400, y: 300 }), room: 200, ahead, k: 1 });
    return Array.from({ length: 100 }, (_, i) => {
      const t = LANDS - 350 + i * 8;
      let out = false;
      const pen: unknown = new Proxy({}, { get: () => () => ((out = true), pen) });
      // The brakes' sparks are drawn first; the hook is the last mark it makes.
      const hook = drawn.at(-1)!;
      if (t >= hook.from && t < hook.to) hook.draw(pen as never, t);
      return { t, out, ...drives.carry(crane, { dx: 0, dy: 0, turn: 0, breathes: false, value: 1 }, t) };
    });
  };

  it("is shown in the picture without one for as long as that one is out, and no longer", () => {
    const seen = film(Infinity);
    expect(seen.filter((s) => s.out).length).toBeGreaterThan(20);
    for (const s of seen) if (s.out) expect(s.pose, `${s.t - LANDS} ms`).toBe("attack");
    expect(seen[0]!.pose).toBeUndefined();
    expect(seen.at(-1)!.pose).toBeUndefined();
  });

  it("runs on at the train, but never into the one before it on its rail", () => {
    expect(Math.min(...film(Infinity).map((s) => s.dx))).toBeLessThan(-40);
    expect(Math.min(...film(20).map((s) => s.dx))).toBeGreaterThanOrEqual(-20);
    expect(Math.min(...film(-30).map((s) => s.dx))).toBeGreaterThanOrEqual(0);
  });
});

// Regression (a stranger's look, 2026-12-24): each Slag Ladle rolled on until its picture at rest met the other, and the slag its
// picture at work pours before it lay over the other's wheels.
describe("two machines that face each other over Daisy's plate", () => {
  it("strike from where nothing in their pictures at work lies over the other, at every size of window", () => {
    for (const kind of ["slag_ladle", "town_model"])
      for (const [w, h] of [[1280, 720], [1440, 900], [1728, 934], [1920, 1080]] as const) {
        const foes = [1, 2].map((uid) => ({ uid, kind, place: { at: "ahead" as const } }));
        const pair = figuresOf(trainLayout({ size: { w, h } } as Parameters<typeof trainLayout>[0], { flatcars: 4, cars: {}, foes }, aspectOf), foes).filter((f) => f.art === ART.foe(kind));
        const at = (f: StageFigure): Standing => ({ id: f.id, art: f.art, x: f.feet.x, y: f.feet.y, w: f.height * aspectOf(f.art), h: f.height, turn: 0 });
        expect(pair.map((f) => f.faces)).toEqual(["right", "left"]);
        for (const [f, o] of [pair, [...pair].reverse()] as [StageFigure, StageFigure][]) {
          const drives = new Drives({ add: () => undefined } as unknown as Marks);
          const dir = f.faces === "right" ? 1 : -1;
          drives.strikes(f, { lands: 1000, pace: 1, first: true, size: 1, at: () => at(f), hangs: () => null, to: () => ({ x: 600, y: 200 }), room: 200, ahead: roomAhead({ ...at(f), faces: f.faces }, [{ ...at(o), faces: o.faces }]), k: 1 });
          const on = Math.max(...Array.from({ length: 200 }, (_, i) => dir * drives.carry(f, { dx: 0, dy: 0, turn: 0, breathes: false, value: 1 }, 600 + i * 5).dx));
          const ends = f.feet.x + dir * (on + worksTo(f.art) * f.height), begins = o.feet.x - dir * reachOf(o.art, o.faces)[o.faces] * at(o).w;
          expect(dir * (begins - ends), `${kind} ${f.faces} ${w}x${h}, on by ${Math.round(on)}`).toBeGreaterThanOrEqual(-1);
        }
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
  it("reaches as far past the page's sides as the hardest blow shoves the picture", () => {
    const d = new Director({ poses: () => ["idle", "hit"], looks: () => ({ hit: "flash", defeat: "slides" }), pictured: () => true });
    d.level = "lively";
    const f = (id: string, x: number): StageFigure => ({ id, art: "blob", faces: "left", feet: { x, y: 600 }, height: 200, weight: "boss", kind: "fighter", dark: false });
    d.place({ rect: { x: 0, y: 0, w: 1728, h: 934 }, backdrop: "b", acting: null, bandTop: null, figures: [f("hero", 400), f("e1", 900)] }, 0);
    const { force } = weightOf(99);
    d.hit("hero", 99, false, "boss", 1000, 300, force);
    const shoved = Math.max(...Array.from({ length: 60 }, (_, i) => Math.abs(d.punchAt(1000 + i * 8))));
    expect(shoved).toBeGreaterThan(20);
    expect(shoved).toBeLessThan(SHOVED);
  });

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

  describe("over the painting that stood in for it", () => {
    afterEach(() => vi.unstubAllGlobals());
    /** The act's land, its pictures on their way; `lands` brings them, `frame` draws one of 50 ms and says how much of the land is there. */
    async function onItsWay() {
      let lands = (): void => {};
      const here = new Promise<void>((yes) => (lands = yes));
      vi.stubGlobal("Image", class { width = 2048; height = 256; src = ""; decode = () => here; });
      vi.stubGlobal("document", { createElement: () => ({ getContext: () => null }) });
      for (const url of Object.values(landFiles(1)!)) hasLanded(url);
      const land = makeLand({} as never, new Container());
      const going = { moving: true, dt: 50, clock: 0, way: 0, speed: 0.4, pace: 1, rush: 0, dark: 0, shore: 0, unlaid: 0, falls: false, standing: [], scale: 1, rail: 351, page: "fight", act: 1, view: { left: 0, right: 1700, top: 0, bottom: 500, width: 1700, height: 500 } } as unknown as Going;
      const pending = land.place(1);
      return {
        land,
        come: async () => (lands(), await Promise.all(pending)),
        frame: (more: Partial<Going> = {}): number => {
          land.draw({ ...going, ...more, ...(more.moving === false ? { dt: 0 } : {}) });
          return land.back.alpha;
        },
      };
    }

    // Regression (a first visit filmed on the owner's line, 2026-12-24): the whole country changed in one picture, 25 s into the first fight.
    it("comes in half a second, the painting under it until it is whole", async () => {
      const { land, come, frame } = await onItsWay();
      for (let i = 0; i < 20; i++) frame();
      await come();
      const seen: number[] = [];
      while (!land.ready()) seen.push(frame());
      expect(seen.length * 50).toBeGreaterThanOrEqual(400);
      expect(seen.length * 50).toBeLessThanOrEqual(700);
      expect(seen[0]).toBeLessThan(0.1);
      for (const [i, a] of seen.slice(1).entries()) expect(a).toBeGreaterThan(seen[i]!);
      expect([land.back.alpha, land.front.alpha]).toEqual([1, 1]);
    });

    // Regression (a first visit filmed on the owner's line, 2026-12-24): the land came as the chart gave way to the first
    // fight, over the same strip, and the moon jumped to another place in one picture. As slow as elsewhere, it let the
    // painting's fence and track be seen through the fight's field.
    it("comes in no one picture where the page changes under it, and is whole before that page is", async () => {
      for (const before of [0, 4]) {
        const { land, come, frame } = await onItsWay();
        for (let i = 0; i < 20; i++) frame({ page: "run" });
        await come();
        const seen = [0, ...Array.from({ length: before }, () => frame({ page: "run" }))];
        while (!land.ready()) seen.push(frame({ page: "fight" }));
        for (const [i, a] of seen.slice(1).entries()) expect(a - seen[i]!, `${before} on the chart`).toBeLessThan(0.6);
        expect((seen.length - 1 - before) * 50, `${before} on the chart`).toBeLessThanOrEqual(200);
      }
    });

    it("is there at once where nobody has looked at the painting, and where nothing moves", async () => {
      for (const looked of [{ before: 2, then: {} }, { before: 2, then: { page: "run" } }, { before: 20, then: { moving: false } }] as { before: number; then: Partial<Going> }[]) {
        const { land, come, frame } = await onItsWay();
        for (let i = 0; i < looked.before; i++) frame();
        await come();
        expect(frame(looked.then), JSON.stringify(looked)).toBe(1);
        expect(land.ready()).toBe(true);
      }
    });
  });
});
