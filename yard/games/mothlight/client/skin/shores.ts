// The three shores, in the round: a harbour of glass, a drowned choir, black needles in the open sea. Each stands on the
// water (y 0) with its beacon on it, dark: what lights it is night.ts's to say.

import * as THREE from "three";
import type { Random } from "./paint.ts";
import { Clay } from "./paint.ts";

type P = THREE.Vector3Tuple;

export type Shore = {
  readonly root: THREE.Group;
  /** Where the beacon's lamp burns. */
  readonly lamp: THREE.Vector3;
  /** The panes, the lens and the windows: lit from 0 to 1, a window later than the one under it. `live` 0: what glows by itself is out. */
  light(lamp: number, windows: number, live: number): void;
  /** What rides on the water, moved by it. */
  bob(time: number): void;
  /** Of a beacon made `alone`: the needles that stand left of it, for the picture to draw off (scenes/end.ts). */
  readonly aside?: THREE.Mesh;
};

const LAMP = new THREE.Color("#ffe2a0"), WINDOW = new THREE.Color("#ffbe62");

function glassy(color: string) {
  return new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 });
}

/** The lens and the panes of a lamp room `r` wide and `h` high, its foot at `y`. */
function lampRoom(root: THREE.Group, y: number, r: number, h: number) {
  const lens = new THREE.Mesh(new THREE.SphereGeometry(r * 0.62, 20, 14).scale(1, (h / r) * 0.62, 1).translate(0, y + h / 2, 0), new THREE.MeshBasicMaterial({ color: 0x0b1420 }));
  const panes = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 20, 1, true).translate(0, y + h / 2, 0), glassy("#ffcf7a"));
  root.add(lens, panes);
  return (on: number) => {
    lens.material.color.setRGB(0.012, 0.022, 0.035).lerp(LAMP, on).multiplyScalar(1 + on * 1.6);
    panes.material.opacity = on * 0.75;
  };
}

function windows(root: THREE.Group, places: readonly { readonly at: P; readonly w: number; readonly h: number; readonly turn?: number }[]) {
  const lit = places.map(({ at, w, h, turn = 0 }) => {
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateY(turn).translate(...at), new THREE.MeshBasicMaterial({ color: 0x060b16 }));
    root.add(pane);
    return pane.material;
  });
  return (on: number) => lit.forEach((m, i) => {
    const mine = Math.min(1, Math.max(0, on * (lit.length + 1) - i));
    m.color.setRGB(0.004, 0.008, 0.018).lerp(WINDOW, mine);
  });
}

const matte = () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, metalness: 0.04 });

function rocks(clay: Clay, random: Random, colors: readonly string[], n: number, wide: number, high: number, deep = 1.6) {
  for (let i = 0; i < n; i++) {
    const x = (random() * 2 - 1) * wide, near = 1 - Math.abs(x) / wide;
    const h = high * (0.18 + 0.82 * near) * (0.45 + random() * 0.75), w = 0.3 + random() * 0.75;
    clay.rock(colors[i % colors.length]!, x, h * 0.12, (random() * 2 - 1) * deep, w, h, w * (0.7 + random() * 0.6), random);
  }
}

/** Far hills, one behind another, as cut paper is stood in a toy theatre: solid, so the moon finds their edges. */
function hills(root: THREE.Group, random: Random, color: string, z: number, base: number, rise: number) {
  const clay = new Clay();
  const step = 2.2, half = 62;
  let last: P[] | null = null;
  for (let x = -half; x <= half; x += step) {
    const away = Math.max(0, (Math.abs(x) - base) / (half - base)) ** 0.7;
    const h = away === 0 ? -1 : rise * away * (0.45 + random() * 0.9);
    const row: P[] = [[x, h, z - 3], [x + random(), h * 0.42, z + random() * 1.2], [x, -0.6, z + 2.2]];
    if (last !== null) for (let k = 0; k < 2; k++) {
      const quad = new THREE.BufferGeometry();
      quad.setAttribute("position", new THREE.Float32BufferAttribute([...last[k]!, ...last[k + 1]!, ...row[k]!, ...row[k]!, ...last[k + 1]!, ...row[k + 1]!], 3));
      quad.computeVertexNormals();
      clay.add(quad, color, true);
    }
    last = row;
  }
  root.add(clay.mesh(matte()));
}

/**
 * The glass the harbour is named for: net floats and stoppered bottles on the water, each with a little cold light in it,
 * which the beacon's turns warm. Where they lie (from the beacon, toward you), their size, and whether a float or a bottle.
 */
const GLASS = [[-3.3, 4.7, 0.34, 0], [-2.55, 5.6, 0.27, 1], [-1.75, 4.9, 0.4, 0], [-0.95, 5.9, 0.24, 1], [1.15, 5.7, 0.3, 0], [1.95, 4.8, 0.36, 1], [5.6, 5.2, 0.38, 0], [6.7, 4.6, 0.3, 1], [7.7, 5.7, 0.32, 0], [-7.7, 5.2, 0.34, 0], [-8.7, 4.4, 0.3, 1]] as const;

function floats(root: THREE.Group) {
  const skin = new THREE.ShaderMaterial({
    uniforms: { warm: { value: 0 }, live: { value: 1 } }, transparent: true,
    vertexShader: `varying vec3 n, v; varying float up; void main() { up = position.y; vec4 at = modelViewMatrix * vec4(position, 1.); n = normalize(normalMatrix * normal); v = normalize(-at.xyz); gl_Position = projectionMatrix * at; }`,
    fragmentShader: `varying vec3 n, v; varying float up; uniform float warm, live;
      void main() {
        float edge = pow(1. - abs(dot(normalize(n), normalize(v))), 2.2);
        float heart = exp(-(up + .25) * (up + .25) * 5.) * pow(abs(dot(normalize(n), normalize(v))), 1.6);
        vec3 cold = vec3(.03, .30, .31), lamp = vec3(1., .62, .22);
        vec3 c = vec3(.004, .030, .040) + mix(cold, lamp, warm * .75) * (edge * .8 + heart * (.55 + 1.1 * warm)) * live;
        c += vec3(.75, .95, .9) * smoothstep(.93, .985, dot(normalize(n), normalize(vec3(-.55, .62, .56)))) * .55 * live;
        gl_FragColor = vec4(c, clamp(.42 + edge * .5 + heart * .3, 0., 1.));
        #include <colorspace_fragment>
      }`,
  });
  const curve = (points: readonly (readonly [number, number])[]) => new THREE.LatheGeometry(points.map(([r, h]) => new THREE.Vector2(r, h)), 18);
  const ball = new THREE.SphereGeometry(1, 20, 14), bottle = curve([[0, -1.1], [0.6, -1.06], [0.74, -0.85], [0.76, 0.25], [0.6, 0.62], [0.27, 0.9], [0.24, 1.35], [0.31, 1.4], [0.31, 1.5], [0, 1.5]]);
  // Cords round a float; wax and a cork on a bottle.
  const cords = new Clay(), cork = new Clay();
  for (let i = 0; i < 3; i++) cords.add(new THREE.TorusGeometry(1.015, 0.035, 5, 26).rotateY((i * Math.PI) / 3), "#5a5346");
  cords.add(new THREE.TorusGeometry(1.015, 0.035, 5, 26).rotateX(Math.PI / 2), "#5a5346").add(new THREE.TorusGeometry(0.2, 0.05, 5, 12).translate(0, 1.16, 0), "#5a5346");
  cork.post("#7a5a3c", 0, 1.42, 0, 0.2, 0.22, 0.28, 10).add(new THREE.TorusGeometry(0.29, 0.045, 5, 14).rotateX(Math.PI / 2).translate(0, 1.2, 0), "#5a5346");
  const tied = [cords.mesh(matte()), cork.mesh(matte())] as const;
  const all = GLASS.map(([x, z, size, kind], i) => {
    const one = new THREE.Group();
    one.add(new THREE.Mesh(kind === 0 ? ball : bottle, skin), tied[kind].clone());
    one.position.set(x, 0, z);
    one.scale.setScalar(size);
    one.rotation.set(0, i * 1.3, kind === 0 ? 0.3 : i % 4 === 1 ? 0.42 : -0.3);
    root.add(one);
    return { one, lean: one.rotation.z, size };
  });
  return {
    light: (warm: number, live: number) => { skin.uniforms["warm"]!.value = warm; skin.uniforms["live"]!.value = live; },
    bob: (t: number) => all.forEach(({ one, lean, size }, i) => {
      one.position.y = size * (0.42 + 0.1 * Math.sin(t * 1.1 + i * 1.9));
      one.rotation.z = lean + 0.09 * Math.sin(t * 0.8 + i * 2.3);
    }),
  };
}

function harbour(root: THREE.Group, random: Random, alone: boolean, bare: boolean): Shore {
  const rock = ["#24405a", "#1b3148", "#2f4f66"], white = "#c9d4d6", red = "#a4413b", iron = "#152033";
  const land = new Clay();
  if (!bare) rocks(land, random, rock, 58, 3.5, 1.35);
  if (!bare) for (const side of [-1, 1]) for (let i = 0; i < 9; i++) land.box(rock[i % 3]!, side * (3.6 + i * 0.95), 0.12, 0.5 + random() * 0.2, 0.92, 0.5 + random() * 0.14, 0.9, random() * 0.1);
  const y = 0.85;
  // The tower: white, two red bands, a gallery, a lamp room, a cap.
  const cuts = [[0.82, 0, white], [0.755, 1.05, red], [0.695, 1.75, white], [0.63, 2.45, red], [0.575, 3.05, white], [0.52, 3.75, white]] as const;
  for (let i = 0; i < cuts.length - 1; i++) land.post(cuts[i]![2], 0, y + cuts[i]![1], 0, cuts[i]![0], cuts[i + 1]![0], cuts[i + 1]![1] - cuts[i]![1], 28);
  land.post(iron, 0, y + 3.7, 0, 0.5, 0.74, 0.2, 28).post(iron, 0, y + 3.9, 0, 0.76, 0.76, 0.07, 28);
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    land.bar(iron, [Math.sin(a) * 0.73, y + 3.95, Math.cos(a) * 0.73], [Math.sin(a) * 0.73, y + 4.2, Math.cos(a) * 0.73], 0.014);
  }
  land.add(new THREE.TorusGeometry(0.73, 0.017, 5, 40).rotateX(Math.PI / 2).translate(0, y + 4.2, 0), iron);
  land.add(new THREE.TorusGeometry(0.73, 0.012, 5, 40).rotateX(Math.PI / 2).translate(0, y + 4.08, 0), iron);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.2;
    land.bar(iron, [Math.sin(a) * 0.43, y + 3.95, Math.cos(a) * 0.43], [Math.sin(a) * 0.43, y + 4.66, Math.cos(a) * 0.43], 0.022);
  }
  land.post(iron, 0, y + 3.95, 0, 0.44, 0.44, 0.1).post(red, 0, y + 4.64, 0, 0.56, 0.5, 0.07);
  land.add(new THREE.SphereGeometry(0.5, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.78, 1).translate(0, y + 4.7, 0), red);
  land.post(iron, 0, y + 5.05, 0, 0.09, 0.05, 0.12).bar(iron, [0, y + 5.1, 0], [0, y + 5.72, 0], 0.018);
  land.add(new THREE.ConeGeometry(0.09, 0.5, 3).rotateZ(-Math.PI / 2).translate(0.26, y + 5.62, 0), red, true);
  // The harbour: a mole of cut stone, roofs with no light in them, a crane.
  if (!alone) for (let i = 0; i < 9; i++) {
    const x = -9.4 - i * 1.15 - random() * 0.3, h = 0.55 + random() * 0.7, z = -2 - random() * 2;
    land.box("#22344a", x, 0.45 + h / 2, z, 0.9, h, 0.9);
    land.add(new THREE.ConeGeometry(0.78, 0.5 + random() * 0.25, 4).rotateY(Math.PI / 4).translate(x, 0.45 + h + 0.24, z), "#182438", true);
    land.box("#1d3044", x, 0.2, z + 0.2, 1.25, 0.55, 1.5);
  }
  if (!alone) land.bar(iron, [10.4, 0.3, -1], [10.4, 2.9, -1], 0.07).bar(iron, [10.4, 2.8, -1], [8.8, 3.4, -1], 0.05).bar(iron, [8.8, 3.4, -1], [8.8, 1.5, -1], 0.012).box("#22344a", 10.6, 0.3, -1, 2.4, 0.6, 1.2);
  root.add(land.mesh(matte()));
  const panes = windows(root, [0.62, 1.4, 2.12, 2.82, 3.42].map((h, i) => {
    const r = 0.85 - h * 0.081, a = [-0.2, 0.32, -0.28, 0.26, -0.1][i]!;
    return { at: [Math.sin(a) * r, y + h, Math.cos(a) * r] as P, w: 0.15, h: 0.25, turn: a };
  }));
  const lens = lampRoom(root, y + 4.03, 0.4, 0.62), lamp = new THREE.Vector3(0, y + 4.34, 0);
  if (alone) return { root, lamp, light: (on, win) => (lens(on), panes(win)), bob: () => {} };
  // Boats at their moorings, sails down.
  const boats = [[-6.4, 3.4, 0.9], [-4.7, 1.2, 0.62], [5.4, 2.6, 0.8], [7.6, 0.8, 0.66]].map(([x, z, s], i) => {
    const boat = new Clay();
    boat.add(new THREE.SphereGeometry(1, 14, 7, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(1.15, 0.42, 0.36).translate(0, 0.28, 0), i % 2 ? "#253a50" : "#33262e");
    boat.box("#6d665c", 0, 0.28, 0, 2.2, 0.04, 0.66).box("#2c3c50", -0.35, 0.44, 0, 0.6, 0.3, 0.36);
    boat.bar("#5d5448", [0.12, 0.2, 0], [0.12, 2.9, 0], 0.028).bar("#5d5448", [0.12, 0.75, 0], [-1.0, 0.8, 0], 0.03).bar("#8b8776", [0.05, 0.84, 0], [-0.92, 0.88, 0], 0.06);
    boat.bar("#2a3444", [0.12, 2.86, 0], [1.1, 0.32, 0], 0.007, 3).bar("#2a3444", [0.12, 2.86, 0], [-1.1, 0.32, 0], 0.007, 3);
    const mesh = boat.mesh(matte());
    mesh.position.set(x!, 0, z!);
    mesh.scale.setScalar(s!);
    mesh.rotation.y = i % 2 ? 0.5 : -0.35;
    root.add(mesh);
    return mesh;
  });
  const glass = floats(root);
  hills(root, random, "#1a3246", -9, 9, 5.6);
  hills(root, random, "#1e3e52", -24, 4, 6.5);
  return {
    root, lamp, light: (on, win, live) => (lens(on), panes(win), glass.light(on, live)),
    bob: (t) => {
      boats.forEach((b, i) => { b.rotation.z = 0.025 * Math.sin(t * 0.8 + i * 2); b.position.y = 0.02 * Math.sin(t * 0.9 + i); });
      glass.bob(t);
    },
  };
}

/** A pointed arch from `a` to `b` along x, its feet on two piers. */
function arch(clay: Clay, color: string, x: number, z: number, wide: number, high: number, thick: number, broken = 0) {
  clay.post(color, x - wide / 2, -0.4, z, thick * 1.15, thick, high * 0.6 + 0.4, 8).post(color, x + wide / 2, -0.4, z, thick * 1.15, thick, high * 0.6 + 0.4, 8);
  clay.box(color, x - wide / 2, high * 0.6, z, thick * 2.7, thick * 0.9).box(color, x + wide / 2, high * 0.6, z, thick * 2.7, thick * 0.9);
  const n = 7;
  for (const side of [-1, 1]) for (let i = 0; i < n; i++) {
    if (side === 1 && i >= n - broken) continue;
    const at = (k: number): P => {
      const u = k / n;
      return [x + (side * wide * Math.cos((u * Math.PI) / 2.35)) / 2 - side * 0.0, high * 0.6 + high * 0.46 * Math.sin((u * Math.PI) / 2.08), z];
    };
    const a = at(i), b = at(i + 1);
    clay.bar(color, a, b, thick * 0.82, 6);
  }
}

function choir(root: THREE.Group, random: Random, alone: boolean, bare: boolean): Shore {
  const stone = "#46557e", dark = "#2c3761", lead = "#1c2445", gold = "#a98a4e";
  const land = new Clay();
  if (!bare) rocks(land, random, [dark, "#273056", stone], 34, 2.9, 0.62);
  // The bell tower: square, buttressed, its belfry open for the lamp, a broken spire over it.
  const y = 0.25;
  land.box(stone, 0, y + 1.5, 0, 1.5, 3.2, 1.5).box(dark, 0, y + 3.14, 0, 1.72, 0.16).box(dark, 0, y + 1.7, 0, 1.6, 0.1).box(stone, 0, y + 0.2, 0, 1.9, 0.6);
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    land.box(dark, x * 0.78, y + 1.5, z * 0.78, 0.3, 3.1).box(stone, x * 0.64, y + 3.75, z * 0.64, 0.24, 1.1);
    land.add(new THREE.ConeGeometry(0.2, 0.75, 4).rotateY(Math.PI / 4).translate(x * 0.78, y + 3.6, z * 0.78), lead, true);
  }
  land.box(dark, 0, y + 4.36, 0, 1.62, 0.16);
  land.add(new THREE.ConeGeometry(1.04, 1.9, 4).rotateY(Math.PI / 4).translate(0, y + 5.36, 0), lead, true);
  land.bar(gold, [0, y + 6.25, 0], [0, y + 6.72, 0], 0.025).bar(gold, [-0.14, y + 6.52, 0], [0.14, y + 6.52, 0], 0.022);
  for (const x of [-0.5, 0.5]) land.add(new THREE.ConeGeometry(0.1, 0.26, 4).translate(x, y + 4.5, 0.72), lead, true);
  // What is left of the nave, up to its shoulders in the sea.
  const piers: readonly (readonly [number, number, number, number, number])[] = [[3.3, 0.6, 1.9, 2.7, 0], [5.4, 0.9, 2.0, 2.4, 0], [7.7, 1.2, 2.1, 2.9, 3], [-3.6, -0.6, 2.2, 3.2, 0], [-6.0, -0.2, 2.2, 2.6, 4], [10.2, 1.6, 2.2, 1.6, 6], [-9.6, 1.2, 2.4, 1.9, 5]];
  if (!bare) for (const [x, z, w, h, broken] of piers) arch(land, broken > 3 ? dark : stone, x, z, w, h, 0.15, broken);
  if (!bare) for (const [x, z, h] of [[-8.0, 2.6, 1.3], [8.9, 3.2, 0.9], [4.4, 3.3, 0.5], [-4.6, 3.0, 0.72]] as const) land.post(stone, x, -0.4, z, 0.22, 0.19, h + 0.4, 8).box(dark, x, h, z, 0.5, 0.12);
  // The great window, its rose still whole.
  const rose = new THREE.Vector3(-4.8, 2.7, -4.2);
  if (!bare) {
    land.box(stone, rose.x, 1.0, rose.z, 3.4, 2.4, 0.4).add(new THREE.ConeGeometry(2.0, 2.4, 4).rotateY(Math.PI / 4).scale(1.2, 1, 0.2).translate(rose.x, 4.4, rose.z - 0.05), stone, true);
    land.box(stone, rose.x - 1.7, 1.7, rose.z, 0.42, 4.2).box(stone, rose.x + 1.7, 1.7, rose.z, 0.42, 4.2);
    land.add(new THREE.ConeGeometry(0.34, 1.2, 4).translate(rose.x - 1.7, 4.4, rose.z), lead, true).add(new THREE.ConeGeometry(0.34, 1.2, 4).translate(rose.x + 1.7, 4.4, rose.z), lead, true);
    land.add(new THREE.TorusGeometry(0.86, 0.09, 6, 26).translate(rose.x, rose.y, rose.z + 0.28), dark);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      land.bar(dark, [rose.x, rose.y, rose.z + 0.28], [rose.x + Math.sin(a) * 0.86, rose.y + Math.cos(a) * 0.86, rose.z + 0.28], 0.035);
    }
  }
  if (!alone) for (const [x, h] of [[-13.5, 5.2], [13.8, 4.4], [16.4, 3.0]] as const) {
    land.box(dark, x, h * 0.32, -4, 1.3, h * 0.64).add(new THREE.ConeGeometry(0.98, h * 0.62, 4).rotateY(Math.PI / 4).translate(x, h * 0.95, -4), lead, true);
  }
  root.add(land.mesh(matte()));
  // The choir under the water still burns, blue, in every state of the sea.
  const glass = new THREE.Mesh(new THREE.CircleGeometry(0.84, 26).translate(rose.x, rose.y, rose.z + 0.24), new THREE.MeshBasicMaterial({ color: "#16305e" }));
  if (!bare) root.add(glass);
  const bell = new Clay();
  bell.add(new THREE.LatheGeometry([[0, 0.5], [0.12, 0.48], [0.2, 0.3], [0.24, 0.1], [0.36, 0]].map(([r, h]) => new THREE.Vector2(r, h)), 20), gold);
  const swing = bell.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, metalness: 0.6, side: THREE.DoubleSide }));
  swing.position.set(0, y + 3.24, 0.55);
  swing.scale.setScalar(0.62);
  root.add(swing);
  const panes = windows(root, [0.75, 1.45, 2.35].map((h) => ({ at: [0, y + h, 0.765] as P, w: 0.2, h: 0.5 })));
  const lens = lampRoom(root, y + 3.38, 0.36, 0.8);
  if (!alone) {
    hills(root, random, "#1a2350", -12, 13, 4.2);
    hills(root, random, "#222f63", -28, 6, 5.2);
  }
  return {
    root, lamp: new THREE.Vector3(0, y + 3.78, 0), light: (on, win) => (lens(on), panes(win)),
    bob: (t) => { swing.rotation.z = 0.1 * Math.sin(t * 0.7); glass.material.color.setRGB(0.012 + 0.006 * Math.sin(t * 0.9), 0.045 + 0.012 * Math.sin(t * 0.7), 0.13 + 0.03 * Math.sin(t * 0.5)); },
  };
}

function sound(root: THREE.Group, random: Random, alone: boolean, bare: boolean): Shore {
  const black = "#2a2238", slate = "#3a2f4c", iron = "#4a3550", rust = "#6d4350";
  const land = new Clay();
  const strays = new Clay(), needle = (clay: Clay, x: number, z: number, w: number, h: number) => {
    let up = -0.3, r = w;
    for (let i = 0; i < 4; i++) {
      const tall = h * [0.34, 0.28, 0.22, 0.24][i]!, next = i === 3 ? 0.02 : r * (0.7 + random() * 0.14);
      const cut = new THREE.CylinderGeometry(next, r, tall, 6).rotateY(random() * 6);
      clay.add(cut.translate(x + (random() - 0.5) * w * 0.3, up + tall / 2, z), i % 2 ? slate : black, true);
      up += tall * 0.93;
      r = next;
    }
  };
  // The needle the beacon stands on, cut flat, and the ones it does not.
  land.add(new THREE.CylinderGeometry(1.15, 1.75, 1.7, 7).translate(0, 0.6, 0), black, true).add(new THREE.CylinderGeometry(1.35, 1.2, 0.25, 7).rotateY(0.4).translate(0, 1.5, 0), slate, true);
  rocks(land, random, [black, slate], 26, 3.0, 0.8);
  if (!bare) for (const [x, z, w, h] of [[-3.7, -1, 0.72, 4.2], [-5.0, 0.5, 0.5, 2.5], [3.9, -0.6, 0.62, 3.1], [5.2, 0.8, 0.8, 4.8], [6.6, -1, 0.5, 2.6], [-8.6, 1.4, 1.0, 6.2], [-10.2, 0, 0.7, 3.4], [9.9, 1.6, 0.9, 5.6], [11.6, 0, 1.1, 7.4], [-13, -2, 1.3, 7.8]] as const) needle(alone && x < 0 ? strays : land, x, z, w, h);
  // The iron tower: four legs, crossed, a stair up the middle, a round lamp house.
  const y = 1.6, high = 3.3;
  const leg = (i: number, u: number): P => {
    const r = 0.95 - 0.55 * u ** 0.8, a = Math.PI / 4 + (i * Math.PI) / 2;
    return [Math.sin(a) * r, y + high * u, Math.cos(a) * r];
  };
  for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) {
    land.bar(iron, leg(i, k / 4), leg(i, (k + 1) / 4), 0.055, 6);
    land.bar(rust, leg(i, k / 4), leg((i + 1) % 4, (k + 1) / 4), 0.024).bar(rust, leg((i + 1) % 4, k / 4), leg(i, (k + 1) / 4), 0.024);
    land.bar(iron, leg(i, (k + 1) / 4), leg((i + 1) % 4, (k + 1) / 4), 0.034);
  }
  land.post(iron, 0, y, 0, 0.17, 0.17, high, 12);
  land.post(black, 0, y + high, 0, 0.55, 0.78, 0.14, 20).post(iron, 0, y + high + 0.14, 0, 0.8, 0.8, 0.05, 20);
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    land.bar(iron, [Math.sin(a) * 0.76, y + high + 0.18, Math.cos(a) * 0.76], [Math.sin(a) * 0.76, y + high + 0.42, Math.cos(a) * 0.76], 0.013);
  }
  land.add(new THREE.TorusGeometry(0.76, 0.017, 5, 40).rotateX(Math.PI / 2).translate(0, y + high + 0.42, 0), iron);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.2;
    land.bar(black, [Math.sin(a) * 0.46, y + high + 0.18, Math.cos(a) * 0.46], [Math.sin(a) * 0.46, y + high + 0.94, Math.cos(a) * 0.46], 0.022);
  }
  land.post(rust, 0, y + high + 0.92, 0, 0.62, 0.52, 0.09, 20).add(new THREE.ConeGeometry(0.55, 0.62, 20).translate(0, y + high + 1.3, 0), black).bar(iron, [0, y + high + 1.55, 0], [0, y + high + 2.15, 0], 0.018);
  land.add(new THREE.SphereGeometry(0.07, 10, 8).translate(0, y + high + 1.72, 0), rust);
  root.add(land.mesh(matte()));
  const aside = alone ? strays.mesh(matte()) : undefined;
  if (aside !== undefined) root.add(aside);
  const panes = windows(root, [0.5, 1.3, 2.1, 2.8].map((h) => ({ at: [0, y + h, 0.175] as P, w: 0.12, h: 0.24 })));
  const lens = lampRoom(root, y + high + 0.22, 0.42, 0.68);
  if (!alone) hills(root, random, "#1c1330", -20, 18, 6.6);
  return { root, lamp: new THREE.Vector3(0, y + high + 0.56, 0), light: (on, win) => (lens(on), panes(win)), bob: () => {}, ...(aside === undefined ? {} : { aside }) };
}

/** `alone`: the beacon on its rock and what stands close by it, without the coast behind it and what lies on its water. `bare`: nothing but the beacon itself, for ground of another's. */
export function makeShore(act: number, random: Random, alone = false, bare = false): Shore {
  const root = new THREE.Group();
  return act === 2 ? choir(root, random, alone, bare) : act === 3 ? sound(root, random, alone, bare) : harbour(root, random, alone, bare);
}

/** A beacon a whole act away: a needle of dark with its lamp. */
export function farTower(): THREE.Mesh {
  return new Clay().post("#26364c", 0, 0, 0, 0.42, 0.3, 3.1, 10).post("#1a2436", 0, 3.1, 0, 0.4, 0.4, 0.12, 10).post("#1a2436", 0, 3.7, 0, 0.36, 0.02, 0.4, 10).rock("#1a2436", 0, 0, 0, 1.9, 0.5, 0.8, () => 0.5).mesh(matte());
}
