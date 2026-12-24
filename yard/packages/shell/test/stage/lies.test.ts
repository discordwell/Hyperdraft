// A foe that fell lies where the next page's scene has it (StageFigure.lies), in its struck drawing turned over: from the
// very fall that felled it, whichever of the two is known to the stage first, its defeat's beat or that scene.

import { describe, expect, it } from "vitest";
import { Director } from "../../src/stage/director.ts";
import { lyingAt } from "../../src/stage/lying.ts";
import { sample } from "../../src/stage/rig.ts";
import type { Cast } from "./fixture.ts";
import { fixtureTable, scene, tableEnv } from "./fixture.ts";

const LIES = { turn: Math.PI / 2, foot: 0.2, from: -0.5, to: 0.4 };
const stands: Cast = { id: "e1", x: 1000 };
const fallen: Cast = { id: "e1", x: 1150, y: 640, height: 300, kind: "down", lies: LIES };
const looks = { duelist: { hit: "flash", defeat: "slides" } } as const;

function fight(reduced = false): Director {
  const d = new Director(tableEnv(fixtureTable({ looks })));
  d.reduced = reduced;
  d.place(scene([stands]), 0);
  return d;
}
const at = (d: Director, t: number, reduced = false) => sample(d.rigs.get("e1")!, t, { now: 0, reduced, idles: false });
const kill = { beat: "hit", who: "e1", amount: 20, blocked: false, by: null } as const;
const falls = { beat: "defeat", who: "e1", how: "fall", weight: "medium" } as const;

describe("one that fell lies where the scene has it", () => {
  for (const first of ["its defeat", "its scene"] as const)
    it(`goes over from where it was struck, with ${first} first, and stays`, () => {
      const d = fight();
      d.beat(kill, 100, 100);
      const orders = [() => d.beat(falls, 100, 400), () => d.place(scene([fallen]), 116)];
      for (const does of first === "its defeat" ? orders : [...orders].reverse()) does();
      const before = at(d, 117);
      expect(Math.abs(before.x - 1000), "held where the blow took it").toBeLessThan(60);
      expect(before.lies?.over).toBeCloseTo(0);
      // On its way over it never leaves its path by more than a frame's fall.
      let last = before;
      for (let t = 117; t < 2000; t += 16) {
        const s = at(d, t);
        expect(Math.hypot(s.x - last.x, s.y - last.y), `at ${t}`).toBeLessThan(45);
        last = s;
      }
      d.prune(3000);
      const s = at(d, 3000);
      expect([s.x, s.y, s.ground, s.pose, s.alpha, Math.abs(s.rotation), s.skew, s.lies?.over]).toEqual([1150, 640, 640, "hit", 1, 0, 0, 1]);
      expect(d.moving(3000)).toBe(false);
    });

  // Regression (a player's look, 2026-12-24): the dog was thrown, and thrown again as the next page's scene came in his flight.
  for (const defeat of ["tumbles", "slides"] as const)
    for (const after of [0, 16, 300, 400, 480])
      it(`that ${defeat} is thrown once, its scene ${after} ms after its fall`, () => {
        const d = new Director(tableEnv(fixtureTable({ looks: { duelist: { hit: "flash", defeat } } })));
        d.place(scene([stands]), 0);
        d.beat(kill, 100, 100);
        d.beat(falls, 100, 400);
        d.place(scene([fallen]), 100 + after);
        const land = d.rigs.get("e1")!.lies;
        /** How high it is, and how far round, all the way down. */
        const way = Array.from({ length: Math.floor((land - 100) / 8) }, (_, i) => at(d, 100 + 8 * i)).map((s) => ({ up: s.ground - s.y, turned: s.rotation }));
        const top = way.reduce((n, s, i) => (s.up > way[n]!.up ? i : n), 0);
        expect(way[top]!.up, "it is thrown").toBeGreaterThan(30);
        for (let i = 1; i < way.length; i++) {
          const more = way[i]!.up - way[i - 1]!.up;
          expect(i <= top ? more : -more, `${i <= top ? "up" : "down"} at ${100 + 8 * i}`).toBeGreaterThan(-0.01);
          expect(Math.abs(way[i]!.turned - way[i - 1]!.turned), `turning at ${100 + 8 * i}`).toBeLessThan(0.1);
        }
        const lain = at(d, land);
        expect([lain.x, lain.y, Math.abs(lain.rotation), lain.lies?.over]).toEqual([1150, 640, 0, 1]);
      });

  it("lies there at once with motion off, on a frozen page, and in a scene that opens with it", () => {
    const off = fight(true);
    off.beat(falls, 100, 400);
    off.place(scene([fallen]), 116);
    const frozen = fight();
    frozen.snap();
    frozen.place(scene([fallen]), 0);
    const opened = new Director(tableEnv(fixtureTable({ looks })));
    opened.place(scene([fallen]), 0);
    for (const s of [at(off, 116, true), at(frozen, 0), at(opened, 0)]) expect([s.x, s.y, s.pose, s.alpha, s.lies?.over]).toEqual([1150, 640, "hit", 1, 1]);
  });

  it("goes as far as the scenery's ground has brought it, from where it went down", () => {
    let brought = 0.2;
    const d = new Director({ ...tableEnv(fixtureTable({ looks })), sway: () => ({ dx: 0, dy: 0, turn: 0, breathes: false, value: 1, brought }) });
    d.place(scene([stands]), 0);
    d.place(scene([fallen]), 100);
    const xs = [0.2, 0.6, 0.6, 1].map((b, i) => ((brought = b), Math.round(d.sampleOf(d.rigs.get("e1")!, 100 + 400 * i, { now: 0, reduced: false }).x)));
    expect(xs).toEqual([1000, 1075, 1075, 1150]);
  });

  it("is not who stands under its name in the next fight", () => {
    const d = fight();
    d.place(scene([fallen]), 100);
    d.prune(2000);
    d.place(scene([{ ...stands, faces: "right" }]), 2000);
    const s = at(d, 3000);
    expect([s.x, s.lies, s.pose, s.alpha, d.rigs.get("e1")!.side]).toEqual([1000, undefined, "idle", 1, 1]);
  });

  it("goes with its scene once the scene goes on without it", () => {
    const d = fight();
    d.place(scene([fallen]), 0);
    d.place(scene([]), 2000);
    d.prune(4000);
    expect(d.rigs.has("e1")).toBe(false);
  });
});

describe("where one that lies is drawn", () => {
  // A drawing 300 high, its feet's middle 10 right of and 140 under its own middle.
  const drawn = { h: 300, x: 10, y: 140 };
  /** Where the drawing's own middle is, from where it lies. */
  const middle = (over: number, side: 1 | -1) => {
    const p = lyingAt({ ...LIES, over }, side, drawn);
    return [p.x - (Math.cos(p.turn) * drawn.x - Math.sin(p.turn) * drawn.y), p.y - (Math.sin(p.turn) * drawn.x + Math.cos(p.turn) * drawn.y)].map((n) => Math.round(n * 100) / 100);
  };
  it("begins on its feet and ends with its middle over its place, as high as its lowest part hangs", () => {
    expect(lyingAt({ ...LIES, over: 0 }, -1, drawn)).toMatchObject({ x: 0, y: 0 });
    expect(middle(1, -1)).toEqual([0, -60]);
    expect(middle(1, 1)).toEqual([0, -60]);
  });
  it("turns the way it faces, with its shadow under the whole of it", () => {
    const left = lyingAt({ ...LIES, over: 1 }, -1, drawn), right = lyingAt({ ...LIES, over: 1 }, 1, drawn);
    expect([left.turn, right.turn]).toEqual([Math.PI / 2, -Math.PI / 2]);
    expect(left.shadow.x).toBeCloseTo(-15);
    expect(right.shadow.x).toBeCloseTo(15);
  });
  it("has its shadow under what of it lies nearer too, and as far behind it as ever", () => {
    const [flat, near] = [lyingAt({ ...LIES, over: 1 }, -1, drawn).shadow, lyingAt({ ...LIES, over: 1, nearer: 0.25 }, -1, drawn).shadow];
    expect(near.y - near.deep).toBeCloseTo(flat.y - flat.deep);
    expect(near.y + near.deep).toBeGreaterThan(flat.y + flat.deep + 0.3 * 0.25 * drawn.h);
    expect([near.x, near.wide]).toEqual([flat.x, flat.wide]);
  });
});
