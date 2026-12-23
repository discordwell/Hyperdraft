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
  // A number from 0 to 1 that wanders over the plane, and which way it climbs: one look, where asking its neighbours takes three.
  vec3 wander(vec2 p) {
    vec2 i = floor(p), f = fract(p), u = f * f * f * (f * (f * 6. - 15.) + 10.), du = 30. * f * f * (f * (f - 2.) + 1.);
    float a = hash(i), b = hash(i + vec2(1., 0.)) - a, c = hash(i + vec2(0., 1.)) - a, d = hash(i + vec2(1., 1.)) - a - b - c;
    return vec3(a + b * u.x + c * u.y + d * u.x * u.y, du * (vec2(b, c) + d * u.yx));
  }
  // How thick it is at a place (x) and which way its heads lean there (yz): a long low heap that rolls.
  vec3 bank(vec2 p, float far) {
    float steep = mix(1., 1.35, stands), rough = mix(1.5, 1.15, stands);
    vec2 r = vec2(mix(92., 112., stands), mix(13., 70., stands)), e = (p - vec2(2., mix(-40., -8., stands))) / r;
    float off = length(e);
    if ((1. - off) * steep + .42 * rough < 0.) return vec3(0.);
    mat2 turn = mat2(1.68, 1.26, -1.26, 1.68);
    vec2 q = p * .028 + vec2(clock * (.05 + .03 * far) + far * 7., -clock * .035);
    vec3 w = wander(q); float n = w.x * .5; vec2 up = w.yz * .5;
    q = turn * q + 3.; w = wander(q); n += w.x * .27; up += w.yz * turn * .27;
    q = turn * q - clock * .06; w = wander(q); n += w.x * .15; up += w.yz * turn * turn * .04;
    // The finest heads show at its edge alone: lit, they would make wool of it.
    n += far < .5 ? wander(turn * q).x * .08 : .04;
    up *= .028;
    float x = clamp(((1. - off) * steep + (n - .5) * rough) * 2., 0., 1.);
    vec2 lean = 48. * x * (1. - x) * (rough * up - steep * e / (r * max(off, .01))) + 8.8 * up;
    return vec3(x * x * (3. - 2. * x) * smoothstep(-50., -38., p.y), lean);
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
        vec3 thick = bank(at.xy, far);
        float here = thick.x;
        vec2 lean = thick.yz;
        if (here < .004) discard;
        float through = 1.;
        vec3 burning = vec3(0.);
        if (far < .5) for (int i = 0; i < 3; i++) { float d = length((at.xy - burns[i].xy) / burns[i].z); through *= 1. - .8 * burns[i].w * exp(-d * d); burning += vec3(.8, .92, 1.) * burns[i].w * exp(-d * 1.5); }
        diffuseColor.a = clamp(here * (far > .5 ? .7 : mix(.8, .965, stands)) * through, 0., 1.) * (1. - torn);
`)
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
    /** `burst`: 0 to 1, how far it has come out of the bank. `torn`: how thin that is. */
    set({ time, light, burst, hit, torn }: { readonly time: number; readonly light: number; readonly burst: number; readonly hit: number; readonly torn: number }) {
      hung.rotation.set(-kit.body.rotation.x, -kit.body.rotation.y, -kit.body.rotation.z);
      hung.position.set(-kit.body.position.x * 0.8, -kit.body.position.y, 0);
      uniforms.clock.value = time;
      uniforms.stands.value = standsAt(light) * (1 - 0.62 * ramp(burst, 0, 1)) * (1 - 0.16 * hit);
      uniforms.torn.value = torn;
      lamps.forEach((lamp, i) => {
        lamp.updateWorldMatrix(true, false);
        hung.updateWorldMatrix(true, false);
        hung.worldToLocal(lamp.getWorldPosition(p));
        uniforms.burns.value[i]!.set(p.x, p.y - (i === 2 ? 7 : 0), i === 2 ? 11 : 12, clamp(kit.lamps[1] ?? 1));
      });
    },
  };
}
