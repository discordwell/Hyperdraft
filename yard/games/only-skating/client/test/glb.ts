import { readFileSync } from "node:fs";
import { join } from "node:path";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { Figure } from "../../../../packages/shell/src/cinema/figure/index.ts";
import { figureOf } from "../../../../packages/shell/src/cinema/figure/read.ts";

/** A body's file as it is in the repository. `file`: its name or its address. */
export const fileOf = (file: string): Buffer => readFileSync(join(import.meta.dirname, `../skin/figures/${/([\w-]+)\.glb/.exec(file)![1]!}.glb`));
/** The same without its pictures, which only a browser reads. */
export const readBare = (file: string): Promise<Figure> => bareOf(fileOf(file));
/** A body out of the bytes of a file, without its pictures. */
export function bareOf(glb: Buffer): Promise<Figure> {
  const long = glb.readUInt32LE(12), has = JSON.parse(glb.toString("utf8", 20, 20 + long)) as { materials: object[]; images?: unknown; textures?: unknown };
  delete has.images;
  delete has.textures;
  has.materials = has.materials.map(() => ({}));
  glb.write(JSON.stringify(has).padEnd(long), 20);
  return new Promise((ok, no) => new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parse(new Uint8Array(glb).buffer, "", ({ scene, animations }) => ok(figureOf(scene, animations)), no));
}
