// One frame of a fight, drawn: the night behind, the figures before it, and what passes between them. The theatre
// (theatre.tsx) says where everyone stands and what the light is; nothing here keeps time or reads the game.

import * as THREE from "three";
import type { Cast } from "../../../../packages/shell/src/cinema/scene.tsx";
import { mover, release } from "../../../../packages/shell/src/cinema/scene.tsx";
import type { Act } from "../../../../packages/shell/src/stage/director.ts";
import { stageResolution } from "../../../../packages/shell/src/stage/resolution.ts";
import type { Form } from "../../../../packages/shell/src/layout/screens.ts";
import { answerToLight } from "./dusk.ts";
import { seenAt } from "./eye.ts";
import type { Does } from "./light.ts";
import { burnOf, givenAt, lingers, reachOf } from "./light.ts";
import type { Frame, Glow, Render, Ring } from "./night.ts";
import { HORIZON, makeNight } from "./night.ts";
import type { Pen } from "./pen.ts";
import { makePen, tint } from "./pen.ts";
import { heldNow, takesUp } from "./held.ts";
import { makePip } from "./pip.ts";
import type { Doing, Guest, Place } from "./places.ts";
import { DOING, makeGates } from "./places.ts";
import type { Silk } from "./silk.ts";
import { makeShell } from "./silk.ts";
import { makeFoe, placeOf } from "./foes.ts";
import { bodyOf, makeBody, shineOf } from "./finds/all.ts";
import { lanternOf, turnsAt } from "./lanterns.ts";
import type { Ware } from "./wares.ts";
import type { Tells } from "./foes/kit.ts";
import { join } from "./foes/kit.ts";
import { falteringAt } from "../falter.ts";

/** Where one figure stands this frame, on the glass: its middle, its size, and how it moves. */
export type Stand = {
  readonly id: string; readonly art: string;
  readonly x: number; readonly y: number; readonly size: number;
  readonly sx: number; readonly sy: number; readonly turn: number;
  readonly attack: number; readonly hit: number; readonly alpha: number;
  /** The move of its own it is in (cinema/scene.tsx `Cast.plays`), and how much of its way home from the last it still has. */
  readonly act: Act | null; readonly away: number;
  /** 0 to 1: how far a felled foe has gone down into the sea. */
  readonly sunk: number;
  /** How far under the water one still is that comes up out of it: 1 all of it, below 0 clear of its place (rise.ts). */
  readonly under?: number;
  /** What a foe's body is told of the fight (tells.ts), eased. */
  readonly tells?: Tells;
  /** How far Pip's lantern swings, in radians (quake.ts). */
  readonly swing?: number;
  /** Pip's own time, in s, and how much of its movement it has again since it took its picture's place, 0 to 1 (pip.ts `stirs`). */
  readonly own?: { readonly time: number; readonly stirs: number };
};

/** What the lantern and the sky say this frame. */
export type Lights = {
  readonly time: number;
  /** The stage's own clock, in ms, by which what a card did to the sky goes out of it; absent: at once. */
  readonly at?: number;
  /** Eased, so a Flame gained is seen to be gained. */
  readonly flame: number;
  /** 0 to 1: one energy left, and the wick has caught. */
  readonly caught: number;
  /** Ms since it caught, or -1. */
  readonly catching: number;
  /** 1 the lantern burns, 0 it is out. */
  readonly alive: number;
  /** Lights carried in with a streak, afloat round Pip; the last of them coming alight by `newest`. */
  readonly afloat: number; readonly newest: number;
  /** Ms since a beacon began to take them, or -1. */
  readonly given: number;
  readonly waiting: number;
  readonly cover: number;
  /** How near this act's beacon is, 0 to 1 (light.ts `nearOf`). */
  readonly near: number;
  /** What of the drowned church stands near in the water (church.ts). */
  readonly church?: number;
  readonly beacon: Frame["beacon"];
  /** 1: every light but the foes' eyes is out. */
  readonly dark: number;
  /** The silk round Pip, or none. */
  readonly silk?: Silk | null;
  /** Another place the fight goes on in, and how far on the way there it is: 0 not yet, 1 all dark, 2 there (places.ts). */
  readonly within?: { readonly place: Place; readonly way: number } | null;
  /** In a page's own place: what Pip does there. */
  readonly doing?: Doing;
  /** The lanterns offered on the page over the sea (wares.ts). */
  readonly wares?: readonly Ware[];
  /** The last page of a run won: how long it has been there, in ms, how much of the picture from its top the page leaves free, and where the water lay before it came. */
  readonly home?: { readonly ms: number; readonly free: number; readonly water: number } | null;
};

/** What the blows under way do to the light, the sea and the sky: filled afresh each frame (strikes.ts). */
export type Weather = {
  /** 0 to 1 each: the sea held still, the moon turned to blood, morning come early, every light but the blow's put out. */
  calm: number; blood: number; dawn: number; dark: number;
  readonly glows: Glow[]; readonly rings: Ring[];
  /** How far the picture is knocked, in the glass's units. */
  knock: number;
};

export const WARM = tint("#ffc766"), MOONLIT = tint("#ded2ff"), GOLD = tint("#ffdf9c"), PALE = tint("#fff1cf"), INK = tint("#02060f"), SMOKE = tint("#9fb0c9");
const WARMTH = new THREE.Color("#ffb75a"), HOT = new THREE.Color("#ffe3ad");
const TAU = Math.PI * 2;
/** Most Flame drawn as sparks of its own; past it the lantern only burns brighter. */
const SPARKS = 40;
/** Where the lights a streak sets afloat lie about Pip: aside, and toward you. Clear of the plate at Pip's feet, and of the moon's road. */
const AFLOAT = [[-1.0, -0.6], [2.1, -0.45], [0.62, -1.2], [-1.35, 0.3], [2.55, 0.2], [-0.72, -2.2], [2.3, -1.7], [0.7, -2.8], [-1.5, -1.6], [2.9, -0.9], [0.1, -3.2], [-1.3, -3.4], [2.7, -2.8], [0.9, -4.4]] as const;

type Eye = { readonly at: THREE.Vector3; readonly color: THREE.Color; readonly size: number };

/** Where a foe's own light comes from: the brightest spots of its body, found in its shape so a new creature has them too; and the lamp of its own each is lit by. */
function eyesOf(root: THREE.Object3D, most: number): readonly { readonly part: THREE.Object3D; readonly eye: Eye; readonly lamp: number }[] {
  const spots: { part: THREE.Object3D; lamp: number; sum: THREE.Vector3; color: THREE.Color; n: number; low: THREE.Vector3; high: THREE.Vector3 }[] = [];
  const v = new THREE.Vector3(), c = new THREE.Color();
  root.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) return;
    const finish = node.geometry.getAttribute("finish"), at = node.geometry.getAttribute("position"), color = node.geometry.getAttribute("color");
    if (finish === undefined || color === undefined) return;
    for (let i = 0; i < finish.count; i++) {
      if (finish.getZ(i) < 0.9) continue;
      v.fromBufferAttribute(at, i);
      const lamp = finish.getW(i);
      let s = spots.find((o) => o.part === node && o.lamp === lamp && v.distanceTo(o.sum.clone().divideScalar(o.n)) < 9);
      if (s === undefined) spots.push((s = { part: node, lamp, sum: new THREE.Vector3(), color: new THREE.Color(0, 0, 0), n: 0, low: v.clone(), high: v.clone() }));
      s.sum.add(v);
      s.low.min(v);
      s.high.max(v);
      c.fromBufferAttribute(color, i);
      s.color.add(c);
      s.n++;
    }
  });
  return spots.sort((a, b) => b.n - a.n).slice(0, most).map(({ part, lamp, sum, color, n, low, high }) => ({
    part, lamp, eye: { at: sum.divideScalar(n), color: color.multiplyScalar(1 / n), size: Math.min(22, high.distanceTo(low)) },
  }));
}

function actor(art: string, edge: THREE.IUniform<number>) {
  const group = new THREE.Group();
  const pip = art === "hero" ? makePip() : null;
  const foe = pip !== null ? null : bodyOf(art) !== null ? makeBody(art) : makeFoe(art.replace(/^enemy\//, "")), told: { now: Tells } = { now: {} };
  const model: Cast = foe === null ? pip! : { root: foe.root, plays: foe.plays, animate: (time, attack, hit, act) => foe.animate(time, attack, hit, act, told.now) };
  const moves = mover(model);
  group.add(moves.bob);
  if (pip === null) answerToLight(model.root, edge);
  return { group, moves, line: foe?.line ?? null, tie: foe?.tie ?? null, lifted: foe?.lifted ?? (() => 0), wades: foe?.wades ?? false, sinks: false, looks: pip === null ? null : takesUp(pip, (lantern) => answerToLight(lantern, edge)), art, pip, told, lamps: foe?.lamps ?? [], stands: [0, 0] as readonly [across: number, up: number], eyes: foe === null ? [] : eyesOf(foe.root, foe.halos) };
}

/** How much of its light has the colour of the lantern Pip holds. */
const OWN = 0.4;
type Point = { readonly x: number; readonly y: number };
/** The marks of a place (places.ts) as they are seen. */
export type MarksSeen = Readonly<Record<"pip" | "lamp" | "gives" | "from", Point>> & { readonly [K in "burns" | "flame"]?: Point } & { readonly takes?: Readonly<Record<string, Point>> };
export type Show = ReturnType<typeof makeShow>;
/** How long one frame goes on asking what is compiled, in ms. */
const ASKS_MS = 6;

/**
 * `beacons`: how many burn already, far off; the rest of the three stand out there dark. `asleep`: its first picture is not
 * drawn but only sent to be compiled, and nothing is drawn until that is done (`awake`) or a page cannot wait (`wake`):
 * drawn at once, the title's sea held the page in one piece for three seconds on a slow machine (2026-12-23).
 */
export function makeShow(canvas: HTMLCanvasElement, act: number, beacons: number, asleep = false) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.autoClear = false;
  // Only a page's place has a light that throws them (scenes/).
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  let asked = false;
  const render: Render = (what, by) => { if (asleep) { renderer.compile(what, by); asked = true; } else renderer.render(what, by); };
  let night = makeNight(act, beacons);
  const scene = new THREE.Scene(), stage = new THREE.Group();
  scene.add(stage);
  const camera = new THREE.OrthographicCamera(-1, 1, 2.5, -2.5, 0.01, 50);
  camera.position.z = 10;
  const moon = new THREE.DirectionalLight("#ffffff", 3);
  const heavens = new THREE.HemisphereLight(new THREE.Color("#9fc4ff"), new THREE.Color("#1c2a4c"), 1);
  const lantern = new THREE.PointLight(WARMTH.clone(), 0, 8, 0.5), blow = new THREE.PointLight("#ffffff", 0, 7, 1);
  // What the open sky throws on whoever stands in front of it: without it a figure was no brighter than the night behind (2026-12-24).
  const front = new THREE.DirectionalLight("#b9d4ff", 0);
  front.position.set(-2.2, 2.6, 6);
  stage.add(moon, moon.target, heavens, front, front.target, lantern, blow);
  const air: Pen = makePen(), float: Pen = makePen(320, 60), shell = makeShell();
  stage.add(air.root, shell.root);
  const afloat = new THREE.Scene();
  afloat.add(float.root);
  const own = new THREE.Color();
  /** Each offered lantern on the water, nearer than the figures stand: it is upside down in the sea under its own foot. */
  const quay = new THREE.Group(), shelf = new Map<string, { readonly a: ReturnType<typeof actor>; foot: number; y: number }>();
  scene.add(quay);
  const cast = new Map<string, ReturnType<typeof actor>>();
  /** Bodies built before they come, unseen on the stage, and how far each is on: put together, its colours sent to be compiled, whole. */
  const spare: { readonly a: ReturnType<typeof actor>; step: "built" | "sent" | "whole" }[] = [];
  const nowhere = new THREE.WebGLRenderTarget(1, 1);
  /** Whether something sent to be compiled is still to be asked for, and whether the blows' own colours were sent. */
  let sent = false, inked = false;
  /** The places built ahead, and how far each is on, as with the bodies. */
  const ready = new Map<Place, "growing" | "built" | "sent" | "whole">();
  /** What of the place being made ready has not been drawn yet: it is handed to the screen a part at a time, and till then is in a layer nobody sees. */
  let unseen: THREE.Mesh[] = [];
  const at = new THREE.Vector3(), edge = { value: 1 };
  let half = 4, width = 0, height = 0;
  const hideGate = makeGates(scene, (place) => night.build(place));
  /** The sky as the last frame had it, and whether something of a card is still going out of it. */
  let last: { readonly at: number; readonly of: Record<"calm" | "blood" | "dawn" | "dark", number> } | null = null, fading = false;

  /** Another act's night over the same stage: whoever stands on it goes on standing there. */
  function sail(to: number, burning: number) {
    const was = night;
    night = makeNight(to, burning);
    act = to;
    if (width > 0) night.size(width, height);
    // Another place the old one held goes with it.
    for (const place of ready.keys()) { const { gate } = was.build(place); if (gate !== undefined) { scene.remove(gate); release(gate); } }
    ready.clear();
    // The new one is drawn with the old one's programs, so the old goes last.
    renderer.compile(night.scene, night.camera);
    letGo(was);
  }
  function letGo(n: typeof night) {
    release(n.scene);
    for (const m of Object.values(n.maps)) m.dispose();
    n.destroy();
  }

  function size(scale: number, form: Form, share = 1) {
    const ratio = stageResolution(devicePixelRatio || 1, scale, form, "three", canvas.clientWidth) * share;
    const w = Math.max(1, Math.round(canvas.clientWidth * ratio)), h = Math.max(1, Math.round(canvas.clientHeight * ratio));
    if (w === width && h === height) return;
    [width, height] = [w, h];
    renderer.setSize(w, h, false);
    night.size(w, h);
    half = (2.5 * w) / h;
    camera.left = -half;
    camera.right = half;
    camera.updateProjectionMatrix();
  }

  /** A point of the sea, `out` toward you from the line the figures stand on, as it is seen on the glass; and how large. */
  function onWater(x: number, out: number, ground: number, eye: number): readonly [x: number, y: number, k: number] {
    const k = 5 / (5 - out);
    return [x * k, eye + (ground - eye) * k, k];
  }

  /** Has what draws `o` compiled, as the water's mirror has it and as the screen has it. */
  function send(o: THREE.Object3D) {
    for (const target of [nowhere, null]) {
      renderer.setRenderTarget(target);
      renderer.compile(o, camera, scene);
    }
    marked();
    sent = true;
  }

  type Program = { isReady(): boolean; getUniforms(): unknown };
  const answered = new WeakSet<Program>();
  const gl = renderer.getContext() as WebGL2RenderingContext;
  let mark: WebGLSync | null = null;
  /** Leaves a mark behind what was sent: once the graphics card has come to it, nobody waits long for an answer. */
  function marked() {
    if (mark !== null) gl.deleteSync(mark);
    mark = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
  }
  /**
   * Whether all that was sent is compiled. The first question to a program waits for its answer, and for everything sent
   * before it: so none is asked before the mark is reached (not every browser says which programs are ready), it is asked
   * here, where no blow waits with it, and no more of them at a time than a frame has room for.
   */
  function compiled(): boolean {
    if (mark !== null) {
      if (gl.getSyncParameter(mark, gl.SYNC_STATUS) !== gl.SIGNALED && !gl.isContextLost()) return false;
      gl.deleteSync(mark);
      mark = null;
    }
    const until = performance.now() + ASKS_MS;
    for (const p of (renderer.info.programs ?? []) as unknown as readonly Program[]) {
      if (answered.has(p)) continue;
      if (!p.isReady() || performance.now() > until) return false;
      p.getUniforms();
      answered.add(p);
    }
    return true;
  }

  /** One step toward having `place` ready to be gone to: a piece of it, its colours sent to be compiled, all of it drawn once where nobody sees it. */
  function settle(place: Place) {
    const step = ready.get(place), it = night.build(place), { gate } = it;
    if (step === undefined) {
      if (gate !== undefined) { scene.add(gate); gate.visible = false; }
      ready.set(place, "growing");
      return;
    }
    if (step === "growing") {
      if (it.grow?.() !== true) ready.set(place, "built");
      return;
    }
    // As it will stand: in its own light, with the shore's put away.
    const was = night.place();
    night.go(place);
    if (step === "built") {
      for (const target of [nowhere, null]) { renderer.setRenderTarget(target); renderer.compile(night.scene, night.camera); }
      renderer.setRenderTarget(null);
      if (gate === undefined) {
        marked();
        sent = true;
        it.root.traverse((o) => { if ("geometry" in o) { o.layers.set(1); unseen.push(o as THREE.Mesh); } });
      } else send(gate);
    } else {
      for (let n = 0; unseen.length > 0 && n < 36000;) { const o = unseen.pop()!; o.layers.set(0); n += o.geometry.getAttribute("position").count; }
      renderer.setRenderTarget(nowhere);
      night.draw(render);
      renderer.setRenderTarget(null);
    }
    night.go(was);
    const whole = step === "sent" && unseen.length === 0;
    if (whole && place !== was) it.rests?.();
    ready.set(place, whole ? "whole" : "sent");
  }

  /**
   * One step toward having everyone in `arts` whole before they come, an art as often as it can come at once, the place
   * they stand in and `places`, the pages' own that can come, and the blows' colours before the first blow; then it lets
   * go of whoever is not among them, and last it makes ready the place that comes `after` them all. All the steps at once,
   * as a boss came back in its next shape, held the page still for seconds on a slow machine. False: nothing left.
   */
  function prepare(arts: readonly string[], places: readonly Place[] = [], after: Place | null = null): boolean {
    if (sent) {
      if (compiled()) sent = false;
      return true;
    }
    if (!inked) {
      send(air.root);
      send(shell.root);
      inked = true;
      return true;
    }
    const theirs = placeOf(arts), wanted = theirs === null ? places : [theirs, ...places];
    // Somebody more is in it by now than when it was made ready (scenes/company.ts).
    for (const p of wanted) if (ready.get(p) === "whole" && night.build(p).lacks?.() === true) ready.set(p, "growing");
    const place = wanted.find((p) => ready.get(p) !== "whole");
    if (place !== undefined) {
      settle(place);
      return true;
    }
    // A page's place is let go once Pip has left it and cannot come to it next.
    for (const p of ready.keys()) if (!wanted.includes(p) && night.build(p).hosts !== undefined) {
      if (p === night.place()) night.go(null);
      const root = night.drop(p);
      if (root !== null) release(root as THREE.Group);
      ready.delete(p);
      return true;
    }
    const next = spare.find((s) => s.step !== "whole");
    if (next === undefined) {
      const need = arts.find((art, i) => arts.slice(0, i + 1).filter((x) => x === art).length > spare.filter((s) => s.a.art === art).length);
      if (need === undefined) {
        // Those of the stops Pip did not go to are let go, one at a time, once all who are wanted are there.
        const idle = spare.findIndex((s, i) => spare.slice(0, i + 1).filter((x) => x.a.art === s.a.art).length > arts.filter((art) => art === s.a.art).length);
        if (idle < 0) {
          if (after === null || ready.get(after) === "whole") return false;
          settle(after);
          return true;
        }
        release(spare.splice(idle, 1)[0]!.a.group);
        return true;
      }
      const a = actor(need, edge);
      a.group.visible = false;
      stage.add(a.group);
      spare.push({ a, step: "built" });
    } else if (next.step === "built") {
      send(next.a.group);
      next.step = "sent";
    } else {
      // Drawn once where nobody sees it, alone, which hands its shapes to the screen.
      const others = stage.children.filter((o) => o.visible && !(o instanceof THREE.Light));
      for (const o of others) o.visible = false;
      next.a.group.visible = true;
      renderer.setRenderTarget(nowhere);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      next.a.group.visible = false;
      for (const o of others) o.visible = true;
      next.step = "whole";
    }
    return true;
  }

  /** A place, all of it: one that was not made ready is put together now. */
  function whole(place: Place) {
    const it = night.build(place);
    while (it.grow?.() === true);
    return it;
  }

  /** Puts the lanterns and the finds offered on the sea, and says what each throws on it. `line`: where the water lies on the glass under Pip. */
  function sets(wares: readonly Ware[], time: number, line: number, eye: number): Glow[] {
    for (const [art, { a }] of shelf) if (!wares.some((w) => w.art === art)) { release(a.group); shelf.delete(art); }
    return wares.map((w) => {
      let on = shelf.get(w.art);
      if (on === undefined) {
        const ready = spare.findIndex((x) => x.a.art === w.art), a = ready < 0 ? actor(w.art, edge) : spare.splice(ready, 1)[0]!.a;
        shelf.set(w.art, (on = { a, foot: 0, y: 0 }));
        a.group.visible = true;
        quay.add(a.group);
      }
      const { a } = on, { light, at: fire, aside = 0, beams, through } = bodyOf(w.art)!, bob = 0.012 * Math.sin(time * 1.7 + w.x * 2) * w.size;
      on.foot = w.foot;
      on.y = w.foot + (0.5 - 1.08 * w.under) * w.size + bob;
      a.group.position.set(w.x, on.y, 0.2);
      a.group.scale.setScalar(w.size);
      a.told.now = { health: 1, light: w.lit };
      a.moves.animate(time, 0, 0, null, 0);
      a.line?.set(1, -w.foot);
      const x = w.x + aside * w.size, y = on.y + fire * w.size, color = new THREE.Color(light), c = tint(light), power = w.lit * (1 - w.under) * shineOf(w.art), k = Math.max(0.2, (w.foot - eye) / (line - eye)), wide = 1 + 0.03 * Math.sin(time * 9.7 + w.x);
      float.put("dot", w.x, w.foot + 0.02, w.size * 0.95, w.size * 0.16, 0, INK, 0.55 * (1 - w.under), 0);
      float.put("dot", x, y, w.size * 2.3 * wide, w.size * 2.3 * wide, 0, c, 0.34 * power, 1);
      float.put("dot", x, y, w.size * 1.15, w.size * 1.15, 0, c, 0.4 * power, 1);
      if (through !== undefined) float.put("dot", w.x, y - 0.03 * w.size, w.size * through * wide, w.size * through * 0.8 * wide, 0, GOLD, 0.62 * power, 1);
      const beam = (across: number, down: number, much: number) => float.band([0, 0.25, 0.5, 0.75, 1].map((u) => [x + across * u, y - down * u] as const), (u) => w.size * (0.05 + 0.2 * u), c, (u) => much * power * (1 - u) ** 1.2);
      if (beams === "one") beam(-1.5 * w.size, 0.42 * w.size, 0.55);
      if (beams === "turn") for (const half of [0, Math.PI]) {
        const turn = turnsAt(time) - 0.34 + half, across = Math.sin(turn), toward = Math.cos(turn);
        beam(2.1 * w.size * across, 0.3 * w.size * toward, 0.6 * Math.abs(across) ** 0.6);
        if (toward > 0.8) float.put("dot", w.x, y, w.size * 3, w.size * 3, 0, c, 0.5 * power * ((toward - 0.8) / 0.2) ** 2, 1);
      }
      return { x: w.x / k, y: eye + (y - eye) / k, z: 5 - 5 / k + 0.15, reach: (2.1 * w.size) / k + 0.5, power: 1.7 * power, color };
    });
  }

  /** `strike` puts down the blows under way, once the figures have their places; `spots` is where they are. */
  function draw(stands: readonly Stand[], ground: number, l: Lights, strike: (pen: Pen, spots: Spots, sky: Weather) => void) {
    const { time, flame, caught, alive } = l;
    const within = l.within ?? null, inside = within !== null && within.way >= 1, host = inside ? night.build(within.place).hosts ?? null : null;
    let guest: Guest | null = null;
    // He may still be high over it, on his way from the page before: the water is not.
    if (host !== null) ground = host.water + Math.max(-0.3, Math.min(0.3, ground - host.water)) * (1 - (l.doing ?? DOING).comes);
    // On the last page of a run won the water lies elsewhere than at Pip's feet: he stands on a rock over it.
    const hero = stands.find((s) => s.art === "hero"), end = l.home == null || hero === undefined ? null : whole("home").comes!({ ...l.home, time, half, feet: { x: hero.x, y: ground + 0.09 } });
    const water = end?.ground ?? ground, eye = end?.view.eye ?? HORIZON;
    const here = new Set(stands.map((s) => s.id));
    for (const [id, a] of cast) if (!here.has(id)) {
      release(a.group);
      cast.delete(id);
    }
    const flick = 1 + 0.035 * Math.sin(time * 11.3) + 0.03 * Math.sin(time * 17.9 + 1);
    const flash = l.catching < 0 ? 0 : Math.max(0, 1 - Math.abs(l.catching - 130) / (l.catching < 130 ? 130 : 520));
    const reach = reachOf(flame, caught) * alive, burn = (burnOf(flame, caught) * flick + flash * 0.9) * alive;
    air.start(time);
    float.start(time);

    let lamp: { x: number; y: number } | null = null;
    const spots: Spot[] = [], foes: { x: number; wide: number }[] = [], eyes: Glow[] = [];
    for (const s of stands) {
      let a = cast.get(s.id);
      if (a?.art !== s.art) {
        if (a !== undefined) release(a.group);
        const ready = spare.findIndex((x) => x.a.art === s.art);
        a = ready < 0 ? actor(s.art, edge) : spare.splice(ready, 1)[0]!.a;
        stage.add(a.group);
        cast.set(s.id, a);
      }
      const { group } = a, shown = Math.sqrt(Math.max(0, s.alpha));
      if (host !== null) {
        group.visible = false;
        if (a.pip !== null) guest = { x: s.x, y: s.y, size: s.size, face: s.sx < 0 ? -1 : 1, worn: s.tells?.worn ?? 0, shown };
        continue;
      }
      group.visible = s.alpha > 0.01;
      const lives = a.pip === null ? time : (s.own?.time ?? time), under = s.under ?? 0, down = s.sunk * s.sunk * (s.y + s.size * 0.62 - ground) + under * (s.y + s.size * (a.moves.body.high + 0.04) - ground);
      a.sinks = a.wades || s.sunk > 0 || under !== 0;
      a.line?.set(a.sinks ? 1 : 0, a.sinks ? -ground : 1);
      group.position.set(s.x, s.y - down + 0.02 * (a.pip === null ? Math.sin(time * 2.2 + s.x) : Math.sin(lives * 3.6)) * s.size, 0);
      group.scale.set(s.size * shown * s.sx, s.size * shown * s.sy, s.size * shown);
      group.rotation.z = s.turn - 0.35 * s.sunk;
      a.looks?.();
      a.pip?.light(burn);
      a.pip?.swing(s.swing ?? 0);
      a.pip?.lift(end?.lifts ?? 0);
      a.pip?.stirs(s.own?.stirs ?? 1);
      a.pip?.worn(s.tells?.worn ?? 0, s.tells?.fed ?? 0, time === 0 ? undefined : falteringAt(performance.now()));
      if (a.pip === null) a.told.now = s.tells ?? {};
      // Its light, its shadow and what strikes it go with it where a move of its own takes it.
      const moved = a.moves.animate(lives, s.attack, s.hit, s.act, s.away), high = a.lifted();
      const [across, up] = (a.stands = [moved[0], moved[1] + high]);
      const x = s.x + across * s.size, y = s.y - down + up * s.size;
      group.position.z = Math.max(s.attack, Math.min(1, Math.abs(across) - 0.5)) * 0.75;
      group.updateWorldMatrix(true, true);
      const spot: Spot = { id: s.id, art: s.art, x, y, size: s.size, foe: a.pip === null };
      spots.push(spot);
      if (a.pip !== null) {
        a.pip.lamp.getWorldPosition(at);
        lamp = { x: at.x, y: at.y };
      } else if (group.visible) {
        foes.push({ x, wide: s.size * 0.62 * shown });
        const awake = s.alpha * Math.max(0, 1 - 1.6 * s.sunk), flares = s.tells?.flares ?? 0;
        if (awake > 0) for (const { part, eye, lamp } of a.eyes) {
          const burns = Math.min(1.4, a.lamps[lamp] ?? 1);
          if (burns < 0.05) continue;
          at.copy(eye.at);
          part.localToWorld(at);
          if (under > 0 && at.y < ground) continue;
          const wide = eye.size * part.getWorldScale(new THREE.Vector3()).x * shown;
          const c: readonly [number, number, number] = [0.4 + 0.6 * eye.color.r, 0.4 + 0.6 * eye.color.g, 0.4 + 0.6 * eye.color.b];
          air.put("dot", at.x, at.y, wide * 3.4, wide * 3.4, 0, c, (0.3 + 0.25 * l.cover + 0.35 * flares) * awake * burns, 1, 0, 2.2);
          if (eyes.length < 4) eyes.push({ x: at.x, y: at.y, z: 0.6, reach: 0.9 + wide, power: (0.34 + 0.5 * flares) * awake * burns, color: eye.color });
        }
      }
      air.put("dot", x, ground + 0.02 + 0.1 * high, (s.size * 1.25) / (1 + 1.3 * high), (s.size * 0.16) / (1 + 1.3 * high), 0, INK, (0.5 * s.alpha * (1 - s.sunk) * (1 - Math.min(1, Math.max(0, under)))) / (1 + Math.max(0, up)), 0, 0, -2.5);
      // One that hangs high over the water is seen in it small and far off: a pale crescent that the swell pulls about.
      if (high > 0.02) for (let i = -4; i <= 4; i++) air.put("dot", x + (0.075 * i + 0.012 * Math.sin(time * 1.9 + i * 1.7)) * s.size, ground + (0.045 + 0.003 * i * i + 0.006 * Math.sin(time * 2.3 + i)) * s.size, s.size * 0.15, s.size * (i === 0 ? 0.07 : 0.045), 0, MOONLIT, s.alpha * Math.min(1, high * 2) * (1 - 0.13 * Math.abs(i)), 1, 0, -2.4);
    }
    const ties = [...cast.values()].flatMap((a) => (a.tie !== null && a.group.visible ? [a.tie] : []));
    if (ties.length === 2) join(ties[0]!, ties[1]!);

    if (lamp !== null) {
      const { x, y } = lamp;
      // The lantern: its halo as wide as it throws, a flame that leaps as the wick catches, a spark round it for each Flame.
      const lift = 1 + 0.05 * Math.sqrt(flame) + caught * 0.75 + flash * 1.5;
      air.put("dot", x, y, reach * 1.7, reach * 1.7, 0, WARM, 0.15 * Math.min(1.25, burn), 1, 0, -2);
      air.put("dot", x, y, 0.5 + reach * 0.26, 0.5 + reach * 0.26, 0, WARM, 0.5 * Math.min(1.2, burn), 1, 0, 2.4);
      air.put("flame", x, y + 0.055 * lift, 0.105 * (0.8 + 0.2 * lift), 0.17 * lift, 0, PALE, Math.min(1, burn * 2.2), 0.35, time * 0.8, 2.6);
      if (caught > 0) air.put("star", x, y + 0.03, 0.9 * caught + flash * 2.6, 0.42 * caught + flash * 0.9, 0, GOLD, (0.55 + 0.1 * Math.sin(time * 5)) * caught + flash * 0.5, 1, 0, 2.7);
      if (flash > 0) air.put("ring", x, y, 0.5 + l.catching / 190, 0.5 + l.catching / 190, 0, GOLD, flash * 0.45, 1, 0.35, 2.7);
      if (l.catching >= 0 && l.catching < 900) for (let i = 0; i < 26; i++) {
        const a = i * 2.399, go = l.catching / 900, far = (0.25 + ((i * 37) % 11) / 9) * (1 - (1 - go) ** 3);
        air.put("ember", x + Math.cos(a) * far, y + Math.sin(a) * far * 0.8 + go * 0.5 - go * go * 0.35, 0.035, 0.035, a, GOLD, (1 - go) * 0.9, 1, 0, 2.8);
      }
      // A wick gone out smokes.
      if (alive < 0.5) {
        const thread = Array.from({ length: 16 }, (_, i) => [x + (0.02 + 0.006 * i) * Math.sin(i * 0.62 - time * 2.6), y + 0.1 + i * 0.062] as const);
        air.band(thread, (u) => 0.014 + 0.075 * u, SMOKE, (u) => (1 - 2 * alive) * 0.55 * Math.min(1, u * 8) * (1 - u), "smoke", 0, 2.9);
      }
      const sparks = Math.min(SPARKS, flame);
      for (let i = 0; i < Math.ceil(sparks); i++) {
        const come = Math.min(1, sparks - i), ring = Math.floor(i / 8);
        const a = time * (0.9 - ring * 0.13) * (ring % 2 ? -1 : 1) + i * 0.785 + ring * 0.4, r = (0.25 + ring * 0.14) * (0.4 + 0.6 * come);
        const near = 0.75 + 0.25 * Math.sin(a), px = x + Math.cos(a) * r * 1.12, py = y + Math.sin(a) * r * 0.5 + 0.02 * Math.sin(time * 3 + i);
        air.put("star", px, py, 0.115 * near, 0.115 * near, 0, GOLD, come * alive * near, 1, 0, Math.sin(a) > 0 ? -1 : 2.5);
      }
      // What drifts in its light, low over the water and seen only as far as the light goes: higher up it would pass for stars.
      for (let i = 0; i < 90; i++) {
        const f = i * 33.113, mx = x + ((((i * 0.618034) % 1) * 2 - 1) * 4.6) + 0.17 * Math.sin(f + time), high = (i * 0.613 + time * (0.05 + (i % 5) * 0.016)) % 1.9, my = high + ground - 0.1;
        const near = 1 - Math.hypot(mx - x, my - y) / Math.max(0.01, reach * (end === null ? 1.05 : 0.5));
        if (near > 0) air.put("dot", mx, my, 0.035 + 0.018 * (i % 3), 0.035 + 0.018 * (i % 3), 0, GOLD, Math.min(1, near * 1.6) * Math.min(1, (1.9 - high) * 2) * 0.8 * Math.min(1, burn), 1, 0, i % 2 ? -1.5 : 2.3);
      }
      // One light on the water for every fight the lantern was carried through.
      const lights = Math.min(AFLOAT.length, Math.ceil(l.afloat));
      for (let i = 0; i < lights; i++) {
        const mine = (i === Math.ceil(l.afloat) - 1 ? l.newest : 1) * alive;
        const [dx, out] = AFLOAT[i]!;
        const [fx, fy, k] = onWater(x - 0.42 + dx + 0.05 * Math.sin(time * 0.5 + i * 2), out + 0.06 * Math.sin(time * 0.37 + i), water, eye);
        const y0 = fy + 0.012 * Math.sin(time * 1.3 + i * 1.7) * k, s = k * (0.8 + 0.12 * Math.sin(time * 7 + i * 3));
        // A beacon takes them: each goes up to its lamp, drawn out as it flies.
        if (l.given >= 0) {
          const [lx, ly] = night.lampAt(half), u = givenAt(l.given, i, lights), fly = (v: number) => [fx + (lx - fx) * v, y0 + (ly - y0) * v + 0.9 * v * (1 - v)] as const;
          if (u >= 1) continue;
          if (u > 0) {
            for (let j = 0; j < 9; j++) { const [tx, ty] = fly(Math.max(0, u - 0.022 * j)), thin = 1 - j / 9; air.put("dot", tx, ty, 0.3 * thin, 0.3 * thin, 0, WARM, 0.55 * thin * mine, 1, 0, 2); }
            const [tx, ty] = fly(u);
            air.put("star", tx, ty, 0.6, 0.6, 0, GOLD, mine, 1, 0, 2.1);
            continue;
          }
        }
        float.put("dot", fx, y0 - 0.16 * k, 0.13 * k, 0.62 * k, 0, WARM, 0.5 * mine, 1);
        float.put("dot", fx, y0, 0.95 * s, 0.34 * s, 0, WARM, 0.5 * mine, 1);
        float.put("dot", fx, y0 + 0.05 * k, 0.42 * s, 0.42 * s, 0, GOLD, 0.6 * mine, 1);
        float.put("flame", fx, y0 + 0.075 * k, 0.055 * k, 0.11 * s, 0, PALE, mine, 0.4, time * 0.7 + i);
      }
    }
    if (lamp !== null && end !== null) night.build("home").drifts?.(air, lamp, time);
    // What is set to come hangs in the sky until it does.
    for (let i = 0; i < Math.min(5, l.waiting); i++) {
      const wx = -0.32 + i * 0.36, wy = 1.62 + 0.1 * Math.sin(i * 2.3), beat = 0.82 + 0.18 * Math.sin(time * 2.1 + i);
      air.put("star", wx, wy, 0.5 * beat, 0.5 * beat, 0, PALE, 0.9, 1, 0, -2.6);
      air.put("dot", wx, wy, 0.5, 0.5, 0, tint("#a9d4ff"), 0.4 * beat, 1, 0, -2.7);
    }
    const pip = spots.find((s) => !s.foe);
    if (pip !== undefined) shell.draw(l.silk ?? null, pip, lamp ?? pip, burn, time);
    // The last beacon lit is the end of the night.
    const sky: Weather = { calm: 0, blood: 0, dawn: end?.dawn ?? (act === 3 && !inside ? 0.6 * l.beacon.beam : 0), dark: l.dark, glows: [], rings: [], knock: 0 };
    strike(air, { list: spots, lamp: lamp ?? { x: -2.4, y: 0 }, beacon: night.lampAt(half), ground: water, half, time }, sky);
    fading = false;
    for (const k of ["calm", "blood", "dawn", "dark"] as const) {
      const now = sky[k];
      if (l.at !== undefined && last !== null) sky[k] = lingers(last.of[k], now, l.at - last.at);
      if (sky[k] > now) fading = true;
    }
    last = l.at === undefined ? null : { at: l.at, of: { calm: sky.calm, blood: sky.blood, dawn: sky.dawn, dark: sky.dark } };
    const blows = sky.glows.sort((a, b) => b.power * b.reach - a.power * a.reach);
    air.end();
    const offered = sets(l.wares ?? [], time, water, eye);
    float.end();

    const held = heldNow();
    if (held !== null) own.set(lanternOf(held)!.light);
    const glows: Glow[] = [host !== null ? host.glow() : { x: lamp?.x ?? 0, y: lamp?.y ?? 0, z: 0.55, reach: Math.max(0.05, reach * 1.15), power: burn * (end?.pool ?? 1), color: WARMTH.clone().lerp(own, held === null ? 0 : OWN).lerp(HOT, Math.min(1, caught * 0.5 + flash)) }, ...blows.slice(0, 2), ...offered, ...eyes, ...(end?.glows ?? [])];
    const sway = 0.09 * Math.sin(time * 0.13);
    night.set({
      place: end !== null ? "home" : inside ? within.place : null, ...(l.doing === undefined ? {} : { doing: l.doing }), guest, ...(end === null ? {} : { view: end.view }), time, half, ground: water, sway, glows, foes, rings: [...(host?.rings?.() ?? []), ...sky.rings].slice(-4), beacon: l.beacon, cover: l.cover, near: l.near, church: l.church ?? 0, calm: sky.calm, blood: sky.blood, dawn: sky.dawn, dark: sky.dark,
      catching: { x: lamp?.x ?? 0, z: 0.3, r: Math.max(0, l.catching) / 145, power: l.catching < 0 ? 0 : Math.max(0, 1 - l.catching / 1500) },
    });
    const seen = (inside ? 1 : 1 - 0.9 * l.cover) * (1 - sky.dark), above = night.skies();
    moon.color.set(above.moon);
    moon.position.set((inside ? above.at[0] : night.moonAt()) * 3, 5, -5);
    moon.intensity = 1.9 * above.shine * seen;
    edge.value = 0.2 + 0.85 * seen;
    front.intensity = 1.15 * seen;
    heavens.intensity = 0.22 + 0.5 * seen + (inside ? 0 : 0.6 * l.beacon.beam) + 0.7 * sky.dawn;
    lantern.position.set(lamp?.x ?? 0, (lamp?.y ?? 0) + 0.1, 1.5);
    lantern.distance = Math.max(0.1, 1.2 + reach * 1.55);
    lantern.intensity = 7.5 * burn;
    lantern.color.copy(glows[0]!.color);
    const b = blows[0];
    blow.intensity = b === undefined ? 0 : Math.min(2.4, b.power) * 4.5;
    if (b !== undefined) {
      // From the lantern's side of it, so a foe struck is lit on one side and stays dark on the other.
      blow.position.set(b.x + 0.55 * Math.sign((lamp?.x ?? 0) - b.x), b.y + 0.25, 1.25);
      blow.distance = b.reach * 2;
      blow.color.copy(b.color);
    }
    camera.position.set(-sky.knock, sky.knock * 0.4, 10);

    hideGate(within?.place ?? null);
    night.reflect(renderer, water, render, () => {
      const hides = end?.hides ?? 0;
      if (hides === 1) return;
      stage.scale.y = -1;
      stage.position.y = water * 2 - 5 * hides;
      for (const { line, sinks } of cast.values()) if (sinks) line?.set(-1, ground);
      for (const { a, foot, y } of shelf.values()) { a.group.scale.y *= -1; a.group.position.y = 2 * foot - y; a.line?.set(-1, foot); }
      air.mirror(true);
      shell.mirror(true);
      render(scene, camera);
      air.mirror(false);
      shell.mirror(false);
      stage.scale.y = 1;
      stage.position.y = 0;
      for (const { line, sinks } of cast.values()) if (sinks) line?.set(1, -ground);
      for (const { a, foot, y } of shelf.values()) { a.group.scale.y *= -1; a.group.position.y = y; a.line?.set(1, -foot); }
    });
    if (within !== null) night.build(within.place).pass?.(within.way, half, lamp, time);
    renderer.setClearColor(0x000000, 1);
    renderer.clear();
    night.draw(render);
    renderer.clearDepth();
    render(afloat, camera);
    render(scene, camera);
    if (asleep) marked();
  }

  return {
    size, sail, draw, prepare, half: () => half,
    /** The places that are all there. */
    places: (): readonly Place[] => [...ready].flatMap(([p, step]) => (step === "whole" ? [p] : [])),
    /** Whether what is asked of it now is drawn. */
    awake: (): boolean => { if (asleep && asked && compiled()) asleep = false; return !asleep; },
    wake() { asleep = false; },
    /** Says when what was drawn last is on the page: a slow card has it there long after the next frame. */
    seen(tell: () => void) {
      const end = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const look = () => {
        if (end !== null && !gl.isContextLost() && gl.getSyncParameter(end, gl.SYNC_STATUS) !== gl.SIGNALED) { requestAnimationFrame(look); return; }
        gl.deleteSync(end);
        requestAnimationFrame(tell);
      };
      requestAnimationFrame(look);
    },
    /** Whether a place asked for (`prepare`) is ready to be gone to. */
    there: (place: Place) => ready.get(place) === "whole",
    /** Where Pip is in a place of a page's own, on the glass; and where what an answer does goes to and comes from. */
    seat: (place: Place, half: number, does: Does) => night.build(place).hosts!.seat(half, does),
    marks: (): MarksSeen | null => {
      const place = night.place(), it = place === null ? null : night.build(place), all = it?.hosts?.marks?.(), eye = it?.eye?.({ time: 0, half });
      if (all === undefined || eye === undefined) return null;
      const on = (at: THREE.Vector3) => { const { x, y } = seenAt(eye, at); return { x, y }; };
      return { pip: on(all.pip), lamp: on(all.lamp), gives: on(all.gives), from: on(all.from), ...(all.burns === undefined ? {} : { burns: on(all.burns) }), ...(all.flame === undefined ? {} : { flame: on(all.flame) }), ...(all.takes === undefined ? {} : { takes: Object.fromEntries(Object.entries(all.takes).map(([id, p]) => [id, on(p)])) }) };
    },
    /** Whether something of a card is still going out of the sky. */
    fading: () => fading,
    /** As the shell's own scene answers (cinema/scene.tsx): a figure's moves, how far it was drawn from its place, its height. */
    plays: (id: string, name: string) => cast.get(id)?.moves.plays(name) ?? false,
    stands: (id: string) => cast.get(id)?.stands ?? ([0, 0] as const),
    body: (id: string) => cast.get(id)?.moves.body ?? { low: -0.5, high: 0.5 },
    destroy() {
      for (const s of [scene, afloat]) release(s);
      letGo(night);
      nowhere.dispose();
      renderer.dispose();
    },
  };
}

export type Spot = { readonly id: string; readonly art: string; readonly x: number; readonly y: number; readonly size: number; readonly foe: boolean };
export type Spots = { readonly list: readonly Spot[]; readonly lamp: { readonly x: number; readonly y: number }; /** Where the beacon's lamp is. */ readonly beacon: readonly [x: number, y: number]; readonly ground: number; readonly half: number; readonly time: number };
