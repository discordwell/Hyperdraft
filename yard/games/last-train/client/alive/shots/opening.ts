import type { P, Shot } from "../shot.ts";
import { box, rod, round } from "./round.ts";

const BBQ_TAG: readonly P[] = [[220, 574], [173, 574], [168, 571], [167, 569], [167, 521], [184, 504], [185, 501], [185, 486], [188, 481], [192, 480], [198, 480], [204, 483], [206, 488], [206, 503], [222, 518], [225, 523], [226, 568], [224, 572]];
const TOWN_TAG: readonly P[] = [[488, 572], [482, 566], [468, 564], [463, 560], [465, 524], [469, 518], [484, 509], [486, 504], [492, 503], [498, 505], [501, 507], [506, 508], [508, 512], [522, 524], [523, 529], [522, 541], [528, 548], [522, 554], [521, 562], [518, 566], [507, 567], [494, 566]];
const TOWN_PEN: readonly P[] = [[1291, 661], [1289, 661], [1287, 658], [1258, 602], [1262, 604], [1268, 612], [1290, 652], [1293, 660]];
const TOWN_FLAME: readonly P[] = [[1032, 743], [1022, 740], [1021, 737], [1021, 725], [1023, 721], [1026, 717], [1030, 708], [1035, 714], [1035, 722], [1038, 729], [1035, 741]];
const RIDE_TAIL: readonly P[] = [[1556, 613], [1543, 613], [1531, 611], [1519, 606], [1510, 599], [1495, 581], [1489, 563], [1483, 554], [1457, 528], [1448, 514], [1447, 511], [1450, 507], [1444, 504], [1445, 500], [1462, 485], [1475, 478], [1473, 473], [1477, 469], [1496, 466], [1501, 470], [1505, 467], [1508, 467], [1525, 471], [1542, 482], [1551, 491], [1559, 504], [1566, 506], [1577, 504], [1593, 498], [1604, 496], [1611, 495], [1623, 497], [1626, 500], [1624, 505], [1637, 507], [1646, 513], [1650, 516], [1665, 535], [1668, 546], [1666, 556], [1664, 556], [1655, 548], [1652, 547], [1656, 551], [1662, 561], [1664, 573], [1662, 583], [1657, 588], [1654, 590], [1651, 589], [1652, 580], [1649, 573], [1642, 569], [1636, 567], [1630, 570], [1628, 578], [1622, 578], [1616, 582], [1608, 580], [1604, 578], [1594, 586], [1601, 587], [1602, 590], [1601, 592], [1573, 608]];
const RIDE_BELL: readonly P[] = [[554, 366], [547, 365], [541, 358], [524, 355], [521, 352], [520, 349], [530, 332], [533, 316], [536, 307], [542, 301], [543, 298], [546, 300], [552, 297], [554, 301], [557, 301], [558, 300], [556, 297], [560, 294], [563, 296], [561, 298], [562, 300], [568, 306], [570, 312], [573, 331], [577, 339], [582, 346], [583, 352], [579, 355], [562, 358]];
const RIDE_COW_TAIL: readonly P[] = [[782, 489], [775, 474], [771, 473], [768, 452], [773, 436], [778, 426], [781, 408], [784, 402], [784, 408], [782, 426], [784, 429], [786, 427], [792, 391], [796, 396], [797, 400], [793, 402], [791, 432], [796, 446], [798, 447], [800, 444], [801, 445], [798, 452], [800, 464], [798, 465], [797, 461], [796, 462], [792, 474], [788, 474], [785, 484]];

export const OPENING: Readonly<Record<string, Shot>> = {
  // An evening in the company's yard. MOVES: the smoke of the big grill, the bulbs on their string and one with a loose contact, the glow under the patties, her ear tag, tufts of grass, a few stars. STANDS: she (her jaw has stills of its own), the people, the banner, the burger.
  "panel/bbq": [
    { kind: "light", in: { at: box(-10, 14, 540, 200), soft: 20 }, more: 0.5, less: 0.7, like: { twinkle: 34 } },
    { kind: "run", spine: [[574, 312, 24], [586, 290, 28], [590, 262, 28], [589, 235, 28], [591, 210, 31], [606, 180, 35], [624, 148, 40], [644, 112, 46], [668, 79, 52], [698, 44, 62], [733, 12, 72], [780, -28, 82]], in: { at: [[558, 306], [584, 306], [602, 312], [625, 306], [650, 200], [690, 150], [762, 100], [762, 72], [800, 45], [815, 14], [815, -20], [620, -20], [610, 60], [560, 150], [540, 230], [550, 270], [559, 290]], not: [[[500, 261], [600, 253], [765, 237], [765, 247], [600, 262], [500, 270]], round([555, 284], 16)], soft: 2 }, speed: 12, churn: 0.02, edge: 0.13, seam: 0.12, from: [0.36, 0.86] },
    { kind: "light", in: { at: [[-10, 262], [780, 254], [1680, 254], [1680, 312], [-10, 312]], soft: 4 }, more: 0.12, less: 0.3, like: { twinkle: 60 } },
    { kind: "light", in: { at: round([1259, 290], 16), soft: 5 }, more: 0.1, less: 0.75, like: "loose" },
    { kind: "light", in: { at: round([955, 600], 78, 14), soft: 14 }, more: 0.22, less: 0.4, like: "fire" },
    { kind: "cut", of: { at: BBQ_TAG, soft: 1.5 }, behind: "round", goes: { how: "swing", pivot: [196, 482], deg: 2.6, beat: { every: 1700, calm: 0.5, spell: 4600 } } },
    { kind: "sway", in: { at: [[570, 860], [690, 840], [700, 960], [560, 960]], soft: 20 }, root: [628, 950], tip: [636, 860], by: [9, 1], beat: { every: 2500, calm: 0.25 }, lag: 0.15 },
    { kind: "sway", in: { at: [[516, 806], [574, 806], [580, 856], [512, 856]], soft: 14 }, root: [544, 858], tip: [544, 815], by: [6, 1], beat: { every: 2100, phase: 0.4, calm: 0.3 }, lag: 0.15 },
  ],

  // The Devil's desk, under his sign. MOVES: the smoke of the furnaces and their fire, a wave of light along the bulbs, the W that will not come on, the flame in the lamp, the tip of his pen, her tag, the stars. STANDS: she, he and the three who wait, every word on every board.
  "panel/losertown": [
    { kind: "light", in: { at: [[-10, 20], [1680, 20], [1680, 90], [560, 80], [330, 170], [-10, 280]], soft: 20 }, more: 0.5, less: 0.7, like: { twinkle: 34 } },
    { kind: "run", spine: [[190, 318, 12], [208, 288, 22], [242, 248, 36], [290, 220, 45], [345, 210, 48], [400, 194, 52], [452, 164, 58], [510, 146, 64], [570, 146, 66], [640, 156, 66], [720, 178, 64], [800, 200, 62]], in: { at: [[160, 330], [200, 322], [240, 300], [300, 259], [470, 259], [476, 214], [790, 214], [790, 60], [480, 60], [400, 110], [280, 150], [180, 230], [160, 290]], soft: 3 }, speed: 11, churn: 0.03, edge: 0.2, seam: 0.15, level: 1, from: [0.24, 0.8], fade: [0.06, 0.2] },
    { kind: "light", in: { at: round([209, 345], 60, 60), soft: 44 }, more: 0.22, less: 0.22, like: "fire", beat: 0.55 },
    { kind: "light", in: { at: round([309, 296], 60, 60), soft: 44 }, more: 0.22, less: 0.22, like: "fire", beat: 0.5 },
    { kind: "light", in: { at: round([401, 377], 60, 60), soft: 44 }, more: 0.22, less: 0.22, like: "fire", beat: 0.6 },
    { kind: "light", in: { at: [[826, 96], [1402, 96], [1418, 218], [826, 218]], soft: 3 }, more: 0, less: 0.62, like: { wave: 300, every: 1500 } },
    { kind: "light", in: { at: box(1538, 96, 84, 122), soft: 3 }, more: 0, less: 0.62, like: { wave: 300, every: 1500 } },
    { kind: "light", in: { at: [[1410, 106], [1528, 106], [1516, 210], [1432, 210]], soft: 14 }, more: 0.75, less: 0, like: "tries" },
    { kind: "cut", of: { at: TOWN_FLAME, soft: 1.5 }, behind: "round", goes: { how: "bend", root: [1029, 744], tip: [1031, 706], by: [3.4, -3], beat: { every: 620 }, lag: 0.2 } },
    { kind: "light", in: { at: round([1029, 726], 66, 60), soft: 44 }, more: 0.12, less: 0.2, like: "fire" },
    { kind: "cut", of: { at: TOWN_PEN, soft: 1.5 }, behind: "round", goes: { how: "bend", root: [1296, 666], tip: [1255, 598], by: [3, 1.6], beat: { every: 340, calm: 0.45, spell: 2400 }, lag: 0 } },
    { kind: "cut", of: { at: TOWN_TAG, soft: 1.5 }, behind: "round", goes: { how: "swing", pivot: [493, 505], deg: 2.6, beat: { every: 1800, calm: 0.5, spell: 4400 } } },
  ],

  // Out on the plain, at speed, and he rides up beside her. MOVES: her smoke and its sparks, every wheel and the rod, the grass going by, the dust that rolls and rises, his horse's tail and mane, her own tail, the bell. STANDS: she, he and his salute, the horse, the moon.
  "panel/devil_rides_up": [
    { kind: "run", spine: [[250, 200, 44], [252, 166, 54], [274, 128, 66], [330, 98, 84], [420, 66, 106], [540, 42, 126], [680, 18, 138], [820, -14, 142], [980, -52, 144], [1150, -92, 146]], in: { at: [[192, 182], [312, 182], [345, 178], [560, 184], [720, 168], [870, 134], [1060, 84], [1250, 24], [1330, -20], [330, -20], [190, 50]], soft: 2 }, speed: 32, churn: 0.05, edge: 0.14, level: 1, seam: 0.2, from: [0.2, 0.75], fade: [0, 0.3] },
    { kind: "run", spine: [[-20, 860, 110], [1692, 860, 110]], in: { at: [[-40, 754], [640, 758], [705, 790], [690, 852], [760, 876], [950, 894], [1180, 876], [1400, 866], [1712, 856], [1712, 980], [-40, 980]], soft: 14 }, speed: 230, edge: 0.03, seam: 0.2, from: [0.01, 0.41] },
    { kind: "patch", in: { at: [[1002, 640], [1046, 606], [1050, 690], [990, 690]], soft: 14 }, from: "round" },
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
    { kind: "lick", in: { at: [[190, 712], [380, 690], [560, 690], [800, 690], [905, 688], [1000, 700], [960, 742], [920, 758], [640, 750], [190, 744]], soft: 14 }, by: 9, size: 56, speed: 46 },
    { kind: "lick", in: { at: [[1255, 806], [1332, 772], [1382, 756], [1406, 706], [1440, 722], [1472, 726], [1500, 762], [1536, 742], [1532, 690], [1545, 640], [1640, 616], [1700, 616], [1700, 832], [1560, 834], [1480, 832], [1400, 838], [1270, 842]], soft: 16 }, by: 17, size: 92, speed: 78 },
    { kind: "lick", in: { at: [[1060, 830], [1110, 762], [1190, 705], [1240, 722], [1300, 726], [1200, 770], [1168, 828], [1130, 850], [1070, 856]], soft: 14 }, by: 10, size: 70, speed: 70 },
    { kind: "cut", of: { at: RIDE_TAIL, soft: 1.5 }, behind: "round", goes: { how: "bend", root: [1445, 515], tip: [1660, 545], by: [5, 17], beat: { every: 1150 }, lag: 0.4 } },
    { kind: "sway", in: { at: [[1100, 372], [1160, 366], [1206, 378], [1236, 396], [1228, 424], [1190, 432], [1150, 408], [1110, 390]], soft: 18 }, root: [1090, 380], tip: [1235, 402], by: [2, 7], beat: { every: 980 }, lag: 0.4 },
    { kind: "cut", of: { at: RIDE_COW_TAIL, soft: 1.5 }, behind: "round", goes: { how: "bend", root: [792, 385], tip: [782, 488], by: [9, 0], beat: { every: 1500, calm: 0.3 }, lag: 0.2 } },
    { kind: "cut", of: { at: RIDE_BELL, soft: 1.5 }, behind: "round", goes: { how: "swing", pivot: [551, 296], deg: 5, beat: { every: 900, calm: 0.1 } } },
    { kind: "sparks", at: [262, 176], to: [260, -96], spread: 34, every: 260, lasts: 1300, size: 3, ink: "lemon" },
  ],
};
