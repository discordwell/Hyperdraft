// The bodies of skin/figures/foes/*.glb as a test can have them: their shapes and their joints, without their pictures,
// which nothing here can read. For whatever measures how somebody is seen (tables.ts, figures.test.tsx): measured of the man drawn in
// code he is built on, his outline would be that one's, whom nobody sees.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { closed, open } from "../../../../packages/shell/node/figures.ts";
import { figureOf, type Figure } from "../../../../packages/shell/src/cinema/figure/read.ts";
import { FOES, foeIs, type FoeId } from "../skin/body/foes.ts";
import { worn } from "../skin/body/worn.ts";

const DIR = join(import.meta.dirname, "../skin/figures/foes");

async function shapesOf(file: string): Promise<Figure> {
  const { gltf, bin } = open(readFileSync(file));
  delete gltf.images;
  delete gltf.textures;
  gltf.materials = (gltf.materials ?? []).map(() => ({}));
  const plain = (names: string[] | undefined): string[] => (names ?? []).filter((name) => !name.startsWith("EXT_texture"));
  gltf.extensionsUsed = plain(gltf.extensionsUsed);
  gltf.extensionsRequired = plain(gltf.extensionsRequired);
  const glb = closed(gltf, bin, new Map()), loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  const { scene, animations } = await loader.parseAsync(glb.buffer.slice(glb.byteOffset, glb.byteOffset + glb.byteLength) as ArrayBuffer, "");
  return figureOf(scene, animations);
}

/** Has every foe that has a file stand in his body from here on. */
export async function wearBodies(): Promise<void> {
  for (const id of Object.keys(FOES) as FoeId[]) {
    const file = join(DIR, `${id}.glb`);
    if (existsSync(file)) foeIs(id, { figure: await shapesOf(file), wears: worn });
  }
}
