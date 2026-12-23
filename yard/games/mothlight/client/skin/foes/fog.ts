// A bank of fog that lies round one foe: low on the water while you hold light enough, over all of it when you do not. Two
// sheets of the same bank, one behind the foe and one before it, lit by what lights the scene; a lamp or an eye behind it
// burns a hole in it.

import * as THREE from "three";
import type { Kit } from "./kit.ts";
import { clamp, mix, ramp } from "./kit.ts";

/** Where the two sheets hang, how wide the bank is, and between what heights it can stand, in the body's units. */
const SHEETS = [-60, 60] as const, WIDE = 122, LOW = -54, HIGH = 68;
/** How far the bank stands by the energy you hold: 0 on the water, 1 over all of it. */
const STANDS = [1, 0.94, 0.27, 0.12, 0.05] as const;
export const standsAt = (light: number): number => { const k = clamp(light, 0, STANDS.length - 1), i = Math.min(STANDS.length - 2, Math.floor(k)); return mix(STANDS[i]!, STANDS[i + 1]!, k - i); };

const SHAPE = /* glsl */ `
  uniform float clock, stands, torn; uniform vec4 burns[3];
  varying vec3 at;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.);
    return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y); }
  // How thick it is at a place, and how far its heads swell toward us there: a long low heap that rolls.
  vec2 bank(vec2 p, float far) {
    vec2 q = p * .028 + vec2(clock * (.05 + .03 * far) + far * 7., -clock * .035);
    mat2 turn = mat2(.8, .6, -.6, .8);
    float n = noise(q) * .5; q = turn * q * 2.1 + 3.; n += noise(q) * .27; q = turn * q * 2.1 - clock * .06; n += noise(q) * .15; n += noise(turn * q * 2.2) * .08;
    vec2 e = (p - vec2(2., mix(-40., -8., stands))) / vec2(mix(92., 112., stands), mix(13., 70., stands));
    float in_ = 1. - length(e);
    return vec2(smoothstep(0., .5, in_ * mix(1., 1.35, stands) + (n - .5) * mix(1.5, 1.15, stands)) * smoothstep(-50., -38., p.y), n);
  }`;

export function fogBank(kit: Kit, lamps: readonly THREE.Object3D[]) {
  const uniforms = { clock: { value: 0 }, stands: { value: 0 }, torn: { value: 0 }, burns: { value: [0, 1, 2].map(() => new THREE.Vector4()) } };
  const material = new THREE.MeshLambertMaterial({ color: "#8fb8d2", transparent: true, depthWrite: false, side: THREE.DoubleSide });
  material.customProgramCacheKey = () => "foe-fog";
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = `varying vec3 at;\n${shader.vertexShader}`.replace("#include <begin_vertex>", "#include <begin_vertex>\nat = position;");
    shader.fragmentShader = `${SHAPE}\n${shader.fragmentShader}`
      .replace("#include <color_fragment>", `
        float far = step(at.z, 0.);
        vec2 thick = bank(at.xy, far), aside = bank(at.xy + vec2(4., 0.), far), above = bank(at.xy + vec2(0., 4.), far);
        float here = thick.x;
        vec2 lean = vec2(aside.x, above.x) - thick.x + 2.2 * (vec2(aside.y, above.y) - thick.y);
        float through = 1.;
        vec3 burning = vec3(0.);
        if (far < .5) for (int i = 0; i < 3; i++) { float d = length((at.xy - burns[i].xy) / burns[i].z); through *= 1. - .8 * burns[i].w * exp(-d * d); burning += vec3(.8, .92, 1.) * burns[i].w * exp(-d * 1.5); }
        diffuseColor.a = clamp(here * (far > .5 ? .7 : mix(.8, .965, stands)) * through, 0., 1.) * (1. - torn);
        if (diffuseColor.a < .004) discard;`)
      // Its heads round off toward the sky, where the moon is, and toward the lantern.
      .replace("#include <normal_fragment_maps>", "normal = normalize(vec3(-lean.x * 2.6, -lean.y * 3.4 + .25, .55));")
      .replace("#include <opaque_fragment>", `
        // It keeps the night's blue whatever lights it.
        float lit = mix(.2, dot(outgoingLight, vec3(.3, .5, .2)), .72);
        outgoingLight = mix(outgoingLight, lit * vec3(.52, .94, 1.5), .88) + burning * .1 * step(far, .5);
        #include <opaque_fragment>`);
  };
  // Left out where the body is measured, and never a quarter turned with it.
  const hung = kit.reach(kit.body, 0, 0, 0), sheets = new THREE.BufferGeometry();
  const corners = SHEETS.flatMap((z) => [[-WIDE, LOW, z], [WIDE, LOW, z], [WIDE, HIGH, z], [-WIDE, HIGH, z]]).flat();
  sheets.setAttribute("position", new THREE.Float32BufferAttribute(corners, 3));
  sheets.setAttribute("normal", new THREE.Float32BufferAttribute(Array.from({ length: 8 }, () => [0, 0, 1]).flat(), 3));
  sheets.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]);
  const mesh = new THREE.Mesh(sheets, material);
  hung.add(mesh);
  const p = new THREE.Vector3();
  return {
    /** `burst`: 0 to 1, how far it has come out of the bank. */
    set({ time, light, burst, hit, fallen }: { readonly time: number; readonly light: number; readonly burst: number; readonly hit: number; readonly fallen: number }) {
      hung.rotation.set(-kit.body.rotation.x, -kit.body.rotation.y, -kit.body.rotation.z);
      hung.position.set(-kit.body.position.x * 0.8, -kit.body.position.y, 0);
      uniforms.clock.value = time;
      uniforms.stands.value = standsAt(light) * (1 - 0.62 * ramp(burst, 0, 1)) * (1 - 0.16 * hit);
      uniforms.torn.value = 0.9 * fallen;
      lamps.forEach((lamp, i) => {
        lamp.updateWorldMatrix(true, false);
        hung.updateWorldMatrix(true, false);
        hung.worldToLocal(lamp.getWorldPosition(p));
        uniforms.burns.value[i]!.set(p.x, p.y - (i === 2 ? 7 : 0), i === 2 ? 11 : 12, clamp(kit.lamps[1] ?? 1));
      });
    },
  };
}
