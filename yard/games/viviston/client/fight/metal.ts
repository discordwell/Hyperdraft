// What a weapon of theirs is made of: the plates of the hull it belongs to, cut out of that ship's own picture, so that the one is coloured and worn as the other is and goes on being so when the
// pictures change (asked for so, 2026-12-23). How its parts are shaped and lit is in castings.ts.
import { painted } from "../art.ts";
import type { People } from "../peoples.ts";
import { peopleOf, standIn } from "../peoples.ts";
import type { Casting, Part } from "./castings.ts";
import { picture } from "./foes.ts";

/** Sheets of its plates that repeat, the lightest first, each `side` pixels, `FINE` to a point; and what has been made of them: a casting for each part and each size. */
export type Stock = { readonly people: People; readonly grime: number; readonly seams: number; readonly bolted: boolean; readonly side: number; /** What it looks like from far away. */ readonly tone: string; readonly sheets: readonly Uint8ClampedArray[]; readonly made: Map<Part, Map<number, Casting>> };
/** Null: its picture is not here yet, and nothing of the weapon is seen. */
export type Metal = Stock | null;
export const FINE = 2;
/** How many milliseconds of a frame go into new metal, castings and pictures; and how many while nobody sees the fight yet. What is not made in time is seen as it was made before, or flat in the tone of its ship. Where the pictures take long and something still waits it is a quarter of their time: at 4 of every 400 the last of eight ships was flat for eight seconds (2026-12-23). */
const MOST = 4, HASTE = 24, FRAME = 14;
let frame = -Infinity, spent = 0, most = MOST, refused = 0, room = MOST, waits = false;
export function within<T>(make: () => T): T | null { const t = performance.now(); if (t - frame > FRAME) { room = waits ? Math.max(MOST, Math.min(HASTE, (t - frame) / 4)) : MOST; waits = false; frame = t; spent = 0; } if (spent > Math.max(most, room)) { refused++; waits = true; return null; } const made = make(); spent += performance.now() - t; return made; }
/** Draws a thing that nobody sees until all it is made of is there: in haste until then, as performance.now() counts, and after that a little of each frame. */
export async function whole(draw: () => void, until: number): Promise<void> {
  for (;;) { most = performance.now() < until ? HASTE : MOST; refused = 0; try { draw(); } finally { most = MOST; } if (refused === 0) return; await new Promise((r) => setTimeout(r, FRAME + 1)); }
}
const cut = new Map<string, Stock>();
/** Which picture a ship has. */
export const slotOf = (kind: string): string => (painted(`foe/${kind}`) === null ? `foe/${standIn(kind)}` : `foe/${kind}`);
export function metalOf(kind: string): Metal {
  const slot = slotOf(kind), had = cut.get(slot); if (had !== undefined) return had;
  const im = picture(slot), made = im === null ? null : within(() => plates(im, peopleOf(kind) ?? "melk")); if (made !== null) cut.set(slot, made); return made;
}
const canvas = (w: number, h: number): readonly [HTMLCanvasElement, CanvasRenderingContext2D] => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d", { willReadFrequently: true }) as CanvasRenderingContext2D]; };
type P3 = readonly [number, number, number];
const lum = ([r, g, b]: P3): number => (r + 2 * g + b) / 4;
/** How a people's metal is: how far up among the lights of its picture it lies; how rough a sheet may be, since its shape is told by the light on it and a loud plate hid that, and how dirty; how far it is from one seam to the next, in points; and whether its plates are bolted there, each of another make. */
const LOOKS: Readonly<Record<People, { readonly share: number; readonly rough: number; readonly grime: number; readonly seams: number; readonly bolted: boolean }>> = {
  melk: { share: 0.52, rough: 24, grime: 0.6, seams: 25, bolted: true }, bitaxi: { share: 0.82, rough: 7, grime: 0.16, seams: 26, bolted: false }, court: { share: 0.5, rough: 4, grime: 0.08, seams: 0, bolted: false },
};
type Patch = { readonly x: number; readonly y: number; readonly side: number; readonly n: number; readonly mean: number; readonly rough: number };
/** How large a sheet is, in points. */
const SHEET = 46;
/** The clearest plates of a hull, a sheet of each: all metal, as light as its lit side, no sky and nothing that glows. */
function plates(im: HTMLImageElement, people: People): Stock {
  const { share, rough: most, grime, seams, bolted } = LOOKS[people], W = 240, k = W / im.naturalWidth, H = Math.round(im.naturalHeight * k), [, g] = canvas(W, H); g.drawImage(im, 0, 0, W, H); const { data } = g.getImageData(0, 0, W, H);
  // What it is built of, by that share of its picture: the colour the plates below are drawn to. Its places are counted by how light they are.
  const bins = new Float64Array(256 * 4); let count = 0;
  for (let o = 0; o < data.length; o += 8) {
    const r = data[o] as number, e = data[o + 1] as number, b = data[o + 2] as number; if ((data[o + 3] as number) <= 250 || r - b >= 46) continue;
    const at = ((r + 2 * e + b) >> 2) * 4; bins[at] = (bins[at] as number) + r; bins[at + 1] = (bins[at + 1] as number) + e; bins[at + 2] = (bins[at + 2] as number) + b; bins[at + 3] = (bins[at + 3] as number) + 1; count++;
  }
  const some = [0, 0, 0, 0]; for (let l = 0, seen = 0; l < 256; l++) { const n = bins[l * 4 + 3] as number; if (seen + n > count * (share - 0.05) && seen < count * (share + 0.05)) for (let i = 0; i < 4; i++) some[i] = (some[i] as number) + (bins[l * 4 + i] as number); seen += n; }
  const many = some[3] as number, tone = some.slice(0, 3).map((n) => n / Math.max(1, many)) as unknown as P3, want = many > 0 ? lum(tone) : 80, best: Patch[] = [];
  for (const side of [36, 26, 18, 12, 8]) {
    const all: Patch[] = [], step = Math.max(2, Math.round(side / 7)), fine = Math.max(2, Math.round(side / 9));
    for (let y = 0; y + side <= H; y += step) for (let x = 0; x + side <= W; x += step) {
      let sum = 0, square = 0, hot = 0, whole = true; for (let j = y; whole && j < y + side; j += fine) for (let i = x; i < x + side; i += fine) { const o = (j * W + i) * 4, r = data[o] as number, b = data[o + 2] as number; if ((data[o + 3] as number) < 250) { whole = false; break; } const l = (r + 2 * (data[o + 1] as number) + b) / 4; sum += l; square += l * l; hot += Math.max(0, r - b - 34); }
      if (!whole) continue; const many = Math.ceil(side / fine) ** 2, mean = sum / many, rough = Math.sqrt(Math.max(0, square / many - mean * mean)); all.push({ x, y, side, mean, rough, n: -Math.abs(rough - 18) - (60 * hot) / many - 0.5 * Math.abs(want - mean) });
    }
    for (const p of all.sort((a, b) => b.n - a.n)) { if (best.length >= 4) break; if (best.every((q) => Math.abs(q.x - p.x) >= Math.min(q.side, p.side) * 0.8 || Math.abs(q.y - p.y) >= Math.min(q.side, p.side) * 0.8)) best.push(p); }
    if (best.length >= 3) break;
  }
  const s = SHEET * FINE;
  const sheets = best.toSorted((a, b) => b.mean - a.mean).map((p): Uint8ClampedArray => {
    // Each edge fades into what lies half a sheet further on: laid out beside its mirror image it made faces.
    const [tile, t] = canvas(s, s); t.imageSmoothingQuality = "high"; t.drawImage(im, p.x / k, p.y / k, p.side / k, p.side / k, 0, 0, s, s);
    for (const [x, y] of [[s, 0], [0, s]] as const) {
      const [over, o] = canvas(s, s), fade = o.createLinearGradient(0, 0, x, y); for (const half of [-0.5, 0.5]) o.drawImage(tile, x * half, y * half);
      for (const [at, how] of [[0, 1], [0.35, 0], [0.65, 0], [1, 1]] as const) fade.addColorStop(at, `rgba(0,0,0,${how})`); o.globalCompositeOperation = "destination-in"; o.fillStyle = fade; o.fillRect(0, 0, s, s); t.drawImage(over, 0, 0);
    }
    // Smoothed to one roughness, and most of the way to one colour: they are all of one ship.
    const d = t.getImageData(0, 0, s, s).data, sum = [0, 0, 0]; for (let o = 0; o < d.length; o++) if (o % 4 < 3) sum[o % 4] = (sum[o % 4] as number) + (d[o] as number); const mean = sum.map((q) => q / (s * s)), calm = Math.min(1.2, most / Math.max(1, p.rough));
    for (let o = 0; o < d.length; o++) if (o % 4 < 3) { const q = mean[o % 4] as number; d[o] = q + (((tone[o % 4] as number) - q) * 0.84) + ((d[o] as number) - q) * calm; } return d;
  });
  return { people, grime, seams, bolted, side: s, tone: `rgb(${tone.map((n) => Math.round(n * 0.7)).join(" ")})`, sheets: sheets.length > 0 ? sheets : [new Uint8ClampedArray(s * s * 4).fill(64)], made: new Map() };
}
