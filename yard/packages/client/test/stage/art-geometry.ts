// The finals' paintings as the stage measures them at load (actors.ts `measure`), for tests that stand the real figures
// on the stage: art-geometry.json, written by notes/motion-tools/reach/geometry.py from the art the client is built with
// (`python3 notes/motion-tools/reach/geometry.py "$YARD_ART_OUT" > packages/client/test/stage/art-geometry.json`), since
// Node reads no images.

import { readFileSync } from "node:fs";
import { Texture } from "pixi.js";
import type { Content } from "@yard/core";
import { initAssets } from "../../src/shared/assets/resolve.ts";
import type { PoseArt } from "../../src/stage/actors.ts";
import { ActorView, posesOf } from "../../src/stage/actors.ts";

type Measured = Omit<PoseArt, "texture" | "mask" | "placed" | "poseScale" | "status">;
type Geometry = {
  readonly stage: Record<string, unknown>;
  readonly characters: Record<string, { readonly placed: { readonly height: number; readonly canvas: readonly [number, number]; readonly baseline: number; readonly anchor: number; readonly facing: string }; readonly poses: Record<string, Measured> }>;
};

export const GEO = JSON.parse(readFileSync(new URL("./art-geometry.json", import.meta.url), "utf8")) as Geometry;

/** The finals' manifest and status as the page reads them, from the measured geometry. */
export async function realArt(content: Content): Promise<void> {
  const characters = Object.fromEntries(Object.entries(GEO.characters).map(([id, c]) => [id, { ...c.placed, poses: Object.keys(c.poses) }]));
  const real: Record<string, string> = {};
  for (const [id, c] of Object.entries(GEO.characters)) for (const p of Object.keys(c.poses)) real[`char.${id}.${p}`] = `char.${id}.${p}.webp`;
  await initAssets(content, async () => ({ style: "B", source: "test", real, standins: {} }), async () => ({ stage: GEO.stage, characters, backgrounds: {} }));
}

/** A view with the figure's real paintings loaded, as actors.ts loads them. */
export function realView(id: string, role: string): ActorView {
  const v = new ActorView();
  const inner = v as unknown as { arts: Map<string, PoseArt>; idle: PoseArt | null };
  const c = GEO.characters[id];
  if (c === undefined) throw new Error(`no geometry for ${id}`);
  for (const pose of posesOf(id, role)) {
    const m = c.poses[pose];
    if (m === undefined) continue;
    const art: PoseArt = { ...m, texture: Texture.WHITE, mask: null, placed: { ...c.placed, poses: Object.keys(c.poses) } as never, poseScale: 1, status: "real" };
    inner.arts.set(pose, art);
    if (pose === "idle") inner.idle = art;
  }
  v.id = id;
  return v;
}
