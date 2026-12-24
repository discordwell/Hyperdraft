// The Last Keeper: the top of a lighthouse from within. Its great lens is dead, and before it he stands asleep on his
// stick, a very old moth in his own worn wings, beside the one small lamp he has kept alight.

import * as THREE from "three";
import { LIGHT } from "../night.ts";
import type { Pose, V3 } from "../poses.ts";
import { POSES } from "../poses.ts";
import { Heap, PI, TAU, abs, clamp, cos, max, min, mix, ramp, sin, sqrt, times } from "./cove-stuff.ts";
import type { Stuff } from "./cove-stuff.ts";
import { FLAME_DOWN, THINGS, lantern, lanternGlass } from "./cove-things.ts";
import type { Making, Scene } from "./scene.ts";

/** The floor over the sea; the middle of the round room, and how far its glass is from there. */
const FLOOR = 4.6, ROOM = { x: 0.2, z: -0.6, r: 3.5 } as const;
/** The lens: its middle and its radius; his lamp's flame; and where he stands. */
const LENS: V3 = [-0.02, FLOOR + 1.62, -1.5], GLASS = 1.16, LAMP: V3 = [0.62, FLOOR + 0.98, 0.34], HE: V3 = [-0.72, FLOOR, 0.12];
const list = <T>(n: number, make: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => make(i));
const iron = THINGS.iron, brass = THINGS.brass;

/** Round the room at `a`, 0 straight behind the lens, right above 0; to the right, where the boards hang, it goes wide. */
const round = (a: number, y: number, out = 0): V3 => [ROOM.x + (ROOM.r + out) * sin(a) * (1 + 1.2 * ramp(a, 0.55, 1.55)), FLOOR + y, ROOM.z - (ROOM.r + out) * cos(a)];
function room({ near, put, stuff }: Making): void {
  const heap = new Heap(), cast: Stuff = { color: "#3b3447", rough: 0.55, metal: 0.5 }, wood: Stuff = { color: "#6b4a3c", under: "#2c1a18", of: "wood", rough: 0.62 };
  // The low wall it stands on, panelled, its sill, and what holds the glass: upright bars, two rings, and the ribs of its roof.
  const from = -1.5, to = 1.72, arc = (s: Stuff, low: number, high: number, out: number, thick: number) => {
    heap.sheet(s, 56, 1, (u, v) => round(mix(from, to, u), mix(high, low, v), out), (_x, _y, _z, u, v) => [u * 10, v * (high - low), 0]);
    heap.sheet(s, 56, 1, (u, v) => round(mix(from, to, u), high, out + thick * (v - 1) + thick), (_x, _y, _z, u, v) => [u * 10, v * 0.1, 0]);
    heap.sheet(s, 56, 1, (u, v) => round(mix(from, to, u), low, out + thick * v), (_x, _y, _z, u, v) => [u * 10, v * 0.1, 0]);
  };
  arc(wood, 0, 0.52, 0, 0.1);
  arc({ ...wood, color: "#8a6148" }, 0.52, 0.585, -0.09, 0.22);
  arc({ ...wood, color: "#7a5442" }, 0, 0.09, -0.03, 0.05);
  arc(cast, 2.22, 2.29, -0.03, 0.08);
  arc(cast, 3.52, 3.7, -0.04, 0.12);
  times(9, (i) => {
    const a = (i - 4) * 0.36 + 0.16, c = 0.036;
    heap.sheet(cast, 4, 1, (u, v): V3 => { const t = (u - 0.5) * 2, [x, y, z] = round(a + (t * c) / ROOM.r, mix(3.55, 0.56, v), -0.05 * (1 - t * t)); return [x, y, z]; });
    heap.limb(cast, list(6, (k): V3 => { const u = k / 5; return [mix(round(a, 0)[0], ROOM.x, u ** 1.2), FLOOR + 3.6 + 0.95 * sin(u * PI * 0.5), mix(round(a, 0)[2], ROOM.z, u ** 1.2)]; }), 0.034, 10, 5);
    heap.sheet({ ...wood, color: "#5c3f36" }, 2, 1, (u, v) => round(mix(a + 0.05, a + 0.31, u), mix(0.45, 0.14, v), -0.014), (_x, _y, _z, u, v) => [u * 0.9, v * 0.3 + i, 0]);
  });
  // Its roof, plated, and dark.
  heap.sheet({ color: "#2a2436", rough: 0.6, metal: 0.4 }, 40, 6, (u, v): V3 => { const a = mix(from, to, u), k = v; const [x, , z] = round(a, 0, 0.05); return [mix(x, ROOM.x, k ** 1.2), FLOOR + 3.66 + 0.95 * sin(k * PI * 0.5), mix(z, ROOM.z, k ** 1.2)]; });
  put(heap, { near: true, casts: false });

  const floor = new Heap();
  // Boards, all toward the lens.
  times(26, (i) => {
    const a = 0.1 + (i / 26) * PI * 1.16 - PI * 0.58, b = a + (PI * 1.16) / 26, seed = i * 1.37;
    const own = new THREE.Color(["#6e4a3a", "#7b5542", "#644335", "#745040"][(i * 5) % 4]!);
    floor.sheet({ color: own, under: "#2b1916", of: "wood", rough: 0.6 }, 12, 14, (u, v): V3 => { const t = mix(a, b, u), r = mix(0.5, 6.4, v); return [LENS[0] + r * sin(t), FLOOR, LENS[2] - 0.2 + r * cos(t)]; }, (_x, _y, _z, u, v) => [v * 5 + seed * 4, u * 0.3 + seed, 0], false, (u, _v, x, _y, z) => own.clone().multiplyScalar((u < 0.04 || u > 0.96 ? 0.25 : 1) * mix(1, 0.17, ramp(Math.hypot((x - LAMP[0]) * 0.8, z - LAMP[2]), 1, 3.8))));
  });
  floor.add(new THREE.CircleGeometry(7, 40).rotateX(-PI / 2).translate(0, FLOOR - 0.02, 0), { color: "#140d14", rough: 1 });
  near.add(floor.mesh(stuff(), false));
}
/** The glass of the room: seen only where it gives a light back. */
function panes({ near, light }: Making): void {
  const g = new THREE.PlaneGeometry(1, 1, 60, 6), p = g.getAttribute("position");
  times(p.count, (i) => { const [x, y, z] = round(mix(-1.5, 1.72, p.getX(i) + 0.5), mix(0.58, 3.54, p.getY(i) + 0.5), 0.02); p.setXYZ(i, x, y, z); });
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({
    uniforms: { lampAt: light.lamp, power: light.power, warmth: light.warm, middle: { value: new THREE.Vector3(ROOM.x, 0, ROOM.z) } }, side: THREE.DoubleSide, ...LIGHT,
    vertexShader: "varying vec3 p; varying vec2 at; void main() { at = uv; vec4 w = modelMatrix * vec4(position, 1.); p = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: /* glsl */ `uniform vec3 lampAt, warmth, middle; uniform float power; varying vec3 p; varying vec2 at; void main() {
      vec3 n = normalize(vec3(middle.x - p.x, .0, middle.z - p.z)), v = normalize(cameraPosition - p), to = normalize(lampAt - p); float s = max(0., dot(reflect(-v, n), to)), pane = fract(at.x * 8.94 + .27);
      // Old glass is a little uneven, and dusty toward its corners.
      float dust = smoothstep(.30, .5, abs(pane - .5)) * .5 + smoothstep(.35, .5, abs(fract(at.y * 1.75 - .02) - .5)) * .5, streak = smoothstep(.02, .0, abs(pane - .28 - at.y * .22)) + .6 * smoothstep(.03, .0, abs(pane - .36 - at.y * .22));
      gl_FragColor = vec4(warmth * power * (pow(s, 260.) * 1.6 + pow(s, 30.) * .06 + dust * .030) + vec3(.55, .42, .75) * (streak * .035 + dust * .012), 1.);
      #include <colorspace_fragment>
    }`,
  }));
  m.renderOrder = 28;
  near.add(m);
}

/** The lens: a bull's eye and ring after ring round it, each cut to throw what is behind it straight out; and over and under them the bows that do the same. Dead, it only gives back a little of his lamp and of the moon. */
function lens({ near, light, stuff, onFrame }: Making): void {
  const profile: [number, number][] = [], N = 9, bull = 0.24;
  for (let i = 0; i <= 8; i++) { const r = (bull * i) / 8; profile.push([r, 0.10 * sqrt(1 - (r / bull) ** 2 * 0.86)]); }
  times(N, (k) => { const a = bull + 0.012 + ((GLASS - 0.1 - bull) * k) / N, b = bull + ((GLASS - 0.1 - bull) * (k + 1)) / N; profile.push([a, 0.012], [a + 0.006, 0.105 - 0.004 * k], [mix(a, b, 0.55), 0.07], [b, 0.014]); });
  const cut = new THREE.LatheGeometry(profile.map(([r, h]) => new THREE.Vector2(r, h)), 88).rotateX(PI / 2).toNonIndexed();
  // Each ring is an edge to the next: its faces are flat across and round about.
  cut.computeVertexNormals();
  const n = cut.getAttribute("normal"), p = cut.getAttribute("position"), at = new THREE.Vector3(), out = new THREE.Vector3();
  times(p.count / 3, (t) => { const c = [0, 1, 2].map((i) => t * 3 + i); at.set(0, 0, 0); for (const i of c) at.add(out.fromBufferAttribute(p, i)); at.setZ(0).normalize(); out.fromBufferAttribute(n, c[0]!); const side = out.x * at.x + out.y * at.y, l = Math.hypot(side, out.z) || 1; for (const i of c) { out.fromBufferAttribute(p, i).setZ(0).normalize(); n.setXYZ(i, (out.x * side) / l, (out.y * side) / l, out.z === 0 ? n.getZ(i) / l : n.getZ(i) / l); } });
  const lit = { value: 0 }, clear = new THREE.ShaderMaterial({
    uniforms: { lampAt: light.lamp, power: light.power, warmth: light.warm, moon: light.moon, moonWay: light.moonWay, lit, clock: light.clock }, side: THREE.DoubleSide, transparent: true, depthWrite: false,
    vertexShader: "varying vec3 p, n; varying vec2 of; void main() { of = position.xy; vec4 w = modelMatrix * vec4(position, 1.); p = w.xyz; n = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * w; }",
    fragmentShader: /* glsl */ `uniform vec3 lampAt, warmth, moon, moonWay; uniform float power, lit, clock; varying vec3 p, n; varying vec2 of; void main() {
      vec3 v = normalize(cameraPosition - p), m = normalize(n); if (dot(m, v) < 0.) m = -m; vec3 to = lampAt - p; float d2 = dot(to, to); to = normalize(to);
      vec3 back = reflect(-v, m), in_ = refract(-v, m, .66), night = normalize(moonWay); float rim = pow(1. - dot(m, v), 2.5), r = length(of), lamp = power * 3.2 / (1. + d2 * .5);
      // Through it the sky is seen turned about, ring by ring, and the moon in every one.
      vec3 sky = mix(vec3(.105, .045, .10), vec3(.018, .012, .05), smoothstep(-.05, .45, in_.y)) * .55 + moon * (pow(max(0., dot(in_, night)), 90.) * 1.1 + pow(max(0., dot(in_, night)), 9.) * .10);
      vec3 c = sky + vec3(.09, .07, .16) * rim + moon * pow(max(0., dot(back, night)), 40.) * .8;
      c += warmth * lamp * (pow(max(0., dot(back, to)), 34.) * 1.7 + pow(max(0., dot(back, to)), 6.) * .16 + .035);
      // Alight, every ring of it throws the lamp straight at you.
      float turns = .93 + .07 * sin(clock * 3. + r * 9.); c = mix(c, c * .55, lit) + lit * turns * (vec3(1., .66, .27) * (.10 + .50 * exp(-r * r * 2.6) + .30 * max(0., m.z)) + vec3(1.2, 1.1, .85) * exp(-r * r * 22.));
      gl_FragColor = vec4(c / (1. + .22 * max(c.r, c.g)), mix(.80, 1., lit));
      #include <colorspace_fragment>
    }`,
  });
  const all = new THREE.Group(), eye = new THREE.Mesh(cut, clear), frame = new Heap(), bows = new Heap();
  eye.renderOrder = 34;
  // The bows, as far as they are seen: lying over one another, each shorter than the last.
  const worn: Stuff = { ...brass, color: "#9a7240", rough: 0.38 };
  for (const s of [-1, 1]) times(5, (k) => { const y = s * (GLASS + 0.10 + k * 0.105), w = 0.98 - 0.13 * k - 0.02 * k * k; bows.sheet({ color: "#fff" }, 22, 3, (u, v): V3 => { const a = (u - 0.5) * 2, t = [0, 0.4, 1, 1][Math.round(v * 3)]!, h = [0.04, -0.03, -0.045, 0.04][Math.round(v * 3)]!; return [a * w, y + h * s - 0.10 * s * a * a, -0.18 * a * a + 0.09 * (1 - t) + 0.02 * k * -1]; }); frame.limb(worn, list(9, (i): V3 => { const a = (i - 4) / 4; return [a * (w + 0.02), y + s * 0.052 - 0.10 * s * a * a, -0.18 * a * a - 0.02 * k + 0.02]; }), 0.011, 14, 5); });
  const bow = bows.mesh(clear, false);
  bow.renderOrder = 33;
  frame.add(new THREE.TorusGeometry(GLASS - 0.045, 0.05, 10, 80), worn).add(new THREE.TorusGeometry(GLASS - 0.13, 0.014, 6, 72).translate(0, 0, 0.06), worn).add(new THREE.TorusGeometry(bull + 0.004, 0.012, 6, 40).translate(0, 0, 0.05), worn);
  times(4, (i) => { const a = (i / 4) * TAU + PI / 4, c = cos(a), s = sin(a); frame.limb(worn, [[0.27 * c, 0.27 * s, 0.09], [0.7 * c, 0.7 * s, 0.1], [(GLASS - 0.06) * c, (GLASS - 0.06) * s, 0.06]], 0.017, 4, 6); });
  times(16, (i) => { const a = (i / 16) * TAU; frame.ball(brass, [(GLASS - 0.045) * cos(a), (GLASS - 0.045) * sin(a), 0.05], 0.02, 0.02, 0.014, 8); });
  // What carries it: two arms, and a foot cast in iron with the great wheel it was turned by.
  const cast: Stuff = { color: "#453c4c", rough: 0.5, metal: 0.6 };
  for (const s of [-1, 1]) frame.limb(cast, [[s * (GLASS + 0.03), 0.1, -0.02], [s * (GLASS + 0.06), -0.5, -0.03], [s * 0.86, -1.16, -0.05], [s * 0.4, -1.36, -0.05]], 0.05, 18, 8);
  frame.turned(cast, [[0.62, -1.62], [0.62, -1.54], [0.5, -1.5], [0.34, -1.44], [0.3, -1.38], [0.42, -1.32], [0.42, -1.29], [0, -1.28]], 0, 0, -0.05, 36);
  times(12, (i) => { const a = (i / 12) * TAU; frame.ball(brass, [0.56 * cos(a), -1.53, -0.05 + 0.56 * sin(a)], 0.022, 0.016, 0.022, 8); });
  all.position.set(...LENS);
  all.rotation.set(0.02, 0.1, 0, "YXZ");
  all.add(frame.mesh(stuff()), eye, bow);
  near.add(all);

  // The beam it was made for, out over the sea behind it; and what of it fills the room.
  const beam = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 24, 2), new THREE.ShaderMaterial({
    uniforms: { lit, clock: light.clock }, side: THREE.DoubleSide, ...LIGHT,
    vertexShader: `varying vec2 at; void main() { at = uv; vec3 a = vec3(${LENS.map((x) => x.toFixed(3)).join(", ")}), w = normalize(vec3(-.52, -.02, -1.)); float far = uv.x * 46.; vec3 q = a + w * far; vec3 s = normalize(cross(w, q - cameraPosition)); q += s * (uv.y - .5) * mix(2.2, 9., uv.x); gl_Position = projectionMatrix * viewMatrix * vec4(q, 1.); }`,
    fragmentShader: `uniform float lit, clock; varying vec2 at; void main() { float a = abs(at.y - .5) * 2.; gl_FragColor = vec4(vec3(1., .84, .52) * lit * (pow(1. - a, 2.) * .5 + pow(1. - a, 8.) * .5) * pow(1. - at.x, 1.5) * .8, 1.);
      #include <colorspace_fragment>
    }`,
  })), fills = new THREE.PointLight("#ffd896", 0, 9, 1.6);
  beam.frustumCulled = false;
  beam.renderOrder = 27;
  fills.position.set(LENS[0], LENS[1], LENS[2] + 0.7);
  near.add(beam, fills);
  onFrame(({ did, dark }) => { lit.value = did("give", 520, 1150) * (1 - dark); beam.visible = lit.value > 0.01; fills.intensity = 13 * lit.value; });
}

/** The keeper. Built with his soles at 0, looking at us, and as tall as he once was; a stoop has him smaller. */
function old({ near, stuff, onFrame }: Making): void {
  const all = new THREE.Group(), body = new Heap(), cloak = new Heap(), head = new THREE.Group(), skull = new Heap(), lids = new Heap(), feelers = [-1, 1].map(() => new Heap());
  const fur: Stuff = { color: "#cbb79a", under: "#7f6d5c", of: "wool", rough: 0.98 }, pale: Stuff = { color: "#e9dcc2", under: "#a8977d", of: "wool", rough: 0.98 }, coat: Stuff = { color: "#4a3f52", under: "#251d2c", of: "cloth", rough: 0.88 }, skin: Stuff = { color: "#231a2c", under: "#0f0a16", of: "wool", rough: 0.95 };
  // Under the wings a keeper's long coat, buttoned to the neck, two of its buttons gone.
  body.sheet(coat, 36, 16, (u, v): V3 => { const a = u * TAU, y = mix(1.2, 0.07, v), r = mix(0.2, 0.36, v ** 0.8) + 0.05 * sin(v * PI) + 0.014 * v * sin(a * 9 + v * 3); return [r * sin(a), y, r * 0.86 * cos(a) + 0.05 * ramp(v, 0.4, 0)]; }, (_x, _y, _z, u, v) => [u * 2, v * 1.2, 0], true);
  body.sheet({ ...coat, color: "#5a4c60" }, 3, 16, (u, v): V3 => { const y = mix(1.14, 0.08, v), r = mix(0.2, 0.36, v ** 0.8) + 0.05 * sin(v * PI) + 0.012; return [mix(-0.012, 0.085, u), y, r * 0.86 + 0.05 * ramp(v, 0.4, 0) + 0.008]; }, (_x, _y, _z, u, v) => [u * 0.2, v * 1.2, 0]);
  for (const [y, there] of [[1.02, 1], [0.86, 1], [0.7, 0], [0.54, 1], [0.38, 1]] as const) if (there === 1) body.ball(brass, [0.036, y, 0.33 + 0.05 * (1.02 - y) + 0.03 * sin((1.14 - y) * 2.6)], 0.026, 0.026, 0.014, 12);
  for (const s of [-1, 1]) body.sheet({ color: "#6b4a3a", under: "#33201a", of: "cloth", rough: 0.9 }, 14, 8, (u, v): V3 => { const a = u * PI, k = v * PI * 0.5; return [s * 0.13 + 0.1 * cos(a) * cos(k * 0.4), 0.004 + 0.105 * sin(a) * cos(k) ** 0.3, 0.16 + 0.26 * sin(k)]; });
  // The arm on his stick, and the other laid over it.
  body.limb(coat, [[-0.2, 1.06, 0.1], [-0.3, 0.86, 0.26], [-0.1, 0.78, 0.46]], (t) => 0.082 - 0.02 * t, 14, 10);
  body.limb(coat, [[0.2, 1.05, 0.12], [0.27, 0.85, 0.28], [0.05, 0.80, 0.47]], (t) => 0.08 - 0.02 * t, 14, 10);
  for (const x of [-0.055, 0.015]) { body.ball(fur, [x, 0.80 + (x > 0 ? 0.035 : 0), 0.5], 0.058, 0.05, 0.055, 12); body.turned({ ...coat, color: "#7a6a5a" }, [[0.066, -0.02], [0.07, 0], [0.066, 0.02]], x - 0.005, 0.79, 0.455, 12); }
  // A stick worn bright where he holds it; a ring of keys at his belt.
  body.limb({ color: "#7d5236", under: "#3f2417", of: "wood", rough: 0.42 }, [[-0.02, 0, 0.56], [-0.015, 0.4, 0.535], [-0.02, 0.76, 0.51], [-0.02, 0.86, 0.505]], 0.024, 14, 8);
  body.limb({ color: "#8d603f", under: "#4a2c1b", of: "wood", rough: 0.3 }, [[-0.13, 0.845, 0.5], [-0.06, 0.885, 0.505], [0.03, 0.87, 0.505], [0.08, 0.835, 0.5]], 0.028, 12, 8);
  body.add(new THREE.TorusGeometry(0.052, 0.006, 6, 24).translate(0.245, 0.5, 0.3), iron);
  times(3, (i) => { body.limb({ ...brass, color: ["#b98a45", "#8d8a92", "#a5753a"][i]! }, [[0.235 + 0.018 * i, 0.45, 0.305], [0.215 + 0.034 * i, 0.33, 0.315]], 0.008, 2, 5); body.add(new THREE.BoxGeometry(0.03, 0.024, 0.008).translate(0.225 + 0.036 * i, 0.345, 0.314), iron); });
  // A ruff of his own fur, gone white.
  times(46, (i) => { const a = (i * 2.399) % TAU, row = i % 3, r = 0.2 + 0.035 * row, y = 1.19 - 0.055 * row; body.limb(row === 1 ? pale : { ...pale, color: "#dccbb0" }, [[r * 0.75 * sin(a), y + 0.04, r * 0.66 * cos(a) + 0.03], [r * 1.12 * sin(a), y + 0.01, r * cos(a) + 0.03], [r * 1.36 * sin(a), y - 0.075, r * 1.18 * cos(a) + 0.03]], (t) => 0.052 * (1 - 0.86 * t), 5, 6); });

  // His wings, that he wears now as another would a cloak: over his shoulders, open before him, frayed at the hem.
  const cloth: Stuff = { color: "#8c7258", under: "#4d3a33", of: "cloth", rough: 0.93, thin: 0.5 };
  for (const s of [-1, 1]) cloak.sheet(cloth, 40, 34, (u, v): V3 => {
    const a = s * mix(0.42 + 0.22 * v, PI + 0.06, u), y = mix(1.22, 0.10 + 0.05 * sin(u * 23) * sin(u * 7 + 1) + 0.1 * (1 - u) ** 3, v), folds = 0.032 * v * sin(u * 24 + 1.5 * sin(v * 3)) + 0.02 * v * sin(u * 11 + 2), r = mix(0.235, 0.52, v ** 0.72) + 0.07 * sin(v * PI) + folds;
    return [r * 1.04 * sin(a), y, r * 0.86 * cos(a) - 0.02];
  }, (_x, _y, _z, u, v) => [u * 0.9, v * 1.1, 0], false, (u, v) => {
    // The pattern they had, as good as worn away: a dark border with pale spots in it, an eye on each side, the ribs.
    const base = new THREE.Color("#94795b").lerp(new THREE.Color("#6d5548"), 0.5 + 0.5 * sin(u * 24 + 1.5 * sin(v * 3) + PI)), hem = ramp(v, 0.80, 0.87), front = ramp(u, 0.07, 0.02), d = Math.hypot((u - 0.24) * 1.5, (v - 0.52) * 1.1);
    base.lerp(new THREE.Color("#3a2c38"), 0.85 * max(hem, front));
    if (v > 0.88 && v < 0.93 && sin(u * 60) > 0.45) base.lerp(new THREE.Color("#d9c493"), 0.6);
    if (abs(v - 0.795) < 0.02 && u > 0.05) base.lerp(new THREE.Color("#c99a55"), 0.55);
    if (d < 0.17) base.lerp(new THREE.Color(d < 0.05 ? "#d8c79c" : d < 0.105 ? "#33263a" : d < 0.135 ? "#c08f4e" : "#4a3640"), 0.72);
    return base;
  });
  // A patch, sewn on by lamplight.
  cloak.sheet({ color: "#3f5a66", under: "#1f3038", of: "cloth", rough: 0.9 }, 5, 5, (u, v): V3 => { const a = -mix(0.98, 1.22, u), w = mix(0.70, 0.82, v), r = mix(0.235, 0.52, w ** 0.72) + 0.07 * sin(w * PI) + 0.045; return [r * 1.04 * sin(a), mix(1.22, 0.12, w), r * 0.86 * cos(a) - 0.02]; }, (_x, _y, _z, u, v) => [u * 0.2, v * 0.2, 0]);

  // His head: Pip's own kind, fifty years on. The mask, the shut eyes in it, long whiskers, a brow like a snowdrift, a cap.
  skull.ball(fur, [0, 0, 0], 0.225, 0.2, 0.19, 26);
  for (const s of [-1, 1]) { skull.ball(skin, [s * 0.078, -0.008, 0.115], 0.1, 0.092, 0.085, 18); skull.ball(pale, [s * 0.125, -0.085, 0.09], 0.105, 0.078, 0.1, 16); }
  skull.ball(skin, [0, -0.04, 0.142], 0.095, 0.07, 0.058, 16);
  for (const s of [-1, 1]) {
    times(7, (i) => { const k = i / 6; skull.limb(pale, [[s * (0.02 + 0.07 * k), -0.075 - 0.01 * k, 0.185 - 0.04 * k], [s * (0.07 + 0.14 * k), -0.13 - 0.02 * k, 0.215 - 0.05 * k], [s * (0.085 + 0.17 * k), -0.31 + 0.1 * k, 0.19 - 0.05 * k]], (t) => 0.036 * (1 - 0.85 * t), 8, 6); });
    times(5, (i) => { const k = i / 4; skull.limb(pale, [[s * (0.02 + 0.115 * k), 0.075 + 0.015 * sin(k * PI), 0.19 - 0.055 * k], [s * (0.055 + 0.15 * k), 0.098 - 0.03 * k, 0.215 - 0.06 * k], [s * (0.08 + 0.17 * k), 0.06 - 0.075 * k, 0.21 - 0.075 * k]], (t) => 0.027 * (1 - 0.8 * t), 6, 6); });
    // Shut: what is left of his eyes' light is a line.
    lids.limb({ color: "#ffb85c", rough: 0.5, glow: 0.7 }, list(9, (i): V3 => { const a = mix(-1, 1, i / 8); return [s * 0.084 + a * 0.044, -0.004 - 0.02 * (1 - a * a) + 0.006 * a * s, 0.2 - 0.012 * a * a - 0.006 * a * s]; }), (t) => 0.0075 * (0.45 + 0.55 * sin(t * PI)), 14, 6);
  }
  skull.sheet({ color: "#2f3a55", under: "#171d2e", of: "cloth", rough: 0.85 }, 24, 8, (u, v): V3 => { const a = u * TAU, i = Math.round(v * 8), r = [0.182, 0.188, 0.2, 0.212, 0.2, 0.15, 0.09, 0.04, 0][i]!, h = [0.09, 0.13, 0.165, 0.195, 0.222, 0.236, 0.242, 0.244, 0.245][i]!; return [r * sin(a) + 0.02, h + 0.022 * cos(a) * -1 + 0.02 * sin(a), r * 0.92 * cos(a) - 0.015]; }, undefined, true);
  skull.sheet({ color: "#12131b", rough: 0.3 }, 16, 4, (u, v): V3 => { const a = mix(-1.15, 1.15, u), r = 0.182 + 0.1 * v * cos(a) ** 0.7; return [r * sin(a) + 0.02, 0.1 - 0.045 * v ** 1.5 * cos(a) + 0.02 * sin(a), r * 0.92 * cos(a) - 0.012]; });
  skull.limb(brass, list(9, (i): V3 => { const a = mix(-1.1, 1.1, i / 8); return [0.188 * sin(a) + 0.02, 0.118 + 0.02 * sin(a), 0.175 * cos(a) - 0.012]; }), 0.008, 14, 5);
  feelers.forEach((h, i) => { const s = i === 0 ? -1 : 1, rib: Stuff = { color: "#8a6248", rough: 0.8 }, line = new THREE.CatmullRomCurve3([[0, 0, 0], [s * 0.07, 0.13, 0.0], [s * 0.2, 0.16, 0.03], [s * 0.33, 0.06, 0.05], [s * 0.37, -0.08, 0.05]].map((q) => new THREE.Vector3(...(q as [number, number, number]))));
    h.limb(rib, list(12, (k): V3 => { const q = line.getPoint(k / 11); return [q.x, q.y, q.z]; }), (t) => 0.012 - 0.006 * t, 22, 6);
    times(17, (k) => { const q = line.getPoint(0.24 + 0.044 * k), long = 0.075 * sin(((k + 1.5) / 19) * PI) ** 0.7; for (const w of [-1, 1]) h.limb({ color: "#b98d5e", under: "#6d4b36", of: "wool", rough: 0.95 }, [[q.x, q.y, q.z], [q.x + s * 0.02 + w * 0.012, q.y + w * long * 0.75, q.z + 0.012], [q.x + s * 0.045, q.y + w * long, q.z + 0.018]], (t) => 0.006 * (1 - 0.6 * t), 3, 4); }); });

  const mat = stuff(), trunk = body.mesh(mat), robe = cloak.mesh(mat), shut = lids.mesh(mat, false), horns = feelers.map((h, i) => { const m = h.mesh(mat, false); m.position.set(i === 0 ? -0.07 : 0.09, 0.2, 0.02); head.add(m); return m; });
  head.add(skull.mesh(mat), shut);
  all.add(trunk, robe, head);
  all.position.set(...HE);
  all.rotation.y = 0.34;
  all.scale.setScalar(1.24);
  near.add(all);
  onFrame(({ time }) => {
    // Slow breath of a sleeper; his head sinks with it, and comes up again a little too far every so often.
    const breath = sin(time * 1.05), start = max(0, sin(time * 0.27 + 2.2)) ** 30, sinks = 0.07 * sin(time * 0.27 + 0.6);
    robe.scale.set(1 + 0.014 * breath, 1 + 0.006 * breath, 1 + 0.018 * breath);
    trunk.scale.set(1 + 0.008 * breath, 1, 1 + 0.012 * breath);
    head.position.set(0, 1.375 + 0.006 * breath, 0.115);
    head.rotation.set(0.36 + sinks + 0.03 * breath - 0.2 * start, 0.1, 0.13 + 0.03 * sin(time * 0.27));
    all.rotation.z = 0.012 * sin(time * 0.4);
    horns.forEach((h, i) => { const s = i === 0 ? -1 : 1; h.rotation.set(0.1, 0, s * (-0.12 - 0.05 * breath) + 0.02 * sin(time * 1.9 + i)); });
  });
}

/** His lamp on a stool, an oil can and his log by it, and a small rug. */
function lamp({ near, put, stuff, light }: Making): void {
  const heap = new Heap(), cage = new Heap(), wood: Stuff = { color: "#8f623f", under: "#47291a", of: "wood", rough: 0.55 }, [x, y, z] = LAMP, size = 0.86, top = y - 0.23 * size;
  heap.within([x, top, z]);
  heap.turned(wood, [[0, -0.06], [0.22, -0.06], [0.262, -0.045], [0.268, -0.02], [0.255, 0], [0, 0]], 0, 0, 0, 34);
  times(3, (i) => { const a = (i / 3) * TAU + 0.6; heap.limb(wood, [[0.15 * cos(a), -0.05, 0.15 * sin(a)], [0.19 * cos(a), -0.38, 0.19 * sin(a)], [0.26 * cos(a), FLOOR - top, 0.26 * sin(a)]], (t) => 0.026 + 0.008 * sin(t * 9), 12, 8); });
  heap.limb(wood, list(13, (i): V3 => { const a = (i / 12) * TAU; return [0.185 * cos(a), -0.36, 0.185 * sin(a)]; }), 0.013, 24, 5);
  // His mug.
  heap.turned({ color: "#6f8a8c", rough: 0.28 }, [[0, 0], [0.05, 0], [0.056, 0.02], [0.055, 0.1], [0.06, 0.115], [0.052, 0.115], [0.046, 0.03], [0, 0.03]], 0.17, 0, 0.12, 18);
  heap.limb({ color: "#6f8a8c", rough: 0.28 }, [[0.22, 0.09, 0.14], [0.262, 0.08, 0.155], [0.258, 0.04, 0.155], [0.22, 0.03, 0.14]], 0.009, 10, 5);
  // The log he writes, a line for every night.
  times(4, (i) => heap.within([x - 0.36 + 0.012 * i, FLOOR + 0.04 + 0.055 * i, z + 0.34 - 0.02 * i], [0, 0.35 + 0.17 * i * (i % 2 ? -1 : 1), 0]).add(new THREE.BoxGeometry(0.32, 0.05, 0.23), { color: ["#5d3436", "#3a4a55", "#6a4d2c", "#4a3a5c"][i]!, of: "cloth", rough: 0.75 }).add(new THREE.BoxGeometry(0.305, 0.034, 0.236).translate(0.01, 0, 0), { color: "#d8c8a6", under: "#927f5e", of: "wood", rough: 0.9 }, (a, b, c) => [a, b * 14, c]));
  heap.within([-0.15, FLOOR + 0.008, 0.5]);
  heap.sheet({ color: "#ffffff", under: "#4a2027", of: "wool", rough: 1 }, 56, 9, (u, v): V3 => { const a = u * TAU, r = v; return [1.42 * r * cos(a), 0.008 * sin(v * 30), 0.62 * r * sin(a)]; }, (a, _b, c) => [a, c, 0], true, (_u, v) => ["#8f3d3a", "#c98f4c", "#3d4f66", "#b08a62", "#7d3440"][Math.floor(v * 9.99) % 5]!);
  heap.within([0, 0, 0]);
  put(heap, { near: true });
  cage.within([0, 0, 0]);
  lantern(cage);
  const own = new THREE.Group(), glass = lanternGlass(light.power, light.clock);
  own.add(cage.mesh(stuff(), false), glass);
  own.position.set(x, y + FLAME_DOWN * size, z);
  own.scale.setScalar(size);
  own.rotation.y = 0.3;
  near.add(own);
}

/** A curtain at the glass, that the draught moves; his bunk's blanket would be too near. */
function curtain({ near, stuff }: Making): void {
  const heap = new Heap(), cloth: Stuff = { color: "#54304e", under: "#2a1728", of: "cloth", rough: 0.96 };
  heap.sheet(cloth, 130, 16, (u, v): V3 => { const a = mix(0.92, 1.24, u), [x, , z] = round(a, 0, -0.2 - (0.045 * sin(u * 31 + 0.5 * sin(v * 3)) + 0.012 * sin(u * 73 + 2)) * (0.45 + 0.55 * v)); return [x, FLOOR + mix(3.46, 0.32, v), z]; }, (_x, _y, _z, u, v) => [u * 1.6, v * 2.4, v * 1.1]);
  near.add(heap.mesh(stuff({ sways: true }), false));
}

/** He has come up to it, and looks up at the old one. */
const COMES: Pose = { ...POSES.stands, arm: [0.8, -0.32, 0.5], hand: [-0.42, 0.1, 0.8], wings: [0.8, 0.62, 0.06], lean: [0.05, 0] };
const TAKES: Pose = { ...POSES.reaches, wings: [0.8, 0.6, 0.2] };
const AT: V3 = [1.36, FLOOR, 0.72];

export const keeper = (): Scene => ({
  eye: { at: [0.27, FLOOR + 1.24, 4.5], to: [0.15, FLOOR + 1.36, 0], up: 0.05, upright: true, near: 1.02 },
  low: { at: [0.44, FLOOR + 1.24, 4.5], to: [0.32, FLOOR + 1.36, 0], near: 0.95 }, tight: { at: [0.5, FLOOR + 1.24, 4.5], to: [0.38, FLOOR + 1.36, 0], near: 0.9 },
  moon: { at: [-2.1, 1.26, 0.4], shine: 0.75 },
  over: "#7a62b4", under: "#3a2430", dim: 0.38, bounce: 0.38,
  skies: { cloud: [0.6, 0.94] }, shore: true, afar: false,
  fire: { at: LAMP, power: 0.92, burns: ({ did }) => (1 - did("take", 300, 480)) * (1 + 0.5 * did("give", 380, 560)) },
  lamp: { spill: [0.1, 0] },
  pip: { at: AT, tall: 0.74, as: COMES, look: [48, 24], flip: true },
  marks: { gives: [0.9, FLOOR + 0.05, 1.0], from: LAMP, flame: LAMP, takes: { give: LAMP } },
  answers: {
    take: [{ from: 0, ms: 320, to: { at: [1.12, FLOOR + 0.1, 0.62], as: TAKES, look: [60, 10] }, over: 0.1 }],
    give: [{ from: 0, ms: 300, to: { at: [1.12, FLOOR, 0.62], as: TAKES, look: [60, 10] }, over: 0.08 }, { from: 620, ms: 500, to: { as: "stands", look: [36, 30] } }],
    sleep: [{ from: 60, ms: 520, to: { at: [1.04, FLOOR, 0.8], as: "sits", look: [30, -6] } }],
  },
  pieces: [room, panes, lens, old, lamp, curtain],
});
