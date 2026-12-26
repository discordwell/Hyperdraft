// The figures a game stands on its stage out of files (.glb; src/cinema/figure/), at the build. Each is held to `BUDGET`,
// for a fight stands four of them beside its place, and what is over is said. And one asked for as `?url&small`, which a
// game does on a hand's screen, is sent with no picture wider than `SMALL`: a figure there is two inches high, and the
// pictures of three kinds at their full size are most of what such a device lets a page keep. Its shapes stay as they are.
// One asked for as `?url&first` is the copy a slow line brings before the whole one (first-copy.ts).
//
// A machine with no ffmpeg sends the whole file for all three, and says so. So does the dev server.

import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import type { Plugin } from "vite";
import { run, sizeIn } from "./pictures.ts";

/** What one figure may cost at the most: what its maker's file weighs once it is made light (lighten.ts). */
export const BUDGET = { triangles: 42_000, materials: 3, bones: 60, picture: 1536, bytes: 1_100_000 } as const;
/** The clips it brings: how it breathes, strikes and takes a blow. One whose file names its joints (cinema/figure/joints.ts) does all three by those. */
export const ITS_CLIPS = ["idle", "attack", "hit"] as const;
/** Parts of which one of its kind wears one and goes without the rest: the dearest of them counts. */
const ONE_OF = /^sign-/;
/** How wide a picture is on a hand's screen, at the most. */
const SMALL = 1024;
const QUALITY = 80;
/** A change here makes every copy again. */
const MADE = "3";

type Lies = { buffer?: number; byteOffset?: number; byteLength: number };
type Packed = Lies & { readonly byteStride: number; readonly count: number; readonly mode: string; readonly filter?: string };
export type View = Lies & { byteStride?: number; extensions?: { EXT_meshopt_compression?: Packed } };
type UsesTexture = { readonly index: number };
export type Texture = { source?: number; extensions?: { EXT_texture_webp?: { source: number }; EXT_texture_avif?: { source: number } } };
export type Gltf = {
  buffers: { byteLength: number; extensions?: { EXT_meshopt_compression: { fallback: true } } }[];
  bufferViews: View[];
  images?: { bufferView?: number; mimeType?: string }[];
  textures?: Texture[];
  accessors: { bufferView: number; byteOffset?: number; componentType: number; count: number; min?: number[]; max?: number[] }[];
  meshes?: { name?: string; primitives: { indices?: number; material?: number; attributes: { POSITION: number } & Record<string, number> }[] }[];
  nodes?: { extras?: { joint?: string } }[];
  scenes?: { extras?: Record<string, unknown> }[];
  materials?: { pbrMetallicRoughness?: { baseColorTexture?: UsesTexture; metallicRoughnessTexture?: UsesTexture }; normalTexture?: UsesTexture; occlusionTexture?: UsesTexture; emissiveTexture?: UsesTexture }[];
  skins?: { joints: number[] }[];
  animations?: { name?: string }[];
  extensionsUsed?: string[];
  extensionsRequired?: string[];
};

const JSON_PART = 0x4e4f534a, BIN_PART = 0x004e4942;

export function open(glb: Buffer): { readonly gltf: Gltf; readonly bin: Buffer } {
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
export const bytesOf = (view: View, bin: Buffer): Buffer => {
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

/** What a game whose own code moves a body by its joints says it cannot do without: `needs.json` beside its files, one row or several (`for`: which of them; `beside`: what else has to lie there; `fur`: they are to have fur, and stand without it where their file says nothing of one). */
type Needs = { readonly for: readonly string[]; readonly joints: readonly string[]; readonly beside?: readonly string[]; readonly fur?: boolean };
function needsOf(file: string): Needs | null {
  const at = join(dirname(file), "needs.json"), rows = existsSync(at) ? [JSON.parse(readFileSync(at, "utf8")) as Needs | readonly Needs[]].flat() : [];
  return rows.find((row) => row.for.includes(basename(file))) ?? null;
}
/** What of a figure is not as the game needs it, each in words: told as the game is built, for on the page the whole stage would be gone. */
export function wanting(file: string, glb: Buffer): readonly string[] {
  const needs = needsOf(file);
  if (needs === null) return [];
  const { gltf } = open(glb), has = new Set((gltf.nodes ?? []).flatMap((n) => n.extras?.joint ?? [])), without = needs.joints.filter((j) => !has.has(j)), lost = (needs.beside ?? []).filter((name) => !existsSync(join(dirname(file), name)));
  return [
    ...(without.length > 0 ? [`it has no joint ${without.join(", ")}`] : []),
    ...((gltf.scenes ?? []).some((s) => s.extras?.["kit"] !== undefined) ? ["what it says of itself is still called `kit` and not `figure`, so nothing on it swings and no hand of it shuts"] : []),
    ...(lost.length > 0 ? [`${lost.join(", ")} should lie beside it`] : []),
  ];
}

/** What of a figure is not as it is meant to be though it can stand in the game, in words: a body without the data of its fur is drawn with none, and nobody is told on the page. */
export function lacking(file: string, glb: Buffer): readonly string[] {
  if (needsOf(file)?.fur !== true) return [];
  const { gltf } = open(glb), said = (gltf.scenes ?? []).some((s) => ((s.extras?.["figure"] ?? s.extras?.["kit"]) as { fur?: { long?: number } } | undefined)?.fur?.long);
  const on = (gltf.meshes ?? []).flatMap((m) => m.primitives).filter((p) => p.attributes["_FUR"] !== undefined);
  return said && on.length > 0 ? [] : [`its file says nothing of its fur (${on.length === 0 ? "no _FUR on its points" : "no `fur.long` in what it says of itself"}), so it is drawn without`];
}

/** The file again, with these views' bytes in place of what they had: every view one after the other, so what lies behind a smaller one moves up. */
export function closed(gltf: Gltf, bin: Buffer, instead: ReadonlyMap<View, Buffer>): Buffer {
  const parts: Buffer[] = [];
  let at = 0, unpacked = 0;
  for (const view of gltf.bufferViews) {
    const bytes = instead.get(view) ?? bytesOf(view, bin), pad = (8 - (bytes.length % 8)) % 8, lies = liesAt(view);
    parts.push(bytes, Buffer.alloc(pad));
    lies.buffer = 0;
    lies.byteOffset = at;
    lies.byteLength = bytes.length;
    at += bytes.length + pad;
    // Where a packed view would lie if it were not: a row of its own that no file has.
    if (lies === view) continue;
    view.buffer = 1;
    view.byteOffset = unpacked;
    unpacked += Math.ceil(view.byteLength / 8) * 8;
  }
  gltf.buffers = [{ byteLength: at }, ...(unpacked === 0 ? [] : [{ byteLength: unpacked, extensions: { EXT_meshopt_compression: { fallback: true as const } } }])];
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

/** The picture a texture of the file shows, by its number. */
export const sourceOf = (t: Texture): number | undefined => t.extensions?.EXT_texture_avif?.source ?? t.extensions?.EXT_texture_webp?.source ?? t.source;
/** Says of picture `i` that it is of this kind now, where it stands and where it is shown. */
export function nowOf(gltf: Gltf, i: number, kind: "avif" | "webp"): void {
  gltf.images![i]!.mimeType = `image/${kind}`;
  for (const t of gltf.textures ?? []) {
    if (sourceOf(t) !== i) continue;
    delete t.source;
    t.extensions = { [`EXT_texture_${kind}`]: { source: i } };
  }
  const used = new Set((gltf.textures ?? []).flatMap((t) => Object.keys(t.extensions ?? {})));
  for (const list of ["extensionsUsed", "extensionsRequired"] as const) gltf[list] = [...(gltf[list] ?? []).filter((e) => !e.startsWith("EXT_texture_")), ...used];
}

/** A picture no wider than `wide`, pressed as webp; the same one where it is none. */
export async function pictureAt(picture: Buffer, wide: number, quality: number): Promise<Buffer> {
  const size = sizeIn(picture);
  if (size === null || Math.max(size.w, size.h) <= wide) return picture;
  const share = wide / Math.max(size.w, size.h);
  return run("ffmpeg", ["-v", "error", "-i", "-", "-vf", `scale=${Math.round(size.w * share)}:${Math.round(size.h * share)}:flags=lanczos`, "-frames:v", "1", "-c:v", "libwebp", "-quality", String(quality), "-compression_level", "6", "-f", "image2pipe", "-"], picture);
}

/** The same figure, no picture of it wider than `SMALL`. */
export async function withSmallPictures(glb: Buffer): Promise<Buffer> {
  const { gltf, bin } = open(glb);
  const small = new Map<View, Buffer>();
  for (const [i, image] of (gltf.images ?? []).entries()) {
    if (image.bufferView === undefined) continue;
    const view = gltf.bufferViews[image.bufferView]!, whole = bytesOf(view, bin), made = await pictureAt(whole, SMALL, QUALITY);
    if (made === whole) continue;
    small.set(view, made);
    nowOf(gltf, i, "webp");
  }
  return closed(gltf, bin, small);
}

/** The copies a build makes of a figure's file, by what the import asks for beside its address, and what each goes by: a change there makes every copy again. */
const COPIES = {
  small: { by: `${MADE}/${SMALL}/${QUALITY}`, make: withSmallPictures },
  first: { by: "first/1", make: async (glb: Buffer) => (await import("./first-copy.ts")).firstCopy(glb) },
} as const;

async function copyOf(file: string, kind: keyof typeof COPIES, cache: string): Promise<string> {
  const { by, make } = COPIES[kind], glb = readFileSync(file), dir = join(cache, createHash("sha256").update(glb).update(by).digest("hex").slice(0, 20)), copy = join(dir, basename(file));
  if (existsSync(copy)) return copy;
  mkdirSync(dir, { recursive: true });
  const making = `${copy}.${process.pid}`;
  writeFileSync(making, await make(glb));
  renameSync(making, copy);
  return copy;
}

const FIGURE = /\.glb\?url(?:&(small|first))?$/;

/** The build's part (`cache`: where the copies are kept). */
export function yardFigures(cache: string): Plugin {
  const said = new Set<string>();
  return {
    name: "yard-figures",
    enforce: "pre",
    apply: "build",
    async resolveId(id, importer) {
      const asks = importer === undefined ? null : FIGURE.exec(id);
      if (asks === null) return null;
      const [path] = id.split("?") as [string, string], kind = asks[1] as keyof typeof COPIES | undefined;
      const file = path.startsWith(".") ? resolve(dirname(importer!), path) : path;
      if (!existsSync(file)) return null;
      const wants = wanting(file, readFileSync(file));
      if (wants.length > 0) this.error(`the figure ${basename(file)} cannot stand in the game: ${wants.join("; ")} (${join(dirname(file), "needs.json")})`);
      const lacks = said.has(file) ? [] : lacking(file, readFileSync(file));
      if (lacks.length > 0) this.warn(`the figure ${basename(file)} is not as it is meant to be: ${lacks.join("; ")}`);
      const over = said.has(file) ? [] : overBudget(costsOf(readFileSync(file)));
      said.add(file);
      if (over.length > 0) this.warn(`the figure ${basename(file)} is over what one may cost: ${over.join("; ")} (packages/shell/bin/lighten.ts makes one light)`);
      if (kind === undefined) return null;
      try {
        return `${await copyOf(file, kind, cache)}?url`;
      } catch (e) {
        this.warn(`the figure ${basename(file)} has no ${kind} copy and goes whole: ${(e as Error).message.split("\n")[0]!}`);
        return `${file}?url`;
      }
    },
  };
}
