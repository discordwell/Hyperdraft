// The figures a game stands on its stage out of files (.glb; src/cinema/figure/), at the build. Each is held to `BUDGET`,
// for a fight stands four of them beside its place, and what is over is said. And one asked for as `?url&small`, which a
// game does on a hand's screen, is sent with its pictures half as wide (`smallOf`): a figure there is two inches high, and the
// pictures of three kinds at their full size are most of what such a device lets a page keep. Its shapes stay as they are.
//
// A machine with no ffmpeg sends the whole file for both, and says so. So does the dev server.

import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import type { Plugin } from "vite";
import { run, sizeIn } from "./pictures.ts";

/** What one figure may cost at the most. */
export const BUDGET = { triangles: 42_000, materials: 3, bones: 60, picture: 2048, bytes: 1_600_000 } as const;
/** The clips it brings: how it breathes, strikes and takes a blow. One whose file names its joints (cinema/figure/joints.ts) does all three by those. */
export const ITS_CLIPS = ["idle", "attack", "hit"] as const;
/** Parts of which one of its kind wears one and goes without the rest: the dearest of them counts. */
const ONE_OF = /^sign-/;
/** How wide a picture so wide is on a hand's screen: half as wide, but no wider than the first of these, and none is made narrower than the last. */
const SMALL = [1024, 512] as const;
const smallOf = (wide: number): number => Math.max(Math.min(wide, SMALL[1]), Math.min(SMALL[0], wide / 2));
const QUALITY = 80;
/** A change here makes every copy again. */
const MADE = "2";

type Lies = { buffer?: number; byteOffset?: number; byteLength: number };
type View = Lies & { extensions?: { EXT_meshopt_compression?: Lies } };
type Gltf = {
  buffers: { byteLength: number }[];
  bufferViews: View[];
  images?: { bufferView?: number; mimeType?: string }[];
  accessors: { count: number }[];
  meshes?: { name?: string; primitives: { indices?: number; material?: number; attributes: { POSITION: number } }[] }[];
  nodes?: { extras?: { joint?: string } }[];
  materials?: unknown[];
  skins?: { joints: number[] }[];
  animations?: { name?: string }[];
};

const JSON_PART = 0x4e4f534a, BIN_PART = 0x004e4942;

function open(glb: Buffer): { readonly gltf: Gltf; readonly bin: Buffer } {
  if (glb.toString("latin1", 0, 4) !== "glTF") throw new Error("no .glb");
  let gltf: Gltf | null = null, bin = Buffer.alloc(0);
  for (let at = 12; at < glb.length; ) {
    const long = glb.readUInt32LE(at), kind = glb.readUInt32LE(at + 4), part = glb.subarray(at + 8, at + 8 + long);
    if (kind === JSON_PART) gltf = JSON.parse(part.toString("utf8")) as Gltf;
    if (kind === BIN_PART) bin = Buffer.from(part);
    at += 8 + long;
  }
  if (gltf === null) throw new Error("a .glb with nothing in it");
  return { gltf, bin };
}

/** Where a view's bytes lie in the file: its packed ones, where it is packed. */
const liesAt = (view: View): Lies => view.extensions?.EXT_meshopt_compression ?? view;
const bytesOf = (view: View, bin: Buffer): Buffer => {
  const { byteOffset = 0, byteLength } = liesAt(view);
  return bin.subarray(byteOffset, byteOffset + byteLength);
};

export type FigureCosts = { readonly triangles: number; readonly materials: number; readonly bones: number; readonly pictures: readonly number[]; readonly bytes: number; readonly clips: readonly string[]; readonly joints: boolean };
export function costsOf(glb: Buffer): FigureCosts {
  const { gltf, bin } = open(glb), meshes = gltf.meshes ?? [], trianglesOf = (m: (typeof meshes)[number]): number => m.primitives.reduce((n, p) => n + gltf.accessors[p.indices ?? p.attributes.POSITION]!.count / 3, 0);
  const [dearest] = meshes.filter((m) => ONE_OF.test(m.name ?? "")).toSorted((a, b) => trianglesOf(b) - trianglesOf(a)), worn = meshes.filter((m) => !ONE_OF.test(m.name ?? "") || m === dearest);
  return {
    triangles: worn.reduce((n, m) => n + trianglesOf(m), 0),
    materials: new Set(worn.flatMap((m) => m.primitives.map((p) => p.material))).size,
    bones: Math.max(0, ...(gltf.skins ?? []).map((s) => s.joints.length)),
    pictures: (gltf.images ?? []).flatMap((i) => {
      const size = i.bufferView === undefined ? null : sizeIn(bytesOf(gltf.bufferViews[i.bufferView]!, bin));
      return size === null ? [] : [Math.max(size.w, size.h)];
    }),
    bytes: glb.length,
    clips: (gltf.animations ?? []).map((a) => (a.name ?? "").toLowerCase().replace(/^.*[|/]/, "")),
    joints: (gltf.nodes ?? []).some((n) => n.extras?.joint !== undefined),
  };
}

/** What of a figure is over the budget or wanting, each in words; nothing for one that may go on a stage. */
export function overBudget(has: FigureCosts): readonly string[] {
  const over = (what: string, n: number, most: number): readonly string[] => (n > most ? [`${n} ${what}, at most ${most}`] : []);
  return [
    ...over("triangles", has.triangles, BUDGET.triangles),
    ...over("materials", has.materials, BUDGET.materials),
    ...over("bones", has.bones, BUDGET.bones),
    ...over("pixels across a picture", Math.max(0, ...has.pictures), BUDGET.picture),
    ...over("bytes", has.bytes, BUDGET.bytes),
    ...ITS_CLIPS.filter((c) => !has.joints && !has.clips.includes(c)).map((c) => `no clip "${c}"`),
  ];
}

/** The same figure, its pictures as small as `smallOf` has them. */
export async function withSmallPictures(glb: Buffer): Promise<Buffer> {
  const { gltf, bin } = open(glb);
  const small = new Map<View, Buffer>();
  for (const image of gltf.images ?? []) {
    if (image.bufferView === undefined) continue;
    const view = gltf.bufferViews[image.bufferView]!, whole = bytesOf(view, bin), size = sizeIn(whole);
    if (size === null) continue;
    const wide = Math.max(size.w, size.h), share = smallOf(wide) / wide;
    if (share === 1) continue;
    small.set(view, await run("ffmpeg", ["-v", "error", "-i", "-", "-vf", `scale=${Math.round(size.w * share)}:${Math.round(size.h * share)}:flags=lanczos`, "-frames:v", "1", "-c:v", "libwebp", "-quality", String(QUALITY), "-compression_level", "6", "-f", "image2pipe", "-"], whole));
    image.mimeType = "image/webp";
  }
  // Every view again, one after the other: what lies behind a smaller picture moves up.
  const parts: Buffer[] = [];
  let at = 0;
  for (const view of gltf.bufferViews) {
    const lies = liesAt(view);
    if ((lies.buffer ?? 0) !== 0) continue;
    const bytes = small.get(view) ?? bytesOf(view, bin), pad = (8 - (bytes.length % 8)) % 8;
    parts.push(bytes, Buffer.alloc(pad));
    lies.byteOffset = at;
    lies.byteLength = bytes.length;
    at += bytes.length + pad;
  }
  gltf.buffers[0]!.byteLength = at;
  const words = Buffer.from(JSON.stringify(gltf), "utf8"), json = Buffer.concat([words, Buffer.alloc((4 - (words.length % 4)) % 4, " ")]);
  const head = Buffer.alloc(20), next = Buffer.alloc(8);
  head.write("glTF", 0, "latin1");
  head.writeUInt32LE(2, 4);
  head.writeUInt32LE(20 + json.length + 8 + at, 8);
  head.writeUInt32LE(json.length, 12);
  head.writeUInt32LE(JSON_PART, 16);
  next.writeUInt32LE(at, 0);
  next.writeUInt32LE(BIN_PART, 4);
  return Buffer.concat([head, json, next, ...parts]);
}

async function smallCopy(file: string, cache: string): Promise<string> {
  const glb = readFileSync(file), dir = join(cache, createHash("sha256").update(glb).update(`${MADE}/${SMALL.join()}/${QUALITY}`).digest("hex").slice(0, 20)), copy = join(dir, basename(file));
  if (existsSync(copy)) return copy;
  mkdirSync(dir, { recursive: true });
  const making = `${copy}.${process.pid}`;
  writeFileSync(making, await withSmallPictures(glb));
  renameSync(making, copy);
  return copy;
}

const FIGURE = /\.glb\?url(&small)?$/;

/** The build's part (`cache`: where the small copies are kept). */
export function yardFigures(cache: string): Plugin {
  const said = new Set<string>();
  return {
    name: "yard-figures",
    enforce: "pre",
    apply: "build",
    async resolveId(id, importer) {
      if (importer === undefined || !FIGURE.test(id)) return null;
      const [path, query] = id.split("?") as [string, string];
      const file = path.startsWith(".") ? resolve(dirname(importer), path) : path;
      if (!existsSync(file)) return null;
      const over = said.has(file) ? [] : overBudget(costsOf(readFileSync(file)));
      said.add(file);
      if (over.length > 0) this.warn(`the figure ${basename(file)} is over what one may cost: ${over.join("; ")}`);
      if (query !== "url&small") return null;
      try {
        return `${await smallCopy(file, cache)}?url`;
      } catch (e) {
        this.warn(`the figure ${basename(file)} goes to a phone whole: ${(e as Error).message.split("\n")[0]!}`);
        return `${file}?url`;
      }
    },
  };
}
