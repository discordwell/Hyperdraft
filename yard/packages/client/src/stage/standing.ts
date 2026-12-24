// A person in the 3D fight as their own painting: the painting on a relief of itself, so it has a front that comes
// forward and edges that fall away, takes the scene's lights, turns a little as he moves, and throws his shadow over the
// floor. Where he stands, which painting shows, and how he leans and breathes are the 2D stage's own (actors.ts `Stance`).
//
// The relief is a small picture beside the painting (public/relief, made by tools/relief): the normal's x, its y and the
// depth, three grey tiles side by side. A painting without one stands flat. Where a painting has a body of its own
// (body.ts), the figure is that body: solid, jointed, turning.

import * as THREE from "three";
import type { Body } from "./rig.ts";
import { deformAt } from "./rig.ts";
import type { Drawn, Stance } from "./actors.ts";
import { RIM_PX } from "./figure-shade.ts";
import type { Relief } from "./relief.ts";
import { reliefOf } from "./relief.ts";
import { LIT_OVER } from "../../../shell/src/cinema/scene.tsx";
import type { Pose } from "./body-file.ts";
import type { Body as Solid } from "./body.ts";
import { bodyOf, down, JOINTS, lastOf, lyingOf, pose, reversed, sinking, turnsOf } from "./body.ts";
import { outlineOf } from "./made.ts";
import { TIE_GLSL, TIE_HUE } from "./tie-hue.ts";
import { artIdOf } from "../shared/assets/catalog.ts";
import { CLOTHS, DYE_GLSL, coatOf, dyesOf } from "./coats.ts";
import { Diver } from "./diver.ts";
import { USES, inHand, thingBody, turnOf } from "./things.ts";
import type { Air } from "./scene.ts";

/** The depth tile's whole range, as a share of the figure's height (tools/relief writes it so). */
const DEEP = 0.6;
/** The relief mesh's cells, in the painting's pixels. */
const CELL = 10;
/** How far a body's hidden cloth is pushed behind what lies over it, in the painting's pixels. */
const UNDER = 16;
/** How far a figure turns with his lean (radians a radian), at most, and how far the breath turns him. */
const TURN = { lean: 1.1, most: 0.3, idle: 0.045 } as const;

const maps = new WeakMap<Drawn, THREE.CanvasTexture>();

/** The painting as a texture: its display values with the alpha already in them, so an edge never shows a dark fringe. */
function paintingOf(art: Drawn): THREE.CanvasTexture {
  let t = maps.get(art);
  if (t === undefined) {
    t = new THREE.CanvasTexture(art.texture!.source.resource as HTMLCanvasElement);
    t.flipY = false;
    t.premultiplyAlpha = true;
    t.colorSpace = THREE.NoColorSpace;
    t.anisotropy = 4;
    maps.set(art, t);
  }
  return t;
}

const shapes = new WeakMap<Drawn, { readonly geometry: THREE.BufferGeometry; readonly deep: boolean }>();

/** The painting's relief as a mesh in its own pixels, the feet at 0, up and toward the viewer positive; only where it has paint. */
function shapeOf(art: Drawn, relief: Relief | null, ax: number, ay: number): THREE.BufferGeometry {
  const had = shapes.get(art);
  if (had !== undefined && (had.deep || relief === null)) return had.geometry;
  had?.geometry.dispose();
  const m = art.mask;
  const x0 = Math.max(0, art.left - CELL);
  const y0 = Math.max(0, art.top - CELL);
  const cols = Math.ceil((Math.min(art.width, art.right + CELL) - x0) / CELL);
  const rows = Math.ceil((Math.min(art.height, art.bottom + CELL) - y0) / CELL);
  const paint = (c: number, r: number): boolean => {
    if (m === null) return true;
    // A cell with paint in it, or beside it: the painted edge is softer than the mask.
    const a = Math.max(0, Math.floor((x0 + (c - 0.5) * CELL) * m.scale));
    const b = Math.min(m.w - 1, Math.ceil((x0 + (c + 1.5) * CELL) * m.scale));
    const e = Math.min(m.h - 1, Math.ceil((y0 + (r + 1.5) * CELL) * m.scale));
    for (let y = Math.max(0, Math.floor((y0 + (r - 0.5) * CELL) * m.scale)); y <= e; y++) for (let x = a; x <= b; x++) if (m.solid[y * m.w + x] === 1) return true;
    return false;
  };
  const position: number[] = [];
  const uv: number[] = [];
  const index: number[] = [];
  const range = (art.bottom - art.top) * DEEP;
  const at = new Map<number, number>();
  const vertex = (c: number, r: number): number => {
    const key = r * (cols + 1) + c;
    let i = at.get(key);
    if (i !== undefined) return i;
    i = at.size;
    at.set(key, i);
    const x = Math.min(art.width, x0 + c * CELL);
    const y = Math.min(art.height, y0 + r * CELL);
    let z = 0;
    if (relief !== null) {
      const u = Math.min(relief.w - 1, Math.max(0, Math.round((x / art.width) * relief.w)));
      const v = Math.min(relief.h - 1, Math.max(0, Math.round((y / art.height) * relief.h)));
      z = (relief.data[(v * relief.w + u) * 4 + 3]! / 255 - 0.5) * range;
    }
    position.push(x - ax, ay - y, z);
    uv.push(x / art.width, y / art.height);
    return i;
  };
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      if (!paint(c, r)) continue;
      const a = vertex(c, r);
      const b = vertex(c + 1, r);
      const d = vertex(c, r + 1);
      const e = vertex(c + 1, r + 1);
      index.push(a, d, b, b, d, e);
    }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geometry.setAttribute("normal", new THREE.Float32BufferAttribute(new Float32Array(position.length).fill(0).map((_, i) => (i % 3 === 2 ? 1 : 0)), 3));
  geometry.setIndex(index);
  shapes.set(art, { geometry, deep: relief !== null });
  return geometry;
}

/** The body's breath and bend (rig.ts `deformAt`), for the figure and its shadow. `uFigure` is the figure's height in the painting's pixels. */
const BEND = `
uniform vec4 uBody;
uniform float uFigure;
vec3 bent(vec3 p) {
  float up = p.y / max(1.0, uFigure);
  float rise = uBody.x * smoothstep(0.0, 0.55, up);
  float nod = uBody.y * smoothstep(0.7, 0.8, up);
  float waist = uBody.z * smoothstep(0.28, 0.4, up) * (1.0 - smoothstep(0.5, 0.62, up));
  float hem = -uBody.w * p.y * smoothstep(0.04, 0.12, up) * (1.0 - smoothstep(0.38, 0.5, up));
  return vec3(p.x * (1.0 + waist) + hem, p.y + (rise + nod) * uFigure, p.z * (1.0 + waist));
}
`;

/** The most strands that drift and boxes that run in one body (body-file.ts `Stir`, `Run`). */
const STIRS = 4;

/** What moves on a body by itself: cloth and hair that drift, and paint that runs down and hangs lower by turns. `uWet`: how much more it runs. */
const STIRRED = `
uniform vec4 uStirs[${STIRS * 2}], uRuns[${STIRS * 2}];
uniform float uNow, uWet;
vec3 stirred(vec3 p) {
  vec2 at = p.xy;
  for (int i = 0; i < ${STIRS}; i++) {
    vec4 a = uStirs[i * 2], b = uStirs[i * 2 + 1];
    if (b.x <= 0.0) break;
    vec2 d = a.zw - a.xy;
    float len = length(d);
    vec2 n = vec2(-d.y, d.x) / len;
    float u = clamp(dot(at - a.xy, d) / (len * len), 0.0, 1.0);
    float w = u * u * (1.0 - smoothstep(0.55 * b.x, b.x, abs(dot(at - a.xy, n))));
    float turn = uNow * b.z + b.w - 2.4 * u;
    p.xy += n * w * b.y * (sin(turn) + 0.35 * sin(2.3 * turn + 1.0));
    p.z += w * b.y * 0.6 * cos(turn);
  }
  for (int i = 0; i < ${STIRS}; i++) {
    vec4 a = uRuns[i * 2], b = uRuns[i * 2 + 1];
    if (b.x <= 0.0) break;
    float u = clamp((a.y - at.y) / (a.y - a.w), 0.0, 1.0) * step(a.x, at.x) * step(at.x, a.z);
    p.y -= u * u * b.z * (1.0 + uWet) * (0.5 + 0.5 * sin(at.x * 0.09 + uNow * 0.7 + 1.7 * sin(at.x * 0.031)));
  }
  return p;
}
`;

type Uniforms = {
  readonly uBody: { value: THREE.Vector4 };
  readonly uFigure: { value: number };
  readonly uRelief: { value: THREE.Texture | null };
  readonly uCarved: { value: number };
  readonly uTint: { value: THREE.Vector4 };
  readonly uKeep: { value: number };
  readonly uHue: { value: number };
  /** The coat he has on (coats.ts), as it is painted where the first is empty. */
  readonly uDyes: { value: THREE.Vector4[] };
  readonly uSelf: { value: number };
  /** A waiting figure's rim: its colour, how lit, and its width across and up in the painting's share. */
  readonly uRim: { value: THREE.Vector4 };
  readonly uRimWide: { value: THREE.Vector2 };
  /** The opening he is seen through, on the canvas, and how many corners it has (0: none). */
  readonly uClip: { value: THREE.Vector2[] };
  readonly uCorners: { value: number };
  /** Where a shadow's head falls, across and up the floor, for each step up the figure. */
  readonly uFalls: { value: THREE.Vector2 };
  /**
   * A body's joints, each as a turn and a shift that can be mixed (a dual quaternion, two to a joint): cloth between two joints
   * goes round the bend. Mixed as matrices it was pinched to a thread where an arm goes over his head.
   */
  readonly uJoints: { value: THREE.Vector4[] };
  /** How far back the cloth under another part is pushed, in the scene's units. */
  readonly uUnder: { value: number };
  /** Nothing of him shows under this height of the canvas, in the scene's units: the floor one goes down through. */
  readonly uFloor: { value: number };
  /** What drifts and runs on him (`STIRRED`): the seconds, how much more it runs than at rest, and each strand and box. */
  readonly uNow: { value: number };
  readonly uWet: { value: number };
  readonly uStirs: { value: THREE.Vector4[] };
  readonly uRuns: { value: THREE.Vector4[] };
};

/** The most corners an opening has (the manifest's `ways`: a viaduct's arch is the most). */
const CORNERS = 40;

/** What a painting's and a body's shaders share: what of him shows, his colours as the lights take them, and what is laid over him. */
const SEEN = `
  varying float vUp;
  varying vec2 vAt;
  uniform mat3 normalMatrix;
  uniform sampler2D uRelief;
  uniform float uCarved, uKeep, uHue, uFigure, uSelf, uFloor;
  uniform vec4 uTint, uRim;
  uniform vec2 uRimWide, uClip[${CORNERS}];
  uniform int uCorners;
  ${TIE_GLSL}
  ${DYE_GLSL}
  bool seen() {
    if (vUp > uKeep || vAt.y < uFloor) return false;
    if (uCorners == 0) return true;
    bool within = false;
    vec2 b = uClip[uCorners - 1];
    for (int i = 0; i < uCorners; i++) {
      vec2 a = uClip[i];
      if ((a.y > vAt.y) != (b.y > vAt.y) && vAt.x < (b.x - a.x) * (vAt.y - a.y) / (b.y - a.y) + a.x) within = !within;
      b = a;
    }
    return within;
  }
`;

function paintMaterial(u: Uniforms): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.72, metalness: 0, transparent: true, alphaTest: 0.02 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader
      .replace("#include <common>", `#include <common>\n${BEND}varying float vUp;\nvarying vec2 vAt;`)
      .replace("#include <begin_vertex>", "vec3 transformed = bent(position); vUp = position.y; vAt = (modelMatrix * vec4(transformed, 1.0)).xy;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>\n${SEEN}`)
      .replace(
        "#include <map_fragment>",
        `vec4 paint = texture2D(map, vMapUv);
        if (!seen()) discard;
        float rim = 0.0;
        if (uRim.a > 0.0) for (int i = 0; i < 8; i++) { float a = float(i) * 0.7854; rim = max(rim, texture2D(map, vMapUv + vec2(cos(a), sin(a)) * uRimWide).a); }
        rim *= uRim.a * (1.0 - paint.a);
        if (paint.a + rim < 0.02) discard;
        vec3 shown = paint.rgb / max(paint.a, 0.001);
        if (uHue >= 0.0) shown = tieTurned(shown, uHue);
        if (uDyes[0].y > 0.0) shown = dyed(shown);
        diffuseColor.rgb *= pow(shown, vec3(2.2));
        diffuseColor.a *= paint.a + rim;`,
      )
      .replace("#include <normal_fragment_maps>", "vec3 carved = mix(vec3(0.0, 0.0, 1.0), texture2D(uRelief, vMapUv).xyz * 2.0 - 1.0, uCarved); normal = normalize(normalMatrix * carved);")
      // The painter lit him already: part of the painting shows whatever the scene does, darker toward the floor.
      .replace("#include <emissivemap_fragment>", `totalEmissiveRadiance += diffuseColor.rgb * uSelf;`)
      .replace(
        "#include <opaque_fragment>",
        `outgoingLight *= mix(0.72, 1.0, smoothstep(0.0, 0.3, vUp / uFigure));
        outgoingLight = mix(mix(outgoingLight, uTint.rgb, uTint.a), uRim.rgb, rim / max(paint.a + rim, 0.001));
        #include <opaque_fragment>`,
      );
  };
  return m;
}

/** How much a body's paint takes of the light that falls on it, and how soon more light stops making it brighter. */
const LIT = { self: "0.85", much: "1.9", soft: "0.9" } as const;

/**
 * The paint in a box that runs (`Run`), going down him: two of itself a half turn apart, each let go where it starts again.
 * `ahead`: how far ahead of the rest a thread of it is as all of it runs off him, 0 to 1.
 */
const RUNNING = `
uniform vec4 uRuns[${STIRS * 2}];
uniform float uNow, uWet;
float ahead(float x) {
  return clamp(0.5 + 0.3 * sin(x * 0.17) + 0.2 * sin(x * 0.43 + 1.0), 0.0, 1.0);
}
vec3 running(vec3 shown) {
  float high = float(textureSize(map, 0).y);
  for (int i = 0; i < ${STIRS}; i++) {
    vec4 a = uRuns[i * 2], b = uRuns[i * 2 + 1];
    if (b.x <= 0.0) break;
    vec2 in2 = min(vPaint - a.xw, a.zy - vPaint);
    float within = smoothstep(0.0, 14.0, min(in2.x, in2.y)) * (1.0 - vSide.x);
    if (within <= 0.0) continue;
    float room = min(b.x, a.y - vPaint.y) / high;
    float go = fract(uNow * b.y);
    vec3 down = mix(texture2D(map, vMapUv - vec2(0.0, go * room)).rgb, texture2D(map, vMapUv - vec2(0.0, fract(go + 0.5) * room)).rgb, abs(2.0 * go - 1.0));
    vec3 most = max(shown, down);
    float lit = max(most.r, max(most.g, most.b));
    shown = mix(shown, down, within * (b.w <= 0.0 ? 1.0 : smoothstep(b.w - 0.1, b.w + 0.1, lit)));
  }
  return shown;
}`;

/** A body's own paint (body.ts): the colours are its sheet's, the folds its painting's relief, its sides and back its own shape's. */
function bodyMaterial(u: Uniforms): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.8, metalness: 0, transparent: true });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader
      .replace(
        "#include <common>",
        `#include <common>\n${BEND}${STIRRED}
        varying float vUp; varying vec2 vAt, vFoldUv, vSide, vPaint; varying mat3 vCarried;
        uniform vec4 uJoints[${JOINTS.length * 2}];
        uniform float uUnder;
        attribute vec3 bone, weight;
        attribute vec2 foldUv, side;`,
      )
      .replace("#include <beginnormal_vertex>", `vec4 q = uJoints[int(bone.x) * 2];
        vec3 turnsBy = weight * vec3(1.0, dot(q, uJoints[int(bone.y) * 2]) < 0.0 ? -1.0 : 1.0, dot(q, uJoints[int(bone.z) * 2]) < 0.0 ? -1.0 : 1.0);
        q = q * turnsBy.x + uJoints[int(bone.y) * 2] * turnsBy.y + uJoints[int(bone.z) * 2] * turnsBy.z;
        vec4 d = uJoints[int(bone.x) * 2 + 1] * turnsBy.x + uJoints[int(bone.y) * 2 + 1] * turnsBy.y + uJoints[int(bone.z) * 2 + 1] * turnsBy.z;
        float whole = length(q); q /= whole; d /= whole;
        vec3 q2 = q.xyz * 2.0;
        vCarried = mat3(1.0 - q.y * q2.y - q.z * q2.z, q.x * q2.y + q.w * q2.z, q.x * q2.z - q.w * q2.y, q.x * q2.y - q.w * q2.z, 1.0 - q.x * q2.x - q.z * q2.z, q.y * q2.z + q.w * q2.x, q.x * q2.z + q.w * q2.y, q.y * q2.z - q.w * q2.x, 1.0 - q.x * q2.x - q.y * q2.y);
        vec3 moved = 2.0 * (q.w * d.xyz - d.w * q.xyz + cross(q.xyz, d.xyz));
        vec3 objectNormal = vCarried * normal;`)
      .replace("#include <begin_vertex>", "vFoldUv = foldUv; vSide = side; vPaint = position.xy; vec3 transformed = vCarried * bent(stirred(position)) + moved; vUp = position.y; vAt = (modelMatrix * vec4(transformed, 1.0)).xy;")
      // Cloth that runs in under another part lies behind it at every turn: the last few pixels of depth are not left to the
      // two shapes, which would bite saw teeth into the upper one's edge.
      .replace("#include <project_vertex>", "#include <project_vertex>\n gl_Position.z = (projectionMatrix * (mvPosition - vec4(0.0, 0.0, side.y * uUnder, 0.0))).z;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>\n${SEEN}\nvarying vec2 vFoldUv, vSide, vPaint;\nvarying mat3 vCarried;`)
      .replace("#include <map_pars_fragment>", `#include <map_pars_fragment>\n${RUNNING}`)
      .replace(
        "#include <map_fragment>",
        `if (!seen()) discard;
        if (uWet > 0.0 && vUp + min(1.6 * (uFigure - uKeep), 0.6 * uFigure) * ahead(vPaint.x) > uKeep) discard;
        vec3 shown = running(texture2D(map, vMapUv).rgb);
        if (uHue >= 0.0) shown = tieTurned(shown, uHue);
        if (uDyes[0].y > 0.0) shown = dyed(shown);
        shown = pow(shown, vec3(2.2));
        diffuseColor.rgb *= shown;`,
      )
      .replace("#include <normal_fragment_maps>", `vec3 carved = texture2D(uRelief, vFoldUv).xyz * 2.0 - 1.0;
        normal = normalize(mix(normalize(vNormal), normalize(normalMatrix * (vCarried * carved)), uCarved * (1.0 - vSide.x) * (1.0 - smoothstep(0.2, 0.7, vSide.y))));`)
      // The painter's colour holds: the scene's light makes him darker or brighter by how it falls, and lends little of its
      // own hue and less of its shine, which would turn wool to plastic.
      .replace(
        "#include <opaque_fragment>",
        `vec3 fall = (reflectedLight.directDiffuse + reflectedLight.indirectDiffuse) / max(diffuseColor.rgb, vec3(0.0005));
        float bright = dot(fall, vec3(0.2126, 0.7152, 0.0722));
        vec3 hue = fall / max(bright, 0.001);
        outgoingLight = diffuseColor.rgb * mix(vec3(1.0), hue, 0.4) * (uSelf * ${LIT.self} + ${LIT.much} * bright / (1.0 + ${LIT.soft} * bright)) + reflectedLight.directSpecular * 0.12;
        outgoingLight *= mix(0.8, 1.0, smoothstep(0.0, 0.25, abs(vUp) / uFigure));
        outgoingLight = mix(outgoingLight, uTint.rgb, uTint.a);
        #include <opaque_fragment>`,
      );
  };
  return m;
}

/** The shadow a body throws, which its sheet holds (bodies.py `shade`), laid over the floor away from the key light. */
function thrownMaterial(u: Uniforms): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: false,
    side: THREE.DoubleSide,
    uniforms: { ...u, map: { value: null }, uAlpha: { value: 1 } },
    vertexShader: `${BEND}
      uniform vec2 uFalls;
      varying vec2 vUv; varying float vUp;
      void main() {
        vUv = uv; vUp = position.y / uFigure;
        vec3 p = bent(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p.x + p.y * uFalls.x, p.y * uFalls.y, 0.0, 1.0);
      }`,
    fragmentShader: `
      uniform sampler2D map; uniform float uAlpha, uKeep, uFigure;
      varying vec2 vUv; varying float vUp;
      void main() {
        if (vUp * uFigure > uKeep) discard;
        gl_FragColor = vec4(0.012, 0.011, 0.03, texture2D(map, vUv).r * uAlpha * (1.0 - 0.8 * smoothstep(0.0, 0.95, vUp)));
      }`,
  });
}

/** The shadow a figure throws: his painting's outline laid over the floor away from the key light, softer the further it falls: every height goes over and back along it. */
function shadowMaterial(u: Uniforms): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: false,
    uniforms: { ...u, map: { value: null }, uAlpha: { value: 1 } },
    vertexShader: `${BEND}
      uniform vec2 uFalls;
      varying vec2 vUv; varying float vUp;
      void main() {
        vUv = uv; vUp = position.y / uFigure;
        vec3 p = bent(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p.x + p.y * uFalls.x, p.y * uFalls.y, 0.0, 1.0);
      }`,
    fragmentShader: `
      uniform sampler2D map; uniform float uAlpha, uKeep, uFigure;
      varying vec2 vUv; varying float vUp;
      void main() {
        if (vUp * uFigure > uKeep) discard;
        float far = clamp(vUp, 0.0, 1.0), a = 0.0;
        for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) a += textureLod(map, vUv + vec2(i, j) * (0.004 + 0.03 * far), 2.0 + 3.0 * far).a;
        gl_FragColor = vec4(0.012, 0.011, 0.03, a / 9.0 * uAlpha * (1.0 - 0.8 * smoothstep(0.0, 0.95, far)));
      }`,
  });
}

/** A soft round of light or dark lying on the floor, as wide as it is scaled. */
function roundMaterial(color: number, light: boolean): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: false,
    ...(light ? LIT_OVER : {}),
    uniforms: { uColor: { value: new THREE.Color(color) }, uAlpha: { value: 1 } },
    vertexShader: "varying vec2 vAt; void main() { vAt = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: "uniform vec3 uColor; uniform float uAlpha; varying vec2 vAt; void main() { float d = max(0.0, 1.0 - dot(vAt, vAt)); gl_FragColor = vec4(uColor, d * d * uAlpha); }",
  });
}
const SQUARE = new THREE.PlaneGeometry(1, 1);
/** The most soles a body stands on that get a dark of their own. */
const SOLES = 3;

/** Everything `show` needs beside the stance: what the rig's sample says of its light. */
export type Shown = {
  /** How far toward which colour the whole figure goes (a hit's flash, ink). */
  readonly tint: THREE.Color | null;
  readonly toward: number;
  /** How much of him has drained away from the top, 0 to 1. */
  readonly drain: number;
  /** His value as the 2D stage tints it (display values), 1 as painted. */
  readonly value: number;
  readonly alpha: number;
  /** The foot of the pole he stands on top of, on the canvas, and whether his painting has the top of it. */
  readonly pole?: { readonly x: number; readonly y: number; readonly topped: boolean } | null;
  /** Asleep on his feet, his head down. */
  readonly asleep?: boolean;
  /** How lit his rim is while he waits, 0 for none, and its colour. */
  readonly rim: number;
  readonly rimColor: THREE.Color;
  /** The opening he is seen through, on the canvas, or null. */
  readonly clip: readonly { readonly x: number; readonly y: number }[] | null;
  /** How much of the lamp he holds, 0 to 1. */
  readonly lamp: number;
  readonly act: number;
  /** Which coat of his picture's he has on (coats.ts), 0 or none as he is painted. */
  readonly coat?: number;
  /** Which way he faces: 1 right, -1 left. */
  readonly side: 1 | -1;
  /** His breath's turn, -1 to 1. */
  readonly sway: number;
  /** Seconds on the idles' clock and on the stage's, for a body's joints. */
  readonly now: number;
  readonly time: number;
  /** His body has not come yet: he stands as his own outline in the dark (outline.ts). */
  readonly dark?: boolean;
  /** Nothing moves by itself: the light does not come up on him, it is there. */
  readonly still?: boolean;
  /** Seen the other way round, as in a mirror: a painting has one side a face looks to. A stance drawn at a width under nothing is a body turned its back. */
  readonly mirrored?: boolean;
  /** A turn of a body beside what he does himself (the sheets show him from the sides by it), radians. */
  readonly turn?: number;
  /** How far the wind lifts a body's coat, radians. */
  readonly wind?: number;
  /** How far he has gone down through the floor, 0 to 1 (manner.ts `sinks`): nothing under it shows. */
  readonly sunk?: number;
  /** Where his shadow's head falls on the floor, across and up it, in his heights; away from the fights' key light unless said. */
  readonly falls?: readonly [across: number, up: number];
  /** The breaths left to one in a diving dress; absent on dry land. */
  readonly air?: Air;
};

/** Away from the key light of a fight, which stands over the left. */
const FALLS = [0.62, 0.17] as const;

/** A colour of the skin's, as the lights mix it. */
export const inkOf = (hex: string): THREE.Color => new THREE.Color(hex);

/** How lit a body is as it comes, in his outline's place, and how long the light takes to come up on him (seconds). */
const UNLIT = 0.12;
const LIGHTS_UP = 0.45;

const darks = new Map<string, THREE.BufferGeometry>();
/** Somebody's outline as a flat shape, in his painting's pixels from his feet. */
function darkShape(file: string, ax: number, ay: number): THREE.BufferGeometry {
  let g = darks.get(file);
  if (g === undefined) {
    const lines = outlineOf(file);
    const area = (l: (typeof lines)[number]): number => l.reduce((s, [x, y], i) => s + x * l[(i + 1) % l.length]![1] - l[(i + 1) % l.length]![0] * y, 0);
    // A gap's line runs the other way round from his own.
    const way = Math.sign(area(lines[0] ?? []));
    const flat = (l: (typeof lines)[number]) => l.map(([x, y]) => new THREE.Vector2(x - ax, ay - y));
    const gaps = lines.filter((l) => Math.sign(area(l)) !== way).map((l) => new THREE.Path(flat(l)));
    g = new THREE.ShapeGeometry(lines.filter((l) => Math.sign(area(l)) === way).map((l, i) => {
      const s = new THREE.Shape(flat(l));
      if (i === 0) s.holes = gaps;
      return s;
    }));
    darks.set(file, g);
  }
  return g;
}

/** What an outline is drawn in: the dark a body comes out of. */
function darkMaterial(u: Uniforms): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    side: THREE.DoubleSide,
    uniforms: { ...u, uAlpha: { value: 1 } },
    vertexShader: `${BEND}varying float vUp; varying vec2 vAt; void main() { vec3 p = bent(position); vUp = position.y; vAt = (modelMatrix * vec4(p, 1.0)).xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
    fragmentShader: `uniform float uAlpha;\n${SEEN}\nvoid main() { if (!seen()) discard; gl_FragColor = vec4(0.012, 0.011, 0.03, uAlpha); }`,
  });
}

/** No cloth dyed. */
const undyed = (): THREE.Vector4[] => Array.from({ length: CLOTHS * 3 }, () => new THREE.Vector4());

const REST: Body = { rise: 0, nod: 0, waist: 0, hem: 0 };

const Q = new THREE.Quaternion();
const HELD = new THREE.Matrix4();

/** Each joint's matrix as a turn and a shift (the shader's `uJoints`). */
function mixable(joints: readonly THREE.Matrix4[], out: readonly THREE.Vector4[]): void {
  for (const [i, m] of joints.entries()) {
    const { x, y, z, w } = Q.setFromRotationMatrix(m);
    const [tx, ty, tz] = [m.elements[12]!, m.elements[13]!, m.elements[14]!];
    out[i * 2]!.set(x, y, z, w);
    out[i * 2 + 1]!.set(0.5 * (tx * w + ty * z - tz * y), 0.5 * (ty * w + tz * x - tx * z), 0.5 * (tz * w + tx * y - ty * x), -0.5 * (tx * x + ty * y + tz * z));
  }
}

/** One figure on the stage. `root` holds his mesh and his shadow. */
export class Standing {
  readonly root = new THREE.Group();
  private readonly u: Uniforms = {
    uBody: { value: new THREE.Vector4() },
    uFigure: { value: 1 },
    uRelief: { value: null },
    uCarved: { value: 0 },
    uTint: { value: new THREE.Vector4() },
    uKeep: { value: 1e6 },
    uHue: { value: -1 },
    uDyes: { value: undyed() },
    uSelf: { value: 0.4 },
    uRim: { value: new THREE.Vector4() },
    uRimWide: { value: new THREE.Vector2() },
    uClip: { value: Array.from({ length: CORNERS }, () => new THREE.Vector2()) },
    uCorners: { value: 0 },
    uUnder: { value: 0 },
    uFloor: { value: -1e6 },
    uNow: { value: 0 },
    uWet: { value: 0 },
    uStirs: { value: Array.from({ length: STIRS * 2 }, () => new THREE.Vector4()) },
    uRuns: { value: Array.from({ length: STIRS * 2 }, () => new THREE.Vector4()) },
    uFalls: { value: new THREE.Vector2() },
    uJoints: { value: JOINTS.flatMap(() => [new THREE.Vector4(), new THREE.Vector4()]) },
  };
  /**
   * The painting shown, when it was cut to on the stage's clock, and the body he had before it; and in his standing body, what
   * he does by its joints (body.ts `Act`), what he did before that, at which of the blows he throws or takes, and whether he
   * is seen the other way round; `wasIn`: how the body before it stood when it went down into this painting.
   */
  private shown: { file: string; does: string; blow: number; since: number; was: Solid | null; wasIn: Pose | null; did: string; flipped: boolean } = { file: "", does: "", blow: 0, since: 0, was: null, wasIn: null, did: "", flipped: false };
  /** How his body stood in the last frame. */
  private stood: Pose = {};
  private readonly joints = JOINTS.map(() => new THREE.Matrix4());
  /** What he has in his hand, lit and coloured as he is and moved by his hand alone; made the first time he has something. */
  private held: { readonly mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>; readonly u: Uniforms } | null = null;
  private readonly paint = paintMaterial(this.u);
  private readonly flesh = bodyMaterial(this.u);
  private readonly cast = shadowMaterial(this.u);
  private readonly thrown = thrownMaterial(this.u);
  private readonly dark = darkMaterial(this.u);
  /** When the light began to come up on him, on the stage's clock: once his body has come where his outline stood. */
  private since: number | null = null;
  private wasDark = false;
  private wears = "";
  /** When the folds of the body he stands in came (`o.time`), so they come up and do not jump; null while they have not. */
  private folds: { file: string; since: number | null } = { file: "", since: null };
  /** How far the light has come up on him, 0 to 1. */
  lit = 1;
  private readonly figure = new THREE.Mesh<THREE.BufferGeometry, THREE.Material>(new THREE.BufferGeometry(), this.paint);
  private readonly shadow = new THREE.Mesh<THREE.BufferGeometry, THREE.Material>(new THREE.BufferGeometry(), this.cast);
  /** The dark right under him, under each of a body's soles, and the lamp's pool round him while he holds it. */
  private readonly under = new THREE.Mesh(SQUARE, roundMaterial(0x05040c, false));
  private readonly soles = Array.from({ length: SOLES }, () => new THREE.Mesh(SQUARE, this.under.material));
  private readonly pool = new THREE.Mesh(SQUARE, roundMaterial(0xffc98a, true));
  /** The pole he stands on top of, made the first time he stands on one. */
  private mast: THREE.Group | null = null;
  /** What the water does round him, while he dives. */
  private diver: Diver | null = null;

  constructor() {
    this.pool.renderOrder = 0;
    this.under.renderOrder = 2;
    for (const q of this.soles) q.renderOrder = 3;
    this.figure.matrixAutoUpdate = false;
    this.shadow.matrixAutoUpdate = false;
    this.figure.frustumCulled = this.shadow.frustumCulled = false;
    this.root.add(this.pool, this.shadow, this.under, ...this.soles, this.figure);
  }

  /**
   * Stands him as `s` says, `rank` places forward of the furthest back. `unit` is the scene's units per canvas pixel, and
   * (`cx`, `cy`) the canvas's middle.
   */
  show(stance: Stance, o: Shown, rank: number, unit: number, cx: number, cy: number): void {
    const pole = o.pole ?? null;
    // On a pole he stands as it leans, over a shadow at its foot.
    const s = pole === null ? stance : { ...stance, turn: stance.turn + Math.atan2(stance.x - pole.x, pole.y - stance.y), ground: pole.y };
    const relief = reliefOf(s.file);
    const body = bodyOf(s.file);
    // Who has only just come has stood here a while.
    const does = s.does ?? "";
    const blow = s.blow ?? 0;
    const flipped = s.flipped === true;
    const now = this.shown;
    const holds = s.holds ?? null;
    if (now.file !== s.file || now.flipped !== flipped) {
      const was = bodyOf(now.file);
      this.shown = { file: s.file, does, blow, since: now.file === "" ? o.time - 10 : o.time, was: was !== null && now.flipped !== flipped ? reversed(was) : was, wasIn: now.does === "goes" ? this.stood : null, did: "", flipped };
    } else if (now.does !== does || now.blow !== blow) this.shown = { file: s.file, does, blow, since: o.time, was: null, wasIn: null, did: now.does, flipped };
    const last = lastOf(s.file);
    if (body !== null) {
      // Seen the other way round, what leans to the right on the screen leans to the left in him.
      const as = flipped ? -1 : 1;
      const how = holds?.strikes !== "out" ? {} : { strike: USES[holds.thing].strike, ...(USES[holds.thing].aims === true ? { shot: this.shown.was === null } : {}) };
      this.stood = turnsOf(body, { ...how, file: s.file, now: o.now, since: o.time - this.shown.since, lean: as * s.lean, side: o.side, was: this.shown.was, wasIn: this.shown.wasIn, last, left: s.from?.left ?? null, stride: s.stride ?? null, crouch: s.crouch ?? 0, turn: o.turn ?? 0, does, did: this.shown.did, winds: s.winds ?? null, bends: s.bends ?? null, wind: as * (o.wind ?? 0), asleep: o.asleep === true });
      pose(body, this.stood, this.joints);
      mixable(this.joints, this.u.uJoints.value);
      this.stir(body, s.file, does, o);
      this.wear(this.flesh, body.geometry, body.sheet);
      this.thrown.uniforms["map"]!.value = body.sheet;
      this.shadow.geometry = body.shadow;
      this.shadow.material = this.thrown;
    } else if (o.dark === true) {
      this.figure.geometry = darkShape(s.file, s.ax, s.ay);
      this.figure.material = this.dark;
    } else {
      const shape = shapeOf(s.art, relief, s.ax, s.ay);
      const painting = paintingOf(s.art);
      this.wear(this.paint, shape, painting);
      this.cast.uniforms["map"]!.value = painting;
      this.shadow.geometry = shape;
      this.shadow.material = this.cast;
    }
    if (this.wasDark && o.dark !== true) this.since = o.time;
    this.wasDark = o.dark === true;
    const k = this.since === null || o.still === true ? 1 : Math.min(1, Math.max(0, (o.time - this.since) / LIGHTS_UP));
    this.lit = o.dark === true ? 0 : k * k * (3 - 2 * k);
    const value = UNLIT + (o.value - UNLIT) * this.lit;
    const tall = Math.max(s.art.bottom, s.ay) - s.art.top;
    const b = s.body ?? REST;
    this.u.uBody.value.set(b.rise, b.nod, b.waist, b.hem);
    this.u.uFigure.value = tall;
    this.u.uFalls.value.set(...(o.falls ?? FALLS));
    this.u.uRelief.value = relief?.map ?? null;
    if (relief === null) this.folds = { file: s.file, since: null };
    else if (this.folds.file !== s.file) this.folds = { file: s.file, since: -Infinity };
    else if (this.folds.since === null) this.folds.since = o.time;
    this.u.uCarved.value = relief === null ? 0 : o.still === true ? 1 : Math.min(1, (o.time - this.folds.since!) / LIGHTS_UP);
    this.u.uKeep.value = o.drain > 0 ? tall * (1 - o.drain) : 1e6;
    this.dress(s.id, o.coat ?? 0);
    this.u.uHue.value = s.id === "augie" ? (TIE_HUE[o.act] ?? -1) : -1;
    this.u.uSelf.value = 0.4 + 0.14 * o.lamp;
    const t = o.tint;
    if (t !== null) this.u.uTint.value.set(t.r, t.g, t.b, o.toward);
    else this.u.uTint.value.w = 0;
    this.u.uRim.value.set(o.rimColor.r, o.rimColor.g, o.rimColor.b, o.rim);
    this.u.uRimWide.value.set(RIM_PX / s.sx / s.art.width, RIM_PX / s.sy / s.art.height);
    this.u.uCorners.value = Math.min(CORNERS, o.clip?.length ?? 0);
    for (const [i, p] of (o.clip ?? []).slice(0, CORNERS).entries()) this.u.uClip.value[i]!.set((p.x - cx) * unit, (cy - p.y) * unit);
    // One who has gone down by his joints lies beside where he stood: no upright man's shadow, and the dark is under his length.
    const fallen = body !== null && does === "defeat" ? Math.min(1, down(o.time - this.shown.since)) : 0;
    const lies = fallen > 0 ? lyingOf(body!, o.side) : null;
    // Going down into the painting of him beaten, his shadow is as low as he is, and what hangs from him lies on the floor.
    const goes = body !== null && last !== null && does === "goes" ? sinking(o.time - this.shown.since) * Math.max(0, 1 - last.tall / body.tall) : 0;
    // One seen through an opening stands on no floor of the room.
    this.under.visible = o.clip === null;
    this.shadow.visible = o.clip === null && o.dark !== true;
    for (const m of [this.paint, this.flesh]) {
      m.color.setScalar(value ** 2.2);
      m.opacity = o.alpha;
    }
    // It thins as he is off the floor, and the dark under him with it.
    const lift = Math.max(0, s.ground - s.y) / Math.max(1, tall * s.sy);
    for (const m of [this.cast, this.thrown]) m.uniforms["uAlpha"]!.value = 0.62 * o.alpha * Math.max(0, 1 - 3 * lift) * (1 - 0.6 * o.drain) * (1 - fallen) * (1 - (o.sunk ?? 0)) * this.lit;
    this.dark.uniforms["uAlpha"]!.value = o.alpha;
    const x = (s.x - cx) * unit;
    const z = standsAt(rank);
    // The lean is a skew about the feet, as the 2D stage draws it; the turn is a real one, about his own height.
    const yaw = body !== null || o.dark === true ? 0 : Math.max(-TURN.most, Math.min(TURN.most, s.lean * TURN.lean + o.sway * TURN.idle));
    const c = Math.cos(yaw);
    const n = Math.sin(yaw);
    const wideK = s.sx * unit;
    const kx = (o.mirrored === true) !== flipped ? -wideK : wideK;
    const ky = s.sy * unit;
    this.u.uUnder.value = UNDER * ky;
    this.u.uFloor.value = (o.sunk ?? 0) > 0 || goes > 0 ? (cy - s.ground) * unit : -1e6;
    const over = Math.sin(s.lean + s.turn) * ky;
    const up = Math.cos(s.lean + s.turn) * ky;
    const ct = Math.cos(s.turn) * kx;
    const st = -Math.sin(s.turn) * kx;
    this.figure.matrix.set(ct * c, over, ct * n, x, st * c, up, st * n, (cy - s.y) * unit, -n * wideK, 0, c * wideK, z, 0, 0, 0, 1);
    this.figure.renderOrder = 10 + rank;
    this.hold(body, s, o);
    this.dive(body, s.file, o);
    this.shadow.matrix.set(kx, Math.sin(s.lean + s.turn) * ky * 0.4, 0, x, 0, ky * (1 - goes), 0, (cy - s.ground) * unit, 0, 0, 1, -8, 0, 0, 0, 1);
    this.shadow.renderOrder = 1;
    if (pole !== null) this.raise((pole.x - cx) * unit, (cy - pole.y) * unit, x, (cy - s.y) * unit, z - 0.05, tall * ky, pole.topped, o);
    // The dark under him is as wide as his stance.
    const floor = (cy - s.ground) * unit;
    const wide = Math.max(0.3, Math.min(0.62 * tall, s.art.right - s.art.left) * wideK, (lies === null ? 0.7 * tall : 0.8 * (lies.right - lies.left)) * fallen * wideK);
    this.under.position.set(x + (lies === null ? -o.side * 0.2 * tall : (lies.left + lies.right) / 2) * fallen * kx, floor, -7.5);
    this.under.scale.set(wide * 1.15 * (1 - 0.5 * o.drain), wide * 0.2, 1);
    this.under.material.uniforms["uAlpha"]!.value = 0.8 * o.alpha * (1 - o.drain) * Math.max(0.3, 1 - 3 * lift);
    // Under a body each sole has its own dark, close to the leather, and the wide one is faint.
    if (body !== null) {
      this.under.position.y = floor + 0.015 * tall * ky;
      this.under.scale.y *= 0.7;
      this.under.material.uniforms["uAlpha"]!.value *= 0.75;
    }
    for (const [i, q] of this.soles.entries()) {
      const foot = body?.soles[i];
      q.visible = foot !== undefined && o.clip === null && lift < 0.02 && o.drain < 0.5 && fallen < 0.2 && (o.sunk ?? 0) === 0;
      if (foot === undefined) continue;
      const across = (foot.right - foot.left) * wideK;
      q.position.set(x + ((foot.left + foot.right) / 2) * kx, floor + (foot.up + 0.004 * tall) * ky, -7.4);
      q.scale.set(across * 1.5, Math.max(across * 0.24, 0.03 * tall * ky), 1);
    }
    this.pool.visible = o.lamp > 0.01 && o.clip === null;
    this.pool.position.set(x, floor, -9);
    this.pool.scale.set(wide * (1.3 + 1.3 * o.lamp), wide * (0.24 + 0.2 * o.lamp), 1);
    this.pool.material.uniforms["uAlpha"]!.value = 0.3 * o.lamp * o.alpha;
  }

  /** Puts him in the `nth` coat of his picture. */
  private dress(id: string, nth: number): void {
    const wears = `${id} ${nth}`;
    if (this.wears === wears) return;
    this.wears = wears;
    for (const [i, v] of dyesOf(coatOf(artIdOf(id), nth)).entries()) this.u.uDyes.value[i]!.set(...v);
  }

  /** What drifts and runs on him this frame. A blow makes wet paint run further, and beaten he runs all the way down. */
  private stir(body: Solid, file: string, does: string, o: Shown): void {
    this.u.uNow.value = o.now;
    const s = o.time - this.shown.since;
    this.u.uWet.value = does === "hit" || file.endsWith(".hit") ? 2.5 * Math.exp(-3 * s) : file.endsWith(".defeat") ? 6 * Math.min(1, s / 0.6) : 0;
    for (const [to, from] of [[this.u.uStirs.value, body.stirs], [this.u.uRuns.value, body.runs]] as const) for (const [i, v] of to.entries()) from[i] === undefined ? v.set(0, 0, 0, 0) : v.copy(from[i]);
  }

  /** Puts the thing he has into his hand as he stands now. */
  private hold(body: Solid | null, s: Stance, o: Shown): void {
    const h = s.holds ?? null;
    const thing = h === null ? null : thingBody(h.thing);
    if (this.held !== null) this.held.mesh.visible = false;
    if (h === null || thing === null || body === null || o.dark === true) return;
    if (this.held === null) {
      const own = (n: number): THREE.Vector4[] => Array.from({ length: n }, () => new THREE.Vector4());
      // It has no breath, folds or paint that runs, and is as dark near the floor as away from it: next to no height.
      const u: Uniforms = {
        ...this.u,
        uBody: { value: new THREE.Vector4() },
        uFigure: { value: 1e-3 },
        uRelief: { value: null },
        uCarved: { value: 0 },
        uKeep: { value: 1e6 },
        uHue: { value: -1 },
    uDyes: { value: undyed() },
        uWet: { value: 0 },
        uStirs: { value: own(STIRS * 2) },
        uRuns: { value: own(STIRS * 2) },
        uJoints: { value: own(JOINTS.length * 2) },
      };
      const mesh = new THREE.Mesh(thing.geometry, bodyMaterial(u));
      mesh.matrixAutoUpdate = false;
      mesh.frustumCulled = false;
      this.held = { mesh, u };
      this.root.add(mesh);
    }
    const { mesh, u } = this.held;
    const m = mesh.material;
    if (m.map === null) m.needsUpdate = true;
    m.map = thing.sheet;
    m.color.copy(this.flesh.color);
    m.opacity = this.flesh.opacity;
    mesh.geometry = thing.geometry;
    const turn = turnOf(h.thing, { strikes: h.strikes, since: o.time - this.shown.since, shot: USES[h.thing].aims === true && this.shown.was === null, drawn: s.winds?.at ?? 0, left: s.from?.left ?? 0 });
    // His breath lifts his fist, and what is in it.
    const at = inHand(body, this.joints, h, turn, HELD).elements;
    const breath = deformAt(at[12]!, at[13]!, this.u.uFigure.value, s.body ?? REST);
    [at[12], at[13]] = [breath.x, breath.y];
    mixable([HELD], u.uJoints.value);
    mesh.matrix.copy(this.figure.matrix);
    mesh.renderOrder = this.figure.renderOrder;
    mesh.visible = true;
  }

  /** Lets his breath and his hose go up from him as he stands now, under water. */
  private dive(body: Solid | null, file: string, o: Shown): void {
    if (o.air === undefined) {
      this.diver?.destroy();
      this.diver = null;
      return;
    }
    if (this.diver === null) this.root.add((this.diver = new Diver()).root);
    this.diver.root.visible = body !== null && o.dark !== true;
    if (body !== null) this.diver.show({ body, file, figure: this.figure.matrix, joints: this.joints, air: o.air, now: o.now, order: this.figure.renderOrder, alpha: o.alpha });
  }

  /**
   * Stands him on a pole from (`px`, `py`) up to his feet at (`x`, `y`), `tall` his height, all in the scene's units. One whose
   * painting has his board and the pole's top (`topped`) gets the rest of the pole only, as thick as it is painted.
   */
  private raise(px: number, py: number, x: number, y: number, z: number, tall: number, topped: boolean, o: Shown): void {
    if (this.mast === null) {
      this.mast = new THREE.Group();
      const steel = new THREE.MeshStandardMaterial({ color: 0xcfc6b2, roughness: 0.45, metalness: 0.1, transparent: true });
      const board = new THREE.MeshStandardMaterial({ color: 0x9a5b34, roughness: 0.8, metalness: 0, transparent: true });
      this.mast.add(new THREE.Mesh(new THREE.CylinderGeometry(0.75, 1.25, 1, 14), steel), new THREE.Mesh(new THREE.CylinderGeometry(1, 0.86, 1, 22), board));
      this.root.add(this.mast);
    }
    const [shaft, seat] = this.mast.children as [THREE.Mesh, THREE.Mesh];
    const long = Math.hypot(x - px, y - py);
    this.mast.position.set(px, py, z);
    this.mast.rotation.z = -Math.atan2(x - px, y - py);
    shaft.position.y = long / 2;
    const thick = (topped ? 0.036 : 0.028) * tall;
    shaft.scale.set(thick, long, thick);
    seat.visible = !topped;
    // Seen a little from under, so the board he stands on has an edge.
    seat.position.y = long - 0.022 * tall;
    seat.scale.set(0.24 * tall, 0.045 * tall, 0.1 * tall);
    for (const m of [shaft, seat]) {
      m.renderOrder = this.figure.renderOrder - 0.5;
      (m.material as THREE.MeshStandardMaterial).opacity = o.alpha;
    }
  }

  /** Puts a shape and its colours on the figure. */
  private wear(m: THREE.MeshStandardMaterial, geometry: THREE.BufferGeometry, map: THREE.Texture): void {
    this.figure.geometry = geometry;
    this.figure.material = m;
    if (m.map === map) return;
    if (m.map === null) m.needsUpdate = true;
    m.map = map;
  }

  /** Lets go of what is his alone; the paintings and their reliefs stay for the next to stand in them. */
  destroy(): void {
    this.root.removeFromParent();
    for (const m of [this.paint, this.flesh, this.cast, this.thrown, this.dark]) m.dispose();
    for (const m of (this.mast?.children ?? []) as THREE.Mesh[]) {
      m.geometry.dispose();
      (m.material as THREE.Material).dispose();
    }
    this.under.material.dispose();
    this.pool.material.dispose();
    this.held?.mesh.material.dispose();
    this.diver?.destroy();
  }
}

/**
 * A room's foreground (the plate's cut desk, bed or barrels) in front of whoever stands upstage of the fight and behind
 * every fighter: it wipes those behind it out of the cast's picture, so the painting under that picture shows there, with
 * its act's grade. `cuts` are its outlines on the canvas.
 */
export class Foreground {
  readonly mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  constructor(cuts: readonly (readonly { readonly x: number; readonly y: number }[])[], unit: number, cx: number, cy: number) {
    const geometry = new THREE.ShapeGeometry(cuts.map((c) => new THREE.Shape(c.map((p) => new THREE.Vector2((p.x - cx) * unit, (cy - p.y) * unit)))));
    this.mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color: 0x000000, opacity: 0, side: THREE.DoubleSide, transparent: true, blending: THREE.NoBlending }));
    this.mesh.frustumCulled = false;
  }
  /** Stands it `rank` places forward, as a figure is. */
  show(rank: number): void {
    this.mesh.position.z = standsAt(rank);
    this.mesh.renderOrder = 10 + rank;
  }
  destroy(): void {
    this.mesh.removeFromParent();
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}

/** How far apart in depth neighbours stand, so no one's front reaches through the one before him. */
const DEPTH_STEP = 1.5;
/** Where in depth whoever stands `rank` places forward of the furthest back is. */
export const standsAt = (rank: number): number => rank * DEPTH_STEP - 6;
