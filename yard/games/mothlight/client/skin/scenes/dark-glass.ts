// A big glass jar with a tin lid and a wire to hang it by, seen from close to. What stands behind it is seen through it a
// second time, small, and drawn together along its sides, where the glass turns away.

import * as THREE from "three";
import { LIGHT } from "../night.ts";
import type { Light } from "./cove-stuff.ts";
import { Heap, PI, cos, mix, sin, times } from "./cove-stuff.ts";
import type { Stuff, V3 } from "./cove-stuff.ts";

/** From its foot to its mouth, as radius and height; the lid is over that, and its middle is at the height 0. */
const SHAPE: readonly (readonly [number, number])[] = [[0, -0.3], [0.12, -0.3], [0.165, -0.293], [0.195, -0.268], [0.212, -0.22], [0.224, -0.14], [0.23, -0.04], [0.228, 0.05], [0.217, 0.13], [0.194, 0.19], [0.162, 0.228], [0.146, 0.25], [0.144, 0.3]];
/** How high over its middle the wire is held. */
export const JAR = { hook: 0.47 } as const;

const line = new THREE.CatmullRomCurve3(SHAPE.map(([r, y]) => new THREE.Vector3(r, y, 0)), false, "centripetal");
const PROFILE = Array.from({ length: 41 }, (_, i) => { const p = line.getPoint(i / 40); return new THREE.Vector2(Math.max(0, p.x), p.y); });

const HEAD = /* glsl */ `uniform vec3 lampAt, warmth, hand, moon, moonWay; uniform float power, clock; varying vec3 p, n; varying vec4 lampSeen;`;
/** The harbour as a curved glass has it: small, bent, its lamps in a row. */
const HARBOUR = /* glsl */ `
  float h1(float x) { return fract(sin(x * 91.7) * 4375.5); }
  vec3 harbour(vec3 d) { float up = d.y, a = atan(d.x, d.z) * 9.; vec3 c = mix(vec3(.10, .30, .34), vec3(.012, .035, .085), smoothstep(.0, .55, up)); c = mix(c, vec3(.006, .022, .036), smoothstep(.02, -.03, up)); c += vec3(.05, .13, .15) * exp(-up * up * 260.);
    float id = floor(a), lit = step(.45, h1(id)), y = .035 + .05 * h1(id + 7.); vec2 q = vec2((fract(a) - .5) / 9., up - y); float lamp = smoothstep(.022, .008, length(q * vec2(1., 1.))) * lit, road = smoothstep(.016, .0, abs(q.x)) * smoothstep(-.42, -.02, up) * step(up, 0.) * lit * (.5 + .5 * sin(up * 120. + clock * 2. + id));
    return c + vec3(1., .62, .26) * (lamp * 1.1 + road * .32); }`;

export type Jar = { readonly root: THREE.Group; readonly lid: THREE.Group; /** The wire it hangs by, about its two ears. */ readonly bail: THREE.Group };
/** `hand`: his own lantern, the other light on it. */
export function glassJar(l: Light, stuff: THREE.Material, hand: THREE.IUniform<THREE.Vector3>): Jar {
  const root = new THREE.Group(), lid = new THREE.Group(), shape = new THREE.LatheGeometry(PROFILE, 96), behind = { value: new THREE.FramebufferTexture(4, 4) }, pixels = { value: new THREE.Vector2(4, 4) }, lies = { value: new THREE.Vector4(0, 0, 1, 1) };
  const uniforms = { lampAt: l.lamp, warmth: l.warm, moon: l.moon, moonWay: l.moonWay, power: l.power, clock: l.clock, hand, behind, pixels, lies };
  const vertexShader = `${HEAD} void main() { vec4 w = modelMatrix * vec4(position, 1.); p = w.xyz; n = mat3(modelMatrix) * normal; lampSeen = projectionMatrix * viewMatrix * vec4(lampAt, 1.); gl_Position = projectionMatrix * viewMatrix * w; }`;
  // Its far side has what is behind it: small, and bent the more the nearer to its sides, where thick glass is green.
  const back = new THREE.Mesh(shape, new THREE.ShaderMaterial({ uniforms, vertexShader, side: THREE.BackSide, transparent: true, depthWrite: false,
    fragmentShader: `${HEAD} uniform sampler2D behind; uniform vec2 pixels; uniform vec4 lies; void main() {
      vec3 v = normalize(cameraPosition - p), m = -normalize(n), to = lampAt - p; float d2 = dot(to, to), rim = pow(1. - abs(dot(m, v)), 2.2); to = normalize(to);
      vec2 o = (gl_FragCoord.xy - lies.xy) / lies.zw; float r2 = clamp(dot(o, o), 0., 1.4); vec2 far = o * (1.25 + 1.1 * r2 * r2 * r2);
      // Not the lid over it, only what is behind.
      if (far.y > 0.) far.y = .84 * (1. - exp(-far.y * 1.3)); vec2 from = lies.xy + far * lies.zw, lit = ((lampSeen.xy / lampSeen.w * .5 + .5) * pixels - gl_FragCoord.xy) / lies.z;
      vec3 c = texture2D(behind, clamp(from / pixels, .002, .998)).rgb; float thick = smoothstep(.35, 1.1, r2), near_ = dot(lit, lit); c *= mix(vec3(.93, 1., .98), vec3(.45, .78, .74), thick) * (1. - .85 * min(1., power * 2.) * exp(-near_ * .8));
      vec3 add = vec3(1., .40, .07) * power * (.62 * exp(-near_ * 7.) + .36 * exp(-near_ * 1.3)) + warmth * power * (.003 / (.03 + d2) + pow(max(0., dot(reflect(-v, m), to)), 40.) * .5) + vec3(.03, .09, .10) * rim * .25;
      gl_FragColor = vec4(add, 1.);
      #include <colorspace_fragment>
      gl_FragColor.rgb = 1. - (1. - min(vec3(1.), c)) * (1. - min(vec3(1.), gl_FragColor.rgb));
    }` }));
  // And its near side what shines on it.
  const front = new THREE.Mesh(shape, new THREE.ShaderMaterial({ uniforms, vertexShader, ...LIGHT,
    fragmentShader: `${HEAD} ${HARBOUR} void main() {
      vec3 v = normalize(cameraPosition - p), m = normalize(n), r = reflect(-v, m); float rim = 1. - max(0., dot(m, v)), thick = smoothstep(.45, 1., rim);
      vec3 add = harbour(r) * (.05 + .55 * pow(rim, 2.4));
      vec3 a = lampAt - p, b = hand - p; float da = dot(a, a), db = dot(b, b); b = normalize(b);
      add += warmth * power * (.0012 / (.010 + da) + .035 * thick * thick / (.1 + da));
      add += warmth * (pow(max(0., dot(r, b)), 240.) * 2.4 + pow(max(0., dot(r, b)), 16.) * .10 / (.4 + db));
      add += moon * pow(max(0., dot(r, normalize(moonWay))), 60.) * .5 + vec3(.10, .22, .24) * pow(rim, 5.) * .45;
      gl_FragColor = vec4(add, 1.);
      #include <colorspace_fragment>
    }` }));
  const middle = new THREE.Vector3(), side = new THREE.Vector3();
  // What has been drawn so far, which is all that is behind it: who is in it is drawn after its far side.
  back.onBeforeRender = (renderer, _scene, camera) => {
    if (renderer.getRenderTarget() !== null) return;
    renderer.getDrawingBufferSize(pixels.value);
    const { x, y } = pixels.value, had = behind.value, seen = (v: THREE.Vector3): THREE.Vector3 => { v.project(camera); return v.set((v.x * 0.5 + 0.5) * x, (v.y * 0.5 + 0.5) * y, 0); };
    if (had.image.width !== x || had.image.height !== y) { had.dispose(); behind.value = new THREE.FramebufferTexture(x, y); behind.value.minFilter = behind.value.magFilter = THREE.LinearFilter; }
    renderer.copyFramebufferToTexture(behind.value);
    root.getWorldPosition(middle);
    side.set(1, 0, 0).applyQuaternion(camera.quaternion).multiplyScalar(0.23 * root.scale.x).add(middle);
    seen(middle); seen(side);
    const wide = middle.distanceTo(side);
    lies.value.set(middle.x, middle.y - 0.1 * wide, wide, wide * 1.15);
  };
  back.material.addEventListener("dispose", () => behind.value.dispose());
  back.renderOrder = 63; front.renderOrder = 66;
  const tin: Stuff = { color: "#8d8790", rough: 0.42, metal: 0.8 }, wire: Stuff = { color: "#6d6872", rough: 0.4, metal: 0.8 }, cap = new Heap(), wires = new Heap();
  cap.turned(tin, [[0, 0.312], [0.12, 0.312], [0.128, 0.318], [0.15, 0.318], [0.16, 0.31], [0.163, 0.3], [0.163, 0.262], [0.168, 0.256], [0.163, 0.25]], 0, 0, 0, 48);
  times(40, (i) => { const a = (i / 40) * 2 * PI; cap.limb(tin, [[0.164 * cos(a), 0.268, 0.164 * sin(a)], [0.164 * cos(a), 0.3, 0.164 * sin(a)]], 0.004, 1, 5); });
  // Somebody punched holes in it, for air.
  for (const [r, n] of [[0.0, 1], [0.05, 6], [0.1, 11]] as const) times(n, (i) => { const a = (i / n) * 2 * PI + r * 9; cap.ball({ color: "#060508", rough: 1 }, [r * cos(a), 0.3125, r * sin(a)], 0.0075, 0.0022, 0.0075, 8); });
  const about = (r: number, y: number, wave = 0): V3[] => Array.from({ length: 33 }, (_, i): V3 => { const a = (i / 32) * 2 * PI; return [r * cos(a), y + wave * sin(a * 2), r * sin(a)]; });
  wires.limb(wire, about(0.152, 0.236, 0.003), 0.006, 64, 6).limb(wire, about(0.153, 0.225, -0.003), 0.006, 64, 6);
  for (const s of [-1, 1]) times(4, (i) => wires.add(new THREE.TorusGeometry(0.014, 0.0045, 6, 14).rotateY(PI / 2).translate(s * (0.158 + 0.007 * i), 0.232, 0), wire));
  const loop = new Heap(), bail = new THREE.Group();
  loop.limb(wire, Array.from({ length: 25 }, (_, i): V3 => { const a = mix(0, PI, i / 24); return [0.185 * cos(a) * (1 + 0.1 * sin(a * 2) ** 2), (JAR.hook - 0.232) * sin(a) ** 0.85, 0]; }), 0.0065, 60, 7);
  bail.position.y = 0.232;
  bail.add(loop.mesh(stuff));
  lid.add(cap.mesh(stuff));
  root.add(back, front, lid, bail, wires.mesh(stuff));
  return { root, lid, bail };
}
