// The copy of a figure that a slow line brings first (src/art/line.ts; node/figures.ts `?url&first`): about half of what the
// light file weighs, so that he stands in the fight a new player opens on. He is seen there half as high as the window at the
// most, and for that one fight: of his triangles the half that shapes him least is gone, and his pictures are small. The
// light file comes later and stands in the next.

import { MeshoptSimplifier } from "meshoptimizer";
import type { View } from "./figures.ts";
import { bytesOf, closed, nowOf, open, pictureAt } from "./figures.ts";
import type { Fewer, Recipe } from "./lighten.ts";
import { lighten, uses } from "./lighten.ts";

/** How many of its triangles stay, and how far from its shape the rest may lie at the most, as a share of its size. */
const STAYS = 0.5, OFF = 0.03;
/** What a corner's way (three) and its place on the pictures (two) weigh beside its place, as it is asked whether it can go. */
const WEIGHS = [0.5, 0.5, 0.5, 1, 1];
const BY: Recipe = { place: 11, facing: 8, laid: 11, colour: { wide: 512, hard: 0 }, bumps: { wide: 256, hard: 0 }, shine: { wide: 128, hard: 0 }, glow: { wide: 128, hard: 0 } };
const QUALITY = 78;

const fewer: Fewer = (list, corners, asks) => MeshoptSimplifier.simplifyWithAttributes(list, corners, 3, asks, WEIGHS.length, WEIGHS, null, Math.floor((list.length * STAYS) / 3) * 3, OFF, [])[0];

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
