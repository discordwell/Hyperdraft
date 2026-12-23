// A carriage's outline, read off its own drawing: how high what it carries stands, all along it. Its fire climbs it
// (fire.ts) and its cows stand on it (cows.ts). Lengths are px of the drawing, from the middle of its foot.

import { again } from "../../../../packages/shell/src/art/again.ts";
import type { ArtTable } from "../../../../packages/shell/src/game.ts";
import type { PoseArt } from "../../../../packages/shell/src/stage/actors.ts";
import { loadPose } from "../../../../packages/shell/src/stage/actors.ts";

export type Outline = {
  readonly art: PoseArt;
  /** Its left end, and how long it is. */
  readonly left: number;
  readonly long: number;
  /** How high it stands at `COLS` places from its left end to its right. */
  readonly tops: Float32Array;
  /** How high its deck is: what stands at its two ends. */
  readonly deck: number;
};

export const COLS = 48;
/** The highest a deck is taken to be, as a share of the carriage's length: a coach's roof runs to its ends and is no deck. */
const DECK_MOST = 0.19;

function read(art: PoseArt): Outline {
  const long = art.right - art.left;
  const tops = new Float32Array(COLS + 1);
  const c = document.createElement("canvas");
  c.width = COLS + 1;
  c.height = 64;
  const g = c.getContext("2d", { willReadFrequently: true });
  const high = art.bottom - art.top;
  g?.drawImage(art.texture.source.resource as HTMLCanvasElement, art.left, art.top, long, high, 0, 0, COLS + 1, 64);
  const a = g?.getImageData(0, 0, COLS + 1, 64).data;
  for (let x = 0; x <= COLS; x++) {
    let y = 0;
    while (y < 64 && (a?.[(y * (COLS + 1) + x) * 4 + 3] ?? 255) < 110) y++;
    tops[x] = high * (1 - y / 64);
  }
  const ends = [3, 4, 5, 6, COLS - 6, COLS - 5, COLS - 4, COLS - 3].map((i) => tops[i]!).sort((p, q) => p - q);
  return { art, left: art.left - art.feetX, long, tops, deck: Math.min(ends[2]!, DECK_MOST * long) };
}

/** The outlines of the drawings asked for, each read once; null until its picture is in. */
export class Outlines {
  private readonly art: ArtTable;
  private readonly known = new Map<string, Outline | null>();
  private readonly asked = new Map<string, Promise<void>>();
  private readonly asks: (() => void)[] = [];
  private gone = false;

  constructor(art: ArtTable) {
    this.art = art;
  }

  of(key: string, pose = "idle"): Outline | null {
    const o = this.known.get(`${key}|${pose}`);
    if (o === undefined) void this.load(key, pose);
    return o ?? null;
  }

  /** Once a drawing's outline is in: a stage whose motion is off draws again for it. */
  load(key: string, pose = "idle"): Promise<void> {
    const id = `${key}|${pose}`;
    let p = this.asked.get(id);
    if (p === undefined) {
      this.known.set(id, null);
      p = this.read(key, pose);
      this.asked.set(id, p);
    }
    return p;
  }

  /** Reads a drawing, and one the line refused again once it has come. */
  private async read(key: string, pose: string): Promise<void> {
    const a = await loadPose(this.art, key, pose);
    if (a !== null) return void this.known.set(`${key}|${pose}`, read(a));
    const url = this.art.figure(key, pose);
    if (url !== null && !this.gone) this.asks.push(again(url, () => void this.read(key, pose)));
  }

  destroy(): void {
    this.gone = true;
    for (const stop of this.asks) stop();
  }
}

/**
 * A point of a painting on the stage, for a figure standing so: `x` px from the painted part's left end and `y` from its
 * top, where that part is painted `tall` px high, however large a copy of it the page has.
 */
export function onStage(o: Outline, at: { readonly x: number; readonly y: number; readonly h: number }, tall: number, x: number, y: number): { readonly x: number; readonly y: number } {
  const k = at.h / tall;
  return { x: at.x + (at.h / (o.art.bottom - o.art.top)) * o.left + k * x, y: at.y - at.h + k * y };
}

/** How high it stands at `u` (0 to 1) of the way along. */
export function topAt(o: Outline, u: number): number {
  const x = Math.max(0, Math.min(COLS, u * COLS));
  const i = Math.min(COLS - 1, Math.floor(x));
  return o.tops[i]! + (o.tops[i + 1]! - o.tops[i]!) * (x - i);
}
