// The chart's water: it runs, breaks on the shores, mirrors what stands over it and takes the light of the moon, of Pip's
// lantern and of every lamp near it. And the night over all of the chart that the lantern does not reach.

import * as THREE from "three";
import { dice, rippleMap } from "../../../skin/paint.ts";
import type { Ground } from "./ground.ts";
import { DEEP, TALL } from "./ground.ts";

export const LAMPS = 26, RINGS = 5;
type Inks = { readonly deep: string; readonly mid: string; readonly shoal: string; readonly foam: string; readonly moon: string; readonly night: string; readonly mist: string };
export const SEA: Readonly<Record<number, Inks>> = {
  1: { deep: "#04222b", mid: "#0b4650", shoal: "#2c9c95", foam: "#c9f2e6", moon: "#dff2ff", night: "#020b14", mist: "#5f97a0" },
  2: { deep: "#08133f", mid: "#152b78", shoal: "#4a78dc", foam: "#d3dfff", moon: "#e2e8ff", night: "#030717", mist: "#6b80cf" },
  3: { deep: "#1c0826", mid: "#3d1546", shoal: "#a04a94", foam: "#f6d2ea", moon: "#ffe3ee", night: "#0a030f", mist: "#9a6aa6" },
};

/** A quad over all of the page and somewhat more, flat on the water. */
export function sheet(w: number, h: number): THREE.BufferGeometry {
  const over = 80, out = new THREE.BufferGeometry(), [l, r, t, b] = [-over, w + over, -over / DEEP, (h + over) / DEEP];
  out.setAttribute("position", new THREE.Float32BufferAttribute([l, 0, t, l, 0, b, r, 0, t, r, 0, t, l, 0, b, r, 0, b], 3));
  return out;
}

/** What water and night both read of the ground: px to the shore, the land's height, the moon. */
export function groundMap(g: Ground): THREE.DataTexture {
  const n = g.cols * g.rows, data = new Uint16Array(n * 4), half = THREE.DataUtils.toHalfFloat;
  for (let i = 0; i < n; i++) { data[i * 4] = half(g.inland[i]!); data[i * 4 + 1] = half(g.high[i]!); data[i * 4 + 2] = half(g.moonlit[i]!); data[i * 4 + 3] = half(1); }
  const map = new THREE.DataTexture(data, g.cols, g.rows, THREE.RGBAFormat, THREE.HalfFloatType);
  map.minFilter = map.magFilter = THREE.LinearFilter;
  map.needsUpdate = true;
  return map;
}

let ripples: THREE.DataTexture | null = null;
const rippled = (): THREE.DataTexture => (ripples ??= rippleMap(dice(9)));

const VERTEX = /* glsl */ `varying vec3 at; varying vec2 page; void main() { at = position; page = vec2(position.x, position.z * ${DEEP.toFixed(5)}); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;
const READS = /* glsl */ `
  uniform sampler2D ground, ripple; uniform vec4 grid; uniform float time;
  vec4 groundAt(vec2 p) { return texture2D(ground, ((p + grid.x) / grid.y + .5) / grid.zw); }
  vec3 waves(vec2 p) { return texture2D(ripple, p).rgb * vec3(2., 2., 1.) - vec3(1.004, 1.004, 0.); }`;

export type Shared = { readonly time: { value: number }; readonly pip: { value: THREE.Vector2 }; readonly pool: { value: number }; readonly reach: { value: number }; readonly lit: { value: number }; readonly dawn: { value: THREE.Vector4 } };

export function makeWater(act: number, w: number, h: number, g: Ground, map: THREE.DataTexture, shared: Shared, mirror: { value: THREE.Texture | null }) {
  const ink = SEA[act]!, hue = (c: string) => ({ value: new THREE.Color(c) });
  const uniforms = {
    ...shared, mirror, ground: { value: map }, ripple: { value: rippled() }, grid: { value: new THREE.Vector4(g.from, g.step, g.cols, g.rows) }, size: { value: new THREE.Vector2(w, h) }, size0: { value: new THREE.Vector2(w, h) },
    deep: hue(ink.deep), mid: hue(ink.mid), shoal: hue(ink.shoal), foam: hue(ink.foam), moon: hue(ink.moon),
    moonAt: { value: new THREE.Vector3(w * 0.46, 900, (h * 0.36) / DEEP - (900 * TALL) / DEEP) },
    lampAt: { value: Array.from({ length: LAMPS }, () => new THREE.Vector4()) }, lampInk: { value: Array.from({ length: LAMPS }, () => new THREE.Vector3()) }, lamps: { value: 0 },
    /** The stops one can sail to: where, how wide the ring round each, and how bright. */
    rings: { value: Array.from({ length: RINGS }, () => new THREE.Vector4()) },
  };
  const skin = new THREE.ShaderMaterial({
    uniforms, vertexShader: VERTEX,
    fragmentShader: /* glsl */ `
      varying vec3 at; varying vec2 page; ${READS}
      uniform sampler2D mirror; uniform vec2 size, size0, pip; uniform float pool, lit; uniform vec4 dawn;
      uniform vec3 deep, mid, shoal, foam, moon, moonAt; uniform vec4 lampAt[${LAMPS}]; uniform vec3 lampInk[${LAMPS}]; uniform int lamps; uniform vec4 rings[${RINGS}];
      void main() {
        vec2 w = at.xz;
        vec3 broad = waves(w / vec2(760., 520.) + vec2(time * .004, time * .003)), fine = waves(w / vec2(190., 128.) + vec2(-time * .012, time * .009)), small = waves(w / vec2(82., 50.) + vec2(time * .02, time * .016));
        vec2 lean = broad.xy * .3 + fine.xy * .4 + small.xy * .45;
        float swell = broad.z * .5 + fine.z * .5;
        vec4 g = groundAt(page + lean * 1.6);
        float off = -g.x + (swell - .5) * 7.;
        // Deep water, and the shoals round every shore.
        vec3 c = mix(deep, mid, exp(-max(off, 0.) / 74.));
        c = mix(c, shoal, .8 * exp(-max(off, 0.) / 19.));
        c *= .76 + .48 * swell;
        // Light broken on the bottom where it is shallow.
        c += shoal * pow(max(0., 1. - abs(fine.z - small.z) * 5.), 3.) * .2 * exp(-max(off, 0.) / 24.);
        // The chart's own depth lines, faint.
        float line = 0.; for (int i = 0; i < 3; i++) { float at_ = 26. + 24. * float(i) * (1. + .25 * float(i)); line += (1. - smoothstep(.4, 1.5, abs(-g.x - at_))) * (.5 - .13 * float(i)); }
        c += shoal * line * .26;
        c *= mix(.42, 1., g.z);
        // What stands over it.
        vec2 uv = gl_FragCoord.xy / size;
        vec4 over = texture2D(mirror, uv + lean * vec2(.0042, .0075));
        c = mix(c, over.rgb * .85, over.a * .62);
        // The moon on it, in one long road; the lantern's light, and every lamp's.
        vec3 n = normalize(vec3(-lean.x * .21, 1., -lean.y * .26)), v = vec3(0., ${DEEP.toFixed(4)}, ${TALL.toFixed(4)});
        vec3 to = normalize(moonAt - at);
        float down = page.y / size0.y, lane = exp(-pow((page.x - size0.x * .47 - broad.x * 70.) / (size0.x * (.026 + .03 * down)), 2.)) * smoothstep(1., .15, down);
        vec3 fleck = normalize(vec3(-(small.x * .9 + fine.x * .4) * .5, 1., -(small.y * .9 + fine.y * .4) * .62));
        // It breaks into long flat flecks, and those come in shoals.
        vec3 rows = waves(w / vec2(150., 34.) + vec2(time * .011, -time * .014));
        float road = lane * smoothstep(.6, .82, rows.z * .62 + small.z * .4) * smoothstep(.25, .75, fine.z);
        c += mix(shoal, moon, .5) * (road * .62 + lane * .075 * (.5 + swell)) * g.z * (1. - over.a * .6);
        vec2 d = vec2(page.x - pip.x, (page.y - pip.y) / ${DEEP.toFixed(4)});
        float far = length(d) / pool, warm = exp(-far * far * 3.2) * lit;
        vec3 flame = normalize(vec3(pip.x, 46., pip.y / ${DEEP.toFixed(4)}) - at);
        c *= 1. + warm * vec3(1.3, .8, .3);
        c += mix(vec3(.86, .3, .06), vec3(1., .66, .27), warm) * (warm * (.1 + .16 * swell) + warm * .34 * smoothstep(.5, .8, rows.z * .6 + small.z * .4) + exp(-far * far * 1.5) * lit * .3 * pow(max(dot(fleck, normalize(flame + v)), 0.), 120.));
        for (int i = 0; i < ${LAMPS}; i++) {
          if (i >= lamps) break;
          vec4 l = lampAt[i]; vec2 e = vec2(page.x - l.x, (page.y - l.y) * (page.y > l.y ? .8 : 1.5)) / l.z; float near = dot(e, e);
          if (near < 5.) c += lampInk[i] * l.w * exp(-near * 2.4) * (.18 + .62 * swell + .5 * max(0., lean.x + lean.y));
        }
        for (int i = 0; i < ${RINGS}; i++) {
          vec4 k = rings[i]; if (k.w <= 0.) continue;
          float r = length(vec2(page.x - k.x, (page.y - k.y) / ${DEEP.toFixed(4)}) + lean * 3.), goes = fract(time * .32 + k.x * .01);
          if (r < k.z * 2.4) c += vec3(1., .69, .3) * k.w * (exp(-pow((r - k.z) / 2.6, 2.)) * .95 + exp(-pow((r - k.z) / 11., 2.)) * .24 + .1 * smoothstep(k.z, 0., r) + .5 * (1. - goes) * exp(-pow((r - k.z * (1. + 1.1 * goes)) / 2.2, 2.)));
        }
        // Foam: the last wave on the shore, and the ones that run in to it.
        float runs = sin(off * .5 + time * 1.05 + (broad.z - .5) * 9.), edge = smoothstep(4.4, .6, off), row = smoothstep(.72, 1., runs) * exp(-max(off, 0.) / 11.) * step(0., off);
        c = mix(c, foam * mix(.32, .72, g.z), clamp(edge * (.5 + .5 * small.z) + row * .5 * (.3 + small.z), 0., .85));
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`,
  });
  return { mesh: new THREE.Mesh(sheet(w, h), skin), uniforms };
}

/** The night over what the lantern does not reach, with mist drifting through it. Where the beacon's beam has been, none is left. */
export function makeNight(act: number, w: number, h: number, shared: Shared) {
  const ink = SEA[act]!;
  const skin = new THREE.ShaderMaterial({
    uniforms: { ...shared, ripple: { value: rippled() }, night: { value: new THREE.Color(ink.night) }, mist: { value: new THREE.Color(ink.mist) } }, vertexShader: VERTEX, transparent: true, depthTest: false, depthWrite: false,
    fragmentShader: /* glsl */ `
      varying vec3 at; varying vec2 page; uniform sampler2D ripple; uniform vec2 pip; uniform float time, reach; uniform vec4 dawn; uniform vec3 night, mist;
      void main() {
        float d = length(page - pip) / reach;
        float a = texture2D(ripple, page / 900. + vec2(time * .0035, 0.)).b, b = texture2D(ripple, page / 520. - vec2(time * .0052, time * .001)).b;
        float cloud = smoothstep(.42, 1.05, a * .62 + b * .55);
        float dark = .24 * smoothstep(.8, 1.7, d + (a - .5) * .3) + .16 * smoothstep(1.6, 3., d);
        // The beam has gone round as far as dawn.z, from dawn.w: what it has passed is clear.
        vec2 e = page - dawn.xy; float turned = mod(atan(e.y, e.x) - dawn.w, 6.28318);
        float clear = dawn.z <= 0. ? 0. : 1. - smoothstep(dawn.z - .12, dawn.z + .02, turned);
        dark *= 1. - clear; cloud *= 1. - .85 * clear;
        vec3 c = mix(night, mist * .3, cloud * .5 * smoothstep(.5, 1.6, d));
        gl_FragColor = vec4(c, clamp(dark + cloud * .1 * smoothstep(.5, 1.5, d), 0., .8));
        #include <colorspace_fragment>
      }`,
  });
  return new THREE.Mesh(sheet(w, h), skin);
}

/** Every light seen in the air: a soft round of its colour, added to what is behind it. */
export function makeGlows(most: number) {
  const shape = new THREE.InstancedBufferGeometry(), ats = new THREE.InstancedBufferAttribute(new Float32Array(most * 4), 4), inks = new THREE.InstancedBufferAttribute(new Float32Array(most * 3), 3);
  shape.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  shape.setAttribute("place", ats);
  shape.setAttribute("ink", inks);
  shape.instanceCount = 0;
  const skin = new THREE.ShaderMaterial({
    vertexShader: "attribute vec4 place; attribute vec3 ink; varying vec2 u; varying vec3 c; void main() { u = position.xy; c = ink; vec4 p = viewMatrix * vec4(place.xyz, 1.); p.xy += position.xy * place.w; gl_Position = projectionMatrix * p; }",
    fragmentShader: "varying vec2 u; varying vec3 c; void main() { float r = length(u); if (r > 1.) discard; float g = pow(1. - r, 2.6) * .62 + .5 * exp(-r * r * 46.); gl_FragColor = vec4(c * g, 1.);\n#include <colorspace_fragment>\n }",
    transparent: true, blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false,
  });
  const mesh = new THREE.Mesh(shape, skin);
  mesh.frustumCulled = false;
  let n = 0;
  return {
    mesh,
    clear() { n = 0; },
    add(p: { readonly x: number; readonly y: number; readonly z: number }, size: number, color: { readonly r: number; readonly g: number; readonly b: number }, power: number) {
      if (n >= most || power <= 0.004) return;
      ats.setXYZW(n, p.x, p.y, p.z, size);
      inks.setXYZ(n++, color.r * power, color.g * power, color.b * power);
    },
    done() { shape.instanceCount = n; ats.needsUpdate = inks.needsUpdate = true; },
  };
}
