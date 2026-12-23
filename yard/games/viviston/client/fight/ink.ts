// The board's colours and its writing on a canvas.

// The colours of the pages (`theme.ts`), and three that are lighter here because they stand on the dark.
export const C = {
  chalk: "#fbefe3", bone: "#f3e2d2", flesh: "#edccbd", wine: "#562543", plum: "#341526", lagoon: "#b7a6c4", sheen: "#a194a3", steel: "#211c24", gun: "#4b434d", lamp: "#ffe9c6", abyss: "#150b15",
  /** Will hurt. Lighter than on paper, because it stands on dark water. */
  hurt: "#ee7565", wound: "#a52f3a", good: "#cdbbe4",
} as const;

const SERIF = '"Averia Serif", Georgia, serif', SANS = '"Averia Sans", "Trebuchet MS", sans-serif', ORDER = '"Bodoni", "Bodoni 72", Didot, serif';
export type Face = "serif" | "sans" | "order";
const FACE: Readonly<Record<Face, string>> = { serif: SERIF, sans: SANS, order: ORDER };

/** As a canvas has it. */
export const font = (px: number, face: Face = "serif", weight = 700): string => `${weight} ${px}px ${FACE[face]}`;
/** Writes with a dark edge, so that it can be read on her and on the water. */
export function write(g: CanvasRenderingContext2D, text: string | number, x: number, y: number, px: number, color: string = C.chalk, align: CanvasTextAlign = "center", face: Face = "serif", weight = 700): void {
  g.font = font(px, face, weight);
  g.textAlign = align;
  g.textBaseline = "middle";
  g.lineJoin = "round";
  g.lineWidth = Math.max(2.5, px / 4.6);
  g.strokeStyle = "rgba(21,11,21,.92)";
  g.strokeText(String(text), x, y);
  g.fillStyle = color;
  g.fillText(String(text), x, y);
}
/** What she will be sorry for if she does nothing about it. */
export const WARN = "#f2907f";
/** The ground of such a plate. */
export const PLATE = "rgba(26,13,26,.92)";
/** A number that the act in the hand would change, as it is then: on a dark plate, like the word at the pointer; every other number stands as it stood (asked for so, 2026-12-23). */
export function plated(g: CanvasRenderingContext2D, text: string, x: number, y: number, px: number, color: string, align: CanvasTextAlign = "center", face: Face = "serif"): void {
  g.font = font(px, face);
  const wide = g.measureText(text).width, left = align === "left" ? x : align === "right" ? x - wide : x - wide / 2, pad = 0.26 * px;
  g.fillStyle = PLATE; g.strokeStyle = color; g.lineWidth = Math.max(1.2, 0.055 * px);
  g.beginPath(); g.roundRect(left - pad, y - 0.62 * px, wide + 2 * pad, 1.24 * px, 0.32 * px); g.fill(); g.stroke();
  write(g, text, x, y, px, color, align, face);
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

/**
 * A text for a small place, never cut inside a sentence: in the first of these sizes in which it has room, else only its first whole
 * sentences and a mark that there is more. No lines: not one sentence has room, and the mark belongs beside the name. `most`: so many
 * lines there may be at a size.
 */
export function whole(text: string, sizes: readonly { readonly px: number; readonly most: number }[], lines: (text: string, px: number) => readonly string[]): { readonly lines: readonly string[]; readonly px: number; /** Something of it is not said. */ readonly more: boolean } {
  for (const { px, most } of sizes) { const all = lines(text, px); if (all.length <= most) return { lines: all, px, more: false }; }
  const { px, most } = sizes.at(-1) as { px: number; most: number }, sentences = text.split(/(?<=[.!?])\s+/);
  for (let n = sentences.length - 1; n > 0; n--) { const some = lines(`${sentences.slice(0, n).join(" ")} ${MORE}`, px); if (some.length <= most) return { lines: some, px, more: true }; }
  return { lines: [], px, more: true };
}
/** There is more, and it is on the card. */
export const MORE = "\u2026";
/** No words under a hand are set smaller than this, in pixels of whatever window (asked for by the lead, 2026-12-23). */
export const LEAST = 11.5;
/**
 * The words under a hand, in sizes for a window 934 high, `z` being how large this one is beside that: as large as they fit whole
 * between the middle of the name and the foot of the window, `room` below it. In the smallest size what does not fit is left to the
 * hand's card (`whole`): it is not shrunk until nobody can read it.
 */
export const under = (room: number, z: number): readonly { readonly px: number; readonly most: number }[] => [...[14.5, 13, 12].filter((px) => px * z > LEAST), LEAST / z].map((px) => ({ px, most: Math.max(1, Math.floor((room - 6.5 - 1.43 * px) / (1.1 * px)) + 1) }));

/**
 * How far the words under a hand may go where its own place, `wide` round `x`, is too narrow for them: over the half of the place beside
 * it, too, where nobody has words, but not under the name there (`left`, `right`: how far that one reaches from its middle; 0: nobody is
 * there; null: that place is in use). `from` and `to`: what stands at the ends of the row.
 */
export function spread(x: number, wide: number, step: number, left: number | null, right: number | null, from: number, to: number): { readonly x: number; readonly wide: number } {
  const more = (name: number | null): number => (name === null ? 0 : Math.max(0, Math.min(step / 2, step - wide / 2 - name)));
  const a = Math.max(from, x - wide / 2 - more(left)), b = Math.min(to, x + wide / 2 + more(right));
  return { x: (a + b) / 2, wide: b - a };
}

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
  t.save(); spoken(t, px); t.textAlign = "left"; t.textBaseline = "middle"; t.lineJoin = "round"; t.lineWidth = Math.max(2.5, px / 4.6); t.strokeStyle = "rgba(21,11,21,.92)"; t.fillStyle = color;
  lines.forEach((q, i) => { const at = y + (0.65 + 1.25 * i) * px; t.strokeText(q, x, at); t.fillText(q, x, at); });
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
export const NAMES = [{ px: 20, most: 1 }, { px: 18, most: 2 }, { px: 16, most: 2 }, { px: 14, most: 3 }] as const, NAMES_PHONE = [{ px: 13, most: 1 }, { px: 12, most: 2 }, { px: 11, most: 3 }, { px: 10, most: 3 }] as const;
/** The places of so many hands under her: from middle to middle, and how wide a name and the words may be there. */
export function pitch(w: number, z: number, hands: number, phone: boolean): { readonly step: number; readonly name: number; readonly words: number } {
  const step = Math.min(196 * z, (w * (phone ? 0.62 : 0.66)) / Math.max(1, hands));
  return { step, name: step - (phone ? 6 : 14 * z), words: Math.min(178 * z, step - 20 * z) };
}
