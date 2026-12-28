// Where a road page stands: the whole window, painted by one picture, with a layer over it that keeps the size it was
// drawn at (898 high, as wide as the window's shape asks) and scales as one. The string of lights hangs over its top.

import type { CSSProperties, MouseEventHandler, ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef } from "react";
import type { DesignBox } from "../../../../packages/shell/src/game.ts";
import { svgUrl } from "../../../../packages/shell/src/art/seed.ts";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import { ownStage, useOwnStage } from "../../../../packages/shell/src/cinema/available.ts";
import { later } from "../../../../packages/shell/src/app/later.ts";
import { levelOf } from "../../../../packages/shell/src/stage/level.ts";
import { Art } from "../../../../packages/shell/src/ui/Art.tsx";
import { photoOf } from "../art.tsx";
import { paceOf } from "../pace.ts";
import { carries } from "../passages.ts";
import { useTurning } from "../turning.ts";
import type { Standing } from "./figure.ts";
import { castOver, standingIn } from "./figure.ts";
import { PHOTO } from "./lighter.ts";
import { livingOver } from "./living.ts";
import { ROAD } from "./skin/look.ts";
import type { Lives } from "./skin/pictures/lives.ts";
import { livesOf } from "./skin/pictures/lives.ts";
import { SPOTS } from "./spots.ts";

export const HIGH = 898;
/** A picture's own width, and how much of it from the left the light in it reaches. */
const WIDE = 1728;
export const OUT_W = 1120;
/** What a cove's work comes to. */
export const upgradeWord = (cards: number, verb = "upgrade"): string => `${verb} ${cards === 1 ? "a card" : `${cards} cards`}`;

/**
 * A picture: what it is called, and what draws it. `share`: how much of a whole one's width it has, where it is a part of
 * one. `left`: only so much of it from its left edge, to be laid over the whole, at half its size where it is only light
 * that is another and not `fine`. `paint`: the picture
 * with the same paint, where only who stands in this one is another. `photo`: how its photograph lies, where that is not from
 * the left edge as those of the dark water do.
 */
export type Picture = { readonly key: string; readonly svg: () => string | Promise<string>; readonly share?: number; readonly left?: number; readonly fine?: boolean; readonly paint?: Picture; readonly photo?: CSSProperties };
/** The places' drawings are fetched with the first one asked for, on the first chart: the title waits for none of them. */
const DRAWINGS = later(() => import("./skin/pictures/index.ts"));
/** A photograph as a drawing: a place that was only ever built has no other, where a screen has no stage for it. */
async function framed(url: string): Promise<string> {
  const file = await (await fetch(url)).blob();
  const data = await new Promise<string>((done, failed) => { const r = new FileReader(); r.onload = () => done(r.result as string); r.onerror = () => failed(new Error(`${url} was not read`)); r.readAsDataURL(file); });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDE}" height="${HIGH}" viewBox="0 0 ${WIDE} ${HIGH}"><image href="${data}" width="${WIDE}" height="${HIGH}" preserveAspectRatio="xMidYMid slice"/></svg>`;
}
/** How the trading boat's photograph lies where her upper left corner is at `x`, `y` and she is drawn so large. */
export const photoOfHer = (x: number, y: number, k: number): CSSProperties => ({ left: x + PHOTO.x * k, top: y + PHOTO.y * k, width: PHOTO.w * k, height: PHOTO.h * k, backgroundSize: "100% 100%" });
/** `out`: its left part, with what is taken there gone. */
export const pictureOf = (id: string, act: number, out = false): Picture => ({
  key: `${id}-${act}${out ? "-out" : ""}`,
  ...(id.startsWith("lost:") ? { paint: pictureOf("lost", act) } : {}),
  ...(id === "cove" ? { photo: { backgroundPosition: "center", backgroundSize: "cover" } } : id === "shop" ? { photo: photoOfHer(0, 0, 1) } : {}),
  ...(out ? { left: OUT_W, fine: SPOTS[id]?.within !== undefined } : {}),
  svg: async () => {
    await DRAWINGS.want();
    const { it } = DRAWINGS.now();
    if (it === null) throw new Error("the places' drawings did not come");
    const photo = it.isPainted(id) ? undefined : photoOf(id);
    return photo === undefined ? it.picture(id, act as 1 | 2 | 3, out) : framed(photo);
  },
});

/**
 * Whether the sea's own stage has a place for what this picture shows. It is an older drawing of it then: where a screen has
 * the stage it is neither seen nor painted, and the page is dark till the place is ready (the owner, 2026-12-24: "nobody
 * meets an older drawing"). The charts and the pages of a run lost have none.
 */
export const isPlaced = (of: Picture): boolean => !/^(chart|lost)/.test(of.key);

/** The last few pictures, each painted once into pixels: a page laid over the drawing itself would wait on its clouds and
 * its water, piece by piece, each time it is drawn. */
const painted = new Map<string, Promise<HTMLCanvasElement>>();
/** Who stands in each: they come with it (figure.ts). */
const standing = new Map<string, Promise<readonly Standing[]>>();
/** What lives in each picture painted so far. */
const lives = new Map<string, Lives>();
/** Those there now, for what cannot wait for one. */
const ready = new Map<string, HTMLCanvasElement>();
export const paintedNow = (of: Picture): HTMLCanvasElement | null => ready.get(of.key) ?? null;
export const livesIn = (key: string): Lives | null => lives.get(key) ?? null;
const KEPT = 11;
/** What of a drawing is not paint: what lives in it, and who stands there. */
function peopled(key: string, drawn: string): void {
  const living = livesOf(drawn);
  if (living !== null) lives.set(key, living);
  standing.set(key, standingIn(key, drawn));
}
/** The paint of another picture, with those who stand in this one. */
async function shares({ key, svg }: Picture, of: Picture): Promise<HTMLCanvasElement> {
  const [canvas, drawn] = await Promise.all([paint(of), svg()]);
  peopled(key, drawn);
  await standing.get(key);
  ready.set(key, canvas);
  return canvas;
}

/** Paints a picture, or finds it painted; the chart asks for the next stops' before they are sailed to. */
export function paint(of: Picture): Promise<HTMLCanvasElement> {
  const { key, svg, share = 1, left, fine = false } = of;
  const known = painted.get(key) ?? (of.paint !== undefined ? shares(of, of.paint) : new Promise<HTMLCanvasElement>((done, failed) => {
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = left !== undefined ? left / (fine ? 1 : 2) : Math.round(share * Math.min(2592, Math.max(1200, innerWidth * Math.min(2, devicePixelRatio))));
      const w = left !== undefined ? WIDE / (fine ? 1 : 2) : canvas.width, h = Math.round((w * image.naturalHeight) / image.naturalWidth);
      canvas.height = h;
      // `willReadFrequently` keeps the painting off the graphics card, where Chrome lost whole layers of the larger pictures.
      canvas.getContext("2d", { willReadFrequently: true })!.drawImage(image, 0, 0, w, h);
      void standing.get(key)!.then(() => { ready.set(key, canvas); done(canvas); }, failed);
    };
    image.onerror = () => failed(new Error(`${key} did not draw`));
    void Promise.resolve(svg()).then(drawn => {
      peopled(key, drawn);
      // They stand over the whole picture, not over the part of it that has lost its light.
      if (left !== undefined) standing.set(key, Promise.resolve([]));
      image.src = svgUrl(drawn);
    }, failed);
  }));
  // One that did not come is asked for again by the next page that wants it.
  known.catch(() => { if (painted.get(key) === known) painted.delete(key); });
  painted.delete(key);
  painted.set(key, known);
  if (painted.size > KEPT) { const last = painted.keys().next().value!; painted.delete(last); ready.delete(last); standing.delete(last); }
  return known;
}

/** A picture whose light, or what else stands in it, may be taken is painted without it, once the page has been read a moment. */
export function useLightOut(choice: string, act: number, painted: boolean): void {
  useEffect(() => {
    if (!painted || ownStage() || SPOTS[choice]?.out === undefined) return;
    const t = setTimeout(() => void paint(pictureOf(choice, act, true)), 900);
    return () => clearTimeout(t);
  }, [choice, act, painted]);
}

/** `over`: what moves in it. `goes`: the place itself stands behind it now. It thins away with that, and says when it has. */
export function Painted({ of, goes, over }: { readonly of: Picture; readonly goes?: (() => void) | null | undefined; readonly over?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null), all = useRef<HTMLDivElement>(null), still = levelOf(useStore().getSnapshot().shell.settings.motion) === "off", dark = useOwnStage() && isPlaced(of);
  useLayoutEffect(() => {
    if (dark) return;
    let gone = false;
    const asked = performance.now();
    void paint(of).then(async canvas => {
      const cast = castOver(await standing.get(of.key) ?? [], canvas, still);
      if (gone) return;
      const place = ref.current, lights = livesIn(of.key), moves = still || lights === null || place === null ? null : livingOver(canvas, lights, place.offsetWidth < 1000);
      place?.replaceChildren(canvas, ...(moves === null ? [] : [moves]), ...(cast === null ? [] : [cast]));
      if (cast !== null && !still) carries(cast);
      // One that had to be painted first comes up out of the dark.
      if (performance.now() - asked > 60) for (const x of [canvas, moves, cast]) x?.animate?.([{ opacity: 0 }, { opacity: 1 }], 350);
    }, () => {});
    return () => { gone = true; };
  }, [of.key, still, dark]);
  const thins = useRef<Animation>(null);
  useEffect(() => {
    // A page that is left while it does goes on with it.
    if (goes == null) { thins.current?.cancel(); return; }
    const el = all.current;
    if (still || el === null || typeof el.animate !== "function") { goes(); return; }
    thins.current = el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 520, easing: "ease-in-out", fill: "forwards" });
    void thins.current.finished.then(goes, () => {});
  }, [goes != null]);
  // A slow machine builds the place for seconds: its photograph then, and nothing where it is there at once. Regression (a new player, 2026-12-27): half the page stayed empty long after the choices could be read.
  const cut = of.key.lastIndexOf("-"), photo = dark ? photoOf(of.key.slice(0, cut), Number(of.key.slice(cut + 1))) : undefined;
  return <div ref={all} style={{ position: "absolute", inset: 0, ...(dark ? { background: "var(--chart-sea)" } : {}) }}>{photo !== undefined && <div className="road-photo" aria-hidden="true" style={{ ...of.photo, backgroundImage: `url("${photo}")` }} />}{!dark && <><div ref={ref} className="road-picture" data-painting={of.key} aria-hidden="true" />{over}</>}</div>;
}

export const wideOf = (box: DesignBox): number => (HIGH * box.size.w) / box.size.h;

/** `open`: it lies on the sea itself, and paints none of its own. */
export function Place(props: { readonly open?: boolean; readonly box: DesignBox; readonly region: string; readonly picture?: Picture; readonly goes?: (() => void) | null; readonly shade?: string; /** What moves in the picture, under the shade. */ readonly over?: ReactNode; /** What of the place itself can be pressed, in the window's own px, under all the page asks. */ readonly under?: ReactNode; readonly children: ReactNode }) {
  const scale = props.box.size.h / HIGH;
  const page = useTurning(props.open === true ? "open" : "covered", paceOf(useStore().getSnapshot()));
  return (
    <div ref={page} data-region={props.region} data-over-sea={props.open === true ? "" : undefined} style={{ ...ROAD, position: "absolute", inset: 0, overflow: "hidden", background: props.open === true ? "none" : "var(--chart-sea)", color: "var(--pale)", textAlign: "left", fontFamily: "var(--font-body)", fontWeight: 500 }}>
      {props.picture !== undefined && <Painted of={props.picture} goes={props.goes ?? null} over={props.over} />}
      {props.shade !== undefined && <div data-shade="" style={{ position: "absolute", inset: 0, background: props.shade, pointerEvents: "none" }} />}
      <div className="road-page" data-over={props.under === undefined ? undefined : ""} style={{ position: "absolute", left: 0, top: 0, width: wideOf(props.box), height: HIGH, transform: `scale(${scale})`, transformOrigin: "0 0" }}>{props.children}</div>
      {props.under}
    </div>
  );
}

/** A relic's picture, in a square of its own size. */
export function RelicPicture(props: { readonly relic: string; readonly size: number }) {
  return <span style={{ display: "block", width: props.size, height: props.size }}><Art artKey={`relic/${props.relic}`} w={props.size} h={props.size} fit="contain" /></span>;
}

/** A mark or a line of a page set down without its ground, in the ink around it. */
export function Mark(props: { readonly svg: string; readonly size: number; readonly style?: CSSProperties }) {
  return <svg aria-hidden="true" viewBox="0 0 64 64" width={props.size} height={props.size} style={{ display: "block", overflow: "visible", ...props.style }} dangerouslySetInnerHTML={{ __html: props.svg }} />;
}

/** A quiet control of a road page: back, close, on. */
export function Quiet(props: { readonly name: string; readonly control: string; readonly onClick: MouseEventHandler; readonly moveOn?: string; readonly style?: CSSProperties }) {
  return <button type="button" className="road-quiet" data-control={props.control} data-move-on={props.moveOn} onClick={props.onClick} style={props.style}>{props.name}</button>;
}
