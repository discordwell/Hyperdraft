import * as THREE from "three";
import { NEARER, roomNow, thereNow, type Whole, BEHIND_THE_GAP } from "./whole-now.ts";

// SCP-3125's own place (2026-12-25, as asked: “the world will occasionally flicker to show 3125's horrible native dimension. I
// loved the grey man screen-darkening effect; this is going to be kinda like that!”): three paintings of it, from far off to
// close by, laid so that its eye is where its limbs hang from (whole-now.ts). The first of them is behind the gap in the wall
// all the time, so dark that one is not sure. ../gives-way.tsx says when the wall is gone and they are there.

const PLATES = import.meta.glob<string>("./own-place/*.webp", { query: "?url", import: "default", eager: true });
/** Where in each painting its eye is, from its left and its top, as shares of it, how far from it the arms begin, in shares of its width, and how far down the edge of the floor is. */
const PAINTED: readonly { readonly file: string; readonly eye: readonly [number, number]; readonly r: number; readonly floor: number }[] = [
  { file: "far", eye: [0.503, 0.425], r: 0.078, floor: 0.893 },
  { file: "near", eye: [0.509, 0.503], r: 0.173, floor: 0.903 },
  { file: "eye", eye: [0.502, 0.43], r: 0.2, floor: 0.908 },
];
const WIDE = 1672 / 941;
/** Where the edge of that floor lies in the picture of a fight, in the stage's own measure: they stand on it, wherever its eye is. */
const EDGE = -1.12;

const vertexShader = /* glsl */ `varying vec2 at; uniform float away; void main() { vec4 p = modelMatrix * vec4(position, 1.0); at = p.xy * 5.0 / away; gl_Position = projectionMatrix * viewMatrix * p; }`;
const fragmentShader = /* glsl */ `
  uniform sampler2D map; uniform vec2 eye, middle; uniform float spans, gain, slip, beat, hides, burn, ground, there;
  varying vec2 at;
  float dice(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  void main() {
    vec2 p = at;
    // As it comes and goes the picture is torn across, as a bad one is.
    float band = floor(p.y * 9.0);
    p.x += slip * (dice(vec2(band, beat)) - .5) * 2.4 * step(.45, dice(vec2(band, beat + 7.0)));
    vec2 uv = vec2(eye.x + (p.x - middle.x) / spans, 1.0 - eye.y + (p.y - middle.y) / spans * ${WIDE.toFixed(5)});
    // The floor lies before all of it.
    if (at.y < ${EDGE.toFixed(3)}) uv = vec2(.5 + p.x / 16.0, mix(1.0 - ground, .0, clamp((${EDGE.toFixed(3)} - at.y) / 1.5, 0.0, 1.0)));
    uv = clamp(uv, .002, .998);
    vec3 c = texture2D(map, uv).rgb;
    float far = length(p - middle);
    c *= gain * mix(1.0, smoothstep(.7, 3.2, far), hides);
    // Its light at the end of all the five sides: never quite still.
    c += vec3(1.0, .10, .05) * burn * (.9 * exp(-far * far * 90.0) + .22 * exp(-far * far * 5.0));
    gl_FragColor = vec4(c, there);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

const WHITE = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1);
WHITE.needsUpdate = true;
const LOADED = new Map<string, THREE.Texture>();
/** One of the paintings: black until it is here. */
function painting(name: string, into: { value: THREE.Texture }): void {
  const url = Object.entries(PLATES).find(([path]) => path.endsWith(`/${name}.webp`))?.[1];
  if (url === undefined || typeof document === "undefined") return;
  const had = LOADED.get(url);
  if (had !== undefined) { into.value = had; return; }
  const map = new THREE.TextureLoader().load(url, () => { LOADED.set(url, map); into.value = map; });
  map.colorSpace = THREE.SRGBColorSpace;
}

/** A plane `away` from the eye of the stage's place, that shows a painting with its eye where `whole` is. */
function plate(k: number, away: number, w: number, h: number) {
  const { file, eye, floor } = PAINTED[k]!, uniforms = { ground: { value: floor }, there: { value: 1 }, map: { value: WHITE as THREE.Texture }, eye: { value: new THREE.Vector2(...eye) }, middle: { value: new THREE.Vector2() }, spans: { value: 16 }, gain: { value: 1 }, slip: { value: 0 }, beat: { value: 0 }, hides: { value: 0 }, burn: { value: 0 }, away: { value: away } };
  painting(file, uniforms.map);
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader, transparent: true, depthWrite: false }));
  mesh.position.z = 5 - away;
  mesh.frustumCulled = false;
  return { mesh, set({ x, y, r }: Whole, o: { readonly gain: number; readonly slip?: number; readonly beat?: number; readonly hides?: number; readonly burn?: number; readonly there?: number }): void {
    uniforms.middle.value.set(x, y);
    uniforms.spans.value = r / PAINTED[k]!.r;
    uniforms.gain.value = o.gain; uniforms.slip.value = o.slip ?? 0; uniforms.beat.value = o.beat ?? 0; uniforms.hides.value = o.hides ?? 0; uniforms.burn.value = o.burn ?? 0; uniforms.there.value = o.there ?? 1;
  } };
}

/** Its look: a thin red shine from its eye down on him, and what of it lies round his feet. */
function look() {
  const uniforms = { from: { value: new THREE.Vector2() }, to: { value: new THREE.Vector3() }, much: { value: 0 }, away: { value: 9.9 } };
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(60, 14), new THREE.ShaderMaterial({ uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader, fragmentShader: /* glsl */ `
    uniform vec2 from; uniform vec3 to; uniform float much; varying vec2 at;
    void main() {
      vec2 way = to.xy - from; float far = length(way); vec2 d = way / far, p = at - from;
      float along = dot(p, d) / far, aside = abs(dot(p, vec2(-d.y, d.x)));
      float wide = mix(.05, to.z * .52, clamp(along, 0.0, 1.6));
      float ray = smoothstep(wide, wide * .35, aside) * smoothstep(0.0, .05, along) * (1.0 - smoothstep(1.0, 1.5, along)) * mix(1.0, .34, clamp(along, 0.0, 1.0));
      gl_FragColor = vec4(vec3(1.0, .09, .06) * ray * much, 1.0);
    }` }));
  mesh.position.z = 5 - 9.9;
  mesh.frustumCulled = false;
  return { mesh, uniforms };
}

/** What is behind the room of SCP-3125: `behind`, seen through the gap in its wall, and `place`, in the room's stead. */
export function ownPlace() {
  const behind = plate(0, 11.4, 34, 13), three = NEARER.map((_, k) => plate(k, 10, 70, 14)), ray = look();
  const place = new THREE.Group();
  place.add(...three.map((p) => p.mesh), ray.mesh);
  let drawn = false;
  return {
    behind: behind.mesh, place,
    animate(t: number): boolean {
      const { level, near, ms, nth } = thereNow(), { seen, him } = roomNow();
      // In the first fight there is only something there; in the second it is what they all hang on, and its eye can be made out.
      const sway = { ...BEHIND_THE_GAP, x: BEHIND_THE_GAP.x + 0.05 * Math.sin(t * 0.31), y: BEHIND_THE_GAP.y + 0.04 * Math.sin(t * 0.23 + 1) };
      behind.set(sway, seen ? { gain: 0.3, burn: 0.35 + 0.2 * Math.sin(t * 1.3) * Math.sin(t * 0.47) } : { gain: 0.13, hides: 1 });
      const on = level > 0;
      // Once before it is seen: its paintings are on the graphics card by then.
      place.visible = on || !drawn;
      three.forEach((p, k) => { p.mesh.visible = k === near || !drawn; });
      drawn = true;
      if (!on) { three.forEach((p, k) => p.set(NEARER[k]!, { gain: 0, there: 0 })); ray.uniforms.much.value = 0; return false; }
      const whole = NEARER[near]!, comes = 1 + 0.05 * Math.min(1, ms / 500), torn = Math.max(0, 1 - ms / 60);
      three[near]!.set({ ...whole, r: whole.r * comes }, { gain: 1.15, there: level, slip: level < 1 ? 0 : torn, beat: nth * 13 + Math.floor(ms / 33), burn: 1.2 * level });
      ray.uniforms.from.value.set(whole.x, whole.y);
      ray.uniforms.to.value.set(him.x, him.y, him.h);
      ray.uniforms.much.value = 0.85 * level;
      return level >= 1;
    },
  };
}
