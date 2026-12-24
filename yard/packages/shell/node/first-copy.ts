// The copy of a figure that a slow line brings first (src/art/line.ts, node/figures.ts `?url&first`): a third of what the
// light file weighs, so that it stands in the fight a new player opens on. It is seen there half the window high at the
// most, for that one fight: half the triangles are gone, those that bend its shape least, and its pictures are small. The
// light file comes behind it and stands in the next.

import { MeshoptSimplifier } from "meshoptimizer";
import { bytesOf, closed, nowOf, open, pictureAt } from "./figures.ts";
import type { Recipe } from "./lighten.ts";
import { lighten, uses } from "./lighten.ts";
import type { View } from "./figures.ts";

/** How many of its triangles stay, and how far from its shape the rest may lie at the most, as a share of its size. */
const STAYS = 0.5, OFF = 0.03;
/** What a corner's way (three) and its place on the pictures (two) weigh beside its place, as it is asked whether it can go. */
const WEIGHS = [0.5, 0.5, 0.5, 1, 1];
const BY: Recipe = { place: 11, facing: 8, laid: 11, colour: { wide: 512, hard: 0 }, bumps: { wide: 256, hard: 0 }, shine: { wide: 128, hard: 0 } };
const QUALITY = 78;

/** The triangles of a shape that stay: `corners` holds each corner's place, `asks` its way and its place on the pictures. */
export function fewer(list: Uint32Array, corners: Float32Array, asks: Float32Array): Uint32Array {
  const [stay] = MeshoptSimplifier.simplifyWithAttributes(list, corners, 3, asks, WEIGHS.length, WEIGHS, null, Math.floor((list.length * STAYS) / 3) * 3, OFF, []);
  return stay;
}

export async function firstCopy(glb: Buffer): Promise<Buffer> {
  await MeshoptSimplifier.ready;
  MeshoptSimplifier.useExperimentalFeatures = true;
  const { gltf, bin } = open(await lighten(glb, BY, fewer)), small = new Map<View, Buffer>();
  for (const [i, use] of uses(gltf)) {
    const image = gltf.images![i]!;
    if (image.bufferView === undefined) continue;
    const view = gltf.bufferViews[image.bufferView]!, whole = bytesOf(view, bin), made = await pictureAt(whole, BY[use].wide, QUALITY);
    if (made === whole) continue;
    small.set(view, made);
    nowOf(gltf, i, "webp");
  }
  return closed(gltf, bin, small);
}
