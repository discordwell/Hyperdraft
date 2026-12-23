// The gold of a fight's field wearing through to its red clay, and the blue and the dark to the bare vellum. When each
// point of it goes is painted once for a size, into a map of heights: from the frame inward, in tongues, flakes and
// scratches, sooner on the raised tooling and where two leaves of gold join, last round whoever stands there. Every
// picture after that is the map cut at one number.

import { imageOf } from "../stage/fetched.ts";
import type { FieldOf } from "./Field.tsx";
import { MANNER } from "./manner.ts";

/** Where the field stays whole: an oval's middle and its half axes, px of the field. */
export type Spared = readonly [x: number, y: number, rx: number, ry: number];
const SPARED_MOST = 24;

const QUAD = `#version 300 es
void main() { gl_Position = vec4(float(gl_VertexID & 1) * 4.0 - 1.0, float(gl_VertexID >> 1) * 4.0 - 1.0, 0.0, 1.0); }`;

/** Red and green: how soon it goes, 16 bits. Blue: what of the ground under it is lost too. Alpha: the ground's own tone. */
const HEIGHTS = `#version 300 es
precision highp float;
uniform vec2 uSize; uniform float uPer; uniform float uFine; uniform bool uGold;
uniform sampler2D uTooled; uniform sampler2D uSheets; uniform vec3 uLaid;
uniform vec4 uSpared[${SPARED_MOST}]; uniform int uMany;
out vec4 o;
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(vec2 p) {
  vec2 i = floor(p), f = p - i; f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + 1.0), f.x), f.y);
}
/** Flakes: broken pieces that lie edge to edge, each with its own number. */
float flake(vec2 p) {
  vec2 i = floor(p), f = p - i; float best = 9.0, is = 0.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(float(x), float(y)), c = g + vec2(hash(i + g), hash(i + g + 57.0)) - f; float d = dot(c, c);
    if (d < best) { best = d; is = hash(i + g + 113.0); }
  }
  return is;
}
/** A net of fine lines, bent: where the leaf was creased as it was laid. */
float crease(vec2 p, float wide) { return 1.0 - smoothstep(0.0, wide, abs(noise(p) - 0.5)); }
/** A short scratch here and there, each its own way. */
float scratch(vec2 p, float apart) {
  vec2 i = floor(p / apart), q = p - (i + 0.2 + 0.6 * vec2(hash(i), hash(i + 19.0))) * apart; float a = 3.1416 * hash(i + 37.0), l = apart * mix(0.12, 0.34, hash(i + 71.0));
  vec2 r = vec2(q.x * cos(a) + q.y * sin(a), q.y * cos(a) - q.x * sin(a) + 0.004 * q.x * q.x);
  return step(0.45, hash(i + 5.0)) * step(abs(r.x), l) * (1.0 - smoothstep(0.4, 1.5, abs(r.y)));
}
void main() {
  vec2 px = vec2(gl_FragCoord.x, uSize.y * uPer - gl_FragCoord.y) / uPer, p = px / uFine;
  // Every line it makes is broken a little, large and small.
  vec2 bent = p + 9.0 * (vec2(noise(p / 23.0), noise(p / 23.0 + 9.0)) - 0.5) + 3.4 * (vec2(noise(p / 5.0 + 3.0), noise(p / 5.0 + 17.0)) - 0.5);
  // From each edge inward, here further and there less.
  vec2 off = min(px, uSize - px) / uFine;
  float tongue = noise(p / vec2(74.0, 96.0) + 5.0) * 0.65 + noise(p / 31.0 + 21.0) * 0.35, reach = mix(44.0, 190.0, tongue * tongue * 1.6);
  vec2 near = exp(-off / vec2(reach * 1.1, reach));
  float soon = 1.5 * (near.x + near.y - 0.5 * near.x * near.y) - 0.25;
  // In crumbs, large and small, and along the creases; no way more than another.
  soon += 0.24 * (flake(bent / 38.0) - 0.5) + 0.36 * (flake(bent / 16.0 + 7.0) - 0.5) + 0.28 * (flake(bent / 7.0 + 31.0) - 0.5) + 0.16 * (flake(bent / 3.1 + 53.0) - 0.5);
  soon += 0.24 * (noise(p / 9.0 + 25.0) - 0.5) + 0.16 * (noise(p / 1.8) - 0.5) + 0.42 * crease(p / 52.0 + 60.0, 0.022) + 0.3 * crease(p / 21.0 + 90.0, 0.03) + 0.34 * scratch(p, 74.0);
  float tone = 0.62 * noise(p / 30.0 + 160.0) + 0.38 * noise(p / 8.0 + 180.0);
  if (uGold) {
    // What stands up is rubbed first, and where one leaf laps over the next; and each leaf was beaten as thin as it was.
    vec2 at = px / uLaid.x, sheet = px / uLaid.yz; vec4 leaf = textureLod(uSheets, sheet, 0.0);
    float lit = texture(uTooled, at).a, dim = texture(uTooled, at - 1.6 / uLaid.x).a, by = textureLod(uSheets, sheet, 2.6).a;
    soon += 0.26 * smoothstep(0.1, 0.5, max(lit, 1.4 * textureLod(uTooled, at, 2.5).a)) * noise(p / 13.0 + 80.0) + (0.34 * smoothstep(0.075, 0.12, leaf.a) + 0.2 * smoothstep(0.045, 0.075, by)) * smoothstep(0.3, 0.62, noise(p / 27.0 + 90.0));
    vec4 own = textureLod(uSheets, bent * uFine / uLaid.yz, 0.0);
    soon += 3.6 * min(own.a, 0.045) * sign(0.6 - own.r);
    // The tooling was pressed into the ground, and stands there without its gold.
    tone = lit > 0.22 ? 1.0 : dim > 0.22 ? 0.0 : 0.1 + 0.8 * tone;
  }
  float kept = 0.0;
  for (int i = 0; i < uMany; i++) { vec2 d = (px - uSpared[i].xy) / max(uSpared[i].zw, 1.0); kept = max(kept, 1.0 - smoothstep(0.75, 1.55, length(d) + 0.3 * (tongue - 0.5))); }
  soon -= 2.2 * kept;
  float n = clamp((soon + 1.0) / 4.0, 0.0, 0.99999) * 255.0;
  float bare = 0.46 * flake(bent / 13.0 + 200.0) + 0.24 * flake(bent / 5.0 + 240.0) + 0.5 * noise(p / 40.0 + 130.0) - 0.1;
  o = vec4(floor(n) / 255.0, fract(n), clamp(bare, 0.0, 1.0), tone);
}`;

const CUT = `#version 300 es
precision highp float; precision highp int;
uniform sampler2D uMap; uniform float uAt; uniform vec3 uGround[4]; uniform vec3 uEdge; uniform float uPer; uniform float uBare;
out vec4 o;
ivec2 most;
vec4 map(ivec2 q) { return texelFetch(uMap, clamp(q, ivec2(0), most), 0); }
float high(vec4 c) { return (c.r + c.g / 255.0) * 4.0 - 1.0; }
void main() {
  most = textureSize(uMap, 0) - 1;
  ivec2 q = ivec2(gl_FragCoord.xy); int e = max(1, int(uPer * 1.3 + 0.5));
  vec4 c = map(q); float h = high(c), slope = length(vec2(high(map(q + ivec2(1, 0))) - high(map(q - ivec2(1, 0))), high(map(q + ivec2(0, 1))) - high(map(q - ivec2(0, 1))))) * 0.5;
  float worn = clamp((h - uAt) / clamp(slope, 0.002, 0.08) + 0.5, 0.0, 1.0);
  if (worn <= 0.0) discard;
  // The light falls from the upper left: there the leaf that is left stands over its ground.
  float lee = step(high(map(q + ivec2(-e, e))), uAt);
  // Flat colours, one beside the other: the ground, where it was rubbed too, and what is under it.
  vec3 col = c.a > 0.97 ? uGround[3] : c.a < 0.03 ? uGround[1] : mix(uGround[0], uGround[1], step(0.56, c.a) * 0.6);
  float deep = clamp((h - uAt) * 0.3, 0.0, 0.3);
  col = mix(col, uGround[2], step(uBare - deep, c.b) * step(0.25, h - uAt));
  col = mix(col, uEdge, 0.72 * lee);
  o = vec4(col, 1.0) * worn;
}`;

/** What shows where it is worn: its ground, that again where it is dark, what is under it, and the ground where a tooled line catches the light; the hair of shade under the edge; and how rarely what is under it shows. */
type Under = { readonly ground: readonly [string, string, string, string]; readonly edge: string; readonly bare: number };
const UNDER: Readonly<Record<FieldOf, Under>> = {
  gold: { ground: ["#8a3b24", "#762f1c", "#d9c5a0", "#a4553a"], edge: "#4f1f13", bare: 0.98 },
  blue: { ground: ["#e4d6b8", "#d6c5a1", "#b9b7ac", "#e4d6b8"], edge: "#6d6a70", bare: 1.04 },
  dark: { ground: ["#dccdb0", "#cbba99", "#a3927d", "#dccdb0"], edge: "#5c4a44", bare: 1.04 },
};
const rgb = (hex: string): readonly number[] => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

/** Nothing of it is worn from this height up. */
export const WHOLE = 3.2;

export type Wearer = {
  readonly canvas: HTMLCanvasElement;
  /** Asked for when what it is painted with is here, and when the browser has given its graphics back empty. */
  again: () => void;
  /** `at`: the height it is worn down to; `per`: the canvas's pixels for one of the field's; `fine`: how large its flakes are. */
  draw(of: FieldOf, w: number, h: number, per: number, fine: number, spared: readonly Spared[], at: number): void;
};

function made(): Wearer | null {
  const canvas = document.createElement("canvas"), gl = canvas.getContext("webgl2", { alpha: true, antialias: false, premultipliedAlpha: true });
  if (gl === null) return null;
  const { gleam, sheets } = MANNER.book, laid = [gleam, sheets].map((l) => imageOf(l.url));
  const program = (f: string) => {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, QUAD], [gl.FRAGMENT_SHADER, f]] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    const at = new Map<string, WebGLUniformLocation | null>();
    return { p, u: (name: string) => { if (!at.has(name)) at.set(name, gl.getUniformLocation(p, name)); return at.get(name)!; } };
  };
  const build = () => {
    laid.forEach((img, i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    });
    const map = gl.createTexture();
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, map);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    return { heights: program(HEIGHTS), cut: program(CUT), map, to: gl.createFramebuffer(), key: "" };
  };
  let kit: ReturnType<typeof build> | null = null;
  const begin = (): void => { kit = build(); wear.again(); };
  const wear: Wearer = {
    canvas, again: () => undefined,
    draw(of, w, h, per, fine, spared, at) {
      if (kit === null) return;
      const { heights, cut } = kit, bw = Math.max(2, Math.round(w * per)), bh = Math.max(2, Math.round(h * per)), key = [of, bw, bh, fine, ...spared.flat().map(Math.round)].join();
      if (key !== kit.key) {
        kit.key = key;
        if (canvas.width !== bw || canvas.height !== bh) {
          canvas.width = bw;
          canvas.height = bh;
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, bw, bh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
          gl.viewport(0, 0, bw, bh);
        }
        gl.bindFramebuffer(gl.FRAMEBUFFER, kit.to);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, kit.map, 0);
        gl.useProgram(heights.p);
        gl.uniform2f(heights.u("uSize"), w, h);
        gl.uniform1f(heights.u("uPer"), per);
        gl.uniform1f(heights.u("uFine"), fine);
        gl.uniform1i(heights.u("uGold"), of === "gold" ? 1 : 0);
        gl.uniform1i(heights.u("uTooled"), 0);
        gl.uniform1i(heights.u("uSheets"), 1);
        gl.uniform3f(heights.u("uLaid"), gleam.px, sheets.px, (sheets.px * laid[1]!.naturalHeight) / laid[1]!.naturalWidth);
        const some = spared.slice(-SPARED_MOST);
        if (some.length > 0) gl.uniform4fv(heights.u("uSpared"), some.flat());
        gl.uniform1i(heights.u("uMany"), some.length);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      }
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (at >= WHOLE) return;
      const under = UNDER[of];
      gl.useProgram(cut.p);
      gl.uniform1i(cut.u("uMap"), 2);
      gl.uniform1f(cut.u("uAt"), at);
      gl.uniform1f(cut.u("uPer"), per);
      gl.uniform1f(cut.u("uBare"), under.bare);
      gl.uniform3fv(cut.u("uGround"), under.ground.flatMap(rgb));
      gl.uniform3fv(cut.u("uEdge"), rgb(under.edge));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
  canvas.addEventListener("webglcontextlost", (e) => e.preventDefault());
  canvas.addEventListener("webglcontextrestored", begin);
  void Promise.all(laid.map((img) => img.decode())).then(begin).catch(() => undefined);
  return wear;
}

let one: Wearer | null | undefined;
/** The one canvas for as long as the page is open, made the first time it is asked for; null where there is no WebGL2, and there the field stays whole. */
export const wearer = (): Wearer | null => (one === undefined ? (one = made()) : one);
