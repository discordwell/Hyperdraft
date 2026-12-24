// Inside the Whale. A long vault over black water, its ribs standing in it two by two like the arches of a nave; the wall
// between them breathes. All that ever shone in the sea and was swallowed for it is stuck there, and still shines a little.

import * as THREE from "three";
import { Clay, dice } from "./paint.ts";
import type { Elsewhere } from "./places.ts";

/** Half as wide as the vault is, how high over the water, and how it bends away as it goes back. */
const WIDE = 6.9, HIGH = 5.5, BEND = 0.0052;
const bend = (z: number): number => BEND * z * z;
/** Where its ribs stand, nearest first. */
const RIBS = [-1.7, -4.3, -7.4, -11, -15.2, -20.2, -26, -33] as const;
const BREATH = "(1. + .014 * sin(clock * .9 + z * .22))";

const VAULT = /* glsl */ `
  varying vec2 point;
  uniform vec3 eye;
  uniform float clock, ground, dark, ribs[${RIBS.length}];
  uniform vec4 lamp[2];
  uniform vec3 lampColor[2];
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y); }
  // The wall's own height, in folds that run from the throat to the tail and are gathered at each rib.
  float folds(float a, float z) {
    float w = noise(vec2(a * 2.6, z * .32)) * 2.2 + noise(vec2(a * 7., z * .9)) * .55;
    float f = abs(sin(a * 13. + w * 1.5 + .25 * sin(z * .7 + clock * .35)));
    return pow(f, .65) + .3 * noise(vec2(a * 30., z * 3.4));
  }
  void main() {
    vec3 way = vec3((point - eye.xy) / eye.z, -1.);
    float s = 9., z = -4., R = ${WIDE.toFixed(1)}, H = ${HIGH.toFixed(1)}, cx = 0.;
    for (int i = 0; i < 4; i++) {
      z = eye.z - s; float k = ${BREATH}; cx = ${BEND} * z * z; R = ${WIDE.toFixed(1)} * k; H = ${HIGH.toFixed(1)} * k;
      vec2 o = vec2((eye.x - cx) / R, (eye.y - ground) / H), d = way.xy / vec2(R, H);
      float a = dot(d, d) + 1e-5, b = dot(o, d), c = dot(o, o) - 1.;
      s = min(90., (-b + sqrt(max(b * b - a * c, 0.))) / a);
    }
    vec3 p = eye + way * s;
    z = p.z;
    vec2 round = vec2((p.x - cx) / R, (p.y - ground) / H);
    float a = atan(round.y, round.x), e = .012;
    float h = folds(a, z), ha = folds(a + e, z) - h, hz = folds(a, z + .09) - h;
    vec3 n = normalize(vec3(-round.x / R, -round.y / H, 0.)), t = normalize(vec3(-n.y, n.x, 0.));
    n = normalize(n - t * ha * 3.4 - vec3(0., 0., 1.) * hz * 1.3);
    // Drawn in where a rib stands against it.
    float gather = 0.;
    for (int i = 0; i < ${RIBS.length}; i++) gather += exp(-pow((z - ribs[i]) / (.55 + .03 * abs(z)), 2.));
    vec3 skin = mix(vec3(.018, .016, .062), vec3(.095, .062, .185), clamp(h * .75, 0., 1.)) * (1. - .55 * min(1., gather));
    vec3 c = skin * (.10 + .16 * max(0., n.y * .4 + .6)) * vec3(.62, .85, 1.5);
    vec3 shine = vec3(0.);
    float near = 0.;
    for (int i = 0; i < 2; i++) {
      vec3 to = lamp[i].xyz - p; float d2 = dot(to, to), fall = lamp[i].w / (1. + d2 * .12);
      vec3 l = to * inversesqrt(d2);
      float wet = pow(max(dot(reflect(-l, n), normalize(eye - p)), 0.), 26.);
      c += lampColor[i] * fall * (skin * 1.9 * max(dot(n, l), 0.) + vec3(.16) * wet * (.4 + h));
      near += fall;
    }
    // What shone, and was swallowed: a coin, a bottle, a star that fell in the sea.
    vec2 cell = vec2(a * 15., z * 1.05), id = floor(cell);
    float luck = hash(id + 3.);
    if (luck > .80 && a > .10 && a < 3.04) {
      vec2 in_ = fract(cell) - (.25 + .5 * vec2(hash(id + 7.), hash(id + 13.)));
      vec2 far = in_ * vec2(R / 15., .95);
      float r = length(far) / (.018 + .034 * hash(id + 21.));
      float wink = .55 + .45 * sin(clock * (.5 + luck) + luck * 90.);
      vec3 tint = luck > .955 ? vec3(1., .74, .36) : luck > .88 ? vec3(.52, .8, 1.) : vec3(.55, .95, .86);
      vec2 g = abs(far) / .11;
      shine = tint * wink * (exp(-r * r) * 1.1 + .16 * exp(-r * .55) + .22 * exp(-g.x * 7. - g.y * .9) + .22 * exp(-g.y * 7. - g.x * .9)) * (.42 + 1.1 * min(1., near));
    }
    float deep = exp(-max(0., s - 6.) * .07);
    c = c * deep + shine * deep;
    // The throat's end: a little of the sea's own light, a long way off.
    c += vec3(.010, .020, .045) * smoothstep(16., 70., s) * (.8 + .2 * sin(clock * .9));
    c *= 1. - .9 * dark;
    gl_FragColor = vec4(c, 1.);
    #include <colorspace_fragment>
    gl_FragColor.rgb += (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - .5) / 200.;
  }`;

/** The mouth, shut over everything from above and below; and then only as much to be seen as the lantern shows. */
const GATE = /* glsl */ `
  varying vec2 at;
  uniform float way, clock;
  uniform vec2 lamp;
  float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }
  void main() {
    float shut = min(1., way), open = max(0., way - 1.);
    vec2 o = at - lamp; float d = length(o);
    float line = lamp.y + .32 + .10 * at.x - .035 * at.x * at.x;
    float slat = floor(at.x * 9.), reach = .16 + .34 * hash(slat) + .1 * sin(at.x * 2.);
    float in_ = abs(fract(at.x * 9.) - .5);
    float top = mix(3.4, line + .05, shut), low = mix(-4.2, line - .05, shut * shut);
    float comb = top - reach * (1. - 1.6 * in_ * in_), hung = smoothstep(-.03, .03, at.y - comb) * step(in_, .46) + smoothstep(-.02, .06, at.y - top);
    float under = smoothstep(.05, -.05, at.y - low);
    float black = clamp(max(hung, under), 0., 1.);
    // By the lantern's light: the slats of its upper jaw, and the folds of the lower.
    float lit = exp(-d * .75) * (1. - open);
    vec3 c = vec3(.40, .29, .15) * lit * (.10 + .5 * (1. - 2. * in_)) * exp(-max(0., at.y - comb) * 1.3) * step(comb, at.y);
    c += vec3(.20, .17, .30) * lit * pow(abs(sin(at.x * 1.1 + (at.y - low) * 5.)), 3.) * .35 * exp(-max(0., low - at.y) * 1.1) * under;
    // All that is left at the darkest is the flame; within, its circle grows until all is seen that can be.
    float gone = smoothstep(.82, 1., shut), r = mix(.16, 9.5, pow(open, 2.2));
    black = max(black, gone * step(.0001, 1. - open));
    float circle = 1. - smoothstep(r * .55, r * 1.5 + .16, d);
    c *= 1. - gone;
    black *= 1. - circle * gone;
    gl_FragColor = vec4(c, black);
    #include <colorspace_fragment>
  }`;

const bone = ["#6d7896", "#626d8c", "#586381"] as const;

/** One rib from its foot in the water up the wall to the spine: thick at the foot, flat, a groove down it. */
function rib(side: number, z: number, thick: number): THREE.BufferGeometry {
  const rows = 26, round = 9, points: number[] = [], index: number[] = [], top = Math.PI / 2 - 0.1;
  for (let i = 0; i <= rows; i++) {
    const u = i / rows, a = -0.16 + (top + 0.16) * u, r = thick * (1.25 - 0.62 * u + 0.5 * Math.exp(-((u / 0.09) ** 2)));
    const x = side * WIDE * 0.965 * Math.cos(a), y = HIGH * 0.965 * Math.sin(a), nx = (side * Math.cos(a)) / WIDE, ny = Math.sin(a) / HIGH, n = Math.hypot(nx, ny), lean = -0.55 * Math.sin(u * Math.PI);
    for (let k = 0; k < round; k++) {
      const b = (k / round) * Math.PI * 2, out = r * 0.8 * Math.cos(b), along = r * 1.25 * Math.sin(b);
      points.push(x + (nx / n) * out + bend(z), y + (ny / n) * out, z + lean + along);
      if (i > 0) { const here = i * round + k, next = i * round + ((k + 1) % round); index.push(here - round, here, next, here - round, next, next - round); }
    }
  }
  if (side < 0) for (let i = 0; i < index.length; i += 3) [index[i], index[i + 1]] = [index[i + 1]!, index[i]!];
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

export function makeBelly(): Elsewhere {
  const roll = dice(907), root = new THREE.Group(), clay = new Clay();
  RIBS.forEach((z, i) => {
    const thick = 0.3 + 0.03 * (i % 3), cx = bend(z);
    for (const side of [-1, 1]) {
      clay.add(rib(side, z, thick), bone[i % 3]!);
      // The wall drawn up round its foot, and what has washed against it.
      for (let k = 0; k < 4; k++) clay.rock(k % 2 ? "#2c1d3c" : "#38244a", cx + side * (WIDE - 0.25 - 0.55 * roll()), 0.02, z + (roll() - 0.5) * 1.5, 0.55 + 0.4 * roll(), 0.2 + 0.32 * roll(), 0.6, roll);
    }
    // The spine over them, a knuckle for each pair.
    clay.rock(bone[(i + 1) % 3]!, cx, HIGH * 1.01, z, 0.8, 0.4, 0.62, roll);
    for (let k = 1; k < 3; k++) clay.rock("#434c68", cx, HIGH * 1.03, z - k * 0.95, 0.5, 0.3, 0.42, roll);
  });
  // A boat that was carrying a light, and a buoy that was one.
  const wood = "#4a3f4c", iron = "#39425a", hull = new THREE.Group(), boat = new Clay();
  for (let i = 0; i < 7; i++) {
    const u = i / 6, w = 0.62 * Math.sin(0.35 + u * 2.4), x = -1.5 + 3 * u;
    boat.bar(wood, [x, 0.5, w], [x, -0.16, w * 0.62], 0.05).bar(wood, [x, 0.5, -w], [x, -0.16, -w * 0.62], 0.05).bar(wood, [x, -0.16, -w * 0.62], [x, -0.16, w * 0.62], 0.05);
    if (i > 0) { const v = (i - 1) / 6, q = 0.62 * Math.sin(0.35 + v * 2.4), y = x - 0.5; for (const [h, k] of [[0.5, 1], [0.3, 0.9], [0.1, 0.78], [-0.1, 0.66]] as const) for (const s of [-1, 1]) if (!(s > 0 && i === 4 && h > 0)) boat.bar(h === 0.5 ? "#6a5a5e" : wood, [y, h, s * q * k], [x, h, s * w * k], h === 0.5 ? 0.06 : 0.085, 4); }
  }
  boat.bar(wood, [0.3, -0.1, 0], [0.55, 2.5, 0.1], 0.055).bar(wood, [0.45, 1.9, -0.55], [0.5, 2.0, 0.7], 0.035);
  hull.add(boat.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0.03 })));
  hull.position.set(-1.35, 0.02, -5.6);
  hull.rotation.set(0.16, 0.5, 0.2);
  const float = new THREE.Group(), buoy = new Clay();
  buoy.add(new THREE.LatheGeometry(([[0, -0.4], [0.5, -0.3], [0.62, 0.02], [0.52, 0.22], [0.2, 0.32]] as const).map(([r, h]) => new THREE.Vector2(r, h)), 14), "#5d3444");
  for (let k = 0; k < 4; k++) { const a = (k / 4) * Math.PI * 2 + 0.4; buoy.bar(iron, [0.42 * Math.sin(a), 0.22, 0.42 * Math.cos(a)], [0.13 * Math.sin(a), 1.35, 0.13 * Math.cos(a)], 0.032); }
  buoy.add(new THREE.TorusGeometry(0.27, 0.025, 5, 16).rotateX(Math.PI / 2).translate(0, 0.8, 0), iron).post(iron, 0, 1.3, 0, 0.2, 0.2, 0.06, 10).add(new THREE.ConeGeometry(0.2, 0.2, 10).translate(0, 1.66, 0), iron);
  float.add(buoy.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, metalness: 0.15 })), new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 9).translate(0, 1.46, 0), new THREE.MeshBasicMaterial({ color: "#5f93a6" })));
  float.position.set(2.05, 0, -9.4);
  const bones = clay.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0.03, side: THREE.DoubleSide }));
  root.add(bones, hull, float);
  const cool = new THREE.HemisphereLight("#8ea6e0", "#0a0716", 0.34), glows = [0, 1].map(() => { const l = new THREE.PointLight("#ffffff", 0, 0, 1.25); root.add(l); return l; });
  root.add(cool);

  const shared = { eye: { value: new THREE.Vector3() }, clock: { value: 0 } };
  const back = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: { ...shared, span: { value: 4 }, ground: { value: -1 }, dark: { value: 0 }, ribs: { value: [...RIBS] }, lamp: { value: [new THREE.Vector4(), new THREE.Vector4()] }, lampColor: { value: [new THREE.Color(), new THREE.Color()] } },
    vertexShader: "varying vec2 point; uniform float span; void main() { point = vec2(position.x * span, position.y * 2.5); gl_Position = vec4(position.xy, 1., 1.); }",
    fragmentShader: VAULT, depthWrite: false, depthFunc: THREE.LessEqualDepth,
  }));
  back.frustumCulled = false;
  back.renderOrder = 20;
  const gate = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: { way: { value: 0 }, lamp: { value: new THREE.Vector2() }, span: { value: 4 }, clock: shared.clock },
    vertexShader: "varying vec2 at; uniform float span; void main() { at = vec2(position.x * span, position.y * 2.5); gl_Position = vec4(position.xy, 0., 1.); }",
    fragmentShader: GATE, transparent: true, depthTest: false, depthWrite: false,
  }));
  gate.frustumCulled = false;
  gate.renderOrder = 1000;

  return {
    // No sky: what the water gives back is the wall's own dark, and a little cold light from the throat.
    skies: { zenith: "#0b0818", upper: "#161130", haze: "#1d2146", moon: "#7f9ee0", at: [-1.3, 1.6], size: 0.01, shine: 0.42, deep: "#05040d", swell: 0.05, stars: 0, band: 0, cloud: [2, 3], fog: 0.5, shore: [0, 1] },
    root, back, gate, air: [7, 44],
    pass(way, half, lamp, time) {
      gate.visible = way > 0 && way < 2;
      const u = gate.material.uniforms;
      u["way"]!.value = way;
      u["span"]!.value = half;
      u["clock"]!.value = time;
      if (lamp !== null) u["lamp"]!.value.set(lamp.x, lamp.y);
    },
    set({ time, half, ground, eye, lights, dark }) {
      const u = back.material.uniforms;
      u["span"]!.value = half;
      u["ground"]!.value = ground;
      u["dark"]!.value = dark;
      shared.clock.value = time;
      shared.eye.value.copy(eye);
      for (const i of [0, 1]) {
        const l = lights[i], w = l === undefined ? 0 : l.power * Math.min(1.6, 0.5 + 0.35 * l.reach);
        (u["lamp"]!.value as THREE.Vector4[])[i]!.set(l?.x ?? 0, l?.y ?? 0, l?.z ?? 0, w);
        if (l !== undefined) (u["lampColor"]!.value as THREE.Color[])[i]!.copy(l.color);
        const g = glows[i]!;
        g.intensity = 9 * w;
        if (l !== undefined) { g.position.set(l.x, l.y - ground, l.z); g.color.copy(l.color); }
      }
      cool.intensity = 0.34 * (1 - 0.9 * dark);
      bones.scale.set(1 + 0.012 * Math.sin(time * 0.9), 1 + 0.012 * Math.sin(time * 0.9), 1);
      hull.position.y = 0.02 + 0.05 * Math.sin(time * 0.8);
      hull.rotation.z = 0.2 + 0.03 * Math.sin(time * 0.62 + 1);
      float.position.y = 0.04 * Math.sin(time * 1.1);
      float.rotation.z = 0.16 + 0.07 * Math.sin(time * 0.7);
    },
  };
}
