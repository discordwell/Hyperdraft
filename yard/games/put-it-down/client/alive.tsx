// What moves in a painted place while nobody does anything: the wind in the leaves and the washing, the cage on its hook, gulls, the light
// on the water, whoever stands there and breathes. Each is a piece of the same picture, laid over itself with a soft edge and moved by a
// hair; nothing of it is drawn anew but what has no edge or is smaller than a finger: gulls, glints, steam, the light of a lamp, rice in
// the air. A face lies whole within its piece or whole outside of it, so that none bends. All places are told in px of the picture.

import { type CSSProperties, memo, useEffect, useRef } from "react";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import { stillOf } from "../../../packages/shell/src/art/coming.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import type { SoundAsk } from "../../../packages/shell/src/game.ts";
import { painted, whole } from "./art.tsx";
import { INK } from "./skin.tsx";
import { itself, keyNote } from "./sound.ts";

/** How a piece moves: leaves and cages turn about a point, washing blows, somebody breathes from his feet up, somebody speaks out, clouds go by, the piano is borne; hair streams, a hand plays or beckons, a basket turns on its rope, a bird flies, a ship sails, a fork rings, a sparrow pecks; two who carry, and what becomes of them is told below (`HAPPENS`). */
type How = "heaves" | "leaves" | "hangs" | "blows" | "breathes" | "scolds" | "clouds" | "borne" | "streams" | "plays" | "beckons" | "turns" | "flies" | "sails" | "rings" | "pecks";
type Box = readonly [number, number, number, number];
/**
 * `box`: x, y, w, h of the piece. `from`: the point it moves about. `ms`: half of its way. `by`: how far, in shares of its kind's own way.
 * `cut`: it is cut out along these outlines, a few px outside of what moves, and goes as it is cut, so that what stands straight behind it stays straight.
 */
type Piece = { readonly how: How; readonly box: Box; readonly from?: readonly [number, number]; readonly ms: number; readonly round?: boolean; readonly by?: number; readonly cut?: readonly string[] };
/** A light that is never quite still: the middle of it and how far it reaches, both ways. `most`: how much of it there is at its brightest. `wanders`: it moves too, as somebody's head does who wears it. */
type Glow = { readonly at: Box; readonly ink: string; readonly ms: number; readonly most: number; readonly wanders?: boolean };
/** What is in the air and comes down: so many of them, each so large and of this colour. `chips`: they have corners, as paint has that comes off a wall. */
type Falls = { readonly box: Box; readonly n: number; readonly size: number; readonly ink: string; readonly ms: number; readonly chips?: boolean };
type Place = {
  /** How wide it is painted, when not 1920. */
  readonly w?: number;
  /** What is cut out has a hard edge, so many px within its outlines; else a soft one. */
  readonly within?: number;
  readonly h: number; readonly pieces: readonly Piece[];
  /** What is seen behind the edge of a piece that goes further than a hair: within `cut`, `box` has what the picture has in `of`, drawn as large as the box. */
  readonly behind?: readonly { readonly box: Box; readonly of: Box; readonly cut: string }[];
  readonly glows?: readonly Glow[]; readonly falls?: readonly Falls[];
  /** Where steam goes up: it begins at the foot of the box and is gone at its top. */
  readonly steam?: readonly Box[];
  /** Where gulls are seen: x, y, w, h; they go behind its edges. */
  readonly sky?: readonly [number, number, number, number];
  /** A gull goes by before all of it, near enough to be seen at once: how large, from its beak to its tail. */
  readonly gull?: number;
  /** Water, as a few flat pieces of it. */
  readonly water?: readonly (readonly [number, number, number, number])[];
  /** It rains, aslant as it is painted. */
  readonly rain?: true;
};

const leaves = (x: number, y: number, w: number, h: number, ms: number): Piece => ({ how: "leaves", box: [x, y, w, h], from: [x + w / 2, y + h], ms, round: true });
/** How far outside of an outline its soft edge ends. */
const EDGE = 8;
const cut = (how: How, ms: number, by: number, from: readonly [number, number], ...outlines: readonly string[]): Piece => {
  const at = outlines.flatMap((o) => o.split(" ").map((p) => p.split(",").map(Number) as [number, number])), xs = at.map((p) => p[0]), ys = at.map((p) => p[1]);
  const [x, y] = [Math.min(...xs) - EDGE, Math.min(...ys) - EDGE];
  return { how, ms, by, from, cut: outlines, box: [x, y, Math.max(...xs) + EDGE - x, Math.max(...ys) + EDGE - y] };
};
/** On the first page, the upper edge of the piano, a few px outside of it: what lies over its keys, and its lid. */
const SLAB = "474,314 497,289 518,274 538,259 552,250 567,246", LID = "567,246 570,230 579,218 598,206 618,200 640,196 680,193 720,191 760,190 820,189 900,186 1080,184 1200,183 1300,183 1336,185 1349,189 1357,202 1367,215";
/** Every place that has a life, by its picture's key. */
export const PLACES: Readonly<Record<string, Place>> = {
  "bg/title": {
    // It sinks by a finger's breadth. Over the lid the bars go on down; beside it is what the picture has a little further off.
    behind: [
      { box: [474, 246, 93, 84], of: [474, 232, 93, 84], cut: `${SLAB} 567,285 500,325 480,330` },
      { box: [1340, 189, 60, 136], of: [1354, 189, 60, 136], cut: "1349,189 1357,202 1367,215 1376,248 1385,282 1398,297 1400,325 1380,325 1366,282 1352,240 1340,200" },
      { box: [567, 181, 810, 62], of: [567, 181, 810, 2], cut: `${LID} 1370,243 567,243` },
    ],
    h: 574, gull: 84, sky: [0, 0, 498, 96], water: [[70, 122, 420, 34], [250, 170, 190, 40], [0, 160, 60, 20]],
    pieces: [
      { how: "clouds", box: [0, 0, 498, 100], ms: 16000 },
      // The two and the piano are one piece, from the soles of their shoes up: they give at the knees with it. It is cut close along the lid, where only the bars of the railing are.
      cut("heaves", 940, 1, [930, 522], `${SLAB} ${LID} 1376,248 1385,282 1398,297 1400,325 1398,376 1414,410 1408,434 1392,446 1394,512 1380,522 540,526 528,500 550,470 560,440 500,436 490,410 488,360 470,336`),
      { how: "scolds", box: [1022, 104, 156, 82], from: [1120, 186], ms: 420 }, { how: "breathes", box: [1184, 74, 140, 112], from: [1255, 186], ms: 1700 },
      leaves(505, 48, 126, 104, 2100), leaves(1364, 70, 100, 84, 2500), leaves(1502, 338, 116, 118, 1900),
      { how: "blows", box: [838, 50, 246, 96], from: [960, 52], ms: 1300, by: 1.9 }, { how: "hangs", box: [762, 40, 66, 92], from: [795, 42], ms: 1150, by: 1.7 },
    ],
  },
  "bg/fight": {
    h: 1081, sky: [1604, 60, 316, 160], water: [[1606, 276, 300, 26], [1640, 326, 100, 22]],
    pieces: [
      { how: "clouds", box: [1604, 80, 316, 146], ms: 16000 },
      leaves(306, 164, 164, 148, 2300), leaves(1438, 178, 152, 142, 2000), leaves(-6, 524, 160, 226, 2600),
      { how: "blows", box: [858, 28, 344, 156], from: [1030, 30], ms: 1800 }, { how: "hangs", box: [1452, 0, 118, 162], from: [1511, 0], ms: 1600 },
    ],
  },
  "bg/shop": {
    h: 448, steam: [[776, 158, 52, 88], [956, 172, 54, 70]],
    glows: [{ at: [907, 66, 330, 150], ink: "#ffc65c", ms: 5200, most: 0.3 }],
    pieces: [
      cut("leaves", 2300, 0.7, [250, 345], "135,190 160,150 230,104 290,96 340,130 336,180 300,186 290,240 344,290 330,310 290,330 250,342 180,340 160,310 144,270 176,240 140,215"),
      cut("hangs", 2600, 0.4, [1152, 8], "1112,20 1195,20 1200,110 1196,180 1204,250 1160,250 1160,200 1130,180 1116,130"),
      cut("turns", 3400, 1.6, [1458, 205], "1406,142 1414,108 1436,88 1462,82 1490,94 1508,122 1516,142 1506,176 1484,196 1456,200 1430,190 1412,168"),
      cut("blows", 1900, 0.5, [1375, -10], "1338,-12 1412,-12 1404,50 1396,110 1398,165 1346,200 1350,150 1360,100"),
    ],
  },
  "bg/rest": {
    h: 640, sky: [310, 84, 210, 80],
    pieces: [
      cut("breathes", 2300, 0.8, [680, 455], "552,292 562,266 590,259 620,284 622,316 660,340 690,350 730,334 750,360 772,404 730,420 810,420 806,446 780,458 700,452 620,440 582,420 570,370 576,330"),
      cut("breathes", 2750, 0.8, [1200, 455], "1236,310 1262,292 1300,298 1308,330 1296,360 1304,400 1296,440 1250,450 1180,444 1130,458 1086,446 1084,426 1130,410 1130,380 1170,356 1200,354 1216,336 1244,330"),
      cut("breathes", 1700, 2, [1590, 346], "1530,322 1550,298 1600,292 1642,310 1642,340 1600,348 1544,347"),
      cut("leaves", 2500, 0.6, [1585, 320], "1502,296 1500,250 1530,236 1560,212 1616,212 1620,250 1666,284 1660,306 1632,312 1600,294 1556,298 1540,316 1510,316"),
      cut("blows", 2100, 0.7, [960, -12], "500,132 560,96 640,30 700,-12 1420,-12 1380,30 1320,80 1240,60 1140,36 1060,76 960,70 860,90 720,108 600,130 540,134"),
    ],
  },
  "bg/won": {
    h: 640, sky: [380, 8, 1100, 90], water: [[860, 132, 420, 40], [1610, 112, 190, 34], [1640, 150, 140, 36], [1120, 226, 130, 30]],
    pieces: [
      cut("breathes", 1700, 0.9, [860, 385], "818,330 850,294 852,250 880,236 908,256 904,290 930,330 926,346 890,360 880,384 820,376 810,350"),
      cut("breathes", 2050, 0.6, [1068, 545], "978,330 1010,304 1014,280 1040,268 1062,290 1060,306 1094,330 1096,350 1116,400 1110,520 1096,546 1022,540 1030,430 1022,372 990,350"),
      cut("hangs", 1900, 0.8, [1823, 128], "1786,122 1830,120 1832,150 1864,180 1866,252 1786,256 1786,180 1812,156"),
      cut("leaves", 2300, 0.8, [100, 520], "-12,450 -12,400 40,380 100,364 160,392 206,430 200,470 160,520 130,512 60,516 10,530 -12,500"),
      cut("leaves", 2700, 0.6, [1770, 520], "1642,440 1700,400 1690,340 1750,284 1850,296 1874,350 1860,440 1856,512 1780,520 1720,516 1660,520 1646,490"),
      cut("sails", 14000, 1, [1350, 170], "1296,170 1300,158 1360,146 1404,168 1404,196 1296,194"),
      cut("sails", 11000, -0.7, [1210, 212], "1160,215 1200,196 1262,202 1258,226 1170,236"),
    ],
  },
  "bg/lost": {
    h: 640, steam: [[1032, 252, 50, 72]],
    glows: [{ at: [1200, 105, 78, 66], ink: "#a9d2ff", ms: 2300, most: 0.4 }, { at: [1185, 215, 250, 70], ink: "#5f9cff", ms: 2300, most: 0.3 }, { at: [1190, 560, 170, 90], ink: "#7fb6ff", ms: 2300, most: 0.2 }, { at: [382, 96, 260, 210], ink: "#ffb84a", ms: 6100, most: 0.2 }],
    pieces: [
      { how: "clouds", box: [1140, 60, 124, 46], ms: 7000, by: 0.6 },
      cut("breathes", 2300, 0.7, [760, 470], "640,300 690,280 716,262 712,230 752,204 800,210 838,250 854,290 868,318 900,312 944,276 952,290 932,330 930,352 900,402 850,412 800,400 640,398 636,350"),
      cut("leaves", 2600, 0.8, [300, 470], "206,360 250,340 300,330 380,380 386,430 360,450 330,460 290,470 262,500 290,560 268,608 250,590 250,550 210,540 206,480 220,440"),
      cut("blows", 2900, 0.2, [1650, -12], "1590,-12 1704,-12 1660,120 1630,250 1600,410 1546,380 1570,270 1600,120"),
      cut("blows", 3300, 0.18, [1870, 130], "1820,120 1912,150 1900,250 1800,420 1750,616 1704,600 1740,420 1800,260"),
    ],
  },
  "bg/offer": {
    h: 640, sky: [0, 20, 108, 60],
    pieces: [
      cut("breathes", 1700, 0.8, [320, 450], "222,420 236,370 228,310 250,276 310,258 350,290 374,330 372,346 410,360 428,420 420,442 240,450"),
      cut("breathes", 2300, 0.7, [560, 445], "424,420 440,350 480,330 490,310 448,290 462,250 520,214 590,228 618,280 612,304 680,330 696,400 690,420 660,426 560,446 430,430"),
      cut("breathes", 2050, 0.8, [840, 460], "690,420 690,330 720,270 750,250 736,200 770,150 830,142 870,180 904,220 940,236 990,380 984,412 900,418 890,456 850,456 830,424"),
      cut("beckons", 2500, 0.9, [985, 345], "960,196 980,186 982,150 1030,144 1048,180 1034,240 1036,310 1010,350 960,340 960,290 970,240"),
      cut("hangs", 1900, 0.5, [663, -40], "654,-12 672,-12 700,20 726,50 728,150 600,150 602,40"),
      cut("blows", 1700, 0.7, [815, 0], "762,-12 868,-12 864,126 764,118"), cut("blows", 2000, 0.7, [932, 0], "886,-12 984,-12 980,150 876,140"), cut("blows", 1850, 0.7, [1072, 0], "1004,-12 1142,-12 1138,160 1050,164 1046,140 1004,140"),
      cut("leaves", 2400, 0.8, [1330, 262], "1212,180 1240,150 1246,110 1290,96 1320,70 1366,76 1372,140 1440,150 1444,220 1400,262 1290,262 1240,250 1240,210"),
      cut("leaves", 2800, 0.8, [240, 190], "96,90 130,60 190,-12 320,-12 330,110 280,190 190,196 140,170 140,120"),
    ],
  },
  "stop/exam": {
    w: 1600, h: 533, rain: true,
    glows: [{ at: [1352, 165, 90, 130], ink: "#ffc65c", ms: 4300, most: 0.4 }, { at: [1362, 60, 100, 80], ink: "#ffc65c", ms: 4300, most: 0.25 }],
    pieces: [
      cut("streams", 1300, 1.7, [520, 40], "520,-12 120,-12 60,30 66,78 150,72 300,88 420,92 500,80"),
      cut("streams", 1650, 1.9, [510, 110], "500,70 420,80 300,78 150,66 60,108 56,158 84,204 150,204 250,186 300,200 290,228 330,214 372,176 400,158 440,160 480,150 520,120"),
      cut("plays", 290, 1, [740, 350], "742,318 800,282 870,268 920,282 925,312 900,330 905,362 868,366 820,350 770,348"),
      cut("plays", 370, 1, [900, 480], "900,440 940,400 975,360 1030,322 1080,320 1140,360 1150,388 1120,392 1150,430 1135,446 1105,428 1135,470 1120,484 1080,470 1010,470 950,490"),
    ],
  },
  // A cut in wood, all of it hard edges: a bird is cut out a little within its own outline, so that bird only ever goes over bird.
  "stop/echo": {
    w: 1600, h: 533, within: 3,
    pieces: [
      cut("flies", 2100, 0.55, [1230, 260], "840,-12 852,2 882,28 922,60 962,90 1002,110 1024,120 1017,104 1032,116 1052,133 1086,147 1112,161 1142,187 1172,205 1200,212 1221,203 1235,179 1243,155 1261,141 1280,138 1297,147 1312,153 1301,161 1295,171 1291,190 1291,211 1320,199 1344,177 1369,141 1389,123 1411,109 1428,86 1431,94 1427,102 1451,87 1479,61 1509,39 1549,9 1570,-12 1612,-12 1612,40 1596,72 1592,92 1562,113 1570,126 1568,134 1550,153 1524,166 1535,172 1531,185 1513,201 1499,209 1497,219 1485,229 1471,233 1471,241 1453,251 1449,255 1425,269 1419,277 1399,287 1387,289 1387,295 1365,305 1351,303 1331,317 1319,317 1305,327 1285,329 1267,328 1254,331 1224,345 1199,355 1191,363 1177,373 1169,405 1163,435 1147,441 1140,438 1128,443 1110,449 1098,446 1080,448 1060,446 1050,436 1035,436 1032,429 1016,421 1010,407 996,399 992,382 998,376 988,364 990,353 1060,337 1116,327 1106,322 1098,316 1072,320 1064,307 1046,306 1034,302 1010,287 1006,277 989,275 984,265 960,255 956,245 928,233 924,216 938,211 906,201 887,182 897,177 870,151 859,138 876,136 850,111 843,92 857,90 837,63 835,44 846,46 837,22"),
      cut("flies", 1300, 0.8, [435, 115], "396,60 412,72 428,84 440,100 452,104 466,96 476,98 470,106 466,122 450,130 436,138 442,148 436,154 424,150 414,142 414,134 432,130 430,124 412,110 400,94 394,76"), cut("flies", 1700, 0.8, [750, 110], "694,32 702,34 716,50 742,68 762,82 770,98 782,100 792,90 802,90 808,92 800,98 798,110 786,124 776,136 764,142 758,166 742,168 724,158 715,144 716,136 744,134 742,124 712,98 700,74 692,46"),
      cut("flies", 1500, 0.8, [560, 85], "540,50 549,56 558,72 564,80 574,78 582,81 578,91 566,100 557,113 546,113 534,104 535,96 546,94 539,74"), cut("flies", 1150, 0.8, [545, 180], "522,144 532,154 544,170 549,180 564,176 571,179 566,188 556,200 545,206 536,214 520,204 519,197 534,196 522,176 519,158"),
      cut("flies", 1850, 0.8, [790, 210], "783,180 790,190 794,206 800,216 808,214 814,216 808,226 796,230 783,239 770,230 765,222 776,220 776,200"), cut("flies", 1250, 0.8, [770, 330], "765,284 771,292 777,312 784,332 794,329 800,333 794,341 780,352 766,358 757,364 738,352 737,341 752,340 750,316 756,298"),
      cut("flies", 1400, 0.8, [915, 365], "888,326 900,342 912,362 924,366 938,358 944,362 936,370 930,382 914,392 904,403 892,400 884,388 886,384 898,384 890,370 884,344"), cut("flies", 1600, 0.8, [388, 275], "372,238 380,246 388,262 394,274 404,276 414,272 418,276 410,284 398,294 386,296 376,303 360,294 358,284 374,282 368,262 370,246"),
    ],
  },
  "stop/basket": {
    w: 1600, h: 533,
    pieces: [
      cut("turns", 3700, 1, [805, -40], "778,-12 834,-12 832,120 842,150 836,178 812,186 782,176 774,150 780,120", "778,160 800,176 680,232 668,262 660,296 600,290 592,256 620,226 660,222", "812,176 836,160 960,226 1000,238 1030,262 1022,300 980,290 960,250", "536,330 556,292 600,262 680,236 800,214 920,224 1000,244 1036,290 1040,330 1010,400 990,474 952,516 880,540 800,546 700,538 626,508 596,462 580,400 542,360"),
      cut("beckons", 2300, 0.8, [1060, 10], "834,60 846,28 900,8 1000,-12 1064,-12 1060,30 1010,48 960,50 900,84 870,104 856,90 838,92"),
      cut("breathes", 1500, 0.6, [345, 380], "236,150 270,134 310,160 312,190 350,210 392,226 440,212 446,232 400,246 440,300 446,330 436,350 458,368 450,386 388,386 380,300 320,310 290,345 292,376 236,376 234,350 262,300 270,260 268,200 244,180"),
      cut("breathes", 1850, 0.6, [1285, 378], "1230,170 1268,166 1304,190 1300,226 1340,260 1350,310 1390,350 1390,376 1330,376 1300,330 1250,340 1244,380 1176,384 1180,350 1200,300 1210,280 1190,256 1122,218 1130,202 1180,216 1220,220 1234,200"),
    ],
  },
  "stop/cards": {
    w: 1600, h: 438,
    glows: [{ at: [803, 118, 340, 230], ink: "#ffb23e", ms: 3100, most: 0.36 }, { at: [905, 286, 120, 76], ink: "#ffcf6a", ms: 1900, most: 0.4 }],
    pieces: [
      cut("scolds", 610, 0.5, [250, 380], "160,150 195,124 240,128 328,152 340,196 300,210 352,216 352,250 330,290 290,320 262,362 200,350 168,300 164,260 188,216 160,190"),
      cut("breathes", 1500, 0.9, [600, 180], "494,20 520,-12 640,-12 700,20 738,80 730,112 664,158 600,150 570,176 530,176 494,110"),
      cut("beckons", 900, 1.6, [612, 450], "586,330 622,318 650,348 644,384 640,442 590,442 604,390 584,352"),
      cut("scolds", 470, 1.4, [1305, 330], "1196,280 1230,270 1290,290 1300,312 1240,326 1200,316"),
    ],
  },
  "stop/dentist": {
    w: 1600, h: 459,
    glows: [{ at: [825, 70, 250, 170], ink: "#fff1c4", ms: 3700, most: 0.3, wanders: true }, { at: [900, 398, 330, 56], ink: "#ffe9b0", ms: 3700, most: 0.42, wanders: true }],
    pieces: [
      cut("beckons", 1500, 0.6, [1350, 330], "964,300 1000,272 1050,250 1048,226 1100,206 1130,160 1190,146 1260,170 1310,210 1350,260 1372,310 1360,350 1310,372 1240,360 1180,336 1130,310 1080,330 1000,366 986,352 1040,316 1052,300 1010,296 974,332"),
      cut("beckons", 2600, 0.22, [190, 330], "770,307 811,317 838,346 844,378 832,410 804,436 770,444 734,436 706,412 694,378 700,346 726,316", "552,286 700,344 700,366 640,338 540,300", "170,330 190,280 230,250 310,220 330,180 400,148 450,156 520,180 560,220 580,260 578,288 550,296 540,330 490,340 480,372 400,386 280,384 200,372"),
    ],
  },
  "stop/door": {
    w: 1600, h: 405,
    glows: [{ at: [450, 100, 150, 190], ink: "#ffe2a4", ms: 3300, most: 0.34 }, { at: [1222, 110, 70, 170], ink: "#ffe2a4", ms: 4100, most: 0.34 }],
    falls: [{ box: [90, 0, 340, 405], n: 9, size: 17, ink: "#d9b88f", ms: 5200, chips: true }, { box: [1214, 0, 200, 405], n: 7, size: 15, ink: "#d9b88f", ms: 4700, chips: true }],
    pieces: [
      cut("breathes", 780, 0.6, [240, 215], "240,110 270,98 296,140 370,138 430,150 424,110 450,80 446,50 470,20 510,8 560,30 566,72 540,100 556,140 584,156 584,190 548,200 534,254 500,250 512,330 470,366 420,360 370,310 300,314 262,330 230,322 220,220 240,200"),
      cut("hangs", 1300, 1, [176, 266], "160,262 184,268 202,310 186,368 168,350 156,310"), cut("hangs", 1100, 1, [330, 58], "316,56 340,62 336,114 318,110"),
      cut("hangs", 2300, 0.4, [940, 86], "916,90 964,90 964,282 914,282"),
    ],
  },
  "stop/tuner": {
    w: 1600, h: 533,
    pieces: [
      cut("hangs", 2100, 0.7, [380, -12], "318,-12 424,-12 428,60 416,150 400,150 360,110 320,90 320,40"), cut("hangs", 2600, 0.6, [235, -12], "155,-12 310,-12 306,50 290,130 250,130 256,150 232,190 204,170 204,132 160,130 164,60"),
      cut("hangs", 2350, 0.6, [20, 190], "-12,180 60,220 130,230 164,290 150,330 156,380 160,420 130,436 118,400 90,410 60,380 56,350 20,350 14,300 -12,290"),
      cut("blows", 1800, 1, [580, 40], "410,44 470,40 560,64 640,84 700,84 750,102 744,116 700,104 640,100 570,96 540,76 480,78 412,72"),
      cut("rings", 1000, 1, [994, 298], "990,240 1006,184 1040,190 1040,204 1012,268 1002,300 990,296"),
      cut("pecks", 1100, 1, [206, 256], "144,250 176,220 220,196 250,206 248,226 222,258 180,262 150,256"), cut("pecks", 1400, -0.8, [258, 256], "218,262 250,226 278,208 294,226 284,248 262,262 228,264"),
    ],
  },
  "stop/soup": {
    w: 1600, h: 533, steam: [[490, 30, 210, 190], [770, 50, 190, 160]],
    pieces: [
      cut("leaves", 2500, 0.55, [70, 190], "-12,-12 340,-12 352,60 330,96 250,50 240,110 226,150 200,110 170,120 156,200 120,190 90,160 30,180 -12,190"),
      cut("beckons", 1500, 0.8, [1230, -10], "1080,120 1120,70 1118,30 1140,-12 1296,-12 1290,20 1262,82 1210,84 1190,150 1150,200 1094,214 1086,190 1110,150 1080,146"),
    ],
  },
  "stop/wedding": {
    w: 1600, h: 533, falls: [{ box: [0, 0, 1600, 533], n: 54, size: 11, ink: "#fffaf0", ms: 5600 }],
    pieces: [
      cut("hangs", 1500, 0.22, [825, 185], "706,150 730,100 776,80 776,50 790,10 790,-12 880,-12 880,20 906,60 906,84 930,120 934,165 916,186 800,176 712,172"),
      cut("breathes", 1300, 0.7, [385, 502], "236,240 290,232 322,262 322,290 390,330 466,326 474,346 420,356 400,372 470,380 500,440 506,470 528,482 522,504 444,504 450,460 380,420 330,440 300,470 300,504 240,504 250,470 270,440 290,400 290,340 276,300 244,282"),
      cut("breathes", 1600, 0.7, [1090, 500], "1040,310 1066,288 1106,290 1118,320 1106,342 1160,380 1166,420 1200,480 1206,500 1150,500 1120,470 1060,460 1026,500 972,502 978,480 1000,400 1010,384 980,366 926,334 930,318 980,330 1030,338"),
      cut("leaves", 1100, 0.9, [214, 205], "186,170 200,146 230,148 240,180 232,200 240,230 212,232 206,200 190,194"),
    ],
  },
};

const STYLE = `
@keyframes pid-crosses { from { transform: translate(var(--from), 0) } 46%, 100% { transform: translate(var(--to), var(--rise)) } }
@keyframes pid-beats { 0% { transform: scaleY(1) } 14% { transform: scaleY(-.55) } 28% { transform: scaleY(.95) } 42% { transform: scaleY(-.5) } 56%, 88% { transform: scaleY(.62) rotate(-4deg) } 100% { transform: scaleY(1) } }
@keyframes pid-leaves { from { transform: rotate(calc(-1.5deg * var(--by))) skewX(calc(-.8deg * var(--by))) } to { transform: rotate(calc(1.7deg * var(--by))) skewX(calc(1deg * var(--by))) } }
@keyframes pid-hangs { from { transform: rotate(calc(-2.4deg * var(--by))) } to { transform: rotate(calc(2.4deg * var(--by))) } }
@keyframes pid-blows { from { transform: skewX(calc(-2.2deg * var(--by))) scaleY(calc(1 - .005 * var(--by))) } to { transform: skewX(calc(3deg * var(--by))) scaleY(calc(1 + .012 * var(--by))) } }
@keyframes pid-breathes { from { transform: scale(1, calc(1 - .004 * var(--by))) } to { transform: scale(calc(1 + .012 * var(--by)), calc(1 + .014 * var(--by))) } }
@keyframes pid-scolds { 0%, 52%, 100% { transform: none } 8%, 24%, 40% { transform: translateY(calc(2.5px * var(--by))) rotate(calc(-1.6deg * var(--by))) } 16%, 32%, 46% { transform: translateY(calc(-1px * var(--by))) rotate(calc(1deg * var(--by))) } }
@keyframes pid-clouds { from { transform: translateX(calc(-7px * var(--by))) } to { transform: translateX(calc(9px * var(--by))) } }
@keyframes pid-borne { from { transform: rotate(-.1deg) translateY(-1.2px) } to { transform: rotate(.12deg) translateY(1.6px) } }
@keyframes pid-streams { 0% { transform: rotate(calc(-.7deg * var(--by))) skewY(calc(.5deg * var(--by))) } 40% { transform: rotate(calc(.3deg * var(--by))) skewY(calc(-.6deg * var(--by))) scaleX(1.006) } 100% { transform: rotate(calc(.7deg * var(--by))) skewY(calc(.4deg * var(--by))) } }
@keyframes pid-beckons { from { transform: rotate(calc(-1deg * var(--by))) } to { transform: rotate(calc(1deg * var(--by))) } }
@keyframes pid-turns { from { transform: rotate(calc(-.36deg * var(--by))) scaleX(calc(1 - .012 * var(--by))) } to { transform: rotate(calc(.36deg * var(--by))) scaleX(calc(1 + .006 * var(--by))) } }
@keyframes pid-flies { from { transform: translate(calc(-2px * var(--by)), calc(3px * var(--by))) rotate(calc(.6deg * var(--by))) } to { transform: translate(calc(3px * var(--by)), calc(-4px * var(--by))) rotate(calc(-.6deg * var(--by))) } }
@keyframes pid-sails { from { transform: translateX(calc(-5px * var(--by))) } to { transform: translateX(calc(5px * var(--by))) } }
@keyframes pid-rings { 0%, 30%, 100% { transform: none } 2%, 6%, 10%, 14% { transform: rotate(.9deg) } 4%, 8%, 12% { transform: rotate(-.9deg) } 18%, 22% { transform: rotate(.35deg) } 20%, 24% { transform: rotate(-.35deg) } }
@keyframes pid-pecks { 0%, 40%, 52%, 64%, 100% { transform: none } 46%, 58% { transform: rotate(calc(5deg * var(--by))) } 82% { transform: rotate(calc(-3deg * var(--by))) } }
@keyframes pid-glows { 0% { opacity: .35 } 18% { opacity: .8 } 31% { opacity: .55 } 52% { opacity: 1 } 66% { opacity: .7 } 80% { opacity: .9 } 100% { opacity: .35 } }
@keyframes pid-wanders { 0% { transform: translate(-2.2%, .6%) } 30% { transform: translate(1.4%, -.8%) } 62% { transform: translate(2.4%, .9%) } 100% { transform: translate(-2.2%, .6%) } }
@keyframes pid-steam { 0% { opacity: 0; transform: translate(0, 34%) scale(.7, .6) } 28% { opacity: .55 } 60% { opacity: .34 } 100% { opacity: 0; transform: translate(var(--aside), -34%) scale(1.25, 1.1) } }
@keyframes pid-falls { from { transform: translate(0, -20px) rotate(var(--lies)) } 50% { transform: translate(var(--aside), calc(var(--high) * .5)) rotate(calc(var(--lies) + 120deg)) } to { transform: translate(0, calc(var(--high) + 20px)) rotate(calc(var(--lies) + 250deg)) } }
@keyframes pid-rains { to { transform: translate(calc(-1 * var(--rain)), calc(2 * var(--rain))) } }
@keyframes pid-glint { 0%, 62%, 100% { opacity: 0; transform: scaleX(.3) } 78% { opacity: .85; transform: none } }
@keyframes pid-gull { from { transform: translate(var(--from), 0) } to { transform: translate(var(--to), var(--rise)) } }
@keyframes pid-flap { from { d: path("M0 5Q6 -3 12 5Q18 -3 24 5") } to { d: path("M0 0Q6 1 12 5Q18 1 24 0") } }
`;
/** Those that have a beat of their own, and how many times as long as `ms` it is; the others go to and fro. */
const BEATS: Partial<Record<How, number>> = { scolds: 9, rings: 5, pecks: 6 };
const line = (how: How, ms: number): string => ((n) => (n === undefined ? `pid-${how} ${ms}ms ease-in-out infinite alternate` : `pid-${how} ${ms * n}ms linear infinite`))(BEATS[how]);
/** An outline's inside, soft at its edge, as a mask for its box. */
const CUT = ([x, y, w, h]: Box, outlines: readonly string[], within?: number): string => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" preserveAspectRatio="none"><filter id="s" filterUnits="userSpaceOnUse" x="${x}" y="${y}" width="${w}" height="${h}">${within === undefined ? `<feGaussianBlur stdDeviation="2.4"/>` : `<feMorphology operator="erode" radius="${within}"/><feGaussianBlur stdDeviation="0.5"/>`}</filter><g filter="url(#s)">${outlines.map((o) => `<polygon points="${o}"/>`).join("")}</g></svg>`)}") 0 0 / 100% 100% no-repeat`;
const CHIPS = ["polygon(0 40%, 45% 0, 100% 30%, 60% 100%)", "polygon(10% 0, 80% 20%, 100% 90%, 30% 70%)", "polygon(0 70%, 30% 10%, 90% 0, 70% 60%, 40% 100%)"] as const;
/** One wisp of steam: what it goes up along, in a box of 40 by 100. */
const WISPS = ["M18 100C2 78 34 62 20 40S10 16 22 0", "M22 100C38 80 8 64 22 44S34 18 20 2", "M20 100C10 84 30 70 24 50S4 26 16 6"] as const;

// ---- who stands on the lid of the first page ------------------------------------------------------------------------

/**
 * Two of the house are on the piano as the page opens, and what the game is happens to them: an end goes down, whoever stands there loses his footing,
 * and the two under it feel it and heave it up again. All in px of the picture and in ms. A way with a minus before it is that picture turned round.
 */
const FOLK = [
  // He lies along the front edge and his arm hangs over it: further back he floated over the far one (a marker, 12-24).
  { id: "night", x: 893, first: "sits", ways: ["sits", "slides"], low: 32, shade: { from: -0.08, to: 0.93, up: 9, h: 15 } },
  { id: "boy", x: 676, first: "stands", ways: ["stands", "slides", "climbs", "stands.waits", "sits.waits"], low: 4, shade: { from: -0.6, to: 0.75, up: 0, h: 12 } },
] as const;
/** Under whoever slides on his belly it lies close: beside him it ran out over the railing. */
const SLID = { low: 14, shade: { from: 0.1, to: 0.9, up: 0, h: 11 } } as const;
type Who = (typeof FOLK)[number]["id"];
/** So much larger than on the board of a fight, beside the two who carry them here. */
const GROWN = 1.42;
/** Where their feet are on the lid, at an x: a little behind its front edge, which rises to the right. */
const feet = (x: number): number => 234 - (x - 575) * 0.029;
/** When, how far along, how high off the lid, how far he leans, and by which picture. */
type Step = readonly [at: number, x: number, up: number, lean: number, way: string];
/** How the piano goes: when, how far it sinks (a share of its height over their feet), and which end goes first, in degrees. */
type Sinks = readonly [at: number, by: number, turn: number];
/** `sleeps`: how far along he lies when it is over, for he does not get up and go back. */
type Happens = { readonly ms: number; readonly piano: readonly Sinks[]; readonly boy: readonly Step[]; readonly night: (at: number) => readonly Step[]; readonly sleeps: (at: number) => number; readonly heard: readonly SoundAsk[] };
const run = (from: number, each: number, ...notes: readonly number[]): SoundAsk[] => notes.map((n, i) => ({ sound: "run", after: from + i * each, rate: 2 ** (n / 12), gain: -9 }));
const feetOf = (n: number, from: number): SoundAsk[] => Array.from({ length: n }, (_, i) => ({ sound: "patters", after: from + i * 85, rate: i % 2 === 0 ? 1 : 1.12, gain: -4 }));
const HAPPENS: readonly Happens[] = [
  // His end goes: the boy is off his feet, down to the edge on his belly, and runs back up as they have it level.
  {
    ms: 3000,
    piano: [[0, 0, 0], [150, 0.052, -0.8], [270, 0.036, -0.6], [420, 0.046, -0.74], [900, 0.042, -0.7], [1500, 0.048, -0.76], [1830, -0.008, 0.16], [2010, 0.004, -0.03], [2180, 0, 0]],
    boy: [[0, 0, 0, 0, "stands"], [110, 3, 0, 9, "stands"], [230, -6, 0, -26, "stands"], [231, -10, 0, -6, "slides"], [560, -62, 0, -4, "slides"], [660, -54, 0, 3, "slides"], [1500, -56, 0, 0, "slides"], [1760, -56, 0, 0, "stands.waits"], [1960, -50, 0, 0, "climbs"], [2130, -24, 22, 4, "climbs"], [2300, 0, 0, 0, "stands"], [2420, 0, 26, 0, "stands"], [2560, 0, 0, 0, "stands"]],
    night: (x) => [[0, x, 0, 0, "sits"], [260, x, 0, 0, "slides"], [900, x - 44, 0, -2, "slides"], [1100, x - 44, 0, 0, "sits"]], sleeps: (x) => x - 44,
    heard: [{ sound: "end.down", rate: 0.8, gain: -2 }, { sound: "slips", after: 230 }, ...run(300, 95, 7, 4, 0), { sound: "hit", after: 570, rate: 1.3, gain: -10 }, { sound: "murmurs", after: 580, rate: 0.9 }, { sound: "heaves", after: 1480, rate: 0.8 }, { sound: "end.up", after: 1520, gain: -4 }, { sound: "end.sets", after: 1840 }, ...feetOf(3, 1960), { sound: "lands", after: 2550, rate: 1.7, gain: -12 }],
  },
  // Hers goes: he rides it standing, and walks back with his arms out.
  {
    ms: 3100,
    piano: [[0, 0, 0], [160, 0.05, 0.62], [290, 0.036, 0.5], [430, 0.046, 0.6], [1400, 0.045, 0.58], [1720, -0.008, -0.14], [1900, 0.003, 0], [2050, 0, 0]],
    boy: [[0, 0, 0, 0, "stands"], [180, 0, 0, 14, "stands.waits"], [620, 58, 0, 9, "stands.waits"], [760, 52, 0, -8, "stands.waits"], [1400, 54, 0, 0, "stands"], [1700, 54, 0, 0, "stands"], [1830, 54, 34, 0, "stands"], [1980, 54, 0, 0, "stands"], [2150, 48, 0, 0, "-climbs"], [2330, 24, 16, -4, "-climbs"], [2500, 0, 0, 0, "stands"]],
    night: (x) => [[0, x, 0, 0, "sits"], [240, x, 0, 0, "sits"], [900, x + 46, 0, 2, "sits"], [1100, x + 44, 0, 0, "sits"]], sleeps: (x) => x + 44,
    heard: [{ sound: "end.down", rate: 0.98, gain: -2 }, { sound: "slips", after: 200, rate: 1.2 }, ...run(300, 110, 0, 4, 7), { sound: "murmurs", after: 640 }, { sound: "heaves", after: 1380, rate: 1.25 }, { sound: "end.up", after: 1420, rate: 1.2, gain: -4 }, { sound: "end.sets", after: 1730, rate: 1.2 }, { sound: "lands", after: 1970, rate: 1.7, gain: -12 }, ...feetOf(3, 2160)],
  },
  // Both give at the knees and throw it up again, and everybody with it. One of the two sleeps on.
  {
    ms: 2700,
    piano: [[0, 0, 0], [140, 0.058, 0.05], [260, 0.042, 0], [400, 0.052, 0.04], [1050, 0.05, -0.05], [1290, -0.014, 0], [1450, 0.012, 0], [1620, 0, 0]],
    boy: [[0, 0, 0, 0, "stands"], [150, 0, 0, 0, "stands.waits"], [1180, 0, 0, 0, "stands.waits"], [1240, 0, 12, 0, "stands"], [1420, 0, 58, -5, "stands"], [1620, 0, 0, 0, "stands.waits"], [1860, 0, 0, 0, "stands"]],
    night: (x) => [[0, x, 0, 0, "sits"], [1200, x, 0, 0, "sits"], [1370, x, 26, -3, "sits"], [1540, x, 0, 0, "sits"], [1640, x, 5, 0, "sits"], [1720, x, 0, 0, "sits"]], sleeps: (x) => x,
    heard: [{ sound: "held", rate: 0.8, gain: 5 }, { sound: "murmurs", after: 90, rate: 0.8 }, { sound: "heaves", after: 1000, rate: 0.8 }, { sound: "heaves", after: 1040, rate: 1.25, gain: -10 }, { sound: "over", after: 1250, rate: 1.3, gain: -6 }, { sound: "lands", after: 1540, rate: 1.1, gain: -7 }, { sound: "lands", after: 1620, rate: 1.7, gain: -10 }],
  },
  // He stands on his hands, till somebody under him shifts his feet.
  {
    ms: 4600,
    piano: [[0, 0, 0], [2500, 0, 0], [2640, 0.022, -0.34], [2800, 0.014, -0.2], [3300, 0.018, -0.28], [3560, -0.003, 0], [3700, 0, 0]],
    boy: [[0, 0, 0, 0, "stands"], [260, 0, 0, 0, "stands.waits"], [420, 0, 0, 10, "sits.waits"], [900, 2, 0, -5, "sits.waits"], [1500, -2, 0, 4, "sits.waits"], [2100, 1, 0, -3, "sits.waits"], [2600, 0, 0, 2, "sits.waits"], [2800, -8, 0, -17, "sits.waits"], [2960, 6, 0, 15, "sits.waits"], [3100, -8, 0, -26, "sits.waits"], [3180, -12, 0, 0, "stands.waits"], [3700, -10, 0, 0, "stands.waits"], [3900, 0, 0, 0, "stands"]],
    night: (x) => [[0, x, 0, 0, "sits"], [2700, x, 0, 0, "sits"], [3200, x - 10, 0, 0, "sits"]], sleeps: (x) => x - 10,
    heard: [...feetOf(2, 300), { sound: "hand.down", after: 2540, rate: 0.8 }, { sound: "slips", after: 2800 }, { sound: "slips", after: 2980, rate: 1.2 }, { sound: "lands", after: 3180, rate: 1.5, gain: -9 }, { sound: "hand.up", after: 3400, rate: 0.8 }],
  },
  // He nearly goes, and catches himself.
  {
    ms: 2500,
    piano: [[0, 0, 0], [170, 0.032, -0.48], [300, 0.022, -0.36], [760, 0.028, -0.44], [1100, -0.005, 0.08], [1260, 0, 0]],
    boy: [[0, 0, 0, 0, "stands"], [220, -4, 0, -24, "stands"], [360, -12, 0, -12, "stands"], [500, -16, 0, -30, "stands"], [640, -18, 0, 14, "stands"], [780, -16, 0, -16, "stands"], [920, -16, 0, 9, "stands"], [1080, -14, 0, -4, "stands"], [1500, -12, 0, 0, "stands"], [1700, 0, 0, 0, "stands"]],
    night: (x) => [[0, x, 0, 0, "sits"], [300, x, 0, 0, "sits"], [800, x - 16, 0, -1, "sits"]], sleeps: (x) => x - 16,
    heard: [{ sound: "hand.down", rate: 0.75 }, { sound: "slips", after: 220 }, { sound: "slips", after: 500, rate: 1.15 }, { sound: "murmurs", after: 200, gain: -3 }, { sound: "heaves", after: 800, rate: 0.8, gain: -11 }, { sound: "hand.up", after: 880, rate: 0.8 }, ...feetOf(2, 1520)],
  },
];
/** The first of them begins as soon as the page has been seen; between two there is so much of quiet. */
const BEGINS = 450, REST = [1500, 3200] as const;
/** He never slides further than this from where he lay, either way: the other end's turn comes first. */
const LIES = 60;

function OnTheLid({ still, k, x, y, from }: { readonly still: boolean; /** How large the picture is drawn, and where it begins. */ readonly k: number; readonly x: number; readonly y: number; /** What the piano turns about, in the picture. */ readonly from: readonly [number, number] }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const at = root.current;
    if (still || at === null) return;
    const borne = [at, at.parentElement?.querySelector<HTMLElement>('[data-moves="heaves"]')].filter((el) => el != null);
    let last = -1, lies = 0, under: Animation[] = [], timer = 0, over = 0, heard: number[] = [];
    const walks = (who: Who, steps: readonly Step[], ms: number): void => {
      const el = at.querySelector<HTMLElement>(`[data-folk="${who}"]`)!, all = steps.at(-1)![0] < ms ? [...steps, [ms, ...steps.at(-1)!.slice(1)] as unknown as Step] : steps;
      under.push(el.animate(all.map(([t, dx, up, lean]) => ({ offset: t / ms, easing: "ease-in-out", transform: `translate(${dx * k}px, ${-(up + dx * 0.029) * k}px) rotate(${lean}deg)` })), { duration: ms, fill: "forwards" }));
      for (const img of el.querySelectorAll<HTMLElement>("[data-way]")) under.push(img.animate(all.map(([t, , , , way]) => ({ offset: t / ms, easing: "step-end", opacity: way.replace("-", "") === img.dataset["way"] ? 1 : 0, scale: way.startsWith("-") ? "-1 1" : "1 1" })), { duration: ms, fill: "forwards" }));
    };
    const happens = (): void => {
      // Never the same twice in a row, and he is not slid off the end he lies near.
      const can = HAPPENS.map((_, i) => i).filter((i) => (last < 0 ? i === 0 : i !== last && Math.abs(HAPPENS[i]!.sleeps(lies)) <= LIES));
      last = can[Math.floor(Math.random() * can.length)] ?? 2;
      const it = HAPPENS[last]!, before = under;
      under = [];
      for (const el of borne) under.push(el.animate(it.piano.map(([t, by, turn]) => ({ offset: Math.min(1, t / it.ms), easing: "ease-in-out", transform: `scaleY(${1 - by}) rotate(${turn}deg)` })).concat({ offset: 1, easing: "linear", transform: "none" }), { duration: it.ms }));
      walks("boy", it.boy, it.ms);
      walks("night", it.night(lies), it.ms);
      for (const a of before) a.cancel();
      lies = it.sleeps(lies);
      // Each is asked for in its own time: the page may be let sound in the middle of it.
      heard = it.heard.map(({ after = 0, ...a }) => window.setTimeout(() => void (document.visibilityState === "visible" && itself(a)), after));
      over = performance.now() + it.ms;
      timer = window.setTimeout(happens, it.ms + REST[0] + Math.random() * (REST[1] - REST[0]));
    };
    // Not before both are there to be seen: on a slow line the lid went down with nobody on it.
    let gone = false;
    void Promise.all([...at.querySelectorAll("img")].map((im) => im.decode().catch(() => {}))).then(() => { if (!gone) timer = window.setTimeout(happens, BEGINS); });
    // The first touch of the page is answered by the piano: what comes next comes now.
    const touched = (): void => { if (last >= 0 && performance.now() > over) window.clearTimeout(timer), (timer = window.setTimeout(happens, 260)); };
    window.addEventListener("pointerdown", touched, { once: true });
    return () => ((gone = true), window.removeEventListener("pointerdown", touched), window.clearTimeout(timer), heard.forEach((n) => window.clearTimeout(n)), under.forEach((a) => a.cancel()));
  }, [still, k]);
  return (
    <div ref={root} data-on-lid="" style={{ position: "absolute", inset: 0, transformOrigin: `${x + from[0] * k}px ${y + from[1] * k}px` }}>
      {FOLK.map(({ id, x: at, first, ways, ...lies }) => (
        <div key={id} data-folk={id} style={{ position: "absolute", left: x + at * k, top: y + feet(at) * k, width: 0, height: 0 }}>
          {ways.map((way) => ((p, { low, shade }) => p !== null && (
            <span key={way} data-way={way} style={{ position: "absolute", left: -(p.w / 2) * GROWN * k, bottom: -low * k, width: p.w * GROWN * k, height: p.h * GROWN * k, opacity: way === first ? 1 : 0 }}>
              {/* As hard at its edge as every shadow of the painting, and to the left, away from the sun. */}
              <i style={{ position: "absolute", left: `${100 * shade.from}%`, width: `${100 * (shade.to - shade.from)}%`, bottom: shade.up * k, height: shade.h * k, borderRadius: "50%", background: "#15245a", opacity: 0.72 }} />
              {/* The page that stands before the script has them too, as small copies: the lid was empty for the first seconds, and they are the joke (a marker, 12-24). */}
              <img src={p.url} alt="" draggable={false} {...(way === first ? { decoding: "sync", onLoad: (e) => (e.currentTarget.style.background = "none") } : {})} style={{ position: "relative", display: "block", width: "100%", height: "100%", background: ((small) => (small === null ? undefined : `url("${small}") 0 0 / 100% 100% no-repeat`))(way === first ? stillOf(p.url, p.w * GROWN * k) : null) }} />
            </span>
          ))(painted(`foe.${id}.${way}`), way === "slides" ? SLID : lies))}
        </div>
      ))}
    </div>
  );
}

// ---- the girl at her piano ------------------------------------------------------------------------------------------

/**
 * What she practises, in steps of the scale: a run for her right hand, and what her left puts under it. At its end she strikes a wrong key, both hands
 * are up in the air, and she begins again; the first time it is heard as loud as she plays, and from then on under what the page says.
 */
const STUDY = { each: 138, right: [7, 9, 11, 14, 11, 9, 7, 9, 8, 10, 12, 15, 12, 10, 8, 10, 9, 11, 13, 16, 13, 11, 9, 11, 10, 12, 14, 17], left: [[0, 7], [4, 4], [8, 8], [12, 5], [16, 9], [20, 6], [24, 10], [26, 7]], up: 1500 } as const;
const lower = (a: SoundAsk): SoundAsk => ({ ...a, rate: (a.rate ?? 1) / 2 });
function Practises({ k }: { readonly k: number }) {
  const root = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const [left, right] = [...(root.current?.parentElement?.querySelectorAll<HTMLElement>('[data-moves="plays"]') ?? [])];
    if (left === undefined || right === undefined) return;
    const { each, up } = STUDY, wrong = each * STUDY.right.length, ms = wrong + up;
    let heard: number[] = [], again = 0, under: Animation[] = [];
    // A hand is over each key as it comes, up before it and down on it; the keyboard runs down to the right.
    const goes = (el: HTMLElement, notes: readonly (readonly [number, number])[], mid: number, deep: number): void => {
      const at = (t: number, along: number, high: number, turn: number): Keyframe => ({ offset: Math.min(1, t / ms), transform: `translate(${along * k}px, ${(along * 0.4 - high) * k}px) rotate(${turn}deg)` });
      const last = (notes.at(-1)![1] - mid) * 2.2;
      under.push(el.animate([
        ...notes.flatMap(([n, key], i) => ((x) => [at(n * each - (n === 0 ? 0 : 52), x, deep, -1.6), at(n * each + 14, x, -deep, 1.2), ...((notes[i + 1]?.[0] ?? n + 1) - n > 2 ? [at(n * each + 210, x, 0, 0)] : [])])((key - mid) * 2.2)),
        at(wrong, last, -deep * 1.4, 2), at(wrong + 90, last, deep * 3.2, -5), at(wrong + 420, last, deep * 2.6, -4), at(ms - 260, 0, deep * 2.4, -4), at(ms, 0, deep, -1.6),
      ], { duration: ms }));
    };
    const plays = (round: number): void => {
      const gain = round === 0 ? -7 : -15, says = (a: SoundAsk, after: number): number => window.setTimeout(() => void (document.visibilityState === "visible" && itself(a)), after);
      under = [];
      goes(right, STUDY.right.map((key, n) => [n, key] as const), 12, 5);
      goes(left, STUDY.left, 7, 6);
      heard = [
        ...STUDY.right.map((key, n) => says(keyNote(key, gain + (n % 4 === 0 ? 2 : 0)), n * each)), ...STUDY.left.map(([n, key]) => says(lower(keyNote(key, gain + 1)), n * each)),
        ...[16, 17].map((key) => says(keyNote(key, gain + 3), wrong)), says(lower(keyNote(9, gain + 3)), wrong),
      ];
      again = window.setTimeout(() => plays(round + 1), ms);
    };
    const begins = window.setTimeout(() => plays(0), 380);
    return () => (window.clearTimeout(begins), window.clearTimeout(again), heard.forEach((n) => window.clearTimeout(n)), under.forEach((a) => a.cancel()));
  }, [k]);
  return <span ref={root} hidden />;
}
/** The rain, in two sheets: the nearer one is larger and quicker. */
const RAIN = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="260" height="260"><g stroke="#dfe6f6" stroke-linecap="round" stroke-width="1.5">${Array.from({ length: 15 }, (_, i) => ((x, y, n) => `<path opacity="${0.35 + ((i * 7) % 5) / 9}" d="M${x} ${y}l${-0.5 * n} ${n}"/>`)(24 + ((i * 97) % 234), (i * 61) % 215, 18 + ((i * 11) % 26))).join("")}</g></svg>`)}")`;

/** The life of a painted place, in a box of `w` by `h` that the picture fills as a cover does, about its middle; or from the top, as wide as the box. */
export const Alive = memo(function Alive(props: { readonly picture: string; readonly w: number; readonly h: number; readonly style?: CSSProperties }) {
  const still = levelOf(useSnap().shell.settings.motion) === "off";
  const place = PLACES[props.picture], url = whole(props.picture.replaceAll("/", "."));
  if (place === undefined || url === null) return null;
  const { w, h } = props, wide = place.w ?? 1920, k = Math.max(w / wide, h / place.h), x0 = (w - wide * k) / 2, y0 = (h - place.h * k) / 2;
  const borne = place.pieces.find((p) => p.how === "heaves"), folk = borne === undefined ? null : <OnTheLid still={still} k={k} x={x0} y={y0} from={borne.from!} />;
  // With no motion they stand on it all the same.
  if (still) return folk === null ? null : <div aria-hidden="true" data-alive="" style={{ position: "absolute", left: 0, top: 0, width: w, height: h, overflow: "hidden", pointerEvents: "none", ...props.style }}>{folk}</div>;
  const box = ([x, y, bw, bh]: Box) => ({ position: "absolute", left: x0 + x * k, top: y0 + y * k, width: bw * k, height: bh * k }) as const;
  return (
    <div aria-hidden="true" data-alive="" style={{ position: "absolute", left: 0, top: 0, width: w, height: h, overflow: "hidden", pointerEvents: "none", ...props.style }}>
      <style>{STYLE}</style>
      {(place.behind ?? []).map(({ box: b, of: [x, y, ow, oh], cut: line }, i) => (
        <div key={`behind-${i}`} style={{ ...box(b), background: `url("${url}") ${(-x * k * b[2]) / ow}px ${(-y * k * b[3]) / oh}px / ${(wide * k * b[2]) / ow}px ${(place.h * k * b[3]) / oh}px no-repeat`, clipPath: `polygon(${line.split(" ").map((p) => p.split(",").map(Number)).map(([px, py]) => `${(px! - b[0]) * k}px ${(py! - b[1]) * k}px`).join(", ")})` }} />
      ))}
      {place.pieces.map(({ how, box: b, from = [b[0] + b[2] / 2, b[1]], ms, round, by = 1, cut: outlines }, i) => {
        const painted = { background: `url("${url}") ${-b[0] * k}px ${-b[1] * k}px / ${wide * k}px ${place.h * k}px no-repeat`, transformOrigin: `${(from[0] - b[0]) * k}px ${(from[1] - b[1]) * k}px`, ...(how === "heaves" || how === "plays" ? {} : { animation: line(how, ms), animationDelay: `${-(i * 1370) % 9000}ms` }), ["--by" as string]: by };
        if (outlines !== undefined) return <div key={i} data-moves={how} style={{ ...box(b), ...painted, WebkitMask: CUT(b, outlines, place.within), mask: CUT(b, outlines, place.within) }} />;
        return <div key={i} data-moves={how} style={{ ...box(b), overflow: "hidden", WebkitMask: SOFT(round === true), mask: SOFT(round === true), maskComposite: "intersect" }}><div style={{ position: "absolute", inset: 0, ...painted }} /></div>;
      })}
      {folk}
      {place.rain === true && <><Practises k={k} />{[[1, 860, 0.4], [1.7, 980, 0.5]].map(([size, ms, most], i) => <div key={i} style={{ position: "absolute", inset: `${-520 * size!}px ${-260 * size!}px 0 0`, opacity: most, backgroundImage: RAIN, backgroundSize: `${260 * size!}px`, ["--rain" as string]: `${260 * size!}px`, animation: `pid-rains ${ms}ms linear infinite` }} />)}</>}
      {(place.glows ?? []).map(({ at: [x, y, rx, ry], ink, ms, most, wanders }, i) => (
        <div key={i} style={{ ...box([x - rx, y - ry, 2 * rx, 2 * ry]), opacity: most, mixBlendMode: "screen", ...(wanders === true ? { animation: `pid-wanders ${ms * 2.6}ms ease-in-out infinite` } : {}) }}><div style={{ position: "absolute", inset: 0, background: `radial-gradient(closest-side, ${ink}, transparent)`, animation: `pid-glows ${ms}ms ease-in-out infinite`, animationDelay: `${-i * 700}ms` }} /></div>
      ))}
      {(place.steam ?? []).map((b, n) => (
        <div key={n} style={box(b)}>{WISPS.map((d, i) => (
          <svg key={i} viewBox="0 0 40 100" preserveAspectRatio="none" style={{ position: "absolute", left: `${[8, 38, 62][i]}%`, top: 0, width: "34%", height: "100%", overflow: "visible", filter: `blur(${(b[2] * k) / 28}px)`, opacity: 0, animation: `pid-steam ${[5200, 6700, 6100][i]}ms ease-out infinite`, animationDelay: `${-(i * 2300 + n * 1700)}ms`, ["--aside" as string]: `${[-10, 12, 6][i]}%` }}><path d={d} fill="none" stroke={INK.ivory} strokeWidth={8} strokeLinecap="round" /></svg>
        ))}</div>
      ))}
      {(place.falls ?? []).map(({ box: b, n, size, ink, ms, chips }, f) => (
        <div key={f} style={{ ...box(b), overflow: "hidden", ["--high" as string]: `${b[3] * k}px` }}>{Array.from({ length: n }, (_, i) => (
          <span key={i} style={{ position: "absolute", top: 0, left: `${(i * 61.8 + f * 31) % 99}%`, width: size * k * (0.7 + ((i * 7) % 5) / 10), height: size * k * (chips === true ? 0.7 : 0.42), ...(chips === true ? { clipPath: CHIPS[i % 3] } : { borderRadius: "50%" }), background: ink, animation: `pid-falls ${ms * (0.8 + ((i * 3) % 7) / 10)}ms linear infinite`, animationDelay: `${-((i * 1733) % 9000)}ms`, ["--aside" as string]: `${((i * 13) % 30) - 15}px`, ["--lies" as string]: `${(i * 47) % 180}deg` }} />
        ))}</div>
      ))}
      {(place.water ?? []).map((b, n) => (
        <div key={n} style={{ ...box(b), overflow: "hidden" }}>{Array.from({ length: Math.max(3, Math.round((b[2] * b[3]) / 900)) }, (_, i) => <span key={i} style={{ position: "absolute", left: `${(i * 61.8 + n * 17) % 96}%`, top: `${(i * 38.2 + n * 23) % 92}%`, width: 7 + ((i * 5) % 8), height: 1.6, borderRadius: 1, background: INK.ivory, animation: `pid-glint ${2300 + ((i * 370) % 1900)}ms ease-in-out infinite`, animationDelay: `${-(i * 811) % 4000}ms` }} />)}</div>
      ))}
      {place.sky !== undefined && ((b) => (
        <div style={{ ...box(b), overflow: "hidden" }}>{[0, 1, 2].map((i) => (
          <span key={i} style={{ position: "absolute", left: 0, top: `${[52, 24, 66][i]}%`, animation: `pid-gull ${[9000, 13000, 11000][i]}ms linear infinite`, animationDelay: `${[-3200, -2400, -8400][i]}ms`, ["--from" as string]: `${i === 1 ? b[2] * k + 30 : -40}px`, ["--to" as string]: `${i === 1 ? -40 : b[2] * k + 30}px`, ["--rise" as string]: `${[-14, 10, -22][i]}px` }}>
            <svg width={[24, 15, 18][i]} viewBox="0 -3 24 10" style={{ display: "block", overflow: "visible" }}><g fill="none" strokeLinecap="round" style={{ animation: `pid-flap ${[380, 460, 420][i]}ms ease-in-out infinite alternate` }}><path d="M0 5Q6 -3 12 5Q18 -3 24 5" stroke={INK.lacquer} strokeWidth={3.6} opacity={0.35} transform="translate(0 1.4)" style={{ animation: "inherit" }} /><path d="M0 5Q6 -3 12 5Q18 -3 24 5" stroke={INK.ivory} strokeWidth={2.8} style={{ animation: "inherit" }} /></g></svg>
          </span>
        ))}</div>
      ))(place.sky)}
      {place.gull !== undefined && ((wide) => (
        <span data-gull="" style={{ position: "absolute", left: 0, top: "30%", animation: "pid-crosses 10s linear .3s infinite backwards", ["--from" as string]: `${-wide - 10}px`, ["--to" as string]: `${w + 10}px`, ["--rise" as string]: `${-h * 0.2}px` }}>
          <svg width={wide} viewBox="0 -18 62 60" style={{ display: "block", overflow: "visible" }}>
            <g style={{ transformOrigin: "26px 20px", animation: "pid-beats 1.9s ease-in-out infinite" }}><path d="M34 20Q30 4 8 -12Q16 8 20 21Z" fill={INK.dust} /><path d="M8 -12Q12 -4 15 2L21 -3Q15 -8 8 -12Z" fill={INK.lacquer} /></g>
            <path d="M0 25Q8 18 24 18Q38 16 46 15Q52 13 54 17L61 20L53 21Q44 28 28 28Q14 29 0 25Z" fill={INK.ivory} stroke={INK.shade} strokeWidth={0.8} />
            <path d="M54 17.4L61 20L54 20.6Z" fill={INK.ochre} /><circle cx={51.5} cy={17.4} r={1} fill={INK.lacquer} />
            <g style={{ transformOrigin: "30px 21px", animation: "pid-beats 1.9s ease-in-out infinite" }}><path d="M40 21Q34 0 12 -16Q18 8 23 22Z" fill={INK.ivory} stroke={INK.shade} strokeWidth={0.8} /><path d="M12 -16Q15 -9 17.5 -3L25 -6Q19 -12 12 -16Z" fill={INK.lacquer} /></g>
          </svg>
        </span>
      ))(place.gull * k)}
    </div>
  );
});
/** Whole in its middle, and gone at its edge, so that where it meets the picture under it nothing is seen of it. */
const SOFT = (round: boolean): string => (round ? "radial-gradient(closest-side, #000 72%, transparent)" : "linear-gradient(90deg, transparent, #000 9%, #000 91%, transparent), linear-gradient(transparent, #000 9%, #000 91%, transparent)");
