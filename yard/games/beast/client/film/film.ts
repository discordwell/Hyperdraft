// A painting the camera goes into (shots.ts): each point of it is as far away as its grey picture says, so what is near goes
// by faster than what is far, and what stood behind something comes out from behind it. The lamps in it live, vapour goes over its floor, whoever is in
// it breathes, and the two leaves of the front door go to. One canvas, a shader and no scene: a page of it costs one draw.

import type { Shot } from "./shots.ts";
import { FRONT_DOOR, PAINTED, SHUTS, doorsAt, eyeAt, shownBy } from "./shots.ts";
import type { Eye, Shown } from "./shots.ts";

const LIGHTS = 3, BREATHS = 2;

const VERTEX = `#version 300 es
out vec2 v; void main() { vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)); v = vec2(p.x, 1. - p.y); gl_Position = vec4(p * 2. - 1., 0., 1.); }`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 v; out vec4 seen;
uniform sampler2D pic, deep;
uniform vec4 shown; uniform vec2 runsTo; uniform vec3 gone; uniform float t, shut, met, red, alpha, dim;
uniform vec4 lamp[${LIGHTS}]; uniform int lampOn[${LIGHTS}]; uniform vec4 breath[${BREATHS}]; uniform vec3 mist;
const float ASPECT = ${(PAINTED.w / PAINTED.h).toFixed(5)}, NEAREST = 1.25;
const int STEPS = 44;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float cloud(vec2 p) { return .55 * noise(p) + .3 * noise(p * 2.1 + 7.3) + .15 * noise(p * 4.3 + 1.7); }

float near(vec2 s) { return texture(deep, s).r * NEAREST; }

/** The point of the painting seen along this line from where the camera has gone: the nearest one the line meets. */
vec2 into(vec2 q) {
  if (dot(gone, gone) < 1e-7) return q;
  vec2 d = (q - runsTo) * vec2(ASPECT, 1.), slope = (gone.xy - d * gone.z) / vec2(ASPECT, 1.);
  float w = NEAREST, step = NEAREST / float(STEPS), was = w; bool met = false;
  for (int i = 0; i <= STEPS; i++) { w = NEAREST - step * float(i); if (near(q + slope * w) >= w) { met = true; break; } was = w; }
  if (!met) return q;
  float lo = w, hi = was;
  for (int i = 0; i < 5; i++) { float m = .5 * (lo + hi); if (near(q + slope * m) >= m) lo = m; else hi = m; }
  return q + slope * lo;
}

/** The front door's leaves as they go to, in the painting's own px: each brings with it whoever pushes it and the floor before it. */
vec2 leaves(vec2 q) {
  if (shut <= 0.) return q;
  vec2 p = q * vec2(${PAINTED.w}., ${PAINTED.h}.);
  // As they come together less and less of how thick they are is seen, and where they meet nothing of it.
  float thin = smoothstep(.25, 1., shut), foot = max(0., p.y - 775.), middle = 960., wallL = 857. - 29. * thin, wallR = 1064. + 24. * thin, left = wallL - foot * .825, right = wallR + foot * 1.127;
  float a = left + shut * (middle - left), b = right - shut * (right - middle);
  if (p.x > a && p.x < b) return q;
  bool his = p.x <= a;
  float all = shut * (his ? middle - left : right - middle), body = shut * (his ? middle - wallL : wallR - middle), more = all - body;
  // What gives way beside them is the dark of the wall between the hinges and its lamp, and lower down the floor.
  float low = smoothstep(540., 700., p.y), edge = his ? mix(262., 92., low) : mix(1488., 1576., low);
  // Halved, and not gone after step by step: the wall gives way so fast that a step went past and back for good (two lamps for one).
  float lo = his ? p.x - all : p.x, hi = his ? p.x : p.x + all, x = p.x;
  for (int i = 0; i < 10; i++) {
    x = .5 * (lo + hi);
    float held = his ? smoothstep(edge - mix(100., 190., low), edge, x) : 1. - smoothstep(edge, edge + mix(70., 130., low), x);
    float floors = his ? smoothstep(560., left, x) : 1. - smoothstep(right, 1500., x);
    float at = his ? x + body * held + more * floors : x - body * held - more * floors;
    if (at < p.x) lo = x; else hi = x;
  }
  return vec2(x / ${PAINTED.w}., q.y);
}

void main() {
  vec2 q = shown.xy + v * shown.zw, s = into(leaves(q));
  for (int i = 0; i < ${BREATHS}; i++) { vec2 r = (s - breath[i].xy) * vec2(ASPECT, 1.); s -= (s - breath[i].xy) * breath[i].w * exp(-dot(r, r) / (breath[i].z * breath[i].z)); }
  vec3 c = texture(pic, s).rgb;
  // The one lamp that is red shone green until it went red, and nothing was red by it.
  if (red < 1.) {
    vec2 r = (s - vec2(.917, .487)) * vec2(ASPECT, 1.); float far = length(r);
    vec3 was = mix(c, c.grb, 1. - smoothstep(.028, .036, far));
    float lit = smoothstep(.2, .42, c.r - c.g) * smoothstep(.66, .72, s.x) * smoothstep(.03, .04, far);
    was = mix(was, vec3(c.g * 1.12, c.g, max(c.b, c.g * .8)) * .9, lit);
    c = mix(was, c, red);
  }
  for (int i = 0; i < ${LIGHTS}; i++) {
    vec2 r = (s - lamp[i].xy) * vec2(ASPECT, 1.);
    float own = lampOn[i] == 0 ? c.r - c.b : lampOn[i] == 1 ? (c.r - max(c.g, c.b)) * 1.4 - .25 : c.b - c.r;
    c *= 1. + lamp[i].w * clamp(own * 3., 0., 1.) * exp(-dot(r, r) / (lamp[i].z * lamp[i].z));
  }
  if (mist.z > 0.) {
    float w = near(s), band = smoothstep(mist.x, mix(mist.x, mist.y, .35), s.y) * (1. - smoothstep(mix(mist.x, mist.y, .7), mist.y, s.y));
    vec2 p = (s - runsTo) * vec2(ASPECT, 1.) / max(w, .2);
    float m = cloud(p * vec2(2.2, 5.) + vec2(t * .11, -t * .05)) * cloud(p * vec2(1.2, 3.) - vec2(t * .06, t * .02));
    c = mix(c, vec3(.60, .54, .76), clamp((m - .12) * 1.9, 0., 1.) * band * mist.z);
  }
  if (shut > .2) { float seam = abs(q.x * ${PAINTED.w}. - 960.); c *= 1. - .85 * smoothstep(.97, 1., shut) * (1. - smoothstep(1.5, 5., seam)) * (1. - smoothstep(774., 790., q.y * ${PAINTED.h}.)); }
  // The dust the two leaves press out of the joint between them, and what the lintel lets fall.
  if (met > 0. && met < 3.5) {
    vec2 p = vec2((q.x - .574) * ASPECT, q.y); float wide = .035 + .16 * (1. - exp(-met * 3.));
    float puff = exp(-p.x * p.x / (wide * wide)) * cloud(vec2(p.x * 7. - sign(p.x) * met * .7, p.y * 5. - met * .5)) * exp(-met * 1.15) * smoothstep(0., .08, met);
    c = mix(c, vec3(.52, .47, .42), clamp(puff * 1.25, 0., .75));
  }
  vec2 e = v - .5; c *= 1. - .5 * smoothstep(.35, .95, length(e * vec2(1.05, 1.15)));
  seen = vec4(c * dim * alpha, alpha);
}`;

type Uniform = "pic" | "deep" | "shown" | "runsTo" | "gone" | "t" | "shut" | "met" | "red" | "alpha" | "dim" | "lamp" | "lampOn" | "breath" | "mist";
/** One picture as it is drawn now: how long it has stood, whether its camera stands somewhere else than its shot says, and how much of it is there over the one under it. */
export type Still = { readonly shot: Shot; readonly ms: number; readonly eye?: Eye; readonly red?: number; readonly alpha?: number; readonly dim?: number };

export type Film = { ready(key: string): boolean; /** `deep`: how far away each point of it is; null: all of it equally. */ load(key: string, painting: string, deep: string | null): Promise<void>; draw(stills: readonly Still[]): void; size(w: number, h: number): void; end(): void };

const picture = async (url: string): Promise<HTMLImageElement> => {
  const img = new Image();
  img.decoding = "async";
  img.src = url;
  await img.decode();
  return img;
};

const COLOUR = { warm: 0, red: 1, blue: 2 } as const;

/** The film on a canvas, or null in a browser that cannot draw one. */
export function filmOn(canvas: HTMLCanvasElement): Film | null {
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "high-performance" });
  if (gl === null) return null;
  const part = (kind: number, text: string): WebGLShader => {
    const s = gl.createShader(kind)!;
    gl.shaderSource(s, text);
    gl.compileShader(s);
    return s;
  };
  const program = gl.createProgram()!;
  gl.attachShader(program, part(gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(program, part(gl.FRAGMENT_SHADER, FRAGMENT));
  gl.linkProgram(program);
  if (gl.getProgramParameter(program, gl.LINK_STATUS) !== true) {
    console.error("The film does not draw", gl.getProgramInfoLog(program), ...(gl.getAttachedShaders(program) ?? []).map((s) => gl.getShaderInfoLog(s)));
    return null;
  }
  gl.useProgram(program);
  const at = (name: Uniform) => gl.getUniformLocation(program, name);
  const where = Object.fromEntries((["pic", "deep", "shown", "runsTo", "gone", "t", "shut", "met", "red", "alpha", "dim", "lamp", "lampOn", "breath", "mist"] as const).map((n) => [n, at(n)])) as Record<Uniform, WebGLUniformLocation | null>;
  gl.uniform1i(where.pic, 0);
  gl.uniform1i(where.deep, 1);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const kept = new Map<string, readonly [WebGLTexture, WebGLTexture]>();
  let over = false;
  const texture = (img: HTMLImageElement, small: boolean): WebGLTexture => {
    const x = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, x);
    gl.texImage2D(gl.TEXTURE_2D, 0, small ? gl.R8 : gl.RGBA8, small ? gl.RED : gl.RGBA, gl.UNSIGNED_BYTE, img);
    // Past its edge a painting goes on mirrored: a wall, a ceiling, a floor.
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    return x;
  };
  /** One dark point: a painting whose depth nobody has said. */
  const flat = (): WebGLTexture => {
    const x = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, x);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 1, 1, 0, gl.RED, gl.UNSIGNED_BYTE, new Uint8Array([0]));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    return x;
  };
  return {
    ready: (key) => kept.has(key),
    load: async (key, painting, deep) => {
      if (kept.has(key)) return;
      const [a, b] = await Promise.all([picture(painting), deep === null ? null : picture(deep)]);
      if (!over && !kept.has(key) && !gl.isContextLost()) kept.set(key, [texture(a, false), b === null ? flat() : texture(b, true)]);
    },
    size: (w, h) => {
      if (canvas.width === w && canvas.height === h) return;
      canvas.width = w;
      canvas.height = h;
    },
    draw: (stills) => {
      if (gl.isContextLost()) return;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      for (const { shot, ms, eye = eyeAt(shot, ms), red = 1, alpha = 1, dim = 1 } of stills) {
        const own = kept.get(shot.key);
        if (own === undefined) continue;
        const view: Shown = shownBy(eye, { w: canvas.width, h: canvas.height });
        for (const [i, x] of own.entries()) {
          gl.activeTexture(gl.TEXTURE0 + i);
          gl.bindTexture(gl.TEXTURE_2D, x);
        }
        gl.uniform4f(where.shown, view.x, view.y, view.w, view.h);
        gl.uniform2f(where.runsTo, ...(shot.runsTo as [number, number]));
        gl.uniform3f(where.gone, ...(eye.gone as [number, number, number]));
        gl.uniform1f(where.t, ms / 1000);
        gl.uniform1f(where.shut, shot.key === FRONT_DOOR ? doorsAt(ms) : 0);
        gl.uniform1f(where.met, shot.key === FRONT_DOOR ? (ms - SHUTS.meets) / 1000 : 0);
        gl.uniform1f(where.red, red);
        gl.uniform1f(where.alpha, alpha);
        gl.uniform1f(where.dim, dim);
        const lamps = Array.from({ length: LIGHTS }, (_, i) => shot.lights[i]), chests = Array.from({ length: BREATHS }, (_, i) => shot.breathes[i]);
        gl.uniform4fv(where.lamp, lamps.flatMap((l) => (l === undefined ? [0, 0, 1, 0] : [...l.at, l.far, l.on === "red" ? l.lit(ms) * red : l.lit(ms)])));
        gl.uniform1iv(where.lampOn, lamps.map((l) => COLOUR[l?.on ?? "warm"]));
        gl.uniform4fv(where.breath, chests.flatMap((b) => (b === undefined ? [0, 0, 1, 0] : [...b.at, b.far, b.deep * Math.sin((2 * Math.PI * ms) / b.ms)])));
        gl.uniform3f(where.mist, shot.mist?.from ?? 0, shot.mist?.to ?? 1, shot.mist?.thick ?? 0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    },
    end: () => {
      over = true;
      for (const pair of kept.values()) for (const x of pair) gl.deleteTexture(x);
      kept.clear();
      gl.deleteProgram(program);
    },
  };
}
