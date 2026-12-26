import * as THREE from 'three';

// The 3D cast's kit (beast cast-3d, 2026-12-20): the pieces every figure is built from, moved here unchanged from Codex's
// cast at beast-v0.5 (cast.ts, LN367) so the acts' figures (act1.ts, act2.ts, act3.ts) build with the same shapes, the
// same palette and the same gloss as the first eight. A figure is primitive shapes merged into one vertex-coloured mesh
// per joint (`Piece`), lit by one standard material with a cool rim, a flash toward paper when hit (`flinch`) and a glow
// when it attacks (`charge`). `Kit` is what a figure's builder is handed; `Build` is a builder.

import type { Stance } from './foe-acts.ts';
import type { Grasps } from './foe-pose.ts';
import type { Man } from './man.ts';

export type Motion = (time: number, attack: number, hit: number) => void;
/** Where a figure has gone from its place by itself, across and up in its own heights: the stage's shadow and glow go with it. */
export type Goes = (time: number) => readonly [across: number, up: number];
export type Point = [number, number, number];
export const sides = [-1, 1];
export const ink = 0x102538, slate = 0x3c5685, steel = 0xb7d4df, white = 0xfffdf0, cream = 0xffedbf;
export const pool = 0x72ece0, teal = 0x097b77, emerald = 0x00a478, navy = 0x1e3c61;
export const plum = 0x743573, grape = 0x482456, lilac = 0xd9afd8, chalk = 0xff38ad, blue = 0x1746a9;

/**
 * A colour's own surface where it is not the kit's default (steel and navy metal, chalk and pool lit, ink a little
 * metal, white a little lit): a gilt that shines as metal, a lamp that glows. Set once, by `coat`, before a figure is built.
 */
const SURFACES = new Map<number, readonly [metal: number, glow: number, rim: number]>();

/** Gives a colour its own surface (metal 0 to 1, or below 0 to -1 for one duller than the kit's own, as cloth is; glow 0 to 1) wherever a piece is shaped in it, and returns the colour; `rim`: how much more of the cool light round its edges it takes than the rest, for what is near black in a dark room. */
export function coat(color: number, metal: number, glow: number, rim = 0): number {
  SURFACES.set(color, [metal, glow, rim]);
  return color;
}

export class Piece extends THREE.Group {
  private vertices: number[] = [];
  private colors: number[] = [];
  private normals: number[] = [];
  private indices: number[] = [];
  private surface: number[] = [];

  shape(color: number, geometry: THREE.BufferGeometry, left: number, up: number, depth: number, tilt = 0) {
    const tint = new THREE.Color(color);
    const metal = color === steel || color === navy;
    const lit = color === chalk || color === pool;
    const own = SURFACES.get(color);
    geometry.rotateZ(tilt).translate(left, up, depth);
    const position = geometry.getAttribute('position'), normal = geometry.getAttribute('normal');
    // A shape that runs from one colour into another brings a share of `color` for each point.
    const shade = geometry.getAttribute('color') as THREE.BufferAttribute | undefined;
    const offset = this.vertices.length / 3;
    for (let index = 0; index < position.count; index++) {
      this.vertices.push(position.getX(index), position.getY(index), position.getZ(index));
      this.normals.push(normal.getX(index), normal.getY(index), normal.getZ(index));
      if (shade === undefined) this.colors.push(tint.r, tint.g, tint.b);
      else this.colors.push(tint.r * shade.getX(index), tint.g * shade.getY(index), tint.b * shade.getZ(index));
      if (own !== undefined) this.surface.push(...own);
      else this.surface.push(metal ? .52 : color === ink ? .24 : .04, lit ? .62 : color === white ? .22 : .06, 0);
    }
    for (const index of geometry.index!.array) this.indices.push(index + offset);
    geometry.dispose();
  }

  ball(color: number, left: number, up: number, depth: number, width: number, height = width, thick = width, tilt = 0) {
    const segments = width >= 10 ? 24 : width >= 3 ? 16 : 10;
    this.shape(color, new THREE.SphereGeometry(1, segments, segments / 2 + 1).scale(width, height, thick), left, up, depth, tilt);
  }

  box(color: number, left: number, up: number, depth: number, width: number, height: number, thick: number, tilt = 0) {
    const bevel = Math.min(width, height, thick) * .27;
    const geometry = new THREE.BoxGeometry(width, height, thick, 4, 4, 4);
    const limit = new THREE.Vector3(width / 2 - bevel, height / 2 - bevel, thick / 2 - bevel);
    const low = limit.clone().negate(), position = geometry.getAttribute('position'), normal = geometry.getAttribute('normal');
    const point = new THREE.Vector3(), center = new THREE.Vector3();
    for (let index = 0; index < position.count; index++) {
      point.fromBufferAttribute(position, index);
      center.copy(point).clamp(low, limit);
      point.sub(center).normalize();
      normal.setXYZ(index, point.x, point.y, point.z);
      center.addScaledVector(point, bevel);
      position.setXYZ(index, center.x, center.y, center.z);
    }
    this.shape(color, geometry, left, up, depth, tilt);
  }

  ring(color: number, left: number, up: number, depth: number, radius: number, wire: number, pitch = 0) {
    this.shape(color, new THREE.TorusGeometry(radius, wire, 7, radius > 10 ? 36 : 20).rotateX(pitch), left, up, depth);
  }

  cord(color: number, radius: number, ...path: Point[]) {
    const curve = new THREE.CatmullRomCurve3(path.map(point => new THREE.Vector3(...point)));
    this.shape(color, new THREE.TubeGeometry(curve, path.length === 2 ? 1 : path.length * 3, radius, 8), 0, 0, 0);
  }

  tuft(color: number, left: number, up: number, depth: number, width: number, length: number, tilt: number) {
    const lock = new THREE.LatheGeometry([[0, -.48], [.74, -.39], [1, -.16], [.84, .1], [.47, .32], [0, .62]]
      .map(([radius, rise]) => new THREE.Vector2(radius! * width, rise! * length)), 10);
    this.shape(color, lock.scale(1, 1, .78), left, up, depth, tilt);
  }

  finish(material: THREE.Material) {
    if (!this.indices.length) return;
    const geometry = new THREE.BufferGeometry();
    geometry.setIndex(this.indices);
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(this.vertices, 3));
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute(this.normals, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(this.colors, 3));
    geometry.setAttribute('coat', new THREE.Float32BufferAttribute(this.surface, 3));
    this.add(new THREE.Mesh(geometry, material));
    this.vertices = []; this.indices = []; this.normals = []; this.colors = []; this.surface = [];
  }
}

/**
 * How far a blow turns a figure to paper, `hit` running from 1 as it lands down to 0. The Beast is a third of the
 * picture, so he is only lit by one, and for under a tenth of a second (2026-12-22): all white he was a hard flash.
 * A thing is white for a frame or two (2026-12-22): white for the whole of a blow, it hid what its body did.
 */
export const paled = (hit: number, his: boolean): number => (his ? .12 * Math.max(0, (hit - .82) / .18) : .79 * Math.max(0, (hit - .86) / .14));

/**
 * The cast's coat. `diffuse` is the light it stands in (scene.tsx `dimmer`), 1 as it was built. What it shines by itself
 * is dimmed by it too, and the whole of it once more: that light is a share of what is seen, and a fifth of a shader's is
 * near half of it, so one still to come stood there in his own colours.
 */
export function gloss() {
  const material = new THREE.MeshStandardMaterial({ vertexColors: true });
  const flinch = { value: 0 }, charge = { value: 0 }, gone = { value: 0 };
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, { flinch, charge, gone });
    shader.vertexShader = `attribute vec3 coat; varying vec3 polish;\n${shader.vertexShader}`
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n polish = coat;');
    shader.fragmentShader = `varying vec3 polish; uniform float flinch, charge, gone;\n${shader.fragmentShader}`
      // What is only a line in seven of its picture has the room between them.
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n if (gone > 0.0 && mod(gl_FragCoord.y, 7.0) < gone * 7.0) discard;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = max(polish.x, 0.0);')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = polish.x < 0.0 ? 0.49 - polish.x * 0.5 : 0.49 - polish.x * 0.45;')
      .replace('#include <opaque_fragment>', `
        float edge = pow(1.0 - saturate(dot(normal, geometryViewDir)), 3.0);
        outgoingLight += diffuse * vColor.rgb * polish.y * (1.0 + charge);
        outgoingLight += diffuse * vec3(.28,.67,.69) * edge * (.38 + normal.y * .28 + .3 * charge) * (1.0 + polish.z);
        outgoingLight *= diffuse;
        outgoingLight = mix(outgoingLight, vec3(1.3,1.26,1.15), flinch);
        #include <opaque_fragment>`);
  };
  return { material, flinch, charge, gone };
}

/** Gives back what a renderer holds on the graphics card, its canvas with it, once it has drawn all it will. */
export function shut(renderer: THREE.WebGLRenderer): void {
  renderer.dispose();
  renderer.forceContextLoss();
}

/** How a thing feels at the moment drawn, for the limbs that show it (foe-pose.ts): a figure's motions read it as they run. */
export type Mood = {
  /** How wide its eyes are open, 1 at rest: frightened over it, sulking under it. The kit's own `eyes` follow it. */
  readonly eyes: number;
  /** How far down it is behind a door, 0 to 1: what hangs, folds or drops then. */
  readonly down: number;
  /** How far it is in flight into the cage, 0 to 1: what it lets go of, or holds on to. Below 0 for one of the men on his way out of one that burst. */
  readonly flees: number;
  /** How far an act of its own has it from its place, right and up, in its own heights: its legs go by it (drill.ts). */
  readonly across: number;
  /** How many steps of its own it has gone, whole as its legs stand together, for the legs of one who walks (`strides`). */
  readonly steps: number;
  /** How fast the stage itself takes it across, to the right, in its own heights a second: over to him for a blow and home again, and as the row closes up. 0 while it runs in fright, plays an act of its own (`flees`, `across`) or is thrown back by a blow. */
  readonly goes: number;
  /** How far the stage has taken it since it set out in fright, to the right, in its own heights: one that has to get up first makes good for it (big/scp_096.ts). 0 at any other time. */
  readonly ran: number;
  /** Which way it looks for somebody it cannot find, -1 to 1, from one side of the room to the other. */
  readonly seeks: number;
  /** How far a blow has it as white as paper, 0 to 1, for a figure with a coat of its own (`gloss`). */
  readonly pale: number;
  /** How long it has been on its way in, in ms at Normal, or null for one that is there (room-acts.ts `ruthAt`). */
  readonly comes: number | null;
  /** How far it is through laying an egg, and through coming out of one, 0 to 1, or null while it does neither (SCP-3199). */
  readonly lays: number | null;
  readonly hatches: number | null;
  /** How far it is through throwing a lock (lock-throw.ts), or null while it throws none (the Doorman). */
  readonly throws: number | null;
  /** How far it is into something only its own body can do, 0 to 1 (foe-pose.ts `own`). */
  readonly own: number;
  /** Where the one an act of its own is aimed at stands from its place, across (right is positive) and up, and how tall that one is, in its own heights; null with nobody. */
  readonly aim: { readonly across: number; readonly up: number; readonly tall: number } | null;
  /** Which of its arms are out for him, or null while none is (SCP-3125, O5's cameras). */
  readonly grasps: Grasps | null;
};

/**
 * What a figure's builder is handed. Build the figure facing the camera (+z), its feet at the bottom, in any units (the
 * cast scales every figure to one unit tall): its front, its reach and its gaze toward -x, screen-left, where the Beast
 * stands. The kit turns the whole body by `turn` toward him, sways it, tips it on a hit and leans it into an attack.
 */
export type Kit = {
  /** Which of several people in the same clothes he is, from 0 (prisoners.ts). */
  readonly who: number;
  /** The figure's root piece: shape on it, or on joints hung from it. */
  readonly body: Piece;
  /** A new piece hung from `parent` at a point, to move in a motion (its position, rotation and scale). */
  joint(parent: THREE.Group, left?: number, up?: number, depth?: number): Piece;
  /** Two cartoon eyes on `parent` that look toward the Beast, blink, squeeze shut when hit, widen in an attack, and are shut under lids of the colour `lid` while it sleeps. */
  eyes(parent: Piece, up: number, depth: number, spread: number, size: number, angry?: boolean, lid?: number): void;
  /** The head it looks into the lens with when it is pointed at, its face toward +z; one that faces `aside` of that says how far it turns, in radians. */
  face(head: Piece, aside?: number): void;
  /** How much of its picture is gone, 0 to 1: line by line, as a camera that loses it (SCP-966). */
  gone(share: number): void;
  /** Eyes of a figure's own that shut as the kit's do while it sleeps: `open` as they look, on a joint at their middle, and `shut` in their place. */
  lids(open: Piece, shut: Piece): void;
  /** An eye shut in one line `wide` across, on `parent` at a point: for eyes that are painted, sewn or lit. */
  line(parent: Piece, color: number, at: Point, wide: number, thick?: number): void;
  /** A cartoon hand on a joint of its own at `at`: a palm and `count - 1` fingers and a thumb, `size` times 1 (about 10 units). */
  hand(parent: Piece, at: Point, size: number, color: number, side: number, count?: number, dust?: boolean): Piece;
  /** Runs `motion` every frame with the time in seconds, the attack (0 to 1) and the hit (0 to 1). */
  move(motion: Motion): void;
  /** How far to its side of the middle its blow ends as it lands, in the figure's own units, for one that reaches far out of its place: the stage has it stop that far short of him. */
  reaches(across: number): void;
  /** Where it goes from its place by itself, every frame, from the time in seconds (0 on a stage held still). */
  goes(way: Goes): void;
  /** How far into standing so its rule has it be, 0 to 1, and back to 0 as it leaves off (foe-acts.ts `STANCES`): for a limb of its own that the stance moves. */
  stands(so: Stance, time: number): number;
  /** The same for what it has on it, which a blow does not take off it (the Doorman's keys). */
  wears(so: Stance, time: number): number;
  /** The trained man it is built on (man.ts), told as he is made: a body out of a painting goes by his bones (body/foes.ts). */
  man(him: Man): void;
  /** How it feels at the moment drawn. */
  readonly mood: Mood;
  /** How far the body turns toward the Beast, in radians (0.4 if never set). */
  turn(value: number): void;
  /** -1: the figure faces screen-left, as every figure but the Beast does. */
  readonly facing: number;
};

/** A figure's builder: it shapes the figure on the kit's body and joints and adds its motions. */
export type Build = (kit: Kit) => void;
