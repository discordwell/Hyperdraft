// The train's motion, put together for the shell's 2D stage (packages/shell/src/stage/scenery.ts; asks T6-moving-ground
// and T6-train-stage). "A fully rendered side-on locomotive tearing through the underworld. Sparks flying, connecting
// rods pumping" (the owner, 2026-12-13, BRIEF 5.37; built 2026-12-21): the land goes by, the wheels turn at its pace, the
// smoke streams back, each car rides, and a fight opens with the camera drawing back until the whole train is in it, so
// a long train is seen to be long before it is seen small.

import { Container } from "pixi.js";
import type { Beat, FigureId, StageFigure, StageScene } from "../../../../packages/shell/src/game.ts";
import type { Camera, Carry, Scenery, SceneryFrame, SceneryMaker, SceneryView } from "../../../../packages/shell/src/stage/scenery.ts";
import { CLASS } from "../../../../packages/shell/src/stage/classes.ts";
import { beatTimings } from "../../../../packages/shell/src/stage/timing.ts";
import { turnsAbout } from "../../../../packages/shell/src/stage/drawing.ts";
import { domLocate } from "../../../../packages/shell/src/stage/fx/fx.ts";
import { aspectOf, sentShare } from "../art.tsx";
import { drawnIn } from "../at-work.ts";
import { comesDownOn, jointOn, strongHeard } from "../heard.ts";
import { sounds } from "../heard-now.ts";
import type { Night } from "../front.ts";
import type { Running } from "../scene.tsx";
import type { FieldSeen } from "../last-field.ts";
import { ROLLS, stageDrew } from "../last-field.ts";
import { ART, FIG, flatcarOfFigure, isBoard } from "../shape.tsx";
import { deckAt } from "../going.ts";
import type { Size } from "../blow.ts";
import { DRIVES_MS, DROPS_BACK_MS, GIVES, HOOKED_MS, LAYS_MS, NEW_GAME_MS, SHOT_MS, TEARS_MS, WINDS_MS, sizeOf } from "../blow.ts";
import { signOf } from "../gains.tsx";
import { roomAhead } from "../reach.ts";
import { inTheOpen } from "../thrown.tsx";
import { KINDS } from "../../mechanics/train/cards.ts";
import { PAINT, DRAW } from "../skin.tsx";
import type { Comer } from "../arrival.ts";
import { Arrival } from "./arrival.ts";
import { goesOff } from "./blast.ts";
import { Funnels } from "./funnels.ts";
import { AtRest } from "./at-rest.ts";
import { Bearing } from "./bearing.ts";
import type { Copied } from "./copies.ts";
import { Copies } from "./copies.ts";
import { Diner } from "./diner.ts";
import { Down } from "./down.ts";
import { Cows } from "./cows.ts";
import type { Fling } from "./drives.ts";
import { Drives } from "./drives.ts";
import { Falls } from "./falls.ts";
import { Field } from "./field.ts";
import { Fires } from "./fire.ts";
import { Kit } from "./flames.ts";
import { makeGear } from "./gear.ts";
import { makeHeaven } from "./heaven.ts";
import type { HouseUp } from "./house.ts";
import { House, isHouse } from "./house.ts";
import { HOME } from "../lands.ts";
import { goesBy, makeLand } from "./land.ts";
import type { LampUp, Light as MoonLight } from "./lamp.ts";
import { Lamp } from "./lamp.ts";
import { Light } from "./light.ts";
import { Lashes, lashes } from "./lash.ts";
import { Lost } from "./lost.ts";
import type { Point } from "./marks.ts";
import { Marks, thud } from "./marks.ts";
import { MOUTHS } from "./mouths.ts";
import { Outlines } from "./outline.ts";
import type { Going, Standing } from "./parts.ts";
import { CRUISE, FULL_ENGINE, NOBODY, aboardIn, saltOf } from "./parts.ts";
import { Pass } from "./pass.ts";
import { Plates } from "./plates.ts";
import type { Pots } from "./pot.ts";
import { CHIP_INK, EMPTY_MS, Pot, tipsBack } from "./pot.ts";
import { Ride, afloat, gaitOf, onRails } from "./ride.ts";
import { River } from "./river.ts";
import { Ropes } from "./ropes.ts";
import { HALTS_HEARD, says } from "./says.ts";
import { crossesAs, rings, shoot } from "./shots.ts";
import type { Throw } from "./flies.ts";
import type { Slung } from "./lost.ts";
import { Flies, largeOn } from "./flies.ts";
import { flungOf, thrownBy } from "../flung.ts";
import { Show } from "./show.ts";
import { Signs } from "./signs.ts";
import { smokeAtlas } from "./smoke-atlas.ts";
import { Skid } from "./skid.ts";
import { makeSmoke } from "./smoke.ts";
import { stands as itStands } from "./stands.ts";
import type { Where } from "./stumble.ts";
import { comesDown, throwsUp } from "./stumble.ts";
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

const STILL: Carry = { dx: 0, dy: 0, turn: 0, breathes: false, value: 1 };
const DEG = Math.PI / 180;
/**
 * How the engine takes a blow of each size: px it is thrown at scale 1, radians it pitches, ms it is held there; and of one
 * her Block holds, the same share of it as the shell gives a figure that braces.
 */
const LURCH: Readonly<Record<Size, { readonly push: number; readonly pitch: number; readonly hold: number }>> = {
  0: { push: 8, pitch: 0.3 * DEG, hold: 40 },
  1: { push: 17, pitch: 0.7 * DEG, hold: 70 },
  2: { push: 30, pitch: 1.3 * DEG, hold: 110 },
  3: { push: 44, pitch: 2 * DEG, hold: 150 },
};
const BRACED = 0.35;
/** How far a laid card presses its flatcar down, px at scale 1, and a carriage off the train pushes the ones beside it. */
const CARD_PRESSES = 7;
const TORN_PUSH = 12;
/** What a hit's length is reckoned from, as the game is played at Normal. */
const AT_NORMAL = { level: "light", reach: () => 0 } as const;
/** How long a machine that strikes again has for it, at the least: as long as the blow before it is watched, ms at Normal. */
const AGAIN_MS = 220;
/** How high over its flatcar a carriage that couples comes from, as a share of the engine's height. */
const COMES_FROM = 0.52;
/** Where on the open ground a carriage torn off comes down, as a share of the way from the rail to the ground's foot. */
const GROUND = 0.34;

const smooth = (u: number): number => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
/** The card a carriage's picture is of, or null for an engine's, a caboose's or a bare flatcar's. */
const cardOn = (art: string): string | null => (art.startsWith("car_") && KINDS[art.slice(4) as keyof typeof KINDS] !== undefined ? art.slice(4) : null);
const paintOn = (art: string): string => {
  const kind = cardOn(art);
  return kind === null ? DRAW.steel : PAINT[KINDS[kind as keyof typeof KINDS].paint];
};

/**
 * Turns a layer on a figure's drawing from the px of its picture on the page to those of its painting: the running gear is
 * laid out in the painting's px, and the page is sent a smaller copy (sent.ts). The fire and the cows on it find the
 * drawing's own size themselves (outline.ts).
 */
export function inPainting(at: { readonly art: string; readonly pose: string; readonly w: number }, layer: Container): void {
  layer.scale.set(sentShare(at.art, at.pose, at.w));
}

export const makeScenery: SceneryMaker = ({ art }): Scenery => {
  let gone = false;
  const travel = new Travel();
  const ride = new Ride(travel);
  const gear = makeGear();
  const heaven = makeHeaven(art, gear);
  const atlas = smokeAtlas();
  const smoke = makeSmoke(atlas);
  const outlines = new Outlines(art);
  const falls = new Falls(outlines);
  const downs = new Down(outlines);
  const lamp = new Lamp(art, outlines);
  const aloft = new Container();
  aloft.addChild(heaven.root, falls.sky);
  const land = makeLand(art, aloft);
  const light = new Light();
  const kit = new Kit();
  const fires = new Fires(outlines, atlas, kit);
  const cows = new Cows(art, outlines);
  const wide = new Wide(outlines, atlas, kit);
  const unload = new Unload();
  const field = new Field(art, outlines);
  const back = new Container();
  const front = new Container();
  const under = new Under();
  const pass = new Pass();
  /** What a blow draws: what is thrown and what comes off, over the figures. */
  const marks = new Marks();
  /** What comes at a foe out of a card or off a carriage, over him and under the marks. */
  const flies = new Flies(marks);
  const plates = new Plates(marks);
  const ourEngine = (): Standing | null => figure(FIG.engine);
  const lost = new Lost(outlines, marks);
  const copies = new Copies(outlines);
  const diner = new Diner(outlines, marks);
  const bearing = new Bearing();
  const atRest = new AtRest();
  const arrival = new Arrival(atlas);
  const funnels = new Funnels(atlas);
  const drives = new Drives(marks);
  const show = new Show(marks);
  const signs = new Signs();
  const house = new House(outlines, marks);
  const ropes = new Ropes();
  const lash = new Lashes();
  const river = new River();
  const pot = new Pot(outlines);
  back.addChild(land.back, river.back, lamp.back, light.root, field.back, under.root, falls.back, downs.back, copies.back, diner.back, house.ground, gear.back, smoke.back, wide.back, fires.back, cows.back, pass.back, lost.back);
  front.addChild(field.front, copies.front, falls.front, river.front, diner.front, house.front, pass.front, fires.front, cows.front, wide.front, lost.front, ropes.root, lash.root, downs.root, flies.root, marks.root, lamp.front, land.front, smoke.front, funnels.front, arrival.front, signs.root, unload.front);
  /** Each figure's own layer, parted: its drawing as its fire has it, its running gear, the plates on it, the flames on it, who rides it, what it holds, what lies on its rake. */
  const layers = new WeakMap<Container, { readonly burned: Container; readonly gear: Container; readonly plates: Container; readonly flames: Container; readonly herd: Container; readonly load: Container; readonly pot: Container }>();

  let scene: StageScene | null = null;
  let running: Running = { page: "title", act: 1, place: HOME[1], rail: 351, engine: FULL_ENGINE, flatcars: 0, heat: 0, fight: 0 };
  let view: SceneryView = { left: 0, right: 1440, height: 900 };
  let going: Going | null = null;
  let moving = false;
  let snapped = false;
  const trip = new Trip();
  /** Where her engine stood as the last frame was drawn. */
  let engineAt: Stands | null = null;
  /** How far the land has gone by, in px of the scale it is drawn at, which a page may set apart from the train's. */
  let landWay = 0;
  let wayWas = 0;
  let heat = 0;
  let night = 0;
  let opening: { readonly at: number; readonly zoom: number; readonly ms: number } | null = null;
  let camera: Camera | null = null;
  /** The stage's time this frame, which every beat's times are in, and where each figure's place is. */
  let stage = 0;
  let where: SceneryFrame["where"] = () => null;
  let knocks: SceneryFrame["knocks"] = () => 0;
  let onBody: SceneryFrame["struck"] = () => 0;
  /** Who struck last, and the card Daisy plays: a blow comes from the one, and is the other's. */
  let striker: FigureId | null = null;
  let played: string | null = null;
  /** How many blows the card at work has struck: the crate, and then the barrel. */
  let struck = 0;
  /** A carriage of hers that is hoisted, until the shot that hurls it. */
  let slung: Slung | null = null;
  /** Where the shell last drew each of them, its blow and all, px, and when. */
  const drawnAt = new Map<FigureId, { readonly x: number; readonly t: number }>();

  /** How a vehicle of the train is placed in it: the engine 0, each flatcar its number, the caboose after them. */
  const place = (id: FigureId): number | null => (id === FIG.engine ? 0 : id === FIG.caboose ? running.flatcars + 1 : flatcarOfFigure(id));
  const widthOf = (f: StageFigure): number => f.height * aspectOf(f.art);
  /** The one who fell and lies on this page (`StageFigure.lies`): how he comes to his stand, and the train's way as she came to hers. */
  let fell: { readonly who: FigureId; skid: Skid | null; rests: number | null } | null = null;
  /** How far the ground at `f`'s row goes by for one px of her way. */
  const groundBy = (f: StageFigure): number => goesBy(f.feet.y, { rail: running.rail, height: view.height, scale: running.engine / FULL_ENGINE });
  /** He comes to lie on the ground he fell on, comes to rest with it as the train does, and goes with it as she goes on. */
  const lying = (f: StageFigure): Carry => {
    const as = { dx: 0, dy: 0, turn: 0, breathes: false, value: 1 } as const;
    if (fell === null || fell.who !== f.id) return as;
    const by = groundBy(f);
    if (fell.rests !== null) return { ...as, dx: (travel.way - fell.rests) * by, brought: 1 };
    const falls = where(f.id)?.falls;
    if (fell.skid === null) {
      if (falls === undefined || stage < falls.at) return as;
      fell.skid = new Skid(f.feet.x - falls.x);
    }
    const left = travel.toRest * by;
    fell.skid.step(stage, falls ?? { at: stage, lands: stage }, left, (ms) => travel.toRestIn(ms) * by);
    if (left === 0 && fell.skid.down) fell.rests = travel.way;
    return { ...as, dx: -fell.skid.off, brought: 1 };
  };
  const carryOf = (f: StageFigure): Carry | null => {
    if (f.kind === "down") return lying(f);
    const n = place(f.id);
    // The title is lettered on its cars and the railway's mark on the tender (../title.tsx): nothing that is read sways.
    if (isBoard(f.id) || (running.page === "title" && n !== null)) return STILL;
    if (n !== null) {
      const c = lamp.carries(ride.vehicle(f.id, n, f.feet.x, widthOf(f), running.engine / FULL_ENGINE), n, f.feet.x, widthOf(f), stage, moving);
      return { ...travel.brings(c, scaleNow()), value: c.value * pass.value(f.id, stage, f.value ?? 1) };
    }
    if (f.id === FIG.hero) return null;
    // One on a carriage goes as that goes, and only a scratch is his own.
    if (f.rides !== undefined) {
      const has = bearing.stumbled(f, stage);
      return has === null ? null : { ...STILL, ...has, breathes: true };
    }
    if (lamp.has(f.id)) return STILL;
    const heaved = house.carry(f.id, f.art, f.height, going, stage);
    if (isHouse(f.art)) return heaved;
    const own = ride.foe(f.id, f.art, f.height, saltOf(f.id), gear.strideOf(f.art) !== null, bearing.stepsOf(f.id));
    // One that casts as it comes has its arm out, and the scenery draws that.
    const armless = copies.of === f.id && copies.lays(stage) ? { pose: "cast" } : {};
    if (own !== null && arrival.comes(f.id, stage)) return { ...arrival.carry(own, stage), ...armless };
    if (own === null) return null;
    const rides = { ...show.carry(f, drives.carry(f, bearing.carry(f, atRest.carry(f, bowed(f, own), stage, travel.way), stage, foes(), drives.out(f.id)), stage), stage), ...armless };
    const trips = gear.strideOf(f.art) === null ? 0 : bearing.trips(f.id, stage);
    const c = heaved === null ? (trips === 0 ? rides : { ...rides, bows: trips * f.height }) : { ...rides, dx: rides.dx + heaved.dx, dy: rides.dy + heaved.dy, turn: rides.turn + heaved.turn };
    return travel.leads(c, scaleNow());
  };
  /** Whoever takes a bow, from when and for how long: Doctor Sulfur, wagon and all, for a bottle drunk. */
  const bows = new Map<FigureId, { readonly at: number; readonly ms: number }>();
  const bowed = (f: StageFigure, base: Carry): Carry => {
    const b = bows.get(f.id);
    if (b === undefined || stage < b.at) return base;
    const u = (stage - b.at) / b.ms;
    if (u >= 1) return bows.delete(f.id), base;
    return { ...base, turn: base.turn + (f.faces === "right" ? 1 : -1) * 5 * DEG * Math.sin(Math.PI * Math.min(1, 1.4 * u)) * (1 - 0.3 * u) };
  };
  const foes = (): readonly StageFigure[] => scene?.figures.filter((f) => f.id !== FIG.hero && f.rides === undefined && place(f.id) === null) ?? [];
  const standing = (f: StageFigure, where: SceneryFrame["where"]): Standing => {
    const c = moving ? carryOf(f) : null;
    const at = (moving ? where(f.id) : null) ?? { x: f.feet.x, y: f.feet.y, height: f.height };
    return { id: f.id, art: f.art, x: at.x + (c?.dx ?? 0), y: at.y + (c?.dy ?? 0), w: at.height * aspectOf(f.art), h: at.height, turn: c?.turn ?? 0, bare: f.bare === true, ...(f.rides === undefined ? { row: at.y } : {}) };
  };
  const figure = (id: FigureId): Standing | null => going?.standing.find((s) => s.id === id) ?? null;
  /** A figure in its place, its ride left out. */
  const inPlace = (id: FigureId): Standing | null => {
    const f = scene?.figures.find((x) => x.id === id);
    const at = f === undefined ? null : where(id);
    return f === undefined || at === null ? null : { id, art: f.art, x: at.x, y: at.y, w: at.height * aspectOf(f.art), h: at.height, turn: 0 };
  };
  const scaleNow = (): number => running.engine / FULL_ENGINE;
  const railNow = (): number => (moving ? trip.value(engineAt).rail : running.rail);
  /** The middle of a furnace's pot, by Old Bessemer's picture. */
  const belly = (id: FigureId): Point => {
    const s = figure(id) ?? inPlace(id);
    return s === null ? { x: 0, y: 0 } : { x: s.x - 0.16 * s.w, y: s.y - 0.69 * s.h };
  };
  /** The top deck of the Riverboat Queen's boat, before its funnels. */
  const decked = (s: Standing): Point => ({ x: s.x - 0.02 * s.w, y: s.y - 0.68 * s.h });
  /** What lies on `who`'s rake tips over onto her own top deck, and her next bet is set down at `back`. */
  const tips = (who: FigureId, starts: number, lands: number, back = lands + EMPTY_MS): void => {
    const at = figure(who);
    if (at === null) return;
    const { n, on } = pot.goes(who, starts, back);
    tipsBack(marks, { n, ink: CHIP_INK[on], from: () => Pot.rake(figure(who) ?? at, "idle"), to: () => decked(figure(who) ?? at), r: Pot.rake(at, "idle").r, starts, lands });
  };
  /** Where a shot leaves the train, and where a blow from there meets a foe: on his body, where the shell's star bursts. */
  const muzzle = (id: FigureId): Point => {
    const s = figure(id);
    if (s === null) return { x: 0, y: 0 };
    const [x, up] = MOUTHS[cardOn(s.art) ?? ""] ?? [0, id === FIG.hero ? 0.55 : 0.5];
    return { x: s.x + x * s.w, y: s.y - up * s.h };
  };
  const met = (id: FigureId): Point => {
    const s = figure(id) ?? inPlace(id);
    return s === null ? { x: 0, y: 0 } : { x: s.x - 0.12 * s.w, y: s.y - 0.62 * s.h };
  };
  /** The middle of a figure's chest, wherever he has run, and of a status's own sign on his plate. */
  const chest = (id: FigureId): Point | null => {
    const s = figure(id), at = bearing.at(id) ?? s;
    return s === null || at === null ? null : { x: at.x, y: at.y - 0.55 * s.h };
  };
  const signAt = (id: FigureId, glyph: string): Point | null => {
    const r = domLocate(`${signOf(id, glyph)} svg`);
    return r === null ? null : { x: r.x + r.w / 2, y: r.y + r.h / 2 };
  };
  /** What a blow at a figure of the train takes hold of: Daisy, or what lies on a carriage. */
  const loadOf = (id: FigureId): Point => {
    const s = id === FIG.hero ? null : figure(id);
    return s === null ? met(FIG.hero) : { x: s.x, y: s.y - 0.5 * s.h };
  };
  const ground = (): number => running.rail + GROUND * (view.height - running.rail);
  /** How far a foe may run the way it faces before it meets the next one on its rail. */
  const clearAhead = (f: StageFigure, at: Standing): number =>
    roomAhead({ ...at, faces: f.faces }, foes().flatMap((o) => {
      const s = o.id === f.id || !onRails(o.art) ? null : figure(o.id);
      return s === null ? [] : [{ ...s, faces: o.faces }];
    }));

  /** Where `f` is on the ground he runs on, and how that goes by. */
  const stoodOn = (f: StageFigure, g: Going): Where => ({ at: () => bearing.at(f.id), gone: () => travel.way * goesBy(f.feet.y, { rail: g.rail, height: g.view.height, scale: g.scale }), wheel: () => gear.hindWheel(f.id) });

  /** What the train's own drawing does with a blow, a guard, a card and a carriage, told in the shell's own beats (game.ts `Beat`) at `t`. */
  function felt(b: Beat, t: number, dur: number): void {
    const k = scaleNow();
    if (b.beat === "attack") {
      striker = b.who;
      bearing.strikes(b.who, t);
      atRest.strikes(b.who, b.hits);
      const f = scene?.figures.find((x) => x.id === b.who);
      const at = b.at[0];
      if (f !== undefined && at !== undefined && gear.strideOf(f.art)?.throw !== undefined) ropes.throw(b.who, t, t + dur, Math.min(1, dur / WINDS_MS), () => loadOf(at), k);
      if (f !== undefined && at !== undefined && lashes(f.art)) lash.strikes(b.who, t + dur, Math.min(1, dur / WINDS_MS), () => loadOf(at), k);
    }
    else if (b.beat === "pose") {
      struck = 0;
      if (b.who === FIG.hero) played = b.pose;
    } else if (b.beat === "hit") {
      pass.shown(t);
      const f = scene?.figures.find((x) => x.id === b.who);
      const n = place(b.who);
      if (striker !== null) atRest.lands(striker);
      if (b.who === FIG.hero) {
        const { push, pitch, hold } = LURCH[sizeOf(b.amount)];
        const [from, engine] = [striker === null ? null : figure(striker), figure(FIG.engine)];
        const toward: 1 | -1 = from !== null && engine !== null && from.x < engine.x ? 1 : -1;
        const share = b.blocked ? BRACED : 1;
        // What her Block holds of it rings off the iron as it lands, and she is thrown by the rest as that breaks.
        const held = b.blocked ? b.amount : (b.held ?? 0);
        ride.strike(t + (held > 0 && !b.blocked ? TEARS_MS : 0), 0, toward * push * share, toward * pitch * share, hold * share);
        plates.struck(t, sizeOf(b.blocked ? held : b.amount + held), toward);
        if (held > 0 && engine !== null) rings(marks, t, () => Plates.on(figure(FIG.engine) ?? engine, 0), from === null ? Math.PI / 2 : Math.atan2(from.y - from.h / 2 - engine.y, from.x - engine.x), sizeOf(held), k);
      } else if (n !== null && n > 0) ride.strike(t, n, 0, -0.9 * DEG, 40);
      else if (f !== undefined && n === null) {
        atRest.minds(b.who, t);
        const slips = bearing.struck(b, f, t, { above: flies.fromAbove(b.who, t), pace: dur / beatTimings.hit(b, AT_NORMAL).dur, strides: gear.strideOf(f.art) !== null });
        const g = going;
        if (slips !== null && g !== null) throwsUp(marks, slips, f, stoodOn(f, g), k);
      }
    } else if (b.beat === "defeat") {
      bearing.falls(b.who);
      if (lamp.has(b.who)) return lamp.gives(t);
      // One she ran into is in pieces already.
      if (b.by !== undefined && !falls.has(b.who)) {
        const goes = t + (b.after ?? 0), row = figure(b.who)?.y ?? ground();
        falls.goes(b.who, arts.get(b.who) ?? "", goes, railNow());
        lost.lets(b.who, goes, row, view.right, () => travel.way * goesBy(row, { rail: running.rail, height: view.height, scale: k }), k);
        if (copies.of === b.who) copies.falling(goes);
        if (diner.of === b.who) diner.leaves(goes);
        if (afloat(arts.get(b.who) ?? "")) {
          river.grounds(goes, travel.way);
          // Her last bet goes to nobody.
          tips(b.who, t, goes + 170);
        }
      }
    } else if (b.beat === "arrive" && b.by !== undefined) {
      thrown.set(b.who, t);
      house.lands(b.who, t);
    }
    else if (b.beat === "guard" || b.beat === "heal") pass.shown(t);
    else if (b.beat === "status") {
      // Coal and a fitting's sign go over the whole page (thrown.tsx).
      if (inTheOpen(b.glyph)) return;
      pass.shown(t);
      if (place(b.who) !== null) return;
      if (b.who !== FIG.hero) bearing.gains(b.who, b.glyph, b.delta, () => inPlace(b.who), marks, k, () => {
        sounds(strongHeard(strong));
        strong = true;
      });
      const { who, glyph } = b;
      const carried = (): Point | null => {
        const f = scene?.figures.find((x) => x.id === who);
        return f !== undefined && bearing.waits(f) ? bearing.crown(f) : null;
      };
      if (b.delta > 0) signs.gained({ who, glyph, from: () => chest(who), to: () => signAt(who, glyph), carried }, t, k);
    } else if (b.beat === "card") {
      const flatcar = Number(/^lay:(\d+)$/.exec(b.to)?.[1] ?? Number.NaN);
      if (Number.isNaN(flatcar)) return;
      const who = FIG.car(flatcar);
      const lands = t + LAYS_MS;
      ride.dip(who, flatcar, lands, CARD_PRESSES);
      thud(marks, lands, () => inPlace(who), 2, k);
    }
  }

  /** The cues of a blow and of a carriage coming and going (beats.tsx), at `t`; false for any other. */
  function told(b: Extract<Beat, { readonly beat: "scenery" }>, t: number, dur: number): boolean {
    const { who } = b;
    if (who === undefined) return false;
    const k = scaleNow();
    if (b.cue.startsWith("shot:")) {
      const from = b.n === undefined || b.n === 0 ? FIG.hero : FIG.car(b.n);
      const car = scene?.figures.find((f) => f.id === from);
      const kind = from === FIG.hero ? played : car === undefined ? null : cardOn(car.art);
      const size = Number(b.cue.slice(5)) as Size;
      const nth = struck++;
      const flung = flungOf(kind, from === FIG.hero, nth);
      // It goes for him where the blow's star will stand on him (the shell's effects.ts, `landsOn`), as he will be drawn
      // then: one who leans far back in his saddle as he is hit is not where he sat. Off the ground as high as that is,
      // however he hops.
      // The blow throws him back, or into the page where the hurt drawing has no room before its edge, and it comes down
      // where that puts him: once he has been drawn struck, it goes by where he was last drawn.
      // Regression (a player's look, 2026-12-25): it flew to where he would be with all the room there is, and on one at
      // the page's edge it hopped some 100 px sideways as the blow landed.
      const struckOne = scene?.figures.find((f) => f.id === who);
      const { high } = CLASS[struckOne?.weight ?? "medium"];
      const up = nth === 0 ? high : nth % 2 === 1 ? 0.55 : 0.7;
      const at = (): Point => {
        const s = figure(who) ?? inPlace(who), foot = inPlace(who)?.y ?? s?.y;
        if (s === null || foot === undefined) return { x: 0, y: 0 };
        const was = drawnAt.get(who), lands = t + dur;
        return { x: (was !== undefined && was.t >= lands ? was.x : s.x + knocks(who, lands, size === 0)) + onBody(who, size === 0, up), y: foot - up * s.h };
      };
      const paint = kind === null ? undefined : KINDS[kind as keyof typeof KINDS]?.paint;
      const thrown: Throw | null = flung === null ? null : { flung, size, by: from, who, from: () => muzzle(from), to: at, starts: t, lands: t + dur, k: largeOn({ wide: view.right - view.left, high: view.height }, k), ...(paint === undefined ? {} : { ink: PAINT[paint] }) };
      const carriage = thrown?.flung.way === "hurls" && slung !== null ? slung.goes(t) : {};
      if (thrown?.flung.way === "hurls") slung = null;
      const flown = thrown !== null && flies.throws({ ...thrown, ...carriage });
      if (!flown) shoot(marks, { kind: crossesAs(kind), size, from: () => muzzle(from), to: () => met(who), lands: t + dur, k });
      return true;
    }
    const blow = /^(drives|throws):(\d)(?::(\w+))?$/.exec(b.cue);
    if (blow !== null) {
      const f = scene?.figures.find((x) => x.id === who);
      if (f === undefined) return true;
      const n = b.n ?? 0, first = blow[1] === "drives", at = figure(who);
      const flings = blow[3] as Fling | undefined;
      if (flings === "juggles") {
        show.throws(f, { lands: t + dur, size: Number(blow[2]) as Size, at: () => figure(who), to: () => loadOf(n === 0 ? FIG.hero : FIG.car(n)), k });
        return true;
      }
      if (flings === "weight" && first) show.tosses(f, t, t + dur - SHOT_MS, () => figure(who), k);
      const { on } = pot.goes(who, t + dur - SHOT_MS, t + dur + EMPTY_MS);
      drives.strikes(f, { chips: CHIP_INK[on], ...(flings === undefined ? {} : { flings }), lands: t + dur, pace: Math.min(1, dur / (first ? DRIVES_MS : AGAIN_MS)), first, size: Number(blow[2]) as Size, at: () => figure(who), hangs: () => lost.hangs(who), to: () => loadOf(n === 0 ? FIG.hero : FIG.car(n)), room: at === null ? 0 : f.faces === "right" ? at.x - at.w / 2 - view.left : view.right - at.x - at.w / 2, ahead: at === null || copies.of === who ? 0 : clearAhead(f, at), k });
      return true;
    }
    if (b.cue.startsWith("shade:")) {
      const n = b.n ?? 0;
      const on = n === 0 ? FIG.engine : FIG.car(n);
      const [light, dogs] = b.cue.slice("shade:".length).split(":").map(Number);
      lamp.strikes(t, t + dur, light as MoonLight, dogs ?? 1, () => figure(on) ?? inPlace(on));
      return true;
    }
    const at = figure(who);
    switch (b.cue) {
      case "hangs":
        lamp.catches(t);
        return true;
      case "lampOut":
        lamp.goesOut(t, dur);
        return true;
      case "next":
        pass.next(t, who, FIG.engine);
        return true;
      case "bows":
        bows.set(who, { at: t, ms: dur });
        return true;
      case "juggles":
      case "cures": {
        const f = scene?.figures.find((x) => x.id === who);
        if (f === undefined) return true;
        if (b.cue === "juggles") show.juggles(f, b.n ?? 1, t, () => figure(who), k);
        else show.cures(f, b.n ?? 1, t, t + dur, () => figure(who));
        return true;
      }
      case "heaves":
        house.heaves(who, t);
        return true;
      case "flies":
        house.flies(b.n === undefined ? null : inPlace(FIG.foe(b.n)), t);
        return true;
      case "rams": {
        const e = figure(FIG.engine);
        striker = who;
        // Her cowcatcher goes in at its near wall.
        if (at !== null && e !== null) falls.start(who, at.art, "run", t, railNow(), e.x - e.w / 2 - (at.x + 0.32 * at.w));
        return true;
      }
      case "couple": {
        const e = figure(FIG.engine);
        if (at === null || e === null) return true;
        const high = COMES_FROM * e.h;
        ride.drops(who, place(who) ?? 0, t, high);
        lost.couples(at, () => inPlace(who), high, t, k);
        return true;
      }
      // Her own bet, lost: it goes over off the rake onto her top deck.
      case "pays": {
        tips(who, t, t + dur);
        return true;
      }
      // She calls it off: she rakes it back over onto her deck, and sets down another once she has laughed.
      case "newGame": {
        const pace = dur / NEW_GAME_MS.all;
        tips(who, t, t + NEW_GAME_MS.rakes * pace, t + NEW_GAME_MS.sets * pace);
        return true;
      }
      case "bursts":
        if (at === null) return true;
        goesOff(marks, () => belly(who), 0.3 * at.h, t, k);
        ride.jolt(9);
        return true;
      case "cast":
        copies.cast(place(who) ?? 0, t, dur);
        return true;
      case "melts":
        copies.melts(place(who) ?? 0, t);
        return true;
      // Her own carriage's copy hits her: its share goes over to the cab with its number, and she is knocked by it.
      case "gives": {
        const { push, pitch, hold } = LURCH[sizeOf(b.n ?? 0)], pace = Math.min(1, dur / (b.ms ?? GIVES.each));
        copies.gives(place(who) ?? 0, t, pace, () => loadOf(FIG.hero));
        ride.strike(t + GIVES.lands * pace, 0, push, pitch, hold);
        return true;
      }
      case "recalls":
        copies.falling(t, b.ms === undefined ? 1 : Math.min(1, dur / b.ms));
        return true;
      case "serves":
        diner.serves(b.n ?? 1, t, t + dur, () => loadOf(FIG.hero));
        return true;
      case "comesBack": {
        const { points, drops } = DROPS_BACK_MS;
        if (diner.of === who) diner.dropsBack(t + (points / (points + drops)) * dur, t + dur, b.n ?? 1);
        return true;
      }
      case "leaves":
        if (diner.of === who) diner.leaves(t);
        return true;
      case "hollow":
        ride.kick(who, place(who) ?? 0, 9);
        thud(marks, t, () => inPlace(who), 2, k);
        return true;
      case "torn":
      case "slung":
      case "hooked":
        if (at === null) return true;
        ride.strike(t, place(who) ?? 0, 0, -1.6 * DEG, 50);
        ride.strike(t, (place(who) ?? 0) - 1, -TORN_PUSH, 0, 0);
        if (b.cue === "slung") slung = lost.slung(at, t, paintOn(at.art), k);
        if (b.cue === "torn" || (b.cue === "slung" && slung === null)) lost.torn(at, t, paintOn(at.art), () => travel.way * k, k);
        else if (b.cue === "hooked" && b.n !== undefined) {
          const { hold, off, there } = lost.hooked(FIG.foe(b.n), at, t, paintOn(at.art), ground(), k, Math.min(1, dur / HOOKED_MS));
          drives.holds(FIG.foe(b.n), off, there, hold);
        }
        return true;
      default:
        return false;
    }
  }
  /** The art of everyone the fight has stood, and who comes by a way of his own as soon as he is drawn, and since when (falls.ts). */
  const arts = new Map<FigureId, string>();
  const thrown = new Map<FigureId, number>();
  /** Whether somebody has grown stronger in this fight: it has been heard. */
  let strong = false;
  /** The layers of one drawn here while he goes. */
  const bared = new WeakSet<Container>();

  /** The cues whose drawing starts later than they land (game.ts `after`), by the train's clock. */
  let late: readonly { readonly at: number; readonly b: Beat }[] = [];

  return {
    back,
    front,
    place(s, v, at) {
      const was = running;
      const stood = scene;
      const first = scene === null;
      moving = at.moving;
      const now = first || !moving || snapped;
      const still = snapped;
      snapped = false;
      scene = s;
      view = v;
      running = s.scenery as unknown as Running;
      // Whoever comes into a fight sets out as its page comes, however long ago the last frame was drawn, or none yet.
      const opens = running.page === "fight" && (was.page !== "fight" || was.fight !== running.fight);
      if (opens) stage = at.t;
      travel.load(running.flatcars + 1);
      stageDrew();
      const seen = running.field === undefined ? null : (JSON.parse(running.field) as FieldSeen);
      const pictures = field.place(seen, !first && !field.on && moving);
      if (seen !== null) {
        if (!travel.arriving) travel.arrives(0, 0);
      } else if (travel.arriving) travel.lives();
      land.back.visible = land.front.visible = light.root.visible = seen === null;
      travel.fire(running.over === undefined, (seen === null && was.page !== running.page) || was.fight !== running.fight, now);
      travel.stand(running.stands === 1, now);
      // A fight is won: she comes to a stand beside what fell, and past the wreck of a boss and of the house before what was paid rolls in.
      if (running.stands === 1 && was.stands !== 1 && was.page === "fight" && !now) {
        const lies = { rail: running.rail, height: view.height, scale: running.engine / FULL_ENGINE, right: view.right };
        travel.pulls(falls.behind(lies), running.pays);
        falls.stands(lies, travel.toRest);
        says(HALTS_HEARD);
      }
      const down = s.figures.find((f) => f.kind === "down");
      let falling = false;
      if (down === undefined) fell = null;
      else if (fell?.who !== down.id) {
        falling = !now && figure(down.id) !== null;
        fell = { who: down.id, skid: null, rests: falling && travel.toRest > 0 ? null : travel.way };
      }
      const lain = downs.place(down?.lies === undefined ? null : down, falling, at.t);
      const engine = s.figures.find((f) => f.id === FIG.engine);
      const large = running.engine / FULL_ENGINE;
      trip.aim({ rail: running.rail, scale: large, land: running.land ?? large }, engineAt, engine === undefined ? null : { y: engine.feet.y, height: engine.height }, now || seen !== null);
      if (first) heat = running.heat;
      const aboard = running.page === "fight" ? aboardIn(running.aboard) : NOBODY;
      if (running.page !== "fight" || was.fight !== running.fight) {
        fires.clear();
        cows.clear();
        wide.settle();
        lost.clear();
        flies.clear();
        bearing.clear();
        atRest.clear();
        strong = false;
        arrival.clear();
        funnels.clear();
        falls.clear();
        copies.clear();
        diner.clear();
        house.clear();
        arts.clear();
        thrown.clear();
        drives.clear();
        show.clear();
        signs.clear();
        ropes.clear();
        lash.clear();
        river.clear();
        pot.clear();
        lamp.clear();
      }
      // What was gone on from is what came before the fight: whoever comes, comes into it all the same. Regression (a film,
      // 2026-12-24): opened by its address, the moon stood there as the map went, was gone as he spoke, and stood there again.
      const comes = moving && (!still || opens);
      const moon = lamp.place(running.page !== "fight" || running.moon === undefined ? null : (JSON.parse(running.moon) as LampUp), stage, !comes);
      if (running.page === "fight") for (const f of s.figures) arts.set(f.id, f.art);
      house.place(running.house === undefined ? null : (JSON.parse(running.house) as HouseUp), running.turn ?? 0, stage, now || running.page !== "fight");
      // Where she stands there at once his wreck is behind her too.
      if (running.stands === 1 && now) {
        falls.clear();
        copies.clear();
        diner.clear();
        river.clear();
      }
      falls.place(running.page === "fight" ? s.figures.filter((f) => !lamp.has(f.id)).map((f) => f.art) : []);
      const boat = running.page === "fight" ? s.figures.find((f) => f.rides === undefined && f.kind !== "down" && afloat(f.art)) : undefined;
      const sails = comes ? boat?.comes : undefined;
      river.place(boat === undefined ? null : { x: boat.feet.x, y: boat.feet.y, w: widthOf(boat), h: boat.height }, sails ?? null, stage);
      const chips = pot.place(running.pot === undefined ? {} : (JSON.parse(running.pot) as Pots), (!moving || still) && sails === undefined, stage + (sails ?? 0));
      const dines = running.dines === undefined ? undefined : s.figures.find((f) => f.id === running.dines);
      // The moon he walks into comes by itself.
      arrival.place(running.comes === undefined || running.moon !== undefined ? null : (running.comes as Comer), s.figures, v, stage, comes, dines === undefined ? 0 : Diner.before(widthOf(dines)));
      plates.place(running.page === "fight" ? (running.block ?? 0) : 0, stage, now || was.page !== "fight" || was.fight !== running.fight, ourEngine);
      lost.holds(running.hooked === undefined ? {} : (JSON.parse(running.hooked) as Readonly<Record<string, readonly string[]>>), !now);
      const stands = now || was.page !== "fight" || was.fight !== running.fight;
      const said = running.copies === undefined ? null : (JSON.parse(running.copies) as Copied);
      const caster = said === null ? undefined : s.figures.find((f) => f.id === said.who);
      const cast = copies.place(said, new Map(s.figures.flatMap((f) => (flatcarOfFigure(f.id) === null ? [] : [[flatcarOfFigure(f.id)!, f.art] as const]))), caster === undefined ? null : { x: caster.feet.x, y: caster.feet.y, w: widthOf(caster), h: caster.height }, stage, stands || (running.turn ?? 0) < (was.turn ?? 0));
      const served = diner.place(dines?.id ?? null, dines === undefined ? null : { id: dines.id, art: dines.art, x: dines.feet.x, y: dines.feet.y, w: widthOf(dines), h: dines.height, turn: 0 }, stands);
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
      const vehicles = s.figures.filter((x) => place(x.id) !== null).map((x) => (running.page === "fight" && flatcarOfFigure(x.id) !== null ? lost.readies(x.art) : outlines.load(x.art)));
      const wanted = aboard.loads.length > 0 || aboard.cab > 0 ? [cows.ready, ...vehicles] : [];
      // The carriages of the cards laid: each is on the page the moment its card couples.
      for (const art of running.laid?.split(" ") ?? []) void lost.readies(art);
      flies.readies((running.deck?.split(" ") ?? []).flatMap(thrownBy));
      return [...chips, ...land.place(running.place, running.page === "fight" ? running.named : undefined), ...heaven.place(running.night === undefined ? null : (JSON.parse(running.night) as Night), now), ...wanted, ...cast, ...served, ...pictures, ...moon, ...lain];
    },
    covers: () => (field.on ? field.ready : land.ready()),
    beat(b: Beat, t: number, dur: number) {
      if (!moving) {
        if (b.beat !== "defeat") return;
        if (lamp.has(b.who)) return lamp.gives(Number.NEGATIVE_INFINITY);
        falls.lies(b.who, arts.get(b.who) ?? "", running.rail);
        if (copies.of === b.who) copies.falling(Number.NEGATIVE_INFINITY);
        if (afloat(arts.get(b.who) ?? "")) river.grounds(Number.NEGATIVE_INFINITY, travel.way);
        if (diner.of === b.who) diner.leaves(Number.NEGATIVE_INFINITY);
        return;
      }
      if (b.beat !== "scenery") return felt(b, t, dur);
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
      } else if (told(b, t, dur)) return;
      else if (b.cue === "pass") {
        pass.start(t, FIG.engine);
        house.passes(b.n ?? 1, running.turn ?? 0);
      } else if (b.cue === "car" && b.who !== undefined) {
        house.car();
        travel.car();
        pass.car(t, b.who, dur);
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
      pass.ran(stage);
      ride.still();
      marks.clear();
      lost.stop();
      flies.clear();
      copies.snap();
      diner.snap();
      bearing.clear();
      atRest.snap();
      arrival.clear();
      falls.snap();
      downs.snap();
      if (fell !== null && fell.rests === null) (fell.skid ??= new Skid(0)).snap();
      lamp.snap();
      river.snap();
      house.snap();
      thrown.clear();
      drives.clear();
      show.clear();
      signs.clear();
      ropes.clear();
      lash.clear();
      fires.settle();
      cows.settle();
      wide.settle();
      unload.clear();
    },
    frame(f: SceneryFrame) {
      if (scene === null) return;
      moving = f.moving;
      const staged = f.t - stage;
      stage = f.t;
      ({ where, knocks, struck: onBody } = f);
      if (moving) {
        const { hard, stands } = travel;
        // Into the last field she comes from past the page's right side.
        if (field.setsOff()) {
          const engine = scene.figures.find((x) => x.id === FIG.engine);
          const nose = engine === undefined ? 0 : engine.feet.x - widthOf(engine) / 2;
          travel.arrives((view.right - nose) / scaleNow(), ROLLS.ms * field.speed);
        }
        // Where the page's own picture of her train still lies over it, the train stands as that shows it, and then pulls out.
        const waits = itStands() && running.page !== "run" && running.page !== "fight";
        if (waits) travel.waits();
        else if (travel.setOff()) {
          const e = figure(FIG.engine);
          if (e !== null) smoke.burst("whistle", e);
        }
        // The stage's time runs from before its first frame.
        travel.step(f.dt, Math.max(f.dt, Math.min(200, staged)), arrival.step(travel.clock, f.dt, staged < f.t ? staged : f.dt));
        // The cars run up on each other as she stands, and what steam she had goes out of her.
        if (!stands && travel.stands) {
          ride.jolt(6);
          const e = figure(FIG.engine);
          if (e !== null) smoke.burst("sigh", e);
        }
        const due = late.filter((x) => x.at <= travel.clock);
        late = late.filter((x) => x.at > travel.clock);
        for (const x of due) this.beat(x.b, stage, 0);
        // As a highball lets go, the cars run up on each other, front to back.
        if (hard && !travel.hard) ride.jolt(7);
        if (arrival.heaved(stage)) ride.jolt(5, running.flatcars + 1);
        for (const n of lamp.landed(stage - staged, stage)) ride.jolt(6, n);
        if (falls.jolted(stage) > 0) ride.jolt(6, running.flatcars + 1);
        if (house.jolts(stage, figure, scaleNow())) ride.jolt(6);
        plates.frame(stage, ourEngine);
        ride.step(stage);
        bearing.frame(travel.stride, stage, foes().filter((x) => !lamp.has(x.id) && gaitOf(x.art) !== null));
        ride.boards(scene.figures);
        // Those who stand on the line; one aboard has left his car.
        const stand = foes();
        atRest.stand(stand);
        const over = atRest.clanks(travel.way, stage, stand);
        for (const who of over) sounds(jointOn(who, stand.length));
        heat += (running.heat - heat) * (1 - Math.exp(-f.dt / 260));
      } else heat = running.heat;
      engineAt = f.where(FIG.engine);
      const large = running.engine / FULL_ENGINE;
      const { rail, scale, land: drawn } = moving ? trip.value(engineAt) : { rail: running.rail, scale: large, land: running.land ?? large };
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
        rolls: moving ? Math.min(1, Math.abs(travel.pace)) : running.stands === 1 ? 0 : 1,
        idles: moving && travel.idles,
        rush: moving ? travel.rush : 0,
        breath: running.over === undefined && running.field === undefined && (moving || running.out === undefined) ? 1 : moving ? travel.breath : 0,
        low: running.low !== undefined,
        out: running.out !== undefined,
        falls: falls.on,
        unlaid: moving ? (falls.rolls(stage, view.right)?.left ?? 0) : 0,
        shore: running.page === "fight" ? river.shore : 0,
        dark: Math.max(falls.dark, lamp.dusk(stage)),
        scale,
        rail,
        view,
        page: running.page,
        built: running.built === 1,
        act: running.act as 1 | 2 | 3,
        heat,
        fire: 1 - Math.exp(-heat / 11.5),
        night,
        engine: all.find((s) => s.id === FIG.engine) ?? { id: FIG.engine, art: "engine", x: view.left + running.engine / 2, y: running.rail, w: running.engine, h: running.engine / 3.1, turn: 0 },
        standing: all,
      };
      landWay = moving ? landWay + ((going.way - wayWas) * going.scale) / drawn : 0;
      wayWas = going.way;
      land.draw(drawn === going.scale && landWay === going.way ? going : { ...going, scale: drawn, way: landWay, speed: (going.speed * going.scale) / drawn });
      const boat = all.find((s) => s.art !== "" && afloat(s.art) && !falls.has(s.id)) ?? null;
      river.draw(going, boat, stage);
      heaven.draw(going);
      lamp.draw(going, stage);
      under.draw(going, (id) => place(id) !== null || isBoard(id));
      gear.draw(going);
      pass.draw(going, stage);
      night = Math.max(fires.draw(going, light), wide.draw(going, light));
      cows.draw(going, (card) => fires.hotOf(card));
      light.draw(going, night);
      // He stands in the sky: nothing of the ground's is stirred up under him.
      smoke.draw(running.moon === undefined ? going : { ...going, standing: going.standing.filter((s) => !lamp.has(s.id)) });
      arrival.draw(going, view.height, stage, boat);
      funnels.draw(going, boat, boat !== null && arrival.clouds(boat.id, stage));
      falls.draw(going, stage);
      copies.draw(going, stage, copies.of === null ? null : figure(copies.of), copies.of !== null && moving && arrival.comes(copies.of, stage));
      diner.draw(going, stage, diner.of === null ? null : figure(diner.of));
      house.draw(going, stage, all.find((s) => isHouse(s.art) && !falls.has(s.id)) ?? null);
      lost.draw(stage, moving);
      flies.draw(stage, moving);
      marks.draw(stage, moving);
      signs.draw(stage, moving);
      ropes.clean();
      lash.clean();
      unload.draw(going);
      if (field.on) {
        if (!moving) field.setsOff();
        field.draw(moving ? travel.arrived : 0, travel.clock, moving, (n) => {
          const f = scene!.figures.find((x) => place(x.id) === n);
          const at = f === undefined ? undefined : all.find((s) => s.id === f.id);
          return f === undefined || at === undefined ? { dx: 0, dy: 0 } : { dx: at.x - f.feet.x, dy: at.y - f.feet.y };
        });
      }
    },
    carry(who) {
      const pushed = falls.pushed(who, stage);
      if (pushed !== null) return { ...STILL, dx: pushed, past: true };
      const f = scene?.figures.find((x) => x.id === who);
      return f === undefined ? null : carryOf(f);
    },
    dress(who, at, layer) {
      drawnIn(who, at.pose);
      if (going === null) return false;
      let on = layers.get(layer);
      if (on === undefined) {
        on = { burned: layer.addChild(new Container()), gear: layer.addChild(new Container()), plates: layer.addChild(new Container()), flames: layer.addChild(new Container()), herd: layer.addChild(new Container()), load: layer.addChild(new Container()), pot: layer.addChild(new Container()) };
        layers.set(layer, on);
      }
      inPainting(at, on.gear);
      // One who has come aboard has left his handcar on the line, and nothing runs on one that lies.
      const figure = scene?.figures.find((x) => x.id === who);
      const aboard = figure?.rides !== undefined || figure?.kind === "down";
      if (aboard) on.gear.visible = false;
      const root = layer.parent?.parent;
      // He in the moon is a shadow there (lamp.ts).
      if (lamp.has(who)) {
        if (root) lamp.seen(at.pose, root.x, root.y, root.rotation);
        return "away";
      }
      const stands = going.standing.find((s) => s.id === who);
      const lift = root && stands ? Math.max(0, stands.y - root.y - bearing.lane(who)) : 0;
      const man = root ? { x: root.x, y: root.y, feet: layer.pivot.x, struck: bearing.scratched(who), lift } : undefined;
      if (place(who) === null && root) {
        falls.seen(who, root.x, root.y, root.rotation, layer.scale.x);
        if (figure?.kind === "down") downs.draw(figure, root, layer, at, where(who)?.y ?? root.y, fell?.skid ?? null, stage, moving);
        const since = thrown.get(who);
        if (since !== undefined && moving) falls.start(who, at.art, "comes", since, railNow());
        thrown.delete(who);
      }
      // Whoever beat her has gone on by the time the page leaves him out.
      const goes = falls.has(who) || (travel.dying && figure === undefined && place(who) === null);
      if (goes || bared.has(layer)) {
        for (const c of Object.values(on)) c.visible = !goes;
        if (goes) bared.add(layer);
        else bared.delete(layer);
      }
      if (goes) {
        // The car he stands on goes with him, and comes after him where he was thrown.
        if (man !== undefined && falls.has(who) && !falls.offHers(who)) gear.dress(who, { ...at, pose: "hit" }, on.gear, going, false, { ...man, behind: falls.rolls(stage, view.right)?.px ?? 0 });
        on.gear.visible = false;
        return "away";
      }
      if (figure !== undefined && man !== undefined) ride.aboard(figure, man);
      if (stands !== undefined && !aboard) atRest.drawn(who, at.pose, lift / stands.h);
      // Its legs go by its own steps, and its wheels by what of the rail it has run itself.
      const steps = bearing.stepsOf(who), behind = gaitOf(at.art) === "wheels" ? bearing.behind(who) : 0;
      const whole = !aboard && gear.dress(who, at, on.gear, steps === 0 && behind === 0 ? going : { ...going, stride: going.stride + steps, way: going.way - behind / going.scale }, turnsAbout(art, at.art, at.pose, figure?.faces) !== (at.pose === "idle" && atRest.about(who)), man, ropes.loop(who, stage), bearing.trips(who, stage));
      const row = whole ? gear.strideOf(at.art) : null;
      if (row !== null) ropes.draw(who, stage, on.gear, at.pose, row);
      if (lashes(at.art)) lash.draw(who, stage, layer, at, turnsAbout(art, at.art, at.pose, figure?.faces));
      fires.dress(who, at.art, at.pose, on.burned, on.flames, layer.pivot);
      wide.dress(who, FIG.engine, at.art, on.burned, layer.pivot);
      cows.dress(who, on.herd, layer.pivot);
      if (who === FIG.engine) {
        inPainting(at, on.plates);
        plates.dress(on.plates, stage, moving);
      }
      lost.dress(who, at, on.load, stage, moving, travel.clock);
      if (afloat(at.art)) pot.dress(who, at, on.pot, stage, moving);
      if (place(who) === null && man !== undefined) {
        bearing.saw(who, man.x, man.y, travel.ahead * scaleNow());
        if (moving && figure !== undefined && !aboard && bearing.comesDown(figure, lift, stage, gear.strideOf(at.art) !== null)) {
          const on = comesDownOn(figure.art.replace(/^enemy\//, ""));
          if (on !== null) sounds(on);
          atRest.minds(who, stage);
          // Behind another there is nothing of it to be seen.
          if (bearing.lane(who) < 0.1 * figure.height) comesDown(marks, stage, figure, stoodOn(figure, going), scaleNow());
        }
      }
      if (man !== undefined) drawnAt.set(who, { x: man.x, t: stage });
      return whole;
    },
    camera: () => camera,
    destroy() {
      // Whoever lets it go may do so twice: a stage that was to go before it had started, and the page that goes after it.
      if (gone) return;
      gone = true;
      land.destroy();
      heaven.destroy();
      gear.destroy();
      smoke.destroy();
      fires.destroy();
      cows.destroy();
      outlines.destroy();
      pot.destroy();
      wide.destroy();
      kit.destroy();
      light.destroy();
      atlas.destroy();
      under.destroy();
      pass.destroy();
      arrival.destroy();
      funnels.destroy();
      falls.destroy();
      downs.destroy();
      lamp.destroy();
      river.back.destroy();
      river.front.destroy();
      lost.destroy();
      flies.destroy();
      copies.destroy();
      diner.destroy();
      field.destroy();
      aloft.destroy();
      marks.root.destroy({ children: true });
      signs.destroy();
      ropes.destroy();
      lash.destroy();
      unload.destroy();
      back.destroy({ children: true });
      front.destroy({ children: true });
    },
  };
};
