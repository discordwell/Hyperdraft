// Mothlight's own stage: the shell's figure motion (stage/driver.ts) played in the night of night.ts, lit by the state of
// the fight. It is one stage from the title to the end of a run (art.tsx `stage.pages`): behind an open page Pip stands
// on the same water, and goes to its place there from where the page before left it; under a page that covers it, it
// rests. Where a screen has no graphics for it, the shell's painted stage takes its place in a fight.

import { useLayoutEffect, useRef, useState } from "react";
import type { EnemyId } from "../../../../packages/core/src/index.ts";
import type { Friend } from "../../content/road.ts";
import { stageGaveUp, unavailable } from "../../../../packages/shell/src/cinema/available.ts";
import type { StageCue, StageFigure, StageProbe, StageProps } from "../../../../packages/shell/src/game.ts";
import { StandardStage } from "../../../../packages/shell/src/stage/Stage.tsx";
import type { DirectorEnv, Rig } from "../../../../packages/shell/src/stage/director.ts";
import { StageDriver } from "../../../../packages/shell/src/stage/driver.ts";
import { frameEnd } from "../../../../packages/shell/src/stage/frame-end.ts";
import { graphicsOf } from "../../../../packages/shell/src/stage/graphics.ts";
import { levelOf } from "../../../../packages/shell/src/stage/level.ts";
import { designRect } from "../../../../packages/shell/src/ui/drag.ts";
import { makeCalm } from "../phone/calm.ts";
import { placeOf } from "./foes.ts";
import type { Tell, Tells } from "./foes/kit.ts";
import { flareAt } from "./foes/kit.ts";
import { makeFray } from "./fray.ts";
import { makeGoesOn } from "./goes-on.ts";
import { holds } from "./held.ts";
import { comingAfter } from "./heirs.ts";
import { makeWares } from "./wares.ts";
import { drewPlaces, drewSea, placeDrawn, standsHome, tookUp } from "../drawn.ts";
import { FELT_MS, SINK_MS } from "../fell.ts";
import { BURIED_MS, TAKEN_MS } from "../pace.ts";
import type { Stands } from "../passages.ts";
import { clearSpoils, fetchSpoils, lampSays, throwSpoils } from "../spoils.ts";
import { fliesTo, givenOver, opens, seaSays } from "../passages.ts";
import type { Marks } from "../road/marks.ts";
import { marksSaid } from "../road/marks.ts";
import { onStall } from "../stall.ts";
import { onTouch, tellCompany } from "../company.ts";
import { Drift } from "./drift.ts";
import type { Aims, Does, Mood } from "./light.ts";
import { holdOf } from "./heft.ts";
import { AHEAD, AT, CATCHES, COMPANY, DEED, DOES, HOLDS, PACE, PAGE, PAID, PLACES, WARES, WARMED, addsOf, aimsOf, beaconAt, bringsOf, ebbsOf, eclipseOf, say, struckOf } from "./light.ts";
import type { Kind } from "./numbers.ts";
import { makeNumbers } from "./numbers.ts";
import type { Place } from "./places.ts";
import { PASSAGE, isPlace, wayAt } from "./places.ts";
import { HUSH_MS, TORN_MS, makeQuake } from "./quake.ts";
import { COMES, makeRises, fromTheSea } from "./rise.ts";
import type { Said } from "./scenes/stay.ts";
import { makeStay } from "./scenes/stay.ts";
import type { Lights, Stand } from "./show.ts";
import { makeShow } from "./show.ts";
import { makeSigns } from "./signs.ts";
import { frays, makeSilk } from "./silk.ts";
import { STILL, makeSway, pressed, sends, strikes, thrown } from "./sway.ts";

/** How close the one who strikes and the one struck come, from middle to middle, in heights of both. */
const NEAR = 0.34;
/** How much of its width a figure keeps inside the stage's edge, in heights of its own, however hard it is thrown: a foe, and Pip with his wings out, who went half out of the picture (from film, 2026-12-24). */
const EDGE = 0.46, WINGS = 0.68;
/** How long the last picture of an open page takes to go once a fight stands in its place, in ms. */
const GONE_MS = 520;
/** Lays what `of` shows now over it, under `under`, and lets it go: opened by Pip's light where he `flies`. In the task it was drawn in, or there is nothing to copy. */
function goesOver(of: HTMLCanvasElement, under: HTMLElement, flies: boolean) {
  const copy = document.createElement("canvas"), pen = copy.getContext("2d");
  [copy.width, copy.height] = [of.width, of.height];
  if (pen === null || typeof copy.animate !== "function") return;
  pen.drawImage(of, 0, 0);
  Object.assign(copy.style, { position: "absolute", inset: "0", width: "100%", height: "100%" });
  under.before(copy);
  const gone = () => copy.remove();
  if (flies) void Promise.allSettled(opens(copy, 1).map((a) => a.finished)).then(gone);
  else copy.animate([{ opacity: 1 }, { opacity: 0 }], { duration: GONE_MS, easing: "ease-in-out", fill: "forwards" }).finished.then(gone, gone);
}

/** One unit of a figure's model, and how far over its feet the model's middle stands, as shares of its height. */
const UNIT = 0.92, MIDDLE = 0.53;

const NEVER = -1e9;
/** How long the light is on its way back as a run is begun after a lost one. */
const RELIT_MS = 900;
/** How long the coast is on its way from one stop to the next. */
const COASTS_MS = 3200;
const HERO = "hero";
/** How long a sign is seen before it is a mark on the plate, in ms. */
const SIGN_MS = 300;
/** How long a light is on its way to the foe who pulls at it. */
export const EBBS_MS = 620;
/** The last page of a run won: when all of it has come in at the plain speed (scenes/end.ts), and how long a press leaves it for that. */
const HOME_MS = 9500, HURRIES_MS = 700;
/** How much of the picture that page leaves free, from its top. */
const FREE = { desk: 0.5, phone: 0.39 } as const;
/** How long a page that covers the sea takes to come over it (skin/pages.ts). */
const COVERS_MS = 700;
/** Over a place of the page's own it goes on longer: he sleeps there, or sews, before the next page has come over him. */
const STAYS_MS = 2100;
/** A status's stamp stands on ink of its own: it is read over fire, foam and the lantern alike. So does a number the shell draws, where nothing moves or no sea is drawn. */
const crossingStyle = `[data-region=fx] [data-fx=pop] span{font-size:38px!important;letter-spacing:2px;color:#fff6dc;-webkit-text-stroke:9px #04101e;paint-order:stroke fill}
      [data-region=fx] [data-fx=stamp]{color:#fff6dc;filter:drop-shadow(0 0 2px #04101e) drop-shadow(0 0 3px #04101e) drop-shadow(0 0 7px #04101e)}`;
/** The numbers are the sea's own (numbers.ts), but for those that stand still with motion off; so are the signs of what lasts (signs.ts). */
const ownNumbers = "[data-region=fx] :is([data-fx=pop]:not([data-fx-still]), [data-fx=stamp]){display:none!important}";
/** A number's size on this screen beside the desk's: the desk's box is drawn larger than its design on the screens it is judged on, a phone's as it is. */
const NUMBER_K = { desk: 1 / 1.2, phone: 0.6 } as const;
/** How far the light goes down as the sea holds its breath. */
const QUIET = 0.45;

/**
 * How much of its full resolution the sea is drawn at: all of it, and a fifth less each time a machine is seen to miss
 * frames by drawing it. A screen that shows 30 a second whatever is drawn misses none, so a few frames are left bare
 * (`unsure`) before a slow one is blamed on the drawing. `drew`: the frame `gap` ms long had a drawing in it.
 */
function makePace() {
  let share = 1, busy = 16, idle = 16, since = 0, bare = 0;
  const slow = () => since >= 90 && busy > 21 && share > 0.6;
  return {
    share: () => share,
    unsure: () => slow() && bare < 12,
    seen(gap: number, drew: boolean) {
      if (gap <= 0 || gap > 250) return;
      since++;
      if (drew) busy += (gap - busy) * 0.06;
      else {
        idle = bare === 0 ? gap : idle + (gap - idle) * 0.15;
        bare++;
      }
      if (!slow() || bare < 12 || busy < idle * 1.3) return;
      share *= 0.8;
      busy = 16;
      since = bare = 0;
    },
  };
}

/** The light over a fight's course: the scene's numbers, each eased, and the moments cues bring. */
function makeWeather(first: Mood) {
  const flame = new Drift(first.flame), caught = new Drift(first.energy === CATCHES ? 1 : 0), alive = new Drift(first.alive), dark = new Drift(0), cover = new Drift(eclipseOf(first.act, first.tier, first.near)), near = new Drift(first.near);
  let mood = first, come = false, caughtAt = NEVER, keptAt = NEVER, beaconFrom = NEVER, given = false;
  return {
    mood: () => mood,
    set(t: number, next: Mood, still: boolean) {
      const lit = next.energy === CATCHES, catches = lit && mood.energy !== CATCHES;
      flame.send(t, next.flame, still ? 0 : 420);
      caught.send(t, lit ? 1 : 0, still ? 0 : lit ? 180 : 260);
      cover.send(t, eclipseOf(next.act, next.tier, next.near), still || next.page === PAGE.covered ? 0 : 900);
      // The coast is seen to come nearer as Pip comes to the next stop, or to stay behind as a run sets out.
      near.send(t, next.near, still ? 0 : COASTS_MS);
      if (catches && !still) caughtAt = t;
      if (next.waiting !== mood.waiting) come = false;
      mood = next;
    },
    /** Nothing is under way: the lantern and the beacon are as `next` says, whatever a cue told before. A beacon seen to be lit goes on being lit behind the page after. */
    stand(t: number, next: Mood) {
      keptAt = NEVER;
      if (next.beacon === 0) beaconFrom = NEVER;
      else if (beaconFrom === NEVER) { beaconFrom = t - 9999; given = false; }
      // The next run begins on the sea the last one was lost on: the light comes back over it.
      const back = next.page === PAGE.open && next.dark < dark.to ? RELIT_MS : 0;
      alive.send(t, next.alive, back);
      dark.send(t, next.dark, back);
    },
    cue(t: number, pose: string, still: boolean) {
      if (pose === say.kept) keptAt = t;
      if (pose === say.spent || pose === say.lost) alive.send(t + (still ? 0 : 160), 0, still ? 0 : 420);
      if (pose === say.lost) dark.send(t, 1, still ? 0 : 900);
      if (pose === say.beacon || pose === say.given) { beaconFrom = still ? t - 9999 : t; given = pose === say.given; }
      if (pose.startsWith("later:")) come = true;
    },
    lights(t: number, time: number): Lights {
      const beacon = beaconFrom === NEVER ? beaconAt(0) : beaconAt(t - beaconFrom);
      const gutter = alive.still(t) ? 1 : 0.55 + 0.45 * Math.sin(t * 0.09) * Math.sin(t * 0.031);
      return {
        time, flame: flame.at(t), caught: caught.at(t) * alive.at(t), catching: t - caughtAt < 1500 ? t - caughtAt : -1, alive: alive.at(t) * gutter,
        afloat: mood.lit + (keptAt === NEVER ? 0 : 1), newest: keptAt === NEVER ? 1 : Math.min(1, Math.max(0, (t - keptAt) / 420)), given: given && beaconFrom !== NEVER ? t - beaconFrom : -1, waiting: come ? 0 : mood.waiting,
        cover: cover.at(t) * (1 - beacon.beam), near: near.at(t), church: mood.church ?? 0, beacon, dark: dark.at(t),
      };
    },
    /** Something of it still moving at `t`. */
    moving: (t: number) => !flame.still(t) || !caught.still(t) || !alive.still(t) || !dark.still(t) || !cover.still(t) || !near.still(t) || t - caughtAt < 1500 || t - keptAt < 500 || t - beaconFrom < 4200,
  };
}

/** What each foe's body is told (tells.ts), every number on its way to where it was sent, by the figure's id. */
function makeTold() {
  const figures = new Map<string, { readonly numbers: Map<Tell, Drift>; fedAt: number; bracedAt: number; gapes: readonly [from: number, until: number]; holds: { readonly said: number; readonly own: number | null } }>();
  return {
    /** `came`: it joined a fight under way, so it is seen to get up. */
    set(t: number, id: string, now: Tells, still: boolean, came: boolean) {
      let f = figures.get(id);
      // What it was seen to swallow or give up stands until the page says as much.
      const kept = now.thief !== undefined ? "thief" : now.buries !== undefined ? "buries" : "belly", said = now[kept] ?? 0, own = f?.holds.said === said && !still ? f.holds.own : null, next = own === null ? now : { ...now, [kept]: own };
      if (f !== undefined) f.holds = { said, own };
      if (f === undefined) {
        figures.set(id, (f = { numbers: new Map((Object.keys(next) as Tell[]).map((k) => [k, new Drift(next[k]!)])), fedAt: NEVER, bracedAt: NEVER, gapes: [NEVER, NEVER], holds: { said, own } }));
        const fresh = new Drift(came && !still ? 1 : 0);
        fresh.send(t + 200, 0, 1300);
        f.numbers.set("fresh", fresh);
        return;
      }
      if (!still && (next.health ?? 0) > (f.numbers.get("health")?.to ?? 1)) f.fedAt = t;
      if (!still && (next.block ?? 0) > (f.numbers.get("block")?.to ?? 0)) f.bracedAt = t;
      for (const k of Object.keys(next) as Tell[]) if (!f.numbers.has(k)) f.numbers.set(k, new Drift(0));
      for (const [k, n] of f.numbers) if (k !== "fresh") n.send(t, next[k] ?? 0, still ? 0 : k === "health" ? 220 : k === "worn" ? 640 : k === "wave" || k === "tide" || k === "aloft" ? 820 : 380);
    },
    /** Its mouth opens at `t`: `n` more go down it, or all it holds come up. */
    gapes(t: number, id: string, n: number | "up") {
      const f = figures.get(id), had = f?.numbers.get("belly") ?? (n === "up" ? f?.numbers.get("buries") : undefined);
      if (f === undefined || had === undefined || f.numbers.has("thief")) return;
      const down = n !== "up", late = down ? 520 : 60;
      f.holds = { ...f.holds, own: down ? had.to + n : 0 };
      had.send(t + late, f.holds.own!, 420);
      f.gapes = [t < f.gapes[1] ? f.gapes[0] : t, t + (down ? 560 + 110 * n : 620)];
    },
    /** From `t` on it has one more card in its beak, or puts it under the earth. */
    takes(t: number, id: string) {
      const f = figures.get(id), digs = f?.numbers.get("buries"), had = digs ?? f?.numbers.get("thief");
      if (f === undefined || had === undefined) return;
      f.holds = { ...f.holds, own: had.to + 1 };
      had.send(t, f.holds.own!, digs === undefined ? 60 : BURIED_MS);
    },
    keep(ids: ReadonlySet<string>) { for (const id of figures.keys()) if (!ids.has(id)) figures.delete(id); },
    /** `fell`: when it was felled, if it was. */
    at(t: number, id: string, fell: number | undefined): Tells {
      const f = figures.get(id);
      if (f === undefined) return {};
      const fed = t - f.fedAt, braced = t - f.bracedAt;
      return {
        ...Object.fromEntries([...f.numbers].map(([k, n]) => [k, n.at(t)])),
        fed: fed < 0 || fed > 3200 ? 0 : Math.min(1, fed / 350, (3200 - fed) / 900),
        braced: braced < 0 || braced > 720 ? 0 : Math.min(1, braced / 90, (720 - braced) / 170),
        gapes: Math.min(1, Math.max(0, (t - f.gapes[0]) / 180)) * Math.min(1, Math.max(0, (f.gapes[1] + 160 - t) / 160)),
        fallen: fell === undefined ? 0 : Math.min(1, Math.max(0, (t - fell) / 260)),
      };
    },
  };
}

const PLAIN: Mood = { page: PAGE.fight, beacon: 0, alive: 1, dark: 0, act: 1, tier: 0, flame: 0, energy: -1, lit: 0, beacons: 0, waiting: 0, near: 1 };

/** How long Pip takes from its place on one page to its place on the next, and to turn round on the way. */
const GOES_MS = 760, TURNS_MS = 260;
/** Flat as he is, he never turns quite edge on: he was gone for some frames of it (filmed 2026-12-23). */
const EDGEWISE = 0.3;
const turned = (face: number): number => (face < 0 ? -1 : 1) * (EDGEWISE + (1 - EDGEWISE) * Math.abs(face));

/** Where Pip stands on the page. From another page it goes there; anywhere else it is simply there. */
function makeHome() {
  const x = new Drift(0), feet = new Drift(0), height = new Drift(1), face = new Drift(1);
  let stood = false;
  return {
    /** He comes from there: off the page before. */
    from(t: number, { x: at, y, height: high, faces }: { readonly x: number; readonly y: number; readonly height: number; readonly faces: 1 | -1 }) {
      for (const [d, to] of [[x, at], [feet, y], [height, high], [face, faces]] as const) d.send(t, to, 0);
      stood = true;
    },
    set(t: number, f: StageFigure, goes: number) {
      const ms = stood ? goes : 0, to = f.faces === "right" ? 1 : -1;
      x.send(t, f.feet.x, ms);
      feet.send(t, f.feet.y, ms);
      height.send(t, f.height, ms);
      face.send(t + (ms === 0 || to === face.to ? 0 : 120), to, ms === 0 ? 0 : TURNS_MS);
      stood = true;
    },
    at: (t: number) => ({ x: x.at(t), feet: feet.at(t), height: height.at(t), face: turned(face.at(t)) }),
    moving: (t: number) => !x.still(t) || !feet.still(t) || !height.still(t) || !face.still(t),
  };
}

/** What Pip does in his place, as he does it on the way to another. The stage has a figure of another height grow to it (`grows`); here his height goes with him, so that is taken out of it. */
const onHisWay = <P extends { readonly x: number; readonly y: number; readonly sx: number; readonly sy: number }>(said: P, at: { readonly x: number; readonly feet: number }, grows: number): P => ({ ...said, x: at.x, y: at.feet, sx: said.sx / grows, sy: said.sy / grows });

/** Where the fight goes on, and the way there when that changes in the middle of it. */
function makePassage() {
  let place: Place | null = null, from: Place | null = null, since = NEVER;
  const way = (t: number): number => wayAt(t - since, place !== null);
  return {
    go(t: number, to: Place | null) { if (to !== place) [from, place, since] = [place, to, t]; },
    /** It is there: a way to it already under way is gone to its end, unless `still`. */
    settle(to: Place | null, still: boolean) { if (still || to !== place) [from, place, since] = [to, to, NEVER]; },
    at(t: number): NonNullable<Lights["within"]> | null {
      const of = place ?? from;
      return of === null || (place === null && way(t) <= 0) ? null : { place: of, way: way(t) };
    },
    to: () => place,
    moving: (t: number) => t - since < PASSAGE.wait + PASSAGE.ms,
  };
}

type Casting = Pick<StageProps, "clock" | "table"> & { readonly replay: ConstructorParameters<typeof StageDriver>[1] } & Required<Pick<DirectorEnv, "plays" | "drawn">>;
/**
 * Those who stand on the stage: as a fight begins they come in from their own sides, and in one gone on with they are there.
 * On an open page Pip is there from its first frame, and so he is where he `flies` to a fight from the page before.
 */
function makeCast({ clock, replay, table, plays, drawn }: Casting, page: number, flies: boolean): StageDriver {
  const made = new StageDriver(clock, replay, {
    // A keeper walks in from nowhere: it comes up where it stands.
    poses: table.poses, looks: (art) => (fromTheSea(art) || (flies && art === HERO) ? { ...table.looks(art), enters: "stands" } : table.looks(art)), pictured: () => true, plays, drawn,
  });
  made.director.enters = page === PAGE.fight && replay.progress() !== null;
  return made;
}

export function Crossing(props: StageProps) {
  const latest = useRef(props);
  latest.current = props;
  const canvas = useRef<HTMLCanvasElement>(null), over = useRef<HTMLDivElement>(null);
  const [failed, fail] = useState(unavailable);
  const update = useRef<() => void>(() => {});
  const { rect, backdrop } = props.scene;
  useLayoutEffect(() => {
    const surface = canvas.current, host = over.current;
    if (failed || surface === null || host === null) return;
    const { clock, replay, table } = latest.current;
    const stay = makeStay();
    /** The places that can be stood in. */
    let here: readonly Place[] = [];
    /** The page's own place, once it can be stood in. */
    const saidNow = (): Said | null => {
      const { [AT]: at, [DOES]: does, [WARMED]: warmed, [DEED]: deed, [PACE]: pace } = latest.current.scene.scenery ?? {};
      return typeof at !== "string" || !isPlace(at) || (!here.includes(at) && latest.current.frozen !== true) ? null : { place: at, does: does as Does, warmed: warmed === 1, deed: deed === undefined ? null : String(deed), pace: Number(pace) };
    };
    let homely = () => false;
    const moodNow = (): Mood => {
      const said = saidNow(), mood: Mood = { ...PLAIN, ...latest.current.scene.mood };
      // With its place there, a page has no picture over it.
      if (said?.does === "sits" || said?.does === "stands") return { ...mood, page: PAGE.open };
      // The last page of a run won stands on its painting until the scene of it is made ready under that.
      return mood.home === undefined || latest.current.frozen === true || homely() ? mood : { ...mood, page: PAGE.covered };
    };
    const castOff = (flies: boolean) => makeCast({
      clock, replay, table, plays: (who, name) => show.plays(who, name),
      drawn: (who) => { const { low, high } = show.body(who); return { unit: UNIT, foot: MIDDLE + low * UNIT, tall: (high - low) * UNIT }; },
    }, moodNow().page, flies);
    let driver = castOff(false), director = driver.director;
    let weather = makeWeather(moodNow()), home = makeHome(), passage = makePassage();
    const fray = makeFray(), told = makeTold(), quake = makeQuake(), sway = makeSway(), silk = makeSilk(), rises = makeRises(), numbers = makeNumbers(host, () => clock.now()), signs = makeSigns();
    let shake: Animation | null = null;
    /** The whole picture at once, from a heavy blow at `at` on: the sky, the tower and the water are one glass. The browser moves it by itself: a style written into the page at every frame has the styles of all the page worked out again. */
    function shakes(at: number) {
      const ms = quake.joltMs(), n = Math.ceil(ms / 12), h = latest.current.scene.rect.h;
      shake?.cancel();
      shake = surface!.animate(Array.from({ length: n + 1 }, (_, i): Keyframe => { const j = quake.jolt(at + (ms * i) / n); return { transform: j === null ? "none" : `translate(${j.x * h}px, ${j.y * h}px) scale(${1 + 2 * j.grown})` }; }), { duration: ms, delay: at - driver.time.now() });
    }
    /** What blows have set going, all of it at once. */
    const stills = () => { quake.still(); shake?.cancel(); sway.still(); signs.clear(); };
    let show: ReturnType<typeof makeShow>;
    const gaveUp = () => { fail(true); stageGaveUp(); standsHome(false); };
    /** The night it was made for. */
    let night = { act: moodNow().act, beacons: moodNow().beacons }, page: number = moodNow().page, fought = latest.current.scene.backdrop;
    // Until its first picture is compiled the page has its own in its place; a fight has none, and a still page is drawn once.
    try { show = makeShow(surface, night.act, night.beacons, page !== PAGE.fight && latest.current.frozen !== true); }
    catch (error) { console.warn("Using illustrated stage", error); gaveUp(); return; }
    homely = () => show.there("home");
    const pace = makePace(), calm = makeCalm(() => latest.current.form === "phone");
    /** Foes felled: when each begins to go down, when it is gone, and when it was struck down. */
    const felled = new Map<string, readonly [from: number, gone: number, at: number]>();
    let opened = false;
    /** Who has fallen since the fight last stood still. */
    const out = new Set<string>();
    /** Who can still come into this fight, or stand in the next, as the show knows them; and whether their bodies are all built. */
    let coming: readonly string[] = [], places: readonly Place[] = [], met = false, stepped = 0;
    let active = true, presented = "", renders = 0, previous = -100, drew = false, seen = clock.now();
    let facts: StageProbe, coveredAt = NEVER, slept = true;

    /** The act's own night: another's is made ready while a page lies over it, where nobody waits for it. */
    function dress({ act, beacons }: Mood) {
      if (act === night.act && beacons === night.beacons) return;
      night = { act, beacons };
      show.sail(act, beacons);
      standsHome(false);
    }
    /** One step toward having them ready, while nobody waits. */
    function meet(now: number) {
      if (met || latest.current.frozen || replay.progress() !== null || now - stepped < 80) return;
      const { act, tier, home: ends } = moodNow(), was = homely();
      met = !show.prepare(coming, places, ends !== undefined || (act === 3 && tier === 2) ? "home" : null);
      stepped = clock.now();
      tells();
      if (was || !homely()) return;
      // A last page that was open already goes from its painting to the sea.
      if (ends !== undefined) update.current();
      standsHome(true);
    }
    /** Has this page's own place take its picture's place once it is there, and says which places are. The one this page has is said to be when it has been drawn: till then its picture stands. */
    function tells() {
      here = show.places();
      if (moodNow().page !== page || (page !== PAGE.covered && saidNow()?.place !== stay.at(driver.time.now())?.place)) update.current();
      if (page === PAGE.covered || saidNow() === null) drewPlaces(here);
    }

    /** When the last page of a run won came, and when it was pressed: null on every other. */
    let came: { readonly at: number; readonly pace: number; pressed: number | null } | null = null;
    /** Where the water lay before it. */
    let lay = 0;
    const hurry = () => { if (came !== null) came.pressed ??= driver.time.now(); };
    /** It comes in with its page's own clock (road/arrive.ts), and at a press all of it is soon there. */
    function homeMs(t: number): number | null {
      if (came === null) return null;
      const { at, pace: share, pressed } = came, ms = (now: number) => (now - at) / share;
      if (share === 0) return Infinity;
      if (pressed === null || ms(pressed) >= HOME_MS) return ms(t);
      const u = Math.min(1, Math.max(0, (t - pressed) / HURRIES_MS));
      return ms(pressed) + (HOME_MS - ms(pressed)) * u * u * (3 - 2 * u) + (t - pressed) / share;
    }
    /** Under a page that covers it, once that page is all there. */
    const rests = () => page === PAGE.covered && clock.now() - coveredAt > (stay.at(driver.time.now()) === null ? COVERS_MS : STAYS_MS);

    /** What the stage says in its own px, in the window's; and back (passages.ts). */
    const inWindow = (feet: { readonly x: number; readonly y: number }, height: number): Stands => { const r = surface!.getBoundingClientRect(), k = r.width / latest.current.scene.rect.w; return { x: r.left + feet.x * k, y: r.top + feet.y * k, high: height * k }; };
    const inScene = ({ x, y, high }: Stands) => { const r = surface!.getBoundingClientRect(), k = r.width / latest.current.scene.rect.w; return { x: (x - r.left) / k, y: (y - r.top) / k, height: high / k }; };
    /** Where he is in the place he stays in, in the stage's own px. */
    const seated = (place: Place, does: Does, bed: boolean) => {
      // With no bed paid for he sleeps where he sat.
      const { w, h } = latest.current.scene.rect, unit = 5 / h, { x, y, size } = show.seat(place, (w * unit) / 2, does === "sleeps" && !bed ? "sits" : does), height = size / (UNIT * unit);
      return { feet: { x: w / 2 + x / unit, y: h / 2 - y / unit + height * MIDDLE }, height };
    };
    seaSays((asleep) => {
      const t = driver.time.now(), there = stay.at(t), { x, feet, height } = home.at(t);
      if (there === null) return inWindow({ x, y: feet }, height);
      const seat = seated(there.place, asleep ? "sleeps" : there.doing.works > 0.5 ? "works" : "sits", there.doing.bed === true);
      return inWindow(seat.feet, seat.height);
    });
    lampSays(() => { const r = surface!.getBoundingClientRect(), k = r.width / latest.current.scene.rect.w; return lampAt === null ? null : { x: r.left + lampAt.x * k, y: r.top + lampAt.y * k }; });
    marksSaid(() => {
      const all = show.marks(), r = surface!.getBoundingClientRect(), k = r.height / 5, on = ({ x, y }: { readonly x: number; readonly y: number }) => ({ x: r.left + r.width / 2 + x * k, y: r.top + r.height / 2 - y * k });
      if (all === null) return null;
      const { takes, ...rest } = all, said = Object.fromEntries(Object.entries(rest).map(([name, p]) => [name, on(p)])) as Omit<Marks, "takes">;
      return { ...said, ...(takes === undefined ? {} : { takes: Object.fromEntries(Object.entries(takes).map(([id, p]) => [id, on(p)])) }) };
    });

    /** Where its blows, and those on it, have a figure stand off its place: never out of the picture. */
    function offOf(rig: Rig, t: number, reduced: boolean, size: number, w: number) {
      const off = reduced ? STILL : sway.at(t, rig.who), x = rig.side * off.ahead * size, home = rig.slot.at(t), edge = (rig.who === HERO ? WINGS : EDGE) * size, room = Math.max(0, w - edge - home), left = Math.min(0, edge - home);
      return { ...off, x: Math.min(room, Math.max(left, x)) };
    }

    const wares = makeWares();
    const goesOn = makeGoesOn(tookUp());
    /** Where the lantern was last drawn, in the stage's own px. */
    let lampAt: { readonly x: number; readonly y: number } | null = null;
    function draw() {
      end.drew();
      const now = latest.current, level = levelOf(now.motion()), reduced = level === "off", idle = !now.frozen && !reduced;
      const stamp = driver.time.now(), sea = calm.at(stamp, false), time = idle ? sea / 1000 : 0;
      const { w, h } = now.scene.rect, unit = 5 / h, hovers = idle ? goesOn.at(time, tookUp()) : null;
      director.level = reduced ? "light" : level;
      director.prune(stamp);
      show.size(now.scale, now.form ?? "desk", pace.share());
      let feet = h * 0.65;
      const at = home.at(stamp);
      const cast = [...director.rigs.values()].map((rig) => {
        if (Number.isNaN(rig.born)) rig.born = stamp;
        const own = rig.who === HERO, tall = own ? at.height : rig.height;
        feet = own ? at.feet : rig.feetY;
        const said = director.sampleOf(rig, stamp, { now: sea, reduced, idles: idle, level, scale: w / 1440 });
        const pose = own && (page !== PAGE.fight || home.moving(stamp)) ? { ...onHisWay(said, at, rig.grow.at(stamp)), ...(page === PAGE.covered && givenOver() ? { alpha: 0 } : {}) } : said;
        const rise = (pose.body?.rise ?? 0) * tall;
        // A move of its own is drawn as that move; a figure without it leans into the shell's stand-in for it.
        const move = director.actAt(rig, stamp), act = move && show.plays(rig.who, move.name) ? move : null;
        const lean = act !== null ? 0 : pose.pose === "attack" ? 0.45 : pose.pose === "play" ? 0.32 : 0;
        const size = tall * UNIT, off = offOf(rig, stamp, reduced, size, w);
        const attack = reduced ? 0 : off.blow < 0 ? off.blow : Math.min(1, Math.max(off.blow, Math.abs(rig.lunge.at(stamp)) / (tall * 0.62) + lean));
        // A foe struck keeps its own colours under the blow's light: its body's flash is only a part of it.
        const flash = rig.side === 1 ? 0.7 : 0.1;
        let hit = pose.flash ? flash : 0;
        for (const fx of director.fx) if (!reduced && fx.who === rig.who && fx.kind === "impact" && stamp >= fx.t0) hit = Math.max(hit, (flash * (fx.t1 - stamp)) / (fx.t1 - fx.t0));
        const fell = felled.get(rig.who), sunk = fell === undefined || pose.alpha === 0 ? 0 : Math.min(1, Math.max(0, (stamp - fell[0]) / (fell[1] - fell[0])));
        const down = rig.kind === "down", way = reduced ? null : rises.at(stamp, rig.who, rig.art);
        const stand: Stand = {
          id: rig.who, art: rig.art, size: size * unit, attack, hit, alpha: sunk > 0 ? 1 : pose.alpha, sunk, under: (way?.under ?? 0) + off.under, act, away: director.awayAt(rig, stamp), tells: { ...told.at(stamp, rig.who, fell?.[2]), under: Math.max(0, way?.under ?? 0), flares: own || reduced ? 0 : Math.max(0, ...rig.acts.flatMap((a) => a.blows.map((b) => flareAt(stamp - b.t)))) }, swing: own && !reduced ? quake.swing(stamp) : 0, ...(own && hovers !== null ? { own: hovers } : {}),
          x: (pose.x - w / 2 + (way?.aside ?? 0) * size + off.x) * unit,
          y: (h / 2 - pose.y + tall * MIDDLE + rise + off.up * size) * unit - (down ? size * unit * 0.24 : 0),
          ...(fell === undefined || stamp < fell[0] ? { sx: pose.sx * off.wide * (own ? at.face : 1), sy: pose.sy * off.tall * (down ? 0.52 : 1), turn: -pose.rotation - pose.skew * 0.45 + (way?.turn ?? 0) - rig.side * off.lean } : { sx: 1, sy: 1, turn: -rig.side * off.lean }),
        };
        return { rig, pose, rise, size, act, stand };
      });
      const ground = (h / 2 - feet) * unit - 0.09, real = show.awake();
      const lights = weather.lights(stamp, time), held = silk.at(stamp), there = stay.at(stamp), ends = homeMs(stamp);
      if (ends === null) lay = ground;
      show.draw(cast.map((c) => c.stand), ground, { ...lights, ...(page === PAGE.fight ? {} : { wares: wares.at(stamp, surface!, reduced) }), home: ends === null ? null : { ms: reduced ? Infinity : ends, free: FREE[now.form ?? "desk"], water: lay }, dark: Math.max(lights.dark, reduced ? 0 : Math.max(QUIET * quake.quiet(stamp), rises.dark(stamp))), within: there === null ? passage.at(stamp) : { place: there.place, way: 2 }, ...(there === null ? {} : { doing: there.doing }), silk: held, ...(reduced ? {} : { at: stamp }) }, (pen, spots, sky) => {
        fray.draw(stamp, pen, spots, sky);
        const pip = spots.list.find((s) => !s.foe);
        lampAt = { x: w / 2 + spots.lamp.x / unit, y: h / 2 - spots.lamp.y / unit };
        if (held !== null && pip !== undefined) frays(held, pip, spots.ground, pen, sky);
      });
      const figures = cast.map(({ rig, pose, rise, size, act }) => {
        const [across, up] = show.stands(rig.who), x = pose.x + across * size, y = pose.y - up * size;
        return {
          id: rig.who, pose: pose.pose, x, y, skew: pose.skew, rotation: pose.rotation, rise, flash: pose.flash, alpha: pose.alpha,
          box: { x: x - size * 0.5, y: y - size, w: size, h: size }, ...(act === null ? {} : { act: { name: act.name, at: act.at } }),
        };
      });
      facts = { t: stamp, acting: director.lit(), figures, moving: slept || (ends ?? HOME_MS) < HOME_MS || show.fading() || director.moving(stamp) || weather.moving(stamp) || fray.moving(stamp) || home.moving(stamp) || passage.moving(stamp) || stay.moving(stamp) || quake.moving(stamp) || sway.moving(stamp) || silk.moving(stamp) || rises.moving(stamp), renders: ++renders };
      if (real && there !== null && !placeDrawn(there.place)) show.seen(() => { if (active) drewPlaces(here); });
      if (slept && real) {
        slept = false;
        // Until what it drew is on the page, the page's own picture of it stands.
        show.seen(drewSea);
      }
      const ids = director.present(stamp).filter((id) => rises.there(stamp, id));
      if (presented !== ids.join("|")) { presented = ids.join("|"); now.onPresent(ids); }
      now.onAway?.(director.away(stamp));
    }

    update.current = () => {
      const now = latest.current, still = levelOf(now.motion()) === "off";
      if (now.frozen === true || moodNow().page === PAGE.fight) show.wake();
      const playing = replay.progress() !== null;
      const mood = moodNow(), before = page, held = now.frozen === true && now.holding?.() !== true;
      // Gone on with from the title, a fight has another water, and the title's was gone in one frame (filmed 2026-12-23).
      const said = saidNow(), stands = now.scene.figures.find((f) => f.id === HERO), hero = stands === undefined || said === null ? stands : { ...stands, ...seated(said.place, said.does, said.warmed) }, flies = hero === undefined || mood.page === PAGE.covered || mood.page === before || still || held ? null : fliesTo(inWindow(hero.feet, hero.height));
      const other = mood.act !== night.act || mood.beacons !== night.beacons || (came !== null && mood.home === undefined);
      // So was another act's water, and the ferry's quay, as a last page gave way to the title or to a new run (filmed 2026-12-24).
      if ((mood.page === PAGE.fight ? before === PAGE.open : mood.page === PAGE.open && before !== PAGE.covered && other) && !still && !held && !slept) { draw(); goesOver(surface!, host!, mood.page === PAGE.fight && flies !== null); }
      page = mood.page;
      const ends = page === PAGE.open ? mood.home : undefined;
      // One that stood on its painting till now is all there.
      if (ends === undefined) came = null;
      else came ??= { at: driver.time.now(), pace: still || held || before === PAGE.covered ? 0 : ends, pressed: null };
      if (page === PAGE.fight && (before !== PAGE.fight || fought !== now.scene.backdrop)) {
        const was = driver.time.now();
        driver = castOff(flies !== null);
        director = driver.director;
        // The new one's clock begins again, so nothing runs on from the old one's, but the dark a keeper comes out of.
        rises.moved(driver.time.now() - was);
        if (!playing) rises.done();
        weather = makeWeather(mood);
        home = makeHome();
        passage = makePassage();
        out.clear();
        fray.clear();
        stills();
        told.keep(new Set());
        opened = false;
      }
      if (page === PAGE.fight) { fought = now.scene.backdrop; stay.leave(driver.time.now(), 0); fetchSpoils(); if (!playing) clearSpoils(); }
      // Under the chart that comes over it the place he slept or sewed in is still there.
      else if (said !== null) stay.set(driver.time.now(), said, before === PAGE.covered && flies === null, still || held);
      else if (page !== PAGE.covered) stay.leave(driver.time.now(), still || held || before === PAGE.covered ? 0 : 1);
      if (page === PAGE.covered) { if (before !== PAGE.covered) { coveredAt = clock.now(); numbers.clear(); signs.clear(); } }
      else dress(mood);
      driver.place(now.scene, still, playing);
      // With nothing under way the fight stands as its numbers say, whatever end was told before it (a play undone).
      if (!playing) { weather.stand(driver.time.now(), mood); felled.clear(); rises.settle(); }
      silk.set(driver.time.now(), page === PAGE.fight ? hero?.mood?.["block"] ?? 0 : 0, still || held || !opened);
      // Under a page that comes over it Pip stays where it was: gone on with, it left the title in one frame (filmed 2026-12-23).
      if (hero !== undefined && page !== PAGE.covered) {
        if (flies !== null) home.from(driver.time.now(), { ...inScene(flies.from), faces: before === PAGE.open ? -1 : 1 });
        home.set(driver.time.now(), hero, flies !== null ? flies.ms : page === PAGE.open && before !== PAGE.covered && !still && !held ? GOES_MS : 0);
      }
      weather.set(driver.time.now(), mood, still || held);
      for (const f of now.scene.figures) if (f.mood !== undefined) told.set(driver.time.now(), f.id, f.mood, still || held, opened);
      if (!playing || !opened) {
        out.clear();
        passage.settle(placeOf(now.scene.figures.map((f) => f.art)), still || held);
      }
      told.keep(new Set([...now.scene.figures.map((f) => f.id), ...director.rigs.keys()]));
      opened = true;
      const inHand = now.scene.scenery?.[HOLDS];
      holds(inHand === undefined ? null : `relic/${inHand}`);
      tellCompany(String(now.scene.scenery?.[COMPANY] ?? "").split(" ").filter((who) => who !== "") as Friend[]);
      coming = page !== PAGE.fight ? String(now.scene.scenery?.[AHEAD] ?? "").split(" ").filter((id) => id !== "").map((id) => `enemy/${id}`).concat(String(now.scene.scenery?.[WARES] ?? "").split(" ").filter((id) => id !== "").map((id) => `relic/${id}`)) : comingAfter(now.scene.figures.flatMap((f) => (f.art.startsWith("enemy/") ? [f.art.slice(6) as EnemyId] : [])), moodNow().act, moodNow().tier === 2).map((id) => `enemy/${id}`);
      places = [now.scene.scenery?.[AT], ...String(now.scene.scenery?.[PLACES] ?? "").split(" ")].filter((p): p is Place => typeof p === "string" && isPlace(p));
      met = false;
      if (held) { director.snap(); fray.clear(); stills(); numbers.clear(); rises.done(); }
      if (rests() && facts !== undefined) facts = { ...facts, moving: false };
      else draw();
      if (came !== null) standsHome(true);
    };
    // Outside React's own calls a throw reaches no boundary: the painted stage takes this one's place from here.
    const drawn = () => {
      if (!active) return;
      try { draw(); }
      catch (error) { active = false; console.warn("Using illustrated stage", error); gaveUp(); }
    };
    const end = frameEnd(drawn);
    const graphics = graphicsOf(surface, clock, drawn);
    replay.setReach((who, target) => director.reachMs(who, target));
    replay.setGoing((who, how, kill) => director.goingMs(who, how, kill));
    replay.setPlaced(() => director.placed(driver.time.now()));
    /** The end of a figure's health on its plate. */
    const barOf = (who: string) => {
      const plate = document.querySelector(`[data-plate-of="${who}"]`), { x, y } = latest.current.scene.rect;
      if (plate === null) return null;
      // A foe's name stands over its plate, and the number over that (from film, 2026-12-24: −7 stood in the last letters of "The Buoy King").
      const r = designRect(plate), name = document.querySelector(`[data-foe-name="${who}"]`), top = name === null ? r.y : designRect(name).y;
      return { x: r.x - x + r.w / 2, y: top - y, w: r.w / 2, h: r.h };
    };
    /** The numbers a cue brings, over whom they happen to. */
    const says = (kind: Kind, who: string, n: number, after = 0) => {
      const now = latest.current, box = facts?.figures.find((f) => f.id === who)?.box, slot = director.rigs.get(who)?.slot;
      // Over where it will stand: the Block of one just coming in was said at the edge of the page, and stayed there (from film, 2026-12-24).
      if (box != null) numbers.say(kind, n, who === HERO, { ...box, x: box.x + (slot === undefined ? 0 : slot.final() - slot.at(facts.t)) }, barOf(who), now.scene.rect, NUMBER_K[now.form ?? "desk"], replay.progress()?.factor ?? 1, after);
    };
    /** All the numbers of a beat. */
    function counts(b: StageCue["beats"][number]) {
      if (b.beat === "heal" || b.beat === "guard") says(b.beat, b.who, b.amount);
      if (b.beat !== "own") return;
      const struck = struckOf(b.move), bled = /^(bleeds|burns):(\d+)$/.exec(b.move);
      if (struck !== null) {
        says("held", b.who, struck.held);
        if (struck.held <= 0 && struck.through <= 0) says("none", b.who, 0);
        // What gets through a shield is seen after what the shield took.
        says("hit", b.who, struck.through, struck.held > 0 ? TORN_MS : 0);
      }
      if (bled !== null) says(bled[1] as "bleeds" | "burns", b.who, Number(bled[2]));
      if (b.move === say.misses) says("missed", b.who, 0);
    }
    /** Signs on their way, by whose and which, and when each lands. */
    const underWay = new Map<string, number>();
    /** What lasts, and what adds to a blow, on the plates over the sea. */
    function marks(b: StageCue["beats"][number], t: number) {
      const now = latest.current, factor = replay.progress()?.factor ?? 1, { x, y } = now.scene.rect;
      if (b.beat === "status" && b.delta > 0) {
        const key = `${b.who} ${b.glyph}`, at = underWay.get(key);
        underWay.delete(key);
        signs.lands(b.who, b.glyph, at === undefined || Math.abs(at - t) > 120, factor);
      }
      if (b.beat !== "own") return;
      const adds = addsOf(b.move), brings = bringsOf(b.move), box = facts?.figures.find((f) => f.id === b.who)?.box;
      if (adds !== null) signs.adds(adds, b.who, adds.after * factor, factor);
      if (box != null && ebbsOf(b.move) > 0) signs.ebbs(b.who, ebbsOf(b.move), { ...box, x: box.x + x, y: box.y + y }, EBBS_MS * factor);
      if (brings === null || box == null) return;
      underWay.set(`${b.who} ${brings.mark}`, t + brings.lands * factor);
      signs.brings(b.who, brings.mark, brings.late, { ...box, x: box.x + x, y: box.y + y }, brings.lands * factor, SIGN_MS * factor, NUMBER_K[now.form ?? "desk"] * 1.2);
    }
    /** One draws back for the blows this cue begins, and goes for them. */
    function goes(who: string, aims: Aims, cue: StageCue, t: number, dur: number) {
      const ahead = cue.blows?.[who] ?? [], lands = ahead.map((b) => driver.time.of({ at: b.at, dur: 0, replay: cue.replay }).t - t), rig = director.rigs.get(who), at = director.rigs.get(ahead[0]?.who ?? "");
      if (rig === undefined) return;
      const size = rig.height * UNIT, far = !aims.goes || at === undefined ? 0.1 + 0.16 * aims.heft : (Math.abs(at.slot.final() - rig.slot.final()) - NEAR * (size + at.height * UNIT)) / size;
      const between = !aims.goes || at === undefined ? 0 : Math.max(0, ...[...director.rigs.values()].filter((r) => r !== rig && r !== at && (r.slot.final() - rig.slot.final()) * (r.slot.final() - at.slot.final()) < 0).map((r) => r.height));
      sway.goes(who, t, strikes(aims.heft, lands.length > 0 ? lands : [dur], holdOf(aims.heft), Math.max(0.1, far), between === 0 ? Math.min(0.12, 0.05 * far) : (0.75 * between) / rig.height, aims.flies * (replay.progress()?.factor ?? 1)), true);
    }
    const unsubscribe = replay.subscribe((cue: StageCue) => {
      const { t, dur } = driver.time.of(cue), off = levelOf(latest.current.motion()) === "off", still = cue.snap || off;
      if (cue.snap) {
        // One played on before the last card was seen out sees no more of its blows, and still what they took: with cards let go
        // 0.4 s apart the 5 of each Moth Dance was never said (from film, 2026-12-24).
        const hurried = !off && (replay.progress()?.factor ?? 0) > 0;
        stills();
        if (hurried) cue.beats.forEach(counts); else numbers.clear();
        rises.done();
      }
      if (!still) for (const b of cue.beats) {
        marks(b, t);
        const aims = b.beat === "own" ? aimsOf(b.move) : null;
        if (b.beat === "own" && aims !== null) goes(b.who, aims, cue, t, dur);
        if (b.beat === "pose" && b.who === HERO && dur > 0 && /^again:[^:]+:[1-9]/.test(b.pose)) sway.goes(HERO, t, sends(dur), false);
        const struck = b.beat === "own" ? struckOf(b.move) : null;
        counts(b);
        if (b.beat === "own" && struck !== null) {
          const after = b.who === HERO && struck.held > 0 ? TORN_MS : 0;
          if (b.who === HERO) silk.struck(t, struck.held, struck.through);
          const hold = holdOf(struck.heft);
          if (b.who === HERO) quake.swings(t + after, struck.share);
          if (quake.strikes(t + after, struck.heft, hold, b.who === HERO)) shakes(t + after);
          const weight = director.rigs.get(b.who)?.weight ?? "medium", falls = cue.beats.some((x) => x.beat === "own" && x.who === b.who && x.move === say.fells);
          if (struck.through > 0) sway.goes(b.who, t + after, weight === "boss" ? pressed(struck.heft, hold) : thrown(struck.heft, hold, weight, falls), false);
        }
        if (b.beat === "own" && b.move === say.hush) quake.hush(t + dur - HUSH_MS, t + dur);
        if (b.beat === "own" && b.move === say.awaits) rises.awaits(t);
      }
      // One after another, where several come.
      if (!still) cue.beats.filter((b) => b.beat === "own" && b.move === say.rises).forEach((b, i) => { if (b.beat === "own") rises.rises(b.who, t + i * COMES.after); });
      for (const b of cue.beats) if (b.beat === "pose") weather.cue(t, b.pose, still);
      if (!still) for (const b of cue.beats) if (b.beat === "own" && b.move === say.fells) felled.set(b.who, [t + FELT_MS, t + FELT_MS + SINK_MS, t]);
      else if (b.beat === "defeat" && b.how === "fall" && !felled.has(b.who)) {
        const gone = t + director.goingMs(b.who, "fall", null);
        felled.set(b.who, [Math.max(t + 120, gone - SINK_MS), gone, t]);
      }
      if (!still) for (const b of cue.beats) {
        const gulp = b.beat === "pose" ? /^gulp:(\d+)$/.exec(b.pose) : null;
        if (b.beat === "pose" && gulp !== null) told.gapes(t, b.who, Number(gulp[1]));
        if (b.beat === "own" && b.move === say.takes) told.takes(t + (TAKEN_MS - 30) * (replay.progress()?.factor ?? 1), b.who);
        if (b.beat === "card" && b.from === "taken") for (const id of director.rigs.keys()) told.gapes(t, id, "up");
      }
      // As the last of those who belonged there falls, the fight goes where the next of them stand.
      for (const b of cue.beats) if (b.beat === "defeat") {
        out.add(b.who);
        const id = director.rigs.get(b.who)?.art.replace(/^enemy\//, ""), stand = [...director.rigs.values()].flatMap((r) => (r.art.startsWith("enemy/") && !out.has(r.who) ? [r.art] : []));
        const heirs = id === undefined ? [] : comingAfter([id as EnemyId], moodNow().act, moodNow().tier === 2), to = placeOf(heirs.length > 0 ? heirs : stand);
        // The last of them all: what they had comes up out of the water.
        const pays = String(latest.current.scene.scenery?.[PAID] ?? "").split(" ").map(Number), box = facts?.figures.find((f) => f.id === b.who)?.box;
        if (!still && stand.length === 0 && pays[0]! > 0 && box != null) throwSpoils({ gold: pays[0]!, health: pays[1]! }, inWindow({ x: box.x + box.w / 2, y: box.y + box.h }, 0), surface!.closest('[data-region="under"]')?.querySelector('[data-region="fight"]') ?? null, Math.max(0, (felled.get(b.who)?.[1] ?? t) - 180 - driver.time.now()), replay.progress()?.factor ?? 1);
        if (still) passage.settle(to, true);
        else passage.go(t, to);
      }
      if (cue.snap) passage.settle(passage.to(), true);
      if (cue.snap) fray.clear();
      else fray.cue(cue.beats, t, dur, still);
      driver.onCue(cue);
      end.ask();
    });
    addEventListener("pointerdown", hurry, { capture: true });
    // What her page moves or points at is drawn on a still page too.
    const deaf = onStall(() => { if (active && !slept && !rests() && stay.at(driver.time.now())?.place.startsWith("shop") === true) end.ask(); });
    const numb = onTouch((who) => { if (active && !slept && !rests()) { stay.touch(driver.time.now(), who); end.ask(); } });
    update.current();
    latest.current.onApi({ ready: async () => {}, probe: () => { end.settle(); return facts; }, draw });
    clock.loop(() => {
      if (!active) return false;
      if (graphics.gone()) { gaveUp(); return false; }
      const now = clock.now(), after = drew;
      if (!latest.current.frozen) pace.seen(now - seen, drew);
      seen = now;
      drew = false;
      if (slept) {
        if (show.awake()) end.ask();
        return active;
      }
      if (rests()) {
        if (facts.moving) facts = { ...facts, moving: false };
        if (now - coveredAt > COVERS_MS + 400) { stay.leave(driver.time.now(), 0); dress(moodNow()); meet(now); }
        return active;
      }
      const stamp = driver.time.now(), moving = facts.moving || (homeMs(stamp) ?? HOME_MS) < HOME_MS || director.moving(stamp) || weather.moving(stamp) || fray.moving(stamp) || home.moving(stamp) || passage.moving(stamp) || stay.moving(stamp) || quake.moving(stamp) || sway.moving(stamp) || silk.moving(stamp) || rises.moving(stamp);
      calm.at(stamp, moving);
      if (moving || (!calm.rests() && !latest.current.frozen && levelOf(latest.current.motion()) !== "off" && now - previous >= 32 && !(pace.unsure() && after))) {
        end.ask();
        previous = now;
        drew = true;
      }
      // While you think, a step at a time.
      if (active && !moving) meet(now);
      return active;
    });
    return () => {
      active = false;
      removeEventListener("pointerdown", hurry, { capture: true });
      deaf();
      numb();
      standsHome(false);
      seaSays(null);
      lampSays(null);
      marksSaid(null);
      graphics.stop();
      stills();
      unsubscribe();
      replay.setReach(null);
      replay.setGoing(null);
      replay.setPlaced(null);
      latest.current.onApi(null);
      update.current = () => {};
      drewPlaces([]);
      show.destroy();
    };
  }, [failed]);
  useLayoutEffect(() => { update.current(); }, [props.scene, props.scale, props.form]);
  if (failed) return <><style>{crossingStyle}</style><StandardStage {...props} /></>;
  return <div data-region="stage" aria-hidden="true" style={{ position: "absolute", left: rect.x, top: rect.y, width: rect.w, height: rect.h, overflow: "hidden" }}>
    <canvas ref={canvas} data-cinema="fight" data-coast={backdrop} style={{ display: "block", width: "100%", height: "100%" }} />
    <div ref={over} data-region="numbers" style={{ position: "absolute", inset: 0 }} />
    <style>{crossingStyle + ownNumbers}</style>
  </div>;
}
