// The trading boat as a place in the night: she lies alongside with her lamps lit, five cards on the line between her
// masts and three finds in the straw of her hold, and the fire at her stern lights her and whoever keeps her. Her page
// (road/shop.tsx) has the cards, the words and the prices; the store between them (stall.ts) says what is where.

import * as THREE from "three";
import type { Glow, Skies } from "../night.ts";
import type { Elsewhere, Within } from "../places.ts";
import type { Moves, Stall } from "../../stall.ts";
import { RIDE, SWAY, catchesAt, moving, pointedNow, since, sinksAt, stallNow } from "../../stall.ts";
import { dice } from "../paint.ts";
import type { Light, V3 } from "./cove-stuff.ts";
import { PI, abs, exp, makeLight, makeStuff, min, mix, ramp, sin } from "./cove-stuff.ts";
import { farOf } from "./shop-far.ts";
import { FLAME, basket, flamesOf } from "./shop-fire.ts";
import { deck, gear, hold, laps, rails, rig, sideOf } from "./shop-hull.ts";
import { halos, holdLamps, lineOf, railLights, smallFlames } from "./shop-line.ts";
import { PEG, PX, SEAT, WATER, WICKS, on, seatAboard, windowNow } from "./shop-plan.ts";
import { pipAboard } from "./shop-pip.ts";
import { keeper } from "./shop-trader.ts";

export type Act = 1 | 2 | 3;
export type Making = {
  readonly act: Act; readonly light: Light; readonly roll: () => number;
  /** What each thing is drawn with: all of it is lit by her small lamps too. */
  readonly lamps: THREE.IUniform<THREE.Vector4[]>;
  readonly stuff: Readonly<Record<"plain" | "deck" | "straw" | "cloth", THREE.MeshStandardMaterial>>;
  /** What stands far off, and she with all that is on her. */
  readonly far: THREE.Group; readonly she: THREE.Group; /** What of her the water has a picture of: her side. */ readonly wet: THREE.Group;
  onFrame(move: (now: Now) => void): void;
};
/** One frame of her. */
export type Now = Within & {
  readonly stall: Stall;
  /** How bright the fire burns, 1 as it does by itself, and how far it leaps at what is given to it. */
  readonly burn: number; readonly leaps: number;
  /** How bright a lamp burns, 0 to 1: five on the line, three in the hold. */
  lamp(i: number): number;
  /** How a card on the line is swung, in radians, and how far it has sunk. */
  sways(i: number): number; sinks(i: number): number; pegs(i: number): number;
  cloth(i: number): { readonly here: boolean; readonly x: number; readonly y: number; readonly turn: number; readonly size: number };
  /** How much larger a cloth is than a desk's. */
  readonly wide: number; readonly high: number;
  /** What is looked at, by whoever is aboard, in her own measure; and how keenly, 0 to 1. */
  readonly gaze: THREE.Vector3; readonly keen: number;
  /** Whoever keeps her lifts his hat, shakes his head (-1 to 1), and turns from the heat. */
  readonly keeper: { readonly tips: number; readonly shakes: number; readonly shies: number };
  /** The light that is just being hung on her rail. */
  readonly hung: { readonly y: number; readonly turn: number; readonly size: number } | null;
};

type Look = { readonly skies: Skies; readonly moon: { readonly color: string; readonly way: V3; readonly shine: number }; readonly over: string; readonly under: string; readonly dim: number; /** What is left of the night's light on the side she shows. */ readonly front: string };
const MOON = (() => { const [x, y] = [(1530 - 864) / PX, (449 - 128) / PX]; return [x, y] as const; })();
const LOOKS: Readonly<Record<Act, Look>> = {
  1: { skies: { zenith: "#050b1e", upper: "#0f2a48", haze: "#245c68", moon: "#f3f4dd", at: MOON, size: 0.3, shine: 1, deep: "#03101c", swell: 0.055, stars: 0.75, band: 0, cloud: [0.52, 0.86], fog: 0.55, shore: [0.02, 1] }, moon: { color: "#a9c4e8", way: [0.42, 0.5, -0.76], shine: 0.9 }, over: "#3f6288", under: "#0a1018", dim: 0.34, front: "#7f9cc8" },
  2: { skies: { zenith: "#06071b", upper: "#1a2256", haze: "#4560a4", moon: "#c8e4ff", at: MOON, size: 0.27, shine: 0.85, deep: "#050819", swell: 0.06, stars: 0.4, band: 0, cloud: [0.4, 0.8], fog: 1, shore: [0.12, 1] }, moon: { color: "#a9c0ff", way: [0.42, 0.5, -0.76], shine: 0.8 }, over: "#4a5cb0", under: "#0b0d22", dim: 0.34, front: "#8e9ad8" },
  3: { skies: { zenith: "#05040f", upper: "#1b1138", haze: "#6a3358", moon: "#ffd3a6", at: MOON, size: 0.32, shine: 0.85, deep: "#07050f", swell: 0.09, stars: 1.1, band: 1, cloud: [0.56, 0.9], fog: 0.4, shore: [0.06, 1] }, moon: { color: "#e6a2b8", way: [0.42, 0.5, -0.76], shine: 0.9 }, over: "#5a4490", under: "#120a1c", dim: 0.34, front: "#a384b8" },
};

/** Has what is drawn with `m` lit by her small lamps, too many and too small to be lights of the scene's own: each a place, and how bright. `on`: how much of one a surface takes whose `face` is so far turned to it. */
export function lampsIn(m: THREE.MeshStandardMaterial, lamps: THREE.IUniform<THREE.Vector4[]>, on = "saturate(face * .75 + .25)", tint = "vec3(1., .62, .26)"): THREE.MeshStandardMaterial {
  const before = m.onBeforeCompile, key = m.customProgramCacheKey(), last = "outgoingLight += diffuseColor.rgb * made.z;", soft = "{ float top = max(";
  m.onBeforeCompile = (shader, renderer) => {
    before.call(m, shader, renderer);
    shader.uniforms["lamps"] = lamps;
    const at = shader.fragmentShader.includes(last) ? last : soft;
    // Straw and deck have no edge that shines: seen so flat, they would be all edge.
    if (m.name !== "") shader.fragmentShader = shader.fragmentShader.replace("outgoingLight += moonTint * edge", "outgoingLight += moonTint * .12 * edge");
    shader.fragmentShader = `uniform vec4 lamps[${lamps.value.length}];\n${shader.fragmentShader.replace(at, /* glsl */ `
      for (int i = 0; i < ${lamps.value.length}; i++) if (lamps[i].w > .003) {
        vec3 to = (viewMatrix * vec4(lamps[i].xyz, 1.)).xyz + vViewPosition; float d2 = dot(to, to), face = dot(normal, to / sqrt(d2 + .0001));
        outgoingLight += (${tint}) * diffuseColor.rgb * lamps[i].w * (${on}) * exp(-d2 * .42) / (.12 + d2 * 1.3);
      }
      ${at}`)}`;
  };
  m.customProgramCacheKey = () => `${key} stall ${m.name}`;
  return m;
}
/** Sailcloth lets most of the lamp behind it through, its own and no other's: bright by the flame, and all of it a little. */
const THROUGH = "kind == 2 ? max(face, 0.) * .5 + (.25 + .75 * saturate(-face)) * pow(saturate(-face * .8 + .2), .5) * 1.5 * made.w : saturate(face * .75 + .25)";
const SAIL = "step(abs(to.x), .72) * step(face, .15) * made.w * (.12 + d2 * 1.3) * ((.35 + .65 * saturate(-face)) / (.16 + d2 * .62) + .25 * exp(d2 * .3))";
const STRAW = "float laid = fibre(vec3(fine.x * 5., fine.y * 9., 1.)); diffuseColor.rgb = mix(lower, diffuseColor.rgb, smoothstep(.25, .75, laid)); height = laid * .03;";

/** In ms: when her first lamp is lit, one after another, and how long one takes to burn; how long one gutters that is asked for in vain. */
const FIRST = 90, NEXT = 70, BURNS = 240;
const FROM = 1760 / PX;
/** Where each thing is that can be pointed at, and what is looked at when nothing is. */
const CARDS = PEG.map(({ at: [x, y, z] }): V3 => [x, y - 0.9, z]), FINDS = WICKS.map(([x, y, z], i): V3 => [x + (i === 1 ? -0.7 : 0.5), y + 0.2, z]);
const SPOTS = { fire: FLAME, sale: on(1366, 740, 0.2), away: on(1604, 830, 1) } as const, IDLE: readonly V3[] = [on(900, 480, 4), CARDS[4]!, FLAME, on(300, 540, 0.2), CARDS[2]!, on(864, 300, 5)];

export function makeShop(act: Act): Elsewhere {
  const look = LOOKS[act], root = new THREE.Group(), far = new THREE.Group(), she = new THREE.Group(), wet = new THREE.Group(), light = makeLight(look.moon.color, look.moon.way), frames: ((now: Now) => void)[] = [];
  root.add(far, wet, she);
  light.moon.value.multiplyScalar(look.moon.shine);
  const fire = new THREE.PointLight("#ff9d4e", 0, 0, 1.7), moon = new THREE.DirectionalLight(look.moon.color, look.moon.shine), sky = new THREE.HemisphereLight(look.over, look.under, look.dim);
  fire.castShadow = true;
  fire.shadow.mapSize.set(1024, 1024);
  fire.shadow.camera.near = 0.3;
  fire.shadow.camera.far = 14;
  fire.shadow.bias = -0.004;
  fire.shadow.normalBias = 0.025;
  fire.shadow.radius = 3;
  moon.position.set(...look.moon.way).multiplyScalar(8);
  const front = new THREE.DirectionalLight(look.front, 0.5);
  front.position.set(-2.5, 3, 7);
  // Not in her: the water's mirror leaves her out, and a light less has every colour there compiled anew, as she comes.
  root.add(fire, moon, moon.target, front, front.target, sky);
  const lamps = { value: Array.from({ length: 10 }, () => new THREE.Vector4()) };
  const stuff = { plain: lampsIn(makeStuff(light), lamps, THROUGH), deck: lampsIn(makeStuff(light), lamps, THROUGH), straw: lampsIn(makeStuff(light, { ground: STRAW }), lamps, "(face * .4 + .6) * min(1.5, .6 + d2 * 9.)"), cloth: lampsIn(makeStuff(light, { sways: true }), lamps, SAIL, "vec3(1.3, .98, .50)") };
  /** Where each of her small lamps gives its light from: behind its cloth, low, where the price is; on its wick; and one for all on her rail. */
  const behind = [...PEG.map(({ at: [x, y, z] }): V3 => [x, y - 1.62, z - 0.3]), ...WICKS.map(([x, y, z]): V3 => [x, y + 0.09, z + 0.02]), on(160, 610, 0.1), on(SEAT.x + 40, SEAT.y + 10, 0.55)];
  [stuff.straw.name, stuff.deck.name] = ["straw", "deck"];
  const it: Making = { act, light, lamps, roll: dice(7300 + act), stuff, far, she, wet, onFrame: (move) => { frames.push(move); } };
  let now_: Now, burnt = 0;
  const pieces: readonly ((it: Making) => void)[] = [sideOf, laps, rails, deck, hold, rig, gear, halos, lineOf, holdLamps, railLights, basket, flamesOf, (m) => smallFlames(m, WICKS, 0.3, (now, i) => now.lamp(5 + i)), keeper, pipAboard, farOf];
  const lit = Array.from({ length: 9 }, () => 0);
  let made = 0, last = -9;
  const spot = new THREE.Vector3(), gaze = new THREE.Vector3();
  let keen = 0;

  return {
    skies: look.skies, root,
    grow() { pieces[made]?.(it); made = min(pieces.length, made + 1); return made < pieces.length; },
    leave() { fire.shadow.dispose(); fire.dispose(); },
    hosts: {
      water: WATER, near: she, window: windowNow, seat: seatAboard,
      glow: (): Glow => ({ x: FLAME[0] + she.position.x, y: FLAME[1] + WATER, z: FLAME[2], reach: 5.2, power: burnt, color: light.warm.value }),
    },
    set(f) {
      const stall = stallNow(), { time } = f, dt = Math.abs(time - last), eased = dt > 0.5 || stall.pace === 0 ? 1 : 1 - exp(-10 * dt), go = (what: Moves): number => moving(what) ?? 0;
      last = time;
      // Her lamps are lit one after another as she comes; one asked for in vain catches twice, and is out again.
      const coming = since("lamps"), wares = [...Array.from({ length: 5 }, (_, i) => stall.cards[i] ?? "gone"), ...Array.from({ length: 3 }, (_, i) => stall.finds[i] ?? "gone")];
      wares.forEach((ware, i) => {
        lit[i] = mix(lit[i]!, ware === "lit" ? 1 : ware === "gone" && i >= 5 ? 0.45 : 0, eased);
        const vain = moving(i < 5 ? `sinks ${i}` : `begs ${i - 5}`), after = coming === null ? 1 : (coming - FIRST - NEXT * i) / BURNS;
        if (vain !== null && ware === "out") lit[i] = catchesAt(min(1, vain * 1.5));
        if (after < 1) lit[i] = min(lit[i]!, after <= 0 ? 0 : after < 0.25 ? after * 3 : after < 0.5 ? mix(0.75, 0.45, (after - 0.25) * 4) : mix(0.45, 1, (after - 0.5) * 2));
      });
      const flicker = 1 + 0.05 * sin(time * 9.3) + 0.04 * sin(time * 15.1 + 1) + 0.03 * sin(time * 4.3), flares = moving("flares"), leaps = flares === null ? 0 : flares < 0.2 ? ramp(flares, 0, 0.2) : 1 - ramp(flares, 0.2, 1);
      burnt = flicker * (1 + 0.7 * leaps) * (1 - f.dark);
      const rides = moving("rides"), swell = rides === null ? 0 : sin(rides * PI * 2);
      const comes = moving("comes"), falls = moving("astern");
      she.position.set(FROM * (1 - (comes ?? 1)) - (760 / PX) * (falls ?? 0), (RIDE.up / PX) * swell, 0);
      she.rotation.set(0.006 * sin(time * 0.71 + 1), 0, -((RIDE.over * PI) / 180) * swell);
      wet.position.copy(she.position);
      wet.rotation.copy(she.rotation);
      light.clock.value = time;
      light.power.value = burnt;
      // Left to themselves they look about: at the cards, at the fire, at each other.
      const at = pointedNow(), idle = IDLE[Math.floor(time / 4.6) % IDLE.length]!;
      gaze.set(...(at === null ? idle : at.at === "card" ? CARDS[at.i]! : at.at === "find" ? FINDS[at.i]! : SPOTS[at.at]));
      keen = mix(keen, at === null ? 0 : 1, eased);
      const swing = (what: Moves): number => { const u = moving(what); return u === null ? 0 : sin(u * PI * 5) * (1 - u); }, tips = moving("bought"), vain = Array.from({ length: 8 }, (_, i) => swing(i < 5 ? `sinks ${i}` : `begs ${i - 5}`)).reduce((a, b) => (abs(b) > abs(a) ? b : a), 0);
      now_ = {
        ...f, stall, burn: burnt, leaps, lamp: (i) => lit[i]!, wide: stall.form === "phone" ? 243 / 230 : 1, high: stall.form === "phone" ? 387 / 366 : 1,
        sways: (i) => { const u = moving(`sways ${i}`); return u === null ? 0 : ((SWAY * PI) / 180) * sin(u * PI * 2); },
        sinks: (i) => (11 / PX) * sinksAt(go(`sinks ${i}`)),
        pegs: (i) => { const u = moving(`pegs ${i}`); return u === null ? 0 : ((26 * PI) / 180) * sin(u * PI * 6.5 + PI / 2) * (1 - u) ** 1.6; },
        cloth: (i) => { const u = moving(`blown ${i}`), gone = wares[i] === "gone"; return u === null ? { here: !gone, x: 0, y: 0, turn: 0, size: 1 } : { here: true, x: (-210 / PX) * u * u, y: (-150 / PX) * u ** 1.4, turn: 0.6 * u * u, size: 1 - 0.3 * u }; },
        gaze, keen, keeper: { tips: tips === null ? 0 : ramp(tips, 0, 0.22) * (1 - ramp(tips, 0.6, 1)), shakes: vain, shies: leaps },
        hung: (() => { const u = moving("hung"); return u === null ? null : { y: (22 / PX) * (1 - ramp(u, 0, 0.3)), turn: 0.24 * sin(u * PI * 5) * (1 - u), size: ramp(u, 0, 0.12) }; })(),
      };
      behind.forEach((p, i) => {
        const power = i < 5 ? 0.95 * lit[i]! : i < 8 ? 1.1 * lit[i]! * (0.94 + 0.06 * sin(time * 7 + i * 2)) : i === 8 ? 0.1 * min(6, stall.lights) : f.guest === null ? 0 : 0.42;
        spot.set(...p);
        if (i < 5) spot.y -= now_.sinks(i);
        she.updateMatrixWorld();
        spot.applyMatrix4(she.matrixWorld);
        lamps.value[i]!.set(spot.x, spot.y, spot.z, power);
      });
      fire.position.set(FLAME[0] + 0.02 * sin(time * 7.1), FLAME[1] + 0.04 * sin(time * 5.3), FLAME[2] + 0.02 * sin(time * 6.1)).applyMatrix4(she.matrixWorld);
      fire.intensity = 13 * burnt;
      light.lamp.value.copy(fire.position);
      moon.intensity = look.moon.shine * (1 - 0.9 * f.dark);
      sky.intensity = look.dim * (1 - 0.9 * f.dark);
      for (const frame of frames) frame(now_);
    },
  };
}
