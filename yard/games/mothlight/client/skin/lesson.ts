// How the lesson looks (../lesson/page.tsx): its words over the water, in the hand of the pages between fights, and the
// tide that comes up over a water and takes it back. The tide is one painted sheet, moved whole, so it runs on while the
// page under it is laid anew.

import type { Rect } from "../../../../packages/shell/src/game.ts";

const NIGHT = "7, 13, 34", LAMP = "255, 207, 120", MOON = "214, 236, 246";
const u = (n: number, least: number): string => `max(${least}px, calc(${n} * var(--u)))`;

/** The shell's box (its lesson/lesson.tsx) with nothing round it: the words, "1 of 3" over them, and Skip in the corner of the page. */
export const lessonStyle = `
[data-region="lesson"] { left: 0; right: 0; top: 0; width: auto; max-width: none; transform: none; display: grid; justify-items: center; gap: ${u(7, 2)}; padding: ${u(22, 8)} ${u(24, 12)} 0; background: none; border: none; box-shadow: none; color: var(--paper); pointer-events: none; }
[data-region="lesson"]::before { content: ""; position: absolute; z-index: -1; inset: 0 0 ${u(-70, -30)}; background: linear-gradient(180deg, rgba(${NIGHT}, 0.72), rgba(${NIGHT}, 0.42) 55%, transparent); }
[data-region="lesson"] > span { display: contents; }
[data-region="lesson"] small { font-family: var(--font-display); font-size: ${u(19, 13)}; line-height: 1.2; color: rgba(${MOON}, 0.72); }
/* On a phone it stands in the corner: under the words is what the fish is about to do. */
[data-region="lesson"][data-form="phone"] small { position: absolute; left: 14px; top: 12px; }
[data-region="lesson"] b { display: none; }
[data-region="lesson"] p { font-family: var(--font-display); font-size: ${u(40, 21)}; line-height: 1.15; text-align: center; text-shadow: 0 0 ${u(24, 12)} rgba(${NIGHT}, 0.9); animation: lesson-asks 420ms ease-out both; }
[data-region="lesson"][data-good="true"] p { color: rgb(${LAMP}); animation-name: lesson-right; }
[data-region="lesson"][data-good="false"] p { animation-name: lesson-helps; }
[data-region="lesson"] button { pointer-events: auto; box-sizing: border-box; min-height: ${u(48, 44)}; padding: 0 ${u(28, 18)}; border-radius: 999px; line-height: 1; text-transform: none; font-size: ${u(22, 15)}; }
[data-region="lesson"] button[data-is="on"] { margin-top: ${u(8, 4)}; background: rgb(${LAMP}); border-color: rgb(${LAMP}); color: #1a1c33; box-shadow: 0 0 ${u(34, 14)} rgba(${LAMP}, 0.32); animation: lesson-right 420ms ease-out 160ms both; }
[data-region="lesson"] button[data-is="on"]:hover { background: #ffe0a4; }
[data-region="lesson"] button[data-is="skip"] { position: absolute; right: ${u(24, 10)}; top: ${u(20, 6)}; background: rgba(${NIGHT}, 0.5); border-color: rgba(${MOON}, 0.3); color: var(--paper); }
[data-region="lesson"] button[data-is="skip"]:hover { border-color: rgb(${LAMP}); color: rgb(${LAMP}); }
/* A wrong move is taken back by the tide, with nothing to press; and after the last water Done and Skip are one. */
[data-region="lesson"][data-good="false"] button:not([data-is="skip"]), [data-region="lesson"]:has([data-control="lesson-done"][data-is="on"]) [data-is="skip"] { display: none; }
/* A water that is over takes no more cards, and nothing on them says so in red. */
[data-region="app"]:has([data-region="lesson"][data-good]) [data-cant-play] { display: none; }
@keyframes lesson-asks { from { opacity: 0; translate: 0 ${u(10, 5)}; } }
@keyframes lesson-right { from { opacity: 0; translate: 0 ${u(10, 5)}; } }
@keyframes lesson-helps { from { opacity: 0; } }
[data-region="app"]:has([data-still-lesson]) [data-region="lesson"] * { animation: none !important; }
`;

/** How long the tide takes to come, lies over the page, and draws back, in ms at the plain speed. */
export const TIDE = { comes: 560, lies: 60, goes: 780 } as const;
/** How much of the window's height its broken edge takes, which stands over the window's top while the water lies there. */
const EDGE = 0.3;

const sheets = new Map<string, HTMLCanvasElement>();

/** The sheet of water for a window: thin at its broken edge, with foam there, and dark and whole behind it. */
export function sheetFor(w: number, h: number): HTMLCanvasElement {
  const known = sheets.get(`${w} ${h}`);
  if (known !== undefined) return known;
  const canvas = document.createElement("canvas"), edge = h * EDGE;
  canvas.width = Math.ceil(w);
  canvas.height = Math.ceil(h + edge);
  const c = canvas.getContext?.("2d");
  if (c) paint(c, w, h + edge, edge, h / 934);
  sheets.clear();
  sheets.set(`${w} ${h}`, canvas);
  return canvas;
}

const smooth = (a: number, b: number, x: number): number => ((t) => t * t * (3 - 2 * t))(Math.min(1, Math.max(0, (x - a) / (b - a))));
/** A number from 0 to 1 for a place on a grid, the same every time. */
const hash = (x: number, y: number): number => {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
};
/** Hills and hollows, 0 to 1. */
function hills(x: number, y: number): number {
  const i = Math.floor(x), j = Math.floor(y), u = smooth(0, 1, x - i), v = smooth(0, 1, y - j);
  return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v;
}
/** The web foam draws itself into: 0 on a thread of it, more inside a cell. */
function web(x: number, y: number): number {
  const i = Math.floor(x), j = Math.floor(y);
  let one = 9, two = 9;
  for (let a = i - 1; a <= i + 1; a++) for (let b = j - 1; b <= j + 1; b++) {
    const dx = a + hash(a, b) - x, dy = b + hash(b + 57, a) - y, d = dx * dx + dy * dy;
    if (d < one) [one, two] = [d, one];
    else if (d < two) two = d;
  }
  return Math.sqrt(two) - Math.sqrt(one);
}

/** How many px of a page 934 high one drawn point of the foam covers: water has no sharp lines, and it is drawn many times as fast. */
const GRAIN = 2.6;

function paint(c: CanvasRenderingContext2D, w: number, tall: number, edge: number, s: number): void {
  const grain = Math.max(1, GRAIN * s), cols = Math.ceil(w / grain), rows = Math.ceil((edge * 1.5) / grain), band = c.createImageData(cols, rows), px = band.data;
  for (let i = 0; i < cols; i++) {
    const x = (i * grain) / s, back = hills(x / 330 + 3, 1) * 0.62 + hills(x / 118, 7) * 0.26 + hills(x / 37, 4) * 0.12, front = edge * (0.03 + 0.72 * back);
    // Here the foam is thrown up thick, there the water runs out clear.
    const thick = hills(x / 150, 21) ** 1.6;
    for (let j = 0; j < rows; j++) {
      const down = (j * grain - front) / s;
      if (down < -5) continue;
      const y = (j * grain) / s, laced = (1 - smooth(20, 80 + 110 * thick, down)) * smooth(-2, 6, down);
      const lip = down > 32 ? 0 : smooth(-5, 0, down) * (1 - smooth(3, 7 + 24 * thick, down)) * (0.55 + 0.45 * hills(x / 6, y / 5));
      let lace = 0;
      if (laced > 0.01) {
        const threads = web((x + 52 * hills(x / 46, y / 30 + 9) + 16 * hills(x / 13, y / 9 + 3)) / 34, (y + 30 * hills(x / 40 + 70, y / 24) + 9 * hills(x / 12 + 5, y / 8)) / 18);
        lace = (1 - smooth(0, 0.13 + 0.3 * thick * (1 - smooth(0, 90, down)), threads)) * laced * (0.35 + 0.65 * hills(x / 48, y / 30 + 40));
      }
      const foam = Math.min(1, lip * 0.95 + lace * 0.72), below = (j * grain) / edge, water = smooth(-3, 3, down) * Math.max(0.4 + 0.6 * smooth(0, 150, down), smooth(0.4, 0.96, below)), deep = Math.min(smooth(-20, 330, down) * 0.5 + smooth(0.5, 1.45, below) * 0.5, 1), at = 4 * (j * cols + i);
      const all = foam + water * (1 - foam);
      for (const [k, thin, whole, white] of [[0, 40, 15, 226], [1, 104, 54, 242], [2, 124, 76, 250]] as const) px[at + k] = (white * foam + (thin + (whole - thin) * deep) * water * (1 - foam)) / Math.max(0.001, all);
      px[at + 3] = 255 * all;
    }
  }
  const small = document.createElement("canvas");
  [small.width, small.height] = [cols, rows];
  small.getContext("2d")!.putImageData(band, 0, 0);
  const deep = c.createLinearGradient(0, edge * 1.42, 0, tall);
  deep.addColorStop(0, "rgb(15, 54, 76)");
  deep.addColorStop(0.35, "rgb(10, 36, 60)");
  deep.addColorStop(1, `rgb(${NIGHT})`);
  c.fillStyle = deep;
  c.fillRect(0, edge * 1.42, w, tall);
  c.imageSmoothingQuality = "high";
  c.drawImage(small, 0, 0, cols * grain, rows * grain);
  // The moon along the ripples.
  c.lineCap = "round";
  for (let i = 0; i < 360; i++) {
    const down = hash(i, 1) ** 1.4, y = edge * 1.25 + down * (tall - edge * 1.25), x = hash(i, 2) * w, long = (30 + 190 * hash(i, 3)) * s * (0.5 + down);
    c.strokeStyle = `rgba(${MOON}, ${(0.03 + 0.07 * hash(i, 4)) * (1 - 0.6 * down)})`;
    c.lineWidth = (1 + 3 * hash(i, 5)) * s;
    c.beginPath();
    c.moveTo(x - long / 2, y);
    c.quadraticCurveTo(x, y - (3 + 7 * hash(i, 6)) * s, x + long / 2, y);
    c.stroke();
  }
}

/**
 * The tide over the window `at` of `home`: it comes up, `under` is done while nothing of the page is seen, and it draws
 * back. A press while it is there goes nowhere, nor does a second tide. At a pace of 0 nothing moves, and `under` is done at once.
 */
export function tideOver(home: HTMLElement, at: Rect, pace: number, under: () => void): void {
  if (pace === 0 || typeof home.animate !== "function") return under();
  if (home.querySelector('[data-region="tide"]') !== null) return;
  const over = document.createElement("div"), sheet = sheetFor(at.w, at.h), edge = at.h * EDGE, out = `${at.h + edge}px`;
  over.setAttribute("aria-hidden", "true");
  over.dataset["region"] = "tide";
  Object.assign(over.style, { position: "absolute", left: `${at.x}px`, top: `${at.y}px`, width: `${at.w}px`, height: `${at.h}px`, overflow: "hidden", zIndex: "calc(var(--z-flight) + 6)" });
  Object.assign(sheet.style, { position: "absolute", left: "0", top: `${-edge}px`, width: `${at.w}px`, height: `${at.h + edge}px`, willChange: "translate" });
  over.append(sheet);
  home.append(over);
  const gone = (): void => over.remove();
  // It slows as it runs up and draws back faster and faster, but it never lies still: a page of nothing but water is long.
  void sheet.animate([{ translate: `0 ${out}` }, { translate: "0 0" }], { duration: TIDE.comes * pace, easing: "cubic-bezier(0.25, 0.5, 0.7, 0.88)", fill: "both" }).finished.then(() => {
    under();
    void sheet.animate([{ translate: "0 0" }, { translate: `0 ${out}` }], { duration: TIDE.goes * pace, delay: TIDE.lies * pace, easing: "cubic-bezier(0.3, 0.12, 0.75, 0.6)", fill: "both" }).finished.then(gone, gone);
  }, gone);
}
