// Makes a figure's file light enough for a slow line (bin/lighten.ts). A maker's own file, 1.2 to 1.5 MB, stays outside
// the repository as it came, and what this makes of it goes in: every body goes through here before it goes on a stage.
// Its names, bones, clips and surfaces stay as they are, and so do its triangles: what goes is what no screen draws.
//
// The owner's line brings 60 to 90 KB a second, a body was 18 seconds of it, and the first fight has two (2026-12-24). Each
// recipe is the lightest that looked the same beside the whole file on a screen of twice the pixels, in face, hands and
// coat's edge. With half its triangles a wheel has corners and a helmet's edge takes the light otherwise.

import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { MeshoptDecoder, MeshoptEncoder } from "meshoptimizer";
import type { Gltf, View } from "./figures.ts";
import { bytesOf, closed, nowOf, open, sourceOf } from "./figures.ts";
import { run, sizeIn } from "./pictures.ts";

/** A picture is so wide at the most, and pressed so hard (AV1's own measure: less is finer). */
type Picture = { readonly wide: number; readonly hard: number };
export type Recipe = {
  /** How finely a corner's place is kept, in bits: 12 are half a millimetre on a man. */
  readonly place: number;
  /** How finely the way a surface faces is kept. */
  readonly facing: number;
  /** How finely a corner's place on the pictures is kept: 12 bits are a quarter of a dot on one 1024 wide. */
  readonly laid: number;
  readonly colour: Picture;
  readonly bumps: Picture;
  /** How it shines, and where no light gets. */
  readonly shine: Picture;
  /** What of him gives a little light of its own, so that a fold of his is not lost in the dark: broad and dim. */
  readonly glow: Picture;
};
const FINE = { place: 12, facing: 8, laid: 12 };
export const RECIPES = {
  /** For whoever is only seen on a stage, half the window high at the most. */
  stage: { ...FINE, colour: { wide: 1024, hard: 30 }, bumps: { wide: 512, hard: 30 }, shine: { wide: 256, hard: 30 }, glow: { wide: 384, hard: 38 } },
  /** For whoever stands as high as the window, as on a title: under this the specks on her coat went, and the chips in her board. */
  close: { ...FINE, colour: { wide: 1536, hard: 30 }, bumps: { wide: 1024, hard: 35 }, shine: { wide: 512, hard: 35 }, glow: { wide: 512, hard: 38 } },
} satisfies Readonly<Record<string, Recipe>>;

/** The bytes of a view as a stage reads them. */
function plain(view: View, bin: Buffer): Uint8Array {
  const packed = view.extensions?.EXT_meshopt_compression;
  if (packed === undefined) return new Uint8Array(bytesOf(view, bin));
  const out = new Uint8Array(packed.count * packed.byteStride);
  MeshoptDecoder.decodeGltfBuffer(out, packed.count, packed.byteStride, bytesOf(view, bin), packed.mode, packed.filter);
  return out;
}

const FLOAT = 5126, SHORT = 5123, BYTE = 5120;

/** One attribute's numbers, kept only as finely as the recipe says, and the format's own name for how they are written then. */
function coarser(name: string, kind: number, data: Uint8Array, count: number, stride: number, by: Recipe): { readonly data: Uint8Array; readonly filter?: "EXPONENTIAL" | "OCTAHEDRAL" } {
  if (name === "POSITION" && kind === FLOAT && stride === 12) return { data: MeshoptEncoder.encodeFilterExp(new Float32Array(data.buffer), count, stride, by.place, "SharedVector"), filter: "EXPONENTIAL" };
  if (name === "NORMAL" && kind === BYTE && stride === 4) {
    const ways = new Float32Array(count * 4), was = new Int8Array(data.buffer);
    for (let i = 0; i < count * 4; i++) ways[i] = i % 4 === 3 ? 0 : was[i]! / 127;
    return { data: MeshoptEncoder.encodeFilterOct(ways, count, stride, by.facing), filter: "OCTAHEDRAL" };
  }
  if (name.startsWith("TEXCOORD") && kind === SHORT) {
    const most = 2 ** by.laid - 1;
    return { data: new Uint8Array(new Uint16Array(data.buffer).map((v) => Math.round((Math.round((v / 65535) * most) / most) * 65535)).buffer) };
  }
  return { data };
}

/**
 * A picture as AVIF, every dot with its own colour. WebP keeps one colour for four dots, and a picture of bumps or of
 * what shines is all colour: at the same weight its dots were off by a third to two thirds more (2026-12-24).
 */
async function pressed(picture: Buffer, to: Picture): Promise<Buffer> {
  const { w, h } = sizeIn(picture) ?? { w: 0, h: 0 }, share = Math.min(1, to.wide / Math.max(w, h));
  if (w === 0) throw new Error("a picture of it is neither PNG nor WebP");
  const folder = mkdtempSync(join(tmpdir(), "lighten-")), out = join(folder, "picture.avif");
  try {
    // AVIF's writer goes back to its beginning at the end, which a pipe cannot.
    await run("ffmpeg", ["-v", "error", "-i", "-", "-vf", `scale=${Math.round(w * share)}:${Math.round(h * share)}:flags=lanczos,format=gbrp,scale=out_color_matrix=bt709:out_range=full`, "-frames:v", "1", "-c:v", "libaom-av1", "-still-picture", "1", "-crf", String(to.hard), "-b:v", "0", "-cpu-used", "4", "-pix_fmt", "yuv444p", "-color_range", "pc", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "iec61966-2-1", out], picture);
    return readFileSync(out);
  } finally {
    rmSync(folder, { recursive: true });
  }
}

type Use = "colour" | "bumps" | "shine" | "glow";
/** Which picture is for what, by the surfaces that have it: one that is his colours and glows as well is his colours. */
export function uses(gltf: Gltf): ReadonlyMap<number, Use> {
  const of = new Map<number, Use>();
  const put = (at: { readonly index: number } | undefined, use: Use): void => {
    const texture = at === undefined ? undefined : gltf.textures?.[at.index], image = texture === undefined ? undefined : sourceOf(texture);
    if (image !== undefined && !of.has(image)) of.set(image, use);
  };
  for (const m of gltf.materials ?? []) {
    put(m.pbrMetallicRoughness?.baseColorTexture, "colour");
    put(m.emissiveTexture, "glow");
    put(m.normalTexture, "bumps");
    put(m.pbrMetallicRoughness?.metallicRoughnessTexture, "shine");
    put(m.occlusionTexture, "shine");
  }
  return of;
}

/** The triangles of a shape that stay, of all of them; `corners`: each corner's place; `asks`: its way and its place on the pictures. */
export type Fewer = (list: Uint32Array, corners: Float32Array, asks: Float32Array) => Uint32Array;

/** Each corner's way and its place on the pictures, five numbers a corner; nought where it has none. */
function asksOf(count: number, ways: Uint8Array, laid: Uint8Array): Float32Array {
  const way = new Int8Array(ways.buffer), at = new Uint16Array(laid.buffer), asks = new Float32Array(count * 5);
  for (let i = 0; i < count; i++) {
    for (let c = 0; c < 3; c++) asks[i * 5 + c] = (way[(i * way.length) / count + c] ?? 0) / 127;
    for (let c = 0; c < 2; c++) asks[i * 5 + 3 + c] = (at[(i * at.length) / count + c] ?? 0) / 65535;
  }
  return asks;
}

/** The same figure, light; `fewer`: of its triangles only those that says stay (asked of a file made light already). */
export async function lighten(glb: Buffer, by: Recipe, fewer?: Fewer): Promise<Buffer> {
  await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready]);
  const { gltf, bin } = open(glb), parts = new Map<View, Buffer>();
  const pack = (view: View, data: Uint8Array, count: number, stride: number, mode: "ATTRIBUTES" | "TRIANGLES", filter?: "EXPONENTIAL" | "OCTAHEDRAL"): void => {
    parts.set(view, Buffer.from(MeshoptEncoder.encodeGltfBuffer(data, count, stride, mode)));
    view.byteLength = count * stride;
    if (mode === "ATTRIBUTES") view.byteStride = stride;
    view.extensions = { EXT_meshopt_compression: { buffer: 0, byteOffset: 0, byteLength: 0, byteStride: stride, count, mode, ...(filter === undefined ? {} : { filter }) } };
  };
  for (const { indices, attributes } of (gltf.meshes ?? []).flatMap((m) => m.primitives)) {
    const count = gltf.accessors[attributes.POSITION]!.count;
    if (indices === undefined) throw new Error("a shape of it has no list of triangles");
    const read = gltf.accessors[indices]!, view = gltf.bufferViews[read.bufferView]!, old = plain(view, bin);
    const all = Uint32Array.from(read.componentType === SHORT ? new Uint16Array(old.buffer, read.byteOffset ?? 0, read.count) : new Uint32Array(old.buffer, read.byteOffset ?? 0, read.count));
    const bytes = (at: number | undefined): Uint8Array => (at === undefined ? new Uint8Array() : plain(gltf.bufferViews[gltf.accessors[at]!.bufferView]!, bin));
    const list = fewer === undefined ? all : fewer(all, new Float32Array(bytes(attributes.POSITION).buffer), asksOf(count, bytes(attributes["NORMAL"]), bytes(attributes["TEXCOORD_0"])));
    // In the order a card draws them: neighbours lie side by side in the file, and pack to less.
    const [place, kept] = MeshoptEncoder.reorderMesh(list, true, true);
    for (const [name, at] of Object.entries(attributes)) {
      const has = gltf.accessors[at]!, own = gltf.bufferViews[has.bufferView]!;
      if (parts.has(own) || (has.byteOffset ?? 0) !== 0) throw new Error(`its ${name} lies in one row with something else`);
      const was = plain(own, bin), stride = was.length / count, moved = new Uint8Array(kept * stride);
      place.forEach((to, from) => {
        if (to < kept) moved.set(was.subarray(from * stride, (from + 1) * stride), to * stride);
      });
      const { data, filter } = coarser(name, has.componentType, moved, kept, stride, by);
      pack(own, data, kept, stride, "ATTRIBUTES", filter);
      has.count = kept;
    }
    const short = kept <= 65_535, packed = short ? Uint16Array.from(list) : list;
    read.componentType = short ? SHORT : 5125;
    read.count = list.length;
    delete read.byteOffset;
    pack(view, new Uint8Array(packed.buffer), list.length, packed.BYTES_PER_ELEMENT, "TRIANGLES");
  }
  for (const [i, use] of uses(gltf)) {
    const image = gltf.images![i]!;
    if (image.bufferView === undefined || image.mimeType === "image/avif") continue;
    const view = gltf.bufferViews[image.bufferView]!;
    parts.set(view, await pressed(bytesOf(view, bin), by[use]));
    nowOf(gltf, i, "avif");
  }
  for (const list of ["extensionsUsed", "extensionsRequired"] as const) gltf[list] = [...new Set([...(gltf[list] ?? []), "EXT_meshopt_compression"])];
  return closed(gltf, bin, parts);
}
