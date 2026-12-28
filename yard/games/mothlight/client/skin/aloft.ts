// The opening: Pip's back, high up at the rail of a lighthouse, far below him on the water the four lit windows of his
// sister's ferry, and over her the Eclipse, that puts the lighthouses out. The sea and the sky are the fights' own
// (night.ts), seen from the height of the lamp; the gallery, its lamp, the coast and the ferry are built here. It is played
// (../story.tsx, by the times in ../opening.ts), and as it stands once the lamps are out it is the still picture for a
// screen with no stage: `node export-panels.mjs harbour` draws that.

import * as THREE from "three";
import type { Pose } from "./poses.ts";
import { strike } from "./poses.ts";
import { makeFoe } from "./foes.ts";
import { beaconAt } from "./light.ts";
import type { Aloft } from "../opening.ts";
import { HERE, IT, SETTLED } from "../opening.ts";
import type { Glow } from "./night.ts";
import { makeNight } from "./night.ts";
import { Clay, dice } from "./paint.ts";
import { makePip } from "./pip.ts";

type V3 = THREE.Vector3Tuple;
/** How high on the glass the eye is, how far behind it, and how far under it the sea lies. The glass is five high, 0 in its middle. */
const EYE = HERE.eye, BACK = 5, SEA = HERE.ground;
/** The gallery's floor and its rail's top; the middle it goes round, and how far out from that the rail runs. */
const DECK = -1.95, RAIL = -0.42, ROUND = { x: 0.9, z: 3.2 }, OUT = 5.95;
/** The lamp room's own middle. */
const ROOM = { x: 3.85, z: 1.0 };
/** Where the ferry is seen on the glass, and how long she is, in the world. */
const HER = { x: 0.46, y: 0.3, long: 9.2 };
/** How far off the Eclipse is. */
const IT_FAR = 150;
/** The other two beacons on the glass, how far off they are, and how high their feet and they themselves are there. */
const TOWERS = [{ x: -3.68, far: 165, foot: 0.3, high: 0.42, is: "church" }, { x: 1.78, far: 200, foot: 0.22, high: 0.4, is: "iron" }] as const;

const IRON = "#24354c", RED = "#8f3a38", BRASS = "#a07a42", PLATE = "#2a4152";
const WARM = new THREE.Color("#ffb75a");

const matte = (rough = 0.7, metal = 0.15) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rough, metalness: metal });
const round = (o: { readonly x: number; readonly z: number }) => (angle: number, r: number, y: number): V3 => [o.x + Math.sin(angle) * r, y, o.z - Math.cos(angle) * r];

function gallery(): THREE.Group {
  const all = new THREE.Group(), iron = new Clay(), floor = new Clay(), under = new Clay(), at = round(ROUND);
  // The floor is an open grating: the sea is seen through it, a long way down.
  const bars = 230, inner = 1.2;
  for (let i = 0; i < bars; i++) { const a = (i / bars) * Math.PI * 2; floor.bar(PLATE, at(a, inner, DECK - 0.04), at(a, OUT + 0.1, DECK - 0.04), 0.016, 4); }
  for (let r = OUT - 0.34; r > inner; r -= 0.36) floor.add(new THREE.TorusGeometry(r, 0.02, 4, 220).rotateX(Math.PI / 2).translate(ROUND.x, DECK - 0.03, ROUND.z), PLATE);
  const ring = (r: number, y: number, thick: number) => iron.add(new THREE.TorusGeometry(r, thick, 10, 200).rotateX(Math.PI / 2).translate(ROUND.x, y, ROUND.z), IRON);
  ring(OUT, RAIL, 0.075);
  ring(OUT, RAIL - 0.36, 0.024);
  ring(OUT, DECK + 0.26, 0.024);
  ring(OUT + 0.12, DECK - 0.03, 0.09);
  const posts = 26;
  for (let i = 0; i < posts; i++) {
    const a = (i / posts) * Math.PI * 2 + 0.05;
    // What holds the grating up, out of the tower.
    under.bar("#0b1420", at(a, inner, DECK - 0.3), at(a, OUT + 0.15, DECK - 0.3), 0.08, 8);
    iron.bar(IRON, at(a, OUT, DECK), at(a, OUT, RAIL), 0.043, 10);
    iron.add(new THREE.SphereGeometry(0.115, 18, 12).translate(...at(a, OUT, RAIL + 0.04)), IRON);
    iron.add(new THREE.SphereGeometry(0.08, 14, 8).scale(1, 0.5, 1).translate(...at(a, OUT, DECK + 0.04)), IRON);
    for (let k = 1; k < 5; k++) { const b = a + (k / 5) * ((Math.PI * 2) / posts); iron.bar(IRON, at(b, OUT, DECK + 0.26), at(b, OUT, RAIL - 0.36), 0.016, 6); }
  }
  all.add(floor.mesh(matte(0.5, 0.3)), iron.mesh(matte(0.4, 0.45)), under.mesh(matte(1, 0)));
  return all;
}

/** Glass with no light of its own: dark through its middle, the night along its edges, and what burns near it caught in a line. */
const GLASS = {
  vertexShader: "varying vec3 n, at; void main() { vec4 p = modelMatrix * vec4(position, 1.); at = p.xyz; n = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * p; }",
  fragmentShader: /* glsl */ `
    varying vec3 n, at;
    uniform vec3 moon, lamp; uniform float burn, turn;
    void main() {
      vec3 v = normalize(cameraPosition - at), m = normalize(n);
      float edge = pow(1. - max(dot(m, v), 0.), 2.4);
      vec3 l = lamp - at;
      float warm = pow(max(dot(reflect(-normalize(l), m), v), 0.), 34.) + .22 * pow(max(dot(reflect(-normalize(l), m), v), 0.), 5.);
      float cold = pow(max(dot(reflect(-normalize(moon), m), v), 0.), 26.);
      vec3 c = vec3(.004, .016, .024) + vec3(.03, .115, .14) * edge + vec3(.012, .04, .052) * max(m.y, 0.) + vec3(.55, .85, .95) * cold * .5 + vec3(1., .56, .2) * warm * .9;
      // Lit, it burns from within, and brightest where its beam goes out.
      float to = pow(max(dot(normalize(vec2(m.x, m.z)), vec2(sin(turn), cos(turn))), 0.), 6.), heart = pow(max(dot(m, v), 0.), 1.6);
      c += burn * (vec3(1., .5, .14) * (.2 + .5 * heart) + vec3(1., .86, .55) * (to * .9 + .35 * heart * heart));
      gl_FragColor = vec4(c, clamp(.72 + edge * .3 + warm + cold + burn, 0., 1.));
      #include <colorspace_fragment>
    }`,
};

/** The lamp of this lighthouse: a beehive of glass in its cage. */
function lampRoom(lamp: THREE.Vector3, burn: { value: number }, turn: { value: number }): THREE.Group {
  const all = new THREE.Group(), frame = new Clay(), r = 1.5, foot = DECK + 1.0, top = 2.22, at = round(ROOM), { x, z } = ROOM;
  frame.post(IRON, x, DECK, z, r + 0.14, r + 0.08, 0.95, 60);
  for (const y of [foot, DECK + 0.2]) frame.add(new THREE.TorusGeometry(r + 0.1, 0.075, 8, 70).rotateX(Math.PI / 2).translate(x, y, z), IRON);
  for (let i = 0; i < 9; i++) frame.bar(IRON, at((i / 9) * Math.PI * 2 + 0.36, r, foot), at((i / 9) * Math.PI * 2 + 0.36, r, top), 0.034, 8);
  frame.add(new THREE.TorusGeometry(r, 0.024, 6, 70).rotateX(Math.PI / 2).translate(x, foot + (top - foot) * 0.52, z), IRON);
  // The roof over it, of which only the edge is seen, and the floor it stands on.
  const roof = new Clay();
  roof.add(new THREE.LatheGeometry([[0, 0.02], [r, 0], [r + 0.3, -0.04], [r + 0.36, 0], [r + 0.34, 0.07], [r + 0.1, 0.26], [r * 0.8, 0.8], [0, 1.4]].map(([a, b]) => new THREE.Vector2(a, b)), 80).translate(x, top, z), RED);
  roof.post("#101b28", x, foot, z, r, r, 0.02, 60);
  // The lens, prism on prism: narrow at its foot and its head, and a belt of broad ones where the light would go out to sea.
  const glass = new Clay(), mid = foot + 1.55, tall = 1.3, rows = 12;
  for (let i = 0; i < rows; i++) {
    const u = (i / (rows - 1)) * 2 - 1, wide = 1.06 * Math.sqrt(1 - 0.78 * u * u), h = 0.23, y = mid + u * (tall - 0.1);
    glass.add(new THREE.LatheGeometry([[wide - 0.2, -h * 0.5], [wide - 0.03, -h * 0.46], [wide + 0.05, -h * 0.12], [wide + 0.03, h * 0.18], [wide - 0.08, h * 0.42], [wide - 0.2, h * 0.46]].map(([a, b]) => new THREE.Vector2(a, b)), 72).translate(x, y, z), "#ffffff");
  }
  const lens = glass.mesh(new THREE.ShaderMaterial({ ...GLASS, uniforms: { moon: { value: new THREE.Vector3(-0.5, 0.75, -0.2) }, lamp: { value: lamp }, burn, turn }, transparent: true }));
  frame.post(BRASS, x, foot, z, 0.62, 0.5, 0.36, 40);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + 0.1; for (let k = 0; k < 14; k++) { const p = (t: number): V3 => { const u = t * 2 - 1; return at(a, 1.12 * Math.sqrt(1 - 0.78 * u * u) + 0.02, mid + u * tall); }; frame.bar(BRASS, p(k / 14), p((k + 1) / 14), 0.022, 6); } }
  all.add(frame.mesh(matte(0.45, 0.45)), roof.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0, side: THREE.DoubleSide })), lens);
  return all;
}

/** Headlands on the sea's edge, and on two of them the other beacons, dark till their lamps are lit over them. */
function coast(): THREE.Mesh {
  const random = dice(43), land = new Clay();
  const ridge = (x0: number, x1: number, far: number, tall: number, color: string) => {
    const k = far / BACK, n = 18;
    let last: V3[] | null = null;
    for (let i = 0; i <= n; i++) {
      const u = i / n, high = tall * Math.sin(Math.PI * u) ** 0.8 * (0.72 + 0.4 * random()) * k, x = (x0 + (x1 - x0) * u) * k;
      const row: V3[] = [[x, SEA + high, BACK - far - 6], [x + (random() - 0.5) * 0.12 * k, SEA + high * (0.4 + 0.2 * random()), BACK - far], [x, SEA - 0.1, BACK - far + 6]];
      if (last !== null) for (let j = 0; j < 2; j++) {
        const quad = new THREE.BufferGeometry();
        quad.setAttribute("position", new THREE.Float32BufferAttribute([...last[j]!, ...last[j + 1]!, ...row[j]!, ...row[j]!, ...last[j + 1]!, ...row[j + 1]!], 3));
        land.add(quad, color, true);
      }
      last = row;
    }
  };
  /** Each as shores.ts builds it for its own act, seen from a whole act away: three slim lighthouses stood here, and the next two beacons were others (12-27). */
  const tower = ({ x, far, foot, high, is }: (typeof TOWERS)[number]) => {
    const k = far / BACK, tall = high * k, y = SEA + foot * k, z = BACK - far, stone = "#53707c", dark = "#203540", night = "#0b1820";
    const at = (across: number, up: number, near = 0): V3 => [x * k + across * tall, y + up * tall, z + near * tall];
    const block = (color: string, across: number, from: number, to: number, wide: number) => land.box(color, x * k + across * tall, y + ((from + to) / 2) * tall, z, wide * tall, (to - from) * tall);
    if (is === "church") {
      // Its bells hung where the lamp burns now, between four piers; what is left of the nave leans on it.
      block(stone, 0, 0, 0.64, 0.3), block(dark, 0, 0.3, 0.33, 0.33), block(dark, 0, 0.62, 0.67, 0.37), block(night, 0, 0.67, 0.88, 0.2);
      for (const side of [-1, 1]) block(stone, side * 0.13, 0.67, 0.88, 0.055), block(dark, side * 0.165, 0, 0.5, 0.06);
      block(dark, 0, 0.87, 0.91, 0.36);
      land.add(new THREE.ConeGeometry(0.25 * tall, 0.5 * tall, 4).rotateY(Math.PI / 4).translate(...at(0, 1.16)), dark, true);
      land.bar(stone, at(0, 1.38), at(0, 1.56), 0.011 * tall).bar(stone, at(-0.05, 1.49), at(0.05, 1.49), 0.011 * tall);
      block(stone, 0.3, 0, 0.34, 0.05), block(stone, 0.56, 0, 0.22, 0.05);
      land.bar(stone, at(0.15, 0.44), at(0.3, 0.32), 0.026 * tall).bar(stone, at(0.3, 0.32), at(0.43, 0.38), 0.022 * tall);
      return;
    }
    const leg = (side: number, up: number): V3 => at(side * (0.24 - 0.17 * (up / 0.68) ** 0.8), up);
    for (let i = 0; i < 4; i++) {
      const [from, to] = [i * 0.17, (i + 1) * 0.17];
      for (const side of [-1, 1]) land.bar(stone, leg(side, from), leg(side, to), 0.02 * tall).bar(stone, leg(side, from), leg(-side, to), 0.009 * tall);
      land.bar(stone, leg(-1, to), leg(1, to), 0.012 * tall);
    }
    const [mx, , mz] = at(0, 0), round = (color: string, from: number, to: number, a: number, b: number) => land.post(color, mx, y + from * tall, mz, a * tall, b * tall, (to - from) * tall, 14);
    round(dark, 0, 0.68, 0.03, 0.03), round(dark, 0.68, 0.72, 0.12, 0.16), round(night, 0.72, 0.84, 0.08, 0.08), round(dark, 0.84, 0.87, 0.13, 0.11), round(dark, 0.87, 0.98, 0.1, 0.005);
    land.bar(dark, at(0, 0.96), at(0, 1.12), 0.008 * tall);
  };
  ridge(-6, -1.6, 330, 0.24, "#28505c");
  ridge(-6.6, -3.0, 165, 0.36, "#1f424e");
  ridge(-0.5, 2.4, 380, 0.18, "#2c5662");
  ridge(0.8, 4.3, 200, 0.3, "#234853");
  for (const one of TOWERS) tower(one);
  return land.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 }));
}

/** The night ferry, one of her sides to us, `long` from end to end. */
function ferry(long: number): THREE.Group {
  const all = new THREE.Group(), hull = new Clay();
  const side = new THREE.Shape([[-5, 1.1], [-4.5, -0.6], [4.1, -0.6], [5.2, 1.4], [3.4, 1.0], [-3.6, 0.95]].map(([x, y]) => new THREE.Vector2(x, y)));
  hull.add(new THREE.ExtrudeGeometry(side, { depth: 2.2, bevelEnabled: true, bevelSize: 0.16, bevelThickness: 0.3, bevelSegments: 3 }).translate(0, 0, -1.1), "#1b3247", true);
  hull.box("#6d8190", -0.5, 1.6, 0, 6.2, 1.3, 1.7).box("#a9b7bd", -0.5, 2.3, 0, 6.6, 0.14, 2.1).box("#6d8190", 1.6, 2.85, 0, 1.5, 0.95, 1.4).box("#a9b7bd", 1.6, 3.38, 0, 1.8, 0.12, 1.7);
  hull.post(RED, -1.2, 2.3, 0, 0.46, 0.42, 1.8, 18).post("#16283c", -1.2, 3.85, 0, 0.46, 0.46, 0.3, 18).bar("#6d8190", [3.3, 1, 0], [3.3, 4.9, 0], 0.06).bar("#6d8190", [3.3, 4.7, 0], [5.0, 1.4, 0], 0.025, 3).bar("#6d8190", [3.3, 4.7, 0], [2.4, 3.4, 0], 0.025, 3);
  all.add(hull.mesh(matte(0.8, 0.05)));
  for (let i = 0; i < 4; i++) all.add(new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.86).translate(-2.75 + i * 1.5, 1.66, 0.88), new THREE.MeshBasicMaterial({ color: "#ffe0a0" })));
  all.scale.setScalar(long / 10);
  return all;
}

/** Pip's own lantern, made finer than the one he fights with: here it is as near as he is. */
function fineLantern(): THREE.Group {
  const all = new THREE.Group(), metal = new Clay(), copper = "#a4481b", gold = "#ffcf62", turn = 44;
  const lathe = (color: string, p: readonly (readonly [number, number])[]) => metal.add(new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), turn), color);
  lathe(copper, [[0.101, -0.1], [0.094, -0.09], [0.06, -0.068], [0.04, -0.056], [0.036, -0.044], [0, -0.04]]);
  lathe(gold, [[0.096, -0.11], [0.106, -0.106], [0.106, -0.098], [0.096, -0.095]]);
  lathe(gold, [[0.08, -0.232], [0.09, -0.229], [0.09, -0.22], [0.078, -0.217]]);
  lathe(copper, [[0, -0.252], [0.05, -0.25], [0.078, -0.232], [0.084, -0.226]]);
  metal.add(new THREE.SphereGeometry(0.02, 16, 12).scale(1, 1.3, 1).translate(0, -0.256, 0), gold);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + 0.52; metal.bar(copper, [Math.sin(a) * 0.092, -0.104, Math.cos(a) * 0.092], [Math.sin(a) * 0.077, -0.224, Math.cos(a) * 0.077], 0.0068, 8); }
  metal.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-0.041, -0.086, 0], [-0.046, -0.036, 0], [0, 0.009, 0], [0.046, -0.036, 0], [0.041, -0.086, 0]].map((p) => new THREE.Vector3(...(p as V3)))), 40, 0.007, 10), gold);
  // The glass: white where the flame stands behind it, amber toward its edges.
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.086, 0.073, 0.118, turn, 1, true).translate(0, -0.163, 0), new THREE.ShaderMaterial({
    vertexShader: "varying vec3 n, v; varying float up; void main() { up = position.y; vec4 p = modelViewMatrix * vec4(position, 1.); n = normalize(normalMatrix * normal); v = normalize(-p.xyz); gl_Position = projectionMatrix * p; }",
    fragmentShader: "varying vec3 n, v; varying float up; void main() { float face = abs(dot(normalize(n), normalize(v))), high = (up + .17) / .05; float heart = pow(face, 5.) * exp(-high * high * 1.1); vec3 c = mix(vec3(.95, .33, .03), vec3(1., .62, .15), pow(face, 1.5)); c = mix(c, vec3(1., .93, .72), smoothstep(.12, .85, heart)); gl_FragColor = vec4(c, 1.);\n#include <colorspace_fragment>\n }",
    side: THREE.DoubleSide,
  }));
  all.add(metal.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.25, emissive: "#1a0a04" })), glass);
  return all;
}

/** The fur at the back of his head, that no fight ever shows: short locks laid down over one another, row on row, lifting a little at the nape. */
function fur(): THREE.Mesh {
  const all = new Clay(), random = dice(77), cream = new THREE.Color("#ffe0a2"), white = new THREE.Color("#fff5d8"), high = [0.219, 0.177, 0.158] as const;
  const lock = (lat: number, lon: number, long: number, thick: number, lift: number) => {
    const n = new THREE.Vector3(Math.cos(lat) * Math.sin(lon), Math.sin(lat), -Math.cos(lat) * Math.cos(lon)), from = n.clone().multiply(new THREE.Vector3(...high));
    const out = new THREE.Vector3(n.x / high[0], n.y / high[1], n.z / high[2]).normalize(), fall = new THREE.Vector3(0.5 * n.x + 0.3 * (random() - 0.5), -1, 0);
    // Down along the head, and off it by `lift`.
    const way = fall.addScaledVector(out, -fall.dot(out)).normalize().addScaledVector(out, lift).normalize(), shape = new THREE.ConeGeometry(thick, long, 14, 5), p = shape.getAttribute("position");
    for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) * 0.5);
    shape.computeVertexNormals();
    const side = new THREE.Vector3().crossVectors(way, out).normalize(), face = new THREE.Vector3().crossVectors(side, way);
    shape.applyMatrix4(new THREE.Matrix4().makeBasis(side, way, face));
    const mid = from.addScaledVector(way, long * 0.4).addScaledVector(out, -thick * 0.28);
    all.add(shape.translate(mid.x, mid.y, mid.z), cream.clone().lerp(white, random()));
  };
  for (let row = 0; row < 8; row++) {
    const lat = 1.2 - row * 0.232, n = Math.round(5 + 9 * Math.cos(lat)), wide = 1.45;
    for (let i = 0; i < n; i++) lock(lat + 0.07 * (random() - 0.5), -wide + ((i + (row % 2) * 0.5) / (n - 0.5)) * 2 * wide, 0.078 + 0.028 * random(), 0.034 + 0.008 * random(), 0.12 + 0.045 * row);
  }
  return all.mesh(matte(0.85, 0));
}

/** His scarf, on the wind that blows up there: its two ends, out from his neck to the left. `waves` has them where they are at a time; at 0 they are as they were cut. */
function scarf(): { readonly mesh: THREE.Mesh; waves(time: number): void } {
  const along: number[] = [];
  const spots: number[] = [], inks: number[] = [], faces: number[] = [], n = 80, m = 6;
  const end = (points: readonly V3[], broad: number, phase: number, cloth: string, hem: string) => {
    const way = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), first = spots.length / 3, light = new THREE.Color(cloth), dark = light.clone().multiplyScalar(0.62), tip = new THREE.Color(hem), gold = new THREE.Color("#ffcf62");
    for (let i = 0; i <= n; i++) {
      const u = i / n, p = way.getPoint(u), wide = broad * (0.55 + 0.6 * u) * Math.min(1, (1 - u) * 5.2 + 0.02), turn = 0.75 * Math.sin(u * 8 + phase);
      for (let k = 0; k <= m; k++) {
        const s = (k / m) * 2 - 1;
        // Cloth: thin, and rippled along its length.
        spots.push(p.x, p.y + Math.cos(turn) * wide * s, p.z + Math.sin(turn) * wide * s + 0.006 * Math.sin(k * 2.1 + u * 9));
        along.push(u);
        const c = u > 0.78 && u < 0.82 ? gold : u >= 0.82 ? tip : light.clone().lerp(dark, 0.5 + 0.5 * Math.sin(k * 2.1 + u * 9 + 0.8));
        inks.push(c.r, c.g, c.b);
      }
    }
    for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) { const a = first + i * (m + 1) + k, b = a + m + 1; faces.push(a, b, a + 1, b, b + 1, a + 1); }
  };
  end([[0.02, -0.07, -0.1], [-0.08, -0.05, -0.16], [-0.2, -0.0, -0.17], [-0.32, -0.03, -0.14], [-0.45, 0.05, -0.16]], 0.046, 0.4, "#c96a18", "#8a3a16");
  end([[0.04, -0.09, -0.11], [-0.08, -0.095, -0.19], [-0.2, -0.05, -0.215], [-0.33, -0.095, -0.18], [-0.47, -0.035, -0.2], [-0.56, -0.05, -0.21]], 0.052, 1.5, "#f59222", "#b04e1c");
  const shape = new THREE.BufferGeometry();
  shape.setAttribute("position", new THREE.Float32BufferAttribute(spots, 3));
  shape.setAttribute("color", new THREE.Float32BufferAttribute(inks, 3));
  shape.setIndex(faces);
  shape.computeVertexNormals();
  const at = shape.getAttribute("position") as THREE.BufferAttribute;
  return {
    mesh: new THREE.Mesh(shape, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0, side: THREE.DoubleSide, emissive: "#2a1004" })),
    waves(time) {
      along.forEach((u, i) => {
        const end = i < along.length / 2 ? 0 : 1.7, free = u * u, wave = (k: number, by: number) => Math.sin(u * k - time * by + end) - Math.sin(u * k + end);
        at.setY(i, spots[i * 3 + 1]! + free * (0.05 * wave(7, 6.1) + 0.022 * wave(13, 9.7)));
        at.setZ(i, spots[i * 3 + 2]! + free * 0.045 * wave(6, 5.2));
      });
      at.needsUpdate = true;
      shape.computeVertexNormals();
    },
  };
}

/** His back to us: the lantern held out over the rail toward her, his wings folded down. As all of him is laid over to the other side, right and left change places in it. */
const LOOKS: Pose = { arm: [-0.94, 0.78, -0.12], hand: [0.5, -0.5, -0.7], wings: [0.72, 0.6, 0], legs: [[0.05, 0.08], [-0.05, 0.08]], scarf: -0.35, tilt: 0.06 };
/** Where his lantern's hand goes as he holds it up. */
const HELD_UP = [-0.72, 1.15, -0.1] as const;
/** How far his wings hang, each in its own plane, and how far his head is turned after her. */
const HANG = 0.68, AFTER = -0.42;

const mix = (a: number, b: number, k: number): number => a + (b - a) * k;

/** A soft round of light in the air, added to what is behind it. */
let soft: THREE.CanvasTexture | null = null;
function halo(ink: string): THREE.Sprite {
  if (soft === null) {
    const flat = document.createElement("canvas"), pen = flat.getContext("2d")!, g = pen.createRadialGradient(64, 64, 0, 64, 64, 64);
    flat.width = flat.height = 128;
    for (const [o, a] of [[0, 1], [0.08, 0.78], [0.25, 0.34], [0.55, 0.1], [1, 0]] as const) g.addColorStop(o, `rgb(255 255 255 / ${a})`);
    pen.fillStyle = g;
    pen.fillRect(0, 0, 128, 128);
    soft = new THREE.CanvasTexture(flat);
  }
  const it = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, color: ink, blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, transparent: true, opacity: 0 }));
  it.renderOrder = 9;
  return it;
}
const shines = (it: THREE.Sprite, at: THREE.Vector3, wide: number, power: number): void => { it.position.copy(at); it.scale.setScalar(wide); it.material.opacity = Math.max(0, power); it.visible = power > 0.004; };

/** The same as an eye: it opens from a line. */
const looks = (it: THREE.Sprite, at: THREE.Vector3, wide: number, open: number, lid: number): void => { shines(it, at, wide, open); it.scale.y = wide * 0.66 * open * lid; };

/** One arm of a far beacon's beam, from its lamp out along x. */
function ray(): THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial> {
  const it = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(0.5, 0, 0), new THREE.ShaderMaterial({
    uniforms: { power: { value: 0 } }, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: "varying vec2 at; void main() { at = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: "varying vec2 at; uniform float power; void main() { float wide = .03 + .4 * at.x, off = at.y / wide; gl_FragColor = vec4(vec3(1., .8, .46) * power * exp(-off * off * 2.4) * pow(1. - at.x, 1.4), 1.); }",
  }));
  it.renderOrder = 8;
  it.frustumCulled = false;
  return it;
}

export type AloftStage = {
  /** Px of the page, and points to each. */
  size(w: number, h: number, sharp: number): void;
  /** Mixes its paint on the graphics card's own time. */
  ready(): Promise<void>;
  draw(now: Aloft): void;
  drop(): void;
};

export function makeAloft(canvas: HTMLCanvasElement, shadows: number): AloftStage {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, powerPreference: "high-performance" });
  renderer.autoClear = false;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const night = makeNight(1, 0), scene = new THREE.Scene(), out = new THREE.Scene(), afar = new THREE.Group();
  let half = 4.6;

  // ---- on the water, and over it
  const boat = ferry(HER.long), way = (BACK * (EYE - SEA)) / (EYE - HER.y);
  boat.rotation.y = -0.25;
  const eclipse = makeFoe("moth_3_boss"), over = new THREE.Group(), away = IT_FAR / BACK;
  over.add(eclipse.root);
  afar.add(coast(), boat, over);
  const moonOut = new THREE.DirectionalLight("#dfeaff", 1.7);
  moonOut.position.set(-2, 5, 1.5);
  out.add(afar, new THREE.HemisphereLight("#9fc4ff", "#0d1a30", 0.7), moonOut);
  const aboard = halo("#ffa84a"), crown = halo("#7a5cff"), lamps = TOWERS.map(({ x, far, foot, high }) => {
    const k = far / BACK, near = 1 - 4 / far, lamp = new THREE.Vector3(x * k * near, (SEA + (foot + 0.78 * high) * k) * near, BACK - far + 4), glow = halo("#ffc46a"), core = halo("#fff2cc"), rays = [ray(), ray()];
    out.add(glow, core, ...rays);
    return { k, lamp, glow, core, rays, x };
  });
  // The keeper that has the first beacon now: two eyes in its lamp room.
  const eyesFar = [halo("#ff5a3c"), halo("#ff5a3c")];
  out.add(aboard, crown, ...eyesFar);

  // ---- on the gallery
  const pip = makePip(), stand = new THREE.Group(), size = 4.05, { lantern: hung, head, wings, feet, scarf: tail } = pip.joints, near = new THREE.Group(), silk = scarf();
  pip.light(1);
  pip.animate(0, 0, 0);
  const poses = (now: Aloft): void => {
    const { raised, starts, time } = now, breath = Math.sin(time * 1.7);
    strike(pip.joints, { ...LOOKS, arm: [0, 1, 2].map((i) => mix(LOOKS.arm[i]!, HELD_UP[i]!, raised) + (i === 1 ? 0.02 * breath : 0)) as unknown as Pose["arm"], nod: -0.05 * starts - 0.08 * raised, tilt: 0.06 + 0.012 * Math.sin(time * 0.8) }, [-172, -8]);
    const open = mix(HANG, 0.1, now.opens) - 0.1 * starts + 0.018 * breath + 0.05 * now.beats * Math.sin(time * 34);
    wings.forEach((wing, i) => { wing.children[0]!.rotation.z = (i === 0 ? 1 : -1) * open; });
    head.rotation.y += AFTER + 0.04 * Math.sin(time * 0.6);
    pip.feelers.forEach((f, i) => { f.rotation.z = (i === 0 ? -1 : 1) * (0.05 * Math.sin(time * 2.3 + i) + 0.28 * starts); f.rotation.x = 0.06 * Math.sin(time * 1.4 + i * 2) - 0.2 * starts; });
  };
  poses(SETTLED);
  head.add(fur());
  tail.visible = false;
  pip.joints.body.add(silk.mesh);
  for (const wing of wings) ((wing.children[0] as THREE.Mesh).material as THREE.MeshStandardMaterial).emissiveIntensity = 0.13;
  for (const o of [...hung.children]) if (o instanceof THREE.Mesh) o.visible = false;
  hung.add(fineLantern());
  stand.add(pip.root);
  stand.scale.set(-size, size, size);
  stand.updateMatrixWorld(true);
  const soles = new THREE.Box3();
  for (const foot of feet) soles.expandByObject(foot, true);
  const stood = new THREE.Vector3(-2.1, DECK - soles.min.y, -1.1);
  stand.position.copy(stood);
  near.add(gallery(), stand);
  scene.add(near);
  scene.updateMatrixWorld(true);
  const lamp = pip.lamp.getWorldPosition(new THREE.Vector3()), burn = { value: 0 }, turn = { value: 0 }, glassLamp = lamp.clone();
  near.add(lampRoom(glassLamp, burn, turn));
  scene.traverse((o) => { o.castShadow = o.receiveShadow = true; });
  const moon = new THREE.DirectionalLight("#cfe2ff", 4.6), sky = new THREE.HemisphereLight("#7fa8d8", "#101c34", 0.4), flame = new THREE.PointLight(WARM, 22, 11, 1.4);
  moon.position.set(4, 6.5, -11);
  Object.assign(moon.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 0.1, far: 34 });
  moon.shadow.mapSize.set(shadows, shadows);
  moon.shadow.bias = -0.001;
  // What comes through the silk of his wings, and back off the rail, to the side of him we see; and the great lamp beside him.
  const back = new THREE.PointLight(WARM, 11, 9, 1.2), great = new THREE.PointLight("#ffc678", 0, 16, 1.1), held = halo("#ff9c3c"), beside = halo("#ffb95e");
  // Two eyes open in the dark of it: this beacon has a keeper of its own.
  const eyes = [halo("#ff5a30"), halo("#ff5a30")], pupils = [halo("#ffd9a8"), halo("#ffd9a8")];
  scene.add(moon, sky, flame, back, great, held, beside, ...eyes, ...pupils);

  const glow = (x: number, y: number, z: number, reach: number, power: number): Glow => ({ x, y, z, reach, power, color: WARM.clone() });
  const pen = (what: THREE.Scene, by: THREE.Camera) => renderer.render(what, by), at = new THREE.Vector3();

  function set(now: Aloft): void {
    const { time, ground, eye } = now, up = ground - SEA;
    // ---- far off
    afar.position.set(0, up, 0);
    boat.position.set(((HER.x + now.ferry) * way) / BACK, SEA + 0.12 * Math.sin(time * 0.9), BACK - way);
    boat.rotation.z = 0.02 * Math.sin(time * 0.7);
    over.scale.setScalar(now.it.tall * away);
    over.position.set(now.it.x * away, eye + (now.it.y - eye) * away - up, BACK - IT_FAR);
    eclipse.animate(4.2 + time, now.it.strikes, 0);
    shines(aboard, at.set(boat.position.x, ground + 1.5, boat.position.z + 1), way * 0.115, 0.5 + 0.03 * Math.sin(time * 5));
    shines(crown, at.set(over.position.x, over.position.y + up, over.position.z - 1), now.it.tall * away * 1.9, now.it.there * (0.26 + 0.5 * now.it.strikes));
    lamps.forEach(({ k, lamp: far, glow: wide, core, rays, x }, i) => {
      const on = now.lit[i as 0 | 1], a = now.turn + i * 1.9 + x;
      at.copy(far).setY(far.y + up);
      shines(wide, at, k * (0.62 + 0.5 * Math.max(0, Math.cos(a)) ** 8), on * 0.75);
      shines(core, at, k * 0.2, on);
      rays.forEach((r, j) => { const side = Math.sin(a + j * Math.PI), long = Math.abs(side); r.position.copy(at); r.rotation.z = side < 0 ? Math.PI : 0; r.scale.set(Math.max(0.01, long * 2.1 * k), 0.75 * k, 1); r.material.uniforms["power"]!.value = on * 0.62 * long; r.visible = on > 0.004; });
    });
    eyesFar.forEach((it, i) => looks(it, at.copy(lamps[0]!.lamp).add(new THREE.Vector3((i - 0.5) * 1.9, up, 1)), 2.6, now.eyes, now.blinks));

    // ---- on the gallery
    near.position.set(...now.off);
    poses(now);
    silk.waves(time);
    const { x, y, z, spin, bank } = now.leap;
    stand.position.set(stood.x + x, stood.y + y, stood.z + z);
    stand.rotation.set(spin, 0, bank);
    scene.updateMatrixWorld(true);
    pip.lamp.getWorldPosition(lamp);
    glassLamp.copy(lamp);
    const flicker = 1 + 0.05 * Math.sin(time * 11) * Math.sin(time * 6.3);
    flame.position.copy(lamp);
    flame.intensity = 22 * now.flame * flicker;
    back.position.set(lamp.x + 0.2, lamp.y - 1.1, lamp.z + 3.4);
    back.intensity = 11 * now.flame * flicker;
    shines(held, lamp, 2.5 + 0.9 * now.raised, 0.62 * now.flame * flicker);
    burn.value = now.lit[2];
    turn.value = now.turn * 1.3;
    great.position.set(ROOM.x + near.position.x, 0.6 + near.position.y, ROOM.z + near.position.z);
    great.intensity = 46 * now.lit[2];
    shines(beside, at.set(ROOM.x - 0.3 + near.position.x, 0.62 + near.position.y, 2.3), 6.4, 0.55 * now.lit[2]);
    eyes.forEach((it, i) => looks(it, at.set(2.14 + i * 0.4 + near.position.x, 0.78 + near.position.y, 2 + near.position.z), 0.74, now.eyes, now.blinks));
    pupils.forEach((it, i) => looks(it, eyes[i]!.position, 0.3, now.eyes, now.blinks));
    moon.intensity = 4.6 + 1.6 * (1 - now.cover);

    night.set({
      time: 4 + time, half, ground, sway: 0, glows: [glow(boat.position.x - 1.4, ground + 0.9, boat.position.z + 0.8, 5, 1.5), glow(boat.position.x + 1, ground + 0.9, boat.position.z + 0.8, 5, 1.5), glow(lamp.x, ground + 0.8, lamp.z, 4, 1.6 * now.near)], foes: [], rings: [], catching: { x: 0, z: 0, r: 0, power: 0 }, beacon: { ...beaconAt(0), fog: 0 },
      cover: now.cover, near: 1, calm: 0, blood: 0, dawn: 0, dark: 0.1 * now.cover, place: null, view: { eye, moon: [now.moon.x, now.moon.y - eye, now.moon.r] },
    });
  }

  return {
    size(w, h, sharp) {
      half = (2.5 * w) / h;
      renderer.setPixelRatio(sharp);
      renderer.setSize(w, h, false);
      night.size(w * sharp, h * sharp);
    },
    async ready() {
      set(SETTLED);
      await Promise.all([renderer.compileAsync(out, night.camera), renderer.compileAsync(scene, night.camera)]);
    },
    draw(now) {
      set(now);
      const { ground } = now;
      night.reflect(renderer, ground, pen, () => {
        afar.scale.y = -1;
        afar.position.y = ground + SEA;
        pen(out, night.camera);
        afar.scale.y = 1;
        afar.position.y = ground - SEA;
      });
      renderer.setClearColor(0x000000, 1);
      renderer.clear();
      night.draw(pen);
      renderer.clearDepth();
      pen(out, night.camera);
      renderer.clearDepth();
      pen(scene, night.camera);
    },
    drop() {
      for (const all of [scene, out]) all.traverse((o) => { if (o instanceof THREE.Mesh || o instanceof THREE.Sprite) { o.geometry.dispose(); for (const m of [o.material].flat() as THREE.Material[]) m.dispose(); } });
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}

export function drawAloft(canvas: HTMLCanvasElement): string {
  const { clientWidth: w, clientHeight: h } = canvas, stage = makeAloft(canvas, 4096);
  stage.size(w, h, 2);
  stage.draw(SETTLED);
  const flat = document.createElement("canvas"), pen = flat.getContext("2d")!;
  [flat.width, flat.height] = [w, h];
  pen.imageSmoothingQuality = "high";
  pen.drawImage(canvas, 0, 0, w, h);
  // The first thing a run waits for on a slow line (stills.ts).
  return flat.toDataURL("image/webp", 0.72);
}
