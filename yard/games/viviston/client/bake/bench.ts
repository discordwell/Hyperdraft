// Whatever body stands behind the seam (`client/ship.ts`), alone on a page, and the small pictures that are taken of it: `bake.mjs` asks for them. Nothing here knows which body it is.
import { CARDS } from "../../content/cards.ts";
import { ARMS } from "../../content/arms.ts";
import type { CardOffer } from "../../rules/types.ts";
import type { Reach, Spot } from "../fight/arms-types.ts";
import { rules } from "../fight/rules.ts";
import type { Hand } from "../fight/seam.ts";
import { lookOf, partsOf } from "../her.ts";
import { along, boxPart, paintNumber } from "../racks.ts";
import type { Part, View } from "../ship.ts";
import { body } from "../ship.ts";
import { STARTER_BODY } from "../start.ts";

const $ = (id: string): HTMLElement => document.getElementById(id) as HTMLElement, wait = (ms: number): Promise<void> => new Promise((ok) => setTimeout(ok, ms));
const her = body.make($("her"), { still: true, quality: "high" }), arms = body.arms($("arms")), W = innerWidth, H = innerHeight, D = devicePixelRatio;
arms.size(W, H, D);
/** Out of sight, and still in its place. */
const HIDDEN = 0.97;
const paper = (w: number, h: number): readonly [HTMLCanvasElement, CanvasRenderingContext2D] => { const c = document.createElement("canvas"); c.width = Math.round(w); c.height = Math.round(h); return [c, c.getContext("2d", { willReadFrequently: true }) as CanvasRenderingContext2D]; };
/** What is seen in these layers now, on nothing. */
function taken(...layers: readonly HTMLElement[]): HTMLCanvasElement { const [c, g] = paper(W * D, H * D); for (const at of layers) for (const q of at.querySelectorAll("canvas")) if (q.width > 0) g.drawImage(q, 0, 0, c.width, c.height); return c; }
const dots = (c: HTMLCanvasElement): Uint8ClampedArray => (c.getContext("2d") as CanvasRenderingContext2D).getImageData(0, 0, c.width, c.height).data;
const written = (c: HTMLCanvasElement, q = 0.9): string => c.toDataURL("image/webp", q);
/** Cut to what is on it, and no larger than this. */
function fitted(c: HTMLCanvasElement, w: number, h: number, exact = false): HTMLCanvasElement {
  const a = dots(c); let [l, t, r, b] = [c.width, c.height, 0, 0];
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (a[(y * c.width + x) * 4 + 3]! > 100) { l = Math.min(l, x); r = Math.max(r, x + 1); t = Math.min(t, y); b = Math.max(b, y + 1); }
  if (r <= l) throw new Error("there is nothing on the picture");
  const k = Math.min(w / (r - l), h / (b - t), exact ? Infinity : 1), [o, g] = paper((r - l) * k, (b - t) * k); g.imageSmoothingQuality = "high"; g.drawImage(c, l, t, r - l, b - t, 0, 0, o.width, o.height); return o;
}
const settled = async (): Promise<void> => { for (let i = 0; her.coming() && i < 600; i++) await wait(50); if (her.coming()) throw new Error("she never came"); /* a body may draw what it was told with the next picture of the page */ for (let i = 0; i < 2; i++) await new Promise((ok) => requestAnimationFrame(ok)); };
const show = async (parts: readonly Part[], view: View, hang: boolean): Promise<void> => { await her.tell({ parts, view, hang }); await settled(); };
const NOTHING = [{ id: "way", kind: "way", size: 0 }] as const;

/** All of her as she sets out, on nothing. */
export async function whole(w: number, h: number, bare = false): Promise<HTMLCanvasElement> {
  await show(bare ? NOTHING : partsOf(STARTER_BODY), { is: "whole", at: { x: W / 2, y: H * 0.42 }, long: Math.min(W * 0.94, (H * 0.94) / body.high) }, !bare); arms.draw([], 0, true);
  return fitted(taken($("her")), w, h);
}
let near = 1;
/** One thing on her by itself: what is not there when only that is out of sight. */
async function alone(part: Part, fills: number): Promise<HTMLCanvasElement> {
  const at = { x: W / 2, y: H / 2 }, view = (near: number): View => ({ is: "close", part: part.id, at, near, most: 400 });
  // How near one has to come is read off her, beginning with what was right for the last thing.
  for (let i = 0; i < 4; i++) { await show([part], view(near), false); const r = her.place(part.id)?.r ?? 0; if (r <= 0) throw new Error(`${part.what ?? part.id} has no place on her`); const by = (fills * Math.min(W, H)) / r; if (Math.abs(by - 1) < 0.04) break; near = Math.min(8, Math.max(0.1, near * by)); }
  const c = taken($("her")); await show([{ ...part, hurt: HIDDEN }], view(near), false);
  const a = dots(c), b = dots(taken($("her"))), w = c.width, h = c.height, n = w * h, far = new Uint8Array(n), out = new Uint8Array(n), todo = new Int32Array(n); let head = 0, tail = 0;
  for (let i = 0; i < n; i++) {
    far[i] = Math.min(255, Math.max(...[0, 1, 2, 3].map((k) => Math.abs(a[i * 4 + k]! - b[i * 4 + k]!))));
    // Where she is only darker, and of the same colour, its shadow lies on her: that is not it.
    const dim = [0, 1, 2].map((k) => (a[i * 4 + k]! + 6) / (b[i * 4 + k]! + 6)), most = Math.max(...dim); if (most < 1.03 && most - Math.min(...dim) < 0.2 && Math.min(...dim) > 0.35 && a[i * 4 + 3] === b[i * 4 + 3]) far[i] = 0;
  }
  // What cannot be reached from the border is it too, though it has the colour of what lay behind it.
  const reach = (i: number): void => { if (out[i] === 0 && far[i]! < 14) { out[i] = 1; todo[tail++] = i; } };
  for (let x = 0; x < w; x++) { reach(x); reach((h - 1) * w + x); } for (let y = 0; y < h; y++) { reach(y * w); reach(y * w + w - 1); }
  while (head < tail) { const i = todo[head++]!, x = i % w; if (x > 0) reach(i - 1); if (x < w - 1) reach(i + 1); if (i >= w) reach(i - w); if (i < n - w) reach(i + w); }
  // Specks of light and shadow that it threw on her stay with her: only the largest piece is it.
  const piece = new Int32Array(n); let best = 0, most = 0;
  for (let s = 0, id = 0; s < n; s++) { if (out[s] === 1 || piece[s] !== 0) continue; id++; head = tail = 0; todo[tail++] = s; piece[s] = id; while (head < tail) { const i = todo[head++]!, x = i % w; for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) if (j >= 0 && j < n && out[j] === 0 && piece[j] === 0) { piece[j] = id; todo[tail++] = j; } } if (tail > most) { most = tail; best = id; } }
  if (most < n * 0.002) throw new Error(`${part.what ?? part.id} is not seen on her`);
  // A container has no hollows: whatever lies between two places of it, across and also up and down, is it too. (A red one before red looks like its shadow in places.)
  if (part.kind === "container") {
    const ends = (many: number, long: number, at: (m: number, l: number) => number): Int32Array => { const e = new Int32Array(many * 2).fill(-1); for (let m = 0; m < many; m++) for (let l = 0; l < long; l++) if (piece[at(m, l)] === best) { if (e[m * 2] === -1) e[m * 2] = l; e[m * 2 + 1] = l; } return e; };
    const rows = ends(h, w, (y, x) => y * w + x), columns = ends(w, h, (x, y) => y * w + x), within = (e: Int32Array, m: number, l: number): boolean => e[m * 2]! >= 0 && l >= e[m * 2]! && l <= e[m * 2 + 1]!;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (within(rows, y, x) && within(columns, x, y)) piece[y * w + x] = best;
  }
  for (let i = 0; i < n; i++) if (piece[i] !== best) a[i * 4 + 3] = 0; else if ([i - 1, i + 1, i - w, i + w].some((j) => piece[j] !== best)) a[i * 4 + 3] = a[i * 4 + 3]! / 2;
  (c.getContext("2d") as CanvasRenderingContext2D).putImageData(new ImageData(a as Uint8ClampedArray<ArrayBuffer>, w, h), 0, 0); return c;
}
/** A container of this colour, in whichever berth her body has it. */
async function painted(colour: number): Promise<Part> {
  if (berths.length === 0) { const all = Array.from({ length: 16 }, (_, i): Part => ({ id: boxPart(i), kind: "container", origin: "cargo", at: along(i, 16) })); await show(all, { is: "whole", at: { x: W / 2, y: H / 2 }, long: W }, false); berths.push(...all.map((part) => ({ part, colour: paintNumber(her.paint(part.id) ?? "") }))); }
  const has = berths.find((b) => b.colour === colour); if (has === undefined) throw new Error(`no berth of hers has the paint ${colour}`); return has.part;
}
const berths: { readonly part: Part; readonly colour: number }[] = [];
/** The piece of her that an arm hangs from, and the place it grows out of: the same behind every hand, so it is taken once. */
let above: Promise<{ readonly on: HTMLCanvasElement; readonly root: NonNullable<ReturnType<typeof her.under>> }> | null = null;
async function keel(): Promise<Awaited<NonNullable<typeof above>>> {
  const long = W * 3.4, view = (x: number, y: number): View => ({ is: "whole", at: { x, y }, long });
  await show(NOTHING, view(W / 2, H / 2), false); const rib = her.place("rib:2"), hung = rib === null ? null : her.under(rib.x); if (hung === null) throw new Error("no arm can grow under her middle rib");
  await show(NOTHING, view(W / 2 + W * 0.36 - hung.x, H / 2 + H * 0.13 - hung.y), false); const root = her.under(W * 0.36); if (root === null) throw new Error("no arm can grow there");
  return { on: taken($("her")), root };
}
/** A hand of hers as it hangs before the fight takes it, on the ground these pictures have. */
async function hand(look: Pick<Reach, "looks" | "metal" | "arm">): Promise<HTMLCanvasElement> {
  const { on, root } = await (above ??= keel());
  const palm: Spot = { x: W * 0.52, y: H * 0.60 }, reach: Reach = { id: "one", ...look, root, out: { x: root.nx, y: root.ny }, tone: root.tone, palm, on: null, size: H * 0.098, shut: 0, tremble: 0, tired: 0, limp: 0, lit: 0 };
  // What draws her arms may still be on its way: it is asked until something is there.
  for (let i = 0; ; i++) { arms.draw([{ ...reach, tired: i % 2 ? 0.001 : 0 }], i / 60, true); await wait(60); if (dots(taken($("arms"))).some((v, k) => k % 4 === 3 && v > 100)) break; if (i > 200) throw new Error("her arms were never drawn"); }
  const [c, g] = paper(W * D, H * D), light = g.createRadialGradient(c.width / 2, c.height * 0.62, 0, c.width / 2, c.height * 0.62, c.width * 0.62); light.addColorStop(0, "#335b61"); light.addColorStop(0.55, "#22383f"); light.addColorStop(1, "#10191e");
  g.fillStyle = light; g.fillRect(0, 0, c.width, c.height); g.drawImage(on, 0, 0); g.drawImage(taken($("arms")), 0, 0); arms.draw([], 0, true); return fitted(c, 640, 520);
}

const kinds = Object.keys(ARMS).filter((k) => k !== "plain"), offer = (id: string, way: CardOffer["way"]): CardOffer => ({ id, way, level: way === null ? 0 : 1 }) as CardOffer;
const [theirs, mine] = [true, false].map((took) => Object.entries(CARDS).filter(([, c]) => (c.family === "taken") === took).map(([id]) => id)) as [string[], string[]];
/** Every picture there is, by the file it goes to. */
const PICTURES: Readonly<Record<string, () => Promise<string>>> = {
  "art/ship/start.webp": async () => written(await whole(1400, 520), 0.86),
  "art/ship/chart.webp": async () => written(await whole(420, 156), 0.88),
  "client/sign/her.svg": async () => sign(await whole(480, 480, true)),
  ...Object.fromEntries(Array.from({ length: 6 }, (_, i) => [`client/art/box/${i}.webp`, async () => written(fitted(await alone(await painted(i), 0.42), 320, 320, true), 0.86)])),
  ...Object.fromEntries(kinds.map((kind) => [`art/arm/${kind}.webp`, async () => written(await hand({ looks: "plain", metal: false, arm: kind }), 0.86)])),
  ...Object.fromEntries(mine.flatMap((id) => ([null, "own", "metal"] as const).map((way) => [`art/part/${id}${way === null ? "" : `-${way}`}.webp`, async () => written(await hand(rules.looks(offer(id, way) as unknown as Hand)), 0.86)]))),
  ...Object.fromEntries(theirs.map((id) => [`client/art/organ/${id}.webp`, async () => written(fitted(await alone({ ...lookOf(offer(id, null), "one"), size: 1.6, at: along(7, 16) }, 0.42), 900, 840), 0.88)])),
};

/** Her outline as the sign in the bar: one shape in a square of 48. */
function sign(c: HTMLCanvasElement): string {
  const a = dots(c), w = c.width, h = c.height, on = (x: number, y: number): boolean => x >= 0 && y >= 0 && x < w && y < h && a[(y * w + x) * 4 + 3]! > 127;
  // Round her once, always with her on the right hand, from her highest place.
  let y0 = 0, x0 = 0; for (; y0 < h; y0++) { x0 = Array.from({ length: w }, (_, x) => x).findIndex((x) => on(x, y0)); if (x0 >= 0) break; }
  const steps = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]] as const, line: [number, number][] = []; let [x, y, from] = [x0, y0, 6];
  for (let i = 0; i < 8 * (w + h); i++) { line.push([x, y]); let k = 0; for (; k < 8; k++) { const d = steps[(from + k) % 8]!; if (on(x + d[0], y + d[1])) break; } if (k === 8) break; const at = (from + k) % 8; x += steps[at]![0]; y += steps[at]![1]; from = (at + 5) % 8; if (x === x0 && y === y0) break; }
  const thin = (p: readonly [number, number][], e: number): [number, number][] => { const [p0, p1] = [p[0]!, p.at(-1)!], l = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]); let far = 0, at = 0; p.forEach((q, i) => { const d = l < 1e-6 ? Math.hypot(q[0] - p0[0], q[1] - p0[1]) : Math.abs((p1[0] - p0[0]) * (p0[1] - q[1]) - (p0[0] - q[0]) * (p1[1] - p0[1])) / l; if (d > far) { far = d; at = i; } }); return far <= e ? [p0, p1] : [...thin(p.slice(0, at + 1), e).slice(0, -1), ...thin(p.slice(at), e)]; };
  const k = 46 / w, d = thin([...line, line[0]!], 0.35 / k).slice(0, -1).map(([u, v], i) => `${i === 0 ? "M" : "L"}${(1 + u * k).toFixed(1)} ${(25.4 + (v - h / 2) * k).toFixed(1)}`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 50"><path d="${d}Z" fill="currentColor"/></svg>\n`;
}
Object.assign(window, { pictures: Object.keys(PICTURES), bake: (file: string) => (PICTURES[file] as () => Promise<string>)(), ready: true });
