import * as THREE from "three";
import { BEHIND_THE_GAP, roomNow, thereNow, type Place, type There } from "./whole-now.ts";

// SCP-3125's own place (2026-12-25, as asked: “the world will occasionally flicker to show 3125's horrible native dimension. I
// loved the grey man screen-darkening effect; this is going to be kinda like that!”): three photographs of a hand from so close
// by that one has to know it to see one (2026-12-28): from its palm, where he stands on it, and as its nails come down. The
// first of them is behind the gap in the wall all the time, so dark that one is not sure. ../gives-way.tsx says when the wall
// is gone and they are there.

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

/** What is behind the room of SCP-3125: `behind`, seen through the gap in its wall, and `place`, in the room's stead. */
export function ownPlace() {
  const behind = plate(0, 11.4, 34, 13), three = PHOTOS.map((_, k) => plate(k as There["near"], 10, 70, 14)), place = new THREE.Group();
  place.add(...three.map((p) => p.mesh));
  let drawn = false, made_out: number | null = null, last = 0;
  return {
    behind: behind.mesh, place,
    animate(t: number): boolean {
      const { level, near, ms, nth } = thereNow(), { seen } = roomNow();
      // In the first fight there is only something there; in the second it can be made out that there is.
      const sway = { x: BEHIND_THE_GAP.x + 0.05 * Math.sin(t * 0.31), y: BEHIND_THE_GAP.y + 0.04 * Math.sin(t * 0.23 + 1) };
      // It is there at once, and goes out of sight slowly.
      const passed = t === 0 ? 1 : Math.min(0.1, Math.max(0, t - last));
      last = t;
      made_out = seen ? 1 : made_out === null || t === 0 ? 0 : Math.max(0, made_out - passed / 1.8);
      behind.set(sway, { gain: 0.03 + 0.055 * made_out, larger: 0.62, hides: 1 - made_out });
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
