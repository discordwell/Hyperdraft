import type { Pt } from "../lines.ts";
import { box, ellipse, flat, n, poly, stroke } from "../lines.ts";
import { fromTheBottom } from "./bottom.ts";

// Act 1's close with The Grey Man in the cage (2026-12-22). The painting (`panel.act1_close`, 1672 by 941) was made when
// the first boss was the Counting Man, a pale giant in ink-blue, and no picture can be painted now. So only what shows
// between the bars is drawn again: the cell behind them, and him. The bars, the rails, the tag, the camera and Ruth
// stay the painting's own. All of it is in the painting's own measure, so it sits right wherever the picture is cut.
// Regression (a first-time player, 2026-12-22): the run's boss was The Grey Man, and the wrong one sat in the cage.

/** The painting's own inks inside the cage, read off it. */
const INK = "#04332e";
const WALL = { back: "#2d6858", side: "#38715f", far: "#3c7562" };
const TILE = "#25777a", TILE_SHADE = "#1f6c6b", GROUT = "#176668", SKIRT = "#366c72";
const BAR = "#325c5e", BAR_LINE = "#0a3b37";
const FLOOR = "#668b9d", FLOOR_BACK = "#4d7388", SHADE = "#355c70";
const SUIT = "#8b989f", SUIT_SHADE = "#6d7a83", LAPEL = "#a5b1b6", TROUSERS = "#7c8991", TROUSERS_SHADE = "#626f78";
const SHIRT = "#eef0e8", TIE = "#2c3b45", SHOE = "#27343d", HAIR = "#46535b";
const FACE = "#d5dcd8", FACE_LIGHT = "#eef1ec", FACE_SHADE = "#aab6b8", SMUDGE = "#7f8f96";

/**
 * The openings between the bars where the giant showed, each along the middle of its bars' ink line: above the middle
 * rail and under it, round the tag, its string and the top of Ruth's book.
 */
const OPENINGS: readonly (readonly Pt[])[] = [
  [[235, 474], [244, 467], [244, 497], [235, 497]],
  [[234.5, 517.5], [244, 517.5], [244, 602], [238, 600], [234.5, 580]],
  [[259.5, 404], [284, 404], [284, 484.5], [280, 485.5], [277, 489], [277, 497], [259.5, 497]],
  [[259.5, 517.5], [284, 518], [284.5, 713], [260, 710]],
  [[306, 330], [363.5, 332], [363.5, 497], [317, 497], [315, 490], [311, 485.5], [306, 484]],
  [[313.5, 517.5], [364, 517], [364.5, 717.5], [341, 717.5], [337.5, 713], [337, 710], [333, 707], [330, 704.5], [320, 707.5], [307, 711], [306.5, 595], [328, 595], [330.5, 593], [329.5, 537], [315.5, 523], [313, 522.5]],
  [[380, 333], [426, 335], [426, 496], [380, 496.5]],
  [[380, 517], [426, 516.5], [427, 715], [381, 717]],
  [[442, 336], [458, 337], [487.5, 334.5], [487.5, 495.5], [442, 496]],
  [[442.5, 516], [488, 515], [488.5, 711.5], [443, 713.5]],
  [[502.5, 331.5], [543, 327.5], [543, 495], [503, 495.5]],
  [[503.5, 515], [543, 514], [544, 708.5], [504, 710]],
  [[558, 326], [591, 323.5], [591, 495], [559, 495]],
  [[558.5, 514], [591, 514], [592, 705], [559.5, 707]],
];

/** The fifth bar, which the giant's cap hid above the middle rail: the painting's own bar from higher up, laid over it. */
const HIDDEN_BAR = { x: 543, y: 412, w: 15.5, h: 83.5, from: 76 } as const;

/** The cell behind the bars: tiles under green gloss paint, the side wall past its corner, the cage's own back bars. */
function cellBehind(): string {
  const corner = 496, foot = 681;
  let out = flat(box(226, 322, corner - 226, 60), WALL.back) + flat(box(226, 377, corner - 226, 278), TILE) + flat(box(271, 377, 8, 278), TILE_SHADE) + flat(box(226, 654, corner - 226, 28), SKIRT);
  for (const y of [377, 406, 436, 467, 534, 564, 594, 624, 654]) out += stroke(`M244 ${y}H${corner}`, GROUT, 1.6);
  for (const x of [349, 392, 470]) out += stroke(`M${x} 377V654`, GROUT, 1.6);
  out += flat(box(corner, 322, 52, 370), WALL.side) + flat(box(544, 322, 50, 370), WALL.far) + stroke(`M${corner} 322V${foot}`, BAR_LINE, 2);
  out += flat(poly([[226, foot], [corner, foot], [594, 690], [594, 720], [226, 720]]), FLOOR) + flat(poly([[226, foot], [corner, foot], [594, 690], [594, 695], [corner, 690], [226, 691]]), FLOOR_BACK);
  out += stroke(`M226 ${foot}H${corner}L594 690`, INK, 2.2);
  for (const [x, w, to] of [[278, 12, 680], [322, 13, 680], [409, 13, 680], [439, 13, 680], [479.5, 10, 680], [516, 12, 683], [553, 13, 687]] as const) out += flat(box(x, 318, w, to - 318), BAR) + stroke(`M${x} 318V${to}M${x + w} 318V${to}`, BAR_LINE, 2.4);
  return out;
}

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

/** The stairwell's door past the Beast, inside its frame, down to the rail and the steps in front of what stands on them. */
const STAIRWELL: readonly Pt[] = [[1424, 260], [1606, 273], [1606, 408], [1515, 518], [1513, 535], [1483, 536], [1483, 564], [1460, 564], [1460, 592], [1437, 592], [1437, 624], [1424, 624]];

/** Where he stands on the cell's floor, in the painting's measure. */
const AT = { x: 464, y: 692 } as const;

/** The painting with The Grey Man in its cage. */
export function greyManShutIn(painting: string, { w, h }: { readonly w: number; readonly h: number }): string {
  const { x, y, w: across, h: down, from } = HIDDEN_BAR;
  return (
    `<defs><clipPath id="between-bars"><path d="${OPENINGS.map(poly).join("")}"/></clipPath><clipPath id="hidden-bar"><path d="${box(x, y, across, down)}"/></clipPath></defs>` +
    `<image id="painting" href="${painting}" width="${w}" height="${h}"/>` +
    `<g clip-path="url(#between-bars)">${cellBehind()}${flat(ellipse(AT.x + 6, AT.y + 2, 58, 8), SHADE)}<g data-who="boss-1" transform="translate(${AT.x} ${AT.y})">${greyMan()}</g></g>` +
    `<g clip-path="url(#hidden-bar)"><use href="#painting" y="${from}"/></g>` +
    // The Thing from the Bottom, looking down the stairs, as the fight shows it now.
    `<defs><clipPath id="stairwell"><path d="${poly(STAIRWELL)}"/></clipPath></defs><g clip-path="url(#stairwell)">${flat(poly(STAIRWELL), "#01342e")}<g transform="translate(1540 560) scale(1.12)">${fromTheBottom()}</g></g>`
  );
}
