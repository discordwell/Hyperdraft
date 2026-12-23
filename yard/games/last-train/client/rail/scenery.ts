// The train's motion, put together for the shell's 2D stage (packages/shell/src/stage/scenery.ts; asks T6-moving-ground
// and T6-train-stage). "A fully rendered side-on locomotive tearing through the underworld. Sparks flying, connecting
// rods pumping" (the owner, 2026-12-13, BRIEF 5.37; built 2026-12-21): the land goes by, the wheels turn at its pace, the
// smoke streams back, each car rides, and a fight opens with the camera drawing back until the whole train is in it, so
// a long train is seen to be long before it is seen small.

import { Container } from "pixi.js";
import type { Beat, FigureId, StageFigure, StageScene } from "../../../../packages/shell/src/game.ts";
import type { Camera, Carry, Scenery, SceneryFrame, SceneryMaker, SceneryView } from "../../../../packages/shell/src/stage/scenery.ts";
import { aspectOf, sentShare } from "../art.tsx";
import type { Running } from "../scene.tsx";
import { ART, FIG, flatcarOfFigure } from "../shape.tsx";
import { deckAt } from "../going.ts";
import { Cows } from "./cows.ts";
import { Fires } from "./fire.ts";
import { Kit } from "./flames.ts";
import { makeGear } from "./gear.ts";
import { goesBy, makeLand } from "./land.ts";
import { Light } from "./light.ts";
import { Outlines } from "./outline.ts";
import type { Going, Standing } from "./parts.ts";
import { CRUISE, FULL_ENGINE, NOBODY, aboardIn, saltOf } from "./parts.ts";
import { Pass } from "./pass.ts";
import { Ride } from "./ride.ts";
import { smokeAtlas } from "./smoke-atlas.ts";
import { makeSmoke } from "./smoke.ts";
import { Travel } from "./travel.ts";
import { Under } from "./under.ts";
import { Trip } from "./trip.ts";
import type { Stands } from "./trip.ts";
import { Unload } from "./unload.ts";
import { Wide } from "./wide.ts";

/**
 * The camera's drawing back as a fight opens where no train was seen before it: how near it starts at most, and how long it
 * takes, by the train's length. From the strip over the chart the train grows from where it stands, with no camera.
 * Regression (a film, 2026-12-23): it was drawn as near there too, so in one frame the train stood 60 px off and larger.
 */
const OPEN = { nearest: 1.9, least: 1.16, ms: 760, car: 40 } as const;
/** A carriage with nothing on it, by its art: the desk's train draws one lower (layout.tsx `BARE`). */
const isBare = (art: string): boolean => art === ART.empty || art === ART.flat;
const smooth = (u: number): number => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));

/**
 * Turns a layer on a figure's drawing from the px of its picture on the page to those of its painting: the running gear is
 * laid out in the painting's px, and the page is sent a smaller copy (sent.ts). The fire and the cows on it find the
 * drawing's own size themselves (outline.ts).
 */
export function inPainting(at: { readonly art: string; readonly pose: string; readonly w: number }, layer: Container): void {
  layer.scale.set(sentShare(at.art, at.pose, at.w));
}

export const makeScenery: SceneryMaker = ({ art }): Scenery => {
  const travel = new Travel();
  const ride = new Ride(travel);
  const land = makeLand(art);
  const gear = makeGear();
  const atlas = smokeAtlas();
  const smoke = makeSmoke(atlas);
  const outlines = new Outlines(art);
  const light = new Light();
  const kit = new Kit();
  const fires = new Fires(outlines, atlas, kit);
  const cows = new Cows(art, outlines);
  const wide = new Wide(outlines, atlas, kit);
  const unload = new Unload();
  const back = new Container();
  const front = new Container();
  const under = new Under();
  const pass = new Pass();
  back.addChild(land.back, light.root, under.root, smoke.back, wide.back, fires.back, cows.back, pass.back);
  front.addChild(pass.front, fires.front, cows.front, wide.front, land.front, smoke.front, unload.front);
  /** Each figure's own layer, parted: its drawing as its fire has it, its running gear, the flames on it, who rides it. */
  const layers = new WeakMap<Container, { readonly burned: Container; readonly gear: Container; readonly flames: Container; readonly herd: Container }>();

  let scene: StageScene | null = null;
  let running: Running = { page: "title", act: 1, rail: 351, engine: FULL_ENGINE, flatcars: 0, heat: 0, fight: 0 };
  let view: SceneryView = { left: 0, right: 1440, height: 900 };
  let going: Going | null = null;
  let moving = false;
  let snapped = false;
  const trip = new Trip();
  /** Where her engine stood as the last frame was drawn. */
  let engineAt: Stands | null = null;
  let heat = 0;
  let night = 0;
  let opening: { readonly at: number; readonly zoom: number; readonly ms: number } | null = null;
  let camera: Camera | null = null;

  /** How a vehicle of the train is placed in it: the engine 0, each flatcar its number, the caboose after them. */
  const place = (id: FigureId): number | null => (id === FIG.engine ? 0 : id === FIG.caboose ? running.flatcars + 1 : flatcarOfFigure(id));
  const widthOf = (f: StageFigure): number => f.height * aspectOf(f.art);
  /** The one who fell and lies on this page (`StageFigure.lies`): how far off it went down, how far the ground had to go by then, and the train's way as she came to a stand. */
  let fell: { readonly who: FigureId; readonly way: number; readonly far: number; rests: number | null } | null = null;
  /** It goes by with the ground it fell on, and comes to rest as the train does. */
  const lying = (f: StageFigure): Carry => {
    const as = { dy: 0, turn: 0, breathes: false, value: 1 } as const;
    if (fell === null || fell.who !== f.id) return { ...as, dx: 0 };
    const by = goesBy(f.feet.y, { rail: running.rail, height: view.height, scale: running.engine / FULL_ENGINE });
    const left = travel.toRest * by;
    if (left === 0) fell.rests ??= travel.way;
    if (fell.rests !== null) return { ...as, dx: (travel.way - fell.rests) * by, brought: 1 };
    // Where the ground has farther to go than it lies off, it keeps up until its own piece of it comes.
    const of = fell.way > 0 && fell.way < fell.far ? fell.way : fell.far;
    return { ...as, dx: 0, brought: 1 - Math.min(1, left / of) };
  };
  const carryOf = (f: StageFigure): Carry | null => {
    if (f.kind === "down") return lying(f);
    const n = place(f.id);
    if (n !== null) return { ...ride.vehicle(f.id, n, f.feet.x, widthOf(f), running.engine / FULL_ENGINE), value: pass.value(f.id, travel.clock, f.value ?? 1) };
    if (f.id === FIG.hero || f.rides !== undefined) return null;
    return ride.foe(f.id, f.art, f.height, saltOf(f.id));
  };
  const standing = (f: StageFigure, where: SceneryFrame["where"]): Standing => {
    const c = moving ? carryOf(f) : null;
    const at = (moving ? where(f.id) : null) ?? { x: f.feet.x, y: f.feet.y, height: f.height };
    return { id: f.id, art: f.art, x: at.x + (c?.dx ?? 0), y: at.y + (c?.dy ?? 0), w: at.height * aspectOf(f.art), h: at.height, turn: c?.turn ?? 0 };
  };
  const figure = (id: FigureId): Standing | null => going?.standing.find((s) => s.id === id) ?? null;
  /** The cues whose drawing starts later than they land (game.ts `after`), by the train's clock. */
  let late: readonly { readonly at: number; readonly b: Beat }[] = [];

  return {
    back,
    front,
    place(s, v) {
      const was = running;
      const stood = scene;
      const first = scene === null;
      const now = first || !moving || snapped;
      snapped = false;
      scene = s;
      view = v;
      running = s.scenery as unknown as Running;
      travel.load(running.flatcars + 1);
      travel.stand(running.stands === 1, now);
      // A fight is won: she comes to a stand beside what fell.
      if (running.stands === 1 && was.stands !== 1 && was.page === "fight" && !now) travel.pulls();
      const down = s.figures.find((f) => f.kind === "down");
      if (down === undefined) fell = null;
      else if (fell?.who !== down.id) {
        const at = now ? null : figure(down.id);
        const far = travel.toRest * goesBy(down.feet.y, { rail: running.rail, height: view.height, scale: running.engine / FULL_ENGINE });
        fell = { who: down.id, way: at === null ? 0 : down.feet.x - at.x, far, rests: far === 0 ? travel.way : null };
      }
      const engine = s.figures.find((f) => f.id === FIG.engine);
      trip.aim({ rail: running.rail, scale: running.engine / FULL_ENGINE }, engineAt, engine === undefined ? null : { y: engine.feet.y, height: engine.height }, now);
      if (first) heat = running.heat;
      const aboard = running.page === "fight" ? aboardIn(running.aboard) : NOBODY;
      if (running.page !== "fight" || was.fight !== running.fight) {
        fires.clear();
        cows.clear();
        wide.settle();
      }
      const stands = now || was.page !== "fight" || was.fight !== running.fight;
      fires.place(aboard.loads, travel.clock, stands);
      cows.place(aboard, travel.clock, stands);
      if (running.page === "run") {
        // What stands on the carriages of the strip, bare as she runs to a fight.
        const bare = new Set(s.figures.filter((f) => isBare(f.art)).map((f) => f.id));
        const loads = (stood?.figures ?? []).filter((f) => bare.has(f.id) && !isBare(f.art));
        const deck = loads.length > 0 && !now && s.hidden !== true ? deckAt() : null;
        if (deck !== null) unload.start(loads.map((f) => ({ who: f.id, art: f.art })), deck, outlines, travel.clock);
        if (s.hidden !== true) for (const f of s.figures) if (flatcarOfFigure(f.id) !== null && !isBare(f.art)) void outlines.load(f.art);
      }
      const fromStrip = was.page === "run" && stood !== null && stood.hidden !== true;
      if (running.page === "fight" && (was.page !== "fight" || first || was.fight !== running.fight) && !now) {
        const k = running.engine / FULL_ENGINE;
        if (!fromStrip) opening = { at: travel.clock, zoom: Math.min(OPEN.nearest, Math.max(OPEN.least, 1 / k)), ms: OPEN.ms + OPEN.car * running.flatcars };
        travel.open(2.3);
      }
      // A turn the lesson brings back (lesson.ts).
      if (!first && moving && running.page === "fight" && was.page === "fight" && was.fight === running.fight && (running.turn ?? 0) < (was.turn ?? 0)) travel.back();
      // What they stand on, and the herd's painting: a still stage draws once these are in.
      const wanted = aboard.loads.length > 0 || aboard.cab > 0 ? [cows.ready, ...s.figures.filter((x) => place(x.id) !== null).map((x) => outlines.load(x.art))] : [];
      return [...land.place(running.act as 1 | 2 | 3), ...wanted];
    },
    covers: () => land.ready(),
    beat(b: Beat) {
      if (b.beat !== "scenery" || !moving) return;
      if (b.after !== undefined) {
        const { after, ...then } = b;
        late = [...late, { at: travel.clock + after, b: then }];
        return;
      }
      if (b.cue === "highball") {
        travel.whistle();
        ride.jolt(-5);
        const e = figure(FIG.engine);
        if (e !== null) smoke.burst("whistle", e);
      } else if (b.cue === "pass") pass.start(travel.clock, FIG.engine);
      else if (b.cue === "car" && b.who !== undefined) {
        travel.car();
        pass.car(travel.clock, b.who);
        ride.kick(b.who, b.n ?? 0, 6);
        const at = figure(b.who);
        if (at !== null) smoke.burst("fire", at);
      } else if (b.cue === "ran") {
        travel.ran();
        pass.ran(travel.clock);
        wide.over(travel.clock);
      } else if (b.cue === "wide") {
        wide.start(travel.clock);
        travel.whistle();
        ride.jolt(-6);
      } else if (b.cue === "light" && b.who !== undefined) {
        wide.light(b.who, travel.clock);
        ride.kick(b.who, place(b.who) ?? 0, 4);
      } else if (b.cue === "burnUp" && b.who !== undefined) {
        fires.burnUp(b.who, travel.clock);
        cows.leap(b.n === undefined ? null : FIG.car(b.n), travel.clock);
        ride.kick(b.who, place(b.who) ?? 0, 9);
        ride.jolt(9, place(b.who) ?? 0);
      } else if (b.cue === "won") {
        // It runs free as long as a highball is held, and settles by itself; where she stands to be paid she has pulled for the last time (`place`).
        if (running.stands !== 1) travel.whistle();
        travel.ran();
        fires.flare(travel.clock);
        ride.jolt(-6);
        const e = figure(FIG.engine);
        if (e !== null) smoke.burst("whistle", e);
      }
    },
    snap() {
      // As the shell's figures are (director.ts `snap`): there now, and where the next scene puts it with no roll.
      snapped = true;
      late = [];
      trip.land();
      opening = null;
      travel.stop();
      pass.ran(travel.clock);
      fires.settle();
      cows.settle();
      wide.settle();
      unload.clear();
    },
    frame(f: SceneryFrame) {
      if (scene === null) return;
      moving = f.moving;
      if (moving) {
        const hard = travel.hard;
        travel.step(f.dt);
        const due = late.filter((x) => x.at <= travel.clock);
        late = late.filter((x) => x.at > travel.clock);
        for (const x of due) this.beat(x.b, 0, 0);
        // As a highball lets go, the cars run up on each other, front to back.
        if (hard && !travel.hard) ride.jolt(7);
        ride.step();
        heat += (running.heat - heat) * (1 - Math.exp(-f.dt / 260));
      } else heat = running.heat;
      engineAt = f.where(FIG.engine);
      const { rail, scale } = moving ? trip.value(engineAt) : { rail: running.rail, scale: running.engine / FULL_ENGINE };
      camera = null;
      if (opening !== null && moving) {
        const u = (travel.clock - opening.at) / opening.ms;
        if (u >= 1) opening = null;
        // About the engine's own wheels, held at the left of the picture, so the cars come in one by one behind it.
        else camera = { x: view.left + 24, y: rail, zoom: 1 + (opening.zoom - 1) * (1 - smooth(u) ** 0.8) };
      }
      const all = scene.figures.filter((s) => s.kind !== "down").map((s) => standing(s, f.where));
      going = {
        moving,
        dt: moving ? f.dt : 0,
        clock: moving ? travel.clock : 0,
        stride: moving ? travel.stride : 0,
        way: moving ? travel.way : 0,
        speed: moving ? travel.quick * CRUISE : 0,
        pace: moving ? travel.quick : 0,
        rush: moving ? travel.rush : 0,
        scale,
        rail,
        view,
        page: running.page,
        act: running.act as 1 | 2 | 3,
        heat,
        fire: 1 - Math.exp(-heat / 11.5),
        night,
        engine: all.find((s) => s.id === FIG.engine) ?? { id: FIG.engine, art: "engine", x: view.left + running.engine / 2, y: running.rail, w: running.engine, h: running.engine / 3.1, turn: 0 },
        standing: all,
      };
      land.draw(going);
      under.draw(going, (id) => place(id) !== null);
      pass.draw(going);
      night = Math.max(fires.draw(going, light), wide.draw(going, light));
      cows.draw(going, (card) => fires.hotOf(card));
      light.draw(going, night);
      smoke.draw(going);
      unload.draw(going);
    },
    carry(who) {
      const f = scene?.figures.find((x) => x.id === who);
      return f === undefined ? null : carryOf(f);
    },
    dress(who, at, layer) {
      if (going === null) return false;
      let on = layers.get(layer);
      if (on === undefined) {
        on = { burned: layer.addChild(new Container()), gear: layer.addChild(new Container()), flames: layer.addChild(new Container()), herd: layer.addChild(new Container()) };
        layers.set(layer, on);
      }
      inPainting(at, on.gear);
      // One who has come aboard has left his trolley on the line, and nothing runs on one that lies.
      const it = scene?.figures.find((x) => x.id === who);
      const aboard = it?.rides !== undefined || it?.kind === "down";
      if (aboard) on.gear.visible = false;
      const whole = !aboard && gear.dress(who, at, on.gear, going);
      fires.dress(who, at.art, at.pose, on.burned, on.flames, layer.pivot);
      wide.dress(who, FIG.engine, at.art, on.burned, layer.pivot);
      cows.dress(who, on.herd, layer.pivot);
      return whole;
    },
    camera: () => camera,
    destroy() {
      land.destroy();
      gear.destroy();
      smoke.destroy();
      fires.destroy();
      cows.destroy();
      outlines.destroy();
      wide.destroy();
      kit.destroy();
      light.destroy();
      atlas.destroy();
      under.destroy();
      pass.destroy();
      unload.destroy();
      back.destroy({ children: true });
      front.destroy({ children: true });
    },
  };
};
