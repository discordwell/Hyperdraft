// Somebody of the Site as he was filmed (2026-12-27): three photographs of one man, as he stands, as he strikes and as he is
// frightened, and one more of him in the room where he has a reason to be. They go where the drawn man's hips go, who is unseen
// (foes.ts); and because a photograph is flat, he is bent a little as he stands: he breathes, shifts his weight, turns his head to
// whoever speaks, and what is above his belt comes after what is under it when he is hit. No three photographs of one who does not
// move: SCP-173 stands as it is.

import * as THREE from "three";
import { isFilm } from "../film.ts";
import type { Mood } from "../kit.ts";
import type { Man } from "../man.ts";
import type { Picture } from "../photo.ts";
import type { Stance } from "../foe-acts.ts";
import type { Worn } from "./foes.ts";

/** One photograph: its file, and where on it he stands, in its px: his soles' middle and row, and how high he is as he stands upright, by which all of his are one size. */
export type Shot = { readonly file: string; readonly foot: readonly [x: number, y: number]; readonly tall: number; readonly size: readonly [w: number, h: number] };
/** `high`: how high he stands upright of the drawn man's measure, which was taken as that one stood, with his helmet and his pole: so his health and his next move hang over his head as they did. */
export type Shots = { readonly high: number; readonly stands: Shot; readonly strikes: Shot; readonly frightened: Shot };

/** How much brighter the page's dark room wants a man than he was filmed; a thing that is no man was filmed for it. */
export const EXPOSED = 1.3, THING_EXPOSED = 1.12;

/** How long one goes over into the next, in seconds: a cut, with nothing of two men in it. */
const TURNS = 0.025;
/** How fast he goes home, in his heights a second, before he is seen to walk and not to strike. */
const HOME = 0.3;
/** His idle, in his heights and in seconds: his chest, his weight from one foot to the other. */
const BREATHES = { much: 0.0055, every: 3.7 } as const, SHIFTS = { much: 0.006, every: 7.3 } as const;
/** What is above his belt comes after: how stiff the spring is and how soon it is still. */
const LAG = { pulls: 190, stills: 15, most: 0.09 } as const;

const BENDS = `
  uniform float breath, shift, lag, looks, bends;
  vec3 bent(vec3 at, float up){
    if (bends >= 1.) return at;
    float over = smoothstep(max(.12, bends), 1., up), loose = bends > .12 ? smoothstep(bends, bends + .1, up) : 1.;
    float off = (up - .7) / .11, chest = loose * exp(-off * off), head = smoothstep(.82, .9, up);
    at.x += (shift + lag * over) * over + breath * chest * (at.x > 0. ? 1. : -1.) * .5;
    at.y += loose * breath * smoothstep(.45, .8, up);
    at.x += looks * head;
    return at;
  }
`;

/** A photograph of him, his feet at the origin and his height 1, that can be bent. */
function sheet(shot: Shot, high: number, uniforms: Readonly<Record<string, THREE.IUniform<number>>>, map: THREE.Texture, light: number): THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial> {
  const { size: [w, h], foot: [x, y] } = shot, tall = shot.tall / high, plane = new THREE.PlaneGeometry(w / tall, h / tall, 10, 24).translate((w / 2 - x) / tall, (y - h / 2) / tall, 0);
  const material = new THREE.MeshBasicMaterial({ map, color: new THREE.Color().setScalar(light), transparent: true, depthWrite: false, toneMapped: false });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = BENDS + shader.vertexShader.replace("#include <begin_vertex>", `vec3 transformed = bent(position, position.y / float(${high.toFixed(4)}));`);
  };
  material.customProgramCacheKey = () => `film figure ${high}`;
  isFilm(material);
  return new THREE.Mesh(plane, material);
}

/**
 * What a rule has a thing be, in the photograph in which it is that: SCP-9192 a puddle, SCP-4743 with its air out, SCP-650 in another pose each turn.
 * Two more have none of their own and are shown otherwise (`Worn.shows`): SCP-966 is gone from the picture while the next card misses it, and
 * SCP-1779 is larger by what it has eaten (../cast.ts).
 */
export const SHOWN_AS: Readonly<Record<string, Partial<Record<Stance, Pose>> | undefined>> = {
  squonk: { puddle: 2 }, balloons: { popped: 2 }, tapper: { pose_1: 1, pose_3: 1 },
};
/**
 * From how high up a photograph bends, in its own heights, for one that is not all flesh: he of SCP-738 over his desk; and 1 for what is of iron or of stone, the jeeps,
 * the door SCP-303 leans out of, and SCP-650, whom nobody has ever seen move.
 */
export const BENDS_FROM: Readonly<Record<string, number | undefined>> = { gold: 0.55, scout: 1, twin: 1, tapper: 1 };
/** How far he leans into a blow before he is seen in it. Regression (filmed, 2026-12-28): it was 0.35, and whoever strikes from where it stands goes a seventh of the way: SCP-3092 shot and was never seen to. */
const LEANS = 0.05;
/** Which of his three he is in: as he stands, the second, the third. */
export type Pose = 0 | 1 | 2;
/** As he strikes, on his way there, and as he is frightened: hit, on the run, or behind a door. */
export const fights = (mood: Mood, leans: number): Pose => (mood.down > 0.3 || mood.flees > 0.3 || mood.pale > 0.35 || mood.eyes > 1.25 ? 2 : leans > LEANS && mood.goes < HOME ? 1 : 0);

/** `him`: the drawn man whose hips he goes with, null for a thing that is no man. `root`: what he stands in, his feet half its height under its middle. `pose`: which of his three he is in at a moment. `looks`: which way whoever speaks stands from him, -1 to 1, 0 for nobody. One whose second or third is not here yet stays as he stands. `goes`: whether he goes where the drawn man's hips go; one who is photographed in a stance of his own does not. */
export function filmFigure(him: Man | null, root: THREE.Object3D, shots: Shots, pictures: readonly [stands: Picture, strikes: Picture, frightened: Picture], pose: (leans: number) => Pose, looks: () => number, goes = true, bendsFrom = 0): Worn {
  const uniforms = { breath: { value: 0 }, shift: { value: 0 }, lag: { value: 0 }, looks: { value: 0 }, bends: { value: bendsFrom } };
  const all = ([shots.stands, shots.strikes, shots.frightened] as const).map((shot, k) => sheet(shot, shots.high, uniforms, pictures[k]!.texture, him === null ? THING_EXPOSED : EXPOSED)), group = new THREE.Group();
  group.position.y = -0.5;
  // As large as he stands, for whoever measures him: a man as the drawn one is, who is there unseen; a thing, whose drawn one is gone, as its first
  // photograph. Regression (2026-12-27): it had no size at all, and its small picture on a lost run's card, on the block and in the wiki was empty.
  all.forEach((one, k) => (him === null && k === 0 ? one.geometry.computeBoundingBox() : (one.geometry.boundingBox = new THREE.Box3())));
  group.add(...all);
  root.add(group);
  const hips = new THREE.Vector3(), head = new THREE.Vector3(), seen = [1, 0, 0];
  const reads = (): number => { if (him === null) return 0; root.updateWorldMatrix(true, true); return root.worldToLocal(him.pelvis.getWorldPosition(hips)).x; };
  const rest = reads();
  const light = new THREE.Color(1, 1, 1), pale = new THREE.Color();
  // Two in one room do not breathe as one.
  const own = (all[0]!.id * 1.618) % 1;
  let last = 0, was: number | null = null, speed = 0, much = 0, there = 1;
  void head;
  return {
    stands(time, leans) {
      const took = Math.min(0.05, Math.max(0, time - last)), still = time === 0;
      last = time;
      // Which of them he is in, and how far into it.
      const wants = pose(leans), to = pictures[wants].here ? wants : 0;
      all.forEach((one, k) => {
        const on = Number(k === to);
        seen[k] = still || took === 0 ? on : seen[k]! + Math.max(-1, Math.min(1, on - seen[k]!)) * Math.min(1, took / TURNS);
        one.visible = seen[k]! > 0.01;
        one.material.opacity = seen[k]! * there;
        one.position.z = k * 0.004;
      });
      group.position.x = goes ? reads() - rest : 0;
      uniforms.breath.value = still ? 0 : BREATHES.much * Math.sin(2 * Math.PI * (time / BREATHES.every + own));
      uniforms.shift.value = still ? 0 : SHIFTS.much * Math.sin(2 * Math.PI * (time / SHIFTS.every + own));
      const way = looks();
      uniforms.looks.value += (0.018 * way - uniforms.looks.value) * (still ? 1 : 1 - Math.exp(-took * 9));
      // His feet go, and the rest of him comes after.
      const here = root.getWorldPosition(head).x + group.position.x;
      if (still || was === null || took === 0) [uniforms.lag.value, speed] = [0, 0];
      else {
        uniforms.lag.value = Math.max(-LAG.most, Math.min(LAG.most, uniforms.lag.value - (here - was)));
        speed += (-LAG.pulls * uniforms.lag.value - LAG.stills * speed) * took;
        uniforms.lag.value += speed * took;
      }
      was = here;
    },
    shows(gone, grown) {
      there = 1 - gone;
      group.scale.setScalar(grown);
    },
    pales(to) {
      if (to === much) return;
      for (const { material } of all) {
        if (much === 0) light.copy(material.color);
        material.color.copy(pale.copy(light).multiplyScalar(1 + 1.1 * to));
      }
      much = to;
    },
  };
}
