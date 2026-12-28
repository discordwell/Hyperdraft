// The Old Shark: seen from under the water, looking up. Over us is the sea's bright skin with the darkened moon broken on
// it and Pip's boat from below; across all of it goes the shark (shark-body.ts), and in front of his snout is one small
// warm light. There is no sea here to look down on: its underside is made here, and the water between.

import * as THREE from "three";
import { LIGHT } from "../night.ts";
import type { Pose, V3 } from "../poses.ts";
import { POSES } from "../poses.ts";
import { dice } from "../paint.ts";
import { Heap, PI, exp, mix, sin, times } from "./cove-stuff.ts";
import type { Stuff } from "./cove-stuff.ts";
import { boat } from "./cove-things.ts";
import type { Making, Now, Scene } from "./scene.ts";
import { PARTS, TOOTH } from "./shark-body.ts";
import type { Moves } from "./shark-body.ts";

/** Pip's boat: her middle, her size, how she lies. */
const HERS: V3 = [-1.5, 0.1, 0.98], SIZE = 0.56, TURN = 0.4;
/** The shark's snout, and how he lies: turned about, and his snout up. */
const HIS: V3 = [-0.62, -1.5, 1.12], YAW = 0.3, PITCH = -0.05, ROLL = -0.12;
/** What far water comes to. */
const DEEP = "vec3(.0075, .0055, .027)";

const RIPPLED = /* glsl */ `
  // The waves from under them: long, and lying across; how they lean, and how high they are.
  vec3 waveAt(vec2 q, float clock, float fine) {
    q += .16 * vec2(sin(q.y * 1.7 + clock * .31), sin(q.x * 1.2 - clock * .23)) + .07 * vec2(sin(q.y * 5.3 - clock * .4), sin(q.x * 3.9 + clock * .37));
    vec3 h = vec3(0.); float k = 3.9, a = .50;
    for (int i = 0; i < 5; i++) { float t = float(i), turn = 1.5 + .42 * sin(t * 2.4 + .6); vec2 d = vec2(cos(turn), sin(turn)); float at = dot(d, q) * k + clock * (.5 + .22 * t) + t * 1.7; h += a * vec3(d * cos(at), sin(at)); k *= 1.57; a *= mix(.45, .68, fine); }
    return h; }`;

/** Behind everything: the night through the water's skin, as far as a look from below gets out through it at all, and past that the deep, given back by it. */
function above({ near, light, maps, onFrame }: Making): void {
  const u = { ripples: { value: maps.ripples }, clouds: { value: maps.clouds }, face: { value: maps.face }, clock: light.clock, moon: light.moon, moonWay: light.moonWay, cover: { value: 0 }, dark: { value: 0 }, size: { value: 0.075 } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: u, depthWrite: true,
    vertexShader: "varying vec3 way; void main() { way = transpose(mat3(viewMatrix)) * vec3((position.x + projectionMatrix[2][0]) / projectionMatrix[0][0], (position.y + projectionMatrix[2][1]) / projectionMatrix[1][1], -1.); gl_Position = vec4(position.xy, .99998, 1.); }",
    fragmentShader: /* glsl */ `varying vec3 way; uniform sampler2D ripples, clouds, face; uniform vec3 moon, moonWay; uniform float clock, cover, dark, size; ${RIPPLED}
      void main() {
        vec3 w = normalize(way), deep = ${DEEP}; float t = -cameraPosition.y / max(.02, w.y); vec2 at = cameraPosition.xz + w.xz * t; float far = min(t, 60.), fine = smoothstep(13., 5., far);
        vec3 r = waveAt(at, clock, fine) * smoothstep(34., 9., far), out_ = normalize(w + vec3(r.x, 0., r.y) * .055);
        // The way to the moon, across and up, in shares of its size.
        vec3 side = normalize(cross(moonWay, vec3(0., 0., -1.))), up = cross(side, moonWay); vec2 on = vec2(dot(w, side), dot(w, up)) / size; float near_ = max(0., dot(w, moonWay)), given = max(0., dot(out_, moonWay));
        float open = smoothstep(.56, .80, w.y + r.z * .05), full = 1. - .88 * cover * smoothstep(0., .45, cover);
        vec3 c = mix(vec3(.011, .007, .034), vec3(.040, .017, .070), open) + vec3(.17, .055, .085) * pow(near_, 9.) * open + moon * full * (.46 * pow(given, 70.) + .15 * pow(given, 16.));
        // Each wave gathers the light on one side of itself and loses it on the other.
        float crest = smoothstep(.15, .95, r.z), line = r.z + .3 * r.x, sliver = .34 * smoothstep(.45, 1., line) + .75 * exp(-pow((line - .62) / .12, 2.)) + .8 * smoothstep(1., 1.25, line); c *= .45 + .8 * crest; c += (moon * full * .17 * pow(near_, 10.) + vec3(.13, .055, .115) * pow(near_, 2.5) * open) * sliver * smoothstep(.9, 2.6, length(on));
        // The moon, with the dark across it, pulled to and fro.
        vec2 wag = on + r.xy * vec2(.10, .15); float disc = smoothstep(1.05, .97, length(wag)), covered = smoothstep(1.05, .96, length(wag - vec2(.8, .6) * 2.12 * (1. - cover)));
        vec3 lit = moon * texture2D(face, wag * .5 + .5).r * 1.25; c = mix(c, mix(lit, vec3(.010, .006, .018), covered) * (.86 + .3 * crest), disc);
        c += vec3(1., .80, .66) * smoothstep(.55, 1., cover) * exp(-abs(length(wag) - 1.) * 9.) * .8;
        float depth = 1. - exp(-max(0., far - 5.) * .11); c = mix(c, deep, depth) * (1. - .88 * dark);
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`,
  }));
  m.frustumCulled = false;
  m.renderOrder = -5;
  near.add(m);
  onFrame((now) => { u.cover.value = now.cover; u.dark.value = now.dark; });
}

/** The skin itself, before what is over it: slivers of light, and his lantern broken on it, with rings going out from the boat. */
function skin({ near, light, maps, onFrame }: Making): void {
  const u = { ripples: { value: maps.ripples }, clock: light.clock, moon: light.moon, moonWay: light.moonWay, lampAt: light.lamp, warmth: light.warm, power: light.power, dark: { value: 0 }, struck: { value: 0 }, boatAt: { value: new THREE.Vector2(HERS[0], HERS[2]) } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(44, 44).rotateX(PI / 2), new THREE.ShaderMaterial({
    uniforms: u, side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    vertexShader: "varying vec3 p; void main() { vec4 w = modelMatrix * vec4(position, 1.); p = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: /* glsl */ `varying vec3 p; uniform sampler2D ripples; uniform vec3 moon, moonWay, lampAt, warmth; uniform vec2 boatAt; uniform float clock, power, dark, struck; ${RIPPLED}
      void main() {
        vec3 w = normalize(p - cameraPosition); float off = length(p - cameraPosition), near_ = max(0., dot(w, moonWay)), away = exp(-max(0., off - 5.) * .16); vec3 r = waveAt(p.xz, clock, smoothstep(13., 5., off));
        // Where two faces of the water meet it draws a thin bright line.
        float s1 = texture2D(ripples, p.xz * vec2(.20, .52) + r.xy * .05 + vec2(clock * .011, -clock * .008)).b, s2 = texture2D(ripples, p.xz * vec2(.27, .62) + .4 + vec2(-clock * .012, clock * .010)).b, line = r.z + .3 * r.x + .3 * (s1 - s2), sliver = .7 * exp(-pow((line - .66) / .07, 2.)) + .6 * smoothstep(1.05, 1.25, line);
        vec3 c = moon * sliver * (.07 * pow(near_, 22.) + .03 * pow(near_, 4.)) * away;
        vec2 o = p.xz - lampAt.xz; float d = length(o * vec2(1., 1.15)), b = length((p.xz - boatAt) * vec2(.85, 1.));
        float ring = smoothstep(.55, 1., sin(b * 15. - clock * 1.9 + r.z * 2.6)) * exp(-b * 1.2) * smoothstep(.5, .9, b) * smoothstep(-.5, .6, r.x + r.z);
        c += warmth * power * (.05 * exp(-d * d * 6.) + (.07 + sliver * .24) * exp(-d * 1.5) * smoothstep(-.5, .8, r.z) * smoothstep(.15, .75, d) + ring * (.20 + .5 * struck));
        // What stands over the water is seen through it.
        float veils = (.20 + .22 * smoothstep(-.2, -.9, r.z)) * (1. - .55 * exp(-d * d)); c += vec3(.012, .006, .022) * veils;
        gl_FragColor = vec4(c * (1. - .9 * dark), 1.);
        #include <colorspace_fragment>
        gl_FragColor.a = veils;
      }`,
  }));
  m.renderOrder = 22;
  near.add(m);
  onFrame((now) => { u.dark.value = now.dark; u.struck.value = now.did("bite", 420, 560) * (1 - now.did("bite", 700, 1500)); });
}

/** Light that comes down through the water from where the moon is. */
function beams({ near, light, onFrame }: Making): void {
  const g = new THREE.BufferGeometry(), at: number[] = [], of: number[] = [], index: number[] = [], N = 13;
  times(N, (i) => { for (const [s, v] of [[-1, 0], [1, 0], [1, 1], [-1, 1]] as const) { at.push(-4.6 + 0.72 * i, 0, 0); of.push(s, v, i, 0.4 + 0.6 * ((i * 0.618) % 1)); } index.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); });
  g.setAttribute("position", new THREE.Float32BufferAttribute(at, 3)).setAttribute("of", new THREE.Float32BufferAttribute(of, 4)).setIndex(index);
  const u = { moon: light.moon, moonWay: light.moonWay, clock: light.clock, dark: { value: 0 }, cover: { value: 0 } };
  // Before everything: where one cut through him he would have a line across him.
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: u, ...LIGHT, depthTest: false, side: THREE.DoubleSide,
    vertexShader: /* glsl */ `attribute vec4 of; uniform vec3 moonWay; uniform float clock; varying vec4 q; void main() { q = of; float k = of.z * 2.4; vec3 top = vec3(position.x + .3 * sin(clock * .11 + k), 0., -3.4 + 4.6 * fract(of.z * .381)), p = top - moonWay * of.y * 8.5, side = normalize(cross(moonWay, cameraPosition - p));
      p += side * of.x * mix(.07, .42, of.y) * (.5 + of.w); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
    fragmentShader: /* glsl */ `uniform vec3 moon; uniform float clock, dark, cover; varying vec4 q; void main() { float a = 1. - abs(q.x), blinks = .55 + .45 * sin(clock * (.23 + .1 * q.w) + q.z * 5.); gl_FragColor = vec4((moon * .7 + vec3(.10, .06, .22)) * a * a * smoothstep(0., .34, q.y) * pow(1. - q.y, 1.3) * blinks * q.w * .105 * (1. - .6 * cover) * (1. - dark), 1.);
      #include <colorspace_fragment>
    }`,
  }));
  m.frustumCulled = false;
  m.renderOrder = 24;
  near.add(m);
  onFrame((now) => { u.dark.value = now.dark; u.cover.value = now.cover; });
}

/** What hangs in the water, near and far, and bubbles that go up. */
export function specks({ near, light, onFrame }: Making): void {
  const roll = dice(97), g = new THREE.BufferGeometry(), at: number[] = [], of: number[] = [];
  times(150, () => { at.push(mix(-3.6, 3.4, roll()), mix(-4.4, -0.2, roll()), mix(-2.6, 2.7, roll())); of.push(roll(), 0); });
  times(46, (i) => { const from = i % 3; at.push([-0.35, -1.25, 1.1][from]! + 0.35 * (roll() - 0.5), [-1.7, 0, -1.4][from]! * roll(), [1.5, 1.5, 0.4][from]! + 0.35 * (roll() - 0.5)); of.push(roll(), 1); });
  g.setAttribute("position", new THREE.Float32BufferAttribute(at, 3)).setAttribute("of", new THREE.Float32BufferAttribute(of, 2));
  const u = { clock: light.clock, lampAt: light.lamp, warmth: light.warm, power: light.power, moon: light.moon, scale: { value: 1 }, dark: { value: 0 } };
  const m = new THREE.Points(g, new THREE.ShaderMaterial({
    uniforms: u, ...LIGHT,
    vertexShader: /* glsl */ `attribute vec2 of; uniform float clock, scale; uniform vec3 lampAt; varying float air, near_, seed; void main() { vec3 p = position; seed = of.x; air = of.y;
      if (air > .5) { float rise = fract(of.x * 7. + clock * (.10 + .10 * of.x)); p.y = mix(-2., -.03, rise); p.x += .06 * sin(clock * 2.2 + of.x * 60.) ; } else p += .14 * vec3(sin(clock * .23 + of.x * 50.), sin(clock * .19 + of.x * 31.), cos(clock * .17 + of.x * 77.));
      float d = distance(p, lampAt); near_ = exp(-d * d * .55); vec4 v = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * v; gl_PointSize = scale * (air > .5 ? .035 + .05 * of.x * of.x : .012 + .020 * of.x * of.x) / -v.z; }`,
    fragmentShader: /* glsl */ `uniform vec3 warmth, moon; uniform float power, dark; varying float air, near_, seed; void main() { vec2 q = gl_PointCoord * 2. - 1.; float r = length(q), a = air > .5 ? smoothstep(1., .9, r) * (smoothstep(.55, .95, r) * .55 + 1.4 * exp(-dot(q - vec2(-.35, -.4), q - vec2(-.35, -.4)) * 26.)) : exp(-r * r * 4.) * smoothstep(1., .7, r);
      gl_FragColor = vec4((vec3(.16, .11, .24) + moon * .22 + warmth * power * near_ * 1.6) * a * (air > .5 ? .8 : .5 + .5 * seed) * (1. - .9 * dark), 1.);
      #include <colorspace_fragment>
    }`,
  }));
  m.onBeforeRender = (renderer) => { u.scale.value = renderer.getDrawingBufferSize(new THREE.Vector2()).y; };
  m.frustumCulled = false;
  m.renderOrder = 32;
  near.add(m);
  onFrame((now) => { u.dark.value = now.dark; });
}

/** What he has followed: a thread of red that comes down to him. */
function thread({ near, maps, light, onFrame }: Making): void {
  const line = new THREE.CatmullRomCurve3([[-1.0, -0.06, 0.86], [-1.3, -0.36, 0.62], [-0.82, -0.62, 0.66], [-1.02, -0.92, 0.84], [-0.74, -1.18, 0.96], [-0.58, -1.46, 1.1]].map(([x, y, z]) => new THREE.Vector3(x, y, z))), N = 60, g = new THREE.BufferGeometry(), at: number[] = [], of: number[] = [], index: number[] = [];
  for (let i = 0; i <= N; i++) { const p = line.getPoint(i / N); for (const s of [-1, 1]) { at.push(p.x, p.y, p.z); of.push(s, i / N); } if (i < N) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3); }
  g.setAttribute("position", new THREE.Float32BufferAttribute(at, 3)).setAttribute("of", new THREE.Float32BufferAttribute(of, 2)).setIndex(index);
  const u = { clouds: { value: maps.clouds }, clock: light.clock, lampAt: light.lamp, power: light.power, much: { value: 1 } };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: "attribute vec2 of; uniform float clock; uniform vec3 lampAt; varying vec2 q; varying float lit; void main() { q = of; vec3 p = position; p.x += .05 * sin(clock * .7 + of.y * 9.) * of.y; p.z += .05 * cos(clock * .5 + of.y * 7.); float w = mix(.07, .24, of.y); lit = 1. / (1. + 2.2 * dot(p - lampAt, p - lampAt)); vec4 v = viewMatrix * vec4(p, 1.); v.xy += normalize(vec2(1., .55 * sin(of.y * 9.))) * of.x * w; gl_Position = projectionMatrix * v; }",
    fragmentShader: /* glsl */ `uniform sampler2D clouds; uniform float clock, power, much; varying vec2 q; varying float lit; void main() { float n = texture2D(clouds, vec2(q.x * .13 + .02 * sin(q.y * 14.), q.y * .9 - clock * .02)).r, core = exp(-pow((q.x + .5 * sin(q.y * 11. + clock * .4)) * 3.4, 2.)), a = (core * .75 + .55 * smoothstep(.40, .66, n)) * smoothstep(1., .35, abs(q.x)) * smoothstep(0., .06, q.y) * smoothstep(1., .72, q.y);
      gl_FragColor = vec4(vec3(.42, .012, .022) * (.22 + 1.5 * lit * power) + vec3(.05, .004, .016), a * .8 * much);
      #include <colorspace_fragment>
    }`,
  }));
  m.renderOrder = 26;
  near.add(m);
  onFrame((now) => { u.much.value = 1 - 0.8 * now.dark; });
}

// ---- Who is there.
const moves: Moves = { stroke: { value: 0 }, turns: { value: 0 }, drops: { value: 0 } };
/** How far his jaw hangs, in radians: it stands open a little always, and shuts on what he is given. */
const gapes = ({ did, time }: Now): number => 0.5 + 0.04 * sin(time * 0.7) + 0.3 * (did("bite", 60, 380) - did("bite", 400, 520)) - 0.42 * did("bite", 400, 520) + 0.42 * did("bite", 900, 1500) + 0.3 * (did("throw", 60, 380) - did("throw", 430, 540)) - 0.42 * did("throw", 430, 540) + 0.24 * did("tooth", 80, 420) - 0.3 * did("tooth", 620, 900);
function him(it: Making, into: THREE.Group): void {
  into.rotation.order = "YZX";
  it.near.add(into);
  it.onFrame((now) => {
    const { time, did } = now, lunge = did("bite", 160, 460) - 0.8 * did("bite", 620, 1700), leaves = did("throw", 620, 2600), nears = did("tooth", 60, 460) - did("tooth", 700, 1500), jolt = did("tooth", 560, 640) - did("tooth", 640, 900);
    // He is never still: he goes on the spot, as the water goes by him.
    into.position.set(HIS[0] + 0.10 * sin(time * 0.31) - 0.42 * lunge - 0.16 * nears - 3.4 * leaves ** 1.6, HIS[1] + 0.06 * sin(time * 0.43 + 1) + 0.66 * lunge + 0.3 * nears - 1.0 * leaves - 0.05 * jolt, HIS[2] + 0.02 * sin(time * 0.37) + 0.7 * leaves);
    into.rotation.set(ROLL + 0.05 * sin(time * 0.33) + 0.5 * leaves, YAW + 0.03 * sin(time * 0.27) - 0.7 * leaves, PITCH - 0.16 * lunge - 0.08 * nears + 0.1 * jolt + 0.25 * leaves);
    moves.stroke.value = time * 1.5 + 5 * did("bite", 100, 700) + 7 * leaves;
    moves.turns.value = 0.35 + 0.1 * sin(time * 0.29) + 1.1 * leaves;
    moves.drops.value = gapes(now);
  });
}

/** The tooth Pip pulls, on its way up to him. */
function pulled({ near, stuff, onFrame }: Making, into: THREE.Group): void {
  const heap = new Heap(), a = new THREE.Vector3(), b = new THREE.Vector3(PIPS[0] + 0.24, 0.16, PIPS[2] + 0.12);
  heap.add(new THREE.ConeGeometry(0.075, 0.2, 5, 2).scale(1, 1, 0.45), { color: "#fff2da", under: "#b49a84", rough: 0.2, glow: 0.1 }).ball({ color: "#a8414f", rough: 0.5 }, [0, -0.1, 0], 0.055, 0.03, 0.028, 8);
  const m = heap.mesh(stuff(), false);
  near.add(m);
  onFrame((now) => {
    const u = now.did("tooth", 560, 860);
    m.visible = u > 0;
    into.localToWorld(a.set(...TOOTH));
    m.position.lerpVectors(a, b, u);
    m.position.y += 0.1 * sin(u * PI);
    m.rotation.set(2.6 * u, 4 * u, PI + 2.2 * u);
  });
}

function skiff({ near, stuff, onFrame }: Making): void {
  const heap = new Heap(), all = new THREE.Group(), wood: Stuff = { color: "#a87a4c", under: "#5e3d22", of: "wood", rough: 0.7 };
  boat(heap, "#7c3f3a");
  heap.within([0, 0, 0]);
  // Weed and shells on her keel, and her oars out.
  const roll = dice(12);
  times(30, () => { const x = mix(-1.1, 1.4, roll()), z = 0.5 * (roll() - 0.5) * 1.3; heap.ball({ color: roll() > 0.5 ? "#9a9484" : "#4c5a3c", under: "#2c2a26", rough: 0.9 }, [x, -0.25 + 0.36 * z * z + 0.02 * roll(), z], 0.02 + 0.03 * roll(), 0.02, 0.02 + 0.02 * roll(), 6); });
  for (const s of [-1, 1]) { heap.limb(wood, [[-0.75, 0.5, s * 0.1], [-0.6, 0.4, s * 0.6], [-0.25, -0.16, s * 1.7]], 0.028, 12, 7); heap.sheet(wood, 4, 8, (u, v): V3 => { const w = (u - 0.5) * 0.2 * sin(PI * (0.25 + 0.62 * v)); return [mix(-0.3, -0.08, v) + w, mix(-0.09, -0.4, v), s * mix(1.6, 2.15, v)]; }, (_x, _y, _z, u, v) => [v * 0.4, u * 0.1, 0]); }
  all.add(heap.mesh(stuff(), false));
  all.scale.setScalar(SIZE);
  near.add(all);
  onFrame(({ time, did, since }) => { const ms = since("bite"), knock = ms < 420 ? 0 : sin((ms - 420) / 90) * exp(-(ms - 420) / 380); all.position.set(HERS[0] - 0.12 * did("bite", 420, 620), HERS[1] + 0.02 * sin(time * 1.1) + 0.12 * knock, HERS[2]); all.rotation.set(0.10 + 0.03 * sin(time * 0.9) + 0.22 * knock, TURN + 0.02 * sin(time * 0.31), 0.02 * sin(time * 0.8) - 0.12 * knock); });
}

const PIPS: V3 = [-1.24, 0.4, 1.46];
/** Over her side, the lantern let down as near the water as his arm goes. */
const LEANS: Pose = { arm: [0.62, -0.62, 0.55], hand: [-0.7, -0.5, 0.5], wings: [0.42, 0.34, 0.4], legs: [[0, 0.1], [0, 0.1]], lean: [0.62, 0], scarf: -0.4 };
const HOLDS: Pose = { ...LEANS, arm: [0.5, 0.5, 0.4], hand: [0.1, -0.85, 0.6], lean: [0.95, 0], wings: [0.2, 0.16, 0.6] };
const BACK: Pose = { ...LEANS, arm: [0.8, 0.45, 0.2], hand: [-0.7, 0.4, 0.3], lean: [-0.25, 0], wings: [0.1, 0.1, 0.8] };

export const shark = (): Scene => {
  const body = new THREE.Group();
  return {
    eye: { at: [0.2, -5, 3.4], to: [0, -0.6, 0] },
    moon: { at: [0.62, 1.62, 0.36], shine: 1.1 },
    over: "#a06ba0", under: "#3d3a88", dim: 0.68, bounce: 0.6,
    skies: { haze: "#241640", swell: 0.05 }, sea: false, afar: false, air: [4.4, 10.5],
    lamp: { power: 1.3, spill: [1, 0] },
    pip: { at: PIPS, tall: 0.92, as: LEANS, look: [26, -30] },
    marks: { gives: [-1.0, -0.25, 1.75], from: [-0.35, -1.75, 1.35], burns: [-0.35, -1.75, 1.35] },
    answers: {
      bite: [{ from: 340, ms: 160, to: { as: BACK, at: [PIPS[0] - 0.12, PIPS[1] + 0.1, PIPS[2] - 0.12] } }, { from: 1000, ms: 500, to: { as: LEANS, at: [PIPS[0] - 0.12, PIPS[1], PIPS[2] - 0.05] } }],
      tooth: [{ from: 0, ms: 420, to: { as: HOLDS } }, { from: 560, ms: 220, to: { as: BACK, at: [PIPS[0] - 0.05, PIPS[1] + 0.08, PIPS[2] - 0.1] } }],
      throw: [{ from: 0, ms: 260, to: { as: HOLDS } }, { from: 420, ms: 420, to: { as: LEANS } }],
    },
    pieces: [above, skin, beams, specks, thread, skiff, ...PARTS.map((part, i) => (it: Making) => { if (i === 0) him(it, body); part(it, body, moves); }), (it) => pulled(it, body)],
  };
};
