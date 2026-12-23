// The painter with a graphics card: the ground, the hard shadow each figure throws from its own outline, and every figure
// as its picture on a mesh fine enough to bend. One frame is the shadows into a small mask, the ground once over the page
// with that mask laid on it, one mesh a figure, and one batch of small shapes. Nothing is made anew from frame to frame.

import type { Burst, Ink, Sink } from "./bits.ts";
import { lay } from "./bits.ts";
import type { Look, Seen } from "./company.ts";
import { PICTURES } from "./pictures.ts";
import { standIn } from "./outline.ts";

const COLS = 18, ROWS = 26;
/** The light: from the upper left and a little before, so a shadow falls right, and slightly back. */
const FALLS = { right: 0.62, back: 0.17 };

const BEND = `#version 300 es
precision highp float;
layout(location=0) in vec2 corner;
uniform vec2 uPage; uniform vec4 uTable; uniform vec3 uPunch;
uniform vec4 uPlace; uniform vec4 uPic;
uniform vec4 uMove; uniform vec4 uTurn; uniform vec4 uFront; uniform vec4 uMore;
uniform float uSmear; uniform bool uShade; uniform vec2 uFalls; uniform vec4 uWing;
out vec2 vUv; out float vUp; out vec2 vBody;
float bump(float x, float c, float w) { float q = (x - c) / w; return exp(-q * q); }
void main() {
  // Wings that beat go above the picture's own edge: its sheet is taken higher.
  vec2 at = vec2(corner.x, uWing.z > 0.0 ? corner.y * 1.3 - 0.3 : corner.y);
  // uPlace: feet x, feet y, height of the figure at rest px, face. uPic: width (under 0 for one turned round) and height against it, foot x and y.
  float H = uPlace.z, face = uPlace.w;
  float fx = (at.x - uPic.z) * uPic.x * face, up = (uPic.w - at.y) * uPic.y;
  vUv = at; vBody = vec2(fx, up);
  float lean = uTurn.x, bend = uTurn.y, rot = uTurn.z, about = uTurn.w;
  float reach = uFront.x, rear = uFront.y, breath = uFront.z, shake = uFront.w;
  float swing = uMore.x, sink = uMore.y, time = uMore.z, hover = uMore.w;
  float tallest = max(uPic.y, 0.2), h = clamp(up / tallest, 0.0, 1.2);
  float before = max(0.05, (face * uPic.x > 0.0 ? 1.0 - uPic.z : uPic.z) * abs(uPic.x)), q = clamp(fx / before, 0.0, 1.0);
  float x = fx, y = up;
  // The chest fills; what is above it rides on it.
  x += breath * bump(h, 0.62, 0.24) * sign(fx) * min(1.0, abs(fx) * 5.0) * 0.9;
  y += breath * smoothstep(0.35, 0.9, h) * 0.9;
  // The front goes forward and lifts.
  x += reach * q * q; y += rear * q * q * tallest * 1.4;
  // Forward from the feet up, and folded about the middle.
  float hh = h * tallest;
  x += lean * hh * hh + bend * (0.55 * h * h - 0.6 * sin(3.1416 * min(h, 1.0)) * 0.42);
  y -= (abs(lean) * 0.3 * lean * lean + max(bend, 0.0) * 0.22) * h * h;
  // What hangs from her comes after her.
  x += swing * bump(up, 0.36, 0.2) * smoothstep(-0.02, 0.28, abs(fx) + 0.12);
  x += shake * sin(time * 0.11 + up * 21.0); y += shake * 0.5 * sin(time * 0.17 + fx * 17.0);
  x *= uMove.z; y *= uMove.w;
  float py = about * tallest * 0.5 * uMove.w; float c = cos(rot), s = sin(rot);
  vec2 r = vec2(x, y - py); r = vec2(r.x * c + r.y * s, -r.x * s + r.y * c); x = r.x; y = r.y + py;
  x += uMove.x; y += uMove.y - sink;
  vUp = y;
  vec2 p;
  if (uShade) {
    // What hangs in the air has its shadow under it, on the ground.
    float hy = max(y - hover, 0.0);
    p = vec2(uPlace.x + (x * face + (hy + hover * 0.3) * uFalls.x) * H, uPlace.y - hy * uFalls.y * H);
  } else {
    // Drawn out behind it along its way, in strands.
    float strand = 0.35 + 0.65 * fract(sin(floor(up * 34.0) * 12.99) * 437.5);
    float tail = smoothstep(0.35, -0.5, fx / max(before, 0.2));
    p = vec2(uPlace.x + x * face * H - uSmear * tail * strand * 1.6, uPlace.y - y * H);
  }
  p = (p - uPunch.xy) * (1.0 + uPunch.z) + uPunch.xy + uTable.xy;
  gl_Position = vec4(p.x / uPage.x * 2.0 - 1.0, 1.0 - p.y / uPage.y * 2.0, 0.0, 1.0);
}`;

const FIGURE = `#version 300 es
precision highp float;
in vec2 vUv; in float vUp; in vec2 vBody;
uniform sampler2D uTex; uniform vec4 uTone; uniform vec3 uRing; uniform float uSmear; uniform float uWide; uniform vec4 uStain; uniform float uWorn;
uniform vec4 uWing; uniform vec4 uEdge;
out vec4 o;
// uWing: where the wings are hung, how far they beat, the beat; uEdge: their lower edge, flat to the first point, then to the second.
vec4 pic(vec2 q) { return q.x < 0.0 || q.y < 0.0 || q.x > 1.0 || q.y > 1.0 ? vec4(0.0) : texture(uTex, q); }
float wing(vec2 q) {
  float low = uEdge.y + (uEdge.w - uEdge.y) * clamp((q.x - uEdge.x) / (uEdge.z - uEdge.x), 0.0, 1.0) + 0.2 * max(0.0, q.x - uEdge.z);
  return smoothstep(uWing.x, uWing.x + 0.04, q.x) * (1.0 - smoothstep(low - 0.006, low + 0.006, q.y));
}
vec4 beating(vec2 uv) {
  vec4 blur = vec4(0.0), body = pic(uv) * (1.0 - wing(uv));
  vec2 size = vec2(textureSize(uTex, 0)), d = (uv - uWing.xy) * size;
  for (int i = 0; i < 7; i++) {
    float k = float(i) / 6.0, a = mix(-0.13, 0.24, k) * uWing.z, s = sin(a), c = cos(a);
    vec2 q = uWing.xy + vec2(d.x * c + d.y * s, -d.x * s + d.y * c) / size;
    // Longest at the two ends of the beat, and more at the one it is at.
    float w = 0.03 + 0.44 * abs(k - 0.5) + 0.16 * (k - 0.5) * uWing.w;
    blur += pic(q) * wing(q) * w;
  }
  return blur + body * (1.0 - blur.a);
}
void main() {
  if (vUp < 0.0 && uTone.w > 0.5) discard;
  vec4 c = uWing.z > 0.0 ? beating(vUv) : texture(uTex, vUv);
  if (abs(uSmear) > 2.0) {
    vec2 step = vec2(uSmear / uWide * 0.16, 0.0);
    for (int i = 1; i < 6; i++) c += texture(uTex, vUv + step * float(i));
    c /= 6.0;
  }
  if (uRing.z > 0.5) {
    // The edge of the plates as they come over her: lapped, not a circle.
    float a = atan(vBody.y - uRing.y, vBody.x);
    float d = length(vec2(vBody.x * 1.25, (vBody.y - uRing.y) * 0.95)) + 0.028 * abs(fract(a * 2.2) - 0.5) + 0.02 * sin(vBody.y * 46.0);
    float e = d - uRing.x;
    if (uRing.z < 1.5 ? e > 0.0 : e < 0.0) discard;
    if (uRing.z < 1.5) c.rgb = mix(c.rgb, vec3(0.88, 0.8, 0.58) * c.a, smoothstep(-0.02, 0.0, e) * 0.85);
  }
  if (c.a < 0.004) discard;
  // Her blue goes chalky as her Shell goes: what is not blue is left as it is.
  float blue = clamp((c.b - c.r) * 5.0 + 0.25 * c.a, 0.0, 1.0) * uWorn;
  c.rgb = mix(c.rgb, vec3(dot(c.rgb, vec3(0.32, 0.5, 0.18))) * vec3(1.12, 1.1, 1.04) + 0.17 * c.a, blue * 0.72);
  // A colour that climbs her from the feet, a joint at a time.
  float st = uStain.w * step(vBody.y, uStain.w * 1.1) * 0.85;
  c.rgb = mix(c.rgb, uStain.rgb * dot(c.rgb, vec3(0.6, 0.8, 0.5)), min(st, 0.85));
  // Struck: overlit, with its own marks still in it.
  c.rgb = min(c.rgb * (1.0 + 1.5 * uTone.x) + 0.3 * uTone.x * c.a, vec3(c.a));
  c.rgb *= mix(vec3(1.0), vec3(0.5, 0.55, 0.6), uTone.y);
  o = c * uTone.z;
}`;

const SHADE = `#version 300 es
precision mediump float;
in vec2 vUv; in float vUp; in vec2 vBody;
uniform sampler2D uTex; uniform float uStrength;
out vec4 o;
void main() { if (vUp < -0.02 || vUv.y < 0.0) discard; float a = texture(uTex, vUv).a * uStrength; o = vec4(a); }`;

const FLOOR_V = `#version 300 es
precision highp float;
layout(location=0) in vec2 at;
uniform vec2 uPage; uniform vec4 uTable; uniform vec3 uPunch; uniform vec4 uGround;
out vec2 vUv; out vec2 vPage;
void main() {
  vPage = at;
  vec2 q = at * uPage;
  // The page's corners stay the page's: the picture under them moves.
  vec2 p = (q - uTable.xy - uPunch.xy) / (1.0 + uPunch.z) + uPunch.xy;
  vUv = (p - uGround.xy) / uGround.zw;
  gl_Position = vec4(at.x * 2.0 - 1.0, 1.0 - at.y * 2.0, 0.0, 1.0);
}`;
const FLOOR = `#version 300 es
precision highp float;
in vec2 vUv; in vec2 vPage;
uniform sampler2D uTex; uniform sampler2D uMask; uniform bool uBare;
out vec4 o;
void main() {
  vec2 q = vUv; q.y = 1.0 - abs(1.0 - q.y); q.x = abs(q.x); q.x = 1.0 - abs(1.0 - q.x);
  vec3 c = uBare ? mix(vec3(0.80, 0.80, 0.76), vec3(0.67, 0.63, 0.55), step(0.72, vUv.y)) : texture(uTex, q).rgb;
  float m = smoothstep(0.38, 0.62, texture(uMask, vec2(vPage.x, 1.0 - vPage.y)).r);
  c *= mix(vec3(1.0), vec3(0.47, 0.52, 0.60), m * 0.86);
  o = vec4(c, 1.0);
}`;

const BIT_V = `#version 300 es
precision highp float;
layout(location=0) in vec2 at; layout(location=1) in vec2 uv; layout(location=2) in vec4 ink;
uniform vec2 uPage; uniform vec4 uTable; uniform vec3 uPunch;
out vec2 vUv; out vec4 vInk;
void main() {
  vUv = uv; vInk = ink;
  vec2 p = (at - uPunch.xy) * (1.0 + uPunch.z) + uPunch.xy + uTable.xy;
  gl_Position = vec4(p.x / uPage.x * 2.0 - 1.0, 1.0 - p.y / uPage.y * 2.0, 0.0, 1.0);
}`;
const BIT = `#version 300 es
precision mediump float;
in vec2 vUv; in vec4 vInk; uniform sampler2D uTex; uniform bool uPlain; out vec4 o;
void main() { if (uPlain) { o = vec4(vInk.rgb * vInk.a, vInk.a); return; } vec4 c = texture(uTex, vUv); o = vec4(c.rgb * vInk.rgb, c.a) * vInk.a; }`;

type Program = { readonly p: WebGLProgram; readonly u: (name: string) => WebGLUniformLocation | null };
type Tex = { readonly t: WebGLTexture; ready: boolean };
const BIT_FLOATS = 8;
const BITS_MOST = 6000;

export type Ground = { readonly pic: string; readonly x: number; readonly y: number; readonly w: number; readonly h: number };
export type Painter = {
  /** The page's size in design px, and the buffer's pixels for each of them. */
  size(w: number, h: number, per: number): void;
  draw(seen: Seen, ground: Ground, t: number): void;
  /** Have a picture ready before it is asked for. */
  want(pic: string): void;
  /** Whether every picture asked for is in. */
  ready(): Promise<void>;
  /** Triangles and pictures of the last frame, for whoever counts the work. */
  work(): { readonly draws: number; readonly triangles: number; readonly pixels: number };
  destroy(): void;
};

export function painter(canvas: HTMLCanvasElement, again: () => void): Painter {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, premultipliedAlpha: true, powerPreference: "high-performance" });
  if (gl === null) throw new Error("no WebGL2");
  let page = { w: 1, h: 1 }, per = 1, dead = false;
  const texes = new Map<string, Tex>();
  const waits = new Set<Promise<void>>();
  let count = { draws: 0, triangles: 0, pixels: 0 };
  let kit: ReturnType<typeof build>;

  function program(v: string, f: string): Program {
    const p = gl!.createProgram()!;
    for (const [type, src] of [[gl!.VERTEX_SHADER, v], [gl!.FRAGMENT_SHADER, f]] as const) {
      const s = gl!.createShader(type)!;
      gl!.shaderSource(s, src);
      gl!.compileShader(s);
      if (!gl!.getShaderParameter(s, gl!.COMPILE_STATUS) && !gl!.isContextLost()) throw new Error(gl!.getShaderInfoLog(s) ?? "shader");
      gl!.attachShader(p, s);
    }
    gl!.linkProgram(p);
    if (!gl!.getProgramParameter(p, gl!.LINK_STATUS) && !gl!.isContextLost()) throw new Error(gl!.getProgramInfoLog(p) ?? "program");
    const at = new Map<string, WebGLUniformLocation | null>();
    return { p, u: (name) => { if (!at.has(name)) at.set(name, gl!.getUniformLocation(p, name)); return at.get(name)!; } };
  }

  function build() {
    const g = gl!;
    const figure = program(BEND, FIGURE), shade = program(BEND, SHADE), floor = program(FLOOR_V, FLOOR), bit = program(BIT_V, BIT);
    const grid = g.createVertexArray()!;
    g.bindVertexArray(grid);
    const pts = new Float32Array((COLS + 1) * (ROWS + 1) * 2), idx = new Uint16Array(COLS * ROWS * 6);
    for (let r = 0, i = 0; r <= ROWS; r++) for (let c = 0; c <= COLS; c++) { pts[i++] = c / COLS; pts[i++] = r / ROWS; }
    for (let r = 0, i = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const a = r * (COLS + 1) + c, b = a + COLS + 1;
      idx.set([a, a + 1, b, b, a + 1, b + 1], i);
      i += 6;
    }
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
    g.bufferData(g.ARRAY_BUFFER, pts, g.STATIC_DRAW);
    g.enableVertexAttribArray(0);
    g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer());
    g.bufferData(g.ELEMENT_ARRAY_BUFFER, idx, g.STATIC_DRAW);
    const quad = g.createVertexArray()!;
    g.bindVertexArray(quad);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), g.STATIC_DRAW);
    g.enableVertexAttribArray(0);
    g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    const bits = g.createVertexArray()!, bitsAt = g.createBuffer()!;
    g.bindVertexArray(bits);
    g.bindBuffer(g.ARRAY_BUFFER, bitsAt);
    g.bufferData(g.ARRAY_BUFFER, BITS_MOST * 3 * BIT_FLOATS * 4, g.DYNAMIC_DRAW);
    for (const [i, n, from] of [[0, 2, 0], [1, 2, 2], [2, 4, 4]] as const) {
      g.enableVertexAttribArray(i);
      g.vertexAttribPointer(i, n, g.FLOAT, false, BIT_FLOATS * 4, from * 4);
    }
    g.bindVertexArray(null);
    const mask = g.createTexture()!, maskTo = g.createFramebuffer()!;
    g.enable(g.BLEND);
    g.disable(g.DEPTH_TEST);
    return { figure, shade, floor, bit, grid, quad, bits, bitsAt, mask, maskTo, maskW: 0, maskH: 0 };
  }
  kit = build();

  function upload(tex: Tex, src: TexImageSource): void {
    const g = gl!;
    g.bindTexture(g.TEXTURE_2D, tex.t);
    g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src);
    g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    g.generateMipmap(g.TEXTURE_2D);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
    tex.ready = true;
  }
  function textured(pic: string): Tex {
    const had = texes.get(pic);
    if (had !== undefined) return had;
    const tex: Tex = { t: gl!.createTexture()!, ready: false };
    texes.set(pic, tex);
    const def = PICTURES[pic];
    if (def === undefined) {
      if (!pic.startsWith("ground/")) upload(tex, standIn(pic).canvas);
      return tex;
    }
    const img = new Image();
    img.decoding = "async";
    img.src = def.url;
    const wait: Promise<void> = img.decode().then(() => {
      if (dead || texes.get(pic) !== tex || gl!.isContextLost()) return;
      upload(tex, img);
      again();
    }).catch(() => undefined).finally(() => waits.delete(wait));
    waits.add(wait);
    return tex;
  }

  // The browser gives its graphics back empty: everything is made again.
  const restored = (): void => { texes.clear(); kit = build(); size(page.w, page.h, per); };
  const lost = (e: Event): void => e.preventDefault();
  canvas.addEventListener("webglcontextlost", lost);
  canvas.addEventListener("webglcontextrestored", restored);

  function size(w: number, h: number, p: number): void {
    page = { w, h };
    per = p;
    const bw = Math.max(2, Math.round(w * p)), bh = Math.max(2, Math.round(h * p));
    if (canvas.width !== bw) canvas.width = bw;
    if (canvas.height !== bh) canvas.height = bh;
    const mw = Math.max(2, Math.round(bw / 2)), mh = Math.max(2, Math.round(bh / 2)), g = gl!;
    if (mw === kit.maskW && mh === kit.maskH) return;
    kit.maskW = mw;
    kit.maskH = mh;
    g.bindTexture(g.TEXTURE_2D, kit.mask);
    g.texImage2D(g.TEXTURE_2D, 0, g.R8, mw, mh, 0, g.RED, g.UNSIGNED_BYTE, null);
    for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]] as const) g.texParameteri(g.TEXTURE_2D, k, v);
    g.bindFramebuffer(g.FRAMEBUFFER, kit.maskTo);
    g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, kit.mask, 0);
    g.bindFramebuffer(g.FRAMEBUFFER, null);
  }

  // ---- the small shapes: runs of one picture (or none), in the order they are laid ----
  const data = new Float32Array(BITS_MOST * 3 * BIT_FLOATS);
  let used = 0;
  let runs: { pic: string | null; from: number; n: number }[] = [];
  function put(pic: string | null, pts: readonly number[], uvs: readonly number[] | null, ink: Ink): void {
    const n = pts.length / 2;
    if (used + (n - 2) * 3 > BITS_MOST * 3) return;
    let run = runs[runs.length - 1];
    if (run === undefined || run.pic !== pic) runs.push((run = { pic, from: used, n: 0 }));
    for (let i = 1; i < n - 1; i++) for (const j of [0, i, i + 1]) {
      const o = used * BIT_FLOATS;
      data[o] = pts[j * 2]!; data[o + 1] = pts[j * 2 + 1]!;
      data[o + 2] = uvs === null ? 0 : uvs[j * 2]!; data[o + 3] = uvs === null ? 0 : uvs[j * 2 + 1]!;
      data[o + 4] = ink[0]; data[o + 5] = ink[1]; data[o + 6] = ink[2]; data[o + 7] = ink[3];
      used += 1;
      run.n += 1;
    }
  }
  const sink: Sink = { poly: (pts, ink) => put(null, pts, null, ink), piece: (pic, pts, uvs, k) => put(pic, pts, uvs, [k, k, k, 1]) };

  function table(p: Program, seen: Seen): void {
    gl!.uniform2f(p.u("uPage"), page.w, page.h);
    gl!.uniform4f(p.u("uTable"), seen.shove.x, seen.shove.y, 0, 0);
    gl!.uniform3f(p.u("uPunch"), seen.shove.cx, seen.shove.cy, seen.shove.near);
  }
  function mesh(p: Program, l: Look, t: number): void {
    const g = gl!, def = PICTURES[l.pic] ?? standIn(l.pic), s = l.s, high = def.tall, wide = (def.tall * def.w) / def.h;
    g.uniform4f(p.u("uPlace"), l.x, l.y, l.tall, l.face);
    g.uniform4f(p.u("uPic"), l.turned === true ? -wide : wide, high, def.foot[0], def.foot[1]);
    g.uniform4f(p.u("uMove"), s.x, s.y, s.sx, s.sy);
    g.uniform4f(p.u("uTurn"), s.lean, s.bend, s.rot, s.about);
    g.uniform4f(p.u("uFront"), s.reach, s.rear, s.breath, s.shake);
    g.uniform4f(p.u("uMore"), l.swing, s.sink, t % 100000, l.hover ?? 0);
    const w = l.wings;
    g.uniform4f(p.u("uWing"), w?.hung[0] ?? 0, w?.hung[1] ?? 0, w === undefined ? 0 : 1, Math.floor(t / 34) % 2 === 0 ? 1 : -1);
    g.uniform1f(p.u("uSmear"), l.smear);
    g.drawElements(g.TRIANGLES, COLS * ROWS * 6, g.UNSIGNED_SHORT, 0);
    count.draws += 1;
    count.triangles += COLS * ROWS * 2;
    count.pixels += wide * high * l.tall * l.tall * per * per * (p === kit.shade ? 0.12 : 1);
  }

  function lies(seen: Seen, t: number, fallen: boolean): void {
    used = 0;
    runs = [];
    for (const b of seen.bursts) if ((b.lies === true && t - b.t > 900) === fallen) lay(b as Burst, t, sink);
    if (used === 0) return;
    const g = gl!, p = kit.bit;
    g.useProgram(p.p);
    table(p, seen);
    g.uniform1i(p.u("uTex"), 0);
    g.bindVertexArray(kit.bits);
    g.bindBuffer(g.ARRAY_BUFFER, kit.bitsAt);
    g.bufferSubData(g.ARRAY_BUFFER, 0, data.subarray(0, used * BIT_FLOATS));
    for (const r of runs) {
      const tex = r.pic === null ? null : textured(r.pic);
      if (tex !== null && !tex.ready) continue;
      g.uniform1i(p.u("uPlain"), tex === null ? 1 : 0);
      if (tex !== null) g.bindTexture(g.TEXTURE_2D, tex.t);
      g.drawArrays(g.TRIANGLES, r.from, r.n);
      count.draws += 1;
      count.triangles += r.n / 3;
    }
  }

  function draw(seen: Seen, ground: Ground, t: number): void {
    const g = gl!;
    if (g.isContextLost()) return;
    count = { draws: 0, triangles: 0, pixels: 0 };
    g.activeTexture(g.TEXTURE0);
    // The shadows, each the darkest there and no darker for two.
    g.bindFramebuffer(g.FRAMEBUFFER, kit.maskTo);
    g.viewport(0, 0, kit.maskW, kit.maskH);
    g.clearColor(0, 0, 0, 0);
    g.clear(g.COLOR_BUFFER_BIT);
    g.blendEquation(g.MAX);
    g.blendFunc(g.ONE, g.ONE);
    g.useProgram(kit.shade.p);
    table(kit.shade, seen);
    g.uniform1i(kit.shade.u("uTex"), 0);
    g.uniform1i(kit.shade.u("uShade"), 1);
    g.uniform2f(kit.shade.u("uFalls"), FALLS.right, FALLS.back);
    g.bindVertexArray(kit.grid);
    for (const l of seen.looks) {
      if (l.shade <= 0) continue;
      const tex = textured(l.pic);
      if (!tex.ready) continue;
      g.bindTexture(g.TEXTURE_2D, tex.t);
      g.uniform1f(kit.shade.u("uStrength"), l.shade);
      mesh(kit.shade, l, t);
    }
    g.bindFramebuffer(g.FRAMEBUFFER, null);
    g.viewport(0, 0, canvas.width, canvas.height);
    g.blendEquation(g.FUNC_ADD);
    g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
    // The ground.
    g.useProgram(kit.floor.p);
    table(kit.floor, seen);
    const under = textured(ground.pic);
    g.uniform1i(kit.floor.u("uTex"), 0);
    g.uniform1i(kit.floor.u("uMask"), 1);
    g.uniform1i(kit.floor.u("uBare"), under.ready ? 0 : 1);
    g.uniform4f(kit.floor.u("uGround"), ground.x, ground.y, ground.w, ground.h);
    g.activeTexture(g.TEXTURE1);
    g.bindTexture(g.TEXTURE_2D, kit.mask);
    g.activeTexture(g.TEXTURE0);
    g.bindTexture(g.TEXTURE_2D, under.ready ? under.t : null);
    g.bindVertexArray(kit.quad);
    g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
    count.draws += 1;
    count.triangles += 2;
    count.pixels += canvas.width * canvas.height;
    lies(seen, t, true);
    // Everybody, from the back.
    g.useProgram(kit.figure.p);
    table(kit.figure, seen);
    g.uniform1i(kit.figure.u("uTex"), 0);
    g.uniform1i(kit.figure.u("uShade"), 0);
    g.uniform4f(kit.figure.u("uStain"), 0.72, 0.16, 0.1, 0);
    g.bindVertexArray(kit.grid);
    for (const l of seen.looks) {
      const tex = textured(l.pic);
      if (!tex.ready) continue;
      const def = PICTURES[l.pic] ?? standIn(l.pic);
      g.bindTexture(g.TEXTURE_2D, tex.t);
      g.uniform4f(kit.figure.u("uTone"), l.flash, l.dark, 1, l.s.sink > 0 ? 1 : 0);
      g.uniform3f(kit.figure.u("uRing"), l.ring?.r ?? 0, 0.52, l.ring === undefined ? 0 : l.ring.inside ? 1 : 2);
      g.uniform1f(kit.figure.u("uWorn"), l.worn ?? 0);
      if (l.wings !== undefined) g.uniform4f(kit.figure.u("uEdge"), ...l.wings.low);
      g.uniform1f(kit.figure.u("uWide"), (def.tall * def.w * l.tall) / def.h);
      mesh(kit.figure, l, t);
    }
    lies(seen, t, false);
    g.bindVertexArray(null);
  }

  return {
    size, draw,
    want: (pic) => void textured(pic),
    ready: async () => { while (waits.size > 0) await Promise.all(waits); },
    work: () => count,
    destroy: () => {
      dead = true;
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", restored);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
