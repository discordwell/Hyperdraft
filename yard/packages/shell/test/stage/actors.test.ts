// A figure as Pixi draws it, read without a page: the body's mesh, the sprite at rest, the change back to rest drawn
// from where the pose it left had its head, and the order figures are drawn in.

import { Texture, TextureSource } from "pixi.js";
import { describe, expect, it } from "vitest";
import type { StageTokens } from "../../src/stage/light.ts";
import type { PoseArt } from "../../src/stage/actors.ts";
import { ActorView, MESH, depthOf, meshPositions, withSmallerCopies } from "../../src/stage/actors.ts";
import type { Rig } from "../../src/stage/director.ts";
import { CLASS } from "../../src/stage/classes.ts";
import { BLEND, Director } from "../../src/stage/director.ts";
import type { Body, Sample } from "../../src/stage/rig.ts";
import { REST_BODY, sample } from "../../src/stage/rig.ts";
import { windowPause } from "../../src/stage/weight.ts";
import { scene, tableEnv } from "./fixture.ts";

const DEG = Math.PI / 180;
const TOKENS: StageTokens = { keyline: null, flash: "#f0f0e0", pool: "#f0f0e0", dark: "#202028", rim: "#e0e8f0", shade: "#101014" };
const ART: PoseArt = { texture: Texture.WHITE, top: 0, bottom: 340, left: 0, right: 180, feetX: 90, headLeft: 60, headRight: 120, ends: { left: 170, right: 170 }, bands: [], width: 180, height: 340, status: "picture" };

/** A view with its drawings set by hand, as if loaded. */
function viewWith(arts: Readonly<Record<string, PoseArt>>): ActorView {
  const v = new ActorView(TOKENS);
  const inner = v as unknown as { arts: Map<string, PoseArt>; idle: PoseArt | null };
  for (const [pose, a] of Object.entries(arts)) inner.arts.set(pose, a);
  inner.idle = arts["idle"] ?? null;
  return v;
}

describe("the mesh", () => {
  it("pins the feet, keeps vertical lines vertical under the breath, and at rest is the drawing's own grid", () => {
    const w = 400;
    const h = 600;
    const out = new Float32Array(MESH.cols * MESH.rows * 2);
    meshPositions(out, w, h, 200, 560, 500, REST_BODY);
    for (let i = 0; i < out.length; i += 2) {
      const col = (i / 2) % MESH.cols;
      const row = Math.floor(i / 2 / MESH.cols);
      expect(out[i]).toBeCloseTo((col / (MESH.cols - 1)) * w, 3);
      expect(out[i + 1]).toBeCloseTo((row / (MESH.rows - 1)) * h, 3);
    }
    meshPositions(out, w, h, 200, 560, 500, { rise: 0.03, nod: 0.01, waist: 0, hem: 0 });
    for (let i = 0; i < out.length; i += 2) {
      const col = (i / 2) % MESH.cols;
      expect(out[i]).toBeCloseTo((col / (MESH.cols - 1)) * w, 3);
      const row = Math.floor(i / 2 / MESH.cols);
      if ((row / (MESH.rows - 1)) * h >= 560) expect(out[i + 1]).toBeCloseTo((row / (MESH.rows - 1)) * h, 3);
    }
  });

  it("draws the sprite at rest (a frozen page draws the drawing as it is) and the mesh while the body moves", () => {
    const v = viewWith({ idle: { ...ART, bottom: 200, right: 80, feetX: 40, headLeft: 20, headRight: 60, height: 200, width: 80 } });
    const inner = v as unknown as { mesh: { visible: boolean } | null };
    const r = { who: "e1", kind: "fighter", height: 200, side: -1, dark: false, rides: null, looks: { hit: "flash", defeat: "ink" } } as unknown as Rig;
    const at = (body: Body | null): Sample => ({ x: 500, y: 600, ground: 600, rotation: 0, low: false, skew: 0, body, sx: 1, sy: 1, whole: 1, pose: "idle", from: null, ink: false, stone: false, flash: false, drain: 0, split: 0, pool: 0, value: 1, rim: 0, alpha: 1 });
    const fills = { flash: null, ink: null, stone: null, dark: null, splitA: null, splitB: null } as never;
    v.draw(r, at(null), fills, null);
    expect(v.body.renderable).toBe(true);
    expect(inner.mesh).toBeNull();
    v.draw(r, at({ rise: 0.01, nod: 0, waist: 0, hem: 0 }), fills, null);
    expect(v.body.renderable).toBe(false);
    expect(inner.mesh?.visible).toBe(true);
    v.draw(r, at(null), fills, null);
    expect(v.body.renderable).toBe(true);
    expect(inner.mesh?.visible).toBe(false);
  });
});

describe("a figure drawn far smaller than it is drawn", () => {
  // Regression: a cow drawn 454 px tall stood 84 px tall in her cab, and with no smaller copies of her picture her outline broke into dashes.
  it("is drawn from the nearest smaller copy of its picture, whose pixels are blended", () => {
    const { source } = withSmallerCopies(new Texture({ source: new TextureSource({ width: 640, height: 454 }) }));
    expect(source.autoGenerateMipmaps).toBe(true);
    expect([source.style.minFilter, source.style.mipmapFilter]).toEqual(["linear", "nearest"]);
  });
});

describe("a change of drawing", () => {
  // Regression (the first game's motion look, defect 7): a drawing cut back to rest jumped (a head 30 px in one frame).
  // The rest drawing starts leaned and stretched so its head is where the hurt drawing's was, and comes home.
  it("brings a figure back into its rest drawing from where the drawing it left had its head", () => {
    const d = new Director(tableEnv());
    d.place(scene([{ id: "e1" }]), 0);
    const hs = windowPause(7, "medium");
    d.beat({ beat: "hit", who: "hero", amount: 7, blocked: false, by: null }, 500, 220 + hs);
    const back = 500 + hs + CLASS.medium.hold;
    const r = d.rigs.get("hero")!;
    const look = (t: number) => sample(r, t, { now: 0, reduced: false, idles: false, level: "light", scale: 1 });
    // The hurt drawing's head 30 px further back and 30 px lower than the recover drawing's (both 340 px figures).
    const recover: PoseArt = { ...ART, top: 0, bottom: 340, headLeft: 70, headRight: 110, feetX: 90 };
    const hit: PoseArt = { ...recover, top: 30, headLeft: 40, headRight: 80 };
    const v = viewWith({ idle: recover, recover, hit });
    const s = look(back);
    expect(s).toMatchObject({ pose: "recover", from: { pose: "hit", left: 1 } });
    expect(Math.abs(s.skew)).toBeGreaterThan(0.3 * DEG);
    const was = v.crown({ ...s, pose: "hit", from: null }, r)!;
    const now = v.crown(s, r)!;
    expect(Math.hypot(now.x - was.x, now.y - was.y)).toBeLessThan(0.01);
    const at = (left: number) => v.returning({ ...s, from: { pose: "hit", left, fall: false } }, recover, 1);
    expect(Math.abs(at(0).lean)).toBeLessThan(1e-12);
    expect(at(0).sy).toBe(1);
    // A stand-in's poses are one drawing: nothing to blend, it leans as the pose would instead.
    const one = viewWith({ idle: ART });
    expect(one.returning(s, ART, 1)).toEqual({ lean: 0, sy: 1, dx: 0 });
    expect(look(back + BLEND.unknown).from).toBeNull();
  });

  // The first game's second pass: an attack drawing back to idle leaned 19 degrees on the first frame. A return leans
  // at most a man's lean into a blow, and slides the rest of the way.
  it("shears no drawing more than a man's lean into a blow on its way back to rest, and slides it the rest of the way", () => {
    const d = new Director(tableEnv());
    d.place(scene([{ id: "e1" }]), 0);
    const r = d.rigs.get("e1")!;
    // An attack drawing whose head (its raised arm) stands 120 px over from its feet; its idle's over them.
    const idle: PoseArt = { ...ART };
    const attack: PoseArt = { ...ART, headLeft: 0, headRight: 20, top: 10 };
    const v = viewWith({ idle, attack });
    r.pose.cut(100, "attack").cut(400, "idle", 300);
    const s = sample(r, 400, { now: 0, reduced: false, idles: false, level: "light", scale: 1 });
    const k = r.height / 340;
    const back = v.returning(s, idle, k);
    expect(Math.abs(back.lean)).toBeLessThanOrEqual(8 * DEG + 1e-9);
    const was = v.crown({ ...s, pose: "attack", from: null }, r)!;
    const now = v.crown(s, r)!;
    expect(Math.abs(now.x - was.x)).toBeLessThan(1);
    let most = 0;
    let prev = now;
    for (let t = 400; t <= 800; t += 1000 / 60) {
      const c = v.crown(sample(r, t, { now: 0, reduced: false, idles: false, level: "light", scale: 1 }), r)!;
      most = Math.max(most, Math.hypot(c.x - prev.x, c.y - prev.y));
      prev = c;
    }
    expect(most).toBeLessThan(12);
  });
});

describe("the order figures are drawn in", () => {
  // The first game's regression (art top-up 5): figures on one floor line were drawn in the order they were placed, so
  // a figure walking to a blow went behind the one it passed. The figure acting is drawn in front of its line, one
  // walking home in front of those standing and behind the one acting, and never in front of one nearer the camera.
  it("draws the one acting in front of its line, one walking home between, and nearer the camera nearer", () => {
    expect(depthOf(590, true)).toBeGreaterThan(depthOf(590, false, true));
    expect(depthOf(590, false, true)).toBeGreaterThan(depthOf(590, false));
    expect(depthOf(590, true)).toBeLessThan(depthOf(591, false));
  });
});

describe("what the game's scenery draws on a figure", () => {
  // Regression (2026-12-22): a locomotive's wheels, cut for its picture, were laid on the stand-in it has until that comes.
  it("lies on the figure's picture and on no stand-in", () => {
    const r = { who: "e1", kind: "fighter", height: 340, side: -1, dark: false, rides: null, looks: { hit: "flash", defeat: "ink" } } as unknown as Rig;
    const at: Sample = { x: 500, y: 600, ground: 600, rotation: 0, low: false, skew: 0, body: null, sx: 1, sy: 1, whole: 1, pose: "idle", from: null, ink: false, stone: false, flash: false, drain: 0, split: 0, pool: 0, value: 1, rim: 0, alpha: 1 };
    const fills = { flash: null, ink: null, stone: null, dark: null, splitA: null, splitB: null } as never;
    const v = viewWith({ idle: ART });
    v.draw(r, at, fills, null);
    const layer = v.dress()!.layer;
    expect(layer.visible).toBe(true);
    (v as unknown as { arts: Map<string, PoseArt> }).arts.set("idle", { ...ART, status: "standin" });
    v.draw(r, at, fills, null);
    expect(v.dress()).toBeNull();
    expect(layer.visible).toBe(false);
  });
});

describe("the order figures are drawn in", () => {
  // The first game's regression (art top-up 5): figures on one floor line were drawn in the order they were placed, so
  // a figure walking to a blow went behind the one it passed. The figure acting is drawn in front of its line, one
  // walking home in front of those standing and behind the one acting, and never in front of one nearer the camera.
  it("draws the one acting in front of its line, one walking home between, and nearer the camera nearer", () => {
    expect(depthOf(590, true)).toBeGreaterThan(depthOf(590, false, true));
    expect(depthOf(590, false, true)).toBeGreaterThan(depthOf(590, false));
    expect(depthOf(590, true)).toBeLessThan(depthOf(591, false));
  });
});
