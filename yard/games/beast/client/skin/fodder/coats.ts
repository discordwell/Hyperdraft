import * as THREE from 'three';
import type { Kit, Piece } from '../kit.ts';
import { gloss } from '../kit.ts';

// What the small fry are made of where the cast's own gloss is not enough (2026-12-24): stretched rubber, polished
// lacquer, worn aluminium and a wet eye. Each is the kit's coat with a room of its own to be seen in it: the strip lamp
// over the corridor, the warm window at the left, the floor. A picture on one of them is reckoned point by point here
// (`painted`), with no canvas, so that it is the same in a page, a worker and a test; its fourth number is how much a
// point still shines.
const { sin, cos, min, max, abs, floor, PI } = Math;

export const step = (from: number, to: number, x: number): number => { const k = min(1, max(0, (x - from) / (to - from))); return k * k * (3 - 2 * k); };
export const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
/** A number from 0 to 1 that is always the same for the same two. */
export const chance = (n: number, salt = 0): number => { const s = sin(n * 127.1 + salt * 311.7 + 74.7) * 43758.5453; return s - floor(s); };
/** A smooth random height, 0 to 1, over a plane; `round` makes it meet itself after so many. A picture asks for millions of them, so the dice are thrown once. */
const THROWN = Float32Array.from({ length: 65536 }, (_, k) => chance(k, 5));
export function lumps(x: number, y: number, round = 0): number {
  const i = floor(x), j = floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  let l = i, r = i + 1;
  if (round !== 0) { l = ((l % round) + round) % round; r = ((r % round) + round) % round; }
  const low = (j & 255) << 8, high = ((j + 1) & 255) << 8;
  l &= 255; r &= 255;
  const p = THROWN[low | l]!, q = THROWN[high | l]!;
  return (p + (THROWN[low | r]! - p) * a) * (1 - b) + (q + (THROWN[high | r]! - q) * a) * b;
}

/** The room as it is seen in what shines, by a direction from it. */
const ROOM_SEEN = `
  vec3 roomSeen(vec3 d) {
    float ground = smoothstep(.05, -.55, d.y);
    vec3 c = mix(vec3(.010,.016,.030), vec3(.022,.032,.056), ground);
    float strip = smoothstep(.10, .02, abs(d.z - .30 - .25 * d.x)) * smoothstep(.52, .60, d.y) * smoothstep(.97, .90, abs(d.x) * 1.05);
    vec2 w = vec2(abs(d.x + .52), abs(d.y - .42));
    float pane = smoothstep(.30, .27, w.x) * smoothstep(.30, .27, w.y) * smoothstep(.018, .03, w.x) * smoothstep(.018, .03, w.y) * smoothstep(-.1, .1, d.z);
    float rim = smoothstep(-.35, -.8, d.z) * smoothstep(-.2, .5, d.y);
    return c + strip * vec3(1.9,2.2,2.4) + pane * vec3(1.,.78,.55) + rim * vec3(.16,.42,.46);
  }`;

/** How each takes the light: how rough it is, and what is added to it before the light it stands in is taken off. */
const MAKES = {
  // The lamps come through it, most where it is thinnest, and it is deepest in colour at its edge.
  latex: { rough: '.16', adds: `
    float back = max(0.0, .55 - .45 * normal.y + .35 * normal.x);
    outgoingLight += vColor.rgb * (.10 + .34 * back * (1.0 - facing) + .10 * facing * facing);
    outgoingLight += seen * (.05 + .55 * pow(1.0 - facing, 4.0)) * 2.4;` },
  polished: { rough: '.1 + .5 * (1.0 - sheen)', adds: 'outgoingLight += seen * (.09 + .75 * pow(1.0 - facing, 4.0)) * sheen * 1.6;' },
  worn: { rough: 'max(.12, .95 - .75 * sheen)', adds: 'outgoingLight += (seen * .5 + (.10 + .16 * (.5 * normal.y + .5))) * diffuseColor.rgb * sheen * max(polish.x, 0.0) * 2.0;' },
  wet: { rough: '.12', adds: 'outgoingLight += seen * (.09 + .75 * pow(1.0 - facing, 4.0)) * 1.6;' },
} as const;
export type Make = keyof typeof MAKES;
/** A hole bored in a ball of the radius 1: the way to its middle, and how wide it is. */
export type Hole = readonly [x: number, y: number, z: number, wide: number];

/** A coat of a figure's own: it goes pale with a blow and dark out of the light as everything of the cast does. */
export function coated(kit: Kit, make: Make, { map = null, holes = [], both = false }: { map?: THREE.Texture | null; holes?: readonly Hole[]; both?: boolean } = {}): THREE.MeshStandardMaterial {
  const { material, flinch, charge } = gloss(), base = material.onBeforeCompile, { rough, adds } = MAKES[make];
  if (map !== null) material.map = map;
  if (both) material.side = THREE.DoubleSide;
  material.userData['mimic'] = make;
  if (holes.length > 0) material.userData['holes'] = holes;
  material.customProgramCacheKey = () => `fodder ${make} ${holes.join()}`;
  material.onBeforeCompile = (shader, renderer) => {
    base(shader, renderer);
    if (holes.length > 0) shader.vertexShader = `varying vec3 bored;\n${shader.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\n bored = position;');
    shader.fragmentShader = `${holes.length > 0 ? 'varying vec3 bored;\n' : ''}${ROOM_SEEN}\n${shader.fragmentShader}`
      .replace('#include <map_fragment>', `#include <map_fragment>
        float sheen = ${map === null ? '1.0' : 'diffuseColor.a'};
        ${holes.map(([x, y, z, w]) => `if (distance(normalize(bored), vec3(${[x, y, z].map(n => n.toFixed(4)).join()})) < ${w.toFixed(4)}) discard;`).join('\n')}`)
      // What it shines by itself is its own colour, the picture's with it.
      .replace('diffuse * vColor.rgb * polish.y', 'diffuseColor.rgb * polish.y')
      .replace('#include <lights_physical_fragment>', `roughnessFactor = ${rough};\n#include <lights_physical_fragment>`)
      .replace('outgoingLight *= diffuse;', `
        float facing = saturate(dot(normal, geometryViewDir));
        vec3 seen = roomSeen(reflect(-geometryViewDir, normal));
        ${adds}
        outgoingLight *= diffuse;`);
  };
  kit.move((_time, attack) => { flinch.value = kit.mood.pale; charge.value = max(0, attack) * .3; });
  return material;
}

/** Puts a shape on a piece in a coat of its own: its colour over all of it, and how it takes the light (kit.ts `coat`). */
export function put(on: Piece, material: THREE.Material, geometry: THREE.BufferGeometry, color = 0xffffff, [metal, glow, rim]: readonly [number, number, number] = [0, .05, 0]): THREE.Mesh {
  const n = geometry.getAttribute('position').count, tint = new THREE.Color(color), own = geometry.getAttribute('color') as THREE.BufferAttribute | undefined;
  const colors = new Float32Array(n * 3), coats = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    colors.set(own === undefined ? [tint.r, tint.g, tint.b] : [tint.r * own.getX(i), tint.g * own.getY(i), tint.b * own.getZ(i)], i * 3);
    coats.set([metal, glow, rim], i * 3);
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute('coat', new THREE.BufferAttribute(coats, 3));
  const mesh = new THREE.Mesh(geometry, material);
  on.add(mesh);
  return mesh;
}

/** The room a figure is measured by, whatever it does in it: two points in no colour, at its corners. */
export function room(on: Piece, low: readonly [number, number, number], high: readonly [number, number, number]): void {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute([...low, ...high, ...low], 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1], 3));
  geometry.setIndex([0, 1, 2]);
  on.add(new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })));
}

/** A picture `w` by `h`, every point of it asked for: red, green and blue as they are seen, 0 to 1, and how much it shines there. */
export function painted(w: number, h: number, at: (u: number, v: number) => readonly [number, number, number, number], around = true): THREE.DataTexture {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) { const c = at((x + .5) / w, (y + .5) / h); data[i] = 255 * c[0]; data[i + 1] = 255 * c[1]; data[i + 2] = 255 * c[2]; data[i + 3] = 255 * c[3]; }
  const map = new THREE.DataTexture(new Uint8Array(data.buffer), w, h);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = around ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  map.magFilter = THREE.LinearFilter;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.anisotropy = 4;
  map.needsUpdate = true;
  return map;
}

/**
 * Scratches over a picture `w` by `h` points, stamped once: how deep one is at a place, 0 to 1. `many` of them, up to `long`
 * points long and about `thin` wide, most of them going the way `along`.
 */
export function scratches(w: number, h: number, many: number, long: number, thin: number, along: number, salt: number): (u: number, v: number) => number {
  const deep = new Float32Array(w * h);
  for (let k = 0; k < many; k++) {
    const a = along + (chance(k, salt + 2) - .5) * 1.3, l = long * (.3 + .7 * chance(k, salt + 3)), wide = max(.55, thin * (.4 + chance(k, salt + 4))), much = .35 + .65 * chance(k, salt + 5), bend = (chance(k, salt + 6) - .5) * 1.2 / l;
    let [x, y, way] = [chance(k, salt) * w, chance(k, salt + 1) * h, a];
    for (let s = 0; s < l; s += .5) {
      x += cos(way) * .5; y += sin(way) * .5; way += bend * .5;
      const here = much * min(1, 5 * s / l, 5 * (1 - s / l)), r = Math.ceil(wide);
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
        const px = floor(x) + i, py = floor(y) + j;
        if (py < 0 || py >= h) continue;
        const at = py * w + ((px % w) + w) % w, d = Math.hypot(px + .5 - x, py + .5 - y);
        deep[at] = max(deep[at]!, here * (1 - step(wide * .4, wide, d)));
      }
    }
  }
  return (u, v) => deep[min(h - 1, floor(v * h)) * w + min(w - 1, floor(u * w))]!;
}

/** A spring that follows where it is to be, `hard` how soon, `loose` how far it swings past: a step of `dt` seconds. */
export class Spring {
  now: number; private speed = 0;
  constructor(at = 0) { this.now = at; }
  get going(): number { return this.speed; }
  set(to: number): number { this.now = to; this.speed = 0; return to; }
  to(goal: number, dt: number, hard: number, loose = .6): number {
    if (dt <= 0 || dt > .3) return this.set(goal);
    for (let left = dt; left > 1e-6; left -= 1 / 120) {
      const h = min(left, 1 / 120);
      this.speed += ((goal - this.now) * hard * hard - 2 * (1 - loose) * hard * this.speed) * h;
      this.now += this.speed * h;
    }
    return this.now;
  }
}
/** How long since the picture before, in seconds, for what follows a moment late: 0 where time stands still or has jumped. */
export function clock(): (time: number) => number {
  let last = -1;
  return time => { const dt = time - last; last = time; return time === 0 || dt < 0 || dt > .3 ? 0 : dt; };
}
export const TURN = 2 * PI;
