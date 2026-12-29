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
import { isMissed } from "../photo.ts";
import type { Stance } from "../foe-acts.ts";
import { unsqueezed } from "../unsqueezed.ts";
import type { Worn } from "./foes.ts";

/** One photograph: its file, and where on it he stands, in its px: his soles' middle and row, and how high he is as he stands upright, by which all of his are one size. */
export type Shot = { readonly file: string; readonly foot: readonly [x: number, y: number]; readonly tall: number; readonly size: readonly [w: number, h: number];
  /** The corners of a hole in it, from the top left round, and the two photographs of what is seen through it, with every door shut and with every door open. */
  readonly through?: readonly (readonly [x: number, y: number])[];
  readonly behind?: readonly [shut: string, open: string];
  /** It is seen turned over. */
  readonly flip?: true;
  /** Where the front Site Security has the line to the cage's door (signs.tsx `HisDoor`): how far left of where he stands, and how far up, in his heights. */
  readonly holds?: readonly [left: number, up: number];
};
/** `high`: how high he stands upright of the drawn man's measure, which was taken as that one stood, with his helmet and his pole: so his health and his next move hang over his head as they did. */
export type Shots = { readonly high: number; readonly stands: Shot; readonly strikes: Shot; readonly frightened: Shot; /** What else its rule has it be: `Pose` 3 and on. */ readonly more?: readonly Shot[] };

/** All of them, by their `Pose`. */
export const shotsIn = (s: Shots): readonly Shot[] => [s.stands, s.strikes, s.frightened, ...(s.more ?? [])];

/** How much brighter the page's dark room wants a man than he was filmed; a thing that is no man was filmed for it. */
export const EXPOSED = 1.3, THING_EXPOSED = 1.12;

type Spot = readonly [x: number, y: number];

/** How long one goes over into the next, in seconds: a cut, with nothing of two men in it. */
const TURNS = 0.025;
/** How fast he goes home, in his heights a second, before he is seen to walk and not to strike. */
const HOME = 0.3;
/** His idle, in his heights and in seconds: his chest, his weight from one foot to the other. */
const BREATHES = { much: 0.0055, every: 3.7 } as const, SHIFTS = { much: 0.006, every: 7.3 } as const;
/** What is above his belt comes after: how stiff the spring is and how soon it is still. */
const LAG = { pulls: 190, stills: 15, most: 0.09 } as const;

const BENDS = `
  uniform float breath, shift, lag, looks, bends, drops, wind;
  vec3 bent(vec3 at, float up){
    if (bends >= 1.) return at;
    float over = smoothstep(max(.12, bends), 1., up), loose = bends > .12 ? smoothstep(bends, bends + .1, up) : 1.;
    float off = (up - .7) / .11, chest = loose * exp(-off * off), head = smoothstep(.82, .9, up);
    at.x += (shift + lag * over) * over + breath * chest * (at.x > 0. ? 1. : -1.) * .5;
    at.y += loose * breath * smoothstep(.45, .8, up);
    at.x += looks * head + wind * .13 * up * up;
    at.y -= max(0., wind) * .045 * up;
    return at;
  }
`;

/** GLSL: the lever comes down whole on its pin, the hand on it, and the arm after them as far as the shoulder; what hangs under the arm gives way, and what is over it stays. */
const lowered = ({ pin, knob, top, wrist, shoulder }: Lever): string => {
  const n = (x: number): string => `float(${x.toFixed(4)})`;
  return `
    float arm = 1. - smoothstep(${n(wrist)}, ${n(shoulder)}, position.x), under = position.x < ${n(wrist)} ? clamp((position.y - ${n(pin)}) / ${n(knob - pin)}, 0., 1.) : smoothstep(${n(knob - 0.31)}, ${n(knob)}, position.y);
    transformed.y -= drops * arm * under * (1. - smoothstep(${n(top)}, ${n(top + 0.06)}, position.y));`;
};

/** Whether this is a photograph of somebody, or what is seen through its hole: flat, and looked at from before it only. */
export const isSheet = (node: THREE.Object3D): node is THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial> => node instanceof THREE.Mesh && node.userData["sheet"] === true;
/** A photograph of him, his feet at the origin and his height 1, that can be bent. */
function sheet(shot: Shot, high: number, uniforms: Readonly<Record<string, THREE.IUniform<number>>>, map: THREE.Texture, light: number, lever?: Lever): THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial> {
  const { size: [w, h], foot: [x, y] } = shot, tall = shot.tall / high, plane = new THREE.PlaneGeometry(w / tall, h / tall, ...(lever === undefined ? [10, 24] as const : [36, 64] as const)).translate(((w / 2 - x) / tall) * (shot.flip === true ? -1 : 1), (y - h / 2) / tall, 0);
  if (shot.flip === true) { const uv = plane.getAttribute("uv"); for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i)); }
  const material = new THREE.MeshBasicMaterial({ map, color: new THREE.Color().setScalar(light), transparent: true, depthWrite: false, toneMapped: false });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = BENDS + shader.vertexShader.replace("#include <begin_vertex>", `vec3 transformed = bent(position, position.y / float(${high.toFixed(4)}));${lever === undefined ? "" : lowered(lever)}`);
  };
  material.customProgramCacheKey = () => `film figure ${high} ${JSON.stringify(lever)}`;
  isFilm(material);
  return Object.assign(new THREE.Mesh(plane, material), { userData: { uniforms, sheet: true } });
}

/** What is seen through the hole in a photograph, laid into its four corners, with as many of its doors open as `opens` says. */
function through(shot: Shot, high: number, uniforms: Readonly<Record<string, THREE.IUniform<number>>>, [shut, open]: readonly [Picture, Picture], doors: NonNullable<Seen["doors"]>, opens: THREE.IUniform<number[]>, light: number): THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial> | null {
  if (shot.through === undefined) return null;
  type Corner = readonly [number, number];
  const { foot: [x, y] } = shot, tall = shot.tall / high, plane = new THREE.PlaneGeometry(1, 1, 8, 12), at = plane.getAttribute("position"), uv = plane.getAttribute("uv"), [tl, tr, br, bl] = shot.through as unknown as readonly [Corner, Corner, Corner, Corner];
  for (let i = 0; i < at.count; i++) {
    const u = uv.getX(i), v = 1 - uv.getY(i), mid = (k: 0 | 1): number => (1 - v) * ((1 - u) * tl[k] + u * tr[k]) + v * ((1 - u) * bl[k] + u * br[k]);
    at.setXYZ(i, (mid(0) - x) / tall, (y - mid(1)) / tall, 0);
  }
  const material = new THREE.MeshBasicMaterial({ map: shut.texture, color: new THREE.Color().setScalar(light), transparent: true, depthWrite: false, toneMapped: false }), edge = 0.012;
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms, { opened: { value: open.texture }, opens });
    shader.vertexShader = BENDS + shader.vertexShader.replace("#include <begin_vertex>", `vec3 transformed = bent(position, position.y / float(${high.toFixed(4)}));`);
    const stands = doors.map(([from, to], n) => `is += opens[${n}] * smoothstep(${(from - edge).toFixed(3)}, ${(from + edge).toFixed(3)}, vMapUv.x) * (1. - smoothstep(${(to - edge).toFixed(3)}, ${(to + edge).toFixed(3)}, vMapUv.x));`).join("\n");
    shader.fragmentShader = `uniform sampler2D opened;\nuniform float opens[${doors.length}];\n${shader.fragmentShader.replace("#include <map_fragment>", `float is = 0.;\n${stands}\ndiffuseColor *= mix(texture2D(map, vMapUv), texture2D(opened, vMapUv), clamp(is, 0., 1.));`)}`;
  };
  material.customProgramCacheKey = () => `film through ${high} ${doors.join()}`;
  isFilm(material);
  return Object.assign(new THREE.Mesh(plane, material), { userData: { sheet: true } });
}

type Lever = { readonly pin: number; readonly knob: number; readonly top: number; readonly wrist: number; readonly shoulder: number };
/** What a thing is seen as beside its three, where a rule has more to show on it (table.tsx `stanceOf`), by its figure's kind. */
export type Seen = {
  /** The photograph it stands in for as long as it is so. */
  readonly as?: Partial<Record<Stance, Pose>>;
  /** The one its blow is seen in, where it was so before it. */
  readonly hits?: Partial<Record<Stance, Pose>>;
  /** Flesh: it draws its weight back before it strikes, and is held there for a moment. */
  readonly winds?: true;
  /** How far it is gone from the picture, and how much larger it is, while it is so. */
  readonly gone?: Partial<Record<Stance, number>>;
  readonly grown?: Partial<Record<Stance, number>>;
  /** From how high up it bends, in its own heights, for one that is not all flesh; 1 for what is of iron or of stone. */
  readonly bendsFrom?: number;
  /** Its feet stay where they are, and it does not lean, whatever the stage does with it for a blow. */
  readonly upright?: true;
  /** It is round, and turns over as far as it goes. */
  readonly rolls?: true;
  /** Nobody sees it go: it stands in one place, and then in the other (`jumping`). */
  readonly jumps?: true;
  /**
   * A lever in its hand that stands lower by its rule (`Worn.drops`): how far one tooth lets it down, and for each of its photographs how high its pin, the
   * underside of its knob and the back of the hand on it are, and where across that arm begins and ends; all in its own heights, from its feet.
   */
  readonly lever?: { readonly tooth: number; readonly at: readonly Lever[] };
  /** Where each door of what is seen through a hole in its photographs is, from the first to open, across the picture. */
  readonly doors?: readonly (readonly [from: number, to: number])[];
  /** Where it is seen again behind itself, in its heights, and how much of it. */
  readonly copies?: readonly (readonly [across: number, much: number])[];
  /** Who joins it, each a photograph of its own (photo-files.ts `joinersOf`): how it is while the next of them is there, and where that one stands, in its heights. */
  readonly joins?: readonly { readonly so: Stance; readonly at: readonly [across: number, up: number, size: number] }[];
};
/** One who has joined it, with its photographs; `there`: whether it has. */
export type Joiner = { readonly shots: Shots; readonly pictures: readonly Picture[]; readonly at: readonly [across: number, up: number, size: number]; readonly there: () => boolean };
/** How long one takes to step up to the rest, in seconds, and from how far off it comes, and how high it hops, in its heights. */
const STEPS_UP = { took: 0.32, from: 0.16, hop: 0.07 };
/** Where each more of SCP-1507 stands, the first beside the front ones and the last behind them all. */
const JOIN_THE_FLOCK: NonNullable<Seen["joins"]> = [
  { so: "arm_1", at: [-0.62, 0.05, 0.94] }, { so: "arm_2", at: [0.66, 0.06, 0.92] }, { so: "arm_3", at: [-0.2, 0.11, 0.9] },
  { so: "arm_4", at: [0.3, 0.12, 0.88] }, { so: "arm_5", at: [-0.45, 0.16, 0.86] }, { so: "arm_6", at: [0.08, 0.18, 0.84] },
];
export const SEEN_AS: Readonly<Record<string, Seen | undefined>> = {
  // SCP-9192 a puddle, SCP-4743 with its air out, SCP-650 in another pose each turn: nobody has ever seen it move.
  squonk: { winds: true, as: { puddle: 2, sleeps: 3 } },
  balloons: { as: { popped: 2, sleeps: 3 } },
  tapper: { as: { pose_1: 1, pose_3: 1 }, bendsFrom: 1, jumps: true },
  // SCP-966 is gone while the next card misses it, and SCP-1779 fatter by what it has eaten.
  shoes: { winds: true, gone: { unseen: 0.72 } },
  // The people, and what else is flesh or as soft.
  moth: { winds: true }, guard: { winds: true }, chair: { winds: true }, hands: { winds: true }, third_chair: { winds: true }, captain: { winds: true }, a2_security: { winds: true }, penguin: { winds: true },
  lizard: { winds: true, grown: { fed_1: 0.06, fed_2: 0.06, fed_3: 0.06 } },
  // He of SCP-738 over his desk; the jeeps; and the door SCP-303 leans out of, which stands in two places at once.
  gold: { bendsFrom: 0.55, jumps: true },
  scout: { as: { sleeps: 3 }, bendsFrom: 1 },
  // Asleep in a room one hand long, as SCP-9192, SCP-4743 and the jeeps are.
  gorilla: { winds: true, as: { sleeps: 3 } },
  bear: { winds: true, as: { sleeps: 3 } },
  hut: { as: { sleeps: 3 } },
  twin: { bendsFrom: 1, jumps: true },
  // The bosses. The Grey Man's hand is out while the next card costs one of the hand, and the same exposure caught him twice before.
  grey: { as: { asks: 1 }, copies: [[0.2, 0.34], [0.38, 0.17]] },
  // SCP-939 has heard him as soon as a Loud card is held, and SCP-1471 has its hands on him at its last step.
  scp_939: { as: { hears: 1, springs: 1, curls: 2 } },
  a2_scp_1471: { as: { lays: 1, lays_by: 1 } },
  // With a card it has seen before it is bored; and it strikes in its sheet or out of it, as it said it would.
  scp_2006: { as: { seen_it: 3, huddles: 2, shoves: 2 }, hits: { boos: 0 } },
  // O5's lever is a tooth further down for each move of hers that got past his Block, by which her hits are harder (mechanics/cage/foes/director.ts),
  // and nothing else moves it: she points and pulls only in her blow.
  director: { lever: { tooth: 0.019, at: [{ pin: 0.275, knob: 0.592, top: 0.666, wrist: -0.1, shoulder: 0.067 }, { pin: 0.277, knob: 0.55, top: 0.625, wrist: -0.175, shoulder: 0.044 }, { pin: 0.273, knob: 0.56, top: 0.634, wrist: -0.108, shoulder: 0.067 }] } },
  a2_scp_3199: { as: { egg: 3, peers: 2 } },
  scp_096: { as: { seen: 2 } },
  scp_173: { bendsFrom: 1, upright: true },
  king: { bendsFrom: 1, rolls: true },
  pin: { bendsFrom: 1 },
  // The corridor in the Doorman's coat, a door of it open for each card at work (mechanics/cage/ring.ts), the nearest first, left and right by turns.
  a3_gate_one: { doors: [[-0.1, 0.205], [0.795, 1.1], [0.205, 0.31], [0.69, 0.795], [0.31, 0.375], [0.632, 0.69], [0.375, 0.42]] },
  a2_brass: { as: { sleeps: 3 }, bendsFrom: 1 },
  // Act 2's: flesh, and what is of tin. SCP-058's sting is longer each turn, and it is hardly there while the next card misses it; those SCP-049 has made are down on their knees in the cage.
  a2_robot: { bendsFrom: 1 },
  a2_grub: { winds: true }, a2_gull: { winds: true }, a2_ink: { winds: true }, a2_quiet: { winds: true }, a2_scp_106: { winds: true },
  // Who shoots or screams from his place is in his blow at once: the shot was seen after it had hit (filmed, 2026-12-29).
  a2_hawk: { bendsFrom: 0.55 },
  a2_patient: { winds: true, as: { lies: 2 } },
  a2_vents: { winds: true, gone: { hides: 0.7 }, grown: { sting_2: 0.05, sting_3: 0.05, sting_4: 0.05 } },
  a2_scp_914: { as: { gapes: 1 }, bendsFrom: 1, upright: true },
  a2_scp_049: { as: { writes: 3 } },
  a2_hider: { winds: true, as: { sleeps: 3 }, gone: { order: 0.6 } },
  a3_corgi: { winds: true, as: { sleeps: 3 }, grown: { grown_1: 0.06, grown_2: 0.06, grown_3: 0.06, grown_4: 0.06 } },
  a3_crab: { winds: true, as: { claw_in: 1 } },
  // Act 3's. SCP-7566 has its door out while it would take the cage's; SCP-1175's statues have their horns down while another might be the next one in; SCP-682 lies back
  // against the ground in the cage and as it grows back; and the alligator is in one puddle, and then in another.
  a3_squid: { winds: true, as: { measures: 1, sleeps: 3 } }, a3_goat: { winds: true, as: { shoulders: 1, sleeps: 3 } }, a3_scp_682: { winds: true, as: { coiled: 2, knits: 2 } },
  a3_extra_dog: { winds: true }, a3_scp_035: { winds: true }, a3_pole: { winds: true }, runner: { winds: true },
  a3_scrap: { bendsFrom: 1 }, a3_gator: { as: { sleeps: 3 }, bendsFrom: 1, jumps: true },
  a3_truck: { bendsFrom: 1 },
  // SCP-1507: plastic on steel rods, and one more of them for each card he has played this turn (mechanics/cage/foes/rats.ts).
  rats: { as: { sleeps: 3 }, bendsFrom: 0.5, joins: JOIN_THE_FLOCK },
};
/**
 * Where one is seen that nobody sees go, from where the stage has it, in its own heights: where it last stood, for as long as it is on its way; and in
 * a blow beside whom it strikes, from the moment that lands until it is well on its way home. The stage has whoever strikes go over, draw back there
 * and lunge: it is there at the end of the lunge, or where it stopped, if none comes. `back`: it has struck and is home again, though the stage is not done.
 * Regression (filmed, 2026-12-28): SCP-303 slid over the floor to him with its whole steel doorway, and SCP-738's man with his desk.
 */
export function jumping(): { readonly goes: (at: Spot, took: number, leans: number) => Spot; readonly back: () => boolean } {
  type Stop = { readonly far: number; for: number };
  let was: Spot | null = null, home: Spot = [0, 0], there: Spot | null = null, most: Spot = home, stop: Stop | null = null, back = false;
  const far = (a: Spot, b: Spot = home): number => Math.hypot(a[0] - b[0], a[1] - b[1]);
  return {
    back: () => back,
    goes(at, took, leans) {
      const still = was === null || took <= 0 || far(at, was) / took < HOME, stops = was === null || far(at) - far(was) <= HOME * took;
      was = at;
      if (leans <= LEANS) {
        [there, stop, back] = [null, null, false];
        if (still) home = at;
        most = home;
        return still ? [0, 0] : [home[0] - at[0], home[1] - at[1]];
      }
      if (far(at) > far(most)) most = at;
      if (there !== null) {
        if (stops) there = most;
        if (far(at) < LEAVES * far(there)) [there, back] = [null, true];
      } else if (!back) {
        if (stops && far(at) > HOME) stop ??= { far: far(at), for: 0 };
        if (stop !== null) {
          stop.for += took;
          if ((stops && far(at) > stop.far + LUNGES.far) || stop.for > LUNGES.within) there = most;
        }
      }
      const seen = there ?? home;
      return [seen[0] - at[0], seen[1] - at[1]];
    },
  };
}
/**
 * Flesh before its blow: it draws its weight back where it stands and is held there for a moment, while the stage has it on its way already, and is
 * at him with the blow in the time that is left, so no turn is longer for it. Not who shoots or strikes from his place: he is in his blow for less time
 * than he would be held. `much`: how far it is drawn back, 1 all the way, and thrown forward under 0.
 */
export function winding(): { readonly goes: (at: Spot, took: number, leans: number) => Spot; readonly much: () => number; readonly holds: () => boolean } {
  let home: Spot = [0, 0], was: Spot = home, since: number | null = null, off = false, stays = false;
  const ease = (x: number): number => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
  return {
    // Asked while it is in its blow, and in the first moment before `goes` knows of that.
    holds: () => !stays && (since === null || since < WINDS.holds),
    much: () => (since === null || stays ? 0 : since < WINDS.holds ? ease(since / WINDS.back) : since < WINDS.holds + WINDS.goes ? 1 - 1.5 * ease((since - WINDS.holds) / WINDS.goes) : -0.5 * (1 - ease((since - WINDS.holds - WINDS.goes) / WINDS.rests))),
    goes(at, took, leans) {
      if (leans <= LEANS) {
        [since, home, was, off, stays] = [null, at, at, false, false];
        return [0, 0];
      }
      if (took > 0) off ||= Math.hypot(at[0] - was[0], at[1] - was[1]) / took > SETS_OFF.speed;
      was = at;
      since = since === null ? 0 : since + Math.max(0, took);
      if (!off && since > SETS_OFF.within) stays = true;
      if (stays) return [0, 0];
      const there = Math.min(1, Math.max(0, (since - WINDS.holds) / WINDS.goes)) ** 2;
      return [(home[0] - at[0]) * (1 - there), (home[1] - at[1]) * (1 - there)];
    },
  };
}
/** Whoever goes over is off at this speed at the least, in his heights a second, within so many seconds; a lunge on the spot is slower. */
const SETS_OFF = { speed: 3, within: 0.04 } as const;
/** So long, in seconds, it takes to draw back; until it is let go; to be at him, which the stage is a quarter of a second after it set off; and to come to rest. */
const WINDS = { back: 0.075, holds: 0.13, goes: 0.095, rests: 0.25 } as const;
/** How far, in its heights, it lunges at the least, and in how many seconds after it drew back. */
const LUNGES = { far: 0.2, within: 0.15 } as const;
/** How much of its way home it still has as it is seen to be there. */
const LEAVES = 0.6;
/** Where somebody is in a room he goes about in by himself, in what he stands in's own heights, from the middle of its floor; and how large. */
export type Placed = { readonly here: boolean; readonly x: number; readonly y: number; readonly size: number };
/** So long, in seconds, somebody has to have been on his way home before he is seen to be: the stage throws whoever lands a blow back a little. */
const RECOILS = 0.12;
/** How far he leans into a blow before he is seen in it. Regression (filmed, 2026-12-28): it was 0.35, and whoever strikes from where it stands goes a seventh of the way: SCP-3092 shot and was never seen to. */
const LEANS = 0.05;
/** Which of his he is in: as he stands, as he strikes, as he is frightened, and what else there is of him. */
export type Pose = 0 | 1 | 2 | 3 | 4 | 5 | 6;
/** As he strikes, on his way there, and as he is frightened: hit, on the run, or behind a door. */
export const fights = (mood: Mood, leans: number): Pose => (mood.down > 0.3 || mood.flees > 0.3 || mood.pale > 0.35 || mood.eyes > 1.25 ? 2 : leans > LEANS && mood.goes < HOME ? 1 : 0);
/**
 * The same over the whole of a blow, one a figure: thrown back a little by the blow he lands, he is in it still; and once he is on his way
 * home he has struck, until he is there or goes for another. `jumps`: one that jumps is in its blow wherever the stage has it. `at`: in seconds.
 * Regression (filmed, 2026-12-28): he goes home in strides, and between two of them he was seen to strike again for a moment.
 */
export function fighting(jumps: boolean): (mood: Mood, leans: number, at: number) => Pose {
  let came = 0, strikes = false, homeward = false;
  return (mood, leans, at) => {
    const thrown = strikes && mood.goes > 0 && at - came < RECOILS, does = fights(jumps || thrown ? { ...mood, goes: 0 } : mood, leans);
    if (mood.goes <= 0) came = at;
    if (leans <= LEANS || mood.goes < -HOME) homeward = false;
    else if (strikes && does === 0) homeward = true;
    strikes = does === 1 && !homeward;
    return homeward && does === 1 ? 0 : does;
  };
}

/** `him`: the drawn man whose hips he goes with, null for a thing that is no man. `root`: what he stands in, his feet half its height under its middle. `pose`: which of his he is in at a moment. `looks`: which way whoever speaks stands from him, -1 to 1, 0 for nobody. One whose second or third is not here yet stays as he stands. `goes`: whether he goes where the drawn man's hips go; one who is photographed in a stance of his own does not. */
export function filmFigure(him: Man | null, root: THREE.Object3D, shots: Shots, pictures: readonly Picture[], pose: (leans: number) => Pose, looks: () => number, goes = true, { bendsFrom = 0, copies = [], doors = [], lever, rolls, upright }: Seen = {}, inside: readonly [shut: Picture, open: Picture] | null = null, places: (() => Placed) | null = null, joiners: readonly Joiner[] = []): Worn {
  const uniforms = { breath: { value: 0 }, shift: { value: 0 }, lag: { value: 0 }, looks: { value: 0 }, bends: { value: bendsFrom }, drops: { value: 0 }, wind: { value: 0 } };
  const each = shotsIn(shots), made = (shot: Shot, k: number) => sheet(shot, shots.high, uniforms, pictures[k]!.texture, him === null ? THING_EXPOSED : EXPOSED, lever?.at[k]);
  const all = each.map(made), group = new THREE.Group();
  // Those behind him go over into the next picture as he does, and nobody measures him by them.
  const behind = copies.map(([across, much], n) => ({ much, of: each.map((shot, k) => { const one = made(shot, k); one.position.set(across, 0, -0.01 * (n + 1)); one.geometry.boundingBox = new THREE.Box3(); return one; }) }));
  group.position.y = -0.5;
  let grew = 1;
  // What is of iron or of stone is not squashed by the stage (big/forge.ts `upright`).
  if (bendsFrom >= 1) {
    const update = THREE.Object3D.prototype.updateMatrixWorld;
    group.updateMatrixWorld = function (force) {
      const stage = root.parent?.parent?.parent ?? null, { x, y, z } = stage?.scale ?? { x: 1, y: 1, z: 1 };
      if (x > 0 && y > 0) {
        const { wide, tall, up } = unsqueezed(x / z, y / z);
        group.scale.set(wide * grew, tall * grew, 1);
        group.position.y = up - 0.5;
      }
      if (upright === true) group.rotation.z = -(stage?.rotation.z ?? 0);
      update.call(group, force);
      group.matrixWorldNeedsUpdate = false;
    };
  }
  // As large as he stands, for whoever measures him: a man as the drawn one is, who is there unseen; a thing, whose drawn one is gone, as its first
  // photograph. Regression (2026-12-27): it had no size at all, and its small picture on a lost run's card, on the block and in the wiki was empty.
  all.forEach((one, k) => (him === null && k === 0 ? one.geometry.computeBoundingBox() : (one.geometry.boundingBox = new THREE.Box3())));
  const opens = { value: doors.map(() => 0) }, holes = each.map((shot) => (inside === null ? null : through(shot, shots.high, uniforms, inside, doors, opens, him === null ? THING_EXPOSED : EXPOSED)));
  for (const hole of holes) if (hole !== null) {
    hole.geometry.boundingBox = new THREE.Box3();
    group.add(hole);
  }
  // Nobody measures it by those who have joined it.
  const joined = joiners.map(({ shots: its, pictures: shown, at: [x, y, size], there }, n) => {
    const of = shotsIn(its).slice(0, 3).map((shot, k) => sheet(shot, its.high, uniforms, shown[k]!.texture, THING_EXPOSED)), one = new THREE.Group().add(...of);
    for (const each of of) each.geometry.boundingBox = new THREE.Box3();
    one.scale.setScalar(size);
    one.position.set(x, y, -0.008 * (n + 1));
    return { one, of, x, y, there, shown, much: 0 };
  });
  group.add(...joined.map(({ one }) => one), ...behind.flatMap(({ of }) => of), ...all);
  root.add(group);
  const hips = new THREE.Vector3(), head = new THREE.Vector3(), seen = all.map((_, k) => Number(k === 0));
  // By what `root` hangs in, for `root` itself may be held back from where the stage has him.
  const reads = (): number => { if (him === null) return 0; root.updateWorldMatrix(true, true); return (root.parent ?? root).worldToLocal(him.pelvis.getWorldPosition(hips)).x; };
  const rest = reads();
  const light = new THREE.Color(1, 1, 1), pale = new THREE.Color();
  // Two in one room do not breathe as one.
  const own = (all[0]!.id * 1.618) % 1;
  let turned = 0, last = 0, was: number | null = null, speed = 0, much = 0, there = 1;
  void head;
  return {
    stands(time, leans) {
      const took = Math.min(0.05, Math.max(0, time - last)), still = time === 0;
      last = time;
      // Which of them he is in, and how far into it.
      const wants = pose(leans), his = pictures[wants], to = his?.here === true ? wants : 0;
      if (his?.here === false) isMissed(his.hurry());
      all.forEach((one, k) => {
        const on = Number(k === to);
        seen[k] = still || took === 0 ? on : seen[k]! + Math.max(-1, Math.min(1, on - seen[k]!)) * Math.min(1, took / TURNS);
        one.visible = seen[k]! > 0.01;
        one.material.opacity = seen[k]! * there;
        one.position.z = k * 0.004;
        const hole = holes[k];
        if (hole != null) [hole.visible, hole.material.opacity, hole.position.z] = [one.visible, one.material.opacity, one.position.z - 0.002];
        for (const { much, of } of behind) [of[k]!.visible, of[k]!.material.opacity] = [one.visible, seen[k]! * there * much];
      });
      for (const it of joined) {
        const comes = it.there(), first = it.shown[0]!;
        if (comes && !first.here) void first.hurry();
        const goal = Number(comes && first.here), sort = to <= 2 && it.shown[to]?.here === true ? to : 0;
        it.much = still ? goal : it.much + Math.max(-took / STEPS_UP.took, Math.min(took / STEPS_UP.took, goal - it.much));
        it.one.visible = it.much > 0.02;
        it.one.position.set(it.x + STEPS_UP.from * (1 - it.much), it.y + STEPS_UP.hop * Math.sin(Math.PI * it.much), it.one.position.z);
        it.of.forEach((each, k) => { each.visible = k === sort; each.material.opacity = Math.min(1, 2 * it.much) * there; });
      }
      const at = places?.() ?? null;
      if (at !== null) {
        group.visible = at.here;
        group.position.set(at.x, at.y - 0.5, 0);
        group.scale.setScalar(at.size);
      } else group.position.x = goes ? reads() - rest : 0;
      uniforms.breath.value = still ? 0 : BREATHES.much * Math.sin(2 * Math.PI * (time / BREATHES.every + own));
      uniforms.shift.value = still ? 0 : SHIFTS.much * Math.sin(2 * Math.PI * (time / SHIFTS.every + own));
      const way = looks();
      uniforms.looks.value += (0.018 * way - uniforms.looks.value) * (still ? 1 : 1 - Math.exp(-took * 9));
      // His feet go, and the rest of him comes after.
      const here = root.getWorldPosition(head).x + group.position.x;
      if (rolls === true) {
        // Its middle is half its height up, and stays there: as far as it goes, so far does its rim.
        if (still || was === null) turned = 0; else turned -= (here - was) / (0.5 * root.getWorldScale(hips).x * shots.high);
        for (const one of all) {
          one.rotation.z = turned;
          one.position.set(0.5 * shots.high * Math.sin(turned), 0.5 * shots.high * (1 - Math.cos(turned)), one.position.z);
        }
      }
      if (still || was === null || took === 0) [uniforms.lag.value, speed] = [0, 0];
      else {
        uniforms.lag.value = Math.max(-LAG.most, Math.min(LAG.most, uniforms.lag.value - (here - was)));
        speed += (-LAG.pulls * uniforms.lag.value - LAG.stills * speed) * took;
        uniforms.lag.value += speed * took;
      }
      was = here;
    },
    winds(much) {
      uniforms.wind.value = much;
    },
    drops(teeth) {
      uniforms.drops.value = teeth * (lever?.tooth ?? 0);
    },
    opens(far) {
      if (inside?.[1].here === true) opens.value.forEach((_, n) => (opens.value[n] = far[n] ?? 0));
    },
    shows(gone, grown) {
      there = 1 - gone;
      grew = grown;
      group.scale.setScalar(grown);
    },
    pales(to) {
      if (to === much) return;
      for (const { material } of [...all, ...holes.flatMap((h) => h ?? [])]) {
        if (much === 0) light.copy(material.color);
        material.color.copy(pale.copy(light).multiplyScalar(1 + 1.1 * to));
      }
      much = to;
    },
  };
}
