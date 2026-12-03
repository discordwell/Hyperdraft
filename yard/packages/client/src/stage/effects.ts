// Stage effects (SPEC §8.1): the hit flash fills a target's own silhouette
// with paper for 48 ms, at most 3 a second; a smear is ink lines, never a blur.

import { ColorMatrixFilter } from "pixi.js";
import { skin } from "../shared/theme/skin-a.ts";

/** A filter that paints every pixel paper, keeping alpha: the hit flash. */
export function paperFlash(): ColorMatrixFilter {
  const f = new ColorMatrixFilter();
  const hex = Number.parseInt(skin.color.paper.slice(1), 16);
  const r = ((hex >> 16) & 255) / 255;
  const g = ((hex >> 8) & 255) / 255;
  const b = (hex & 255) / 255;
  f.matrix = [0, 0, 0, 0, r, 0, 0, 0, 0, g, 0, 0, 0, 0, b, 0, 0, 0, 1, 0];
  return f;
}

/** Rate-limits flashes to `skin.motion.flashesPerSecond`. */
export class FlashBudget {
  private readonly times: number[] = [];
  take(now: number): boolean {
    while (this.times.length > 0 && this.times[0]! < now - 1000) this.times.shift();
    if (this.times.length >= skin.motion.flashesPerSecond) return false;
    this.times.push(now);
    return true;
  }
}
