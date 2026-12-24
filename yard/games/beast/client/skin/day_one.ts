import { n, stroke } from "../lines.ts";

// What the game writes and draws on the story's paintings (../whole.ts), in their measure (1672 by 941): the words on the
// taped paper and on his page, and his first mark.

const PINK = "#e23aae", PINK_LIT = "#f8aade";
const PENCIL = "#2b2038", RED = "#db3950";

/** A stroke of his chalk. */
const chalk = (d: string, w: number): string => stroke(d, PINK, w) + stroke(d, PINK_LIT, w * 0.28);

// ---- the room by the gatehouse ------------------------------------------------------------------------------------------

/** Capitals written by hand, six wide and ten high, for the few words a picture holds: an `img` has none of the page's letters. */
const HAND: Readonly<Record<string, string>> = {
  A: "M0 10L2.8 0L5.8 10M1 6.6H4.8", I: "M1.6 0.2V10", U: "M0 0V7C0.4 11 5.2 11 5.4 7V0",
  B: "M0 10V0.6C5 0 5.4 4.6 0.4 4.8C6.4 5 6 10.4 0 10", C: "M5.4 1.8C3 -0.8 0 1.6 0 5.2C0 9.4 3 11 5.6 8.4", D: "M0 0.4V10C7 10 6.6 0.6 0 0.4", E: "M5 0.4H0V10H5.2M0 5H4", H: "M0 0V10M5.4 0V10M0 5H5.4",
  J: "M1 0.4H5.6M3.8 0.4V8C3.6 10.8 0.6 10.4 0.2 8.2", K: "M0 0V10M5.4 0L0.2 5.4L5.6 10", L: "M0 0V10H5", M: "M0 10V0.4L3 6L6 0.4V10", N: "M0 10V0.4L5.4 10V0", O: "M2.8 0.2C-1 0.6 -0.8 10 2.8 10C6.6 9.8 6.2 0.2 2.8 0.2", R: "M0 10V0.4C6 -0.4 6 5 0.4 5.2L5.6 10",
  S: "M5.2 1.6C3.2 -0.8 0 0.4 0.4 2.8C1 5.6 5.6 4.6 5.4 7.6C5 10.8 1.2 10.6 0 8.4", T: "M0 0.4H6M3 0.4V10", Y: "M0 0L2.8 4.8L5.8 0M2.8 4.8V10",
};
/** A word written from (`x`, `y`), its letters `tall`; each leans a little its own way. */
export function written(word: string, x: number, y: number, tall: number, ink: string, w: number): string {
  const k = tall / 10;
  let at = 0;
  return [...word].map((c, i) => { const from = at; at += c === "I" ? 5.6 : 8; return HAND[c] === undefined ? "" : `<path d="${HAND[c]}" transform="translate(${n(x + from * k)} ${n(y + Math.sin(i * 4) * 0.4 * k)}) rotate(${n(Math.sin(i * 2) * 3)}) scale(${(k).toFixed(3)})" fill="none" stroke="${ink}" stroke-width="${(w / k).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round"/>`; }).join("");
}

/** Where the warning is taped to the room's door, its middle and how it leans, by whether the door is open. */
const TAPED = { open: { x: 1412, y: 350, k: 1.02, turn: "skewY(-9) rotate(-3)" }, shut: { x: 1198, y: 322, k: 0.98, turn: "rotate(-4)" } } as const;
const WARNING = `${written("DO", -58, -36, 30, PENCIL, 5)}${written("NOT", 2, -36, 30, PENCIL, 5)}${written("REMEMBER", -73, 6, 24, PENCIL, 5)}${stroke("M-70 42C-30 36 30 38 70 34", RED, 6)}`;
const taped = (door: keyof typeof TAPED, what: string): string => `<g transform="translate(${TAPED[door].x} ${TAPED[door].y}) ${TAPED[door].turn} scale(${TAPED[door].k})">${what}</g>`;
/** Its words alone, for a painting whose paper is empty (../whole.ts). */
export const warningWords = (door: keyof typeof TAPED): string => taped(door, WARNING);

/** His first mark, on the clean wall of the morning. */
export const firstMark = (): string => chalk("M700 150L690 268", 13);

// ---- his page -----------------------------------------------------------------------------------------------------------

const PRINT = "#4660aa", PRINT_PALE = "#c3cde6", LEAD = "#283e5c";

/** A word in the Site's print, plain and even. */
const printed = (word: string, x: number, y: number, tall: number, w: number): string => [...word].map((c, i) => (HAND[c] === undefined ? "" : `<path d="${HAND[c]}" transform="translate(${n(x + (i * 7.6 * tall) / 10)} ${n(y)}) scale(${(tall / 10).toFixed(3)})" fill="none" stroke="${PRINT}" stroke-width="${((w * 10) / tall).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round"/>`)).join("");

/** His class as it was printed, crossed out, and the word she has written under it. */
const HIS_CLASS =
  printed("OBJECT", 918, 204, 30, 5) + printed("CLASS", 1078, 204, 30, 5) + stroke("M918 256H1450", PRINT_PALE, 5) + printed("KETER", 922, 292, 62, 11) +
  stroke("M902 334C980 318 1080 334 1172 312M908 344C1000 336 1090 330 1166 326", LEAD, 7) +
  written("THAUMIEL", 914, 408, 88, LEAD, 12);
/** How the binder lies on the tiles. */
const lying = (book: string): string => `<g transform="translate(836 462) rotate(-2.4) scale(.94) translate(-836 -470)">${book}</g>`;
/** His class alone, for a painting whose page is empty there (../whole.ts). */
export const classWords = (): string => lying(HIS_CLASS);
