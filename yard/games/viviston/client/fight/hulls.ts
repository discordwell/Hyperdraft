// The enemy ships: the painted ones where the window can draw them; null, and the board draws its plain black shapes.

import { broken, withCorvettes } from "../../look/index.ts";
import { wanted } from "../../look/wanted.ts";
import { takeHulls } from "../../ship-painted/ahead.ts";
import { hullPicture } from "../../ship-painted/hulls.ts";
import type { Hulls } from "./hulls-types.ts";

export function makeHulls(host: HTMLElement): Hulls | null {
  try { const all = takeHulls(host, "hff-hulls"); return wanted ? withCorvettes(host, all) : all; } catch (e) { console.warn("the painted ships cannot be drawn here", e); return null; }
}
/** A piece of a ship that broke as a picture of this size, the same one for the same `id` as on the board. */
export const shown = async (kind: string, id: string, w: number, h: number): Promise<string> => (wanted ? await broken(kind, w, h) : null) ?? hullPicture({ kind, id, wreck: true, hurt: 1 }, w, h);
const pieces = new Map<string, HTMLImageElement>();
/** The small picture of a wreck, the same piece as the one on the board, or one so many times larger; null until it is there. */
export function piece(kind: string, id: string, more = 1): HTMLImageElement | null {
  const key = `${kind}:${id}:${more}`, had = pieces.get(key);
  if (had !== undefined) return had.complete && had.naturalWidth > 0 ? had : null;
  const im = new Image();
  pieces.set(key, im);
  shown(kind, id, 132 * more, 108 * more).then((url) => { im.src = url; }, () => undefined);
  return null;
}
