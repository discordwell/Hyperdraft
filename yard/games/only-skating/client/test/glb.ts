import { readFileSync } from "node:fs";
import { join } from "node:path";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { Figure } from "../../../../packages/shell/src/cinema/figure/index.ts";
import { figureOf } from "../../../../packages/shell/src/cinema/figure/read.ts";

/** A body's file without its pictures, which only a browser reads. `file`: its name or its address. */
export function readBare(file: string): Promise<Figure> {
  const name = /([\w-]+)\.glb/.exec(file)![1]!, glb = readFileSync(join(import.meta.dirname, `../skin/figures/${name}.glb`)), long = glb.readUInt32LE(12), has = JSON.parse(glb.toString("utf8", 20, 20 + long)) as { materials: object[]; images?: unknown; textures?: unknown };
  delete has.images;
  delete has.textures;
  has.materials = has.materials.map(() => ({}));
  glb.write(JSON.stringify(has).padEnd(long), 20);
  return new Promise((ok, no) => new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(new Uint8Array(glb).buffer, "", ({ scene, animations }) => ok(figureOf(scene, animations)), no));
}
