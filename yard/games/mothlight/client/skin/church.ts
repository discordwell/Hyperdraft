// What of the drowned church stands near in the water behind a fight of the second act that is named for it. Every fight there had the open sea
// behind it, whether it was called The Crypt, The Vestry or The Long Stair (seen with every place of the game side by side, 2026-12-29). Each is one
// mesh of clay, up to its knees in the sea and mirrored in it, on the foes' side and behind them, and no higher than the page's upper edge. Where the
// foe is the thing itself (the organ, the rose window, the bell tower) nothing stands behind it.

import * as THREE from "three";
import { Clay } from "./paint.ts";

const STONE = "#4a5a8c", DARK = "#37437a", LEAD = "#2a3566", GOLD = "#7f6f52", WOOD = "#454469", PALE = "#8d98c2", GLASS = "#2f62ad";

/** A pyramid on four corners. */
const cap = (clay: Clay, x: number, y: number, z: number, r: number, h: number, color = LEAD): Clay => clay.add(new THREE.ConeGeometry(r, h, 4).rotateY(Math.PI / 4).translate(x, y + h / 2, z), color, true);

/** A pointed arch on two piers, each side of it struck from the other's foot. `gone`: how many of the eight stones of its right side have fallen. */
function arch(c: Clay, color: string, x: number, z: number, wide: number, high: number, thick: number, gone: number) {
  const foot = high * 0.5, at = (side: number, k: number): THREE.Vector3Tuple => { const a = ((k / 8) * Math.PI) / 3; return [x + side * wide * (Math.cos(a) - 0.5), foot + ((high - foot) * Math.sin(a)) / Math.sin(Math.PI / 3), z]; };
  for (const side of [-1, 1]) {
    c.post(color, x + (side * wide) / 2, -0.4, z, thick * 1.15, thick, foot + 0.4, 8).box(color, x + (side * wide) / 2, foot, z, thick * 2.7, thick * 0.9);
    for (let k = 0; k < 8 - (side === 1 ? gone : 0); k++) c.bar(color, at(side, k), at(side, k + 1), thick * 0.82, 6);
  }
}

const RUINS = {
  /** Down the middle of it: one arch behind the other. */
  nave: (c) => { for (const [z, x, w, h, color] of [[-4.2, 4.3, 5.6, 3.35, STONE], [-6.6, 4.8, 5.5, 3.5, DARK], [-9.4, 5.4, 5.3, 3.6, DARK]] as const) { arch(c, color, x, z, w, h, 0.2, 0); for (const s of [-1, 1]) c.box(color, x + (s * w) / 2, 0.3, z, 0.7, 0.9); } },
  /** One that has come down, and the stones it was made of. */
  fallen: (c) => {
    arch(c, STONE, 4.4, -4.6, 4.6, 3.4, 0.22, 5); c.post(STONE, 6.7, -0.3, -4.6, 0.3, 0.26, 1.5, 8).box(DARK, 6.7, 1.2, -4.6, 0.7, 0.16);
    for (const [x, z, w, t] of [[5.1, -3.9, 0.8, 0.5], [5.9, -4.3, 0.6, 1.2], [4.5, -4.1, 0.5, 0.2], [6.3, -3.8, 0.42, 0.9]] as const) c.box(STONE, x, 0.08, z, w, w * 0.8, w * 0.7, t);
    arch(c, DARK, 5.6, -8.2, 5, 3.2, 0.2, 0);
  },
  /** A tomb under a roof of its own, open and empty, its lid leaning on it: whoever lay on it is up and fights in front of it. */
  tombs: (c) => {
    const x = 4.7, z = -5;
    for (const [dx, dz] of [[-1.25, 0.7], [1.25, 0.7], [-1.25, -0.7], [1.25, -0.7]] as const) { c.post(STONE, x + dx, -0.3, z + dz, 0.13, 0.12, 2.7, 6); cap(c, x + dx, 2.5, z + dz, 0.2, 0.7); }
    c.box(DARK, x, 2.45, z, 2.9, 0.18, 1.7); for (const s of [-1, 1]) c.bar(LEAD, [x + s * 1.4, 2.5, z + 0.8], [x, 3.6, z + 0.8], 0.1); cap(c, x, 2.5, z, 1.5, 1.25);
    for (const s of [-1, 1]) c.box(STONE, x, 0.42, z + s * 0.42, 2.0, 1.04, 0.12).box(STONE, x + s * 0.95, 0.42, z, 0.12, 1.04, 0.9); c.box(LEAD, x, 0.5, z, 1.8, 0.7, 0.74).box(DARK, x, 0.12, z, 2.3, 0.24, 1.2);
    c.add(new THREE.BoxGeometry(2.05, 0.13, 0.95).rotateX(1.12).rotateZ(0.05).translate(x + 0.3, 0.55, z + 0.8), PALE, true);
    for (const [tx, tz, lean] of [[9.1, -5.6, -0.1]] as const) c.add(new THREE.BoxGeometry(0.16, 1.9, 0.14).rotateZ(lean).translate(tx, 0.7, tz), STONE, true).add(new THREE.BoxGeometry(0.8, 0.16, 0.14).rotateZ(lean).translate(tx - lean, 1.15, tz), STONE, true).add(new THREE.TorusGeometry(0.28, 0.05, 5, 14).translate(tx - lean, 1.15, tz), STONE);
  },
  /** The great bell, in the frame it hung in. */
  bell: (c) => {
    const x = 4.5, z = -4.8;
    for (const s of [-1, 1]) { c.bar(WOOD, [x + s * 1.9, -0.3, z + 0.5], [x + s * 1.35, 3.4, z], 0.13, 4).bar(WOOD, [x + s * 1.9, -0.3, z - 0.5], [x + s * 1.35, 3.4, z], 0.13, 4).bar(WOOD, [x + s * 1.75, 0.9, z], [x + s * 0.7, 3.3, z], 0.09, 4); }
    c.box(WOOD, x, 3.4, z, 3.5, 0.26, 0.3).bar(LEAD, [x, 3.4, z], [x, 2.9, z], 0.09);
    const line = [[0, 2.12], [0.26, 2.1], [0.43, 2.0], [0.5, 1.82], [0.53, 1.4], [0.58, 1.0], [0.67, 0.66], [0.8, 0.38], [0.97, 0.18], [1.08, 0.08], [1.06, 0], [0.92, 0.02]] as const, tilt = (g: THREE.BufferGeometry) => g.rotateZ(0.13).translate(x + 0.14, 0.85, z);
    c.add(tilt(new THREE.LatheGeometry(line.map(([r, h]) => new THREE.Vector2(r, h)), 28)), GOLD);
    for (const [r, h, t] of [[0.51, 1.72, 0.035], [0.52, 1.6, 0.02], [0.7, 0.6, 0.03], [0.98, 0.2, 0.035]] as const) c.add(tilt(new THREE.TorusGeometry(r, t, 5, 28).rotateX(Math.PI / 2).translate(0, h, 0)), GOLD);
    c.post(LEAD, x + 0.1, 0.5, z, 0.12, 0.05, 0.8, 8);
  },
  /** The tip of a spire, and the cock on it still turning with the wind. */
  cock: (c) => { cap(c, 5.3, -0.4, -5.2, 1.25, 3.5, DARK); for (const y of [0.5, 1.4]) c.box(LEAD, 5.3, y, -5.2, 1.5 - y * 0.42, 0.1); c.bar(GOLD, [5.3, 3.0, -5.2], [5.3, 3.75, -5.2], 0.035).box(GOLD, 5.3, 3.35, -5.2, 0.8, 0.05, 0.05).add(new THREE.ConeGeometry(0.2, 0.62, 4).rotateZ(Math.PI / 2).translate(5.12, 3.82, -5.2), GOLD, true).add(new THREE.ConeGeometry(0.2, 0.44, 4).rotateZ(-0.7).translate(5.52, 3.95, -5.2), GOLD, true); cap(c, 7.7, -0.3, -7.2, 0.9, 2.4, DARK); },
  /** Two rows of seats with high backs, all of them empty. */
  stalls: (c) => {
    for (let i = 0; i < 9; i++) { const x = 1.9 + i * 0.64, sinks = i * 0.05; c.box(WOOD, x, 1.05 - sinks, -5.4, 0.54, 2.5, 0.14).box(DARK, x + 0.3, 0.8 - sinks, -5.15, 0.09, 1.5, 0.6).box(WOOD, x, 0.55 - sinks, -5.1, 0.5, 0.1, 0.5); cap(c, x, 2.3 - sinks, -5.4, 0.3, 0.85 + (i % 2) * 0.3); }
    c.box(WOOD, 4.3, 0.15, -4.35, 5.4, 0.75, 0.14).box(DARK, 4.3, 0.55, -4.35, 5.6, 0.1, 0.3);
  },
  /** Iron stands for candles that nobody lights any more. */
  racks: (c) => {
    for (const [x, z, k] of [[3.35, -4.6, 1], [9.5, -7, 1.12]] as const) {
      c.bar(LEAD, [x, -0.3, z], [x, 2.9 * k, z], 0.06);
      for (let row = 0; row < 4; row++) { const y = (0.9 + row * 0.62) * k, w = (1.05 - row * 0.24) * k; c.bar(LEAD, [x - w, y, z], [x + w, y, z], 0.045); const n = 6 - row; for (let i = 0; i <= n; i++) { const cx = x - w + (2 * w * i) / n; c.post(LEAD, cx, y, z, 0.07, 0.09, 0.07, 6).post(PALE, cx, y + 0.06, z, 0.05, 0.045, 0.16 + 0.2 * ((i * 7 + row * 3) % 4) / 3, 6); } }
      for (const s of [-1, 1]) c.bar(LEAD, [x, 0.5, z], [x + s * 0.7, -0.3, z + 0.3], 0.05);
    }
  },
  /** The font on its steps, its lid hung over it. */
  font: (c) => {
    const x = 4.6, z = -4.7;
    c.post(DARK, x, -0.35, z, 1.9, 1.85, 0.5, 8).post(STONE, x, 0.12, z, 1.35, 1.3, 0.3, 8).post(STONE, x, 0.4, z, 0.42, 0.36, 0.75, 8).post(STONE, x, 1.1, z, 0.5, 1.25, 0.45, 8).post(STONE, x, 1.54, z, 1.25, 1.25, 0.42, 8).post(GLASS, x, 1.9, z, 1.08, 1.08, 0.08, 8);
    c.add(new THREE.ConeGeometry(1.1, 1.35, 8).translate(x, 3.0, z), WOOD, true).post(WOOD, x, 2.2, z, 1.14, 1.14, 0.14, 8).bar(LEAD, [x, 3.6, z], [x, 5.4, z], 0.035);
    for (const s of [-1, 1]) c.post(STONE, x + s * 2.9, -0.3, z - 1.6, 0.27, 0.23, 3.1, 8).box(DARK, x + s * 2.9, 2.85, z - 1.6, 0.66, 0.18);
  },
  /** What held the roof up. */
  rafters: (c) => { for (let i = 0; i < 5; i++) { const z = -4 - i * 1.25, x = 4.5 + i * 0.32, top = 3.5 - (i === 0 ? 0.5 : 0); c.bar(WOOD, [x - 2.6, -0.3, z], [x, top, z], 0.12, 4).bar(WOOD, [x + 2.6, -0.3, z], i === 0 ? [x + 1.1, 1.6, z] : [x, top, z], 0.12, 4); if (i > 0) c.bar(WOOD, [x - 1.35, 1.5, z], [x + 1.35, 1.5, z], 0.09, 4).bar(WOOD, [x, 1.5, z], [x, top, z], 0.08, 4); } c.bar(WOOD, [4.85, 3.5, -5.25], [5.8, 3.5, -9], 0.12, 4); },
  /** A stair out of the sea to a floor that is gone. */
  stair: (c) => { for (let i = 0; i < 13; i++) { const x = 1.7 + i * 0.36, y = i * 0.255; c.box(i % 2 ? STONE : DARK, x, y / 2 - 0.1, -5.2, 0.38, y + 0.3, 1.7).box(PALE, x, y + 0.06, -5.2, 0.4, 0.06, 1.74); } for (let i = 0; i < 7; i++) { const x = 1.7 + i * 0.72, y = i * 0.51; c.post(LEAD, x, y, -4.4, 0.05, 0.05, 0.8, 5); } c.bar(LEAD, [1.7, 0.8, -4.4], [6.02, 3.86, -4.4], 0.055); c.box(DARK, 6.35, 1.5, -5.2, 0.3, 3.4, 1.7); },
  /** The pulpit, and the way up to it. */
  pulpit: (c) => {
    const x = 5.5, z = -4.8;
    c.post(STONE, x, -0.3, z, 0.3, 0.24, 1.7, 8).post(STONE, x, 1.3, z, 0.3, 0.95, 0.5, 8).post(WOOD, x, 1.8, z, 0.95, 0.95, 0.85, 8).post(PALE, x, 2.62, z, 1.04, 1.04, 0.09, 8).bar(WOOD, [x, 2.6, z - 0.9], [x, 3.6, z - 0.9], 0.12, 4).post(WOOD, x, 3.5, z, 1.15, 0.9, 0.16, 8);
    for (let i = 0; i < 8; i++) { const sx = x - 3.1 + i * 0.31, y = i * 0.25; c.box(DARK, sx, y / 2 - 0.1, z - 0.2, 0.33, y + 0.25, 0.8); } c.bar(LEAD, [x - 3.1, 0.7, z + 0.2], [x - 0.9, 2.6, z + 0.2], 0.05);
  },
  /** The west door, shut. */
  doors: (c) => {
    const x = 4.6, z = -5;
    c.box(STONE, x - 1.75, 1.3, z, 0.75, 3.4, 0.7).box(STONE, x + 1.75, 1.3, z, 0.75, 3.4, 0.7); arch(c, STONE, x, z + 0.12, 3.1, 3.3, 0.24, 0); arch(c, DARK, x, z + 0.32, 2.6, 2.95, 0.16, 0);
    c.box(WOOD, x - 0.6, 0.95, z, 1.16, 2.5, 0.16).box(WOOD, x + 0.6, 0.95, z, 1.16, 2.5, 0.16).add(new THREE.CylinderGeometry(1.2, 1.2, 0.14, 14, 1, false, 0, Math.PI).rotateX(-Math.PI / 2).translate(x, 2.15, z - 0.02), DARK);
    for (const s of [-1, 1]) for (const y of [0.5, 1.6]) c.bar(LEAD, [x + s * 1.14, y, z + 0.12], [x + s * 0.2, y + 0.06, z + 0.12], 0.05); for (const s of [-1, 1]) c.add(new THREE.TorusGeometry(0.13, 0.03, 5, 12).translate(x + s * 0.18, 1.0, z + 0.14), GOLD); cap(c, x - 1.75, 3.0, z, 0.55, 1.0); cap(c, x + 1.75, 3.0, z, 0.55, 1.0);
  },
  /** Its pipes, half of them gone into the water. */
  organ: (c) => { for (let i = 0; i < 13; i++) { const u = Math.abs(i - 6) / 6, x = 2.6 + i * 0.36, h = 2.3 + 1.5 * (1 - Math.abs(u - 0.45) * 1.7), lean = 0.03 * (i - 6); c.add(new THREE.CylinderGeometry(0.15, 0.15, h, 8).translate(0, h / 2, 0).rotateZ(-lean * 0.35).translate(x, -0.2, -5.2), i % 2 ? PALE : STONE).box(LEAD, x, 0.75, -5.04, 0.14, 0.16, 0.05); } c.box(WOOD, 4.76, 0.2, -5.3, 5, 0.8, 0.7).box(DARK, 4.76, 0.62, -5.2, 5.2, 0.12, 0.9); },
} satisfies Readonly<Record<string, (c: Clay) => void>>;
type Ruin = keyof typeof RUINS;

/** Which of them a fight is named for, and how far along x it stands so that it is seen between two foes or beside one. A fight that is not here has the open sea: the first one of the coast, and whoever is the thing itself. */
const OF: Readonly<Record<string, readonly [Ruin, number]>> = {
  porch: ["doors", 1.3], pier: ["fallen", 0], mast: ["cock", 0.9], pool: ["stalls", 0], font: ["font", -1], nave: ["nave", 0], crypt: ["tombs", -1.1], aisle: ["nave", 0], jetty: ["bell", -0.9], reef: ["tombs", -1.1], shoal: ["nave", -0.4], racks: ["racks", 0],
  vestry: ["racks", 0], rafters: ["rafters", 0], stair: ["stair", 0.6], pulpit: ["pulpit", -1.9], gate: ["doors", -1], stoup: ["font", -1], evensong: ["stalls", 0], bones: ["tombs", -1.1], deep: ["organ", 1], stalls: ["stalls", 0], candles: ["racks", 0], under: ["fallen", 0], doors: ["doors", 1.3],
  choirs: ["stalls", 0],
};
const FIGHTS = Object.keys(OF);

/** The fight's number, as a page's mood carries it (light.ts); 0: the open sea. */
export const ruinOf = (fight: string): number => 1 + FIGHTS.indexOf(/^moth_2_(\w+)$/.exec(fight)?.[1] ?? "");

/** The moon's side of it, the other side, the stones it is laid of and the weed on its foot. The night's one light stands behind it and left all of it as flat and as black as cut paper. */
const FORM = `
  {
    vec3 out1 = normalize(vOut);
    float moonward = 0.5 + 0.5 * dot(out1, vec3(-0.72, 0.5, 0.48));
    float wet = smoothstep(0.1, 1.0, vAt.y + 0.16 * sin(vAt.x * 5.0 + vAt.z * 3.0) + 0.09 * sin(vAt.x * 13.0));
    float worn = 0.92 + 0.12 * sin(vAt.x * 7.0 + sin(vAt.y * 9.0)) * sin(vAt.y * 6.0 + vAt.z * 5.0 + sin(vAt.x * 4.0));
    float row = floor(vAt.y / 0.3), one = floor((vAt.x + vAt.z) / 0.62 + 0.5 * mod(row, 2.0));
    float stony = step(3.0, vColor.b / max(vColor.r, 0.001));
    vec2 in1 = vec2(fract((vAt.x + vAt.z) / 0.62 + 0.5 * mod(row, 2.0)) * 2.07, fract(vAt.y / 0.3));
    float joint = smoothstep(0.0, 0.11, min(min(in1.x, 2.07 - in1.x), min(in1.y, 1.0 - in1.y)));
    float laid = mix(0.93 + 0.09 * sin((vAt.x + vAt.z) * 26.0 + 2.0 * sin(vAt.y * 2.3)), (0.8 + 0.34 * fract(sin(row * 12.9 + one * 78.2) * 43758.5)) * (0.72 + 0.28 * joint), stony);
    float lap = smoothstep(0.075, 0.0, abs(vAt.y - 0.03 - 0.035 * sin(vAt.x * 9.0 + vAt.z * 4.0)));
    diffuseColor.rgb = mix(diffuseColor.rgb * mix(vec3(0.4, 0.62, 0.58), vec3(1.0), wet) * worn * laid, vec3(0.2, 0.3, 0.5), 0.55 * lap);
    totalEmissiveRadiance += diffuseColor.rgb * mix(0.1, 0.62, moonward * moonward);
  }`;

export function makeRuin(at: number): THREE.Mesh {
  const clay = new Clay(), [ruin, along] = OF[FIGHTS[at - 1]!]!;
  RUINS[ruin](clay);
  const stuff = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.86, metalness: 0.03 });
  stuff.onBeforeCompile = (shader) => {
    const said = "varying vec3 vAt;\nvarying vec3 vOut;\n";
    shader.vertexShader = said + shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n  vAt = position;\n  vOut = normal;");
    shader.fragmentShader = said + shader.fragmentShader.replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>${FORM}`);
  };
  const mesh = clay.mesh(stuff);
  mesh.name = `church:${ruin}`;
  mesh.position.x = along;
  return mesh;
}
