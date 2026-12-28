import * as THREE from "three";
import { THE_TEAR, roomNow, thereNow, type Place, type There } from "./whole-now.ts";

// SCP-3125's own place (2026-12-25, as asked: “the world will occasionally flicker to show 3125's horrible native dimension. I
// loved the grey man screen-darkening effect; this is going to be kinda like that!”): three photographs of a hand from so close
// by that one has to know it to see one (2026-12-28): from its palm, where he stands on it, and as its nails come down. The
// first of them is in the tear all the time, so dark that one is not sure. ../gives-way.tsx says when the walls are gone and
// they are there.
//
// The tear (2026-12-28; its script: “something will rip through the fabric of reality next turn”): the room is sealed, and what
// comes in comes out of the air in the middle of it.

const PLATES = import.meta.glob<string>("./own-place/*.webp", { query: "?url", import: "default", eager: true });
/** Each photograph, how far down it the middle of the stage is, as a share of it, and how light it is in the room's stead. */
const PHOTOS: readonly { readonly file: string; readonly middle: number; readonly gain: number }[] = [
  { file: "far", middle: 0.47, gain: 0.62 },
  { file: "near", middle: 0.42, gain: 0.7 },
  { file: "over", middle: 0.46, gain: 0.7 },
];
/** How wide a photograph lies over the stage, in the stage's own measure (five high): wider than any window shows of it; and how wide it is for its height. */
const SPANS = 15.4, WIDE = 16 / 9;

const vertexShader = /* glsl */ `varying vec2 at; uniform float away; void main() { vec4 p = modelMatrix * vec4(position, 1.0); at = p.xy * 5.0 / away; gl_Position = projectionMatrix * viewMatrix * p; }`;
const fragmentShader = /* glsl */ `
  uniform sampler2D map; uniform vec2 middle; uniform float down, spans, gain, slip, beat, hides, there;
  varying vec2 at;
  float dice(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  void main() {
    vec2 p = at;
    // As it comes and goes the picture is torn across, as a bad one is.
    float band = floor(p.y * 9.0);
    p.x += slip * (dice(vec2(band, beat)) - .5) * 2.4 * step(.45, dice(vec2(band, beat + 7.0)));
    vec2 uv = clamp(vec2(.5 + (p.x - middle.x) / spans, 1.0 - down + (p.y - middle.y) / spans * ${WIDE.toFixed(5)}), .002, .998);
    vec3 c = texture2D(map, uv).rgb * gain * mix(1.0, smoothstep(.7, 3.2, length(p - middle)), hides);
    gl_FragColor = vec4(c, there);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

const BLACK = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
BLACK.needsUpdate = true;
const LOADED = new Map<string, THREE.Texture>();
/** One of the photographs: black until it is here. */
function photograph(name: string, into: { value: THREE.Texture }): void {
  const url = Object.entries(PLATES).find(([path]) => path.endsWith(`/${name}.webp`))?.[1];
  if (url === undefined || typeof document === "undefined") return;
  const had = LOADED.get(url);
  if (had !== undefined) { into.value = had; return; }
  const map = new THREE.TextureLoader().load(url, () => { LOADED.set(url, map); into.value = map; });
  map.colorSpace = THREE.SRGBColorSpace;
}

type Shown = { readonly gain: number; readonly larger?: number; readonly slip?: number; readonly beat?: number; readonly hides?: number; readonly there?: number };
/** A plane `away` from the eye of the stage's place, that shows a photograph with its middle where `middle` is. */
function plate(k: There["near"], away: number, w: number, h: number) {
  const { file, middle: down } = PHOTOS[k]!, uniforms = { map: { value: BLACK as THREE.Texture }, middle: { value: new THREE.Vector2() }, down: { value: down }, spans: { value: SPANS }, gain: { value: 1 }, slip: { value: 0 }, beat: { value: 0 }, hides: { value: 0 }, there: { value: 1 }, away: { value: away } };
  photograph(file, uniforms.map);
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader, transparent: true, depthWrite: false }));
  mesh.position.z = 5 - away;
  mesh.frustumCulled = false;
  return { mesh, set({ x, y }: Place, { gain, larger = 1, slip = 0, beat = 0, hides = 0, there = 1 }: Shown): void {
    uniforms.middle.value.set(x, y);
    uniforms.spans.value = SPANS * larger;
    [uniforms.gain.value, uniforms.slip.value, uniforms.beat.value, uniforms.hides.value, uniforms.there.value] = [gain, slip, beat, hides, there];
  } };
}

/** The tear: how wide and high half of it is, in the stage's own measure, in the first fight, where one arm comes out of it, and in the second, where five do; and how long it takes to open from one to the other, in s. */
const TEAR = { one: [0.62, 0.3], five: [1.5, 0.5], opens: 1.1, slant: -0.09, away: 10.6 } as const;
const tornShader = /* glsl */ `
  uniform sampler2D map; uniform vec2 middle, half_; uniform float gain, clock;
  varying vec2 at;
  float dice(float n) { return fract(sin(n * 91.345) * 47453.5453); }
  // Ragged: long shreds with short ones on them, no two alike, and another above than below.
  float shred(float x, float side) {
    float w = x * 1.9 + side * 7.3, a = x * 6.0 + side * 17.0, b = x * 23.0 + side * 5.0;
    float wide = mix(dice(floor(w) + 9.0), dice(floor(w) + 10.0), fract(w)), long_ = mix(dice(floor(a)), dice(floor(a) + 1.0), pow(fract(a), 1.7)), short_ = mix(dice(floor(b) + 40.0), dice(floor(b) + 41.0), fract(b));
    return .5 * wide + .42 * long_ + .16 * short_;
  }
  void main() {
    vec2 p = at - middle; float c = cos(${TEAR.slant.toFixed(3)}), s = sin(${TEAR.slant.toFixed(3)}); p = vec2(c * p.x + s * p.y, c * p.y - s * p.x);
    float x = p.x / max(half_.x, .001), side = sign(p.y), edge = half_.y * pow(max(0.0, 1.0 - x * x), .72) * (1.42 - 1.05 * shred(p.x, side)) * step(.01, half_.y);
    // How far in it one is, in the stage's measure: under nothing outside.
    float in_ = edge - abs(p.y), soft = fwidth(p.y) * 1.2;
    float hole = smoothstep(-soft, soft, in_), rim = smoothstep(-.02 - soft, -.02 + soft, in_ + .045 * shred(p.x * 2.3 + 3.0, side) - .02) * step(abs(x), 1.0), shade = step(abs(x), 1.05) * smoothstep(-.3, -.02, in_) * .5;
    vec3 far = texture2D(map, clamp(vec2(.5 + p.x / 9.5, .53 + p.y / 5.4 + .004 * sin(clock * .4)), .002, .998)).rgb * gain;
    // Under its upper edge it is dark, and lighter lower down.
    far *= mix(.35, 1.0, smoothstep(-.05, .45, edge - p.y));
    vec3 torn = vec3(.60, .59, .55) * (.75 + .35 * dice(floor(p.x * 60.0)));
    vec3 color = mix(torn * smoothstep(-.05, .0, in_), far, hole);
    float a = max(max(hole, rim), shade);
    color *= max(hole, rim) / max(a, .001);
    gl_FragColor = vec4(color, a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;
function tear() {
  const uniforms = { map: { value: BLACK as THREE.Texture }, middle: { value: new THREE.Vector2(THE_TEAR.x, THE_TEAR.y) }, half_: { value: new THREE.Vector2(0, 0) }, gain: { value: 0 }, clock: { value: 0 }, away: { value: TEAR.away } };
  photograph("far", uniforms.map);
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(14, 9), new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader: tornShader, transparent: true, depthWrite: false }));
  mesh.position.z = 5 - TEAR.away;
  mesh.frustumCulled = false;
  return { mesh, uniforms };
}

/** What there is of SCP-3125 beside its limbs: `behind`, the tear they come out of, and `place`, in the room's stead. */
export function ownPlace() {
  const behind = tear(), three = PHOTOS.map((_, k) => plate(k as There["near"], 10, 70, 14)), place = new THREE.Group();
  place.add(...three.map((p) => p.mesh));
  let drawn = false, wide: number | null = null, light = 0, last = 0;
  return {
    behind: behind.mesh, place,
    animate(t: number): boolean {
      const { level, near, ms, nth } = thereNow(), { seen, again } = roomNow(), passed = t === 0 ? 9 : Math.min(0.1, Math.max(0, t - last));
      last = t;
      // One arm in the first fight; in the second it rips on for five, and once her finger has been on the key it closes.
      const wants = !again ? 0 : seen ? 1 : -1, goes = (from: number, to: number, by: number): number => from + Math.max(-by, Math.min(by, to - from));
      wide = wide === null || t === 0 ? wants : goes(wide, wants, passed / TEAR.opens);
      light = t === 0 ? Number(seen) : goes(light, Number(seen), passed / TEAR.opens);
      const k = Math.max(0, wide), shut = 1 + Math.min(0, wide), way = k * k * (3 - 2 * k);
      behind.uniforms.half_.value.set((TEAR.one[0] + (TEAR.five[0] - TEAR.one[0]) * way) * (0.4 + 0.6 * shut), (TEAR.one[1] + (TEAR.five[1] - TEAR.one[1]) * way) * shut * (1 + 0.02 * Math.sin(t * 0.7)));
      behind.uniforms.gain.value = 0.1 + 0.2 * light;
      behind.uniforms.clock.value = t;
      const on = level > 0;
      // Once before it is seen: its photographs are on the graphics card by then.
      place.visible = on || !drawn;
      three.forEach((p, k) => { p.mesh.visible = k === near || !drawn; });
      drawn = true;
      if (!on) { three.forEach((p) => p.set({ x: 0, y: 0 }, { gain: 0, there: 0 })); return false; }
      three[near]!.set({ x: 0, y: 0 }, { gain: PHOTOS[near]!.gain, larger: 1 + 0.05 * Math.min(1, ms / 500), there: level, slip: level < 1 ? 0 : Math.max(0, 1 - ms / 60), beat: nth * 13 + Math.floor(ms / 33) });
      return level >= 1;
    },
  };
}
