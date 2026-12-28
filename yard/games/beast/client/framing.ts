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
  "panel/intro_1": { "Ruth's head": [195, 105, 362, 275], "the arm on the lever": [345, 30, 645, 270], "his head": [765, 115, 1085, 440], "his count in chalk": [1108, 26, 1164, 300], "his open paw": [1330, 330, 1562, 588] },
  "scene/a1-open": { "Ruth on the lever": [100, 205, 292, 420], "the chalk under the boot": [145, 880, 355, 936], "a prisoner's head": [308, 306, 386, 402], "his head": [865, 120, 1088, 344], "the Doorman under his cap": [1150, 180, 1290, 305] },
  "scene/a1-plan": { "Ruth's head": [368, 135, 536, 300], "the plan of the floor": [608, 322, 752, 504], "his head": [748, 99, 1023, 440], "his open paw": [716, 478, 960, 612] },
  "scene/a1-camera": { "Ruth's head": [352, 174, 516, 320], "her card": [508, 330, 570, 400], "his microphone": [557, 276, 720, 386], "his head": [781, 88, 1078, 451] },
  "panel/together": { "his thumb": [456, 288, 572, 556], "his head": [574, 68, 862, 440], "his hand with the camera": [966, 46, 1212, 262], "the two in the cage": [896, 458, 1392, 830], "the cage's upper rail": [755, 348, 1490, 392] },
  "scene/a1-close": { "the Grey Man's head": [195, 262, 320, 352], "Ruth's head": [308, 514, 432, 660], "his head": [676, 230, 888, 456], "his first stroke": [1048, 496, 1078, 612], "the prize in his hand": [1100, 326, 1238, 460], "SCP-2662's face": [1425, 180, 1545, 330] },
  "scene/a1-close-939": { "SCP-939's ears": [100, 262, 276, 440], "Ruth's head": [308, 514, 432, 660], "his head": [676, 230, 888, 456], "his first stroke": [1048, 496, 1078, 612], "the prize in his hand": [1100, 326, 1238, 460], "SCP-2662's face": [1425, 180, 1545, 330] },
  "scene/a1-close-2006": { "SCP-2006's eyes": [175, 320, 255, 385], "Ruth's head": [308, 514, 432, 660], "his head": [676, 230, 888, 456], "his first stroke": [1048, 496, 1078, 612], "the prize in his hand": [1100, 326, 1238, 460], "SCP-2662's face": [1425, 180, 1545, 330] },
  "panel/loss": { "his head": [598, 125, 902, 430], "the lock": [1118, 214, 1336, 564] },
  "panel/reading": { "his head": [668, 32, 972, 350], "his raised finger": [1100, 66, 1190, 150], "the book, upside down": [536, 338, 1128, 616] },
  "scene/a2-close": { "his hand on the door": [312, 30, 440, 160], "Ruth's head": [457, 165, 600, 302], "his head": [645, 30, 904, 342], "O5's face": [1279, 159, 1380, 268] },
  "scene/a2-close-1471": { "his hand on the door": [312, 30, 440, 160], "Ruth's head": [457, 165, 600, 302], "his head": [645, 30, 904, 342], "SCP-1471's skull": [1279, 159, 1380, 268] },
  "scene/a2-close-1471-lens": { "his face": [575, 150, 900, 540], "Ruth's head": [895, 205, 1110, 500], "her waving hand": [803, 482, 938, 700], "SCP-1471's skull": [1388, 200, 1441, 301] },
  "scene/a2-close-3199": { "his hand on the door": [312, 30, 440, 160], "Ruth's head": [457, 165, 600, 302], "his head": [645, 30, 904, 342], "the largest of SCP-3199": [1200, 130, 1420, 330] },
  "scene/a2-close-book": { "Ruth's head": [326, 67, 552, 318], "her book": [401, 343, 778, 627], "O5's face": [1137, 50, 1271, 418], "her hands on the bars": [736, 518, 1137, 828] },
  "scene/a3-open": { "his head": [677, 22, 837, 180], "Ruth's head": [262, 408, 345, 495], "his microphone": [460, 58, 537, 192], "his camera": [931, 24, 1021, 182], "the first of them": [519, 440, 610, 535], "the Doorman under his cap": [1283, 290, 1360, 390], "the hand that shows them out": [1230, 500, 1296, 556] },
  "scene/a3-front-door": { "his head": [478, 125, 700, 350], "his paws": [685, 110, 800, 440], "the night outside": [877, 60, 1004, 797], "Ruth's head": [1200, 250, 1370, 440] },
  "scene/a3-not-this-one": { "Ruth's head": [280, 190, 440, 370], "her hand": [505, 145, 540, 250], "his paw": [545, 115, 660, 300], "his head": [805, 30, 1120, 310], "the one red lamp": [1552, 425, 1580, 452] },
  "scene/a3-cell-3125": { "the outer hatch, torn open": [160, 60, 1560, 800], "the inner hatch, shut": [695, 360, 980, 630], "its number": [955, 383, 1040, 433] },
  "scene/a3-the-log": { "his head": [470, 158, 735, 425], "Ruth's head": [954, 126, 1093, 283], "the log": [1087, 261, 1196, 399], "her hand on the wheel": [1255, 262, 1500, 605] },
  "scene/a3-roof": { "his head": [536, 127, 746, 362], "the popcorn between them": [853, 408, 990, 532], "Ruth's head": [1028, 234, 1205, 423], "the lights of the town": [1213, 350, 1496, 380] },
  "scene/a3-hatch": { "Ruth's face": [580, 255, 690, 400], "his head": [812, 70, 1212, 465], "his camera": [1385, 150, 1605, 420] },
  "scene/a3-all-of-it": { "where the film is burnt": [560, 60, 1120, 250], "the hand in the cage": [725, 345, 1170, 815], "his head": [455, 265, 625, 475], "Ruth's head": [1465, 445, 1585, 520] },
  "scene/a3-end-w": { "the two of them": [572, 352, 875, 765], "the five dents": [1180, 80, 1580, 720] },
  "scene/a3-end-grass": { "the Doorman under his cap": [283, 185, 385, 275], "his head": [865, 80, 1130, 410], "the daisy on his sole": [915, 400, 1220, 610] },
  "scene/a3-end": { "his head": [408, 128, 662, 372], "his hand with the camera": [880, 268, 992, 430], "what is in the cage": [1165, 335, 1430, 760] },
  "scene/a3-end-loose": { "his head": [408, 128, 662, 372], "his hand with the camera": [880, 268, 992, 430], "the open cage and its gate": [1060, 280, 1600, 800] },
  "scene/a3-end-kept": { "his hand with the camera": [265, 110, 464, 390], "his head": [608, 70, 876, 390], "its hand on his": [955, 360, 1085, 560], "what is in the cage": [1175, 560, 1470, 795] },
  "scene/a3-end-last": { "the Doorman under his cap": [75, 300, 140, 380], "his head": [755, 255, 955, 460], "Ruth's head": [1180, 382, 1254, 455], "the lever and its lamps": [1315, 362, 1402, 540], "the open cell": [1420, 240, 1555, 800] },
  "scene/a3-end-inside": { "the Doorman under his cap": [225, 285, 310, 370], "his hand on the door": [66, 445, 165, 515], "his head": [900, 405, 1082, 625], "his days on the wall": [858, 58, 1475, 315] },
  "scene/a3-end-page": { "his picture": [344, 184, 746, 562], "what the page calls him": [870, 248, 1276, 572], "her pencil": [1234, 514, 1452, 642] },
  "scene/a3-end-morning": { "Ruth's head": [105, 84, 372, 355], "his breakfast": [373, 578, 600, 697], "his head": [694, 64, 912, 328], "the wiped wall": [996, 167, 1212, 348] },
  "scene/a3-end-morning-99": { "Ruth's head": [105, 84, 372, 355], "his breakfast": [373, 578, 600, 697], "his head": [694, 64, 912, 328], "his days on the wall": [940, 78, 1392, 350] },
  "panel/day_one": { "the Doorman under his cap": [228, 316, 292, 390], "his hand on the door": [84, 445, 170, 510], "Ruth's head": [438, 228, 550, 370], "his breakfast": [536, 474, 706, 538], "his first mark": [780, 172, 800, 296], "his head": [866, 138, 1120, 396], "his hand with the chalk": [1190, 152, 1302, 302], "the lens he talks to, on the wall": [1422, 44, 1558, 150] },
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
