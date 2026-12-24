// Pip in a painting of the road, over the paint: he breathes, blinks, his wings and his scarf stir, his lantern swings and
// its flame rises and falls on him. He is the Pip of the fights, drawn for each painting in its own light and cut into
// parts (skin/figures.ts); each part is moved by itself (skin/figure.ts), so the page paints nothing anew for it. With
// motion off he stands still. What the painting has in front of him is laid over him again.

import { svgUrl } from "../../../../packages/shell/src/art/seed.ts";
import CAST from "../pictures/cast.json";
import type { Sprite } from "../skin/figures.ts";
import { figureStyle } from "./skin/figure.ts";
import type { Figure } from "./skin/pictures/cast.ts";
import { MARK, before, castIn, fileOf, overPip } from "./skin/pictures/cast.ts";

const W = 1728, H = 898;
const FILES = Object.fromEntries(Object.entries(import.meta.glob<string>("../pictures/cast/*.webp", { eager: true, query: "?url", import: "default" })).map(([path, url]) => [path.slice(path.lastIndexOf("/") + 1, -5), url]));
const SPRITES = CAST as unknown as Readonly<Record<string, Sprite>>;

type Box = readonly [left: number, top: number, wide: number, high: number];
/** A figure as its picture stands ready: its file here, and what is painted before it. */
export type Standing = { readonly figure: Figure; readonly sprite: Sprite; readonly url: string; readonly box: Box; readonly over: HTMLImageElement | null };

const come = (src: string) => new Promise<HTMLImageElement | null>((done) => { const image = new Image(); image.onload = () => done(image); image.onerror = () => done(null); image.src = src; });

/** Everyone who stands in the drawing `svg` of the picture called `picture`, once their files are here. */
export async function standingIn(picture: string, svg: string): Promise<readonly Standing[]> {
  const all = await Promise.all((castIn(svg)?.figures ?? []).map(async (figure, i): Promise<Standing | null> => {
    const file = fileOf(picture, figure, i), sprite = SPRITES[file], url = FILES[file];
    if (sprite === undefined || url === undefined) return null;
    const [l, t, w, h] = sprite.box, box: Box = [figure.x + l * figure.h, figure.y + t * figure.h, w * figure.h, h * figure.h];
    const front = before(svg, i, box);
    const [here, over] = await Promise.all([come(url), front === null ? null : come(svgUrl(front))]);
    return here === null ? null : { figure, sprite, url, box, over };
  }));
  return all.filter((s) => s !== null);
}

/** The chart's, which a press on the title may ask for, comes behind all that the page itself waits for. */
if (typeof Image !== "undefined") Object.assign(new Image(), { fetchPriority: "low", src: FILES["mark"] });

const share = (n: number): string => `${(100 * n).toFixed(2)}%`;
const at = ([x, y]: readonly [number, number]): string => `${share(x)} ${share(y)}`;

function drawn({ figure, sprite, url, box, over }: Standing, painting: HTMLCanvasElement | null, still: boolean): HTMLElement {
  const el = document.createElement("div");
  el.className = "road-figure";
  const [l, t, w, h] = sprite.box;
  Object.assign(el.dataset, { who: figure.who, stance: figure.stance, feet: `${(-l / w).toFixed(4)} ${(-t / h).toFixed(4)} ${(1 / h).toFixed(4)}`, ...(figure.when === undefined ? {} : { when: figure.when }), ...(still ? { still: "" } : {}) });
  Object.assign(el.style, { left: share(box[0] / W), top: share(box[1] / H), width: share(box[2] / W), height: share(box[3] / H) });
  const rows = Math.ceil(sprite.cells.length / sprite.across);
  const cell = (name: string, into: HTMLElement): HTMLElement | null => {
    const i = sprite.cells.indexOf(name);
    if (i < 0) return null;
    const part = document.createElement("i"), col = i % sprite.across, row = Math.floor(i / sprite.across);
    Object.assign(part.style, { backgroundImage: `url("${url}")`, backgroundSize: `${100 * sprite.across}% ${100 * rows}%`, backgroundPosition: `${sprite.across === 1 ? 0 : (100 * col) / (sprite.across - 1)}% ${rows === 1 ? 0 : (100 * row) / (rows - 1)}%` });
    into.append(part);
    return part;
  };
  const group = (name: string, about: readonly [number, number], into: HTMLElement): HTMLElement => {
    const g = document.createElement("b");
    g.className = `fig-${name}`;
    g.style.transformOrigin = at(about);
    into.append(g);
    return g;
  };
  /** The painting's own paint over him, where something solid stands before him. */
  const front = (into: HTMLElement): void => {
    if (over === null || painting === null) return;
    const c = document.createElement("canvas"), k = painting.width / W, [x, y, w, h] = [box[0] * k, box[1] * k, box[2] * k, box[3] * k];
    [c.width, c.height] = [Math.round(w), Math.round(h)];
    const pen = c.getContext("2d", { willReadFrequently: true });
    if (pen === null) return;
    pen.drawImage(over, 0, 0, c.width, c.height);
    // Haze and lamplight are drawn after him too, and half clear: they are in the painting, and hide nothing.
    const mask = pen.getImageData(0, 0, c.width, c.height), a = mask.data;
    for (let i = 3; i < a.length; i += 4) a[i] = Math.max(0, Math.min(255, (a[i]! - 150) * 2.8));
    pen.putImageData(mask, 0, 0);
    pen.globalCompositeOperation = "source-in";
    pen.drawImage(painting, x, y, w, h, 0, 0, c.width, c.height);
    into.append(c);
  };
  // The water gives him back upside down, and what hides him there too.
  if (figure.mirror !== undefined) {
    const g = group("mirror", [0, (figure.mirror - box[1]) / box[3]], el);
    cell("mirror", g);
    front(g);
  }
  /** The lantern's own light, that rises and falls: `reach` in his heights. */
  const halo = (name: string, reach: number): void => {
    if (sprite.lit === 0) return;
    const h = document.createElement("u"), r = (reach * (figure.shines ?? figure.h)) / box[2], tall = (r * box[2]) / box[3];
    h.className = `fig-${name}`;
    Object.assign(h.style, { left: share(sprite.flame[0] - r), top: share(sprite.flame[1] - tall), width: share(2 * r), height: share(2 * tall) });
    el.append(h);
  };
  // Turned from us he stands between us and his lantern.
  const away = Math.abs(figure.look[0]) > 97;
  // What he throws on the ground goes with him where he can be gone from it.
  if (figure.when === "awake") halo("pool", 1.6);
  if (away) halo("near", 0.6);
  cell("shade", el)?.classList.add("fig-shade");
  const rig = group("breath", sprite.foot, el);
  // A part, and over it the same part as it is while the flame is low.
  const part = (name: string, into: HTMLElement): void => { cell(name, into); cell(`${name}-low`, into)?.classList.add("fig-low"); };
  const order = sprite.cells.filter((c) => !c.endsWith("-low") && c !== "shade" && c !== "mirror" && c !== "eyes");
  for (const name of order) {
    const about = name === "head" ? sprite.neck : name === "lantern" ? sprite.hook : name === "wings" ? ([sprite.foot[0], sprite.neck[1]] as const) : name === "scarf" ? sprite.neck : sprite.foot;
    const g = group(name, about, rig);
    part(name, g);
    if (name === "head" && sprite.cells.includes("eyes")) cell("eyes", group("eyes", sprite.face, g));
  }
  front(el);
  // Over what stands before him too: its light has no edge there.
  if (!away) halo("near", 0.6);
  halo("far", 1.5);
  return el;
}

/** Whether a foe of this id stands on the last page of a run it ended. */
export const standsOver = (foe: string | null | undefined): foe is string => foe != null && FILES[overPip(foe)] !== undefined;

/** Pip on the chart, `high` px from his soles to his feelers, his feet where `into` begins. */
export function layMark(into: HTMLElement, high: number, still: boolean): void {
  const sprite = SPRITES["mark"]!, [l, t, w, h] = sprite.box.map((n) => n * high) as unknown as Box, style = document.createElement("style");
  const el = drawn({ figure: { ...MARK, h: high }, sprite, url: FILES["mark"]!, box: [l, t, w, h], over: null }, null, still);
  Object.assign(el.style, { left: `${l}px`, top: `${t}px`, width: `${w}px`, height: `${h}px` });
  style.textContent = figureStyle;
  into.replaceChildren(style, el);
}

/** The layer over `painting` with everyone in it, or null where nobody stands. */
export function castOver(all: readonly Standing[], painting: HTMLCanvasElement, still: boolean): HTMLElement | null {
  if (all.length === 0) return null;
  const layer = document.createElement("div"), style = document.createElement("style");
  layer.className = "road-cast";
  style.textContent = figureStyle;
  layer.append(style, ...all.map((s) => drawn(s, painting, still)));
  return layer;
}
