// A painting as a film shows it (shots.ts): the camera goes over it and nearer, whoever is in it breathes, the one lamp goes red, and the two
// leaves of the front door go to. One canvas, a shader and no scene: a page of it costs one draw.

import type { Shot } from "./shots.ts";
import { DOOR, FRONT_DOOR, PAINTED, SHUTS, doorsAt, eyeAt, shownBy } from "./shots.ts";
import type { Eye, Shown } from "./shots.ts";

const BREATHS = 2;

const VERTEX = `#version 300 es
out vec2 v; void main() { vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)); v = vec2(p.x, 1. - p.y); gl_Position = vec4(p * 2. - 1., 0., 1.); }`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 v; out vec4 seen;
uniform sampler2D pic;
uniform vec4 shown; uniform float shut, met, red, alpha, dim;
uniform vec3 lamp;
uniform vec4 breath[${BREATHS}];
const float ASPECT = ${(PAINTED.w / PAINTED.h).toFixed(5)};

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float cloud(vec2 p) { return .55 * noise(p) + .3 * noise(p * 2.1 + 7.3) + .15 * noise(p * 4.3 + 1.7); }

/** The front door's leaves as they go to, in the painting's own px: each brings with it whoever pushes it, the wall it hangs in and the floor before it. */
vec2 leaves(vec2 q) {
  if (shut <= 0.) return q;
  vec2 p = q * vec2(${PAINTED.w}., ${PAINTED.h}.);
  // As they come together less and less of how thick they are is seen, and where they meet nothing of it.
  float thin = smoothstep(.25, 1., shut), middle = ${DOOR.meets}., left = ${DOOR.left}. - 20. * thin, right = ${DOOR.right}. + 17. * thin, low = smoothstep(${DOOR.foot - 4}., ${DOOR.foot + 4}., p.y);
  float a = left + shut * (middle - left), b = right - shut * (right - middle);
  if (low < .5 && p.x > a && p.x < b) return q;
  bool his = p.x <= (low < .5 ? a : middle);
  float all = shut * (his ? middle - left : right - middle), lo = his ? p.x - all : p.x, hi = his ? p.x : p.x + all, x = p.x;
  // The floor between them gives way under them. Halved, and not gone after step by step, which once went past and back for good.
  for (int i = 0; i < 10; i++) {
    x = .5 * (lo + hi);
    float goes = his ? mix(.4, 1., clamp(x / 270., 0., 1.)) * (1. - low * smoothstep(690., middle, x)) : 1. - low * (1. - smoothstep(middle, middle + 150., x));
    if ((his ? x + all * goes : x - all * goes) < p.x) lo = x; else hi = x;
  }
  return vec2(x / ${PAINTED.w}., q.y);
}

void main() {
  vec2 q = shown.xy + v * shown.zw, s = leaves(q);
  for (int i = 0; i < ${BREATHS}; i++) { vec2 r = (s - breath[i].xy) * vec2(ASPECT, 1.); s -= (s - breath[i].xy) * breath[i].w * exp(-dot(r, r) / (breath[i].z * breath[i].z)); }
  vec3 c = texture(pic, s).rgb;
  // The one lamp that is on, and red, was off until then: dark green glass, as the others are.
  if (lamp.z > 0.) {
    float far = length((s - lamp.xy) * vec2(ASPECT, 1.)), its = 1. - smoothstep(lamp.z * .8, lamp.z, far);
    c = mix(c, mix(dot(c, vec3(.3, .59, .11)) * vec3(.48, .55, .46), c, red), its);
  }
  if (shut > .2) { float seam = abs(q.x * ${PAINTED.w}. - ${DOOR.meets}.); c *= 1. - .85 * smoothstep(.97, 1., shut) * (1. - smoothstep(1.5, 5., seam)) * (1. - smoothstep(${DOOR.foot - 12}., ${DOOR.foot + 4}., q.y * ${PAINTED.h}.)); }
  // The dust the two leaves press out of the joint between them, and what the lintel lets fall.
  if (met > 0. && met < 3.5) {
    vec2 p = vec2((q.x - ${(DOOR.meets / PAINTED.w).toFixed(4)}) * ASPECT, q.y); float wide = .035 + .16 * (1. - exp(-met * 3.));
    float puff = exp(-p.x * p.x / (wide * wide)) * cloud(vec2(p.x * 7. - sign(p.x) * met * .7, p.y * 5. - met * .5)) * exp(-met * 1.15) * smoothstep(0., .08, met);
    c = mix(c, vec3(.52, .47, .42), clamp(puff * 1.25, 0., .75));
  }
  vec2 e = v - .5; c *= 1. - .5 * smoothstep(.35, .95, length(e * vec2(1.05, 1.15)));
  seen = vec4(c * dim * alpha, alpha);
}`;

const UNIFORMS = ["pic", "shown", "shut", "met", "red", "alpha", "dim", "lamp", "breath"] as const;
/** One picture as it is drawn now: how long it has stood, whether its camera stands somewhere else than its shot says, and how much of it is there over the one under it. */
export type Still = { readonly shot: Shot; readonly ms: number; readonly eye?: Eye; readonly red?: number; readonly alpha?: number; readonly dim?: number };

export type Film = { ready(key: string): boolean; load(key: string, painting: string): Promise<void>; draw(stills: readonly Still[]): void; size(w: number, h: number): void; end(): void };

const picture = async (url: string): Promise<HTMLImageElement> => {
  const img = new Image();
  img.decoding = "async";
  img.src = url;
  await img.decode();
  return img;
};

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
  const where = Object.fromEntries(UNIFORMS.map((n) => [n, gl.getUniformLocation(program, n)])) as Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>;
  gl.uniform1i(where.pic, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const kept = new Map<string, WebGLTexture>();
  let over = false;
  const texture = (img: HTMLImageElement): WebGLTexture => {
    const x = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, x);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, img);
    // Past its edge a painting goes on mirrored: a wall, a ceiling, a floor.
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    return x;
  };
  return {
    ready: (key) => kept.has(key),
    load: async (key, painting) => {
      if (kept.has(key)) return;
      const its = await picture(painting);
      if (!over && !kept.has(key) && !gl.isContextLost()) kept.set(key, texture(its));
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
      const size = { w: canvas.width, h: canvas.height };
      for (const { shot, ms, eye = eyeAt(shot, ms, size), red = 1, alpha = 1, dim = 1 } of stills) {
        const own = kept.get(shot.key);
        if (own === undefined) continue;
        const view: Shown = shownBy(eye, size);
        gl.bindTexture(gl.TEXTURE_2D, own);
        gl.uniform4f(where.shown, view.x, view.y, view.w, view.h);
        gl.uniform1f(where.shut, shot.key === FRONT_DOOR ? doorsAt(ms) : 0);
        gl.uniform1f(where.met, shot.key === FRONT_DOOR ? (ms - SHUTS.meets) / 1000 : 0);
        gl.uniform1f(where.red, red);
        gl.uniform1f(where.alpha, alpha);
        gl.uniform1f(where.dim, dim);
        const { lamp } = shot, chests = Array.from({ length: BREATHS }, (_, i) => shot.breathes[i]);
        gl.uniform3f(where.lamp, ...(lamp === undefined ? ([0, 0, 0] as const) : ([...lamp.at, lamp.far] as const)));
        gl.uniform4fv(where.breath, chests.flatMap((b) => (b === undefined ? [0, 0, 1, 0] : [...b.at, b.far, b.deep * Math.sin((2 * Math.PI * ms) / b.ms)])));
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
    },
    end: () => {
      over = true;
      for (const x of kept.values()) gl.deleteTexture(x);
      kept.clear();
      gl.deleteProgram(program);
    },
  };
}
