// The board's colours and its writing on a canvas.

// The colours and letters of the first look, whatever the pages have at the moment (asked for so, 2026-12-23).
/** Blood that a ship took from us, and gives back. */
export const OWED = "#ff7f94";
export const C = {
  chalk: "#f8f4ec", bone: "#ebe4d8", flesh: "#e8cbbf", wine: "#6f1d3b", plum: "#43142b", lagoon: "#8fbcb2", sheen: "#8da0b3", steel: "#1b1f25", gun: "#39424d", lamp: "#ffe6a3", abyss: "#14211f",
  /** Will hurt. Lighter than on paper, because it stands on dark water. */
  hurt: "#ff5b45", wound: "#b3122c", good: "#a9ecc6",
} as const;

/** The one light of all that takes what is carried: a bay, a cubicle, a ship, and on every other page as well. `bright` and `edge`: where a blow comes down (asked for so, 2026-12-24). */
export const TAKES = { fill: "rgba(255,226,190,.09)", bright: "rgba(255,226,190,.2)", line: "rgba(255,226,190,.55)", edge: "rgba(255,226,190,.95)" } as const;

/** The same frame round a bay where a part of hers does something for what stands there, in the green of its words (asked for so, 2026-12-24). */
export const GAINS = { fill: "rgba(143,188,178,.2)", line: "rgba(176,226,213,.95)", quiet: "rgba(143,188,178,.1)", edge: "rgba(143,188,178,.6)", words: "#bfeade" } as const;

const SERIF = '"Averia Serif", Georgia, serif', SANS = '"Averia Sans", "Trebuchet MS", sans-serif', ORDER = '"Bodoni", "Bodoni 72", Didot, serif';
export type Face = "serif" | "sans" | "order";
const FACE: Readonly<Record<Face, string>> = { serif: SERIF, sans: SANS, order: ORDER };

/** As a canvas has it. */
export const font = (px: number, face: Face = "serif", weight = 700): string => `${weight} ${px}px ${FACE[face]}`;
/** The words on a canvas since it was wiped. Whatever is written is among them, so that no note lies on a word nobody thought of: one lay on "can't be caught" (asked for so, 2026-12-23). */
type Word = { readonly text: string; readonly x: number; readonly y: number; readonly px: number; readonly font: string; readonly align: CanvasTextAlign };
const STAND = new WeakMap<CanvasRenderingContext2D, Word[]>();
export const wiped = (g: CanvasRenderingContext2D): void => { STAND.set(g, []); ICONED.set(g, []); };
const stands = (g: CanvasRenderingContext2D, text: string, x: number, y: number, px: number, align: CanvasTextAlign): void => void STAND.get(g)?.push({ text, x, y, px, font: g.font, align });
/** An icon is read as words are. */
const ICONED = new WeakMap<CanvasRenderingContext2D, { readonly x: number; readonly y: number; readonly r: number }[]>();
export const stood = (g: CanvasRenderingContext2D, at: { readonly x: number; readonly y: number; readonly r: number }): void => void ICONED.get(g)?.push(at);
/** The same as marks, side by side along each. */
export function standing(g: CanvasRenderingContext2D): readonly { readonly x: number; readonly y: number; readonly r: number }[] {
  g.save();
  const all = (STAND.get(g) ?? []).flatMap(({ text, x, y, px, font: f, align }) => { g.font = f; const w = g.measureText(text).width, n = Math.max(1, Math.ceil(w / px)), left = align === "left" ? x : align === "right" ? x - w : x - w / 2; return Array.from({ length: n }, (_, i) => ({ x: left + ((i + 0.5) * w) / n, y, r: 0.62 * px })); });
  g.restore(); return [...all, ...(ICONED.get(g) ?? [])];
}
/** Writes with a dark edge, so that it can be read on her and on the water. */
export function write(g: CanvasRenderingContext2D, text: string | number, x: number, y: number, px: number, color: string = C.chalk, align: CanvasTextAlign = "center", face: Face = "serif", weight = 700): void {
  g.font = font(px, face, weight);
  g.textAlign = align;
  stands(g, String(text), x, y, px, align);
  g.textBaseline = "middle";
  g.lineJoin = "round";
  g.lineWidth = Math.max(2.5, px / 4.6);
  g.strokeStyle = "rgba(9,16,18,.82)";
  g.strokeText(String(text), x, y);
  g.fillStyle = color;
  g.fillText(String(text), x, y);
}
/** A number that the act in the hand would change, as it is then: on a dark plate, like the word at the pointer; every other number stands as it stood (asked for so, 2026-12-23). */
export function plated(g: CanvasRenderingContext2D, text: string, x: number, y: number, px: number, color: string, align: CanvasTextAlign = "center", face: Face = "serif"): void {
  g.font = font(px, face);
  const wide = g.measureText(text).width, left = align === "left" ? x : align === "right" ? x - wide : x - wide / 2, pad = 0.26 * px;
  g.fillStyle = "rgba(13,23,25,.92)"; g.strokeStyle = color; g.lineWidth = Math.max(1.2, 0.055 * px);
  g.beginPath(); g.roundRect(left - pad, y - 0.62 * px, wide + 2 * pad, 1.24 * px, 0.32 * px); g.fill(); g.stroke();
  write(g, text, x, y, px, color, align, face);
}
/** The dark ground under the lines of a name, as under a word on a hull: their middle at `x`, `y`; `least`: at least so wide (asked for so, 2026-12-23). */
export function dark(g: CanvasRenderingContext2D, lines: readonly string[], x: number, y: number, px: number, face: Face = "serif", least = 0): void {
  g.save(); g.font = font(px, face); const wide = Math.max(least, ...lines.map((q) => g.measureText(q).width)) + 0.8 * px, high = (Math.max(1, lines.length) - 1) * 1.1 * px + 1.36 * px;
  g.fillStyle = "rgba(13,23,25,.82)"; g.beginPath(); g.roundRect(x - wide / 2, y - high / 2, wide, high, 0.36 * px); g.fill(); g.restore();
}
/** Small words that lie on a ship or on the bright sky, on a quiet dark ground of their own (asked for so, 2026-12-23). */
export function grounded(g: CanvasRenderingContext2D, text: string, x: number, y: number, px: number, color: string, weight = 400): void {
  g.font = font(px, "sans", weight);
  const wide = g.measureText(text).width + 0.8 * px;
  g.fillStyle = "rgba(13,23,25,.72)"; g.beginPath(); g.roundRect(x - wide / 2, y - 0.64 * px, wide, 1.28 * px, 0.5 * px); g.fill();
  write(g, text, x, y, px, color, "center", "sans", weight);
}

const folded = new Map<string, readonly string[]>();
/** The text in lines no wider than `w`. */
export function fold(g: CanvasRenderingContext2D, text: string, w: number, px: number, face: Face = "sans", weight = 400): readonly string[] {
  const key = `${text}|${Math.round(w)}|${Math.round(px * 4)}|${face}|${weight}`;
  const had = folded.get(key);
  if (had !== undefined) return had;
  g.font = font(px, face, weight);
  const lines: string[] = [];
  let line = "";
  // After a space, or after the hyphen of "Hand-Me-Down".
  for (const word of text.split(/(?<= )|(?<=[a-z]-)/i)) {
    if (line !== "" && g.measureText((line + word).trimEnd()).width > w) { lines.push(line.trimEnd()); line = word; } else line += word;
  }
  if (line !== "") lines.push(line.trimEnd());
  if (folded.size > 400) folded.clear();
  folded.set(key, lines);
  return lines;
}

/** The same in as few lines, and those as even as they can be: no word is left alone on the last one. */
export function even(g: CanvasRenderingContext2D, text: string, w: number, px: number): readonly string[] {
  const key = `even|${text}|${Math.round(w)}|${Math.round(px * 4)}`, had = folded.get(key);
  if (had !== undefined) return had;
  let best = fold(g, text, w, px), low = w / 2, high = w;
  while (best.length > 1 && high - low > 1) { const mid = (low + high) / 2, it = fold(g, text, mid, px); if (it.length > best.length) low = mid; else { best = it; high = mid; } }
  folded.set(key, best);
  return best;
}

/** A drop of blood with its middle here. */
export function drop(g: CanvasRenderingContext2D, x: number, y: number, r: number, color: string = C.hurt): void {
  g.fillStyle = color;
  g.beginPath();
  g.moveTo(x, y - r * 1.5);
  g.bezierCurveTo(x + r * 0.55, y - r * 0.55, x + r, y - r * 0.05, x + r, y + r * 0.3);
  g.arc(x, y + r * 0.3, r, 0, Math.PI);
  g.bezierCurveTo(x - r, y - r * 0.05, x - r * 0.55, y - r * 0.55, x, y - r * 1.5);
  g.fill();
}

/** The smallest writing on the board of a desk, in a window 934 high; as `--least` in css.ts has it for the pages (asked for so by the lead, 2026-12-23). */
export const SMALL = 16.3;
/** No words on the board of a desk are smaller than this, in pixels of whatever window: at 1280 x 692 the names of the ships were 12 (asked for so, 2026-12-23). */
export const DESK = 14;
/** The words under a hand of the first look, which stand under all of them at once: these are not set smaller than this (asked for by the lead, 2026-12-23). */
export const LEAST = 11.5;
/** The words under a hand, for a window 934 high, `z` being how large this one is beside that: two lines that are read in passing, in a short form of the rule (`content/shorts.ts`). The whole rule is on the hand's card, which opens by pointing (asked for so by the lead, 2026-12-23). */
export const UNDER = 2, under = (z: number): number => Math.max(SMALL, LEAST / z);

/** A name under a hand, no wider than its place so that it never runs into the next one: smaller, or on more lines. `unit`: pixels for each px of these sizes. */
export function named(g: CanvasRenderingContext2D, name: string, wide: number, sizes: readonly { readonly px: number; readonly most: number }[], unit: number): { readonly lines: readonly string[]; readonly px: number; readonly fits: boolean } {
  let it: { readonly lines: readonly string[]; readonly px: number; readonly fits: boolean } = { lines: [name], px: 0, fits: false };
  for (const { px, most } of sizes) {
    const lines = fold(g, name, wide, px * unit, "serif", 700);
    g.font = font(px * unit);
    it = { lines, px: px * unit, fits: lines.length <= most && lines.every((q) => g.measureText(q).width <= wide) };
    if (it.fits) break;
  }
  return it;
}
/** What somebody says: in italics, line under line from its corner. */
export function quote(t: CanvasRenderingContext2D, lines: readonly string[], x: number, y: number, px: number, color: string): void {
  t.save(); spoken(t, px); t.textAlign = "left"; t.textBaseline = "middle"; t.lineJoin = "round"; t.lineWidth = Math.max(2.5, px / 4.6); t.strokeStyle = "rgba(9,16,18,.82)"; t.fillStyle = color;
  lines.forEach((q, i) => { const at = y + (0.65 + 1.25 * i) * px; stands(t, q, x, at, px, "left"); t.strokeText(q, x, at); t.fillText(q, x, at); });
  t.restore();
}
const spoken = (t: CanvasRenderingContext2D, px: number): void => { t.font = `italic 400 ${px}px ${SERIF}`; };
/** The same words in lines no wider than this, and how wide they come out. */
export function speech(t: CanvasRenderingContext2D, text: string, wide: number, px: number): { readonly lines: readonly string[]; readonly w: number; readonly h: number } {
  t.save(); spoken(t, px);
  const lines: string[] = [];
  for (const word of text.split(" ")) { const last = lines.at(-1), more = last === undefined ? word : `${last} ${word}`; if (last !== undefined && t.measureText(more).width <= wide) lines[lines.length - 1] = more; else lines.push(word); }
  const w = Math.max(0, ...lines.map((q) => t.measureText(q).width));
  t.restore();
  return { lines, w, h: 1.3 * px * lines.length };
}
/** The sizes of a name: for a window 934 high, and as they are on a phone. */
export const NAMES = [{ px: 20, most: 1 }, { px: 18, most: 2 }, { px: 16, most: 2 }, { px: 16, most: 3 }] as const, NAMES_PHONE = [{ px: 13, most: 1 }, { px: 12, most: 2 }, { px: 12, most: 3 }, { px: 11, most: 3 }, { px: 10, most: 3 }] as const;
/** The places of so many hands under her: from middle to middle, and how wide a name and the words may be there. */
export function pitch(w: number, z: number, hands: number, phone: boolean): { readonly step: number; readonly name: number; readonly words: number } {
  const step = Math.min(196 * z, (w * (phone ? 0.62 : 0.66)) / Math.max(1, hands));
  return { step, name: step - (phone ? 6 : 14 * z), words: Math.min(178 * z, step - 10 * z) };
}
/** The small hand that counts hands everywhere on the pages (client/marks.tsx), its middle here and so high. */
export function palm(g: CanvasRenderingContext2D, x: number, y: number, high: number, color: string): void {
  const k = high / 46;
  g.save(); g.translate(x - 21 * k, y - 25 * k); g.scale(k, k); g.setLineDash([]); g.strokeStyle = g.fillStyle = color; g.lineCap = "round"; g.lineWidth = 5.4;
  g.beginPath(); for (const [at, low, top] of [[13.4, 25, 12.2], [20.4, 24, 7.4], [27.4, 24, 8.4], [34, 26, 13.6]] as const) { g.moveTo(at, low); g.lineTo(at, top); } g.moveTo(11.4, 31.5); g.quadraticCurveTo(7.4, 27, 3.6, 24.6); g.stroke();
  g.beginPath(); g.roundRect(10.7, 23.5, 26, 21.9, [0, 0, 13, 13]); g.fill();
  g.restore();
}
