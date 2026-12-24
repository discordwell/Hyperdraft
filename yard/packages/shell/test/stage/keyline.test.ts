// The skin's keyline round a figure (stage/actors.ts `placeOutline`), as Pixi draws it, while the figure strikes and
// walks home: every copy of the silhouette draws what the body draws, so the keyline stays inside the figure's box plus
// the outline's width. Regression (ask T7-keyline-walk, the second game's slice, 2026-12-09): the copies were sprites
// at the pose's scale alone, so a figure walking back from a blow (its rest drawing stretched to keep its head where
// the blow left it, its breath on the mesh) had a dark double behind it, taller than it and offset upward, for about
// 280 ms. Frames of the same walk on the stage harness are in yard/notes/harness-HH-b.md.

import { DOMAdapter, Texture, TextureSource } from "pixi.js";
import { describe, expect, it } from "vitest";
import type { PoseArt } from "../../src/stage/actors.ts";
import { ActorView } from "../../src/stage/actors.ts";
import { Director } from "../../src/stage/director.ts";
import type { StageTokens } from "../../src/stage/light.ts";
import { sample } from "../../src/stage/rig.ts";
import type { ArtTable } from "../../src/game.ts";
import { scene, tableEnv } from "./fixture.ts";

// A keyline is a colour filter, whose program reads a WebGL context once: with no page there is none to read.
DOMAdapter.set({ ...DOMAdapter.get(), createCanvas: () => ({ getContext: () => null }) as never });

const TOKENS: StageTokens = { keyline: "#1c2340", flash: "#f0f0e0", pool: "#f0f0e0", dark: "#202028", rim: "#e0e8f0", shade: "#101014" };
/** The outline's width (actors.ts OUTLINE_PX) and a hair for the arithmetic. */
const OUTLINE = 1.6 + 0.01;

/** A drawing of `w` by `h` texture pixels, its feet at the bottom middle. */
function art(w: number, h: number, over: Partial<PoseArt> = {}): PoseArt {
  const texture = new Texture({ source: new TextureSource({ width: w, height: h }) });
  return { texture, top: 0, bottom: h, left: 0, right: w, feetX: w / 2, headLeft: w * 0.35, headRight: w * 0.65, ends: { left: h * 0.5, right: h * 0.5 }, bands: [], width: w, height: h, status: "picture", ...over };
}

type Box = { readonly minX: number; readonly minY: number; readonly maxX: number; readonly maxY: number };
type Inner = { arts: Map<string, PoseArt>; idle: PoseArt | null; keyline: { readonly visible: boolean; getBounds(): Box } | null; mesh: { visible: boolean; getBounds(): Box } | null };

describe("the keyline", () => {
  it("stays inside the figure's box plus the outline's width while it strikes, walks home and breathes", () => {
    const d = new Director(tableEnv());
    d.place(scene([{ id: "e1" }]), 0);
    const r = d.rigs.get("e1")!;
    // An attack drawing whose head (its raised arm) stands far over from its feet, and lower: the return to rest
    // leans, stretches and slides the rest drawing to put its head there.
    const idle = art(180, 340);
    const attack = art(180, 340, { top: 40, headLeft: 0, headRight: 20 });
    const v = new ActorView(TOKENS);
    const inner = v as unknown as Inner;
    inner.arts.set("idle", idle);
    inner.arts.set("attack", attack);
    inner.idle = idle;
    r.pose.cut(100, "attack").cut(400, "idle", 300);
    const fills = { flash: null, ink: null, stone: null, dark: null, splitA: null, splitB: null } as never;
    let frames = 0;
    let stretched = 0;
    let breathing = 0;
    for (let t = 100; t <= 900; t += 1000 / 60) {
      const s = sample(r, t, { now: t, reduced: false, idles: true, level: "light", scale: 1 });
      v.draw(r, s, fills, null);
      const k = inner.keyline;
      expect(k).not.toBeNull();
      const body = inner.mesh?.visible === true ? inner.mesh.getBounds() : v.body.getBounds();
      const line = k!.getBounds();
      const at = `at ${Math.round(t)} ms (${s.pose}${s.from === null ? "" : ` from ${s.from.pose}`})`;
      expect(line.minX, at).toBeGreaterThanOrEqual(body.minX - OUTLINE);
      expect(line.maxX, at).toBeLessThanOrEqual(body.maxX + OUTLINE);
      expect(line.minY, at).toBeGreaterThanOrEqual(body.minY - OUTLINE);
      expect(line.maxY, at).toBeLessThanOrEqual(body.maxY + OUTLINE);
      frames++;
      if (s.from !== null && Math.abs(v.returning(s, idle, 1).sy - 1) > 0.01) stretched++;
      if (inner.mesh?.visible === true) breathing++;
    }
    // The walk did what the regression needs: a stretched return and a body on its mesh.
    expect(frames).toBeGreaterThan(40);
    expect(stretched).toBeGreaterThan(0);
    expect(breathing).toBeGreaterThan(0);
  });

  // The same class, seen on the stage harness while the work above was checked: a figure that falls into ink drained
  // away, and its keyline stood whole on the floor as a dark silhouette.
  it("drains away with the figure it outlines", () => {
    const d = new Director(tableEnv());
    d.place(scene([{ id: "e1" }]), 0);
    const r = d.rigs.get("e1")!;
    const idle = art(180, 340);
    const v = new ActorView(TOKENS);
    const inner = v as unknown as Inner & { root: { getBounds(): Box } };
    inner.arts.set("idle", idle);
    inner.idle = idle;
    const fills = { flash: null, ink: null, stone: null, dark: null, splitA: null, splitB: null } as never;
    const s = sample(r, 0, { now: 0, reduced: false, idles: false, level: "light", scale: 1 });
    v.draw(r, { ...s, drain: 0.75 }, fills, null);
    expect(v.draining()).toBe(true);
    // What is drawn stands no higher than the quarter of the figure still standing, its outline with it.
    const drawn = inner.root.getBounds();
    expect(drawn.minY).toBeGreaterThanOrEqual(s.y - 340 * 0.25 - OUTLINE);
    v.draw(r, s, fills, null);
    expect(v.draining()).toBe(false);
  });

  // Regression (a boss that throws a part of itself, 2026-12-24): the old body went as its new picture was asked for, and
  // the outline alone stood there until that came.
  it("never stands without its figure: one whose picture changes is drawn as it was until the new one is here", () => {
    const d = new Director(tableEnv());
    d.place(scene([{ id: "e1" }]), 0);
    const r = d.rigs.get("e1")!;
    const idle = art(180, 340);
    const v = new ActorView(TOKENS);
    const inner = v as unknown as Inner;
    inner.arts.set("idle", idle);
    inner.idle = idle;
    const fills = { flash: null, ink: null, stone: null, dark: null, splitA: null, splitB: null } as never;
    const s = sample(r, 0, { now: 0, reduced: false, idles: false, level: "light", scale: 1 });
    v.draw(r, s, fills, null);
    // Its pictures are asked for, and none is here in the frame that is drawn next.
    v.load({ figure: () => null, standIn: () => () => "<svg/>" } as unknown as ArtTable, "enemy/other", ["idle", "hit"], "left", () => {});
    v.draw(r, s, fills, null);
    expect(inner.keyline!.visible).toBe(true);
    expect(v.body.visible).toBe(true);
    expect(v.body.texture).toBe(idle.texture);
  });
});
