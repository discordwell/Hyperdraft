// Two pictures of the list his cards are (the owner's story, letter 699, 2026-12-27): it hangs on his fridge, and he takes it
// along as he goes out; and after a fight, when its noise has stopped, somebody in a window holds out a list of their own,
// draws the curtain and turns over. Everything is grey but he, and the lists have gone yellow.

import type { Pen } from "./pen.ts";
import { lot, sheet } from "./pen.ts";
import type { Picture } from "./drawn/index.js";
import { person, portrait } from "./drawn/index.js";

const LINE = "#2f1a1e";
/** Paper that has hung for years, its shade and its writing. */
const LIST = { paper: "#ead798", shade: "#cbb671", ink: "#4a4354", blue: "#34508f" } as const;
/** The same house as in the picture before it (drawn/scene.js), in its colours of the first morning. */
const HOUSE = { wall: "#8791a0", stripe: "#7d8796", dado: "#6b7484", floor: "#7d6a62", floor2: "#6e5c56", wood: "#6a4b40", wood2: "#7f5c4d", wood3: "#533a33", white: "#d9d6cc", white2: "#aaa9a6", white3: "#8f8f90", steel: "#8d8f98", dark: "#3a3038" } as const;

export const KITCHEN = { w: 375, h: 203 } as const;
/** Where he stands to read it, where the door is, and how fast he goes, in dots a second. */
const WAY = { from: 92, to: 306, floor: 192, pace: 26 } as const;
/** So long it hangs there, for whoever reads it, in seconds. */
const HANGS = 2.6;
/** What is written on it, a row each; a thing to do has a box before it, and the last goes over two rows. */
const LINES = ["THE LAWN", "THE GUTTERS", "THE GARAGE", "THE DRAWER", "  NOBODY OPENS"] as const;

function kitchen(p: Pen, hangs: boolean): void {
  const H = HOUSE;
  p.rect(-300, -200, 1000, 380, H.wall);
  for (let x = -294; x < 700; x += 14) p.rect(x, -200, 6, 380, H.stripe);
  // Tiles over the counter.
  p.rect(-300, 78, 420, 40, H.white2);
  for (let x = -300; x < 120; x += 10) p.rect(x, 78, 1, 40, H.white3);
  for (let y = 78; y < 118; y += 10) p.rect(-300, y, 420, 1, H.white3);
  p.rect(-300, 176, 1000, 4, H.dado);
  p.rect(-300, 180, 1000, 200, H.floor);
  for (let y = 187; y < 380; y += 9) p.rect(-300, y, 1000, 1, H.floor2);
  // The counter with its doors, a sink full of plates, and the drawer nobody opens: it does not shut any more.
  p.box(-300, 118, 414, 5, H.white, LINE);
  p.box(-300, 125, 412, 58, H.wood, LINE);
  for (const x of [-60, -10, 40]) {
    p.box(x + 3, 143, 42, 36, H.wood2, H.wood3);
    p.rect(x + 40, 158, 2, 6, H.white2);
    p.box(x + 3, 129, 42, 9, H.wood2, H.wood3);
    p.rect(x + 21, 133, 6, 2, H.white2);
  }
  p.box(40, 128, 50, 14, H.wood2, LINE);
  p.rect(62, 134, 6, 2, H.white);
  p.poly([[46, 127], [50, 118], [54, 127]], H.white);
  p.rect(58, 121, 3, 7, H.steel);
  p.line(65, 127, 72, 119, H.dark);
  p.line(66, 127, 73, 119, H.dark);
  p.rect(77, 122, 8, 6, H.white2);
  for (let i = 0; i < 4; i++) p.rect(-22 + (i % 2), 114 - i * 3, 18 - i, 2, i % 2 ? H.white2 : H.white);
  p.box(4, 94, 15, 23, H.steel, LINE);
  p.rect(4, 99, 15, 6, H.white);
  // A cupboard over it.
  p.box(-300, 6, 396, 50, H.wood, LINE);
  for (const x of [-60, -10, 40]) (p.box(x + 3, 10, 42, 42, H.wood2, H.wood3), p.rect(x + 40, 40, 2, 6, H.white2));
  // The fridge.
  const [x, y] = [126, 18];
  p.box(x, y, 92, 166, H.white, LINE);
  p.rect(x + 86, y, 6, 166, H.white2);
  p.rect(x, y + 40, 92, 2, LINE);
  p.rect(x, y + 42, 86, 1, H.white2);
  p.box(x + 5, y + 14, 3, 20, H.steel, LINE);
  p.box(x + 5, y + 50, 3, 34, H.steel, LINE);
  p.rect(x + 4, y + 166, 8, 4, LINE);
  p.rect(x + 78, y + 166, 8, 4, LINE);
  hung(p, hangs);
  // The door stands open on his own grass, which nobody has cut.
  p.box(262, 26, 84, 158, H.white, LINE);
  p.rect(268, 32, 72, 152, "#cdd3d4");
  p.rect(268, 96, 72, 14, "#a9b0ae");
  p.rect(268, 108, 72, 76, "#8b9189");
  for (let i = 0; i < 72; i++) ((high) => p.rect(268 + i, 128 - high, 1, 48 + high, i % 3 ? "#7a8178" : "#6d746c"))(6 + lot(i, 3) * 16);
  p.rect(268, 176, 72, 8, "#9a9b97");
  p.poly([[346, 26], [364, 18], [364, 200], [346, 184]], H.wood2);
  p.line(364, 18, 364, 199, LINE);
  p.line(346, 26, 364, 18, LINE);
  p.rect(350, 108, 3, 4, H.white);
}
/** The list on the fridge under its magnet; where it hung, the door has stayed white. `right`: so far beside the handle of the painted one. */
function hung(p: Pen, hangs: boolean, right = 0): void {
  const [a, b] = [144 + right, 70];
  if (hangs) list(p, a, b);
  else p.rect(a + 1, b + 1, 63, 62, "#e8e6de");
  p.rect(a + 29, b - 2, 7, 5, LINE);
  p.rect(a + 30, b - 1, 5, 3, "#b8483a");
}
function list(p: Pen, x: number, y: number): void {
  p.box(x, y, 65, 64, LIST.paper, LINE);
  p.poly([[x + 65, y + 54], [x + 65, y + 64], [x + 55, y + 64]], LIST.shade);
  p.rect(x, y + 32, 65, 1, LIST.shade);
  p.text("THIS WEEKEND", x + 9, y + 5, LIST.ink);
  p.rect(x + 9, y + 11, 47, 1, LIST.ink);
  LINES.forEach((s, i) => {
    const at = y + 17 + i * 9;
    if (!s.startsWith(" ")) (p.rect(x + 4, at, 5, 5, LIST.ink), p.rect(x + 5, at + 1, 3, 3, LIST.paper));
    p.text(s.trim(), x + 13, at, LIST.ink);
  });
}

/** `t`: seconds since it began. He reads it, takes it, and goes out of the door with it in his hand. */
export function paintKitchen(canvas: HTMLCanvasElement, t: number, w: number, h: number): void {
  const p = sheet(canvas, w, h, KITCHEN);
  kitchen(p, t <= HANGS);
  leaves(p, t);
}
/** The same over a painting of the kitchen, which has neither him nor the list. */
export function paintInKitchen(canvas: HTMLCanvasElement, t: number, w: number, h: number): void {
  const p = sheet(canvas, w, h, KITCHEN);
  p.to.clearRect(0, 0, w, h);
  hung(p, t <= HANGS, 8);
  leaves(p, t);
}
function leaves(p: Pen, t: number): void {
  const gone = Math.max(0, t - HANGS), end = (WAY.to - WAY.from) / WAY.pace, walks = gone > 0 && gone < end;
  const x = WAY.from + Math.min(gone, end) * WAY.pace, pose = walks ? { pose: "walk", t: gone } : { pose: "stand", t };
  p.put(person("doug", { ...pose, day: 0, zoom: 1.2, slippers: true }), x, WAY.floor);
  if (gone > 0) (p.box(x + 15, WAY.floor - 68, 10, 13, LIST.paper, LINE), [0, 1, 2].forEach((i) => p.rect(x + 17, WAY.floor - 65 + i * 3, 6, 1, LIST.ink)));
}

export const WINDOW = { w: 132, h: 140 } as const;
/** So long whoever holds it out is awake, how fast the curtain is drawn once a line is taken, and when a bird comes, in seconds. */
const AWAKE = 2.6, DRAWS = 0.35, BIRD = 7;
/** Hair, where the light falls on it, and its shade. */
const HAIR = [["#55504f", "#6d6765", "#443f40"], ["#a39f98", "#bdb9b1", "#86827c"], ["#6f6460", "#8a7d78", "#5a504d"], ["#c9c5bc", "#dedbd3", "#a9a59d"]] as const, SKIN = ["#b7a294", "#8d786c", "#a58e80", "#c6b3a6"] as const, SLEEVE = [["#aeb4bd", "#8b929e"], ["#9d9aa8", "#c2c0c9"], ["#8f9a97", "#b4bdba"]] as const;

const SLEEPERS = ["kinder", "father", "efficiency", "retired", "night", "mail", "triathlon", "growth"] as const, heads = new Map<string, Picture>();
/** A head, drawn once for each of them awake and asleep. */
function sleeper(nth: number, mood: "calm" | "asleep"): Picture {
  const n = nth % SLEEPERS.length, had = heads.get(`${n} ${mood}`) ?? portrait(SLEEPERS[n]!, { zoom: 1.5, w: 56, h: 58, mood, grey: 1, tag: false });
  heads.set(`${n} ${mood}`, had);
  return had;
}
/** What stands on the sill, its foot at x, y: something else at every window. */
const ON_SILL: readonly ((p: Pen, x: number, y: number, t: number) => void)[] = [
  () => undefined,
  // A cat, awake, for it is not its deadline.
  (p, x, y, t) => (p.box(x - 8, y - 9, 15, 9, "#5a5550", LINE), p.box(x - 12, y - 14, 9, 9, "#5a5550", LINE), p.rect(x - 12, y - 16, 2, 3, LINE), p.rect(x - 5, y - 16, 2, 3, LINE), p.rect(x - 10, y - 11, 1, t % 4 < 0.3 ? 1 : 2, "#d9d56a"), p.rect(x - 6, y - 11, 1, t % 4 < 0.3 ? 1 : 2, "#d9d56a"), p.rect(x + 6, y - 3 + (Math.floor(t * 2) % 2), 7, 2, LINE)),
  // Three alarms, a quarter of an hour apart.
  (p, x, y) => [0, 1, 2].forEach((i) => (p.box(x - 14 + i * 9, y - 7, 8, 7, "#2c2e36", LINE), p.rect(x - 12 + i * 9, y - 5, 1, 3, "#c06a55"), p.rect(x - 10 + i * 9, y - 5, 2, 1, "#c06a55"), p.rect(x - 10 + i * 9, y - 3, 2, 1, "#c06a55"))),
  // A plant nobody has had time for.
  (p, x, y) => (p.box(x - 6, y - 8, 11, 8, "#8a7d78", LINE), p.line(x, y - 9, x - 2, y - 18, "#6d7060"), p.line(x - 2, y - 18, x - 8, y - 12, "#6d7060"), p.line(x, y - 14, x + 7, y - 9, "#6d7060"), p.rect(x - 9, y - 13, 3, 4, "#7c7f6c"), p.rect(x + 6, y - 10, 3, 4, "#7c7f6c")),
  // Books on how to sleep, and a mug.
  (p, x, y) => (p.box(x - 12, y - 4, 20, 4, "#8b929e", LINE), p.box(x - 11, y - 8, 18, 4, "#a59d90", LINE), p.box(x - 5, y - 15, 8, 7, "#d5d3cb", LINE), p.rect(x + 3, y - 13, 2, 3, LINE)),
  // A dumbbell.
  (p, x, y) => (p.box(x - 11, y - 9, 5, 9, "#4d5260", LINE), p.box(x + 4, y - 9, 5, 9, "#4d5260", LINE), p.rect(x - 6, y - 6, 10, 3, LINE)),
];
/** `nth` says who it is: one fight's window is not the last one's. `tall`: a tower, and not a town's house. `taken`: so many seconds ago a line of the list was taken; before that it is held out, for it was read as the beaten boss asleep over a list that hung there by itself (letter 714, 2026-12-27). */
export function paintWindow(canvas: HTMLCanvasElement, t: number, w: number, h: number, nth: number, tall: boolean, taken: number | null): void {
  const p = sheet(canvas, w, h, WINDOW), [x, y] = AT;
  // The wall: boards in a small town, bricks in a city.
  p.rect(-200, -200, 600, 600, tall ? "#7d7a7c" : "#98a0a6");
  if (tall) for (let y = -200; y < 400; y += 6) (p.rect(-200, y, 600, 1, "#6a686b"), Array.from({ length: 50 }, (_, i) => p.rect(-200 + i * 12 + ((y / 6) % 2 ? 6 : 0), y, 1, 6, "#6a686b")));
  else for (let y = -200; y < 400; y += 7) p.rect(-200, y, 600, 1, "#7f878e");
  // The room behind it is still dark; somebody has come to the window in their blanket, and is asleep again before the list is read.
  p.box(x - 5, y - 5, 96, 84, "#d5d3cb", LINE);
  p.box(x, y, 86, 74, "#4d5260", LINE);
  p.rect(x, y, 86, 20, "#454a57");
  p.put(sleeper(nth, t < AWAKE ? "calm" : "asleep"), x + 39, y + 71 + (Math.floor(t * 0.7) % 2));
  p.poly([[x + 7, y + 74], [x + 10, y + 62], [x + 23, y + 53], [x + 33, y + 57], [x + 45, y + 57], [x + 55, y + 53], [x + 68, y + 62], [x + 71, y + 74]], LINE);
  p.poly([[x + 8, y + 74], [x + 11, y + 63], [x + 23, y + 54], [x + 33, y + 58], [x + 45, y + 58], [x + 55, y + 54], [x + 67, y + 63], [x + 70, y + 74]], "#7e8696");
  p.line(x + 34, y + 59, x + 30, y + 73, "#6c7484");
  p.line(x + 46, y + 59, x + 50, y + 73, "#6c7484");
  holds(p, t, nth, taken);
}
/** Where the pane begins. */
const AT = [18, 14] as const;
/** The same over a painting of the window and of whoever is awake in it. `asleep`: the same window once they sleep, as soon as it is there. */
export function paintInWindow(canvas: HTMLCanvasElement, t: number, w: number, h: number, nth: number, taken: number | null, asleep: HTMLImageElement): void {
  const p = sheet(canvas, w, h, WINDOW);
  p.to.clearRect(0, 0, w, h);
  if (t >= AWAKE && asleep.complete) p.to.drawImage(asleep, Math.round((w - asleep.naturalWidth) / 2), Math.round((h - asleep.naturalHeight) / 2));
  holds(p, t, nth, taken, 12);
}
/** What moves at the window: the curtain, what stands on the sill, the arm with the list, and the bird. `higher`: so much higher the painted pane is. */
function holds(p: Pen, t: number, nth: number, taken: number | null, higher = 0): void {
  const [x, y] = AT, skin = SKIN[Math.floor(lot(nth, 5) * 4)]!, [cloth, stripe] = SLEEVE[nth % 3]!;
  const shut = taken === null ? 0 : Math.min(1, taken / DRAWS), out = taken === null, sways = Math.floor(t * 1.5) % 2;
  // The curtain, two halves.
  const half = 9 + Math.round(shut * 34), turns = shut === 1 && t % 5 < 0.5 ? 1 : 0;
  for (let i = 0; i < half; i++) ((ink) => (p.rect(x + i, y - higher, 1, 74 + higher, ink), p.rect(x + 85 - i, y - higher, 1, 74 + higher, ink)))(["#a7a3a0", "#a7a3a0", "#b8b4b0", "#8f8b89"][(i + turns) % 4]!);
  p.rect(x + half, y - higher, 1, 74 + higher, LINE);
  p.rect(x + 85 - half, y - higher, 1, 74 + higher, LINE);
  p.box(x - 8, y + 79, 102, 5, "#e2e0d8", LINE);
  ON_SILL[nth % ON_SILL.length]!(p, x + 80, y + 79, t);
  // The arm out of the window, and the list: afterwards it hangs from the sill.
  const [lx, ly] = out ? [x + 58, y + 92 + sways] : [x + 58, y + 80];
  p.box(lx, ly, 24, 32, LIST.paper, LINE);
  for (let i = 0; i < 6; i++) p.rect(lx + 4, ly + 6 + i * 4, i === 0 ? 14 : 8 + Math.floor(lot(nth, i) * 9), 1, LIST.blue);
  bird(p, t - BIRD, x + 8, y + 78);
  if (!out) return;
  const arm = [[x + 40, y + 68], [x + 52, y + 64], [x + 70, y + 84 + sways], [x + 62, y + 90 + sways]] as const;
  p.poly([[arm[0][0] - 1, arm[0][1] - 1], [arm[1][0], arm[1][1] - 2], [arm[2][0] + 2, arm[2][1]], [arm[3][0], arm[3][1] + 2]], LINE);
  p.poly(arm, cloth);
  for (const k of [0.25, 0.5, 0.75]) p.line(arm[0][0] + (arm[3][0] - arm[0][0]) * k, arm[0][1] + (arm[3][1] - arm[0][1]) * k, arm[1][0] + (arm[2][0] - arm[1][0]) * k, arm[1][1] + (arm[2][1] - arm[1][1]) * k, stripe);
  p.box(lx + 5, ly - 5, 11, 7, skin, LINE);
  p.box(lx + 7, ly - 1, 8, 4, skin, LINE);
}
/** Now that it is quiet. */
function bird(p: Pen, t: number, x: number, y: number): void {
  if (t < 0) return;
  const down = Math.min(1, t / 0.7), at = { x: x - (1 - down) * 40, y: y - (1 - down) * 50 }, wings = down < 1 && Math.floor(t * 12) % 2 === 0, sings = down === 1 && t % 2.4 < 0.8;
  p.disc(at.x + 5, at.y - 6, 5, LINE);
  p.disc(at.x + 5, at.y - 6, 4, "#4b4654");
  p.rect(at.x + 4, at.y - 5, 5, 3, "#c9c4bb");
  p.disc(at.x + 10, at.y - 11 - (sings ? 1 : 0), 3, LINE);
  p.disc(at.x + 10, at.y - 11 - (sings ? 1 : 0), 2, "#4b4654");
  p.rect(at.x + 13, at.y - 11 - (sings ? 1 : 0), 3, sings ? 1 : 2, "#c9b98a");
  p.rect(at.x - 5, at.y - 8, 6, 2, LINE);
  if (wings) p.poly([[at.x + 2, at.y - 8], [at.x + 8, at.y - 8], [at.x + 2, at.y - 18]], "#4b4654");
  if (down === 1) (p.rect(at.x + 4, at.y - 2, 1, 2, LINE), p.rect(at.x + 7, at.y - 2, 1, 2, LINE));
}
