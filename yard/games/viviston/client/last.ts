// How she looked as her last run ended: taken from the last page, small, and kept in this browser for the title, where she
// lies far off (asked for so, 2026-12-23).

import type { DesignBox } from "../../../packages/shell/src/game.ts";
import type { Stand } from "./her-layer.tsx";
import { her } from "./her-layer.tsx";
import { body } from "./ship.ts";
import { ownKey } from "./keys.ts";

const KEY = ownKey("last"), WIDE = 420;
export const lastLook = (): string | null => { try { return localStorage.getItem(KEY); } catch { return null; } };

/** When her picture is taken, in ms from the page's beginning: whoever goes on at once has the first, and the last is of her as she lies there for good. */
const TAKEN = [900, 2600, 6500];
/** Takes her picture where she stands. She is drawn anew for every frame and her canvas is empty between two of them, so it is read right after one: it may take a few. */
export function keepLook(box: DesignBox, stand: Stand): () => void {
  try { localStorage.removeItem(KEY); } catch { /* There was none. */ }
  let frame = 0;
  const look = (left: number): void => { if (!take(box, stand) && left > 0) frame = requestAnimationFrame(() => look(left - 1)); };
  const waits = TAKEN.map((ms) => setTimeout(() => { cancelAnimationFrame(frame); frame = requestAnimationFrame(() => look(20)); }, ms));
  return () => { waits.forEach(clearTimeout); cancelAnimationFrame(frame); };
}
function take(box: DesignBox, { x: mid, y, w }: Stand): boolean {
  const from = her()?.canvas() ?? null, h = w * 0.52, x = mid + (body.sits?.x ?? 0) * w;
  if (from === null || from.width === 0) return false;
  const to = Object.assign(document.createElement("canvas"), { width: WIDE, height: Math.round(WIDE * 0.52) }), k = from.width / innerWidth, c = to.getContext("2d", { willReadFrequently: true })!;
  c.imageSmoothingQuality = "high";
  c.drawImage(from, ((x - w / 2) * box.scale + box.offset.x) * k, ((y - h / 2) * box.scale + box.offset.y) * k, w * box.scale * k, h * box.scale * k, 0, 0, to.width, to.height);
  if (!c.getImageData(to.width / 2, 0, 1, to.height).data.some((v, i) => i % 4 === 3 && v > 200)) return false;
  try { localStorage.setItem(KEY, to.toDataURL("image/webp", 0.86)); } catch { /* The title is without her. */ }
  return true;
}
