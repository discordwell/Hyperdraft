// The little of WebGL 2 that is needed: programs, grids of points, pictures with their relief, and the canvas they are drawn on.
import { pace } from "../ship/watch.ts";
import type { Field } from "./shield.ts";

export type GL = WebGL2RenderingContext;
export type Pic = { readonly w: number; readonly h: number; readonly top?: number; readonly skin: WebGLTexture; readonly relief: WebGLTexture; readonly mean: readonly [number, number, number]; /** The shield round its outline, where one was asked for. */ readonly field: Field | null };

type Size = { readonly w: number; readonly h: number; readonly top?: number; /** A hand's wrist (x, y, half its width) and palm (x, y, half its width), in shares of the picture. */ readonly hand?: readonly number[]; /** A ship: whose it is, where it fires from, and the places on it that show a state (x, y, radius), in shares of the picture. */ readonly people?: "drawn" | "poured" | "still" | "hollow"; readonly web?: boolean; readonly gun?: readonly number[]; readonly marks?: readonly (readonly number[])[] };
const info: Readonly<Record<string, Size>> = Object.values(import.meta.glob<Record<string, Size>>("../art/index.json", { eager: true, import: "default" }))[0] ?? {};
const files = import.meta.glob<string>("../art/{hand,foe,gear}/*.webp", { eager: true, query: "?url", import: "default" });
/** The names of the pictures that have come, such as `hand/plain-open`. */
export const pictures: readonly string[] = Object.keys(info).filter((k) => files[`../art/${k}.webp`] !== undefined && files[`../art/${k}.relief.webp`] !== undefined);
export const sizeOf = (name: string): Size | undefined => info[name];

export type Program = { readonly it: WebGLProgram; readonly at: (name: string) => WebGLUniformLocation | null };
export function program(gl: GL, vertex: string, fragment: string): Program {
  const it = gl.createProgram();
  for (const [kind, text] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const s = gl.createShader(kind) as WebGLShader;
    gl.shaderSource(s, `#version 300 es\nprecision highp float;precision highp sampler2D;\n${text}`);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(`${gl.getShaderInfoLog(s)}`);
    gl.attachShader(it, s);
  }
  gl.bindAttribLocation(it, 0, "at"); gl.bindAttribLocation(it, 1, "piece");
  gl.linkProgram(it);
  if (!gl.getProgramParameter(it, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(`${gl.getProgramInfoLog(it)}`);
  const known = new Map<string, WebGLUniformLocation | null>();
  return { it, at: (name) => { let l = known.get(name); if (l === undefined) known.set(name, (l = gl.getUniformLocation(it, name))); return l; } };
}

export type Grid = { readonly vao: WebGLVertexArrayObject; readonly count: number };
/** A sheet of nx by ny cells over 0..1, 0..1. */
export function grid(gl: GL, nx: number, ny: number): Grid {
  const at = new Float32Array((nx + 1) * (ny + 1) * 2), ix = new Uint32Array(nx * ny * 6);
  let k = 0;
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { at[k++] = i / nx; at[k++] = j / ny; }
  k = 0;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; ix.set([a, a + 1, b, b, a + 1, b + 1], k); k += 6; }
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, at, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  return { vao, count: ix.length };
}

/** A sheet over 0..1, 0..1 that comes apart into leaves from its middle outwards: of each point also the middle of its leaf and the leaf's own number. */
export function leaves(gl: GL, round: number): Grid {
  const rings = [0, 0.24, 0.52, 0.86], at: number[] = [], ix: number[] = [], odd = (n: number): number => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
  const point = (ring: number, turn: number): readonly [number, number] => { const r = (rings[ring] as number) * (ring === 0 || ring === 3 ? 1 : 0.86 + 0.28 * odd(ring * 31 + turn)), a = ((turn % round) + (ring === 3 ? 0 : 0.5 * (odd(turn % round) - 0.5))) * ((2 * Math.PI) / round); return [0.5 + r * Math.cos(a), 0.5 + r * Math.sin(a)]; };
  for (let i = 0; i < round; i++) for (let ring = 0; ring < 3; ring++) {
    const four = [point(ring, i), point(ring + 1, i), point(ring + 1, i + 1), point(ring, i + 1)], x = four.reduce((n, p) => n + p[0], 0) / 4, y = four.reduce((n, p) => n + p[1], 0) / 4, own = 0.02 + 0.98 * odd(i * 7 + ring * 3 + 1), k = at.length / 5;
    for (const [a, b] of four) at.push(a, b, x, y, own);
    ix.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(at), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 20, 0);
  gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 20, 8);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(ix), gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  return { vao, count: ix.length };
}

/** The files, each fetched once for all canvases. */
const blobs = new Map<string, Promise<Blob>>();
const blob = (url: string): Promise<Blob> => {
  let b = blobs.get(url);
  if (b === undefined) { b = fetch(url).then((r) => { if (!r.ok) throw new Error(`${r.status} ${url}`); return r.blob(); }); blobs.set(url, b); b.catch(() => blobs.delete(url)); }
  return b;
};
const image = async (url: string): Promise<ImageBitmap> => createImageBitmap(await blob(url), { premultiplyAlpha: "none", colorSpaceConversion: "none" });

/** How many pictures have come. */
let came = 0;
/** Pictures, each loaded once. */
export class Pictures {
  private readonly had = new Map<string, Promise<Pic | null>>();
  private readonly ready = new Map<string, Pic>();
  private pack: Program | null = null;
  readonly blank: Pic;
  private readonly gl: GL; private readonly sheet: Grid; private readonly round: ((im: ImageBitmap) => Field) | null;
  /** `round` makes the shield of each. */
  constructor(gl: GL, sheet: Grid, round: ((im: ImageBitmap) => Field) | null = null) {
    this.gl = gl; this.sheet = sheet; this.round = round;
    const dot = (v: readonly number[]): WebGLTexture => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(v)); return t; };
    this.blank = { w: 1, h: 1, top: 0, skin: dot([0, 0, 0, 0]), relief: dot([128, 128, 0, 0]), mean: [0.2, 0.15, 0.15], field: null };
  }
  /** The picture if it is there now; asking for it brings it. */
  now(name: string): Pic | null { const p = this.ready.get(name); if (p !== undefined) return p; void this.get(name); return null; }
  /** One that did not come is asked for again after a while. */
  get(name: string): Promise<Pic | null> {
    let p = this.had.get(name); const here = this.ready.get(name);
    if (here !== undefined) { this.ready.delete(name); this.ready.set(name, here); }
    if (p === undefined) { this.had.set(name, (p = this.load(name).catch((e: unknown) => { console.warn("a picture did not come", name, e); setTimeout(() => this.had.delete(name), 3000); return null; }).finally(() => { came++; }))); }
    return p;
  }
  /** Lets go of all but the `most` that were asked for last. */
  trim(most: number): void {
    for (const [name, p] of [...this.ready].slice(0, Math.max(0, this.ready.size - most))) { this.gl.deleteTexture(p.skin); this.gl.deleteTexture(p.relief); this.ready.delete(name); this.had.delete(name); }
  }
  private async load(name: string): Promise<Pic | null> {
    const { gl } = this, size = info[name], a = files[`../art/${name}.webp`], b = files[`../art/${name}.relief.webp`];
    if (size === undefined || a === undefined || b === undefined) return null;
    const [skinPic, reliefPic] = await Promise.all([image(a), image(b)]);
    const soft = gl.getExtension("EXT_texture_filter_anisotropic");
    const settle = (t: WebGLTexture): void => {
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (soft !== null) gl.texParameterf(gl.TEXTURE_2D, soft.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    };
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    const skin = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, skin);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, skinPic);
    settle(skin);
    // The four grey tiles of the relief become the four channels of one texture.
    const tiles = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tiles);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, reliefPic);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    const w = reliefPic.width >> 1, h = reliefPic.height >> 1, relief = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, relief);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    this.pack ??= program(gl, "in vec2 at;void main(){gl_Position=vec4(at*2.-1.,0.,1.);}",
      "uniform sampler2D t;uniform ivec2 s;out vec4 o;void main(){ivec2 p=ivec2(gl_FragCoord.xy);o=vec4(texelFetch(t,p,0).r,texelFetch(t,p+ivec2(s.x,0),0).r,texelFetch(t,p+ivec2(0,s.y),0).r,texelFetch(t,p+s,0).r);}");
    const f = gl.createFramebuffer(), view = gl.getParameter(gl.VIEWPORT) as Int32Array, was = gl.getParameter(gl.FRAMEBUFFER_BINDING) as WebGLFramebuffer | null;
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, relief, 0);
    gl.viewport(0, 0, w, h);
    gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
    gl.useProgram(this.pack.it);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tiles);
    gl.uniform1i(this.pack.at("t"), 0);
    gl.uniform2i(this.pack.at("s"), w, h);
    gl.bindVertexArray(this.sheet.vao);
    gl.drawElements(gl.TRIANGLES, this.sheet.count, gl.UNSIGNED_INT, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, was);
    gl.viewport(view[0] ?? 0, view[1] ?? 0, view[2] ?? 1, view[3] ?? 1);
    gl.deleteFramebuffer(f);
    gl.deleteTexture(tiles);
    settle(relief);
    const pic: Pic = { ...size, skin, relief, mean: [0.3, 0.2, 0.2], field: this.round?.(skinPic) ?? null };
    skinPic.close(); reliefPic.close();
    this.ready.set(name, pic);
    return pic;
  }
}

/** The canvas they are drawn on. It keeps the page's pace, coarser together with all the others when pictures come too slowly, and it rests while nothing on it changes. */
export class Sheet {
  w = 1; h = 1; private dpr = 1; private last: string | null = null; private readonly canvas: HTMLCanvasElement;
  constructor(canvas: HTMLCanvasElement) { this.canvas = canvas; }
  /** Off the page: small and empty until it is drawn again. */
  rest(): void { this.canvas.width = this.canvas.height = 1; this.last = null; }
  size(w: number, h: number, dpr: number): void { this.w = Math.max(1, w); this.h = Math.max(1, h); this.dpr = dpr; }
  /** Whether this picture has to be drawn; the canvas has its size then. `busy`: something goes on besides `what`. */
  turn(what: readonly unknown[], busy: boolean, calm: boolean): boolean {
    const { canvas } = this, empty = what.length === 0 && !busy, d = calm ? this.dpr : Math.min(this.dpr, pace.ratio()), W = Math.round(this.w * d), H = Math.round(this.h * d);
    const now = empty ? "" : calm && !busy ? `${came} ${JSON.stringify(what)}` : null, same = canvas.width === W && canvas.height === H;
    if (same && now !== null && now === this.last) return false;
    this.last = now;
    if (!same) { canvas.width = W; canvas.height = H; }
    if (!calm && !empty) pace.drew();
    return true;
  }
}
