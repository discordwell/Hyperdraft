// The craft that come to a dock (`art/dock`) are painted open, with a plate for their name. Away from a dock they are shut
// and nameless: that is drawn over once, in the colours each has.

import { picture } from "../fight/foes.ts";
import type { G } from "./scene.ts";

type Hue = readonly [lit: string, plain: string, shade: string, seam: string];
const HUES: Readonly<Record<string, Hue>> = {
  clinic: ["#e6e5dc", "#c9c9c1", "#8f938f", "#4a5152"],
  passenger: ["#7690ab", "#46617f", "#2d4259", "#16222f"],
};
/** Away from a dock the small one is as long as it looks, and lower. */
const LOW: Readonly<Record<string, number>> = { passenger: 0.7 };
/** Where a painting 1060 wide stands open, and where its plate is. */
const OPEN = [206, 190, 660, 414] as const, PLATE = [150, 84, 768, 112] as const;
const shut = new Map<string, HTMLCanvasElement>();

/** A craft with everything closed; null while its painting is not here yet. */
export function closed(id: string): HTMLCanvasElement | null {
  const had = shut.get(id), im = picture(`dock/${id}`);
  if (had !== undefined || im === null) return had ?? null;
  const c = document.createElement("canvas"), hue = HUES[id] ?? HUES["passenger"]!, [lit, plain, shade, seam] = hue;
  c.width = im.naturalWidth; c.height = im.naturalHeight;
  const g = c.getContext("2d") as G;
  g.drawImage(im, 0, 0);
  const [px, py, pw, ph] = PLATE;
  g.fillStyle = seam; g.fillRect(px - 4, py - 2, pw + 8, ph + 4);
  for (let i = 0; i < 6; i++) { const w = pw / 6; g.fillStyle = i % 3 === 1 ? shade : plain; g.fillRect(px + i * w + 2, py + 2, w - 4, ph - 6); g.fillStyle = lit; g.fillRect(px + i * w + 2, py + 2, w - 4, 5); }
  const [x, y, w, h] = OPEN, n = 7;
  g.fillStyle = seam; g.fillRect(x, y, w, h);
  // A shutter of broad slats, each lit along its upper edge.
  for (let i = 0; i < n; i++) {
    const s = h / n, top = y + i * s;
    g.fillStyle = plain; g.fillRect(x + 6, top + 4, w - 12, s - 8);
    g.fillStyle = shade; g.fillRect(x + 6, top + s * 0.62, w - 12, s * 0.38 - 4);
    g.fillStyle = lit; g.fillRect(x + 6, top + 4, w - 12, 5);
  }
  const falls = g.createLinearGradient(x, y, x + w, y + h);
  falls.addColorStop(0, "rgba(10,14,20,.34)"); falls.addColorStop(0.16, "rgba(10,14,20,0)"); falls.addColorStop(1, "rgba(10,14,20,.3)");
  g.fillStyle = falls; g.fillRect(x, y, w, h);
  const low = LOW[id] ?? 1, done = low === 1 ? c : document.createElement("canvas");
  if (done !== c) { done.width = c.width; done.height = Math.round(c.height * low); done.getContext("2d")!.drawImage(c, 0, 0, done.width, done.height); }
  shut.set(id, done);
  return done;
}

/** The hull of the slim Court ship, as shares of its painting: without it go the long spike and the small ones, which only a ship that fights has. */
const HULL = [[0.29, 0.69], [0.33, 0.6], [0.425, 0.478], [0.57, 0.295], [0.77, 0.15], [0.975, 0.045], [0.94, 0.14], [0.825, 0.345], [0.658, 0.53], [0.547, 0.605], [0.425, 0.672], [0.3, 0.73]] as const;
let bare: HTMLCanvasElement | null = null;
export function unarmed(id: string): HTMLCanvasElement | null {
  const im = picture(`foe/${id}`);
  if (bare !== null || im === null) return bare;
  bare = document.createElement("canvas"); bare.width = im.naturalWidth; bare.height = im.naturalHeight;
  const g = bare.getContext("2d") as G;
  g.beginPath(); HULL.forEach(([x, y], i) => (i === 0 ? g.moveTo(x * bare!.width, y * bare!.height) : g.lineTo(x * bare!.width, y * bare!.height))); g.closePath(); g.clip();
  g.drawImage(im, 0, 0);
  return bare;
}
