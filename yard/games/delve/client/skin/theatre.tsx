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
import { LEAVES } from "../her-times.ts";
import { useLively, usePace } from "../lively.ts";
import { comesOnFoot } from "../turns.ts";
import { live } from "./alive.ts";
import { STEP } from "./lives.ts";
import { cellsOf, surface, written } from "./paint.ts";
import { DigScene, ROWS, type DigRoom } from "./digs.ts";
import { groundBy, groundKey, groundLater, groundSoon } from "./grounds.ts";
import { room as placeRoom, unitOf } from "./rooms.ts";
import { howItLies } from "../adder.tsx";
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

/** The title's scene. Until the page's script has come and paints it, the page shows it as the build painted it (the YARD kit, 2026-12-22: half the title was plain blue for nine seconds on the owner's line). `empty`: without Wren before the gate, where the wagers lie over her place. */
export function Descent({ empty = false }: { readonly empty?: boolean }) {
  const early = useEarlyPainting("title", () => titleStill(MINE.w, MINE.h), titleHero);
  return <>
    <Scenery scene="title" paints={mine} of={MINE} wears={{ ...LAID, ...early }} />
    {!empty && <AtTheGate />}
  </>;
}

/** How often (ms) the title's own things may be drawn again. */
const TITLE_FRAME = 80;

/** Since when she stands before the gate, and when she was last seen there: from the title to the page behind NEW RUN she stands on as she stood. */
let stood = { began: 0, seen: -Infinity };

/** The title's Wren while she stands there and may walk: how to have her set out, and how long ago she did. */
let gate: { readonly sets: () => void; readonly left: () => number | null } | null = null;
/** Whether she is gone from before the title's gate, or nobody stood there; asked of her for the first time, she sets out. The page she goes to waits for it (views.tsx `whole`). */
export function isGoneFromGate(): boolean {
  if (gate === null) return true;
  const left = gate.left();
  if (left === null) gate.sets();
  return left !== null && left >= LEAVES.ms;
}

/** Wren before the gate and what knocks behind it (title.ts), a pixel to a cell over the scene. She stands still where nothing moves, and nobody knocks. */
function AtTheGate() {
  const canvas = useRef<HTMLCanvasElement>(null), lively = useLively(), pace = usePace();
  useLayoutEffect(() => {
    const el = canvas.current!, ctx = el.getContext("2d");
    if (ctx === null) return;
    let set: number | null = null;
    const left = () => set === null ? null : (performance.now()-set)/pace;
    const now = performance.now(), began = now-stood.seen < 100 ? stood.began : now;
    let life: TitleLife | null = null, heard = knocksBy(now-began+KNOCK.ahead), last = 0, frame = 0;
    const stamp: Stamp = (image, x, y, w, h, opacity = 1) => {
      ctx.globalAlpha = opacity;
      ctx.drawImage(image, x, y, w, h);
    };
    const draw = () => life?.draw(stamp, () => ctx.clearRect(0, 0, el.width, el.height), performance.now()-began, lively, left());
    [el.width, el.height] = [MINE.w, MINE.h];
    ctx.imageSmoothingEnabled = false;
    life = new TitleLife(MINE.w, MINE.h, mine(MINE.w, MINE.h));
    draw();
    const early = setTimeout(() => lively && life?.isReady === false && groundLater(groundKey("gate", MINE.w, MINE.h), (paints) => void life?.ready(paints)), KNOCK.first/2);
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (now-last < TITLE_FRAME && set === null) return;
      last = now;
      draw();
      // Asked for a little ahead, so that the music has stepped back as it falls, and it falls as the bars are seen to jump.
      const t = performance.now()-began, n = knocksBy(t+KNOCK.ahead);
      if (n > heard) knocks(KNOCK.blows.map((ms) => ms+Math.max(0, KNOCK.first+(n-1)*KNOCK.every-t)));
      heard = n;
    };
    if (lively) {
      frame = requestAnimationFrame(loop);
      gate = { left, sets: () => {
        set = performance.now();
        const page = el.closest<HTMLElement>(".mine-title");
        page?.style.setProperty("--leaves-ms", `${LEAVES.ms*pace}ms`);
        page?.setAttribute("data-leaves", "");
      } };
    }
    return () => {
      gate = null;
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
/** Where the stage ends, for the page's turn (../turns.ts `GROUND_CSS`): of the page that goes only what lies under that is seen over this one. */
const stageEnds = (at: string): void => document.documentElement.style.setProperty("--stage-foot", at);
/** With Wren in it (digs.ts), under the page's own things. */
export function WonRoom(props: OpenRoom & { readonly strikes: Strikes | null; readonly won: WonPaint; /** What is offered: another choice, another blow. */ readonly offers: string }) {
  const canvas = useRef<HTMLCanvasElement>(null), latest = useRef(props), dug = useRef(props.made), struck = useRef<object | null>(props.strikes?.of ?? null);
  const stage = useRef<{ readonly scene: DigScene; readonly draw: () => void; readonly slow: number; readonly ends: () => void } | null>(null);
  // The rock as it was open on the choice before, which it is until her blow opens it on the next.
  const before = useRef<Rock | null>(null), shown = useRef(props.won.rock);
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
      const now = performance.now(), up = p.lively ? scene.risen(now) : 1, opened = !p.lively || scene.open(now);
      const r = opened ? p.won.rock : before.current ?? p.won.rock, image = surface(rock(r, opened || before.current !== null));
      behind(paint(null), p.won, p.room, r.h, () => up < 1 ? rises(ctx, cell, paint(null), r, image, up) : paint(null)(image, 0, 0, r.w, r.h));
      scene.draw(paint(null), paint, now, p, !p.lively);
    }
    function ends() {
      const { top, height } = el.getBoundingClientRect();
      stageEnds(`${Math.round(top+height*latest.current.won.high/(rows*latest.current.room.unit))}px`);
    }
    const { lively, won: { breaks } } = latest.current;
    if (lively && breaks !== null) scene.breaks(performance.now(), breaks.first, true);
    stage.current = { scene, draw, slow, ends };
    draw();
    // The room is nearer on a phone than the fight's stage was: nothing of the fight's page is seen over it.
    if (form === "phone") stageEnds("100%");
    else ends();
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
    const next = props.offers !== offered.current;
    if (next) s?.ends();
    if (next && props.lively && breaks !== null) {
      before.current = shown.current;
      s?.scene.breaks(performance.now(), breaks.next, false);
    }
    offered.current = props.offers;
    shown.current = props.won.rock;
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

/** The rock comes up out of the ground a column of blocks after another, the one before her first and the one at the page's edge last, `up` of the way there; what is under its foot comes as it does. */
function rises(ctx: CanvasRenderingContext2D, [cw, ch]: readonly [number, number], stamp: Stamp, { from, foot, w, h }: Rock, image: HTMLCanvasElement, up: number) {
  const part = (x: number, y: number, wide: number, high: number, down: number, opacity: number) => {
    ctx.save();
    ctx.setTransform(cw, 0, 0, ch, 0, 0);
    ctx.beginPath();
    ctx.rect(x, y, wide, high);
    ctx.clip();
    stamp(image, 0, down, w, h, opacity);
    ctx.restore();
  };
  part(0, foot, w, h-foot, 0, up);
  for (let x = from; x < w; x += BLOCK) {
    const still = 1-Math.min(1, Math.max(0, up*1.7-.7*(x-from)/(w-from)));
    part(x, 0, BLOCK, foot, Math.round(still*still*foot), 1);
  }
}
const BLOCK = 12;

/** The won fight's room behind her: `cells` across and `rows` down; `stands` draws the rock in it. */
function behind(stamp: Stamp, { place, hour, high, lies }: WonPaint, { unit, home, floor, w: cells }: DigRoom, rows: number, stands: () => void) {
  const rw = Math.ceil(cells), rh = Math.ceil(high/unit), low = rows-Math.round(high/unit);
  stamp(surface(groundBy(groundKey("fight", place, rw, rh, false, { burning: 3 }, hour))), 0, high/unit-rh, rw, rh);
  stamp(surface(groundBy(groundKey("brink", groundOf(place, hour), rw, low, hour))), 0, high/unit, rw, low);
  stands();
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
      // The page goes, and the browser is about to keep its picture (packages/shell/src/app/turn.ts): it is the last one drawn.
      // Regression (the lesson filmed, 2026-12-24): a board that opened while the one before still played had Wren home and
      // whoever she had felled gone in one frame, and that was the picture which faded.
      if ("goesFrom" in document.documentElement.dataset) return;
      const p = latest.current, { w, h } = p.scene.rect;
      fitCanvas(el, w, h, p.scale, p.form);
      gpu.begin(w, h);
      // Who the noise woke comes in over the course, where this picture does not reach: the page has one there for as long (den.tsx).
      // So has it for the feet of the King's house.
      const hollow = document.querySelector<HTMLCanvasElement>("canvas[data-from-hollow], canvas[data-over-course]"), over = hollow?.getContext("2d") ?? null, unit = unitOf(p.scene.rect);
      // And for whoever falls last, whom the page after the fight has lying on the ground under this picture (last-fell.tsx).
      const low = document.querySelector<HTMLCanvasElement>("canvas[data-under-stage]"), under = low?.getContext("2d") ?? null;
      over?.clearRect(0, 0, hollow!.width, hollow!.height);
      under?.clearRect(0, 0, low!.width, low!.height);
      const on = (ctx: CanvasRenderingContext2D | null, top: number): Stamp | null => ctx === null ? null : (image, x, y, w, h, alpha = 1) => {
        ctx.globalAlpha = alpha;
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(image, x/unit, (y-top)/unit, w/unit, h/unit);
      };
      if (stage.boss.asksHowHeLies()) stage.boss.toldHowHeLies(howItLies(p.scene.rect));
      const drawn = stage.draw(gpu.stamp, { level: levelOf(p.motion()), frozen: p.frozen }, on(over, 0), on(under, h));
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
      const neck = document.querySelector<HTMLElement>('[data-adder="neck"]');
      if (neck !== null) neck.style.visibility = stage.boss.hasNeck() ? "hidden" : "";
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
    if (comesOnFoot() && !latest.current.frozen) {
      stage.herComes();
      draw();
    }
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
  // Where it ends in the window, for the page's turn to read (turns.ts).
  useLayoutEffect(() => document.documentElement.style.setProperty("--stage-foot", `${Math.round(canvas.current!.getBoundingClientRect().bottom)}px`), [rect.h, props.scale]);
  return <div data-region="stage" aria-hidden="true" style={{ position: "absolute", left: rect.x, top: rect.y, width: rect.w, height: rect.h, overflow: "hidden" }}>
    <canvas ref={canvas} data-cinema="fight" style={{ display: "block", width: "100%", height: "100%", imageRendering: "pixelated" }} />
    {/* Where Wren is, for the number of a blow that finds her out in her row. */}
    <span ref={wren} data-card-zone={HERO_OUT} style={{ position: "absolute", left: 0, top: 0 }} />
  </div>;
}

/** A picture of the page's rules, written into the page: before the script it is the build's own small copy of it, which has the same cells (as a drawing the name was 85 kB of the page, 2026-12-23). */
export const inRules = (key: string, paints: () => Raster): (() => string) => {
  let made: string | null = null;
  return () => `url("${paintedStill(key, () => cellsOf(paints())) ?? (made ??= written(paints()))}")`;
};
/** The name as the page stands it, there before the script and the same after it; and its lantern's light. */
const NAMED = inRules("name", name), FLICKERS = inRules("lantern", () => lantern().looks);
/** Where the name stands: in the place of the title's words for it, and of the wagers' page's. */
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
export const titleLine = (h: number, phone: boolean) => phone ? Math.round(h*.4) : Math.round(h/2)-136;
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
  .mine-title [data-region=title]{isolation:isolate}
  ${NAME_AT}::after{background-image:${FLICKERS()}}
  ${NAME_AT}{position:absolute;z-index:-1;left:${phone ? 0 : half/2-wide/2}px;top:${line-NAME.line*cell}px;width:${wide}px;height:${NAME.h*cell}px;margin:0;overflow:hidden;color:transparent;text-shadow:none;background:${NAMED()} 0 0/100% 100% no-repeat;image-rendering:pixelated}
`;
}

/**
 * The wagers' page (title.tsx `WagersPage`) under the same name in the same place, on a desk: a phone has no room for it
 * over them, and its page has none.
 */
export const wagersStyle = (h: number, phone: boolean): string => phone ? "" : `
  .mine-title [data-region=new-run]:has(>h2){isolation:isolate;justify-content:flex-start!important;padding-top:${titleLine(h, phone)}px!important}
`;

/** What stands over the mine's entrance, on the title and the wagers' page. A hover lights a button only where a pointer rests: on a phone a finger's tap left one lit. */
export const mineStyle = (phone: boolean): string => {
  const button = ".mine-title button:not([data-deal])", lit = `{background:${I.oak}!important}`;
  return `
  .mine-title{position:absolute;inset:0;background:${I.coal};color:${I.paper}}
  ${button}{background:${I.peat}!important;border:2px solid ${I.brass}!important;border-radius:0!important;color:${I.paper}!important;letter-spacing:.08em}
  ${phone ? `${button}:focus-visible${lit}` : `${button}:is(:hover,:focus-visible)${lit}`}
  .mine-title :is(p,.small){margin:0;text-shadow:0 1px 3px ${I.coal},0 0 8px ${I.coal};text-wrap:balance}
  /* The wagers laid out take the whole of the entrance. */
  .mine-title>div:has([data-region=deals]){right:0!important}
`;
};
