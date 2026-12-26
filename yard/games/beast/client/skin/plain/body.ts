// The Beast's body for the wiki's pictures of the cards (cards.ts), which are drawn as the wiki is built, where no picture
// can be read and no hair is grown: his file (../figures/beast.glb) without its pictures, and in their place one colour for
// each corner of him (../figures/plain.json, written as his file is put in). A build without him draws him as he was drawn in code.
//
// Only a build loads this: it reads files. (The client's types know no Node, so what it takes of that is written out here.)

/// <reference path="../../../../../packages/shell/node_modules/vite/client.d.ts" />
import * as THREE from "three";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { figureOf, meshesOf, type Figure } from "../../../../../packages/shell/src/cinema/figure/read.ts";

type Bytes = Uint8Array<ArrayBuffer>;
/** `of`: of which file (`markOf`). `paint`: red, green and blue of every corner of each of its meshes, by its name, one byte each, in base 64. */
export type Paint = { readonly of: string; readonly paint: Readonly<Record<string, string>> };
/** What names one file among all of him there have been: how long it is, and a sum over every byte. */
export function markOf(glb: Uint8Array): string {
  let sum = 0x811c9dc5;
  for (const byte of glb) sum = Math.imul(sum ^ byte, 0x01000193) >>> 0;
  return `${glb.length}-${sum.toString(16).padStart(8, "0")}`;
}

const FIGURES = new URL("../figures/", import.meta.url).href, NODE = "node:fs";

/** His colours, as a module: a picture kept from an earlier build is drawn anew once they are another body's. */
const PAINT = Object.values(import.meta.glob<Paint>("../figures/plain.json", { eager: true, import: "default" }))[0];

/** His file as it lies there, and its colours; null where there is none. */
export async function plainFiles(): Promise<{ readonly glb: Bytes; readonly paint: Paint } | null> {
  const { existsSync, readFileSync } = (await import(/* @vite-ignore */ NODE)) as { readonly existsSync: (at: URL) => boolean; readonly readFileSync: (at: URL) => Uint8Array };
  const glb = new URL("beast.glb", FIGURES);
  if (!existsSync(glb)) return null;
  if (PAINT === undefined) throw new Error("figures/plain.json should lie beside figures/beast.glb: his colours for the wiki's cards");
  return { glb: Uint8Array.from(readFileSync(glb)), paint: PAINT };
}

type Gltf = { materials?: { name?: string; emissiveFactor?: readonly number[] }[]; images?: unknown; textures?: unknown; samplers?: unknown; extensionsUsed?: string[]; extensionsRequired?: string[]; scenes?: { extras?: { figure?: { fur?: unknown } } }[] };
/** Where the words of such a file begin: after twelve bytes of its head, and eight that say how long they are. */
const WORDS = 20;
/** The same file without its pictures and what it says of fur; and how much light he gives of himself. */
function without(glb: Bytes): { readonly bytes: ArrayBuffer; readonly glow: number } {
  const long = new DataView(glb.buffer).getUint32(12, true), words = JSON.parse(new TextDecoder().decode(glb.subarray(WORDS, WORDS + long))) as Gltf, glow = words.materials?.[0]?.emissiveFactor?.[0] ?? 0;
  delete words.images; delete words.textures; delete words.samplers;
  words.materials = (words.materials ?? []).map(({ name = "" }) => ({ name }));
  for (const key of ["extensionsUsed", "extensionsRequired"] as const) words[key] = (words[key] ?? []).filter((x) => !/texture|materials/i.test(x));
  for (const scene of words.scenes ?? []) delete scene.extras?.figure?.fur;
  const text = new TextEncoder().encode(JSON.stringify(words)), said = text.length + (-text.length & 3), rest = glb.subarray(WORDS + long), all = new Uint8Array(WORDS + said + rest.length).fill(0x20);
  all.set(glb.subarray(0, WORDS));
  all.set(text, WORDS);
  all.set(rest, WORDS + said);
  const head = new DataView(all.buffer);
  head.setUint32(8, all.length, true);
  head.setUint32(12, said, true);
  return { bytes: all.buffer, glow };
}

/** What the plate reads as a surface that shines by nothing and has no edge of its own (plate.ts, by the kit's `coat`). */
export const DULL = -1;

/** Him as the plain plate draws him (plate.ts): each corner with its colour and how his surface takes the light. */
export async function plainBody({ glb, paint }: { readonly glb: Bytes; readonly paint: Paint }): Promise<Figure> {
  if (paint.of !== markOf(glb)) throw new Error("figures/plain.json holds the colours of another body than figures/beast.glb: put him in once more, both are written then");
  (globalThis as { self?: unknown }).self ??= globalThis;
  const { bytes, glow } = without(glb), loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), { scene, animations } = await loader.parseAsync(bytes, "");
  for (const mesh of meshesOf(scene)) {
    const shape = mesh.geometry as THREE.BufferGeometry, many = shape.getAttribute("position").count, inks = Uint8Array.from(atob(paint.paint[mesh.name] ?? ""), (c) => c.charCodeAt(0)), one = new THREE.Color(), colors = new Float32Array(many * 3);
    if (inks.length !== many * 3) throw new Error(`figures/plain.json has ${inks.length / 3} colours for the ${many} corners of ${mesh.name}`);
    for (let i = 0; i < many; i++) one.setRGB(inks[3 * i]! / 255, inks[3 * i + 1]! / 255, inks[3 * i + 2]! / 255, THREE.SRGBColorSpace).toArray(colors, 3 * i);
    shape.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    shape.setAttribute("coat", new THREE.BufferAttribute(Float32Array.from({ length: many * 3 }, (_, k) => [DULL, glow, 0][k % 3]!), 3));
    shape.deleteAttribute("_fur");
  }
  return figureOf(scene, animations);
}
