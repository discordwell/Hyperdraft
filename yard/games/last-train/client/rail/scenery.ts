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
import { Cows } from "./cows.ts";
import { Couplings } from "./couple.ts";
import { Fires } from "./fire.ts";
import { Kit } from "./flames.ts";
import { makeGear } from "./gear.ts";
import { makeLand } from "./land.ts";
import { Light } from "./light.ts";
import { Lost } from "./lost.ts";
import { Outlines } from "./outline.ts";
import { Plates } from "./plates.ts";
import type { Going, Standing } from "./parts.ts";
import { CRUISE, FULL_ENGINE, NOBODY, aboardIn, saltOf } from "./parts.ts";
import { Pass } from "./pass.ts";
import { gaitOf, Ride } from "./ride.ts";
import { smokeAtlas } from "./smoke-atlas.ts";
import { makeSmoke } from "./smoke.ts";
import { Travel } from "./travel.ts";
import { Under } from "./under.ts";
import { Wide } from "./wide.ts";
import { Strikes } from "./strike.ts";

/** The camera's drawing back as a fight opens: how near it starts at most, and how long it takes, by the train's length. */
const OPEN = { nearest: 1.9, least: 1.16, ms: 900, car: 95 } as const;
/** How long the land takes to a new page's rail and scale, and to the train's new scale on the same rail: the shell's own times (stage/director.ts `beat`). */
const MOVE_MS = 700;
const SHUNT_MS = 320;

const smooth = (u: number): number => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));

/** A number that eases to a new value. */
class Eased {
  private from = Number.NaN;
  private to = Number.NaN;
  private at = 0;
  private ms = MOVE_MS;
  aim(v: number, clock: number, now: boolean, ms: number): void {
    if (v === this.to) return;
    this.from = Number.isNaN(this.to) || now ? v : this.value(clock);
    this.to = v;
    this.at = clock;
    this.ms = ms;
  }
  /** There now. */
  land(): void {
    this.from = this.to;
  }
  value(clock: number): number {
    return this.from + (this.to - this.from) * smooth((clock - this.at) / this.ms);
  }
}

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
  const plates = new Plates(outlines);
  const lost = new Lost(outlines);
  const strikes = new Strikes((who, step, at, blocked, partial) => {
    if (who === FIG.hero) {
      if (blocked || partial) plates.hit(at, step.damage, blocked, partial);
      ride.impact(0, blocked ? 3 : step.throw, at);
    } else if (who === FIG.engine || who.startsWith("car:")) {
      ride.impact(who === FIG.engine ? 0 : flatcarOfFigure(who) ?? 0, blocked ? 3 : step.throw, at);
    }
  });
  const couplings = new Couplings(outlines);
  const back = new Container();
  const front = new Container();
  const under = new Under();
  const pass = new Pass();
  back.addChild(land.back, light.root, under.root, smoke.back, wide.back, fires.back, cows.back, pass.back);
  front.addChild(pass.front, fires.front, cows.front, wide.front, land.front, smoke.front, plates.front, lost.front, couplings.front, strikes.front);
  /** Each figure's own layer, parted: its drawing as its fire has it, its running gear, the flames on it, who rides it. */
  const layers = new WeakMap<Container, { readonly burned: Container; readonly gear: Container; readonly flames: Container; readonly herd: Container }>();

  let scene: StageScene | null = null;
  let running: Running = { page: "title", act: 1, rail: 351, engine: FULL_ENGINE, flatcars: 0, heat: 0, block: 0, fight: 0 };
  let view: SceneryView = { left: 0, right: 1440, height: 900 };
  let going: Going | null = null;
  let lastStanding: readonly Standing[] = [];
  /** The picture of the carriage each card laid will be: kept past the beat that couples it, by when the page has folded the lay. */
  const laid = new Map<FigureId, string>();
  const strengthAt = new Map<FigureId, number>();
  const foeLaneUntil = new Map<FigureId, number>();
  let moving = false;
  let stageClock = 0;
  let snapped = false;
  const rail = new Eased();
  const scale = new Eased();
  let heat = 0;
  let night = 0;
  let opening: { readonly at: number; readonly zoom: number; readonly ms: number } | null = null;
  let camera: Camera | null = null;

  /** How a vehicle of the train is placed in it: the engine 0, each flatcar its number, the caboose after them. */
  const place = (id: FigureId): number | null => (id === FIG.engine ? 0 : id === FIG.caboose ? running.flatcars + 1 : flatcarOfFigure(id));
  const widthOf = (f: StageFigure): number => f.height * aspectOf(f.art);
  const carryOf = (f: StageFigure): Carry | null => {
    const n = place(f.id);
    if (!moving) {
      if (n !== null && lost.hides(f.id, false)) return { dx: 0, dy: 0, turn: 0, breathes: false, value: 1, visible: false };
      return null;
    }
    if (n !== null) {
      const hidden = lost.hides(f.id, moving);
      const coupled = couplings.hides(f.id, f.art, stageClock);
      return { ...ride.vehicle(f.id, n, f.feet.x, widthOf(f), running.engine / FULL_ENGINE), value: pass.value(f.id, stageClock, f.value ?? 1), ...(hidden || coupled ? { visible: false as const } : {}) };
    }
    if (f.id === FIG.hero || f.rides !== undefined) return null;
    const c = ride.foe(f.id, f.art, f.height, saltOf(f.id));
    const at = strengthAt.get(f.id);
    const lane = foeLaneUntil.get(f.id);
    const frontLane = lane !== undefined && stageClock <= lane && gaitOf(f.art) === "paws";
    if (c === null || at === undefined) return frontLane && c !== null ? { ...c, dy: c.dy + 40 * (running.engine / FULL_ENGINE) } : c;
    const age = stageClock - at;
    if (age < 0 || age >= 320) return c;
    const pulse = Math.sin(Math.min(1, age / 260) * Math.PI);
    const scale = running.engine / FULL_ENGINE;
    return { ...c, dy: c.dy - 10 * scale * pulse + (frontLane ? 40 * scale : 0), turn: c.turn + 6 * Math.PI / 180 * pulse, squash: (c.squash ?? 1) * (1 + 0.06 * pulse), value: c.value * (1 + 0.06 * pulse) };
  };
  const standing = (f: StageFigure, where: SceneryFrame["where"]): Standing => {
    const c = moving ? carryOf(f) : null;
    const at = (moving ? where(f.id) : null) ?? { x: f.feet.x, y: f.feet.y, height: f.height };
    return { id: f.id, art: f.art, x: at.x + (c?.dx ?? 0), y: at.y + (c?.dy ?? 0), w: at.height * aspectOf(f.art), h: at.height, turn: c?.turn ?? 0 };
  };
  const figure = (id: FigureId): Standing | null => going?.standing.find((s) => s.id === id) ?? null;
  /** The cues whose drawing starts later than they land (game.ts `after`), by the train's clock. */
  let late: { readonly at: number; readonly b: Beat }[] = [];

  return {
    back,
    front,
    place(s, v) {
      const was = running;
      const first = scene === null;
      if (going !== null) lastStanding = going.standing;
      const now = first || !moving || snapped;
      snapped = false;
      scene = s;
      view = v;
      running = s.scenery as unknown as Running;
      lost.reconcile(s.figures.map((f) => ({ id: f.id, art: f.art, x: f.feet.x, y: f.feet.y, w: widthOf(f), h: f.height, turn: 0 })));
      for (const [n, art] of Object.entries(JSON.parse(running.laid ?? "{}") as Readonly<Record<string, string>>)) laid.set(FIG.car(Number(n)), art);
      const nextBlock = running.block ?? 0;
      plates.setBlock(nextBlock, nextBlock === 0 && was.block > 0);
      travel.load(running.flatcars + 1);
      const ms = Math.abs(was.rail - running.rail) > 1 ? MOVE_MS : SHUNT_MS;
      rail.aim(running.rail, travel.clock, now, ms);
      scale.aim(running.engine / FULL_ENGINE, travel.clock, now, ms);
      if (first) heat = running.heat;
      const aboard = running.page === "fight" ? aboardIn(running.aboard) : NOBODY;
      if (running.page !== "fight" || was.fight !== running.fight) {
        fires.clear();
        cows.clear();
        wide.settle();
        ride.clear();
        lost.clear();
        strikes.clear();
        couplings.clear();
        plates.clear();
        plates.setBlock(nextBlock);
        strengthAt.clear();
        foeLaneUntil.clear();
      }
      const stands = now || was.page !== "fight" || was.fight !== running.fight;
      fires.place(aboard.loads, travel.clock, stands);
      cows.place(aboard, travel.clock, stands);
      if (running.page === "fight" && (was.page !== "fight" || first || was.fight !== running.fight) && !now) {
        const k = running.engine / FULL_ENGINE;
        opening = { at: travel.clock, zoom: Math.min(OPEN.nearest, Math.max(OPEN.least, 1 / k)), ms: OPEN.ms + OPEN.car * running.flatcars };
        travel.open(2.3);
      }
      // What they stand on, and the herd's painting: a still stage draws once these are in.
      // Every carriage outline is ready before a loss or a fire can cut from its own painting.
      // Cows still load only when the scene carries them.
      const wanted = [outlines.load("engine"), ...(aboard.loads.length > 0 || aboard.cab > 0 ? [cows.ready] : []), ...s.figures.filter((x) => x.id.startsWith("car:")).map((x) => outlines.load(x.art)), outlines.load(ART.flat), ...[...laid.values()].map((art) => outlines.load(art))];
      return [...land.place(running.act as 1 | 2 | 3), ...wanted];
    },
    covers: () => land.ready(),
    beat(b: Beat, t: number, dur: number) {
      // Reduced motion keeps the page's facts and figures, but no transient effect may wait for a later moving frame.
      if (!moving) return;
      strikes.beat(b, t, dur, going?.standing ?? []);
      if (b.beat === "attack" && !b.who.startsWith("car:") && b.who !== FIG.hero) foeLaneUntil.set(b.who, t + dur + 420);
      if (b.beat === "status" && b.where === "head" && b.glyph === "grit" && b.delta > 0) {
        strengthAt.set(b.who, t + 40);
        const at = figure(b.who);
        if (at !== null) smoke.burst("knock", at);
      }
      if (b.beat === "guard" && b.who === FIG.hero) plates.guard(t);
      if (b.beat === "card" && b.to.startsWith("car:")) {
        const coupled = b.to as FigureId;
        const from = place(coupled) ?? 0;
        ride.couple(coupled, from, t);
        couplings.start(coupled, t, figure(coupled), laid.get(coupled) ?? null);
        return;
      }
      if (b.beat === "card" && b.to.startsWith("lay:")) {
        ride.lay(b.to.replace("lay:", "car:") as FigureId, t);
        return;
      }
      if (b.beat !== "scenery") return;
      if (b.after !== undefined) {
        const { after, ...then } = b;
        late.push({ at: t + after, b: then });
        return;
      }
      if (b.cue === "highball") {
        travel.whistle();
        ride.jolt(-5);
        const e = figure(FIG.engine);
        if (e !== null) smoke.burst("whistle", e);
      } else if (b.cue === "pass") pass.start(t, FIG.engine);
      else if (b.cue === "car" && b.who !== undefined) {
        travel.car();
        pass.car(t, b.who);
        ride.kick(b.who, b.n ?? 0, 6);
        const at = figure(b.who);
        if (at !== null) smoke.burst("fire", at);
      } else if (b.cue === "ran") {
        travel.ran();
        pass.ran(t);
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
      } else if (["loose", "saved", "uncouple", "pull", "tip", "cut", "kick", "hook"].includes(b.cue) && b.who !== undefined) {
        const standings = going?.standing ?? lastStanding;
        lost.start(b.cue, b.who, t, figure(b.who) ?? standings.find((s) => s.id === b.who) ?? null, standings);
        ride.joltAt(b.cue === "hook" ? 4 : 8, place(b.who) ?? 0, t);
      } else if (b.cue === "won") {
        travel.whistle();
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
      ride.clear();
      couplings.clear();
      strikes.clear();
      lost.clear();
      plates.snap();
      strengthAt.clear();
      foeLaneUntil.clear();
      rail.land();
      scale.land();
      opening = null;
      travel.stop();
      pass.clear();
      fires.settle();
      cows.settle();
      wide.settle();
    },
    frame(f: SceneryFrame) {
      if (scene === null) return;
      stageClock = f.t;
      moving = f.moving;
      if (moving) {
        const hard = travel.hard;
        travel.step(f.dt);
        ride.clock(f.t);
        const pending = late.length;
        let keep = 0;
        for (let i = 0; i < pending; i++) {
          const x = late[i]!;
          if (x.at <= f.t) this.beat(x.b, x.at, 0);
          else late[keep++] = x;
        }
        if (keep < pending) late.splice(keep, pending - keep);
        // As a highball lets go, the cars run up on each other, front to back.
        if (hard && !travel.hard) ride.jolt(7);
        ride.step();
        heat += (running.heat - heat) * (1 - Math.exp(-f.dt / 260));
      } else heat = running.heat;
      camera = null;
      if (opening !== null && moving) {
        const u = (travel.clock - opening.at) / opening.ms;
        if (u >= 1) opening = null;
        // About the engine's own wheels, held at the left of the picture, so the cars come in one by one behind it.
        else camera = { x: view.left + 24, y: rail.value(travel.clock), zoom: 1 + (opening.zoom - 1) * (1 - smooth(u) ** 0.8) };
      }
      const all = scene.figures.map((s) => standing(s, f.where));
      const nextGoing: Going = {
        moving,
        dt: moving ? f.dt : 0,
        clock: moving ? travel.clock : 0,
        stage: f.t,
        stride: moving ? travel.stride : 0,
        way: moving ? travel.way : 0,
        speed: moving ? travel.pace * CRUISE : 0,
        pace: moving ? travel.pace : 0,
        rush: moving ? travel.rush : 0,
        scale: moving ? scale.value(travel.clock) : running.engine / FULL_ENGINE,
        rail: moving ? rail.value(travel.clock) : running.rail,
        view,
        page: running.page,
        act: running.act as 1 | 2 | 3,
        heat,
        fire: 1 - Math.exp(-heat / 11.5),
        night,
        engine: all.find((s) => s.id === FIG.engine) ?? { id: FIG.engine, art: "engine", x: view.left + running.engine / 2, y: running.rail, w: running.engine, h: running.engine / 3.1, turn: 0 },
        standing: all,
        ...(f.drawn === undefined ? {} : { drawn: (id: FigureId) => {
          const d = f.drawn!(id);
          return d === null ? null : d;
        } }),
      };
      going = nextGoing;
      land.draw(nextGoing);
      strikes.frame(nextGoing);
      const drawnEngine = f.drawn?.(FIG.engine);
      const plateEngine = drawnEngine === undefined || drawnEngine === null
        ? nextGoing.engine
        : { ...nextGoing.engine, x: drawnEngine.x, y: drawnEngine.y, turn: drawnEngine.turn };
      plates.frameAt(f.t, moving, plateEngine);
      couplings.frame(nextGoing);
      lost.frame(nextGoing);
      under.draw(nextGoing, (id) => place(id) !== null);
      pass.draw(nextGoing);
      night = Math.max(fires.draw(nextGoing, light), wide.draw(nextGoing, light));
      cows.draw(nextGoing, (card) => fires.hotOf(card));
      light.draw(nextGoing, night);
      smoke.draw(nextGoing);
    },
    carry(who) {
      const f = scene?.figures.find((x) => x.id === who);
      return f === undefined ? null : carryOf(f);
    },
    hide(who) {
      return lost.hides(who, moving);
    },
    dress(who, at, layer) {
      if (going === null) return false;
      let on = layers.get(layer);
      if (on === undefined) {
        on = { burned: layer.addChild(new Container()), gear: layer.addChild(new Container()), flames: layer.addChild(new Container()), herd: layer.addChild(new Container()) };
        layers.set(layer, on);
      }
      inPainting(at, on.gear);
      // One who has come aboard has left his trolley on the line.
      const aboard = scene?.figures.find((x) => x.id === who)?.rides !== undefined;
      if (aboard) on.gear.visible = false;
      const whole = !aboard && gear.dress(who, at, on.gear, going);
      if (who === FIG.engine) plates.dress(layer, at);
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
      plates.destroy();
      lost.destroy();
      strikes.destroy();
      couplings.destroy();
      kit.destroy();
      light.destroy();
      atlas.destroy();
      under.destroy();
      pass.destroy();
      back.destroy({ children: true });
      front.destroy({ children: true });
    },
  };
};
