// The stage a scene stands on: a camera whose picture plane is shifted and never tilted (what is upright stays upright,
// as in the game's paintings), one paint for everything on it (flat colour, one soft shade, one rim of light, lamps that
// throw lemon, a haze far off), and the two buffers the ink is drawn from (ink.ts).

import * as THREE from "three";
import type { Glow } from "./ink.ts";
import { finish } from "./ink.ts";
import type { Vec } from "./solids.ts";

/** The pictures of the opening: as large as the game's painted panels, drawn at twice that and brought down. */
export const PICTURE = { w: 1672, h: 941, over: 2 } as const;

export type Lamp = { readonly at: Vec; readonly reach: number; readonly color: string; readonly strength: number };
export type Light = {
  /** Where the night's own light comes from, and what a surface turned from it is multiplied by. */
  readonly from: Vec;
  readonly lit: string;
  readonly shade: string;
  /** The rim: where it comes from as the picture is looked at (x right, y up), and its colour. */
  readonly rim: { readonly from: readonly [x: number, y: number]; readonly color: string };
  readonly haze: { readonly color: string; readonly near: number; readonly far: number; readonly most: number };
  readonly lamps: readonly Lamp[];
  /** The line's own colour; far off it fades with the haze. */
  readonly ink: string;
  /** How far round the middle of the stage things throw shadows, metres. */
  readonly shadows: { readonly middle: Vec; readonly reach: number };
};
export type Eye = { readonly at: Vec; readonly field: number; /** Where the horizon is in the picture, as a share of its height from the top. */ readonly horizon: number };
export type Paint = {
  /** How much it shines: 0 cloth, 1 iron. */
  readonly gloss?: number;
  /** 1 for what gives light itself and takes no shade. */
  readonly glow?: number;
  /** How heavy its line is; 0 draws none. */
  readonly ink?: number;
  /** Its folds draw no line: a face, which has its lines already. */
  readonly smooth?: boolean;
  readonly rim?: number;
  /** How much its colour is broken, as grass or dust is. */
  readonly grain?: number;
  readonly map?: THREE.Texture;
};

/** What a picture of the kit comes out as: the screen's colour as it is written, never made linear on the way. */
export const flat = (hex: string): THREE.Color => {
  const n = Number.parseInt(hex.slice(1), 16);
  return new THREE.Color().setRGB(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255, THREE.ColorManagement.workingColorSpace);
};

const MOST_LAMPS = 8;
const VERTEX = `
out vec3 vWorld; out vec3 vNormal; out vec3 vView; out vec2 vUv;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vec4 v = viewMatrix * w;
  vWorld = w.xyz; vView = v.xyz; vUv = uv;
  vNormal = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * v;
}`;
const FRAGMENT = `
precision highp float;
layout(location = 0) out vec4 oColor;
layout(location = 1) out vec4 oData;
in vec3 vWorld; in vec3 vNormal; in vec3 vView; in vec2 vUv;
uniform int uPass; uniform vec3 uEye;
uniform vec3 uFrom, uLit, uShade, uRimColor, uHaze; uniform vec2 uRimFrom; uniform vec3 uHazeAt;
uniform vec4 uLamp[${MOST_LAMPS}]; uniform vec3 uLampColor[${MOST_LAMPS}];
uniform sampler2D uShadow; uniform mat4 uShadowAt;
uniform vec3 uColor; uniform sampler2D uMap; uniform float uHasMap, uGloss, uGlow, uInk, uRim, uId, uGrain;
float hash(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z); }
void main() {
  vec4 map = uHasMap > .5 ? texture(uMap, vUv) : vec4(1.);
  if (map.a < .5) discard;
  float depth = -vView.z;
  if (uPass == 1) { oColor = vec4(1.); oData = vec4(gl_FragCoord.z); return; }
  vec3 n = normalize(vNormal); vec3 toEye = normalize(uEye - vWorld);
  if (dot(n, toEye) < 0.) n = -n;
  vec3 seen = normalize((viewMatrix * vec4(n, 0.)).xyz);
  vec3 base = uColor * map.rgb;
  if (uGrain > 0.) {
    // Long flat strokes that lie along the ground, wider the nearer they are.
    float a = noise(vec3(vWorld.x * .9, vWorld.z * 2.6, 1.)), b = noise(vec3(vWorld.x * 2.6, vWorld.z * 7., 5.));
    float m = a * .6 + b * .4;
    base *= 1. + uGrain * (smoothstep(.5, .56, m) * .5 + smoothstep(.62, .67, m) * .4 - smoothstep(.42, .36, m) * .55 - smoothstep(.3, .25, m) * .35);
  }
  // The brush: broad, faint strokes that no surface is without, as large on the page far off as near.
  vec2 page = gl_FragCoord.xy + 13. * seen.xy;
  float brush = noise(vec3(page * vec2(.0062, .011), uId)) * .6 + noise(vec3(page * vec2(.02, .034), uId)) * .4 - .5;
  float turned = dot(n, uFrom);
  float shadow = 1.;
  vec4 s = uShadowAt * vec4(vWorld + n * .03, 1.); s.xyz = s.xyz / s.w * .5 + .5;
  if (all(greaterThan(s.xy, vec2(.01))) && all(lessThan(s.xy, vec2(.99)))) {
    float sum = 0.;
    for (int i = -3; i <= 3; i++) for (int j = -3; j <= 3; j++) sum += s.z - .002 > texture(uShadow, s.xy + vec2(i, j) * .0011).r ? 0. : 1.;
    shadow = smoothstep(.2, .8, sum / 49.);
  }
  float lit = smoothstep(-.02, .16, turned + brush * .16) * shadow;
  vec3 color = base * mix(uShade, uLit, lit);
  // One more soft step, so that a large shape is not one flat tone.
  color *= 1. + .07 * smoothstep(-.2, .9, n.y + brush * .3) - .05 + brush * .05;
  for (int i = 0; i < ${MOST_LAMPS}; i++) {
    vec3 l = uLamp[i].xyz - vWorld; float d = length(l); float reach = uLamp[i].w;
    if (reach <= 0. || d > reach) continue;
    float near = pow(1. - d / reach, 1.6) * smoothstep(-.15, .35, dot(n, l / d) + brush * .2);
    color += (base * .8 + .06) * uLampColor[i] * near;
  }
  float edge = 1. - max(dot(n, toEye), 0.);
  // Only what is rounded has a rim: a table's top seen from the side is no edge.
  float bend = smoothstep(.0006, .002, length(fwidth(n)));
  float rim = bend * smoothstep(.52, .7, edge) * smoothstep(.1, .5, dot(normalize(seen.xy + 1e-4), uRimFrom)) * uRim;
  color = mix(color, uRimColor, rim * .75);
  if (uGloss > 0.) {
    vec3 h = normalize(uFrom + toEye);
    float shine = smoothstep(.93, .97, dot(n, h) + brush * .02) * .8 + smoothstep(.5, .75, n.y + brush * .1) * .3;
    color = mix(color, base * 1.25 + vec3(.2, .2, .24), shine * uGloss);
  }
  color = mix(color, base, uGlow);
  float far = clamp((depth - uHazeAt.x) / (uHazeAt.y - uHazeAt.x), 0., 1.) * uHazeAt.z;
  color = mix(color, uHaze, far * (1. - uGlow * .7));
  oColor = vec4(clamp(color, 0., 1.), uInk * .5);
  oData = vec4(uId, seen.xy, depth);
}`;

export class Stage {
  readonly scene = new THREE.Scene();
  readonly #light: Light;
  readonly #camera: THREE.PerspectiveCamera;
  readonly #eye: Eye;
  readonly #shared: Record<string, THREE.IUniform>;
  readonly #glows: Glow[] = [];
  #things = 0;
  #part = 0;

  constructor(eye: Eye, light: Light) {
    this.#light = light;
    this.#eye = eye;
    this.#camera = new THREE.PerspectiveCamera(eye.field, PICTURE.w / PICTURE.h, 0.2, 200);
    this.#camera.position.set(...eye.at);
    this.#camera.updateMatrixWorld();
    this.#camera.projectionMatrix.elements[9] = 2 * eye.horizon - 1;
    const lamps = Array.from({ length: MOST_LAMPS }, (_, i) => light.lamps[i]);
    this.#shared = {
      uPass: { value: 0 },
      uEye: { value: this.#camera.position },
      uFrom: { value: new THREE.Vector3(...light.from).normalize() },
      uLit: { value: flat(light.lit) },
      uShade: { value: flat(light.shade) },
      uRimColor: { value: flat(light.rim.color) },
      uRimFrom: { value: new THREE.Vector2(...light.rim.from).normalize() },
      uHaze: { value: flat(light.haze.color) },
      uHazeAt: { value: new THREE.Vector3(light.haze.near, light.haze.far, light.haze.most) },
      uLamp: { value: lamps.map((l) => (l === undefined ? new THREE.Vector4() : new THREE.Vector4(...l.at, l.reach))) },
      uLampColor: { value: lamps.map((l) => (l === undefined ? new THREE.Color(0) : flat(l.color).multiplyScalar(l.strength))) },
      uShadow: { value: null },
      uShadowAt: { value: new THREE.Matrix4() },
    };
  }

  /** From here on what is painted belongs to one thing: a heavy line goes round it, and lighter ones between its parts. */
  thing(): void {
    this.#things++;
    this.#part = 0;
  }

  /** A mesh in one colour. Every call is a part of its own unless `same` says it is the last one's. */
  mesh(shape: THREE.BufferGeometry, color: string, paint: Paint = {}, same = false): THREE.Mesh {
    if (!same) this.#part++;
    const material = new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3,
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      side: THREE.DoubleSide,
      uniforms: {
        ...this.#shared,
        uColor: { value: flat(color) },
        uMap: { value: paint.map ?? null },
        uHasMap: { value: paint.map === undefined ? 0 : 1 },
        uGloss: { value: paint.gloss ?? 0 },
        uGlow: { value: paint.glow ?? 0 },
        uInk: { value: paint.ink ?? 1 },
        uRim: { value: paint.rim ?? 1 },
        uGrain: { value: paint.grain ?? 0 },
        uId: { value: this.#things * 256 + this.#part + (paint.smooth === true ? 0.5 : 0) },
      },
    });
    return new THREE.Mesh(shape, material);
  }

  /** The same, put on the stage. */
  put(shape: THREE.BufferGeometry, color: string, at: Vec = [0, 0, 0], paint: Paint = {}, turn: Vec = [0, 0, 0], same = false): THREE.Mesh {
    const m = this.mesh(shape, color, paint, same);
    m.position.set(...at);
    m.rotation.set(...turn);
    this.scene.add(m);
    return m;
  }

  /** The point of the stage that stands at these shares of the picture, so many metres off. */
  spot(x: number, y: number, off: number): Vec {
    const half = Math.tan((this.#eye.field * Math.PI) / 360) * off;
    return [this.#eye.at[0] + (2 * x - 1) * half * (PICTURE.w / PICTURE.h), this.#eye.at[1] + 2 * (this.#eye.horizon - y) * half, this.#eye.at[2] - off];
  }

  /** How many metres the whole width of the picture is, so far off. */
  width(off: number): number {
    return 2 * Math.tan((this.#eye.field * Math.PI) / 360) * off * (PICTURE.w / PICTURE.h);
  }

  /** Light in the air round a lamp: `r` in metres. */
  glow(at: Vec, r: number, color: string, strength: number): void {
    const p = new THREE.Vector3(...at).project(this.#camera);
    const off = this.#eye.at[2] - at[2];
    this.#glows.push({ x: (p.x + 1) / 2, y: (1 - p.y) / 2, r: r / this.width(off), color, strength, off });
  }

  /** The picture. */
  draw(): HTMLCanvasElement {
    const [w, h] = [PICTURE.w * PICTURE.over, PICTURE.h * PICTURE.over];
    const renderer = new THREE.WebGLRenderer({ antialias: false });
    const buffers = (bw: number, bh: number): THREE.WebGLRenderTarget => {
      const t = new THREE.WebGLRenderTarget(bw, bh, { count: 2, type: THREE.FloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
      t.textures[0]!.type = THREE.UnsignedByteType;
      return t;
    };
    const { middle, reach } = this.#light.shadows;
    const sun = new THREE.OrthographicCamera(-reach, reach, reach, -reach, 0.1, reach * 6);
    const from = new THREE.Vector3(...this.#light.from).normalize();
    sun.position.set(...middle).addScaledVector(from, reach * 3);
    sun.lookAt(...middle);
    sun.updateMatrixWorld();
    const shade = buffers(2048, 2048);
    renderer.setRenderTarget(shade);
    renderer.setClearColor(0xffffff, 1);
    this.#shared["uPass"]!.value = 1;
    renderer.render(this.scene, sun);
    this.#shared["uPass"]!.value = 0;
    this.#shared["uShadow"]!.value = shade.textures[1];
    (this.#shared["uShadowAt"]!.value as THREE.Matrix4).multiplyMatrices(sun.projectionMatrix, sun.matrixWorldInverse);
    const page = buffers(w, h);
    renderer.setRenderTarget(page);
    renderer.setClearColor(0x000000, 0);
    renderer.render(this.scene, this.#camera);
    const color = new Uint8Array(w * h * 4);
    const data = new Float32Array(w * h * 4);
    renderer.readRenderTargetPixels(page, 0, 0, w, h, color, undefined, 0);
    renderer.readRenderTargetPixels(page, 0, 0, w, h, data, undefined, 1);
    renderer.dispose();
    const { haze, ink } = this.#light;
    return finish({ w, h, over: PICTURE.over, color, data, ink, haze, glows: this.#glows });
  }
}
