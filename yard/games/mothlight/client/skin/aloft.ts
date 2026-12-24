// The first picture of the opening: Pip's back, high up at the rail of a dark lighthouse, far below him on the water the four
// lit windows of his sister's ferry, and over her the Eclipse, that put the lighthouses out. The sea and the sky are the fights' own (night.ts), seen from the height of
// the lamp; the gallery, the dead lamp, the coast and the ferry are built here. `node export-panels.mjs harbour` draws it.

import * as THREE from "three";
import type { Pose } from "./figures.ts";
import { strike } from "./figures.ts";
import { makeFoe } from "./foes.ts";
import { beaconAt } from "./light.ts";
import type { Glow } from "./night.ts";
import { makeNight } from "./night.ts";
import { Clay, dice } from "./paint.ts";
import { makePip } from "./pip.ts";

type V3 = THREE.Vector3Tuple;
/** How high on the glass the eye is, how far behind it, and how far under it the sea lies. The glass is five high, 0 in its middle. */
const EYE = 0.88, BACK = 5, SEA = -9.6;
/** The gallery's floor and its rail's top; the middle it goes round, and how far out from that the rail runs. */
const DECK = -1.95, RAIL = -0.42, ROUND = { x: 0.9, z: 3.2 }, OUT = 5.95;
/** The lamp room's own middle. */
const ROOM = { x: 3.85, z: 1.0 };
/** Where the ferry is seen on the glass, and how long she is, in the world. */
const HER = { x: 0.98, y: 0.3, long: 9.2 };
/** Where the Eclipse is, and how tall. */
const IT = { x: 0.82, y: 1.34, tall: 1.34, far: 150 };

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
    uniform vec3 moon, lamp;
    void main() {
      vec3 v = normalize(cameraPosition - at), m = normalize(n);
      float edge = pow(1. - max(dot(m, v), 0.), 2.4);
      vec3 l = lamp - at;
      float warm = pow(max(dot(reflect(-normalize(l), m), v), 0.), 34.) + .22 * pow(max(dot(reflect(-normalize(l), m), v), 0.), 5.);
      float cold = pow(max(dot(reflect(-normalize(moon), m), v), 0.), 26.);
      vec3 c = vec3(.004, .016, .024) + vec3(.03, .115, .14) * edge + vec3(.012, .04, .052) * max(m.y, 0.) + vec3(.55, .85, .95) * cold * .5 + vec3(1., .56, .2) * warm * .9;
      gl_FragColor = vec4(c, clamp(.72 + edge * .3 + warm + cold, 0., 1.));
      #include <colorspace_fragment>
    }`,
};

/** The lamp that should burn here: a beehive of glass in its cage, and no light in it. */
function deadLamp(lamp: THREE.Vector3): THREE.Group {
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
  const lens = glass.mesh(new THREE.ShaderMaterial({ ...GLASS, uniforms: { moon: { value: new THREE.Vector3(-0.5, 0.75, -0.2) }, lamp: { value: lamp } }, transparent: true }));
  frame.post(BRASS, x, foot, z, 0.62, 0.5, 0.36, 40);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + 0.1; for (let k = 0; k < 14; k++) { const p = (t: number): V3 => { const u = t * 2 - 1; return at(a, 1.12 * Math.sqrt(1 - 0.78 * u * u) + 0.02, mid + u * tall); }; frame.bar(BRASS, p(k / 14), p((k + 1) / 14), 0.022, 6); } }
  all.add(frame.mesh(matte(0.45, 0.45)), roof.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0, side: THREE.DoubleSide })), lens);
  return all;
}

/** Headlands on the sea's edge, and on two of them the other beacons, as dark as this one. */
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
  const tower = (x: number, far: number, foot: number, high: number) => {
    const k = far / BACK, y = SEA + foot * k, part = (color: string, from: number, to: number, a: number, b: number) => land.post(color, x * k, y + from * high * k, BACK - far, a * high * k, b * high * k, (to - from) * high * k, 14);
    part("#53707c", 0, 0.68, 0.12, 0.08), part("#203540", 0.68, 0.72, 0.13, 0.13), part("#0b1820", 0.72, 0.84, 0.07, 0.07), part("#203540", 0.84, 0.87, 0.11, 0.1), part("#203540", 0.87, 1, 0.09, 0.005);
  };
  ridge(-6, -1.6, 330, 0.24, "#28505c");
  ridge(-6.6, -3.0, 165, 0.36, "#1f424e");
  ridge(-0.5, 2.4, 380, 0.18, "#2c5662");
  ridge(1.0, 4.4, 200, 0.3, "#234853");
  tower(-3.68, 165, 0.3, 0.42);
  tower(1.95, 200, 0.22, 0.38);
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

/** His scarf, on the wind that blows up there: its two ends, out from his neck to the left. */
function scarf(): THREE.Mesh {
  const spots: number[] = [], inks: number[] = [], faces: number[] = [], n = 80, m = 6;
  const end = (points: readonly V3[], broad: number, phase: number, cloth: string, hem: string) => {
    const way = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), first = spots.length / 3, light = new THREE.Color(cloth), dark = light.clone().multiplyScalar(0.62), tip = new THREE.Color(hem), gold = new THREE.Color("#ffcf62");
    for (let i = 0; i <= n; i++) {
      const u = i / n, p = way.getPoint(u), wide = broad * (0.55 + 0.6 * u) * Math.min(1, (1 - u) * 5.2 + 0.02), turn = 0.75 * Math.sin(u * 8 + phase);
      for (let k = 0; k <= m; k++) {
        const s = (k / m) * 2 - 1;
        // Cloth: thin, and rippled along its length.
        spots.push(p.x, p.y + Math.cos(turn) * wide * s, p.z + Math.sin(turn) * wide * s + 0.006 * Math.sin(k * 2.1 + u * 9));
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
  return new THREE.Mesh(shape, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0, side: THREE.DoubleSide, emissive: "#2a1004" }));
}

/** His back to us: the lantern held out over the rail toward her, his wings folded down. As all of him is laid over to the other side, right and left change places in it. */
const LOOKS: Pose = { arm: [-0.94, 0.78, -0.12], hand: [0.5, -0.5, -0.7], wings: [0.72, 0.6, 0], legs: [[0.05, 0.08], [-0.05, 0.08]], scarf: -0.35, tilt: 0.06 };
/** How far his wings hang, each in its own plane, and how far his head is turned after her. */
const HANG = 0.68, AFTER = -0.42;

export function drawAloft(canvas: HTMLCanvasElement): string {
  const { clientWidth: w, clientHeight: h } = canvas, half = (2.5 * w) / h, SHARP = 2;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.autoClear = false;
  renderer.setPixelRatio(SHARP);
  renderer.setSize(w, h, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const night = makeNight(1, 0), scene = new THREE.Scene(), out = new THREE.Scene(), afar = new THREE.Group();
  night.size(w * SHARP, h * SHARP);

  // ---- on the water
  const boat = ferry(HER.long), way = (BACK * (EYE - SEA)) / (EYE - HER.y);
  boat.position.set((HER.x * way) / BACK, SEA, BACK - way);
  boat.rotation.y = -0.25;
  const eclipse = makeFoe("moth_3_boss"), over = new THREE.Group(), away = IT.far / BACK;
  eclipse.animate(4.2, 0, 0);
  over.add(eclipse.root);
  over.scale.setScalar(IT.tall * away);
  over.position.set(IT.x * away, EYE + (IT.y - EYE) * away, BACK - IT.far);
  afar.add(coast(), boat, over);
  const moonOut = new THREE.DirectionalLight("#dfeaff", 1.7);
  moonOut.position.set(-2, 5, 1.5);
  out.add(afar, new THREE.HemisphereLight("#9fc4ff", "#0d1a30", 0.7), moonOut);

  // ---- on the gallery
  const pip = makePip(), stand = new THREE.Group(), size = 4.05, { lantern: hung, head, wings, feet, scarf: tail } = pip.joints;
  pip.light(1);
  pip.animate(0, 0, 0);
  strike(pip.joints, LOOKS, [-172, -8]);
  wings.forEach((wing, i) => { wing.children[0]!.rotation.z = (i === 0 ? 1 : -1) * HANG; });
  head.rotation.y += AFTER;
  head.add(fur());
  tail.visible = false;
  pip.joints.body.add(scarf());
  for (const wing of wings) ((wing.children[0] as THREE.Mesh).material as THREE.MeshStandardMaterial).emissiveIntensity = 0.13;
  for (const o of [...hung.children]) if (o instanceof THREE.Mesh) o.visible = false;
  hung.add(fineLantern());
  stand.add(pip.root);
  stand.scale.set(-size, size, size);
  stand.updateMatrixWorld(true);
  const soles = new THREE.Box3();
  for (const foot of feet) soles.expandByObject(foot, true);
  stand.position.set(-2.1, DECK - soles.min.y, -1.1);
  scene.add(gallery(), stand);
  scene.updateMatrixWorld(true);
  const lamp = pip.lamp.getWorldPosition(new THREE.Vector3());
  scene.add(deadLamp(lamp));
  scene.traverse((o) => { o.castShadow = o.receiveShadow = true; });
  const moon = new THREE.DirectionalLight("#cfe2ff", 4.6), sky = new THREE.HemisphereLight("#7fa8d8", "#101c34", 0.4), flame = new THREE.PointLight(WARM, 22, 11, 1.4);
  moon.position.set(4, 6.5, -11);
  Object.assign(moon.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 0.1, far: 34 });
  moon.shadow.mapSize.set(4096, 4096);
  moon.shadow.bias = -0.001;
  flame.position.copy(lamp);
  // What comes through the silk of his wings, and back off the rail, to the side of him we see.
  const back = new THREE.PointLight(WARM, 11, 9, 1.2);
  back.position.set(lamp.x + 0.2, lamp.y - 1.1, lamp.z + 3.4);
  scene.add(moon, sky, flame, back);

  // ---- all of it, over the night it stands in
  const glow = (x: number, y: number, z: number, reach: number, power: number): Glow => ({ x, y, z, reach, power, color: WARM.clone() });
  const draw = (what: THREE.Scene, by: THREE.Camera) => renderer.render(what, by);
  night.set({
    time: 4, half, ground: SEA, sway: 0, glows: [glow(boat.position.x - 1.4, SEA + 0.9, boat.position.z + 0.8, 5, 1.5), glow(boat.position.x + 1, SEA + 0.9, boat.position.z + 0.8, 5, 1.5)], foes: [], rings: [], catching: { x: 0, z: 0, r: 0, power: 0 }, beacon: { ...beaconAt(0), fog: 0 },
    cover: 1, near: 1, calm: 0, blood: 0, dawn: 0, dark: 0.1, place: null, view: { eye: EYE, moon: [IT.x, IT.y - EYE, IT.tall * 0.36] },
  });
  night.reflect(renderer, SEA, draw, () => {
    afar.scale.y = -1;
    afar.position.y = 2 * SEA;
    draw(out, night.camera);
    afar.scale.y = 1;
    afar.position.y = 0;
  });
  renderer.setClearColor(0x000000, 1);
  renderer.clear();
  night.draw(draw);
  renderer.clearDepth();
  draw(out, night.camera);
  renderer.clearDepth();
  draw(scene, night.camera);

  // ---- the air round what burns
  const flat = document.createElement("canvas"), pen = flat.getContext("2d")!;
  [flat.width, flat.height] = [w, h];
  pen.imageSmoothingQuality = "high";
  pen.drawImage(canvas, 0, 0, w, h);
  pen.globalCompositeOperation = "lighter";
  const seen = (p: THREE.Vector3): readonly [number, number] => { const q = p.clone().project(night.camera); return [(w * (1 + q.x)) / 2, (h * (1 - q.y)) / 2]; };
  const halo = ([x, y]: readonly [number, number], r: number, stops: readonly (readonly [number, string])[]) => {
    const g = pen.createRadialGradient(x, y, 0, x, y, r);
    for (const [o, c] of stops) g.addColorStop(o, c);
    pen.fillStyle = g;
    pen.fillRect(x - r, y - r, 2 * r, 2 * r);
  };
  halo(seen(lamp), h * 0.36, [[0, "rgb(255 190 96 / 0.44)"], [0.25, "rgb(255 150 50 / 0.14)"], [1, "rgb(255 130 40 / 0)"]]);
  halo(seen(boat.localToWorld(new THREE.Vector3(-0.5, 1.6, 0.9))), h * 0.13, [[0, "rgb(255 190 96 / 0.42)"], [0.35, "rgb(255 150 50 / 0.13)"], [1, "rgb(255 130 40 / 0)"]]);
  return flat.toDataURL("image/webp", 0.86);
}
