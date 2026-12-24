// A Voice You Know: she lies under the water with her arms held up, and she has his sister's face. Pip leans out of his
// boat with the lantern to see. What she really is lies deeper, and is hardly seen until she is answered.

import * as THREE from "three";
import type { Pose, V3 } from "../poses.ts";
import { POSES } from "../poses.ts";
import { Heap, PI, TAU, cos, max, min, mix, sin, sqrt, times } from "./cove-stuff.ts";
import type { Light, Stuff } from "./cove-stuff.ts";
import { boat, ridges } from "./cove-things.ts";
import type { Making, Scene } from "./scene.ts";

/** Where the boat lies, how large she is, and how far she heels over with him at her rail. */
const HERS: V3 = [-1.3, 0.2, -1.5], SIZE = 1.28, HEEL = 0.1;
/** Where she lies under the water, how large, how far back; and what she hangs from. */
const SHE: V3 = [0.5, -1.7, 0.95], TALL = 1.46, BACK = -0.4, MAW: V3 = [0.45, -2.25, 0.1];

// ---- What is under the water.
/** The stuff of whatever is under it. The sea is one face with nothing below it, so a thing under it is drawn on that face, where whoever looks at the thing looks through it; it is blurred, cooled and lost with its depth there. Two of it: the first only finds what is before what. */
function drowned(light: Light, ripples: THREE.Texture, tint: { readonly much: number; readonly fade: number }) {
  const u = { lampAt: light.lamp, power: light.power, warmth: light.warm, moon: light.moon, clock: light.clock, ripples: { value: ripples }, much: { value: tint.much }, fade: { value: tint.fade }, warm: { value: 0 }, flap: { value: 0 }, eyes: { value: 1 }, heart: { value: new THREE.Vector3() } };
  const make = (first: boolean) => new THREE.ShaderMaterial({
    uniforms: u, side: THREE.DoubleSide, transparent: true, depthWrite: first, colorWrite: !first,
    vertexShader: /* glsl */ `attribute vec3 color; attribute vec4 make; attribute vec3 grain; uniform float clock, flap; varying vec3 p, n, tone, of, face; varying vec4 made;
      void main() {
        vec3 q = position, m = normal; made = make; tone = color; of = grain;
        if (make.x > 1.5) {
          // A wing goes up and down about her back, and its tail follows it.
          float s = sign(q.x), tail = smoothstep(-.1, -1., q.y), a = (flap + .16 * sin(clock * .9 + tail * 1.8)) * s, x = q.x; q.x = x * cos(a) + q.z * sin(a); q.z = -x * sin(a) + q.z * cos(a); m = vec3(m.x * cos(a) + m.z * sin(a), m.y, -m.x * sin(a) + m.z * cos(a));
          q.x += .07 * tail * sin(clock * .8 + q.y * 3. + s); q.z += .09 * tail * sin(clock * .67 + q.y * 2.4);
        } else { float hem = smoothstep(.25, -.5, q.y); q.x += .05 * hem * sin(clock * .9 + q.y * 5. + q.z * 3.); q.z += .06 * hem * sin(clock * .73 + q.y * 4. + q.x * 4.); }
        vec4 w = modelMatrix * vec4(q, 1.); float deep = max(0., -w.y);
        // The water over her is never quite still.
        w.x += min(deep, 1.) * (.045 * sin(w.y * 6. + w.z * 4. + clock * 1.4) + .02 * sin(w.y * 15. - clock * 2.1)); w.z += deep * .05 * sin(w.x * 6. + clock * 1.2);
        p = w.xyz; n = mat3(modelMatrix) * m;
        vec4 at = projectionMatrix * viewMatrix * w; float t = cameraPosition.y / max(.01, cameraPosition.y - min(w.y, -.001)); face = cameraPosition + (w.xyz - cameraPosition) * t;
        vec4 top = projectionMatrix * viewMatrix * vec4(face, 1.); float off = distance(w.xyz, cameraPosition);
        gl_Position = at; gl_Position.z = (top.z / top.w - .0085 + .0080 * clamp((off - 3.5) / 7., 0., 1.)) * at.w;
      }`,
    fragmentShader: /* glsl */ `uniform vec3 lampAt, warmth, moon, heart; uniform float power, clock, much, fade, warm, eyes; uniform sampler2D ripples; varying vec3 p, n, tone, of, face; varying vec4 made;
      void main() {
        vec3 v = normalize(cameraPosition - p), m = normalize(n); if (dot(m, v) < 0.) m = -m;
        float deep = max(0., -p.y), glow = made.z, seen = 1. - made.w, rim = pow(1. - max(0., dot(m, v)), 2.4);
        vec3 c = tone;
        if (made.x > 1.5) {
          // Pale and green, a dark leading edge, veins from the root, and an eye on each that nobody looks out of.
          float hind = step(1.5, of.z), out_ = of.z - 2. * hind; vec2 a = vec2(abs(of.x), of.y), root = vec2(.05, .44); vec2 e = (a - (hind > .5 ? vec2(.47, .10) : vec2(.71, .83))) * vec2(1., 1.15); float r = length(e), turn = atan(a.y - root.y, a.x - root.x), away = length(a - root);
          float vein = smoothstep(.10, .0, abs(fract(turn * 4.6) - .5) * away) * .55, edge = smoothstep(.84, .97, out_);
          c = mix(vec3(.30, .62, .60), vec3(.62, .95, .84), smoothstep(1., .1, away)) * (.8 + .4 * texture2D(ripples, a * .9).b);
          c = mix(c, vec3(.85, 1., .92), vein); c = mix(c, hind > .5 ? vec3(.66, .92, .86) : mix(vec3(.60, .90, .84), vec3(.20, .12, .26), smoothstep(.45, .9, a.y + .35 * a.x)), edge * .85);
          c = mix(c, vec3(.05, .09, .16), smoothstep(.092, .080, r) * smoothstep(-.09, .05, e.y + .4 * e.x)); c = mix(c, vec3(.95, .98, .62), smoothstep(.062, .050, r)); c = mix(c, vec3(.10, .16, .30), smoothstep(.034, .024, length(e - vec2(.008, .012))));
          seen *= mix(.42, .95, max(edge, max(vein, smoothstep(.10, .08, r)))) * smoothstep(1., .95, out_);
        } else {
          // Water leaves nothing a hard edge; and her coat is gone before it ends.
          seen *= mix(.25, 1., smoothstep(.04, .42, dot(m, v))) * (made.y < .65 ? smoothstep(-.74, .12, of.y) : 1.);
          c = mix(c, dot(c, vec3(.3, .5, .2)) * vec3(.62, 1.02, .98), .6 * (1. - warm));
        }
        vec3 to = lampAt - p; float d2 = dot(to, to), up = .5 + .5 * m.y; to = normalize(to);
        // Her own cold light, what the moon sends down, and what comes down of his lantern.
        vec3 lit = c * (vec3(.05, .11, .14) + vec3(.17, .36, .40) * up * up + moon * .20 * up * up) + vec3(.14, .60, .66) * rim * (made.x > 1.5 ? .25 : .8) + c * warmth * power * (.35 + .65 * max(0., dot(m, to))) * 3.4 / (1. + d2 * .7);
        lit += c * glow * eyes;
        // The light he gives her, held where her heart is.
        float near_ = distance(p, heart); lit += warm * (vec3(1., .56, .20) * (exp(-near_ * near_ * 9.) * 1.5 + c * exp(-near_ * near_ * 1.5) * .9));
        vec3 through = exp(-deep * vec3(.72, .20, .17) * (1. - .6 * warm));
        c = mix(vec3(.008, .020, .042), lit * through, exp(-deep * fade));
        // The faces of the water that turn away from her have the sky in them.
        float s1 = texture2D(ripples, face.xz * vec2(.42, .95) + vec2(clock * .02, clock * .03)).b, s2 = texture2D(ripples, face.xz * vec2(1.1, 2.7) + vec2(-clock * .03, clock * .045)).b, s = smoothstep(.56, .74, s1 * .6 + s2 * .45);
        gl_FragColor = vec4(c * (1. + .25 * s2), clamp(seen, 0., 1.) * much * exp(-deep * fade * .9) * (1. - .45 * s));
        #include <colorspace_fragment>
      }`,
  });
  return { u, first: make(true), then: make(false) };
}
type Under = ReturnType<typeof drowned>;
/** Puts it in the water, both of it. */
function sunk(heap: Heap, of: Under, into: THREE.Object3D, order: number): void {
  const a = heap.mesh(of.first, false), b = new THREE.Mesh(a.geometry, of.then);
  for (const m of [a, b]) { m.frustumCulled = false; m.receiveShadow = false; into.add(m); }
  a.renderOrder = order;
  b.renderOrder = order + 1;
}

// ---- She. From her hem to the ends of her feelers as tall as he is, and her wings the kind his are not: long, pale and tailed.
const FORE: readonly (readonly [number, number])[] = [[0.05, 0.5], [0.22, 0.74], [0.5, 1.0], [0.82, 1.16], [1.06, 1.17], [1.03, 1.0], [0.9, 0.78], [0.78, 0.54], [0.66, 0.38], [0.38, 0.32], [0.08, 0.38]];
const HIND: readonly (readonly [number, number])[] = [[0.05, 0.42], [0.34, 0.42], [0.62, 0.38], [0.77, 0.2], [0.72, -0.06], [0.58, -0.28], [0.54, -0.52], [0.62, -0.82], [0.74, -1.1], [0.68, -1.2], [0.55, -1.08], [0.42, -0.8], [0.35, -0.48], [0.24, -0.16], [0.08, 0.12]];
function wingsOf(heap: Heap): void {
  for (const [line, hind, [cx, cy]] of [[HIND, 2, [0.46, 0.08]], [FORE, 0, [0.58, 0.72]]] as const) {
    const edge = new THREE.CatmullRomCurve3(line.map(([x, y]) => new THREE.Vector3(x, y, 0)), true, "catmullrom", 0.4), p = new THREE.Vector3();
    for (const s of [-1, 1]) heap.sheet({ color: "#ffffff", of: "cloth" }, 52, 9, (u, v): V3 => { edge.getPoint(u % 1, p); const x = mix(cx, p.x, v), y = mix(cy, p.y, v); return [s * x, y, -0.1 - 0.02 * hind - 0.1 * x * x + 0.012 * sin(x * 22 + y * 9)]; }, (x, y, _z, _u, v) => [x, y, v + hind], true);
  }
}
function she({ near, light, maps, onFrame }: Making): void {
  const heap = new Heap(), all = new THREE.Group(), of = drowned(light, maps.ripples, { much: 1, fade: 0.16 });
  const robe: Stuff = { color: "#4f9c9c", rough: 0.6 }, fur: Stuff = { color: "#e6dcc6", glow: 0.05 }, pale: Stuff = { color: "#e2d8c4" };
  wingsOf(heap);
  // Her coat, and what the water makes of its hem: folds that open and are gone.
  heap.sheet(robe, 40, 26, (u, v): V3 => { const a = u * TAU, r = mix(0.1, 0.2, sin(min(1, v * 1.6) * PI * 0.5)) + 0.16 * max(0, v - 0.5) ** 1.3, f = 1 + 0.16 * v * sin(a * 6 + v * 5) + 0.06 * v * sin(a * 13 - v * 7); return [r * f * cos(a) + 0.05 * v * v * sin(v * 5), mix(0.6, -0.72, v), r * f * sin(a) * 0.8 - 0.1 * v * v]; }, undefined, true, (u, v) => new THREE.Color("#4f9c9c").lerp(new THREE.Color("#245066"), v).multiplyScalar(0.85 + 0.3 * sin(u * TAU * 6 + v * 5)));
  times(3, (i) => heap.ball({ color: "#e8d9a0", glow: 0.2 }, [0.0, 0.46 - 0.13 * i, 0.135 + 0.018 * i], 0.022, 0.022, 0.014, 8));
  times(14, (i) => { const a = (i / 14) * TAU; heap.ball(fur, [0.115 * cos(a), 0.62 + 0.012 * sin(a * 3), 0.1 * sin(a)], 0.062, 0.055, 0.058, 8); });
  // Her head, laid over to one side and looking up, from her neck.
  const up = 0.64, head = () => heap.within([0, up, 0.01], [-0.1, -0.14, 0.2]);
  head().ball({ color: "#ece2cc" }, [0, 0.82 - up, 0], 0.2, 0.19, 0.185, 26);
  times(9, (i) => { const a = 0.35 + (i / 8) * (PI - 0.7); heap.ball(fur, [0.165 * cos(a), 0.83 - up + 0.165 * sin(a), 0.02], 0.045, 0.05, 0.05, 7); });
  // His face: dark, two eyes in it, and hers smiles.
  heap.ball({ color: "#0c1626" }, [0, 0.805 - up, 0.098], 0.15, 0.112, 0.104, 22);
  heap.limb({ color: "#bff5ea", glow: 0.7 }, [[-0.03, 0.754 - up, 0.196], [0, 0.744 - up, 0.202], [0.03, 0.754 - up, 0.196]], 0.0045, 8, 5);
  for (const s of [-1, 1]) {
    heap.ball({ color: "#c9fff2", glow: 1.7 }, [0.058 * s, 0.822 - up, 0.196], 0.027, 0.043, 0.014, 14);
    heap.limb(pale, [[0.05 * s, 0.98 - up, 0.02], [0.12 * s, 1.1 - up, 0.04], [0.24 * s, 1.2 - up, 0.07], [0.36 * s, 1.18 - up, 0.1]], (t) => 0.012 * (1 - 0.4 * t), 12, 5);
    // The combs of her feelers.
    times(11, (i) => { const t = (i + 1) / 12, x = mix(0.06, 0.35, t), y = 0.98 - up + 0.215 * sin(t * PI * 0.56), l = 0.085 * sin(t * PI) ** 0.7; for (const k of [-1, 1]) heap.limb(pale, [[x * s, y, 0.03 + 0.06 * t], [(x + 0.03) * s, y + k * l * 0.6, 0.03 + 0.06 * t], [(x + 0.055) * s, y + k * l, 0.03 + 0.06 * t]], 0.005, 3, 3); });
  }
  heap.within([0, 0, 0]);
  // One hand to the top of the water, as if to be taken by it; the other calls him down.
  for (const [s, elbow, wrist, way] of [[-1, [-0.27, 0.86, 0.14], [-0.3, 1.24, 0.26], [0, 1, 0.1]], [1, [0.37, 0.5, 0.24], [0.4, 0.8, 0.46], [-0.35, 0.85, 0.35]]] as const) {
    const half: V3 = [mix(0.12 * s, elbow[0], 0.55), mix(0.55, elbow[1], 0.5) + 0.03, mix(0.03, elbow[2], 0.5)], l = Math.hypot(...way), on = (k: number, aside: number): V3 => [wrist[0] + (way[0] / l) * k + aside, wrist[1] + (way[1] / l) * k, wrist[2] + (way[2] / l) * k];
    heap.limb(robe, [[0.1 * s, 0.56, 0.03], half, elbow, [mix(elbow[0], wrist[0], 0.3), mix(elbow[1], wrist[1], 0.3), mix(elbow[2], wrist[2], 0.3)]], (t) => 0.046 + 0.034 * t * t, 14, 10);
    heap.limb(pale, [elbow, [mix(elbow[0], wrist[0], 0.55) + 0.01 * s, mix(elbow[1], wrist[1], 0.5), mix(elbow[2], wrist[2], 0.5)], wrist], (t) => 0.034 - 0.01 * t, 10, 8).ball(pale, on(0.025, 0), 0.038, 0.046, 0.026, 10);
    for (const [k, far] of [[-0.75, 0.1], [-0.25, 0.135], [0.22, 0.13], [0.72, 0.09]] as const) heap.limb(pale, [on(0.02, 0.022 * k), on(far * 0.62, 0.05 * k), on(far, 0.066 * k)], (t) => 0.0125 * (1 - 0.45 * t), 6, 6);
  }
  sunk(heap, of, all, 16);
  all.rotation.order = "YXZ";
  near.add(all);

  // What of her light comes out of the water.
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2), new THREE.ShaderMaterial({
    uniforms: { much: { value: 0 }, clock: light.clock, ripples: { value: maps.ripples }, color: { value: new THREE.Color() } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8,
    vertexShader: "varying vec2 at; varying vec3 p; void main() { at = uv * 2. - 1.; vec4 w = modelMatrix * vec4(position, 1.); p = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: /* glsl */ `uniform float much, clock; uniform vec3 color; uniform sampler2D ripples; varying vec2 at; varying vec3 p; void main() { float r = length(at), a = max(0., 1. - r), s = texture2D(ripples, p.xz * vec2(.5, 1.1) + vec2(clock * .02, -clock * .03)).b;
      gl_FragColor = vec4(color * much * (a * a * .15 + exp(-r * r * 7.) * .34) * (.5 + .8 * s), 1.);
      #include <colorspace_fragment>
    }`,
  }));
  glow.position.set(SHE[0] - 0.05, 0.012, SHE[2] + 0.5);
  glow.scale.set(4.9, 1, 6);
  glow.renderOrder = 14;
  near.add(glow);
  const cold = new THREE.Color(0.10, 0.50, 0.56), warm = new THREE.Color(1, 0.46, 0.12);
  onFrame((now) => {
    const { time, did, dark } = now, called = did("answer", 120, 700), given = did("light", 420, 900), gone = did("ears", 260, 1500), sinks = did("light", 900, 2600), breath = sin(time * 0.62);
    all.position.set(SHE[0] + 0.03 * sin(time * 0.37), SHE[1] + 0.035 * breath + 0.13 * called - 1.25 * gone - 0.22 * sinks, SHE[2] - 0.25 * gone);
    all.rotation.set(BACK - 0.12 * called - 0.2 * gone, 0.05 * sin(time * 0.29), 0.035 * sin(time * 0.43));
    all.scale.setScalar(TALL);
    all.updateMatrixWorld();
    of.u.heart.value.set(0, 0.44, 0.1).applyMatrix4(all.matrixWorld);
    of.u.flap.value = 0.1 + 0.05 * breath - 0.35 * called + 0.5 * gone;
    of.u.warm.value = given;
    of.u.eyes.value = (1 + 0.12 * breath + 1.2 * called) * (1 - 0.6 * gone);
    of.u.much.value = (1 - gone) * (1 - dark);
    glow.material.uniforms["much"]!.value = (1 + 0.1 * breath + 0.5 * called + 1.3 * given) * (1 - gone) * (1 - dark);
    (glow.material.uniforms["color"]!.value as THREE.Color).copy(cold).lerp(warm, given);
    // The tips of her fingers are at the top of the water.
    for (const [x, at] of [[-0.5, 0], [0.5, 1.7]] as const) { const u = ((time * 0.36 + at) % 2.6) / 2.6; now.rings.push({ x: SHE[0] + x, z: SHE[2] - 0.35, r: 0.04 + 0.7 * sqrt(u), power: 0.36 * (1 - u) * min(1, u * 8) * (1 - gone) }); }
  });
}

/** What she is the light of: a ring of teeth as wide as his boat is long, and the stalk she hangs on. */
function maw({ near, light, maps, roll, onFrame }: Making): void {
  const heap = new Heap(), of = drowned(light, maps.ripples, { much: 0, fade: 0.42 }), all = new THREE.Group(), tooth: Stuff = { color: "#cfd8c0" }, gum: Stuff = { color: "#3b2140" };
  for (const [n, R, high, turn] of [[17, 2.1, 1.15, 0], [13, 1.72, 0.62, 0.16]] as const) {
    times(n, (i) => {
      const a = (i / n) * TAU + turn + 0.09 * roll(), h = high * (0.7 + 0.45 * roll()), r = R + 0.12 * roll(), c = cos(a), s = sin(a) * 0.82, wide = 0.13 + 0.09 * h;
      heap.sheet(tooth, 10, 9, (u, v): V3 => { const t = v, k = wide * (1 - t) ** 0.72 * (1 + 0.25 * sin(t * PI)), w = u * TAU, lean = r + 0.10 * sin(t * PI) - 0.42 * t * t, x = k * cos(w), z = k * sin(w) * 0.8; return [lean * c - x * sin(a) + z * c, h * t, lean * s + x * cos(a) + z * s]; }, undefined, true, (_u, v) => new THREE.Color("#4a4a52").lerp(new THREE.Color("#cfd2b4"), min(1, 0.1 + v * 1.5)));
    });
    heap.sheet(gum, 60, 8, (u, v): V3 => { const a = u * TAU, b = v * TAU, r = R + 0.34 * cos(b) + 0.06 * sin(a * n); return [r * cos(a), -0.12 + 0.24 * sin(b) + 0.05 * sin(a * n), r * sin(a) * 0.82]; }, undefined, true);
  }
  // Its own eyes, wide apart and dull, under the boat.
  for (const s of [-1, 1]) { const at: V3 = [s * 1.75 - 0.2, 0.42, -2.35]; heap.ball({ color: "#3d6b58", glow: 2.2 }, at, 0.24, 0.2, 0.2, 16).ball({ color: "#050a10" }, [at[0], at[1] + 0.03, at[2] + 0.15], 0.05, 0.15, 0.08, 10); }
  heap.limb({ color: "#6f99a4", glow: 0.5 }, [[0.05, 0.7, 0.35], [0.05, 0.35, 0.1], [-0.05, -0.1, -0.5], [-0.1, -0.4, -1.3]], (t) => 0.02 + 0.05 * t, 26, 6);
  sunk(heap, of, all, 12);
  near.add(all);
  onFrame((now) => {
    const { time, did, dark } = now, up = did("answer", 260, 1050), away = max(did("ears", 260, 1500), did("light", 900, 2400));
    all.position.set(MAW[0], MAW[1] + 0.04 * sin(time * 0.41) + 0.95 * up - 0.7 * away, MAW[2]);
    all.rotation.y = 0.05 * sin(time * 0.11);
    all.scale.set(1 - 0.26 * up, 1 + 0.25 * up, 1 - 0.2 * up);
    of.u.eyes.value = up;
    of.u.much.value = (0.42 + 0.06 * sin(time * 0.41) + 0.58 * up) * (1 - away) * (1 - dark);
    if (up > 0) { const u = up; now.rings.push({ x: MAW[0], z: MAW[2] + 0.4, r: 2.3 - 1.3 * u, power: 1.4 * u * (1.2 - u) }); }
  });
}

// ---- Over the water.
function skiff({ far, stuff, onFrame }: Making): void {
  const heap = new Heap(), all = new THREE.Group();
  boat(heap, "#7c3f3a");
  heap.within([0, 0, 0]);
  const wood: Stuff = { color: "#a87a4c", under: "#5e3d22", of: "wood", rough: 0.7 };
  for (const x of [0.12, 0.98]) heap.sheet(wood, 6, 8, (u, v): V3 => [x + 0.28 * u, 0.2 + 0.015 * sin(u * PI), mix(-0.56, 0.56, v)], (px, _y, z) => [z, px, 0]);
  // Her oars shipped along her, a sack and a coil in her bow.
  for (const z of [-0.42, 0.34]) { heap.limb(wood, [[-1.35, 0.42, z * 0.5], [0, 0.3, z], [1.5, 0.52, z * 0.9]], 0.026, 12, 7); heap.sheet(wood, 4, 8, (u, v): V3 => [mix(1.38, 1.86, v), 0.5 + 0.06 * v, z * 0.9 + (u - 0.5) * 0.17 * sin(PI * min(1, 0.3 + v))], (_x, _y, _z, u, v) => [v * 0.4, u * 0.1, 0]); }
  times(5, (i) => heap.add(new THREE.TorusGeometry(0.2 - 0.012 * i, 0.034, 6, 26).rotateX(PI / 2).translate(-0.86 + 0.01 * i, 0.12 + 0.05 * i, 0.02), { color: "#c2a878", under: "#6d5434", of: "wool", rough: 0.9 }));
  // It throws no shadow: her own rail's would lie on her side under the lantern like a hole.
  all.add(heap.mesh(stuff(), false));
  all.scale.setScalar(SIZE);
  far.add(all);
  onFrame(({ time, did }) => {
    const back = did("ears", 0, 500);
    all.position.set(HERS[0], HERS[1] + 0.02 * sin(time * 1.1), HERS[2]);
    all.rotation.set(HEEL * (1 - back) + 0.02 * sin(time * 0.9), 0.1, 0.014 * sin(time * 0.8 + 1));
  });
}

const air = (it: Making): void => {
  ridges(it, [[-58, 4.6, "#38244c", -58, -8], [-74, 3.6, "#301f45", 2, 66]]);
  it.mist([1.2, 0.5, -11], 18, 1.3, "#8a5f98", 0.26);
  it.mist([-3, 0.3, -5.5], 9, 0.6, "#6f528c", 0.24);
};

/** At the rail, the lantern out over the water and the other hand at his mouth. */
const LISTENS: Pose = { ...POSES.stands, arm: [0.5, 0.2, 0.9], hand: [-0.34, 0.2, 0.92], wings: [0.5, 0.36, 0.26], lean: [0.3, 0], nod: 0.12, scarf: -0.3 };
const REACHES: Pose = { ...POSES.reaches, hand: [0.2, -0.75, 0.62], wings: [0.24, 0.2, 0.34], lean: [0.55, 0] };
const OFFERS: Pose = { ...POSES.lifts, arm: [0.62, 0.9, 0.3], wings: [0.4, 0.3, 0.44], lean: [0.12, 0] };
/** Down behind the rail with his wings about him. */
const HIDES: Pose = { ...POSES.sits, arm: [0.5, -0.5, 0.4], hand: [-0.2, 0.75, 0.5], wings: [1.25, 1.15, 0.1], lean: [0.36, 0], nod: 0.3, eyes: 0 };
const AT: V3 = [-1.02, 0.5, -0.84];

export const voice = (): Scene => ({
  eye: { at: [0.1, 1.95, 6.5], to: [0, 1.0, 0], up: 0.22, upright: true },
  moon: { at: [1.38, 1.36, 0.3], shine: 0.85 },
  over: "#7f66c0", under: "#1d3a44", dim: 0.6, bounce: 0.3,
  skies: { cloud: [0.58, 0.94], swell: 0.065 }, afar: false,
  lamp: { power: 0.85, spill: [3.2, 0.6] },
  pip: { at: AT, tall: 1.12, as: LISTENS, look: [30, -16] },
  marks: { gives: [0.3, 0.02, 0.55], from: [0.5, 0.02, 1.0] },
  answers: {
    answer: [{ from: 0, ms: 380, to: { as: REACHES, look: [44, -26] } }, { from: 620, ms: 260, to: { as: LISTENS, look: [20, -10], at: [AT[0] - 0.1, AT[1], AT[2] - 0.2] } }],
    light: [{ from: 0, ms: 340, to: { as: OFFERS, look: [34, 6] } }, { from: 900, ms: 500, to: { as: LISTENS } }],
    ears: [{ from: 0, ms: 460, to: { as: HIDES, look: [20, -20], at: [AT[0] - 0.05, AT[1] + 0.02, AT[2] - 0.3] } }],
  },
  pieces: [skiff, maw, she, air],
});
