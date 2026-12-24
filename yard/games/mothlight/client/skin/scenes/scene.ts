// A place in the dark water: what one choice of the road is asked before (darks.ts), under the act's own sky. It is seen
// by an eye of its own, lit by Pip's lantern or a fire and by the moon, and an answer is seen to be done in it. A scene's
// own file says what it is made of; everything they all have is here.
//
// Measures: the water at 0, up and toward us above 0, one unit about as much as Pip is tall in a fight.

import * as THREE from "three";
import type { V3 } from "../poses.ts";
import type { Eye, View } from "../eye.ts";
import { FREE_X, eyeAt, look, seenAt } from "../eye.ts";
import type { Done } from "../light.ts";
import type { Glow, Maps, Ring, Skies } from "../night.ts";
import { HORIZON, LIGHT, nightOf } from "../night.ts";
import { dice } from "../paint.ts";
import type { Elsewhere, Marks, Within } from "../places.ts";
import { halo, motes, moths } from "./cove-air.ts";
import type { Heap, Light } from "./cove-stuff.ts";
import { makeLight, makeStuff, max, ramp, sin, unshade } from "./cove-stuff.ts";
import type { Stand, Step } from "./scene-pip.ts";
import { makeActor } from "./scene-pip.ts";

export type Scene = {
  /** From where it is seen; and what is otherwise there on a phone, and on a narrower desk (a glass as 1440 by 900), where the boards leave less free. */
  readonly eye: View; readonly low?: Partial<View>; readonly tight?: Partial<View>;
  /** Where the moon is seen: across from the middle of what the boards leave free, up the glass, and its size, all in the glass's units (five high). Its light comes from there, or from `way`. */
  readonly moon: { readonly at?: V3; readonly way?: V3; readonly color?: string; readonly shine: number };
  /** What the sky gives from above, what comes back from below, and how much. */
  readonly over: string; readonly under: string; readonly dim: number;
  /** How much of the main light all about gives back: 0.3, or more between walls. */
  readonly bounce?: number;
  /** What of the act's own night is otherwise here. */
  readonly skies?: Partial<Skies>;
  /** The act's own shore, with its beacon, stands far off in it. */
  readonly shore?: true;
  /** The beacons lit before this one are not seen from there. */
  readonly afar?: false;
  /** There is no sea in it. */
  readonly sea?: false;
  /** How still the sea lies: 0 as over a fight, 1 like a glass, with the moon and the stars in it. */
  readonly still?: (now: Pick<Now, "did" | "since">) => number;
  /** Where its fog begins, and where nothing is seen through it. */
  readonly air?: readonly [near: number, far: number];
  readonly pip: Stand;
  /** How strong his lantern is; and how far over the water and how bright its light is there. */
  readonly lamp?: { readonly power?: number; readonly spill?: readonly [reach: number, power: number] };
  /** What it is lit by, where that is not his lantern, which is then a small light beside it. */
  readonly fire?: { readonly at: V3; readonly color?: string; readonly power?: number; /** How bright it burns once an answer is given: 1 as it did, 0 out. */ readonly burns?: (now: Pick<Now, "did" | "since">) => number };
  /** No glow, no specks and no moths about the main light: it is seen so close that its own pieces make its air. */
  readonly bare?: true;
  /** Where an answer's drawing goes to and comes from: `road/spots.ts` has what each is. */
  readonly marks: { readonly gives: V3; readonly from: V3; readonly burns?: V3; readonly flame?: V3; readonly takes?: Readonly<Record<string, V3>> };
  /** What he does at each answer, by its id. What else an answer does, the pieces read off `Now.did`. */
  readonly answers?: Readonly<Record<string, readonly Step[]>>;
  /** Each puts one part of it together: no longer than a frame has room for. */
  readonly pieces: readonly ((it: Making) => void)[];
};

export type Making = {
  readonly act: number; readonly light: Light; readonly maps: Maps;
  /** What the water shows, and what is too near, too small or too low for it. */
  readonly far: THREE.Group; readonly near: THREE.Group;
  /** Puts down what is gathered in a heap, by the one material all of it has or by `of`. */
  put(heap: Heap, how?: { readonly near?: boolean; readonly casts?: boolean | number; readonly of?: THREE.Material }): THREE.Mesh;
  /** That material, `sways` for what hangs in the wind, with a ground of its own, or a floor's (cove-stuff.ts). */
  stuff(how?: { readonly sways?: boolean; readonly patches?: readonly string[]; readonly ground?: string; readonly rim?: number; readonly bounce?: number }): THREE.Material;
  /** A bank of mist that stands there and drifts. */
  mist(at: V3, wide: number, high: number, color: string, power: number): THREE.Mesh;
  onFrame(move: (now: Now) => void): void;
  readonly roll: () => number;
};
export type Now = Within & {
  /** How bright the main light burns, flicker and all, and where it is. */
  readonly burn: number; readonly flame: THREE.Vector3;
  /** The middle of Pip, in the place. */
  readonly pip: THREE.Vector3;
  /** 0 to 1, smoothly: how far what `answer` does has got between `from` and `to` ms after it was given (at the plain speed); 0 at every other. */
  did(answer: string, from: number, to: number): number;
  /** Ms since `answer` was given, or -1. */
  since(answer: string): number;
  /** The rings on the sea in this frame, four at the most: a piece adds its own. */
  readonly rings: Ring[];
};

/** How long the sea's ring runs from where something went under, in ms, and how long a light taken or given is on its way in brightness. */
const RING_MS = 1500, LIT_MS = 320;

/** How bright his lantern burns after the lights an answer gives or takes: 1 as it was. */
function lampAfter(done: Done | undefined, ms: number, flies: boolean): number {
  let k = 1;
  for (const p of done?.parts ?? []) if (p.kind === "light") k *= p.n > 0 ? 1 + 0.35 * ramp(ms, p.at - 60, p.at + LIT_MS) + 0.9 * max(0, 1 - Math.abs(ms - p.at - 60) / 260) : 1 - 0.97 * ramp(ms, p.at - (flies ? 330 : 60), p.at + (flies ? -120 : 180));
  return k;
}

export function makeScene(scene: Scene, act: number, maps: Maps): Elsewhere {
  const night = nightOf(act), eye = eyeAt(), root = new THREE.Group(), frames: ((now: Now) => void)[] = [], color = scene.moon.color ?? night.moon;
  const group = () => { const g = new THREE.Group(); root.add(g); return g; }, near = group(), far = group();
  // The moon is where it is seen, for the sky, the sea and what it lights alike.
  const seen = scene.moon.at, half0 = 4.625, ahead = look(eye, scene.eye, half0), way = new THREE.Vector3(0.4, 0.7, -0.6);
  if (seen !== undefined) way.set((FREE_X * half0 + seen[0] - ahead.ahead.x) / ahead.far, (seen[1] - ahead.ahead.y) / ahead.far, -1).applyQuaternion(ahead.turn);
  const skies: Skies = { ...night, ...scene.skies, ...(seen === undefined ? {} : { at: [(5 * way.x) / -way.z, (5 * way.y) / -way.z + HORIZON], size: (5 * seen[2]) / ahead.far }) };
  if (scene.moon.way !== undefined) way.set(...scene.moon.way);
  way.normalize();

  const light = makeLight(color, [way.x, way.y, way.z]), warm = scene.fire?.color ?? "#ffbe7c", [reach, spill] = scene.lamp?.spill ?? [5, 0.8], strong = 15 * (scene.fire?.power ?? scene.lamp?.power ?? 1);
  if (scene.fire?.color !== undefined) light.warm.value.set(scene.fire.color);
  light.moon.value.multiplyScalar(scene.moon.shine);
  const main = new THREE.PointLight(warm, 0, 0, 2.2), moon = new THREE.DirectionalLight(color, scene.moon.shine), sky = new THREE.HemisphereLight(scene.over, scene.under, scene.dim), small = scene.fire === undefined ? null : new THREE.PointLight("#ffbe7c", 0, 0, 2.2);
  main.castShadow = true;
  main.shadow.mapSize.set(1024, 1024);
  main.shadow.camera.near = 0.12;
  main.shadow.camera.far = 16;
  main.shadow.bias = -0.004;
  main.shadow.normalBias = 0.02;
  main.shadow.radius = 3.2;
  moon.position.copy(way).multiplyScalar(8);
  root.add(main, moon, moon.target, sky);
  if (small !== null) root.add(small);

  const pip = makeActor(light, scene.pip, scene.answers ?? {}, scene.eye.at), flame = new THREE.Vector3(...(scene.fire?.at ?? scene.pip.at)), held = new THREE.Vector3();
  const spot = (at: V3) => new THREE.Vector3(...at), { gives, from, burns, flame: source, takes } = scene.marks;
  const marks: Marks = { pip: pip.spot.at, lamp: held, gives: spot(gives), from: spot(from), ...(burns === undefined ? {} : { burns: spot(burns) }), ...(source === undefined ? {} : { flame: spot(source) }), ...(takes === undefined ? {} : { takes: Object.fromEntries(Object.entries(takes).map(([id, at]) => [id, spot(at)])) }) };
  const rings: Ring[] = [];
  let stuff: THREE.Material | null = null;
  const making: Making = {
    act, light, maps, near, far, roll: dice(5200 + act),
    onFrame: (move) => { frames.push(move); },
    put(heap, { near: close = false, casts = true, of } = {}) { const m = heap.mesh(of ?? (stuff ??= making.stuff()), casts); (close ? near : far).add(m); return m; },
    stuff: (how) => makeStuff(light, { bounce: scene.bounce ?? 0.3, ...how }),
    mist(at, wide, high, tint, power) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(wide, high), new THREE.MeshBasicMaterial({ map: maps.fog, fog: false, color: tint, opacity: power, ...LIGHT }));
      m.position.set(...at);
      m.renderOrder = 30;
      near.add(m);
      frames.push(({ time, dark }) => { m.position.x = at[0] + 0.06 * wide * sin(time * 0.05 + at[2]); m.material.opacity = power * (1 - 0.9 * dark); });
      return m;
    },
  };
  let made = 0, lies = scene.still === undefined ? 0 : 1;
  const pieces: ((it: Making) => void | boolean)[] = [...scene.pieces, () => pip.grow(), () => { (scene.still === undefined ? near : far).add(pip.root); if (scene.bare !== true) near.add(halo(light, 1, 0), motes(light, 70, [2.2, 1.3, 1.2]), moths(light, 3)); }];
  /** The eye draws in as he comes, and rides a little. */
  const eyeOf = (half: number, time: number, comes: number): Eye => {
    const view = { ...scene.eye, ...(half > 5 ? scene.low : half < 4.3 ? scene.tight : undefined) }, [x, y, z] = view.at, back = 1 + 0.09 * (1 - ramp(comes, 0, 1));
    return look(eye, { ...view, at: [view.to[0] + (x - view.to[0]) * back + 0.05 * sin(time * 0.21), view.to[1] + (y - view.to[1]) * back + 0.03 * sin(time * 0.33 + 1), view.to[2] + (z - view.to[2]) * back] }, half);
  };

  return {
    skies, root, ...(scene.shore === undefined ? {} : { shore: scene.shore }), ...(scene.sea === undefined ? {} : { sea: scene.sea }), ...(scene.afar === undefined ? {} : { lamps: [] }), ...(scene.air === undefined ? {} : { air: scene.air }),
    grow() { if (pieces[made]?.(making) !== true) made = Math.min(pieces.length, made + 1); return made < pieces.length; },
    rests() { unshade(main); },
    leave() { unshade(main); for (const l of [main, small]) l?.dispose(); },
    still: () => lies,
    eye: (f) => eyeOf(f.half, f.time, f.doing?.comes ?? 1),
    hosts: {
      water: 0, near, marks: () => marks, rings: () => rings,
      seat(half) { const { x, y, k } = seenAt(eyeOf(half, 0, 1), pip.spot.at); return { x, y, size: pip.spot.size * k }; },
      glow: (): Glow => ({ x: flame.x, y: flame.y, z: flame.z, reach, power: spill * light.power.value, color: light.warm.value }),
    },
    set(f) {
      const { time, doing, guest } = f, deed = doing.deed ?? null, ms = deed?.ms ?? -1, lit = 1 - f.dark;
      // Its light goes with him to the next page.
      const since = (answer: string) => (deed?.done.answer === answer ? ms : -1), did = (answer: string, a: number, b: number) => (since(answer) < 0 ? 0 : ramp(ms, a, b));
      const flicker = 1 + 0.035 * sin(time * 11.3) + 0.03 * sin(time * 17.9 + 1) + 0.02 * sin(time * 5.1), own = lampAfter(deed?.done, ms, deed !== null && takes?.[deed.done.answer] !== undefined) * lit * flicker * (guest?.shown ?? 1), burn = scene.fire === undefined ? own : lit * flicker * (scene.fire.burns?.({ did, since }) ?? 1);
      light.clock.value = time;
      pip.set({ time, guest, eye: eyeOf(f.half, time, doing.comes), comes: doing.comes, burn: 0.62 * own, deed: deed === null ? null : { answer: deed.done.answer, ms } });
      pip.lamp.getWorldPosition(held);
      // The root lies on the water, which a mirror turns over.
      held.y -= f.ground;
      if (scene.fire === undefined) flame.copy(held);
      light.lamp.value.copy(flame).setY(flame.y + f.ground);
      light.power.value = burn;
      main.position.copy(flame);
      main.intensity = strong * burn;
      if (small !== null) { small.position.copy(held); small.intensity = 4 * (scene.lamp?.power ?? 1) * own; }
      moon.intensity = scene.moon.shine * (1 - 0.9 * f.dark);
      sky.intensity = scene.dim * (1 - 0.9 * f.dark);
      rings.length = 0;
      for (const p of deed?.done.parts ?? []) if (p.gives && p.kind !== "burn" && p.kind !== "light" && ms > p.at && ms < p.at + RING_MS) { const u = (ms - p.at) / RING_MS; rings.push({ x: gives[0], z: gives[2], r: 1.3 * Math.sqrt(u), power: (1 - u) ** 1.5 }); }
      const now: Now = { ...f, burn, flame, pip: pip.spot.at, rings, since, did };
      if (scene.still !== undefined) lies = scene.still(now);
      for (const move of frames) move(now);
    },
  };
}
