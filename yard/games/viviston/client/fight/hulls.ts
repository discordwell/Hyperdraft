// The enemy ships: the painted ones where the window can draw them; null, and the board draws its plain black shapes.

import { createHulls, hullPicture } from "../../ship-painted/hulls.ts";
import type { Hulls } from "./hulls-types.ts";

export function makeHulls(host: HTMLElement): Hulls | null {
  const c = Object.assign(document.createElement("canvas"), { className: "hff-hulls" });
  host.append(c);
  try { return createHulls(c); } catch (e) { console.warn("the painted ships cannot be drawn here", e); c.remove(); return null; }
}
const pieces = new Map<string, HTMLImageElement>();
/** The small picture of a wreck, the same piece as the one on the board; null until it is there. */
export function piece(kind: string, id: string): HTMLImageElement | null {
  const key = `${kind}:${id}`, had = pieces.get(key);
  if (had !== undefined) return had.complete && had.naturalWidth > 0 ? had : null;
  const im = new Image();
  pieces.set(key, im);
  hullPicture({ kind, id, wreck: true, hurt: 1 }, 132, 108).then((url) => { im.src = url; }, () => undefined);
  return null;
}
