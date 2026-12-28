// The bottle that goes to Pip's sister and comes back, and the letters in it: green glass, blown by mouth, with a star
// pressed into it; and what a lantern behind it throws through it on the water or on boards.

import * as THREE from "three";
import type { Light, Stuff, V3 } from "./cove-stuff.ts";
import { Heap, PI, TAU, cos, edged, max, min, mix, ramp, sin, times } from "./cove-stuff.ts";
import type { Making } from "./scene.ts";
import { LIGHT } from "../night.ts";

/** Hers: her scarf, her cloak and the edge of her wings, as she wears them on the ferry (end-ferry.ts). */
export const HERS = { scarf: "#e8dcc4", cloak: "#2c5a5e", wing: "#4fb3a6" } as const;
/** His: what he ties his own letter with is the colour of his scarf. */
export const HIS = "#f08a24";

// ---- The bottle: its foot at 0, its neck up, one high; how wide it is, and its neck.
export const GLASS = { r: 0.205, neck: 0.084, shoulder: 0.56, seal: 0.63 } as const;
const PROFILE: readonly (readonly [r: number, y: number])[] = [[0.001, 0.075], [0.06, 0.066], [0.12, 0.03], [0.16, 0.002], [0.186, 0.004], [0.2, 0.026], [0.205, 0.07], [0.203, 0.2], [0.205, 0.36], [0.205, 0.5], [0.202, 0.56], [0.188, 0.625], [0.158, 0.685], [0.122, 0.735], [0.096, 0.785], [0.086, 0.84], [0.083, 0.9], [0.083, 0.925], [0.1, 0.932], [0.106, 0.95], [0.104, 0.972], [0.094, 0.985], [0.08, 0.99], [0.066, 0.984], [0.064, 0.95]];

const GLASSY = /* glsl */ `
  varying vec3 p, n, o; uniform vec3 lampAt, warmth, moonTint, moonWay; uniform float power, dark, old;
  float h3(vec3 q) { q = fract(q * .3183099 + vec3(.71, .113, .419)); q *= 17.; return fract(q.x * q.y * q.z * (q.x + q.y + q.z)); }
  float k3(vec3 q) { vec3 i = floor(q), f = fract(q); f = f * f * (3. - 2. * f);
    return mix(mix(mix(h3(i), h3(i + vec3(1., 0., 0.)), f.x), mix(h3(i + vec3(0., 1., 0.)), h3(i + vec3(1., 1., 0.)), f.x), f.y), mix(mix(h3(i + vec3(0., 0., 1.)), h3(i + vec3(1., 0., 1.)), f.x), mix(h3(i + vec3(0., 1., 1.)), h3(i + vec3(1., 1., 1.)), f.x), f.y), f.z); }
  // The seal pressed on its belly, a star of four points in a ring; and how uneven it was blown.
  float seal() { vec2 q = vec2(atan(o.x, o.z) * ${GLASS.r.toFixed(3)}, o.y - ${GLASS.seal.toFixed(3)}); float d = length(q), a = abs(q.x), b = abs(q.y), star = pow(a, .56) + pow(b, .56);
    return smoothstep(.078, .062, d) * .5 + smoothstep(.013, .002, abs(d - .062)) * .5 + smoothstep(.225, .165, star) * .8; }
  float blown() { return k3(o * vec3(9., 3.2, 9.)) * .024 + k3(o * vec3(21., 6., 21.) + 4.) * .007; }
  vec3 leaned(vec3 m, float h) { vec3 x = dFdx(p), y = dFdy(p), r1 = cross(y, m), r2 = cross(m, x); float det = dot(x, r1); return normalize(abs(det) * m - sign(det) * (dFdx(h) * r1 + dFdy(h) * r2)); }`;

/** What is clear of it takes colour out of whatever is behind; what is bright on it and in it is laid over that. `side`: its far wall is drawn before its near one. */
function pane(light: Light, much: { readonly dark: THREE.IUniform<number>; readonly old: number }, side: THREE.Side, adds: boolean): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: { lampAt: light.lamp, warmth: light.warm, power: light.power, moonTint: light.moon, moonWay: light.moonWay, dark: much.dark, old: { value: much.old } },
    side, transparent: true, depthWrite: adds && side === THREE.FrontSide, blending: THREE.CustomBlending, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    ...(adds ? { blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor } : { blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor }),
    vertexShader: "varying vec3 p, n, o; void main() { o = position; vec4 w = modelMatrix * vec4(position, 1.); p = w.xyz; n = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: `${GLASSY}
      void main() {
        vec3 v = normalize(cameraPosition - p), m = normalize(n); if (dot(m, v) < 0.) m = -m;
        float mark = seal() * step(0., o.z);
        m = leaned(m, blown() + mark * .009);
        float face = clamp(dot(m, v), 0., 1.), edge = 1. - face, crust = old * .7 * smoothstep(.56, .74, k3(o * 8.) * .55 + k3(o * 27.) * .45);
        ${adds ? `
        vec3 to = lampAt - p; float d2 = dot(to, to); vec3 l = to / sqrt(d2), r = reflect(-v, m);
        // The night on it: the sky's paler foot, the moon and the lantern, each where it is reflected.
        float fresnel = .05 + .85 * pow(edge, 4.), wet = 1. - .75 * crust;
        vec3 c = mix(vec3(.004, .012, .020), vec3(.10, .24, .30), smoothstep(-.1, .5, r.y) * smoothstep(1.1, .4, r.y)) * fresnel;
        c += moonTint * (pow(max(dot(r, moonWay), 0.), 300.) * 1.5 + pow(max(dot(r, moonWay), 0.), 30.) * .07) * wet;
        c += warmth * power * (pow(max(dot(r, l), 0.), 420.) * 1.6 + pow(max(dot(r, l), 0.), 40.) * .10) * wet;
        // The lantern through it: the glass bends it, and it stands in the wall as a long bright flame, green where the wall is thick.
        vec3 bent = normalize(-v - m * .34 * face); float behind = max(dot(bent, l), 0.), near_ = power / (1. + d2 * .9);
        vec3 green = vec3(.07, .60, .17), gold = vec3(1., .80, .24);
        c += near_ * (green * (.008 + .016 * old + .034 * pow(behind, 9.) + .10 * pow(behind, 50.)) + gold * (pow(behind, 60.) * .13 + pow(behind, 500.) * .6)) * (1. - .7 * crust);
        // The light runs along inside the wall, and comes out where that turns away.
        c += green * near_ * (.95 * pow(edge, 4.) * smoothstep(1., .86, edge) + .10 * mark * (.4 + behind)) * (.25 + .75 * behind);
        // So does the moon, once it is out on the sea with the moon behind it.
        c += green * moonTint * (.05 + .34 * pow(max(dot(bent, moonWay), 0.), 7.)) * smoothstep(1.2, 5., sqrt(d2));
        c += moonTint * vec3(.30, .8, .55) * .08 * pow(edge, 2.6) * smoothstep(-.4, .7, dot(m, moonWay));
        c += vec3(.20, .24, .17) * crust * (.05 + near_ * .5);
        gl_FragColor = vec4(c * (1. - .8 * dark), 1.);
        #include <colorspace_fragment>` : `
        float deep = .34 + .50 * (1. / max(face, .2) - 1.) + .3 * mark + smoothstep(.10, .0, o.y) * .7 + smoothstep(.92, 1., o.y) * .4;
        gl_FragColor = vec4(exp(-vec3(2.0, .72, 1.75) * deep) * (1. - .55 * crust), 1.);`}
      }`,
  });
}

export type Bottle = {
  /** Its foot, and its neck up from there. */
  readonly root: THREE.Group;
  /** The cork, in its neck; it goes up out of it. */
  readonly cork: THREE.Group;
  /** What lies in it goes in here. */
  readonly within: THREE.Group;
  /** 1: every light but the last put out. */
  readonly dark: THREE.IUniform<number>;
};
/** Where the cork sits. */
export const CORK = 0.94;
/** `old`: how much the sea has left on it, 0 as he first finds it. */
export function bottle({ light, stuff }: Pick<Making, "light" | "stuff">, old = 0, fine = 1): Bottle {
  const root = new THREE.Group(), cork = new THREE.Group(), within = new THREE.Group(), dark = { value: 0 }, curve = new THREE.CatmullRomCurve3(PROFILE.map(([r, y]) => new THREE.Vector3(r, y, 0)), false, "centripetal"), shape = new THREE.LatheGeometry(curve.getPoints(Math.round(42 * fine)).map((q) => new THREE.Vector2(max(0.001, q.x), q.y)), Math.round(38 * fine));
  [[THREE.BackSide, false], [THREE.BackSide, true], [THREE.FrontSide, false], [THREE.FrontSide, true]].forEach(([side, adds], i) => { const m = new THREE.Mesh(shape, pane(light, { dark, old }, side as THREE.Side, adds as boolean)); m.renderOrder = 34 + i; root.add(m); });
  const heap = new Heap();
  heap.turned({ color: old > 0 ? "#8a6a4c" : "#c08d5c", under: "#5c3c24", of: "stone", rough: 0.95 }, [[0, -0.09], [0.058, -0.088], [0.064, -0.04], [0.068, 0.03], [0.072, 0.075], [0.066, 0.088], [0, 0.092]], 0, 0, 0, 20);
  cork.add(heap.mesh(stuff({ rim: 0.5 }), false));
  cork.position.y = CORK;
  root.add(cork, within);
  return { root, cork, within, dark };
}

// ---- The letters.
/** A sheet of paper written on by somebody, in lines nobody can read. `slant`: how the hand leans. */
function written(ink: string, slant: number, seed: number, draw?: (pen: CanvasRenderingContext2D, w: number, h: number) => void): THREE.CanvasTexture {
  const canvas = document.createElement("canvas"), W = 512, H = 704, h = (k: number) => { const x = sin(k * 127.1 + seed * 311.7) * 43758.5453; return x - Math.floor(x); };
  [canvas.width, canvas.height] = [W, H];
  const pen = canvas.getContext("2d")!;
  pen.fillStyle = "#f4e6c6"; pen.fillRect(0, 0, W, H);
  for (let i = 0; i < 260; i++) { pen.fillStyle = i % 2 === 0 ? "#fff6dd22" : "#b98f5520"; pen.beginPath(); pen.ellipse(h(i) * W, h(i + 500) * H, 10 + 50 * h(i + 900), 5 + 24 * h(i + 1300), h(i) * 3, 0, TAU); pen.fill(); }
  pen.strokeStyle = "#a9793e40"; pen.lineWidth = 16; pen.strokeRect(0, 0, W, H);
  pen.strokeStyle = ink; pen.lineCap = pen.lineJoin = "round"; pen.lineWidth = 4.4;
  if (draw !== undefined) draw(pen, W, H);
  else for (let row = 0, k = 0; row < 14; row++) {
    const y = 78 + row * 43, ends = row === 13 ? W * 0.42 : row === 5 ? W * 0.62 : W - 54 - 40 * h(row);
    for (let x = row === 0 || row === 6 ? 92 : 50; x < ends; ) {
      const long = 24 + 62 * h(++k), n = Math.round(long / 7);
      pen.beginPath(); pen.moveTo(x, y);
      // A word: a run of small loops, one or two of them tall, or hanging under the line.
      for (let i = 1; i <= n; i++) { const a = h(k * 31 + i), up = a > 0.86 ? 21 : a < 0.1 ? -15 : 7 + 4 * a, x1 = x + (i * long) / n; pen.quadraticCurveTo(x1 - 5 + slant * up, y - up * 1.35, x1, y + (i % 2 ? 0 : -2)); }
      pen.stroke();
      x += long + 14;
    }
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}
export type Letter = {
  readonly root: THREE.Group;
  /** 0 rolled up and tied, its roll along x; 1 open, its writing toward +z and its head up. */
  opens(k: number): void;
};
/** `wide`: how long its roll is, and how broad the sheet. */
export function letter(light: Light, { tie, ink, slant = 0.35, seed = 1, wide = 0.38, high = 0.52, roll = 0.05, draw }: { readonly tie: string; readonly ink: string; readonly slant?: number; readonly seed?: number; readonly wide?: number; readonly high?: number; readonly roll?: number; readonly draw?: (pen: CanvasRenderingContext2D, w: number, h: number) => void }): Letter {
  const root = new THREE.Group(), DOWN = 40, g = new THREE.PlaneGeometry(1, 1, 6, DOWN), at = g.getAttribute("position"), uv = g.getAttribute("uv"), map = written(ink, slant, seed, draw);
  const paper = new THREE.MeshStandardMaterial({ map, side: THREE.DoubleSide, roughness: 0.92 });
  edged(paper, light, 0.9);
  // Its back is bare, but for what shows through.
  const lit = paper.onBeforeCompile;
  paper.onBeforeCompile = (shader, renderer) => { lit.call(paper, shader, renderer); shader.fragmentShader = shader.fragmentShader.replace("#include <map_fragment>", "#include <map_fragment>\n if (!gl_FrontFacing) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.86, .74, .50), .72);"); };
  paper.customProgramCacheKey = () => "dark-letter";
  const sheet = new THREE.Mesh(g, paper);
  sheet.receiveShadow = true;
  const band = new Heap(), thread: Stuff = { color: tie, of: "wool", rough: 0.8, glow: 0.06 };
  for (const x of [-0.013, 0.012]) band.add(new THREE.TorusGeometry(roll + 0.007, 0.0085, 6, 22).rotateY(PI / 2).translate(x, 0, 0), thread);
  for (const s of [-1, 1]) band.limb(thread, [[0, roll, 0.01], [s * 0.045, roll + 0.03, 0.02], [s * 0.05, roll + 0.002, 0.035], [0, roll, 0.012]], 0.007, 14, 5).limb(thread, [[0, roll, 0.01], [s * 0.03, roll - 0.012, 0.03], [s * 0.05, roll - 0.045, 0.035]], 0.007, 8, 5);
  const tied = band.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 }), false);
  edged(tied.material as THREE.Material, light, 0.3);
  root.add(sheet, tied);
  let was = -1;
  const opens = (k: number): void => {
    if (k === was) return;
    was = k;
    tied.visible = k < 0.06;
    // How sharply it is bent all along, and from that where it runs: wound up it is a coil, open its two ends still curl.
    const ys: number[] = [], zs: number[] = [], bend = (s: number) => mix(1 / (roll * (0.78 + 0.22 * s)), 0.5 + 5.5 * ramp(Math.abs(s - 0.5), 0.36, 0.5), k ** 0.55);
    let a = 0, y = 0, z = 0;
    times(DOWN / 2, (i) => { a -= (bend(0.5 - i / DOWN) * high) / DOWN; });
    for (let i = 0; i <= DOWN; i++) { ys.push(y); zs.push(z); const step = high / DOWN; a += bend(i / DOWN) * step * 0.5; y -= cos(a) * step; z += sin(a) * step; a += bend(i / DOWN) * step * 0.5; }
    const my = ys.reduce((p, q) => p + q, 0) / ys.length, mz = zs.reduce((p, q) => p + q, 0) / zs.length;
    times(at.count, (i) => { const j = min(DOWN, Math.round((1 - uv.getY(i)) * DOWN)); at.setXYZ(i, (uv.getX(i) - 0.5) * wide, ys[j]! - my, zs[j]! - mz); });
    at.needsUpdate = true;
    g.computeVertexNormals();
    g.computeBoundingSphere();
  };
  opens(0);
  return { root, opens };
}

// ---- The light that has gone through it.
/**
 * What the lantern throws through the bottle on what lies flat at `high`: a green light with a bright line down its middle,
 * the shadow of the letter in it, and a hard edge. `on`: on water it is what is seen there, broken up by the ripples; on
 * wood it colours the wood. Its middle; how wide and how deep the place is that it may lie on, and how that is turned.
 */
export function greenlight({ near, light, maps, onFrame }: Making, of: Bottle, high: number, at: readonly [x: number, z: number], [wide, deep, turn]: V3, on: "water" | "wood", holds: () => number): THREE.Mesh {
  const foot = { value: new THREE.Vector3() }, top = { value: new THREE.Vector3() }, scale = { value: 1 }, full = { value: 1 }, wet = on === "water";
  const m = new THREE.Mesh(new THREE.PlaneGeometry(wide, deep).rotateX(-PI / 2).rotateY(turn), new THREE.ShaderMaterial({
    uniforms: { lampAt: light.lamp, warmth: light.warm, power: light.power, clock: light.clock, ripples: { value: maps.ripples }, foot, top, scale, full, dark: of.dark }, transparent: true, depthWrite: false,
    blending: THREE.CustomBlending, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, ...(wet ? { blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor } : { blendSrc: THREE.OneFactor, blendDst: THREE.SrcAlphaFactor }),
    vertexShader: "varying vec3 p; void main() { p = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }",
    fragmentShader: /* glsl */ `uniform vec3 lampAt, warmth, foot, top; uniform float power, clock, scale, full, dark; uniform sampler2D ripples; varying vec3 p;
      // Where the way from the lantern to here passes the line from a to b closest: how far along that, and how far beside it.
      vec2 passes(vec3 q, vec3 a, vec3 b, out float s) { vec3 d1 = q - lampAt, d2 = b - a, r = lampAt - a; float A = dot(d1, d1), E = dot(d2, d2), B = dot(d1, d2), C = dot(d1, r), F = dot(d2, r), D = max(A * E - B * B, 1e-5); s = clamp((B * F - C * E) / D, 0., 1.); float t = (B * s + F) / E; t = clamp(t, -.1, 1.1); s = clamp((B * t - C) / A, 0., 1.); vec3 o = lampAt + d1 * s - a - d2 * t; return vec2(t, length(o) * sign(dot(cross(d1, d2), o))); }
      void main() {
        vec3 a = texture2D(ripples, p.xz * vec2(.31, .5) + vec2(clock * .02, clock * .03)).rgb, b = texture2D(ripples, p.xz * vec2(1.2, 1.9) + vec2(-clock * .035, clock * .05)).rgb, q = p;
        q.xz += ${wet ? "((a.xy - .5) * .30 + (b.xy - .5) * .16)" : "vec2(0.)"};
        float s, s2; vec2 on = passes(q, foot, top, s); float t = on.x, body = scale * mix(${GLASS.r.toFixed(3)}, ${GLASS.neck.toFixed(3)}, smoothstep(${GLASS.shoulder.toFixed(3)}, .80, t)), k = abs(on.y) / body;
        float soft = ${wet ? ".10" : ".05"}, in_ = (1. - smoothstep(1. - soft, 1. + soft, k)) * smoothstep(-.02, .02, t) * (1. - smoothstep(.98, 1.02, t)) * step(.02, s) * step(s, .995);
        vec3 to = lampAt - p; float falls = power / (1. + dot(to, to) * .42);
        // Blown glass gathers the light in lines: one down the middle, and thinner ones that wander beside it.
        float w1 = texture2D(ripples, vec2(on.y / scale * .9, t * .22) + .003 * clock).b, w2 = texture2D(ripples, vec2(on.y / scale * 1.7 + .3, t * .4) - .002 * clock).b;
        float lines = pow(1. - abs(2. * w1 - 1.), 7.) + .7 * pow(1. - abs(2. * w2 - 1.), 9.), middle = exp(-k * k * 11.), rim = smoothstep(.70, .93, k) * (1. - smoothstep(.95, 1.02, k));
        vec3 r0 = foot + (top - foot) * .07, r1 = foot + (top - foot) * .45; float sr; vec2 ro = passes(q, r0, r1, sr); float letter_ = full * (1. - smoothstep(.8, 1.15, abs(ro.y) / (scale * .062))) * smoothstep(-.03, .03, ro.x) * (1. - smoothstep(.97, 1.03, ro.x));
        float bright = (.34 + 1.15 * middle + .55 * lines + .55 * rim) * (1. - .62 * letter_);
        vec3 green = mix(vec3(.05, .62, .20), vec3(.50, .95, .32), clamp(middle * .8 + lines * .35, 0., 1.));
        ${wet ? `float glint = smoothstep(.50, .86, a.b * .45 + b.b * .55); vec3 c = green * bright * falls * (.30 + 1.25 * glint) * in_ * (1. - dark); gl_FragColor = vec4(c / (1. + .35 * c.g), in_ * .55 * min(1., falls * 1.6) * (1. - dark));
        #include <colorspace_fragment>` : `float past = length(p - lampAt) * (1. - s), much = in_ * smoothstep(.95, .12, past) * min(1., power * 1.9 / (1. + dot(to, to) * 1.1)) * (1. - dark), burns = (.05 + .75 * middle + .95 * lines + .25 * rim) * (1. - .7 * letter_);
        gl_FragColor = vec4(mix(vec3(.001, .022, .006), vec3(.16, .50, .10), clamp(burns, 0., 1.)) * much, 1.);
        #include <colorspace_fragment>
        gl_FragColor.a = 1. - .58 * much;`}
      }`,
  }));
  m.position.set(at[0], high, at[1]);
  m.renderOrder = 12;
  m.frustumCulled = false;
  near.add(m);
  onFrame(() => { of.root.updateWorldMatrix(true, false); const e = of.root.matrixWorld.elements; scale.value = Math.hypot(e[4]!, e[5]!, e[6]!); foot.value.set(0, 0, 0).applyMatrix4(of.root.matrixWorld); top.value.set(0, 1, 0).applyMatrix4(of.root.matrixWorld); m.visible = of.root.visible; full.value = holds(); });
  return m;
}

/** A star that flashes up on what is bright, its size and how strong it is. */
export function glint(maps: Making["maps"], color: string): { readonly root: THREE.Group; flash(k: number, size: number): void } {
  const root = new THREE.Group(), all = [[1, 0.05], [0.05, 0.72], [0.34, 0.34]].map(([x, y]) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: maps.dot, color, fog: false, depthTest: false, opacity: 0, ...LIGHT })); m.renderOrder = 62; root.add(m); return { m, x: x!, y: y! }; });
  return { root, flash(k, size) { root.visible = k > 0.004; for (const { m, x, y } of all) { m.scale.set(size * x, size * y, 1); m.material.opacity = min(1, k); } } };
}

/** A thing's place on its way from one to another: `at`, and turned by `turn`, in x, y, z. */
export type Lies = { readonly at: V3; readonly turn: THREE.Quaternion; readonly size: number };
const UP = new THREE.Vector3(0, 1, 0);
/** Lying with its foot at `foot`, its neck toward `to`, and `size` long; turned about itself so far. */
export function lies(foot: V3, to: V3, size: number, about = 0): Lies {
  const way = new THREE.Vector3(to[0] - foot[0], to[1] - foot[1], to[2] - foot[2]).normalize();
  return { at: foot, turn: new THREE.Quaternion().setFromUnitVectors(UP, way).multiply(new THREE.Quaternion().setFromAxisAngle(UP, about)), size };
}
/** Puts it `k` of the way from `a` to `b`, `over` higher in the middle of it. */
export function puts(o: THREE.Object3D, a: Lies, b: Lies, k: number, over = 0): void {
  o.position.set(mix(a.at[0], b.at[0], k), mix(a.at[1], b.at[1], k) + over * sin(k * PI), mix(a.at[2], b.at[2], k));
  o.quaternion.copy(a.turn).slerp(b.turn, k);
  o.scale.setScalar(mix(a.size, b.size, k));
}
/** Where a thing is now. */
export const now = (o: THREE.Object3D): Lies => ({ at: o.position.toArray(), turn: o.quaternion.clone(), size: o.scale.x });
const turned = (x: number, y: number, z: number) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z)), mine = new THREE.Matrix4();
/** In the bottle's own measure: how a letter lies in it slantwise, how it goes in and out by its neck, and where the cork sits. */
export const REST: Lies = { at: [-0.025, 0.42, 0.03], turn: turned(0, 0, PI / 2 + 0.17), size: 1 }, NECK: Lies = { at: [0, 1.02, 0], turn: turned(0, 0, PI / 2), size: 0.92 }, STOPS: Lies = { at: [0, CORK, 0], turn: turned(0, 0, 0), size: 1 };
/** Puts a thing that is not of the bottle where it is in the bottle's own measure, `k` of the way. */
export function inside(b: Bottle, o: THREE.Object3D, from: Lies, to: Lies, k: number): void {
  puts(o, from, to, k);
  o.updateMatrix();
  mine.multiplyMatrices(b.root.matrix, o.matrix).decompose(o.position, o.quaternion, o.scale);
}
