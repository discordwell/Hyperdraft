// What must stay in a story picture, and how the picture is laid in its frame so that it does (the coordinator,
// 2026-12-23): "a page says what must stay in the picture (a head, a hand), and the picture is laid so that it does, on
// a desk of 1728 by 934, one of 1440 by 900, and a phone lying down. Where the painting itself is too short, draw what
// is missing in code". Regression: on the opening's second page the Doorman's hat was outside the frame, on its third
// the hand with the camera.
//
// Every page of the opening, of an act's close and opening and of the ending has its line here, measured on the pictures
// themselves. No import of the stage here: the first page draws from this.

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

/** What each page keeps, by its picture's key, measured on its painting (whole.ts; 2026-12-24, the furry Beast's). */
export const PAGE_KEPT: Readonly<Record<string, Kept | undefined>> = {
  "panel/intro_1": { "Ruth's head": [210, 105, 375, 330], "his head": [765, 115, 1085, 440], "his count in chalk": [1118, 32, 1164, 300] },
  "panel/intro_2": { "the Doorman under his cap": [576, 164, 704, 314], "his hand on the door": [764, 316, 820, 398], "the two hands they offer": [604, 528, 912, 620], "his head": [916, 128, 1114, 368] },
  "panel/intro_3": { "the lens he speaks into": [444, 204, 504, 340], "his face": [560, 150, 860, 552], "the Doorman under his cap": [1194, 282, 1254, 352], "the Grey Man's head": [1350, 304, 1398, 372] },
  "scene/a1-open": { "Ruth's head": [105, 312, 185, 395], "his camera under the boot": [225, 800, 395, 925], "a prisoner's head": [208, 297, 300, 400], "his head": [892, 120, 1115, 344], "the Doorman under his cap": [1160, 170, 1310, 325] },
  "scene/a1-plan": { "Ruth's head": [374, 143, 540, 330], "the plan of the floor": [583, 319, 737, 484], "his head": [748, 99, 1023, 440], "his camera, trodden on": [770, 517, 891, 726] },
  "scene/a1-camera": { "Ruth's head": [352, 187, 550, 385], "her card": [539, 330, 616, 429], "his new camera": [594, 176, 792, 385], "his head": [781, 88, 1078, 451] },
  "panel/together": { "his thumb": [484, 288, 600, 556], "his head": [602, 68, 890, 440], "his hand with the camera": [994, 46, 1240, 262], "the two in the cage": [896, 458, 1392, 640], "the cage's upper rail": [805, 348, 1490, 392] },
  "scene/a1-close": { "the Grey Man's head": [228, 262, 345, 352], "his camera": [285, 165, 364, 230], "Ruth's head": [294, 482, 430, 640], "his head": [676, 230, 888, 456], "his first stroke": [1052, 498, 1074, 606], "the prize in his hand": [1100, 326, 1238, 460], "SCP-2662's face": [1424, 176, 1520, 322] },
  "scene/a1-close-939": { "SCP-939's ears": [228, 275, 346, 520], "his camera": [285, 165, 364, 230], "Ruth's head": [294, 482, 430, 640], "his head": [676, 230, 888, 456], "his first stroke": [1052, 498, 1074, 606], "the prize in his hand": [1100, 326, 1238, 460], "SCP-2662's face": [1424, 176, 1520, 322] },
  "scene/a1-close-2006": { "SCP-2006's eyes": [228, 360, 275, 400], "his camera": [285, 165, 364, 230], "Ruth's head": [294, 482, 430, 640], "his head": [676, 230, 888, 456], "his first stroke": [1052, 498, 1074, 606], "the prize in his hand": [1100, 326, 1238, 460], "SCP-2662's face": [1424, 176, 1520, 322] },
  "panel/loss": { "his head": [598, 125, 902, 430], "the lock": [1118, 214, 1336, 564] },
  "panel/reading": { "his head": [668, 32, 972, 350], "his raised finger": [1100, 66, 1190, 150], "the book, upside down": [536, 338, 1128, 616] },
  "scene/a2-close": { "his hand on the door": [312, 30, 440, 160], "Ruth's head": [448, 168, 612, 412], "his head": [645, 30, 904, 342], "O-5's face": [1278, 142, 1396, 284] },
  "scene/a2-close-1471": { "his hand on the door": [312, 30, 440, 160], "Ruth's head": [448, 168, 612, 412], "his head": [645, 30, 904, 342], "SCP-1471's skull": [1266, 140, 1352, 276] },
  "scene/a2-close-1471-lens": { "his face": [575, 150, 900, 540], "Ruth's head": [890, 272, 1142, 532], "her waving hand": [858, 518, 978, 640], "SCP-1471's skull": [1380, 182, 1442, 286] },
  "scene/a2-close-3199": { "his hand on the door": [312, 30, 440, 160], "Ruth's head": [448, 168, 612, 412], "his head": [645, 30, 904, 342], "the largest of SCP-3199": [1226, 120, 1400, 300] },
  "scene/a2-close-book": { "Ruth's head": [318, 68, 568, 306], "her book": [430, 338, 776, 606], "O-5's face": [1052, 128, 1216, 440], "her hands on the bars": [734, 506, 1140, 640] },
  "scene/a3-open": { "his head": [712, 30, 872, 188], "his microphone": [495, 66, 572, 200], "his camera": [966, 32, 1056, 190], "the first of them": [520, 410, 628, 522], "the Doorman under his cap": [1266, 268, 1352, 372], "the hand that shows them out": [1198, 500, 1272, 550] },
  "scene/a3-front-door": { "his head": [490, 125, 710, 345], "his paws": [650, 110, 825, 400], "the night outside": [858, 60, 1067, 640], "Ruth's head": [1200, 250, 1390, 440] },
  "scene/a3-not-this-one": { "Ruth's head": [262, 185, 450, 420], "her hand": [500, 160, 540, 260], "his paw": [545, 115, 650, 300], "his head": [800, 25, 1130, 315], "the one red lamp": [1520, 445, 1545, 475] },
  "scene/a3-cell-3125": { "the outer hatch, torn open": [160, 60, 1560, 800], "the inner hatch, shut": [695, 360, 980, 630], "its number": [955, 385, 1045, 435] },
  "scene/a3-the-log": { "his head": [410, 20, 740, 330], "his camera": [560, 285, 655, 345], "Ruth's head": [745, 125, 905, 325], "the log": [875, 250, 1035, 430], "her hand on the wheel": [1130, 370, 1400, 610] },
  "scene/a3-home": { "the Grey Man at his bars": [722, 166, 952, 348], "his head": [722, 342, 956, 540], "the stroke on the next door": [374, 250, 402, 368], "the stroke on the other": [1280, 250, 1306, 368] },
  "scene/a3-end": { "his head": [408, 128, 662, 372], "his hand with the camera": [880, 268, 992, 430], "what is in the cage": [1160, 378, 1478, 640] },
  "scene/a3-end-loose": { "his head": [408, 128, 662, 372], "his hand with the camera": [880, 268, 992, 430], "the open cage and its gate": [988, 322, 1490, 640] },
  "scene/a3-end-room-open": { "his head": [486, 32, 742, 310], "his hand behind his horn": [728, 40, 992, 272], "the fingers round the door": [1268, 288, 1348, 408], "the door's sign": [1346, 142, 1512, 392] },
  "scene/a3-end-room-shut": { "his head": [602, 32, 882, 322], "his thumb": [520, 188, 648, 416], "his hand with the chalk": [1120, 150, 1226, 300], "the stroke on the door": [1224, 174, 1254, 392], "the door's sign": [1304, 94, 1512, 372] },
  "scene/a3-end-kept": { "his hand with the camera": [272, 110, 464, 390], "his head": [608, 70, 876, 390], "its hand on his": [914, 338, 1086, 558], "what is in the cage": [1262, 476, 1398, 614] },
  "scene/a3-end-gate": { "his head": [728, 80, 882, 290], "the Doorman under his cap": [910, 168, 1022, 302], "his paw, showing the way": [1084, 268, 1204, 386], "the mark on the bolt": [734, 482, 936, 560] },
  "scene/a3-end-after-you": { "his hand on the door": [838, 95, 956, 150], "his head": [534, 160, 766, 406], "his open paw": [744, 498, 900, 612], "the Doorman under his cap": [1110, 106, 1222, 252] },
  "scene/a3-end-inside": { "the Doorman under his cap": [384, 42, 514, 206], "his hand on the door": [114, 158, 162, 236], "the hand that shows the way out": [448, 338, 550, 396], "his head": [860, 138, 1074, 396] },
  "scene/a3-end-waiting": { "the Doorman under his cap": [358, 132, 448, 252], "the hand that still shows the way out": [268, 368, 346, 416], "his head": [956, 90, 1392, 540], "the lens he whispers to": [1166, 492, 1360, 592] },
  "scene/a3-end-page": { "his picture": [344, 184, 746, 562], "what the page calls him": [870, 248, 1276, 572], "her pencil": [1234, 514, 1452, 642] },
  "scene/a3-end-morning": { "Ruth's head": [145, 70, 402, 330], "his head": [655, 64, 892, 322], "the chalk behind his back": [1012, 418, 1056, 458], "the wiped wall": [1010, 160, 1190, 332], "the Doorman under his cap": [1248, 32, 1384, 172] },
  "panel/day_one": { "the Doorman under his cap": [280, 88, 386, 222], "his hand on the door": [138, 290, 168, 368], "Ruth's head": [432, 230, 556, 372], "his breakfast": [576, 462, 700, 530], "his first mark": [782, 174, 800, 294], "his head": [866, 138, 1120, 396], "his hand with the chalk": [1190, 152, 1302, 302], "the lens he talks to, on the wall": [1415, 42, 1508, 118] },
  "panel/end_card": { "his face, winking": [840, 60, 1390, 620], "his paw at the lens": [160, 150, 860, 640] },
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
 * walls beside it, each the painting's own last piece once more, mirrored in its edge (2026-12-24: drawn out from its last
 * line, a ceiling painted with its lamps and pipes ended in streaks).
 */
export function carriedOn(page: string, { w, h }: Size, view: View, frame: Size): string {
  const left = Math.max(0, -view.x);
  const over = Math.max(0, -view.y);
  const right = Math.max(0, view.x + view.w - w);
  const under = Math.max(0, view.y + view.h - h);
  if (left + over + right + under < 0.5) return page;
  // Each strip ends on a whole pixel of the frame, one past the pixel the painting's edge falls in. Ended inside a pixel, it
  // let what is painted under its top coat through there, a thin line down the lost run's ending (2026-12-23).
  const px = { w: view.w / frame.w, h: view.h / frame.h };
  const leftTo = view.x + (Math.ceil(left / px.w) + 1) * px.w;
  const rightFrom = view.x + (Math.floor((w - view.x) / px.w) - 1) * px.w;
  const overTo = view.y + (Math.ceil(over / px.h) + 1) * px.h;
  const underFrom = view.y + (Math.floor((h - view.y) / px.h) - 1) * px.h;
  // `at`: where the strip lies; `mirror`: how what it shows of `what` is turned over, the edge between the strip's own end and the painting's.
  const strip = (side: string, what: string, at: View, mirror: string): string =>
    at.w <= 0 || at.h <= 0 ? "" : `<svg data-carried-on="${side}" x="${fine(at.x)}" y="${fine(at.y)}" width="${fine(at.w)}" height="${fine(at.h)}" viewBox="${fine(at.x)} ${fine(at.y)} ${fine(at.w)} ${fine(at.h)}"><use href="#${what}" transform="${mirror}"/></svg>`;
  const sideways = (from: number, to: number): string => `matrix(-1 0 0 1 ${fine(from + to)} 0)`, upsideDown = (from: number, to: number): string => `matrix(1 0 0 -1 0 ${fine(from + to)})`;
  // Its sides first, then its head and its foot as wide as it is with them, so that no corner is left bare.
  const across = { x: -left, w: left + w + right };
  return (
    `<g id="the-page-wide"><g id="the-page">${page}</g>` +
    strip("left", "the-page", { x: -left, y: 0, w: left && left + leftTo, h }, sideways(0, leftTo)) +
    strip("right", "the-page", { x: rightFrom, y: 0, w: right && w + right - rightFrom, h }, sideways(rightFrom, w)) +
    "</g>" +
    strip("over", "the-page-wide", { ...across, y: -over, h: over && over + overTo }, upsideDown(0, overTo)) +
    strip("under", "the-page-wide", { ...across, y: underFrom, h: under && h + under - underFrom }, upsideDown(underFrom, h))
  );
}
