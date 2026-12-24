import { box, ellipse, flat, n, stroke } from "../lines.ts";

// The Grey Man in the hand of the story's paintings (2026-12-22), for the pages with no 3D.

/** The paintings' own inks, read off them. */
const INK = "#04332e";
const SUIT = "#8b989f", SUIT_SHADE = "#6d7a83", LAPEL = "#a5b1b6", TROUSERS = "#7c8991", TROUSERS_SHADE = "#626f78";
const SHIRT = "#eef0e8", TIE = "#2c3b45", SHOE = "#27343d", HAIR = "#46535b";
const FACE = "#d5dcd8", FACE_LIGHT = "#eef1ec", FACE_SHADE = "#aab6b8", SMUDGE = "#7f8f96";

/**
 * The Grey Man (grey_man.ts) in the paintings' hand, his feet at 0,0 and 275 tall: a thin man in a grey suit, a hand in
 * his pocket, his face a smudge dragged off the side of his head. `pen` is how much heavier his outline is drawn, for a
 * picture that shows him smaller.
 */
export function greyMan(pen = 1): string {
  const line = (d: string, w = 3): string => stroke(d, INK, w * pen);
  const inked = (d: string, fill: string, w = 3): string => flat(d, fill) + line(d, w);
  // A band of him dragged sideways: thin where it starts, widest near the edge of his head, thin again where it ends.
  const drag = (y: number, from: number, to: number, half: number): string => {
    const wide = from + (to - from) * 0.42;
    return `M${from} ${n(y)}C${n((from + wide) / 2)} ${n(y - half)} ${n(wide)} ${n(y - half)} ${n(wide)} ${n(y - half)}C${n(wide + (to - wide) * 0.5)} ${n(y - half)} ${n(to - 6)} ${n(y - half * 0.3)} ${to} ${n(y)}C${n(to - 6)} ${n(y + half * 0.4)} ${n(wide + (to - wide) * 0.5)} ${n(y + half)} ${n(wide)} ${n(y + half)}C${n(wide)} ${n(y + half)} ${n((from + wide) / 2)} ${n(y + half)} ${from} ${n(y)}Z`;
  };
  const shoes = inked("M-24 -9L-3 -9L-2 0L-34 0C-34 -5 -29 -7 -24 -9Z", SHOE) + inked("M4 -9L24 -9C30 -7 35 -5 35 0L4 0Z", SHOE);
  const legs = inked("M-25 -126L0 -126L-1 -8L-22 -8Z", TROUSERS) + inked("M0 -126L26 -126L22 -8L3 -8Z", TROUSERS) + flat("M14 -124L24.5 -124L20.8 -9.5L13 -9.5Z", TROUSERS_SHADE);
  const right = inked("M30 -203C41 -200 44 -186 45 -168L45 -118L33 -118L31 -166Z", SUIT_SHADE) + inked("M34 -118L44 -118L43 -102C41 -96 36 -97 35 -103Z", FACE) + inked("M33 -120H45V-115H33Z", SHIRT, 2);
  const left = inked("M-31 -203C-42 -200 -46 -184 -49 -166C-52 -153 -53 -147 -49 -140L-33 -114L-24 -122L-35 -147L-30 -168Z", SUIT);
  const jacket = inked("M-13 -208C-24 -206 -33 -204 -34 -196L-26 -156L-31 -108C-14 -102 2 -104 7 -108C16 -103 26 -104 32 -108L26 -156L34 -196C33 -204 24 -206 13 -208Z", SUIT) + flat("M24 -200L32 -196L24.5 -156L30 -109C26 -106.5 21 -106 16 -107L15 -156Z", SUIT_SHADE);
  const shirt = inked("M-12 -209L12 -209L1 -152Z", SHIRT, 2.4) + inked("M-4 -206L4 -206L5.5 -170L0.5 -156L-4.5 -170Z", TIE, 1.6);
  const lapels = inked("M-13 -210L-22 -190L-15 -184L1 -150L-6 -178Z", LAPEL, 2.2) + inked("M13 -210L22 -190L15 -184L1 -150L6 -178Z", LAPEL, 2.2);
  const front = line("M1 -150C2 -134 4 -120 8 -108", 2.2) + flat(ellipse(2, -146, 2.2, 2.2), INK) + flat("M13 -172L22 -174L21 -164L14 -163Z", SHIRT);
  const neck = inked("M-8 -222L8 -222L9 -208L-9 -208Z", FACE_SHADE, 2.4);
  const head = "M-20 -248C-20 -268 -10 -275 2 -275C16 -275 22 -264 22 -248C22 -230 12 -217 1 -217C-11 -217 -20 -230 -20 -248Z";
  const streaks: readonly (readonly [number, number, number, number, string])[] = [[-264, 0, 52, 6, HAIR], [-227, -6, 48, 5, FACE_SHADE], [-255, -4, 66, 6, FACE_LIGHT], [-235, -8, 74, 6.4, FACE_LIGHT], [-245, -2, 56, 6, FACE_SHADE]];
  const behind = streaks.map(([y, a, b, h]) => line(drag(y, a, b, h), 5)).join("");
  const dragged = streaks.map(([y, a, b, h, ink]) => flat(drag(y, a, b, h), ink)).join("");
  const face = inked(head, FACE) + flat("M-20 -250C-21 -268 -10 -275 2 -275C16 -275 22 -266 22 -257C10 -264 -8 -262 -14 -254Z", HAIR) + line("M-20 -248C-20 -268 -10 -275 2 -275C10 -275 15 -272 18 -268");
  const lost = flat(drag(-248, -16, 34, 3.2), SMUDGE) + flat(drag(-229, -12, 40, 2.8), SMUDGE);
  return shoes + legs + right + left + jacket + shirt + lapels + front + neck + behind + face + dragged + lost;
}

/** Him by himself, his feet in the middle of the box, 284 high. */
export const GREY_MAN_DRAWN = { box: "-80 -280 160 284", body: greyMan() } as const;
