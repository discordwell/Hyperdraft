// What must stay in a story picture, and how the picture is laid in its frame so that it does (the coordinator,
// 2026-12-23): "a page says what must stay in the picture (a head, a hand), and the picture is laid so that it does, on
// a desk of 1728 by 934, one of 1440 by 900, and a phone lying down. Where the painting itself is too short, draw what
// is missing in code". Regression: on the opening's second page the Doorman's hat was outside the frame, on its third
// the hand with the camera.
//
// Every page of the opening, of an act's close and opening and of the ending has its line here or, where the picture
// stands painted figures in a room (art.tsx `panel`), its figures have theirs (`FIGURE_KEPT`). All of it is measured on
// the pictures themselves. No import of the stage here: the first page draws from this.

import type { Size } from "../../../packages/shell/src/game.ts";
import { fine } from "./lines.ts";

/** A box in a picture's own measure: its left, top, right and foot. */
export type Box = readonly [x0: number, y0: number, x1: number, y1: number];
/** What must stay in the picture, by what it is. */
export type Kept = Readonly<Record<string, Box>>;
/** The part of a picture its frame shows, in the picture's measure; it may reach past the picture's edge. */
export type View = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };

/** The room left round what must stay, in a painting's measure (1672 wide). */
export const AIR = 30;

const HIM_ON_HIS_BED: Kept = { "his head": [845, 132, 1240, 468], "his hand with the chalk": [1293, 256, 1440, 450], "the lens he talks to, on the wall": [1433, 30, 1482, 98] };
const RUTH_AT_THE_DOOR: Kept = { "Ruth's head": [165, 252, 320, 380], "his breakfast": [235, 520, 447, 600] };
const DOORMAN_ON_THE_BED: Kept = { "the Doorman under his cap": [420, 146, 586, 340], "his hand on the door": [125, 104, 195, 175] };

/**
 * What each page over a painting or a plate keeps, by its picture's key, in that painting's measure. A page painted whole
 * (whole.ts) has it as it is in its painting (2026-12-23): he is wider there than the old one was, and at the gate he bows.
 */
export const PAGE_KEPT: Readonly<Record<string, Kept | undefined>> = {
  "panel/intro_1": { ...HIM_ON_HIS_BED, ...RUTH_AT_THE_DOOR },
  "panel/intro_2": { "the Doorman under his hat": [420, 205, 560, 370], "the Beast's hand": [808, 384, 995, 551], "the Beast's head": [1060, 178, 1400, 459] },
  "panel/intro_3": { "the raised hand with the camera": [592, 35, 1160, 412], "his face": [185, 297, 565, 630], "the Doorman's head": [1176, 486, 1230, 545], "the Grey Man's head": [1376, 505, 1460, 550] },
  "scene/a1-close": { "Ruth's head": [30, 505, 218, 660], "her book": [110, 710, 352, 860], "the Grey Man's head": [440, 414, 540, 482], "his head": [778, 300, 1068, 544], "his hand with the chalk": [650, 355, 778, 534], "his camera": [332, 212, 490, 278] },
  "scene/a1-close-939": { "Ruth's head": [30, 505, 218, 660], "her book": [110, 710, 352, 860], "SCP-939's head and ears": [205, 340, 595, 705], "his head": [778, 300, 1068, 544], "his hand with the chalk": [650, 355, 778, 534], "his camera": [332, 212, 490, 278] },
  "scene/a1-close-2006": { "Ruth's head": [30, 505, 218, 660], "her book": [110, 710, 352, 860], "SCP-2006's eyes": [440, 515, 542, 572], "his head": [778, 300, 1068, 544], "his hand with the chalk": [650, 355, 778, 534], "his camera": [332, 212, 490, 278] },
  "panel/loss": { "his head": [600, 273, 925, 500], "the lock": [1000, 420, 1200, 680], "his camera": [222, 822, 392, 912] },
  "scene/a2-close": { "his hand with the camera": [80, 230, 303, 365], "his head": [180, 345, 430, 580], "his hand on the door": [515, 425, 632, 605], "Ruth's head": [835, 280, 970, 440], "O-5's face": [1340, 258, 1452, 442] },
  "scene/a2-close-1471": { "his hand with the camera": [80, 230, 303, 365], "his head": [180, 345, 430, 580], "his hand on the door": [515, 425, 632, 605], "Ruth's head": [835, 280, 970, 440], "SCP-1471's skull": [1292, 270, 1460, 440] },
  "scene/a2-close-1471-lens": { "his head": [235, 318, 512, 572], "the camera in his hand": [525, 345, 690, 498], "his open hand": [52, 532, 235, 668], "Ruth's head": [788, 328, 950, 535], "her waving hand": [716, 404, 778, 488], "SCP-1471's skull": [1292, 270, 1460, 440] },
  "scene/a2-close-3199": { "his hand with the camera": [80, 230, 303, 365], "his head": [180, 345, 430, 580], "his hand on the door": [515, 425, 632, 605], "Ruth's head": [835, 280, 970, 440], "the largest of SCP-3199": [1250, 480, 1420, 790] },
  "scene/a2-close-book": { "Ruth's head": [178, 180, 506, 480], "her book": [283, 575, 756, 880], "O-5's face": [1080, 116, 1298, 466], "her hands on the bars": [872, 548, 1505, 686] },
  "scene/a3-open": { "his head": [100, 264, 400, 539], "his finger on his tooth": [115, 439, 215, 580], "the camera he looks at himself in": [355, 252, 525, 455], "the first of them, down the road": [945, 418, 1165, 546], "the Doorman under his hat": [1388, 222, 1545, 400], "the hand that shows them out": [1182, 534, 1278, 594] },
  "scene/a3-home": { "the Grey Man at his bars": [450, 262, 656, 470], "his head": [905, 183, 1300, 478], "his hand with the chalk": [728, 325, 885, 483], "the next door, shut": [114, 240, 240, 600] },
  "scene/a3-end": { "his hand with the camera": [90, 205, 325, 335], "his head": [180, 340, 445, 580], "what is in the cage": [745, 440, 1090, 800], "the screens it is on": [1060, 75, 1412, 240] },
  "scene/a3-end-loose": { "his hand with the camera": [90, 205, 325, 335], "his head": [180, 340, 445, 580], "the open cage and its gate": [706, 400, 1270, 846], "the screens it is on": [1060, 75, 1412, 240] },
  "scene/a3-end-room-open": { "his hand with the camera": [186, 199, 359, 379], "his head": [370, 214, 655, 472], "his thumb": [500, 452, 602, 620], "the fingers round the door": [1018, 305, 1134, 543], "the door's sign": [1319, 277, 1505, 423] },
  "scene/a3-end-room-shut": { "his head": [395, 212, 660, 448], "his hand with the camera": [672, 195, 845, 395], "his thumb": [398, 468, 545, 655], "the door's sign": [1107, 262, 1287, 382], "the mark on the door": [1150, 418, 1181, 519] },
  "scene/a3-end-kept": { "his raised hand": [260, 278, 413, 430], "his head": [395, 234, 690, 480], "his hand held out to it": [745, 418, 870, 535], "what is in the cage": [873, 438, 1219, 790], "the door's sign": [1107, 262, 1287, 382] },
  "scene/a3-end-gate": { "the camera behind his back": [85, 172, 272, 370], "his head, at the Doorman's belt": [410, 342, 635, 630], "the hand of his bow": [575, 600, 715, 705], "the Doorman under his hat": [786, 138, 930, 313], "his hand on the bolt": [1004, 316, 1078, 415], "the bolt with its mark": [1086, 316, 1320, 420] },
  "scene/a3-end-after-you": { "his raised hand": [288, 185, 495, 393], "his head": [490, 180, 845, 490], "his open hand": [914, 428, 1072, 593], "the Doorman under his cap": [1300, 186, 1448, 370], "the Doorman's hand": [1100, 493, 1192, 554] },
  "scene/a3-end-inside": { ...HIM_ON_HIS_BED, ...DOORMAN_ON_THE_BED },
  "scene/a3-end-waiting": { ...HIM_ON_HIS_BED, ...DOORMAN_ON_THE_BED },
  "scene/a3-end-morning": { ...HIM_ON_HIS_BED, ...DOORMAN_ON_THE_BED, ...RUTH_AT_THE_DOOR },
  "scene/a3-end-page": { "his picture": [255, 188, 716, 697], "what the page calls him": [890, 193, 1405, 487], "her pencil": [1158, 602, 1522, 712] },
  // Painted whole alone (whole.ts): until then these are drawn for their frame's own shape (art.tsx).
  "panel/end_card": { "his face, winking": [765, 85, 1310, 560], "his hand at the lens": [30, 105, 862, 838] },
  "panel/together": { "his head, against the bars": [500, 340, 890, 730], "his hand with the camera": [1178, 75, 1468, 350], "the two in the cage": [935, 595, 1440, 862], "the cage's upper rail": [850, 385, 1525, 430] },
  "panel/reading": { "his raised hand": [383, 393, 522, 545], "his head": [495, 325, 800, 565], "the book, upside down": [796, 470, 998, 650] },
};

/** A painted figure in its canvas: how far its drawing reaches to its left and its right, and what of it must stay. */
type Figure = { readonly across: readonly [left: number, right: number]; readonly kept: Kept };
export const FIGURE_KEPT: Readonly<Record<string, Figure | undefined>> = {
  "player.host": { across: [66, 793], kept: { "his head": [130, 75, 525, 350], "his hand with the camera": [540, 40, 793, 310] } },
  "player.idle": { across: [75, 904], kept: { "his head": [285, 115, 630, 350], "his raised hand": [75, 44, 325, 290], "his open hand": [700, 345, 904, 520] } },
  "player.defeat": { across: [50, 616], kept: { "his head": [180, 268, 560, 540] } },
  "player.camidle": { across: [24, 789], kept: { "his raised hand": [24, 17, 265, 222], "his head": [228, 108, 565, 350], "his hand with the camera": [570, 135, 789, 412] } },
  "player.camhit": { across: [57, 710], kept: {} },
  "player.camattack": { across: [4, 828], kept: {} },
  "keeper.idle": { across: [4, 160], kept: { "Ruth's head": [8, 4, 138, 118] } },
  "beast_guard.idle": { across: [117, 563], kept: { "the guard's head": [168, 50, 338, 208], "his net": [398, 4, 563, 228] } },
};

const between = (at: number, from: number, to: number): number => Math.max(from, Math.min(to, at));

/** Where a length starts so that it holds from `from` to `to`, as near the middle of `all` as it can be, and inside `all` where it fits. */
function start(length: number, all: number, from: number, to: number): number {
  const middle = (all - length) / 2;
  return between(middle, to - length, from);
}

/**
 * The part of a picture its frame shows: as much of the picture as fills the frame, moved so that everything kept is
 * in it with some air round it, and wider than the picture only where what is kept is too far apart for less.
 */
export function layIn(picture: Size, frame: Size, kept: Kept): View {
  const boxes = Object.values(kept);
  const cover = Math.min(picture.w / frame.w, picture.h / frame.h);
  if (boxes.length === 0) return { x: (picture.w - frame.w * cover) / 2, y: (picture.h - frame.h * cover) / 2, w: frame.w * cover, h: frame.h * cover };
  const x0 = Math.min(...boxes.map((b) => b[0])) - AIR;
  const y0 = Math.min(...boxes.map((b) => b[1])) - AIR;
  const x1 = Math.max(...boxes.map((b) => b[2])) + AIR;
  const y1 = Math.max(...boxes.map((b) => b[3])) + AIR;
  const k = Math.max(cover, (x1 - x0) / frame.w, (y1 - y0) / frame.h);
  const w = frame.w * k;
  const h = frame.h * k;
  return { x: start(w, picture.w, x0, x1), y: start(h, picture.h, y0, y1), w, h };
}

/**
 * A page's drawing with what its frame shows past the painting's edge: the ceiling over it, the floor under it and the
 * walls beside it, each carried on from the painting's own last line.
 */
export function carriedOn(page: string, { w, h }: Size, view: View, frame: Size): string {
  const left = Math.max(0, -view.x);
  const over = Math.max(0, -view.y);
  const right = Math.max(0, view.x + view.w - w);
  const under = Math.max(0, view.y + view.h - h);
  if (left + over + right + under < 0.5) return page;
  const EDGE = 2;
  // Each strip ends on a whole pixel of the frame, one past the pixel the painting's edge falls in. Ended inside a pixel, it
  // let what is painted under its top coat through there, a thin line down the lost run's ending (2026-12-23).
  const px = { w: view.w / frame.w, h: view.h / frame.h };
  const leftTo = view.x + (Math.ceil(left / px.w) + 1) * px.w;
  const rightFrom = view.x + (Math.floor((w - view.x) / px.w) - 1) * px.w;
  const overTo = view.y + (Math.ceil(over / px.h) + 1) * px.h;
  const underFrom = view.y + (Math.floor((h - view.y) / px.h) - 1) * px.h;
  // `at`: where the strip lies; `of`: the edge of `what` it carries on.
  const strip = (side: string, what: string, at: View, of: View): string =>
    at.w <= 0 || at.h <= 0 ? "" : `<svg data-carried-on="${side}" x="${fine(at.x)}" y="${fine(at.y)}" width="${fine(at.w)}" height="${fine(at.h)}" viewBox="${fine(of.x)} ${fine(of.y)} ${fine(of.w)} ${fine(of.h)}" preserveAspectRatio="none"><use href="#${what}"/></svg>`;
  // Its sides first, then its head and its foot as wide as it is with them, so that no corner is left bare.
  const across = { x: -left, w: left + w + right };
  return (
    `<g id="the-page-wide"><g id="the-page">${page}</g>` +
    strip("left", "the-page", { x: -left, y: 0, w: left && left + leftTo, h }, { x: 1, y: 0, w: EDGE, h }) +
    strip("right", "the-page", { x: rightFrom, y: 0, w: right && w + right - rightFrom, h }, { x: w - EDGE - 1, y: 0, w: EDGE, h }) +
    "</g>" +
    strip("over", "the-page-wide", { ...across, y: -over, h: over && over + overTo }, { ...across, y: 1, h: EDGE }) +
    strip("under", "the-page-wide", { ...across, y: underFrom, h: under && h + under - underFrom }, { ...across, y: h - EDGE - 1, h: EDGE })
  );
}

/**
 * Where a painted figure stands so that all of it is in a picture `w` wide: at `x`, or as near it as that leaves it.
 * `k`: the picture's units to one of its canvas; `anchor`: its feet's middle in the canvas; `turned`: drawn the other way round.
 */
export function standIn(figure: string, x: number, w: number, k: number, anchor: number, turned: boolean): number {
  const f = FIGURE_KEPT[figure];
  if (f === undefined) return x;
  const [a, b] = [(anchor - f.across[0]) * k, (f.across[1] - anchor) * k];
  const [left, right] = turned ? [b, a] : [a, b];
  const air = w * 0.01;
  return left + right + 2 * air > w ? x : between(x, left + air, w - right - air);
}
