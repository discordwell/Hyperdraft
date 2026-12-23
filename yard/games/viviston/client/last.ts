// How she looked as her last run ended: taken from the last page, small, and kept in this browser for the title, where she
// lies far off (asked for so, 2026-12-23).

import type { DesignBox } from "../../../packages/shell/src/game.ts";
import type { Stand } from "./her-layer.tsx";
import { her } from "./her-layer.tsx";

const KEY = "yard.viviston.last", WIDE = 420;
export const lastLook = (): string | null => { try { return localStorage.getItem(KEY); } catch { return null; } };

/** Takes her picture where she stands. She is drawn anew for every picture and her canvas is empty between two of them, so it is read right after one; `tries`: in how many of the next she may be seen first. */
export function keepLook(box: DesignBox, { x, y, w }: Stand, tries = 40): () => void {
  let frame = 0;
  const look = (left: number): void => {
    const from = her()?.canvas() ?? null, h = w * 0.52;
    if (from !== null && from.width > 0) {
      const to = Object.assign(document.createElement("canvas"), { width: WIDE, height: Math.round(WIDE * 0.52) }), k = from.width / innerWidth;
      const c = to.getContext("2d", { willReadFrequently: true })!;
      c.imageSmoothingQuality = "high";
      c.drawImage(from, ((x - w / 2) * box.scale + box.offset.x) * k, ((y - h / 2) * box.scale + box.offset.y) * k, w * box.scale * k, h * box.scale * k, 0, 0, to.width, to.height);
      if (c.getImageData(to.width / 2, 0, 1, to.height).data.some((v, i) => i % 4 === 3 && v > 200)) { try { localStorage.setItem(KEY, to.toDataURL("image/webp", 0.86)); } catch { /* The title is without her. */ } return; }
    }
    if (left > 0) frame = requestAnimationFrame(() => look(left - 1));
  };
  frame = requestAnimationFrame(() => look(tries));
  return () => cancelAnimationFrame(frame);
}
