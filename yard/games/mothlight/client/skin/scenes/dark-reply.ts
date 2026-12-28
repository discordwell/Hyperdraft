// Her Answer: we look down into Pip's boat, that lies so still among the stars in the water that it might hang in the sky.
// On its boards, in the lantern's round of light, lies the bottle he sent her, and tied to it something in her scarf.

import * as THREE from "three";
import { LIGHT } from "../night.ts";
import type { Pose, V3 } from "../poses.ts";
import { POSES } from "../poses.ts";
import { hotness, motes, moths } from "./cove-air.ts";
import { Heap, PI, TAU, cos, hypot, max, min, mix, ramp, sin, times } from "./cove-stuff.ts";
import type { Stuff } from "./cove-stuff.ts";
import { boat } from "./cove-things.ts";
import { GLASS, HERS, NECK, REST, STOPS, bottle, glint, greenlight, inside, letter, lies, now, puts } from "./dark-letter.ts";
import type { Making, Now, Scene } from "./scene.ts";

/** His boat: how large, how high she floats, how she is turned; and how high her boards lie. */
const SIZE = 1.27, FLOATS = 0.2, TURN = -PI / 2 - 0.1, FLOOR = FLOATS + 0.02;

function skiff({ far, stuff }: Making): void {
  const heap = new Heap(), all = new THREE.Group(), pine: Stuff = { color: "#6f4f3a", under: "#2e1d15", of: "wood", rough: 0.8 };
  boat(heap, "#7c3f3a");
  heap.within([0, 0, 0]);
  // Boards along her, worn where he goes; dark between them.
  heap.sheet({ color: "#0d0909", rough: 1 }, 2, 2, (u, v): V3 => [mix(-1.3, 1.6, u), -0.03, mix(-0.5, 0.5, v)]);
  times(7, (i) => { const z = (i - 3) * 0.147, long = 2.7 - 0.13 * Math.abs(i - 3) ** 1.6; heap.within([0.14, 0, z], [PI / 2, 0, 0]).board({ ...pine, color: ["#6f4f3a", "#644634", "#785741", "#6a4a37"][(i * 3) % 4]! }, long, 0.138, 0.028, i * 2.3); });
  heap.within([0, 0, 0]);
  // The benches before and behind.
  for (const x of [-0.95, 1.16]) heap.sheet({ ...pine, color: "#7d5a40" }, 8, 10, (u, v): V3 => [x + 0.25 * (u - 0.5), 0.2 + 0.012 * sin(u * PI), mix(-0.55, 0.55, v)], (px, _y, z) => [z, px, 0]);
  const wood = stuff() as THREE.MeshStandardMaterial;
  wood.color.setScalar(0.72);
  all.add(heap.mesh(wood, 0.12));
  all.scale.setScalar(SIZE);
  all.position.y = FLOATS;
  all.rotation.y = TURN;
  far.add(all);
}

/** How long the bottle is, and how it lies on the boards; and rolled aside against her ribs. */
const LONG = 1.06, LAIN = lies([-0.56, FLOOR + 0.225, 0.44], [0.3, FLOOR + 0.13, 0.02], LONG, 1.25), ASIDE = lies([-0.6, FLOOR + 0.27, 0.66], [-0.52, FLOOR + 0.2, -0.36], LONG, 2.4);
/** Where her scarf lies, tied up. */
const HERE: V3 = [0.32, FLOOR + 0.012, 0.62];
const emptied = (f: Now): number => max(f.did("read", 0, 90), f.did("light", 0, 80));

function come(it: Making): void {
  const { far, light, onFrame, roll, stuff } = it, b = bottle(it, 1), hers = letter(light, { tie: HERS.wing, ink: "#16383e", seed: 7 });
  far.add(b.root, hers.root, b.cork);
  // What the sea has put on it: shells in clusters, weed wound about it; and the cord she tied it with.
  const heap = new Heap(), shell: Stuff = { color: "#efe8d6", under: "#a89f8a", of: "stone", rough: 0.9, thin: 0.3 };
  for (const [a, y, n] of [[0.5, 0.1, 11], [1.9, 0.4, 7], [2.9, 0.08, 9], [3.9, 0.48, 8], [5.0, 0.16, 12]] as const) times(n, (i) => {
    const off = Math.sqrt(i), g = a + 0.17 * off * cos(i * 2.4), h = y + 0.032 * off * sin(i * 2.4), r = 0.011 + 0.015 * roll();
    heap.within([(GLASS.r - 0.003) * sin(g), h, (GLASS.r - 0.003) * cos(g)], [PI / 2, g, 0]).turned(shell, [[r, 0], [r * 0.84, r * 0.5], [r * 0.5, r * 0.95], [r * 0.4, r * 0.93], [r * 0.3, r * 0.6]], 0, 0, 0, 9).turned({ color: "#6a5c4c", rough: 1 }, [[r * 0.33, r * 0.62], [0, r * 0.62]], 0, 0, 0, 7);
  });
  heap.within([0, 0, 0]);
  times(6, (k) => { const from = roll() * TAU, y0 = 0.1 + 0.07 * k, long = 2 + 2.6 * roll(), rises = 0.12 * (roll() - 0.4), w = 0.02 + 0.014 * roll(), c = new THREE.Color(["#2f7a34", "#1f6a44", "#44802c"][k % 3]!); heap.sheet({ color: c, under: "#0f1c14", of: "cloth", rough: 0.4, thin: 0.3 }, 3, 26, (u, v): V3 => { const a = from + long * v, r = GLASS.r + 0.007 + 0.005 * sin(v * 17 + k), y = y0 + rises * v + 0.02 * sin(v * 9 + k) + (u - 0.5) * w * 2 * (1 - 0.75 * v) * (0.75 + 0.6 * Math.abs(sin(v * 19 + k))); return [r * sin(a), y, r * cos(a)]; }, (_x, _y, _z, u, v) => [v * 0.6, u * 0.05, 0]); });
  for (const k of [0, 1, 2]) heap.rope({ color: "#6fd6c8", under: "#2b7a78", of: "wool", rough: 0.85 }, Array.from({ length: 13 }, (_, i): V3 => { const a = (i / 12) * TAU; return [0.094 * cos(a), 0.83 + 0.024 * k + 0.004 * sin(a * 2), 0.094 * sin(a)]; }), 0.015, 40);
  b.root.add(heap.mesh(stuff(), false));
  const paper = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler();
  onFrame((f) => {
    const { dark, did, time, flame } = f, out = emptied(f), reads = f.since("read") >= 0;
    puts(b.root, LAIN, ASIDE, max(did("read", 60, 420), did("light", 60, 330)));
    b.root.updateMatrix();
    b.dark.value = dark;
    inside(b, b.cork, STOPS, { ...STOPS, at: [0, STOPS.at[1] + 0.2, 0] }, out);
    if (out > 0) puts(b.cork, now(b.cork), { at: [0.5, FLOOR + 0.07, reads ? 0.1 : -0.2], turn: q.setFromEuler(e.set(PI / 2, 0, 0.7)).clone(), size: LONG }, max(did("read", 70, 380), did("light", 60, 300)), 0.2);
    // Her letter: out by the neck, and open: under his eyes by the lantern, or held up before it.
    const up = max(did("read", 110, 400), did("light", 80, 260));
    hers.opens(max(did("read", 260, 560), did("light", 150, 300)));
    inside(b, hers.root, REST, NECK, max(did("read", 30, 150), did("light", 20, 110)));
    if (up > 0) {
      if (reads) paper.set(flame.x - 0.36, flame.y + 0.02, flame.z + 0.24); else paper.set(flame.x - 0.2, flame.y + 0.03, flame.z + 0.2);
      e.set(reads ? -0.86 : -0.3, reads ? 0.1 : -0.36, 0.02 * sin(time * 1.3) + (reads ? 0.08 : 0));
      puts(hers.root, now(hers.root), { at: [paper.x, paper.y, paper.z], turn: q.setFromEuler(e).clone(), size: reads ? 1.2 : 0.85 }, up, 0.15);
    }
  });
  greenlight(it, b, FLOOR + 0.004, [-0.02, 0.75], [1.26, 1.5, -0.1], "wood", () => (hers.root.position.y > FLOOR + 0.45 ? 0 : 1));
}

/** Her scarf: `k` 0 tied up over what is in it, 1 fallen open. A point of it, -1 to 1 each way; past that its fringe. */
function folds(u: number, v: number, k: number): V3 {
  const r = hypot(u, v), a = Math.atan2(v, u), pleat = sin(a * 9 + 1.4 * sin(a * 2)) * ramp(r, 0.2, 0.8), NECK_ = 0.9;
  let R: number, y: number;
  // A round belly, drawn together where the cord goes round; over that its four corners stand up and fall outward.
  if (r < NECK_) { const t = r / NECK_, w = t * 2.55; R = 0.262 * sin(w) * (1 - 0.8 * ramp(t, 0.76, 1)) * (1 + 0.075 * pleat); y = 0.155 * (1 - cos(w)) + 0.02 * pleat * ramp(t, 0.5, 0.9); }
  else { const w = r - NECK_; R = 0.032 + 0.46 * w + 0.05 * pleat * w; y = 0.29 + 0.13 * sin(min(w * 5.5, PI * 0.9)) - 0.1 * w * w; }
  const far = min(1, r / 1.41), own = ramp(k * 1.5 - 0.5 * (1 - far), 0, 1), flat = 0.016 + 0.014 * (1 + sin(u * 5 + v * 3) * sin(v * 6 - u * 2)) + 0.02 * ramp(r, 0.9, 1.3) * (1 + sin(a * 7)), c = cos(0.42), s = sin(0.42), X = 0.37 * (u + 0.05 * sin(v * 4)), Z = 0.37 * (v + 0.06 * sin(u * 5 + 1));
  return [mix(R * cos(a), X * c - Z * s, own), mix(y, flat, own) + 0.12 * far * sin(own * PI), mix(R * sin(a), X * s + Z * c, own)];
}
function scarf({ far, near, maps, stuff, onFrame, roll }: Making): void {
  const heap = new Heap(), at: (readonly [number, number])[] = [], cloth: Stuff = { color: HERS.scarf, under: "#b3a588", of: "wool", rough: 0.95, thin: 0.35 }, N = 34;
  const sheet = (across: number, down: number, of: (u: number, v: number) => readonly [number, number]) => { for (let j = 0; j <= down; j++) for (let i = 0; i <= across; i++) at.push(of(i / across, j / down)); heap.sheet(cloth, across, down, (u, v) => folds(...of(u, v), 0), (_x, _y, _z, u, v) => { const [p, q] = of(u, v); return [p * 0.6, q * 0.6, 0]; }); };
  sheet(N, N, (u, v) => [mix(-1, 1, u), mix(-1, 1, v)]);
  for (const side of [-1, 1]) times(26, (i) => { const x = -0.98 + (i / 25) * 1.96, long = 0.13 + 0.06 * roll(), off = 0.05 * (roll() - 0.5); sheet(1, 3, (u, v) => [x + off * v + (u - 0.5) * 0.034 * (1 - 0.4 * v), side * (1 + long * v)]); });
  const m = heap.mesh(stuff(), true), p = m.geometry.getAttribute("position") as THREE.BufferAttribute, all = new THREE.Group();
  all.position.set(...HERE);
  all.rotation.y = 0.35;
  // The cord that ties it, from the bottle's neck.
  const cord: Stuff = { color: "#6fd6c8", under: "#2b7a78", of: "wool", rough: 0.85 }, knot = new Heap(), line = new Heap(), ring = (y: number, r: number): V3[] => Array.from({ length: 11 }, (_, i): V3 => { const a = (i / 10) * TAU; return [r * cos(a), y + 0.004 * sin(a * 2), r * sin(a)]; });
  knot.rope(cord, ring(0.282, 0.056), 0.014, 26).rope(cord, ring(0.304, 0.054), 0.014, 26);
  for (const s of [-1, 1]) knot.rope(cord, [[0, 0.29, 0.055], [s * 0.08, 0.33, 0.12], [s * 0.15, 0.27, 0.17], [s * 0.08, 0.25, 0.15], [0, 0.29, 0.06]], 0.013, 22).rope(cord, [[0, 0.29, 0.06], [s * 0.04, 0.27, 0.14], [s * 0.06, 0.2, 0.24]], 0.012, 12);
  line.rope(cord, [[0.2, FLOOR + 0.24, 0.08], [0.33, FLOOR + 0.05, 0.14], [0.47, FLOOR + 0.03, 0.18], [0.5, FLOOR + 0.03, 0.3], [0.4, FLOOR + 0.12, 0.36], [0.33, FLOOR + 0.3, 0.57]], 0.013, 70);
  const tied = knot.mesh(stuff(), false), led = line.mesh(stuff(), false), gold = new THREE.PointLight("#ffd27a", 0, 0, 2), much = { value: 0 }, shine = glint(maps, "#ffe2a0"), warm = hotness([0, 0.14, 0], 1.1, much);
  (warm.material as THREE.Material).depthTest = false;
  gold.position.set(0, 0.24, 0);
  shine.root.position.set(0, 0.16, 0);
  all.add(m, tied, gold, shine.root, warm);
  far.add(all);
  near.add(led);
  let was = 0;
  onFrame(({ did, since, time, dark }) => {
    const k = did("open", 60, 440), lit = did("open", 200, 420) * (1 - dark);
    if (k !== was) { was = k; at.forEach(([u, v], i) => { p.setXYZ(i, ...folds(u, v, k)); }); p.needsUpdate = true; m.geometry.computeVertexNormals(); }
    tied.position.set(-0.36 * k, 0.24 * sin(k * PI) - 0.02 * k, 0.34 * k);
    tied.scale.set(1 + 0.3 * k, 1 - 0.8 * k, 1 + 0.3 * k);
    m.castShadow = k < 0.3;
    led.visible = since("open") < 60 && since("read") < 60 && since("light") < 60;
    // Shoved out of the light, where that is to fall.
    const off = did("light", 60, 300);
    all.position.set(HERE[0] + 0.19 * off, HERE[1] + 0.07 * off, HERE[2] - 0.36 * off);
    gold.intensity = 3.0 * lit * (1 + 0.06 * sin(time * 9));
    much.value = 1.6 * lit;
    shine.flash(1.1 * lit * (0.85 + 0.15 * sin(time * 3)), 1.5);
  });
}

/** What she drew, as light through the paper: the Eclipse with the bite in it, its thorns and its eye, and a ring round the place to hit. */
function drawn(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas"), W = 512, pen = canvas.getContext("2d")!, ray = (a: number, r: number) => [W / 2 + r * cos(a), W / 2 + r * sin(a)] as const, round = (x: number, y: number, r: number) => { pen.beginPath(); pen.arc(x, y, r, 0, TAU); };
  canvas.width = canvas.height = W;
  pen.fillStyle = "#b8b8b8"; pen.fillRect(0, 0, W, W);
  pen.fillStyle = "#000000"; pen.strokeStyle = "#000000"; pen.lineCap = pen.lineJoin = "round";
  times(18, (i) => { const a = (i / 18) * TAU, long = i % 2 === 0 ? 226 : 196; pen.beginPath(); pen.moveTo(...ray(a - 0.085, 164)); pen.lineTo(...ray(a + 0.02, long)); pen.lineTo(...ray(a + 0.085, 164)); pen.fill(); });
  pen.lineWidth = 7; round(W / 2, W / 2, 160); pen.stroke();
  round(W / 2, W / 2, 146); pen.fill();
  // The bite.
  pen.fillStyle = "#b8b8b8"; for (const [a, r, k] of [[-0.72, 150, 56], [-1.08, 146, 36], [-0.36, 146, 36]] as const) { round(...ray(a, r), k); pen.fill(); }
  pen.strokeStyle = "#b8b8b8"; pen.lineWidth = 8;
  const x = W / 2 - 22, y = W / 2 + 22;
  pen.beginPath(); pen.moveTo(x - 92, y); pen.quadraticCurveTo(x, y - 74, x + 92, y); pen.quadraticCurveTo(x, y + 74, x - 92, y); pen.stroke();
  pen.strokeStyle = "#ffffff"; pen.lineWidth = 9; round(x, y, 33); pen.stroke();
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + PI / 4; pen.beginPath(); pen.moveTo(x + 44 * cos(a), y + 44 * sin(a)); pen.lineTo(x + 66 * cos(a), y + 66 * sin(a)); pen.stroke(); }
  pen.fillStyle = "#ffffff"; round(x, y, 13); pen.fill();
  return new THREE.CanvasTexture(canvas);
}
/** Where it falls on the boards: its middle, and how large it is there. */
const FALLS = { at: [-0.02, 0.86] as const, wide: 1.14 };
function thrown({ near, light, maps, onFrame }: Making): void {
  const much = { value: 0 }, m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6).rotateX(-PI / 2), new THREE.ShaderMaterial({
    uniforms: { map: { value: drawn() }, much, lampAt: light.lamp, clock: light.clock }, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.SrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    vertexShader: "varying vec3 p; void main() { p = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }",
    fragmentShader: `uniform sampler2D map; uniform float much, clock; uniform vec3 lampAt; varying vec3 p; void main() {
      vec2 o = p.xz - vec2(${FALLS.at[0].toFixed(3)}, ${FALLS.at[1].toFixed(3)}), way = normalize(vec2(${FALLS.at[0].toFixed(3)}, ${FALLS.at[1].toFixed(3)}) - lampAt.xz); float down = dot(o, way), across = dot(o, vec2(-way.y, way.x));
      // Wider the further from the lantern, as light falls; and it stirs a little, for he holds the paper in his hand.
      float w = ${FALLS.wide.toFixed(3)} * (1. + .30 * down); vec2 q = vec2(-across / w, -down / ${(FALLS.wide * 0.98).toFixed(3)}) + .5 + .004 * vec2(sin(clock * 1.3), cos(clock * 1.7));
      vec2 e = abs(q - .5) * 2.; float in_ = smoothstep(1.02, .96, e.x) * smoothstep(1.02, .96, e.y), light_ = texture2D(map, q).r, far = length(o);
      vec3 lit = mix(vec3(.07, .045, .05), vec3(.98, .84, .60), smoothstep(.03, .72, light_)) + vec3(.4) * smoothstep(.8, 1., light_);
      vec3 c = mix(vec3(.5), mix(mix(vec3(.20, .17, .18), vec3(.5), smoothstep(.7, 1.25, far)), lit, in_), much);
      gl_FragColor = vec4(c, 1.); }`,
  })), mark = glint(maps, "#fff0c8");
  m.position.set(FALLS.at[0], FLOOR + 0.008, FALLS.at[1]);
  m.renderOrder = 14;
  near.add(m, mark.root);
  onFrame(({ did, time, dark, flame }) => {
    much.value = did("light", 230, 400) * (1 - dark);
    m.visible = much.value > 0;
    const l = hypot(FALLS.at[0] - flame.x, FALLS.at[1] - flame.z), wx = (FALLS.at[0] - flame.x) / l, wz = (FALLS.at[1] - flame.z) / l, right = -0.045 * FALLS.wide, down = 0.045 * FALLS.wide;
    mark.root.position.set(FALLS.at[0] + wx * down + wz * right, FLOOR + 0.05, FALLS.at[1] + wz * down - wx * right);
    mark.flash(did("light", 330, 460) * (0.75 + 0.25 * sin(time * 4)) * (1 - dark), 0.8);
  });
}

/** His light in the air, close about the lantern: seen from over it, a wider one would lie on all there is. */
function air({ near, light, maps, onFrame }: Making): void {
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: maps.dot, color: "#ffab54", fog: false, depthTest: false, ...LIGHT }));
  glow.renderOrder = 32;
  glow.scale.setScalar(1.5);
  near.add(glow, motes(light, 60, [1.4, 0.8, 1.2]), moths(light, 3));
  onFrame(({ flame, burn }) => { glow.position.copy(flame); glow.material.opacity = 0.5 * burn; });
}

const KNEELS: Pose = { ...POSES.stands, arm: [0.86, 0.1, 0.5], hand: [-0.2, -0.6, 0.77], wings: [0.1, 0.1, 0.12], flat: -0.8, legs: [[1.3, 0.12], [1.2, 0.14]], lean: [0.16, 0], nod: -0.24, scarf: -0.3 };
const READS: Pose = { ...KNEELS, arm: [0.8, 0.2, 0.56], hand: [0.2, -0.3, 0.93], wings: [0.1, 0.1, 0.42], lean: [0.24, 0] };
const SHOWS: Pose = { ...KNEELS, arm: [0.7, 0.3, 0.6], hand: [0.4, 0.0, 0.92], lean: [0.1, 0] };
const OPENS: Pose = { ...KNEELS, hand: [0.3, -0.5, 0.8], wings: [0.1, 0.1, 0.3], lean: [0.3, 0] };

/** Where the moon stands, with what the Eclipse has left of it: out of the picture, but it is seen in the water by the boat. */
const ABOVE: V3 = [0.345, 0.86, 0.066];

export const reply = (): Scene => ({
  eye: { at: [0, 3.5, 2.45], to: [0.02, 0.3, 0.12], up: -0.1, near: 1.42 },
  moon: { way: [ABOVE[0], ABOVE[1], -1], shine: 0.6 },
  over: "#6a62b0", under: "#1a1430", dim: 0.42, bounce: 0.2, bare: true,
  skies: { deep: "#04030a", at: [ABOVE[0] * 5, ABOVE[1] * 5 + 0.3], size: ABOVE[2] * 5, cloud: [0.62, 0.96] },
  still: () => 1,
  lamp: { power: 0.95, spill: [2.4, 0.35] },
  pip: { at: [-0.1, FLOOR, -0.46], tall: 1.0, as: KNEELS, look: [6, -6] },
  marks: { gives: [0, 0.3, 0.4], from: [HERE[0], HERE[1] + 0.16, HERE[2]] },
  answers: {
    open: [{ from: 0, ms: 300, to: { as: OPENS, look: [14, -12] } }],
    read: [{ from: 60, ms: 380, to: { as: READS, look: [-8, -6] } }],
    light: [{ from: 0, ms: 240, to: { as: SHOWS, look: [4, -2] } }],
  },
  pieces: [skiff, come, scarf, thrown, air],
});
