// How a body out of a file strikes (cinema/figure/blows.ts, strike.ts): what a player sees of it is where its feet are, how
// far it reaches past the front one, how what it carries lies, and that it comes to it and goes from it without a jump.

import * as THREE from "three";
import { describe, expect, it } from "vitest";
import type { Told } from "../../src/stage/director.ts";
import type { Blow, BlowBy } from "../../src/cinema/figure/blows.ts";
import { BLOWS } from "../../src/cinema/figure/blows.ts";
import type { Falls } from "../../src/cinema/figure/falls.ts";
import { FALLS } from "../../src/cinema/figure/falls.ts";
import type { HurtBy } from "../../src/cinema/figure/index.ts";
import { stand } from "../../src/cinema/figure/index.ts";
import { cornerOf, figureOf, meshesOf, settle } from "../../src/cinema/figure/read.ts";

type P = readonly [number, number, number];
/** 1.8 high, its front to +Z, with every joint a body can have; what it carries is in its right hand. */
const JOINTS: Readonly<Record<string, readonly [over: string | null, at: P]>> = {
  root: [null, [0, 0, 0]], body: ["root", [0, 0.95, 0]], crown: ["body", [0, 1.52, 0.02]],
  sleeve1: ["body", [0.2, 1.42, 0]], fore1: ["sleeve1", [0.25, 1.14, 0]], fist1: ["fore1", [0.27, 0.9, 0.1]],
  "sleeve-1": ["body", [-0.2, 1.42, 0]], "fore-1": ["sleeve-1", [-0.25, 1.14, 0]], "fist-1": ["fore-1", [-0.27, 0.9, 0.1]], weapon: ["fist-1", [-0.27, 0.9, 0.1]],
  leg1: ["body", [0.1, 0.92, 0]], shin1: ["leg1", [0.12, 0.5, 0.04]], shoe1: ["shin1", [0.13, 0.09, 0]],
  "leg-1": ["body", [-0.1, 0.92, 0]], "shin-1": ["leg-1", [-0.12, 0.5, 0.04]], "shoe-1": ["shin-1", [-0.13, 0.09, 0]],
};
/** What hangs on a joint: a box from there to another, or of a size about a place. */
const PARTS: readonly (readonly [name: string, on: string, size: P, at: P])[] = [
  ["trunk", "body", [0.34, 0.6, 0.24], [0, 1.2, 0]], ["head", "crown", [0.22, 0.28, 0.24], [0, 1.66, 0.03]],
  ["arm1", "fore1", [0.08, 0.26, 0.08], [0.26, 1.02, 0.05]], ["arm-1", "fore-1", [0.08, 0.26, 0.08], [-0.26, 1.02, 0.05]],
  ["thigh1", "leg1", [0.12, 0.42, 0.12], [0.11, 0.71, 0.02]], ["thigh-1", "leg-1", [0.12, 0.42, 0.12], [-0.11, 0.71, 0.02]],
  ["sole1", "shoe1", [0.1, 0.09, 0.26], [0.13, 0.045, 0.06]], ["sole-1", "shoe-1", [0.1, 0.09, 0.26], [-0.13, 0.045, 0.06]],
  ["weapon-club", "weapon", [0.06, 0.06, 0.8], [-0.27, 0.92, 0.45]],
];
function file(): THREE.Group {
  const scene = new THREE.Group(), bones = new Map<string, THREE.Bone>();
  for (const [name, [over, at]] of Object.entries(JOINTS)) {
    const bone = Object.assign(new THREE.Bone(), { name }), from = over === null ? [0, 0, 0] as const : JOINTS[over]![1];
    bone.position.set(at[0] - from[0], at[1] - from[1], at[2] - from[2]);
    (over === null ? scene : bones.get(over)!).add(bone);
    bones.set(name, bone);
  }
  scene.updateMatrixWorld(true);
  const all = [...bones.values()], skeleton = new THREE.Skeleton(all);
  for (const [name, on, size, at] of PARTS) {
    const shape = new THREE.BoxGeometry(...size, 2, 4, 4).translate(...at), n = shape.getAttribute("position").count, i = all.indexOf(bones.get(on)!);
    shape.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(Array.from({ length: n }, () => [i, 0, 0, 0]).flat(), 4));
    shape.setAttribute("skinWeight", new THREE.Float32BufferAttribute(Array.from({ length: n }, () => [1, 0, 0, 0]).flat(), 4));
    const mesh = new THREE.SkinnedMesh(shape, new THREE.MeshStandardMaterial());
    mesh.name = name;
    scene.add(mesh);
    mesh.bind(skeleton, new THREE.Matrix4());
  }
  return scene;
}

/** He is 1 high here, and strikes to the left. */
const striker = (by: BlowBy, more: { readonly hurt?: HurtBy; readonly strikes?: { readonly blow: BlowBy } & Readonly<Record<string, BlowBy>> } = {}) => stand(figureOf(file(), []), { height: 1, ground: 0, turn: -33, falls: "fold", goes: "runs", strikes: { blow: by }, ...more });
type Swing = NonNullable<Told["swing"]>;
/** Every corner of him at a moment of a blow, `carried` that far to the left by the stage. */
const seen = (cast: ReturnType<typeof striker>, swing: Swing | null, carried = 0) => told(cast, swing === null ? {} : { swing }, 0, carried);
/** And at a moment of whatever the stage tells him, `hit` far into a blow he takes. */
function told(cast: ReturnType<typeof striker>, by: Partial<Told>, hit = 0, carried = 0) {
  cast.animate(0, 0, hit, null, { struck: null, walked: null, ...by });
  cast.root.position.x = -carried;
  settle(cast.root);
  const at = new THREE.Vector3();
  return Object.fromEntries(meshesOf(cast.root).map((mesh) => [mesh.name, Array.from({ length: mesh.geometry.getAttribute("position").count }, (_, i) => cornerOf(mesh, i, at).toArray())]));
}
type Seen = ReturnType<typeof seen>;
const far = (a: Seen, b: Seen): number => Math.max(...Object.keys(a).flatMap((name) => a[name]!.map((c, i) => Math.hypot(...c.map((v, k) => v - b[name]![i]![k]!)))));
const across = (corners: readonly (readonly number[])[]): readonly [number, number] => [Math.min(...corners.map((c) => c[0]!)), Math.max(...corners.map((c) => c[0]!))];
const low = (all: Seen): number => Math.min(...["sole1", "sole-1"].flatMap((s) => all[s]!.map((c) => c[1]!)));
const LANDS: Swing = { at: 1, left: 1, by: "raise", held: 0, went: 0.14, gone: 0 };
/** Without those of one who has no other way to stand by then: nobody comes out of how he stands into them. */
const ROWS = (Object.keys(BLOWS) as BlowBy[]).filter((by) => (BLOWS[by] as Blow).waits?.keeps !== true);

describe("a body strikes from the hip", () => {
  it("reaches half his height past his front foot with what he carries, and that never points up", () => {
    for (const by of ["lunge", "chop", "heave", "haul"] as const) for (const held of [0, 1]) {
      const all = seen(striker(by), { ...LANDS, held }, 0.14), [tip] = across(all["weapon-club"]!), toe = Math.min(across(all["sole1"]!)[0], across(all["sole-1"]!)[0]);
      // One who hauls her in has drawn it back to him by the end.
      if (by !== "haul" || held === 0) expect(toe - tip, `${by} held ${held}`).toBeGreaterThan(0.5);
      const ends = all["weapon-club"]!.toSorted((a, b) => a[0]! - b[0]!), high = (corners: typeof ends) => corners.reduce((n, c) => n + c[1]!, 0) / corners.length, k = Math.floor(ends.length / 5);
      expect(high(ends.slice(0, k)) - high(ends.slice(-k)), `${by} held ${held}: its far end over its near one`).toBeLessThan(0.01);
    }
  });

  // Regression (a stranger's film, 2026-12-23): she stands higher than they do, and point and butt came in at her wheels.
  it("brings what it strikes with up to the body of one who stands higher, and says where that is", () => {
    const at = new THREE.Vector3();
    for (const by of ["lunge", "butt", "chop", "crook"] as const) {
      const cast = striker(by), level = seen(striker(by), LANDS, 0.14), to = { rises: 0.32, tall: 0.78 }, high = cast.reach!(null, "blow", to), all = seen(cast, { ...LANDS, by: "blow", ...to }, 0.14);
      const end = cast.tip!(at)!, [ahead, from] = [all, level].map((s) => Object.values(s).flat().reduce((far, c) => (c[0]! < far[0]! ? c : far)));
      expect(end.y, `${by}: over his ground`).toBeGreaterThan(to.rises + 0.35 * to.tall);
      expect(end.y, `${by}: over his ground`).toBeLessThan(to.rises + 0.75 * to.tall);
      expect(end.y).toBeGreaterThan(from![1]!);
      expect(end.x + 0.14, `${by}: as far as it says`).toBeCloseTo(-high, 2);
      expect(end.x, `${by}: with nothing of him further`).toBeLessThan(ahead![0]! + 0.03);
      expect(low(all)).toBeGreaterThan(-0.02);
    }
    const cast = striker("order");
    seen(cast, LANDS);
    expect(cast.tip!(at), "one that strikes nobody ends nowhere").toBeNull();
  });

  it("stands on the floor through all of every blow, and never under it", () => {
    for (const by of ROWS) {
      const cast = striker(by);
      for (const [at, held, left] of [[0.1, 0, 1], [0.3, 0, 1], [0.5, 0, 1], [0.75, 0, 1], [1, 0, 1], [1, 1, 1], [1, 1, 0.7], [1, 1, 0.3], [1, 1, 0.05]] as const) {
        const went = 0.14 * Math.max(0, at * 2 - 1) ** 2, sole = low(seen(cast, { at, left, by: "raise", held, went, gone: 0 }, went));
        expect(sole, `${by} at ${at}, held ${held}, left ${left}`).toBeGreaterThan(-0.02);
        expect(sole, `${by} at ${at}, held ${held}, left ${left}`).toBeLessThan(0.03);
      }
    }
  });

  it("steps out with the one foot and leaves the other where it stood, however the stage carries him", () => {
    const cast = striker("lunge"), backOf = (all: Seen) => Math.max(across(all["sole1"]!)[1], across(all["sole-1"]!)[1]), frontOf = (all: Seen) => Math.min(across(all["sole1"]!)[0], across(all["sole-1"]!)[0]);
    const drawn = seen(cast, { at: 0.5, left: 1, by: "raise", went: 0 }), lands = seen(cast, LANDS, 0.14), held = seen(cast, { ...LANDS, held: 1, gone: 0.03 }, 0.17);
    expect(Math.abs(backOf(lands) - backOf(drawn))).toBeLessThan(0.05);
    expect(frontOf(drawn) - frontOf(lands)).toBeGreaterThan(0.2);
    expect(Math.abs(frontOf(held) - frontOf(lands))).toBeLessThan(0.03);
  });

  // He may be ready for one and give her another, his boot, as she is down: he stood upright in no time for that.
  it("sets out in any blow from how he stood ready for one", () => {
    const cast = striker("frames", { strikes: { blow: "frames", boot: "hoof" } }), stood = told(cast, { ready: "raise" });
    expect(far(seen(striker("frames"), null), stood)).toBeGreaterThan(0.1);
    expect(far(stood, told(cast, { ready: "raise", swing: { at: 0.002, left: 1, by: "raise", with: "boot" } }))).toBeLessThan(0.03);
  });

  // Regression: ink was on its way to her before the pen it comes off had moved.
  it("has struck by the time what flies off it leaves, and stands in it until that is with her", () => {
    const cast = striker("cut"), reaches = (at: number): number => -across(seen(cast, { ...LANDS, at, went: 0 })["weapon-club"]!)[0];
    const ends = reaches(1);
    expect(reaches(0.25)).toBeLessThan(ends - 0.3);
    for (const at of [0.5, 0.75]) expect(reaches(at)).toBeCloseTo(ends, 2);
  });

  it("comes out of how he stands and goes back into it without a jump", () => {
    for (const by of ROWS) {
      const cast = striker(by), rests = seen(cast, null);
      expect(far(rests, seen(cast, { at: 0.002, left: 1, by: "raise" })), `${by} begins`).toBeLessThan(0.02);
      expect(far(rests, seen(cast, { at: 1, left: 0.004, by: "raise", held: 1, went: 0.14, gone: -0.14 })), `${by} ends`).toBeLessThan(0.02);
    }
  });
});

describe("a body takes a blow", () => {
  const struck = (big: number, ms = 200): NonNullable<Told["struck"]> => ({ ms, toward: 1, hard: big, big, flash: false });

  it("bends back from a heavy one further than from a light one, and stands on the floor in both", () => {
    const cast = striker("chop"), rests = seen(cast, null), [light, heavy] = [0.1, 1].map((big) => told(cast, { struck: struck(big) }, 1));
    const back = (all: Seen): number => across(all["head"]!)[1] - across(rests["head"]!)[1];
    expect(back(light!)).toBeGreaterThan(0.05);
    expect(back(heavy!)).toBeGreaterThan(1.5 * back(light!));
    for (const all of [light!, heavy!]) expect(Math.abs(low(all))).toBeLessThan(0.03);
  });

  // Seen on film, 2026-12-23: struck for a third of his health, an Attendant stood like a post. The stage's bend is small for a small blow, and it was made smaller here twice more.
  it("is seen to take the smallest blow, as little as the stage bends him by it", () => {
    const cast = striker("chop"), rests = seen(cast, null), all = told(cast, { struck: struck(0.375) }, 0.35);
    expect(across(all["head"]!)[1] - across(rests["head"]!)[1]).toBeGreaterThan(0.08);
  });

  it("takes it as a movement: his chest goes first and his head after it, and the next blow finds him where that one has him", () => {
    const cast = striker("chop"), rests = seen(cast, null), back = (all: Seen, name: string): number => across(all[name]!)[1] - across(rests[name]!)[1];
    const [lands, soon, whole] = [0, 32, 130].map((ms) => told(cast, { struck: struck(0.5, ms) }, 1)) as [Seen, Seen, Seen];
    expect(back(lands, "trunk")).toBeGreaterThan(0);
    expect(back(soon, "trunk") / back(whole, "trunk")).toBeGreaterThan(0.7);
    expect(far(lands, soon)).toBeGreaterThan(0.02);
    expect(far(whole, told(cast, { struck: struck(0.5, 0) }, 1))).toBeLessThan(0.03);
  });

  it("folds over it where that is his way: his middle goes back, and his head comes on and down", () => {
    const cast = striker("chop", { hurt: "folds" }), rests = seen(cast, null), bent = told(cast, { struck: struck(0.5) }, 1), top = (all: Seen): number => Math.max(...all["head"]!.map((c) => c[1]!));
    expect(top(bent)).toBeLessThan(top(rests) - 0.03);
    expect(across(bent["head"]!)[0] - across(bent["trunk"]!)[0]).toBeLessThan(across(rests["head"]!)[0] - across(rests["trunk"]!)[0] - 0.05);
    expect(Math.abs(low(bent))).toBeLessThan(0.03);
  });

  it("is bent out of how he stood ready for his own, stands so again after it, and goes down from there", () => {
    const cast = striker("frames"), rests = seen(cast, null), stood = told(cast, { ready: "raise" }), lands = told(cast, { ready: "raise", struck: struck(0.5, 0) }, 1);
    expect(far(rests, stood)).toBeGreaterThan(0.1);
    expect(far(stood, lands)).toBeLessThan(0.06);
    expect(far(lands, told(cast, { ready: "raise", struck: struck(0.5) }, 1))).toBeGreaterThan(0.05);
    expect(far(stood, told(cast, { ready: "raise" }))).toBeLessThan(0.02);
  });

  it("goes down from where the blow has bent him, and lies there with his legs on the floor too", () => {
    const cast = striker("chop"), bent = told(cast, { struck: struck(1) }, 1);
    expect(far(bent, told(cast, { struck: struck(1), felled: { ms: 0, left: 1 } }, 1))).toBeLessThan(0.02);
    const lies = told(cast, { felled: { ms: 2000, left: 1 } });
    for (const sole of ["sole1", "sole-1"]) expect(Math.min(...lies[sole]!.map((c) => c[1]!)), sole).toBeLessThan(0.06);
  });

  it("says how far he is down on his own legs, for the shadow that is under him then and not under his boots", () => {
    const cast = stand(figureOf(file(), []), { height: 1, ground: 0, turn: -33, falls: "heap", goes: "runs", strikes: { blow: "chop" } }), sunk = (by: Partial<Told>): number => (told(cast, by), cast.sunk!());
    expect(sunk({})).toBe(0);
    expect(sunk({ felled: { ms: 90, left: 1 } })).toBeGreaterThan(0);
    expect(sunk({ felled: { ms: 2000, left: 1 } })).toBe(1);
    expect(sunk({ felled: { ms: 2000, left: 0.5 } })).toBe(0.5);
    expect(sunk({})).toBe(0);
  });

  // Regression (2026-12-23, seen by the maker of the Oathless Knight): one who gets up again went from lying to standing in a jump.
  for (const falls of (Object.keys(FALLS) as Falls[]).filter((by) => "rises" in FALLS[by]))
    it(`gets up again from "${falls}" by way of a knee, no part of him further from one picture to the next than as he fell`, () => {
      const cast = stand(figureOf(file(), []), { height: 1, ground: 0, turn: -33, falls, goes: "runs", strikes: { blow: "chop" } }), long = cast.rises!;
      const steps = (all: readonly Partial<Told>[]): { readonly most: number; readonly pictures: readonly Seen[] } => {
        const pictures = all.map((by) => told(cast, by)), him = pictures.map((p): Seen => Object.fromEntries(Object.entries(p).filter(([name]) => !name.startsWith("weapon"))));
        return { most: Math.max(...him.slice(1).map((p, i) => far(him[i]!, p))), pictures };
      };
      const every = (ms: number): readonly number[] => Array.from({ length: Math.ceil(ms / 16) + 1 }, (_, i) => i * 16);
      const lies = { felled: { ms: 1200, left: 1 } }, fell = steps([{}, ...every(1200).map((ms) => ({ felled: { ms, left: 1 } }))]);
      const rose = steps([lies, ...every(long).map((ms) => ({ felled: { ms: 1200 + ms, left: 1 - Math.min(1, ms / long), up: Math.min(1, ms / long) } })), {}]);
      expect(rose.most).toBeLessThan(fell.most);
      // Half way he is lower than he stands by a leg's bend, and has a foot on the floor.
      const [stands, kneels] = [rose.pictures.at(-1)!, rose.pictures[Math.round((0.6 * long) / 16)]!], top = (all: Seen): number => Math.max(...all["head"]!.map((c) => c[1]!));
      expect(top(kneels)).toBeLessThan(top(stands) - 0.2);
      expect(Math.abs(low(kneels))).toBeLessThan(0.03);
    });
});
