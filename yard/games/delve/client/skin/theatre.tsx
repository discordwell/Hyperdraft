import type { CSSProperties } from "react";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import type { Size, StageProps, StageProbe } from "../../../../packages/shell/src/game.ts";
import { frameEnd } from "../../../../packages/shell/src/stage/frame-end.ts";
import { levelOf } from "../../../../packages/shell/src/stage/level.ts";
import { stageResolution } from "../../../../packages/shell/src/stage/resolution.ts";
import type { Form } from "../../../../packages/shell/src/layout/screens.ts";
import { useForm } from "../../../../packages/shell/src/app/box.ts";
import { PHONE } from "../../../../packages/shell/src/theme/css.ts";
import { STILL } from "../../../../packages/shell/src/app/early.ts";
import { paintedStill } from "../../../../packages/shell/src/art/coming.ts";
import { useEarlyPainting } from "../../../../packages/shell/src/art/use-coming.ts";
import { GROUND, INK as I, tone, type Lighting } from "../skin.tsx";
import type { Night, Place } from "../shape.tsx";
import { HERO, HERO_OUT } from "../shape.tsx";
import { useLively } from "../lively.ts";
import { live } from "./alive.ts";
import { STEP } from "./lives.ts";
import { cellsOf, surface, written } from "./paint.ts";
import { DigScene, ROWS, type DigRoom } from "./digs.ts";
import { groundBy, groundKey, groundLater, groundSoon } from "./grounds.ts";
import { room as placeRoom, unitOf } from "./rooms.ts";
import { OVER_ROW, groundOf, rowOf, type Hour } from "../plan.ts";
import { drawLies, rock, type Lies, type Rock } from "./rock.ts";
import { FightStage } from "./stage.ts";
import { onPointed } from "./pointed.ts";
import type { Glow, Rooms } from "./bunkhouse.ts";
import { DARK } from "./nights.ts";
import type { CartAt } from "./stall.ts";
import type { Raster } from "./voxels.ts";
import type { How, Stop } from "./wayside.ts";
import { entrance, titleHero } from "./world.ts";
import { batch, type Stamp } from "./batch.ts";
import { benchTop, type Bench } from "./bench.ts";
import { NAME, lantern, name } from "./name.ts";
import { keepsTime, knocks, nearing } from "./quiet.ts";
import { KNOCK, TitleLife, knocksBy, titleStill } from "./title.ts";

/**
 * The voxel stage's buffer for a box `w` by `h` at the app's `scale`, on a screen of `dpr`. On a phone it takes the shell's
 * phone cap for a stage the harness reads as 3D (a canvas[data-cinema], packages/shell/gfx/resize.ts), so the four places
 * that compute it agree (the YARD kit, delve-merge, 2026-12-20: it took the desk's cap, two pixels a point on a phone of
 * three). The desk keeps the lane's own call, as it was.
 */
export function bufferSize(w: number, h: number, scale: number, form: Form, dpr: number): { readonly width: number; readonly height: number } {
  const ratio = form === "phone" ? stageResolution(dpr || 1, scale, "phone", "three", w) : stageResolution(dpr || 1, scale);
  return { width: Math.max(1, Math.round(w*ratio)), height: Math.max(1, Math.round(h*ratio)) };
}

/** Gives a canvas the buffer its box of `w` by `h` takes. */
export function fitCanvas(canvas: HTMLCanvasElement, w: number, h: number, scale: number, form: Form = "desk") {
  const { width, height } = bufferSize(w, h, scale, form, devicePixelRatio);
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
}

/** The scenes painted whole behind a page: the title's mine entrance, the garden a run begins in, the reward room, the stall by the road, the bunk at night, an event's place, The King's hall, and her workbench. */
type Scene = "title" | "garden" | "reward" | "trader" | "rest" | "event" | "boss" | "bench";

/** A scene as wide as its page's shape, in texels. The page paints it again when it is given another. */
type Painting = (w: number, h: number) => Raster;

/** How wide a scene on a page `w` by `h` is painted, in texels. */
export const texelsAcross = (w: number, h: number): number => Math.round(ROWS*w/h);

/** `of`: the size of its one painting, for a scene that is the same in every window and only cut by it (`wears` says where). */
function Scenery({ scene, paints, light = 0, wears, of }: { scene: Scene; paints: Painting; light?: Lighting; wears?: CSSProperties; of?: { readonly w: number; readonly h: number } }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const form = useForm(), lively = useLively();
  useLayoutEffect(() => {
    const el = canvas.current!;
    let rests = () => {};
    function paint() {
      const { clientWidth: w, clientHeight: h } = el;
      if (!w || !h) return;
      if (of === undefined) fitCanvas(el, w, h, 1, form);
      else [el.width, el.height] = [of.w, of.h];
      const ctx = el.getContext("2d")!;
      rests();
      rests = live(ctx, of === undefined ? paints(texelsAcross(w, h), ROWS) : paints(of.w, of.h), light, lively);
    }
    paint();
    const resize = new ResizeObserver(paint);
    resize.observe(el);
    return () => {
      resize.disconnect();
      rests();
    };
  }, [scene, paints, light, form, lively, of]);
  return <canvas ref={canvas} data-cinema={scene} aria-hidden="true" style={{ display: "block", width: "100%", height: "100%", imageRendering: "pixelated", ...wears }} />;
}

/** The title's painting: as wide as the widest page shows of it, three to one, with her where a share of it is a whole cell. */
const MINE = { w: 500, h: ROWS } as const;
/** The title's scene as it was painted, which what lives on it is drawn over. */
const mine: Painting = (() => {
  let made: Raster | null = null;
  return () => made ??= entrance(MINE.w, MINE.h);
})();
/**
 * How every page lays the title's painting: over the whole of itself and cut at its sides, she at her own share of its width.
 * It is how the copy that stands before the script lies too (`useEarlyPainting`), so the one takes the other's place cell for
 * cell in any window (2026-12-23: the lamps and the stones jumped by up to 14 cells there).
 */
const LAID: CSSProperties = { objectFit: "cover", objectPosition: `${100*titleHero.x}% ${100*titleHero.y}%` };

/** The title's scene. Until the page's script has come and paints it, the page shows it as the build painted it (the YARD kit, 2026-12-22: half the title was plain blue for nine seconds on the owner's line). */
export function Descent() {
  const early = useEarlyPainting("title", () => titleStill(MINE.w, MINE.h), titleHero);
  return <>
    <Scenery scene="title" paints={mine} of={MINE} wears={{ ...LAID, ...early }} />
    <AtTheGate />
  </>;
}

/** How often (ms) the title's own things may be drawn again. */
const TITLE_FRAME = 80;

/** Since when she stands before the gate, and when she was last seen there: from the title to the page behind NEW RUN she stands on as she stood. */
let stood = { began: 0, seen: -Infinity };

/** Wren before the gate and what knocks behind it (title.ts), a pixel to a cell over the scene. She stands still where nothing moves, and nobody knocks. */
function AtTheGate() {
  const canvas = useRef<HTMLCanvasElement>(null), lively = useLively();
  useLayoutEffect(() => {
    const el = canvas.current!, ctx = el.getContext("2d");
    if (ctx === null) return;
    const now = performance.now(), began = now-stood.seen < 100 ? stood.began : now;
    let life: TitleLife | null = null, heard = knocksBy(now-began+KNOCK.ahead), last = 0, frame = 0;
    const stamp: Stamp = (image, x, y, w, h, opacity = 1) => {
      ctx.globalAlpha = opacity;
      ctx.drawImage(image, x, y, w, h);
    };
    const draw = () => life?.draw(stamp, () => ctx.clearRect(0, 0, el.width, el.height), performance.now()-began, lively);
    [el.width, el.height] = [MINE.w, MINE.h];
    ctx.imageSmoothingEnabled = false;
    life = new TitleLife(MINE.w, MINE.h, mine(MINE.w, MINE.h));
    draw();
    const early = setTimeout(() => lively && life?.isReady === false && groundLater(groundKey("gate", MINE.w, MINE.h), (paints) => void life?.ready(paints)), KNOCK.first/2);
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (now-last < TITLE_FRAME) return;
      last = now;
      draw();
      // Asked for a little ahead, so that the music has stepped back as it falls, and it falls as the bars are seen to jump.
      const t = performance.now()-began, n = knocksBy(t+KNOCK.ahead);
      if (n > heard) knocks(KNOCK.blows.map((ms) => ms+Math.max(0, KNOCK.first+(n-1)*KNOCK.every-t)));
      heard = n;
    };
    if (lively) frame = requestAnimationFrame(loop);
    return () => {
      stood = { began, seen: performance.now() };
      cancelAnimationFrame(frame);
      clearTimeout(early);
    };
  }, [lively]);
  return <canvas ref={canvas} data-at-the-gate="" aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", ...LAID, imageRendering: "pixelated", pointerEvents: "none" }} />;
}

/** A scene under a page's own things, in none of their room. */
function Behind({ scene, paints, place }: { readonly scene: Scene; readonly paints: Painting; readonly place?: Place }) {
  return <div data-behind="" data-place={place} style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: -1 }}><Scenery scene={scene} paints={paints} /></div>;
}

const gardenKey = (w: number, h: number): string => groundKey("garden", w, h);
const inGarden: Painting = (w, h) => groundBy(gardenKey(w, h));
/** Where a run begins and she finds her first pair of cards: the garden of the cottage, its wall trodden flat under one huge footprint. Nobody says whose (2026-12-23). */
export function Garden() {
  return <Behind scene="garden" paints={inGarden} />;
}

/** The face that stands open in the room after a fight, as the page has it, and where in the room it is. */
export type OpenRoom = { readonly room: DigRoom; readonly made: number; readonly of: number; readonly ore: number; readonly ink: string; /** The art of what digging on wakes. */ readonly who: string; /** Whether its things move. */ readonly lively: boolean };

/** A card she strikes on the stone before her (raise.tsx): which raise it is, and in how many ms her blow lands. */
export type Strikes = { readonly of: object; readonly lead: number };

/** The room a fight was won in, as it stays (../slabs.tsx): the fight's own painting `high` px of the page, the rock over it, and who lies before it. */
export type WonPaint = { readonly place: Place; readonly hour: Hour; readonly high: number; readonly rock: Rock; readonly lies: Lies | null; /** She goes out by the dark way, over so long (ms). */ readonly out: number | null; /** How long till her blow opens the rock, as the page comes and for a second choice on it (ms); null where she has struck it already. */ readonly breaks: { readonly first: number; readonly next: number } | null };
/** With Wren in it (digs.ts), under the page's own things. */
export function WonRoom(props: OpenRoom & { readonly strikes: Strikes | null; readonly won: WonPaint; /** What is offered: another choice, another blow. */ readonly offers: string }) {
  const canvas = useRef<HTMLCanvasElement>(null), latest = useRef(props), dug = useRef(props.made), struck = useRef<object | null>(props.strikes?.of ?? null);
  const stage = useRef<{ readonly scene: DigScene; readonly draw: () => void; readonly slow: number } | null>(null);
  latest.current = props;
  const { home, face, hole, w: wide, rows } = props.room, form = useForm();
  useLayoutEffect(() => {
    const el = canvas.current!, scene = new DigScene(latest.current.room);
    const slow = parseFloat(getComputedStyle(el).getPropertyValue("--t-slow")) || 320;
    function draw() {
      const { clientWidth: w, clientHeight: h } = el, p = latest.current;
      if (!w || !h) return;
      fitCanvas(el, w, h, 1, form);
      const ctx = el.getContext("2d")!, cell = [el.width/wide, el.height/rows] as const;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, el.width, el.height);
      ctx.imageSmoothingEnabled = false;
      const paint = (turn: number | null): Stamp => (image, x, y, width, height, opacity = 1) => {
        ctx.setTransform(turn === null ? cell[0] : -cell[0], 0, 0, cell[1], turn === null ? 0 : 2*turn*cell[0], 0);
        ctx.globalAlpha = opacity;
        ctx.drawImage(image, x, y, width, height);
      };
      behind(paint(null), p.won, p.room, !p.lively || scene.open(performance.now()));
      scene.draw(paint(null), paint, performance.now(), p, !p.lively);
    }
    const { lively, won: { breaks } } = latest.current;
    if (lively && breaks !== null) scene.breaks(performance.now(), breaks.first);
    stage.current = { scene, draw, slow };
    draw();
    const resize = new ResizeObserver(draw);
    resize.observe(el);
    let frame = 0, last = 0;
    const loop = (t: number) => {
      if (latest.current.lively && (scene.moving(performance.now()) || t-last >= 90)) {
        draw();
        last = t;
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      stage.current = null;
    };
  }, [home, face, hole, wide, rows, form]);
  const offered = useRef(props.offers), { out, breaks } = props.won;
  useLayoutEffect(() => {
    const s = stage.current;
    if (props.offers !== offered.current && props.lively && breaks !== null) s?.scene.breaks(performance.now(), breaks.next);
    offered.current = props.offers;
    if (props.made > dug.current && props.lively) s?.scene.dig(performance.now(), s.slow, props.ore, props.ink);
    dug.current = props.made;
    if (props.strikes !== null && props.strikes.of !== struck.current && props.lively) s?.scene.strike(performance.now(), props.strikes.lead);
    struck.current = props.strikes?.of ?? struck.current;
    s?.draw();
  });
  useLayoutEffect(() => {
    if (out !== null && latest.current.lively) stage.current?.scene.leaves(performance.now(), out);
  }, [out]);
  return <div data-behind="" data-won-room="" aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: -1 }}>
    <canvas ref={canvas} data-dig-room="" style={{ display: "block", width: "100%", height: "100%", imageRendering: "pixelated" }} />
    {/* Where she digs on: its ore flies from there to the pack (digon.tsx). */}
    <span data-dig-face="" style={{ position: "absolute", left: `${100*(face+4)/wide}%`, top: `${100*(props.room.floor+6)/rows}%` }} />
  </div>;
}

/** The won fight's room behind her: `cells` across. */
function behind(stamp: Stamp, { place, hour, high, rock: r, lies }: WonPaint, { unit, home, floor, w: cells }: DigRoom, open: boolean) {
  const rw = Math.ceil(cells), rh = Math.ceil(high/unit), low = r.h-Math.round(high/unit);
  stamp(surface(groundBy(groundKey("fight", place, rw, rh, false, { burning: 3 }, hour))), 0, high/unit-rh, rw, rh);
  stamp(surface(groundBy(groundKey("brink", groundOf(place, hour), rw, low, hour))), 0, high/unit, rw, low);
  stamp(surface(rock(r, open)), 0, 0, r.w, r.h);
  if (lies !== null) drawLies(stamp, lies, { x: home, y: floor });
}

/** The room a boss waits in, as his fight has it, with nobody in it (boss-page.tsx). */
export function BossRoom({ place, hour }: { readonly place: Place; readonly hour: Hour }) {
  const paints = useMemo((): Painting => (w, h) => placeRoom(place, w, h, false, undefined, undefined, hour), [place, hour]);
  return <Behind scene="boss" place={place} paints={paints} />;
}

/** Her workbench, the settings' (bench.ts), with nothing on it that moves. */
export function Workbench({ bench }: { readonly bench: Bench }) {
  const paints = useMemo((): Painting => () => benchTop(JSON.stringify(bench)), [bench]);
  return <Behind scene="bench" paints={paints} />;
}

/** What stands behind a page `page` px large as it opens (grounds.ts): the garden, the stall, the bunk with its night still to spend, and an event with none of its choices taken. */
export const gardenBehind = (page: Size): string => gardenKey(texelsAcross(page.w, page.h), ROWS);
export const stallBehind = (place: Place, cart: CartAt, page: Size): string => groundKey("stall", place, texelsAcross(page.w, page.h), ROWS, cart);
export function bunkBehind(place: Place, rooms: Rooms, out: readonly number[], page: Size): string {
  const wide = texelsAcross(page.w, page.h);
  return groundKey("bunk", place, wide, ROWS, inTexels(rooms, wide, ROWS), glows(out, "lit"), false);
}
export function stopBehind(stop: Stop, place: Place, rooms: Rooms, out: readonly number[], page: Size): string {
  const wide = texelsAcross(page.w, page.h);
  return groundKey("stop", stop, place, wide, ROWS, inTexels(rooms, wide, ROWS), glows(out, "lit"), null, "well");
}

/** The trader's stall by the road (world.ts `roadside`; 2026-12-23), on the act's own ground, its cart where the page's wares stand on it. Nobody is there. */
export function RoadsideStall({ place, cart }: { readonly place: Place; readonly cart: CartAt }) {
  const stands = JSON.stringify(cart);
  const paints = useMemo((): Painting => (w, h) => groundBy(groundKey("stall", place, w, h, JSON.parse(stands) as CartAt)), [place, stands]);
  return <Behind scene="trader" place={place} paints={paints} />;
}

/** `rooms` in shares of the page, as texels of a page `w` by `h`. */
export const inTexels = ({ left, pitch, foot }: Rooms, w: number, h: number): Rooms => ({ left: left*w, pitch: pitch*w, foot: foot*h });
const bunkIn = (place: Place, rooms: Rooms, glow: readonly [Glow, Glow, Glow], day: boolean, w: number, h: number): string => groundKey("bunk", place, w, h, inTexels(rooms, w, h), glow, day);
const bunkPaints = (place: Place, rooms: Rooms, glow: readonly [Glow, Glow, Glow], day = false): Painting => (w, h) => groundBy(bunkIn(place, rooms, glow, day, w, h));
/** The three parts of a place, those `out` dark. */
const glows = <G extends Glow>(out: readonly number[], glow: G) => [0, 1, 2].map((i) => out.includes(i) ? "out" : glow) as unknown as readonly [G | "out", G | "out", G | "out"];

/** The fire that burns the night through, where she sits up at it; the others are out, and where she sleeps all are. */
const NIGHT_GLOW: Readonly<Record<Night, readonly [Glow, Glow, Glow]>> = { sleep: ["out", "out", "out"], sit: ["out", "up", "out"], burn: ["out", "out", "up"] };

/** The bunk once the light has gone, on a night spent so. */
export function BunkAtNight({ on, place, rooms: { left, pitch, foot } }: { readonly on: Night; readonly place: Place; readonly rooms: Rooms }) {
  const paints = useMemo(() => bunkPaints(place, { left, pitch, foot }, NIGHT_GLOW[on]), [place, left, pitch, foot, on]);
  return <Scenery scene="rest" paints={paints} light={DARK} />;
}

/** Has what a page shows next painted beside it, one after another, once it stands still. */
function soon(all: readonly (readonly [key: string, light?: Lighting])[]): () => void {
  const stops: (() => void)[] = [], waits = all.map(([key, light], i) => setTimeout(() => void stops.push(groundSoon(key, light)), 400+250*i));
  return () => {
    waits.forEach(clearTimeout);
    for (const stop of stops) stop();
  };
}

/**
 * Paints what the bunk shows next, on a page `w` by `h` px: under a mouse a room that burns up, but those `out`; the night
 * that `on` would be, and the morning after it. None is waited for at the press.
 */
export function useNightAhead(on: Night, place: Place, { left, pitch, foot }: Rooms, w: number, h: number, out: readonly number[]) {
  const mouse = useForm() === "desk", dark = JSON.stringify(out);
  useEffect(() => {
    const wide = texelsAcross(w, h), at = (glow: readonly [Glow, Glow, Glow], day = false) => bunkIn(place, { left, pitch, foot }, glow, day, wide, ROWS);
    return soon([...(mouse ? [[at(glows(JSON.parse(dark) as number[], "up"))] as const] : []), [at(NIGHT_GLOW[on]), DARK], [at(LIT, true)]]);
  }, [on, place, left, pitch, foot, w, h, mouse, dark]);
}

const LIT = ["lit", "lit", "lit"] as const;

/**
 * The bunk (bunkhouse.ts), its `rooms` in shares of the page's width and height. `out`: the rooms, by their number from the
 * left, that can't be used tonight, dark. `up`: the one under the pointer, whose lamp, coals or fire burns up: the
 * coordinator, 2026-12-23: "each room answers the pointer as the button it is (its lamp, its coals, its flames grow
 * brighter), and the one that cannot be used now is dark".
 */
export function Bunkhouse(props: { readonly place: Place; readonly rooms: Rooms; readonly out?: readonly number[]; readonly up?: number | null; /** The morning after. */ readonly day?: boolean }) {
  const { place, rooms: { left, pitch, foot }, up = null, day = false } = props, out = JSON.stringify(props.out ?? []);
  const [lit, bright] = useMemo(() => (["lit", "up"] as const).map((glow) => bunkPaints(place, { left, pitch, foot }, glows(JSON.parse(out) as number[], glow), day)) as [Painting, Painting], [place, left, pitch, foot, out, day]);
  return <Answers scene="rest" place={place} left={left} pitch={pitch} up={up} lit={lit} bright={bright} />;
}

/** A place in three parts side by side, in shares of its page's width: as it is `lit`, and over the part `up` the same place `bright`. */
function Answers({ scene, place, left, pitch, up, lit, bright }: { readonly scene: Scene; readonly place: Place; readonly left: number; readonly pitch: number; readonly up: number | null; readonly lit: Painting; readonly bright: Painting }) {
  // Painted when a part first answers, and kept: the next answers show its own part of the same painting.
  const answered = useRef(false);
  if (up !== null) answered.current = true;
  const at = (n: number): string => `${(100*(left+n*pitch)).toFixed(2)}%`;
  const shows = up === null ? "none" : `linear-gradient(to right, transparent ${at(up-.05)}, #000 ${at(up+.05)}, #000 ${at(up+.95)}, transparent ${at(up+1.05)})`;
  return <>
    <Behind scene={scene} place={place} paints={lit} />
    {answered.current && <div data-up={up ?? undefined} style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: -1, visibility: up === null ? "hidden" : "visible", maskImage: shows }}><Scenery scene={scene} paints={bright} /></div>}
  </>;
}

/**
 * Paints what an event's place shows next, on a page `w` by `h` px: under a mouse a spot that burns up, and how it stands
 * once a choice there is taken (`ways`), where none is yet. None is waited for at the press.
 */
export function useStopAhead(at: { readonly stop: Stop; readonly place: Place; readonly rooms: Rooms; readonly out: readonly number[]; readonly took: number | null; readonly how: How }, w: number, h: number, ways: readonly (readonly [took: number, how: How])[]) {
  const mouse = useForm() === "desk", key = JSON.stringify([at, ways]);
  useEffect(() => {
    const [{ stop, place, rooms, out, took, how }, all] = JSON.parse(key) as [typeof at, typeof ways], wide = texelsAcross(w, h);
    const stands = (...as: readonly [glow: readonly [Glow, Glow, Glow], took: number | null, how: How]) => [groundKey("stop", stop, place, wide, ROWS, inTexels(rooms, wide, ROWS), ...as)] as const;
    return soon([...(mouse ? [stands(glows(out, "up"), took, how)] : []), ...(took === null ? all.map((way) => stands(LIT, ...way)) : [])]);
  }, [key, w, h, mouse]);
}

/** An event's place (wayside.ts), its spots as `Bunkhouse`'s rooms: `out`, those that can't be had now; `took`, the one she has had, and `how` it went. */
export function Wayside(props: { readonly stop: Stop; readonly place: Place; readonly rooms: Rooms; readonly out: readonly number[]; readonly up: number | null; readonly took: number | null; readonly how: How }) {
  const { stop, place, rooms: { left, pitch, foot }, up, took, how } = props, out = JSON.stringify(props.out);
  const [lit, bright] = useMemo(() => (["lit", "up"] as const).map((glow): Painting =>
    (w, h) => groundBy(groundKey("stop", stop, place, w, h, inTexels({ left, pitch, foot }, w, h), glows(JSON.parse(out) as number[], glow), took, how)),
  ) as [Painting, Painting], [stop, place, left, pitch, foot, out, took, how]);
  return <Answers scene="event" place={place} left={left} pitch={pitch} up={up} lit={lit} bright={bright} />;
}

/** The number of a blow that finds her out in her row starts this far under her feet, as one at home does over her plate. */
const NUMBER = 8;
/** How far (px) a felled foe's plate and marks fall as they go. */
const FALLS = 28;

// StageDriver owns the replay clock and motion, including skips and arrivals.
// Resize, placement and the first draw all happen before the browser paints.
export function Theatre(props: StageProps) {
  const canvas = useRef<HTMLCanvasElement>(null), wren = useRef<HTMLSpanElement>(null);
  const latest = useRef(props);
  latest.current = props;
  const place = useRef(() => {});
  const { rect, backdrop } = props.scene;
  useLayoutEffect(() => {
    const el = canvas.current!;
    const gl = el.getContext("webgl2", { alpha: false, depth: false, antialias: false, preserveDrawingBuffer: true });
    if (!gl) throw new Error("Cannot start the mine stage");
    let gpu = batch(gl);
    const { clock, replay, table } = latest.current;
    const stage = new FightStage(clock, replay, table, latest.current.scene);
    keepsTime(() => stage.driver.time.now());
    let active = true, shown = "", dusty = false;
    let facts: StageProbe;
    /** What jumps off the blocks, on the page's picture over them (course.tsx), and that picture empty again after it. */
    function dust() {
      if (!stage.dusty() && !dusty) return;
      const over = document.querySelector<HTMLCanvasElement>("canvas[data-row-dust]")?.getContext("2d") ?? null, { scene } = latest.current, unit = unitOf(scene.rect), top = rowOf(scene)-OVER_ROW.up*unit;
      dusty = stage.dusty();
      if (over === null) return;
      over.clearRect(0, 0, over.canvas.width, over.canvas.height);
      over.imageSmoothingEnabled = false;
      if (dusty) stage.dust((image, x, y, w, h, alpha = 1) => {
        over.globalAlpha = alpha;
        over.drawImage(image, x/unit, (y-top)/unit, w/unit, h/unit);
      });
    }
    function draw() {
      end.drew();
      const p = latest.current, { w, h } = p.scene.rect;
      fitCanvas(el, w, h, p.scale, p.form);
      gpu.begin(w, h);
      // Who the noise woke comes in over the course, where this picture does not reach: the page has one there for as long (den.tsx).
      // So has it for the feet of the King's house.
      const hollow = document.querySelector<HTMLCanvasElement>("canvas[data-from-hollow], canvas[data-over-course]"), over = hollow?.getContext("2d") ?? null, unit = unitOf(p.scene.rect);
      over?.clearRect(0, 0, hollow!.width, hollow!.height);
      const drawn = stage.draw(gpu.stamp, { level: levelOf(p.motion()), frozen: p.frozen }, over === null ? null : (image, x, y, w, h, alpha = 1) => {
        over.globalAlpha = alpha;
        over.imageSmoothingEnabled = false;
        over.drawImage(image, x/unit, y/unit, w/unit, h/unit);
      });
      gpu.flush();
      dust();
      carry();
      facts = drawn.facts;
      const her = facts.figures.find(f => f.id === HERO);
      if (her !== undefined) wren.current!.style.transform = `translate(${her.x}px,${her.y+NUMBER}px)`;
      if (shown !== drawn.ids.join("|")) {
        shown = drawn.ids.join("|");
        p.onPresent(drawn.ids);
      }
    }
    // A foe's plate and marks go where the stage has it while the ring turns (2026-12-22: "the health plates must not vanish
    // while the ring turns"): the plate passes under the others', a plate lower, and the marks rise with its head
    // (fight.tsx `FoeParts`, `FoeHead`). The number of the blow goes with the one struck: the next one turns in at its place.
    let moved: readonly HTMLElement[] = [], thrown: readonly HTMLElement[] = [];
    const numbers = new WeakMap<HTMLElement, string>();
    function carry() {
      const carried = stage.carried(), pops = carried.size === 0 ? [] : [...document.querySelectorAll<HTMLElement>('[data-fx="pop"]')];
      const now = [...carried].flatMap(([who, { x, went, struck, up, under }]) => {
        for (const pop of pops) {
          if (struck && !numbers.has(pop) && pop.dataset["fxWho"] === who) numbers.set(pop, who);
          if (numbers.get(pop) === who) pop.style.translate = `${went}px`;
        }
        const parts = document.querySelector<HTMLElement>(`[data-parts-of="${CSS.escape(who)}"]`);
        if (parts === null) return [];
        parts.style.transform = `translate(${x}px, calc(${under} * var(--foe-tall)))`;
        parts.style.setProperty("--foe-under", String(under));
        parts.style.setProperty("--foe-up", `${up}px`);
        return [parts];
      });
      // One that is felled takes its plate and marks with it (2026-12-22: "never stand over an empty place"): the page has
      // them until its last act is told, and its body is gone by then.
      for (const [who, gone] of stage.leaving()) {
        const parts = document.querySelector<HTMLElement>(`[data-parts-of="${CSS.escape(who)}"]`);
        if (parts === null) continue;
        parts.style.transform = `translateY(${gone**2*FALLS}px)`;
        parts.style.opacity = String(1-gone);
        now.push(parts);
      }
      // The Great Blow comes down on the whole course: each block it goes under is thrown up with what stands on it (skin/king.ts).
      const shaken = stage.shaken(), tossed = [...shaken].flatMap(([at, { up, turn }]) => {
        const block = document.querySelector<HTMLElement>(`[data-block="${at}"]`);
        if (block === null) return [];
        block.style.translate = `0 ${-up}px`;
        block.style.rotate = `${turn}deg`;
        return [block];
      });
      for (const block of thrown) if (!tossed.includes(block)) block.style.translate = block.style.rotate = "";
      thrown = tossed;
      // The number on the King's breastplate goes where that goes (skin/king-gold.ts).
      const worn = stage.worn(), breast = worn === null ? null : document.querySelector<HTMLElement>(`[data-gold="${CSS.escape(worn.who)}"]`);
      if (breast !== null) {
        breast.style.translate = `${worn!.x}px ${worn!.y}px`;
        breast.style.rotate = `${worn!.turn}deg`;
      }
      const dusk = document.querySelector<HTMLElement>("[data-dusk]");
      if (dusk !== null) dusk.style.opacity = String(stage.dusk());
      for (const parts of moved) if (!now.includes(parts)) {
        parts.style.transform = parts.style.opacity = "";
        parts.style.removeProperty("--foe-under");
        parts.style.removeProperty("--foe-up");
      }
      moved = now;
    }
    const end = frameEnd(() => { if (active) draw(); });
    const lost = (e: Event) => e.preventDefault();
    const restore = () => {
      gpu = batch(gl);
      draw();
    };
    el.addEventListener("webglcontextlost", lost);
    el.addEventListener("webglcontextrestored", restore);
    place.current = () => {
      const p = latest.current;
      stage.place(p.scene, levelOf(p.motion()), replay.progress() !== null, p.frozen && !p.holding?.());
      draw();
    };
    const { director } = stage.driver;
    // Wren's way to what she strikes is in her act's own time (plays.ts), never on top of it.
    replay.setReach((who, target) => who === HERO ? 0 : director.reachMs(who, target === HERO_OUT ? HERO : target));
    replay.setGoing((who, how, kill) => director.goingMs(who, how, kill));
    replay.setPlaced(() => stage.placed());
    const off = replay.subscribe(cue => { stage.cue(cue); end.ask(); }), unpoint = onPointed(() => end.ask());
    place.current();
    latest.current.onApi({ ready: async () => {}, probe: () => { end.settle(); return facts; }, draw });
    let last = 0;
    clock.loop(() => {
      if (!active) return false;
      const quiet = nearing(), plays = replay.progress();
      if (quiet !== null && plays !== null) stage.isQuiet(quiet.act, quiet.gone, 1/plays.factor);
      const idle = !latest.current.frozen && levelOf(latest.current.motion()) !== "off";
      if (facts.moving || stage.moving() || (idle && clock.now()-last >= 50)) {
        end.ask();
        last = clock.now();
      }
      return true;
    });
    return () => {
      active = false;
      el.removeEventListener("webglcontextlost", lost);
      el.removeEventListener("webglcontextrestored", restore);
      gpu.dispose();
      off();
      unpoint();
      replay.setReach(null);
      replay.setGoing(null);
      replay.setPlaced(null);
      latest.current.onApi(null);
    };
  }, [backdrop]);
  useLayoutEffect(() => place.current(), [props.scene, props.scale]);
  return <div data-region="stage" aria-hidden="true" style={{ position: "absolute", left: rect.x, top: rect.y, width: rect.w, height: rect.h, overflow: "hidden" }}>
    <canvas ref={canvas} data-cinema="fight" style={{ display: "block", width: "100%", height: "100%", imageRendering: "pixelated" }} />
    {/* Where Wren is, for the number of a blow that finds her out in her row. */}
    <span ref={wren} data-card-zone={HERO_OUT} style={{ position: "absolute", left: 0, top: 0 }} />
  </div>;
}

/** A picture of the page's rules, written into the page: before the script it is the build's own small copy of it, which has the same cells (as a drawing the name was 85 kB of the page, 2026-12-23). */
const inRules = (key: string, paints: () => Raster): (() => string) => {
  let made: string | null = null;
  return () => `url("${paintedStill(key, () => cellsOf(paints())) ?? (made ??= written(paints()))}")`;
};
/** The name as the page stands it, there before the script and the same after it; and its lantern's light. */
const NAMED = inRules("name", name), FLICKERS = inRules("lantern", () => lantern().looks);
/** Where the name stands: in the place of the title's words for it, and of the page's behind NEW RUN. */
const NAME_AT = ":is(.mine-title [data-region=title] h1,.mine-title [data-region=new-run]>h2)";
/**
 * The lantern by the name flickers as every lamp here does (2026-12-23, as asked: "something small in it lives from the first
 * moment"), by the page's rules alone, so that it does before the script too and goes on as that comes. With motion off, the
 * game's or the system's, it burns as painted. For the skin's sheet (index.tsx), which both pages have.
 */
export function lanternCss(): string {
  const { many, seen } = lantern(), at = (n: number) => `{background-position-x:${rounded(100*n/(many-1))}%}`;
  const steps = seen.flatMap((n, i) => i === 0 || n !== seen[i-1] ? [`${rounded(100*i/seen.length)}%${at(n)}`] : []);
  return `${NAME_AT}::after{content:"";position:absolute;inset:0;background-size:${100*many}% 100%;background-repeat:no-repeat}
@media (prefers-reduced-motion:no-preference){.mine-title[data-lively] ${NAME_AT.replaceAll(".mine-title ", "")}::after{animation:delve-lantern ${Math.round(seen.length*STEP)}ms step-end infinite}}
[${STILL}] ${NAME_AT}::after{animation:none!important}
@keyframes delve-lantern{${steps.join("")}}
`;
}
const rounded = (x: number): number => Math.round(x*1e3)/1e3;
/** How far down the title's page what is written under the name begins, px. */
const titleLine = (h: number, phone: boolean) => phone ? Math.round(h*.4) : Math.round(h/2)-136;
/**
 * The name in the place of the title's words for it, on a page `w` by `h` (2026-12-23, as asked: "DELVE! in yellow blocks",
 * "standing on the floor in her cellar, lit by the lamps from one side"). The words stay in the page for whoever has it read
 * out. What is written under the name begins where it began before, 136 px over a desk's middle, and stays there whatever
 * buttons stand under it. A cell of the name is as large as the scene's, or as there is room for.
 */
export function nameStyle(w: number, h: number, phone: boolean): string {
  const line = titleLine(h, phone), half = w/2;
  const cell = Math.min(h/ROWS, half/NAME.w, (line-4)/NAME.line), wide = NAME.w*cell;
  return `
  .mine-title [data-region=title]{isolation:isolate;justify-content:flex-start!important;padding-top:${line}px!important}
  .mine-title [data-words=story]{text-shadow:0 1px 3px ${I.coal},0 0 8px ${I.coal}}
  ${NAME_AT}::after{background-image:${FLICKERS()}}
  ${NAME_AT}{position:absolute;z-index:-1;left:${phone ? 0 : half/2-wide/2}px;top:${line-NAME.line*cell}px;width:${wide}px;height:${NAME.h*cell}px;margin:0;overflow:hidden;color:transparent;text-shadow:none;background:${NAMED()} 0 0/100% 100% no-repeat;image-rendering:pixelated}
`;
}

/**
 * The page behind NEW RUN under the same name (2026-12-23, as asked: "DELVE! of blocks stays standing on its ledge", "REGULAR
 * and HARD as two stone blocks, the chosen one pressed in and lit in yellow, START the yellow block NEW RUN was, at the same
 * place, BACK small beside or under it"; 2026-12-24, as asked: the other is "the same block, unlit", which looks pressable). The choice stands where the title's sentence did, and START under as much room as
 * the sentence takes: the sentence itself, unseen, keeps it. What the page has to say stands under BACK. With the wagers laid
 * out the name and the choice stand where they stood, and a phone has no room for the name over them (its page has none then).
 */
export function newRunStyle(w: number, h: number, phone: boolean, sentence: string): string {
  // A phone's title stands in the middle of the room under the name: its sentence 86 px, its buttons in one row or in two.
  const under = titleLine(h, phone), side = phone ? PHONE.edge : 0, line = under + (phone ? Math.round((h-PHONE.edge-under-96-(w/2-2*side < 424 ? 100 : 48))/2) : 0);
  const page = ".mine-title [data-region=new-run]:has(>h2)", back = `${page}>.row:has(>[data-control=back])`, laid = `${page}:has([data-region=deals])`;
  const block = ".mine-title [data-region=new-run] button[data-setting^=difficulty-]", face = GROUND.fell.strata[1]![0], down = phone ? 3 : 4, edge = phone ? 5 : 8;
  // What Hard does hangs from HARD's own left edge, in the room to its right (2026-12-24, as asked: "under HARD's own button and nowhere else"),
  // on a desk in two lines, which stand clear of START and of the lamps from 1280 wide on.
  const wide = phone ? 104 : 150, gap = 10, hard = phone ? side+wide+gap : w/4+gap/2, says = phone ? Math.min(290, w-hard-2*side) : Math.min(400, w/2-hard);
  return `
  ${block}{min-width:${wide}px!important;min-height:${phone ? 44 : 60}px;font-size:${phone ? 15 : 21}px!important;font-weight:800;letter-spacing:.08em;padding-bottom:${edge}px!important;background:${face}!important;color:${I.paper}!important;border:3px solid ${I.key}!important;box-shadow:inset 0 3px 0 ${tone(face, 4)},inset 0 -${edge}px 0 ${tone(face, -4)},0 ${down}px 0 ${I.key}!important}
  ${block}:is(:hover,:focus-visible){background:${tone(face, 2)}!important}
  ${block}[data-selected=true]{translate:0 ${down}px;padding-bottom:0!important;background:${face}!important;color:${I.flame}!important;box-shadow:inset 0 0 0 ${phone ? 3 : 4}px ${I.work},0 0 ${phone ? 12 : 22}px ${I.workDeep}!important}
  ${block}[data-selected=true]:not(:focus-visible){outline:none!important}
  ${page}{isolation:isolate;justify-content:flex-start!important;padding-top:${line}px!important${phone ? ";align-items:flex-start!important;gap:10px!important" : ""}}
  ${page}::before{content:${JSON.stringify(sentence)};visibility:hidden;text-align:center;font-size:${phone ? "var(--fs-md)" : "var(--fs-lg)"};line-height:${phone ? 1.35 : 1.55};max-width:${phone ? 300 : 380}px}
  ${page}>[aria-label=Difficulty]{position:absolute;left:${side}px;top:${line}px;width:${w/2-side}px;justify-content:${phone ? "flex-start" : "center"}}
  ${page}>*{order:2}
  ${back}{order:1;flex-direction:${phone ? "row-reverse" : "column-reverse"};align-items:${phone ? "center" : "stretch"};gap:${phone ? 8 : 10}px!important;${phone ? "" : "min-width:240px;margin-top:12px"}}
  ${phone ? `${page}>:not(.row,h2){margin-top:-6px!important}\n  ${back}>[data-control=start]{min-width:121px!important}` : `${back}>[data-control=back]{min-height:36px;font-size:16px;padding-top:4px;padding-bottom:4px;align-self:center;min-width:190px}`}
  ${page} [data-does]{position:relative}
  ${page} [data-does]>p{position:absolute;margin:0;left:0;top:calc(100% + ${phone ? 7 : 16}px);width:${says}px;${phone ? "font-size:13px;line-height:1.25" : "font-size:17px;line-height:1.35"};text-wrap:balance;text-shadow:0 1px 3px ${I.coal},0 0 8px ${I.coal}}
  ${laid} [data-does]>p{display:none}
  ${laid}::before{content:"";height:${phone ? 44 : 62}px}
  ${laid}>.row:has(>[data-control=back]){order:3;margin-top:0}
`;
}

/** The one large button of the title and of the page behind NEW RUN, a block of WORK's yellow, and the title's others, smaller (2026-12-23, as asked). */
export const FIRST = ":is(.mine-title [data-region=title]>.col>button:first-child,.mine-title [data-region=new-run]>.row>button[data-control=start])", OTHERS = ".mine-title [data-region=title]>.col>button:not(:first-child)";
export const firstStyle = (phone: boolean): string => `
  ${FIRST}{min-height:${phone ? 48 : 74}px;background:${I.work}!important;color:${I.key}!important;border:3px solid ${I.key}!important;box-shadow:inset 0 -${phone ? 5 : 9}px 0 ${I.workDeep},0 4px 0 ${I.key};font-size:${phone ? 17 : 26}px!important;font-weight:800;letter-spacing:.08em;padding-bottom:${phone ? 5 : 9}px!important}
  ${FIRST}:hover,${FIRST}:focus-visible{background:${I.flame}!important}
  ${FIRST}:active{transform:translateY(4px);box-shadow:inset 0 -5px 0 ${I.workDeep},0 0 0 ${I.key}}
  ${FIRST} [data-region=goes-on]{display:block;text-transform:none;font-size:${phone ? 12 : 16}px;font-weight:600;letter-spacing:.02em}
${phone ? "" : `  ${OTHERS}{min-height:36px;font-size:16px;padding-top:4px;padding-bottom:4px;align-self:center;min-width:190px}
`}`;

export const mineStyle = `
  .mine-title{position:absolute;inset:0;background:${I.coal};color:${I.paper}}
  .mine-title h1{font:400 70px/1 var(--font-display)!important;letter-spacing:.04em;color:${I.gold};text-shadow:0 5px ${I.bark}}
  .mine-title [data-words=story]{line-height:1.55;max-width:380px!important}
  .mine-title button:not([data-deal]){background:${I.peat}!important;border:2px solid ${I.brass}!important;border-radius:0!important;color:${I.paper}!important;letter-spacing:.14em}
  .mine-title button:not([data-deal]):hover,.mine-title button:not([data-deal]):focus-visible{background:${I.oak}!important}
  .mine-title h2{font:400 48px/1 var(--font-display)!important;letter-spacing:.04em;color:${I.gold};text-shadow:0 4px ${I.bark}}
  .mine-title button[data-selected=true]{background:${I.oak}!important;border-color:${I.gold}!important}
  .mine-title .small{line-height:1.55;text-shadow:0 2px ${I.bark}}
  /* The wagers laid out take the whole of the entrance: the page's words stand over its left half without them. */
  .mine-title>div:has([data-region=deals]){right:0!important}
`;

/**
 * The title's style on a phone (views.tsx `AtTheEntrance`): the desk's, its buttons lit by a hover only where a pointer
 * rests (a finger's tap left one lit), and its words and buttons at a phone's sizes. The desk's is the lane's own,
 * unchanged. Regression (delve-merge, 2026-12-20): the phone's rules were written into the desk's style too, and the
 * desk's title markup was no longer the lane's.
 */
export const minePhoneStyle = mineStyle.replace(
  `  .mine-title button:not([data-deal]):hover,.mine-title button:not([data-deal]):focus-visible{background:${I.oak}!important}\n`,
  `  .mine-title button:not([data-deal]):focus-visible{background:${I.oak}!important}
  @media (hover:hover){.mine-title button:not([data-deal]):hover{background:${I.oak}!important}}
`,
) + `  [data-form="phone"] .mine-title h1{font-size:32px!important;letter-spacing:.02em;text-shadow:0 2px ${I.bark}}
  [data-form="phone"] .mine-title h2{font-size:26px!important;letter-spacing:.02em;text-shadow:0 2px ${I.bark}}
  [data-form="phone"] .mine-title [data-words=story]{font-size:13px;line-height:1.35;max-width:300px!important}
  [data-form="phone"] .mine-title [data-region=title]{flex-direction:column!important;align-items:flex-start!important;justify-content:center!important;gap:10px!important}
  [data-form="phone"] .mine-title [data-region=title]>.col{flex:none!important;gap:6px!important}
  [data-form="phone"] .mine-title [data-region=title]>.col:nth-child(2){flex-direction:row!important;flex-wrap:wrap!important;min-width:0!important;width:max-content;max-width:none!important;gap:8px!important}
  [data-form="phone"] .mine-title button:not([data-deal]){min-width:0!important;padding:0 12px!important;font-size:13px!important;letter-spacing:.08em}
  /* The shortest phone has no room for his last runs beside a save that was not loaded: the save's line is the one he needs. */
  @media (max-height:330px){[data-form="phone"] .mine-title [data-region=title]:has([data-save-stale]) [data-region=past]{display:none}
    [data-form="phone"] .mine-title [data-region=title]{gap:6px!important}}
`;
