import type { P, Shot } from "../shot.ts";
import { box, rod, round } from "./round.ts";

const RIDE_TAIL: readonly P[] = [[1556, 613], [1543, 613], [1531, 611], [1519, 606], [1510, 599], [1495, 581], [1489, 563], [1483, 554], [1457, 528], [1448, 514], [1447, 511], [1450, 507], [1444, 504], [1445, 500], [1462, 485], [1475, 478], [1473, 473], [1477, 469], [1496, 466], [1501, 470], [1505, 467], [1508, 467], [1525, 471], [1542, 482], [1551, 491], [1559, 504], [1566, 506], [1577, 504], [1593, 498], [1604, 496], [1611, 495], [1623, 497], [1626, 500], [1624, 505], [1637, 507], [1646, 513], [1650, 516], [1665, 535], [1668, 546], [1666, 556], [1664, 556], [1655, 548], [1652, 547], [1656, 551], [1662, 561], [1664, 573], [1662, 583], [1657, 588], [1654, 590], [1651, 589], [1652, 580], [1649, 573], [1642, 569], [1636, 567], [1630, 570], [1628, 578], [1622, 578], [1616, 582], [1608, 580], [1604, 578], [1594, 586], [1601, 587], [1602, 590], [1601, 592], [1573, 608]];
const RIDE_BELL: readonly P[] = [[554, 366], [547, 365], [541, 358], [524, 355], [521, 352], [520, 349], [530, 332], [533, 316], [536, 307], [542, 301], [543, 298], [546, 300], [552, 297], [554, 301], [557, 301], [558, 300], [556, 297], [560, 294], [563, 296], [561, 298], [562, 300], [568, 306], [570, 312], [573, 331], [577, 339], [582, 346], [583, 352], [579, 355], [562, 358]];

export const OPENING: Readonly<Record<string, Shot>> = {
  // An evening in the company's yard. MOVES: she, who is only mist: she drifts a little on her wisp and chews; the smoke of the big grill, the bulbs on their string and one with a loose contact, the glow under the patties, tufts of grass, a few stars. STANDS: the people, the banner, the burger.
  "panel/bbq": [
    { kind: "light", in: { at: box(-10, 14, 540, 200), soft: 20 }, more: 0.5, less: 0.7, like: { twinkle: 34 } },
    { kind: "run", spine: [[574, 312, 28], [586, 290, 34], [590, 262, 34], [589, 235, 34], [591, 210, 37], [606, 180, 41], [624, 148, 48], [644, 112, 56], [668, 79, 62], [698, 44, 74], [733, 12, 86], [780, -28, 98]], in: { at: [[558, 306], [584, 306], [602, 312], [625, 306], [650, 200], [690, 150], [762, 100], [762, 72], [800, 45], [815, 14], [815, -20], [620, -20], [610, 60], [560, 150], [540, 230], [550, 270], [559, 290]], not: [[[500, 261], [600, 253], [765, 237], [765, 247], [600, 262], [500, 270]], round([555, 284], 16)], soft: 2 }, speed: 12, churn: 0.02, edge: 0.13, level: 1, hard: true, seam: 0.12, from: [0.36, 0.86] },
    { kind: "light", in: { at: [[-10, 262], [780, 254], [1680, 254], [1680, 312], [-10, 312]], soft: 4 }, more: 0.12, less: 0.3, like: { twinkle: 60 } },
    { kind: "light", in: { at: round([1259, 290], 16), soft: 5 }, more: 0.1, less: 0.75, like: "loose" },
    { kind: "light", in: { at: round([955, 600], 78, 14), soft: 14 }, more: 0.22, less: 0.4, like: "fire" },
    { kind: "sway", in: { at: [[20, 340], [130, 300], [240, 296], [400, 336], [400, 430], [520, 510], [540, 640], [720, 676], [752, 730], [700, 762], [420, 736], [262, 720], [262, 900], [104, 900], [56, 640], [44, 460]], soft: 22 }, root: [756, 736], tip: [190, 320], by: [3, 8], beat: { every: 4200 }, lag: 0.25 },
    { kind: "sway", in: { at: [[298, 506], [332, 506], [386, 552], [382, 572], [356, 566], [304, 528]], soft: 6 }, root: [300, 516], tip: [374, 562], by: [2, 5], beat: { every: 1000, calm: 0.25, spell: 1500 }, lag: 0.1 },
    { kind: "sway", in: { at: [[570, 860], [690, 840], [700, 960], [560, 960]], soft: 20 }, root: [628, 950], tip: [636, 860], by: [9, 1], beat: { every: 2500, calm: 0.25 }, lag: 0.15 },
  ],

  // The Devil's desk, under his sign. MOVES: the lamps round the sign, the W that will not come on, her tail, the stars. STANDS: she, he and the hand over the six keys, the three who wait, every word on every board.
  "panel/losertown": [
    { kind: "light", in: { at: [[-10, 10], [820, 10], [820, 90], [500, 90], [200, 240], [-10, 300]], soft: 20 }, more: 0.5, less: 0.7, like: { twinkle: 34 } },
    { kind: "light", in: { at: [[826, 100], [1630, 100], [1630, 120], [848, 120], [848, 192], [1606, 192], [1606, 120], [1630, 120], [1630, 212], [826, 212]], soft: 3 }, more: 0, less: 0.5, like: { wave: 260, every: 1500 } },
    { kind: "light", in: { at: box(1430, 124, 86, 68), soft: 4 }, more: 0.75, less: 0, like: "tries" },
    { kind: "sway", in: { at: [[1096, 690], [1130, 700], [1150, 770], [1200, 790], [1206, 840], [1150, 836], [1110, 760]], soft: 12 }, root: [1092, 690], tip: [1190, 820], by: [8, 6], beat: { every: 1700, calm: 0.4, spell: 3800 }, lag: 0.25 },
  ],

  // The room, as she comes to its door. MOVES: the hearts, his tail, her jaw. STANDS: the men, who talk with their whole faces already, the little train, every word.
  "panel/losertown_room": [
    { kind: "sway", in: { at: round([1075, 328], 50, 36), soft: 10 }, root: [1078, 366], tip: [1074, 296], by: [0, 4], beat: { every: 640 }, lag: 0 },
    { kind: "sway", in: { at: [[826, 860], [838, 780], [890, 752], [892, 790], [870, 840], [880, 900], [846, 906]], soft: 8 }, root: [888, 764], tip: [856, 890], by: [6, 2], beat: { every: 1500, calm: 0.35, spell: 3400 }, lag: 0.25 },
    { kind: "sway", in: { at: [[1306, 436], [1376, 426], [1392, 466], [1330, 478]], soft: 8 }, root: [1398, 446], tip: [1326, 466], by: [2, 3], beat: { every: 1050, calm: 0.35, spell: 2600 }, lag: 0 },
  ],

  // He tells her. MOVES: the crop on its loop, her jaw. STANDS: he, his hand, his badge, the two behind him and what they hold up.
  "panel/losertown_answer": [
    { kind: "sway", in: { at: [[506, 668], [546, 668], [544, 780], [534, 924], [470, 924], [486, 830], [512, 740]], soft: 8 }, root: [526, 664], tip: [506, 910], by: [9, 0], beat: { every: 1900, calm: 0.15 }, lag: 0.12 },
    { kind: "sway", in: { at: [[268, 706], [360, 676], [392, 700], [366, 764], [286, 764]], soft: 10 }, root: [262, 690], tip: [350, 750], by: [3, 3], beat: { every: 1050, calm: 0.3, spell: 2600 }, lag: 0 },
  ],

  // They are off. MOVES: the keys, the lantern, his tail and hers. STANDS: every face, every arm that is up, what he has thrown off.
  "panel/losertown_yes": [
    { kind: "sway", in: { at: [[458, 226], [540, 226], [552, 320], [456, 326]], soft: 8 }, root: [498, 206], tip: [504, 322], by: [7, 0], beat: { every: 760 }, lag: 0.15 },
    { kind: "sway", in: { at: [[846, 226], [926, 226], [926, 338], [846, 338]], soft: 8 }, root: [872, 190], tip: [886, 334], by: [6, 0], beat: { every: 1100 }, lag: 0.08 },
    { kind: "sway", in: { at: [[862, 760], [880, 690], [922, 650], [924, 676], [896, 724], [914, 800], [900, 822], [872, 796]], soft: 8 }, root: [922, 658], tip: [896, 806], by: [8, 2], beat: { every: 820 }, lag: 0.25 },
    { kind: "sway", in: { at: [[1410, 590], [1438, 560], [1450, 600], [1436, 716], [1410, 712]], soft: 7 }, root: [1444, 560], tip: [1422, 706], by: [5, 0], beat: { every: 1500, calm: 0.3 }, lag: 0.2 },
  ],

  // Out of the shed on tiptoe. MOVES: the lantern that beckons her on, the rag on the wheel, the grass, the fire behind him. STANDS: every face, the finger on the lips, the watch, the engine, which has only just begun to roll.
  "panel/engine_shed": [
    { kind: "sway", in: { at: [[1316, 530], [1372, 530], [1376, 612], [1312, 612]], soft: 8 }, root: [1342, 510], tip: [1344, 606], by: [6, 0], beat: { every: 900 }, lag: 0.08 },
    { kind: "sway", in: { at: [[816, 616], [862, 604], [884, 640], [866, 694], [824, 690]], soft: 10 }, root: [900, 650], tip: [836, 660], by: [5, 5], beat: { every: 620 }, lag: 0.1 },
    { kind: "sway", in: { at: [[1470, 960], [1490, 850], [1580, 812], [1690, 850], [1700, 960]], soft: 20 }, root: [1590, 980], tip: [1590, 830], by: [7, 1], beat: { every: 2300, calm: 0.2 }, lag: 0.2 },
    { kind: "sway", in: { at: [[1330, 960], [1340, 830], [1400, 800], [1470, 830], [1470, 960]], soft: 20 }, root: [1400, 980], tip: [1400, 815], by: [6, 1], beat: { every: 2000, phase: 0.4, calm: 0.2 }, lag: 0.2 },
  ],

  // Out on the plain, at speed, and he rides up beside her. MOVES: her smoke and its sparks, every wheel and the rod, the grass going by, the dust that rolls and rises, his horse's tail and mane, the bell. STANDS: she, he and his salute, the horse, the moon.
  "panel/devil_rides_up": [
    { kind: "run", spine: [[232, 206, 55], [238, 158, 75], [284, 116, 90], [370, 90, 100], [470, 86, 102], [580, 78, 106], [700, 66, 110], [840, 26, 128], [990, -18, 140], [1150, -62, 145]], in: { at: [[172, 191], [200, 183], [250, 179], [300, 182], [328, 191], [360, 200], [560, 200], [720, 190], [870, 160], [1060, 110], [1250, 50], [1330, -20], [180, -20]], soft: 2 }, speed: 32, churn: 0.05, edge: 0.14, level: 1, seam: 0.2, from: [0.215, 0.62], fade: [0, 0.3] },
    { kind: "run", spine: [[-20, 860, 110], [1692, 860, 110]], in: { at: [[-40, 754], [640, 758], [705, 790], [690, 852], [760, 876], [950, 894], [1180, 876], [1400, 866], [1712, 856], [1712, 980], [-40, 980]], soft: 14 }, speed: 230, edge: 0.03, seam: 0.2, from: [0.01, 0.41] },
    { kind: "patch", in: { at: box(533, 602, 49, 14), soft: 2 }, from: [0, -13] },
    { kind: "patch", in: { at: box(533, 616, 49, 14), soft: 2 }, from: [0, 14] },
    { kind: "patch", in: { at: box(702, 602, 46, 14), soft: 2 }, from: [0, -13] },
    { kind: "patch", in: { at: box(702, 616, 46, 14), soft: 2 }, from: [0, 14] },
    { kind: "patch", in: { at: box(869, 602, 41, 14), soft: 2 }, from: [0, -13] },
    { kind: "patch", in: { at: box(869, 616, 41, 14), soft: 2 }, from: [0, 14] },
    { kind: "wheel", c: [473, 617], hub: 22, r: [0, 67], spokes: 10, clean: 234, speed: -150 },
    { kind: "wheel", c: [642, 617], hub: 22, r: [0, 67], spokes: 10, clean: 234, speed: -150 },
    { kind: "wheel", c: [808, 617], hub: 22, r: [0, 67], spokes: 10, clean: 234, speed: -150, in: { at: box(730, 530, 160, 140), soft: 12 } },
    { kind: "wheel", c: [970, 617], hub: 22, r: [0, 67], spokes: 10, clean: 234, speed: -150, in: { at: [[890, 530], [1050, 530], [1050, 606], [1008, 640], [985, 666], [890, 666]], soft: 14 } },
    { kind: "wheel", c: [238.5, 654], hub: 11, r: [0, 34], spokes: 8, clean: 247.5, speed: -268, lie: [0.95, 1, 0] },
    { kind: "wheel", c: [338, 654], hub: 11, r: [0, 34], spokes: 8, clean: 247.5, speed: -268, lie: [0.95, 1, 0] },
    { kind: "cut", of: { at: rod([473.5, 641, 809, 970], 616, 13, 10.5), soft: 1.5 }, goes: { how: "crank", r: 17, speed: -150, from: 90 } },
    { kind: "lick", in: { at: [[190, 722], [420, 724], [474, 720], [522, 712], [545, 700], [572, 700], [596, 712], [642, 720], [690, 712], [745, 702], [772, 692], [812, 692], [846, 712], [880, 704], [905, 692], [950, 692], [990, 704], [960, 742], [920, 758], [640, 750], [190, 746]], soft: 6 }, by: 8, size: 56, speed: 46 },
    { kind: "lick", in: { at: [[1255, 806], [1332, 772], [1382, 756], [1406, 706], [1440, 722], [1472, 726], [1500, 762], [1536, 742], [1532, 690], [1545, 640], [1640, 616], [1700, 616], [1700, 832], [1560, 834], [1480, 832], [1400, 838], [1270, 842]], soft: 16 }, by: 17, size: 92, speed: 78 },
    { kind: "lick", in: { at: [[1060, 830], [1110, 762], [1190, 705], [1240, 722], [1300, 726], [1200, 770], [1168, 828], [1130, 850], [1070, 856]], soft: 14 }, by: 10, size: 70, speed: 70 },
    { kind: "cut", of: { at: RIDE_TAIL, soft: 1.5 }, behind: "round", goesOn: { of: { at: box(1566, 466, 73.5, 29), soft: 2 }, by: [0, 28] }, goes: { how: "bend", root: [1445, 515], tip: [1660, 545], by: [5, 17], beat: { every: 1150 }, lag: 0.4 } },
    { kind: "sway", in: { at: [[1100, 372], [1160, 366], [1206, 378], [1236, 396], [1228, 424], [1190, 432], [1150, 408], [1110, 390]], soft: 18 }, root: [1090, 380], tip: [1235, 402], by: [2, 7], beat: { every: 980 }, lag: 0.4 },
    { kind: "cut", of: { at: RIDE_BELL, soft: 1.5 }, behind: "round", goes: { how: "swing", pivot: [551, 296], deg: 5, beat: { every: 900, calm: 0.1 } } },
    { kind: "sparks", at: [262, 176], to: [260, -96], spread: 34, every: 260, lasts: 1300, size: 3, ink: "lemon" },
  ],
};
