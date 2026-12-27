import type { P, Shot } from "../shot.ts";
import { driven } from "./round.ts";

const HERD_TAILS: readonly { readonly of: readonly P[]; readonly root: P; readonly tip: P; readonly by: P; readonly every: number }[] = [
  { of: [[366, 624], [363, 623], [358, 614], [351, 610], [340, 596], [338, 588], [338, 578], [333, 570], [330, 569], [326, 560], [327, 546], [330, 543], [334, 542], [336, 544], [349, 569], [358, 572], [371, 586], [374, 594], [374, 604], [372, 608], [370, 620]], root: [334, 548], tip: [362, 618], by: [7, -2], every: 1900 },
  { of: [[684, 406], [683, 404], [683, 364], [685, 359], [690, 357], [700, 355], [708, 359], [710, 357], [713, 357], [720, 359], [728, 355], [732, 356], [734, 355], [739, 358], [739, 360], [737, 367], [742, 369], [743, 370], [739, 379], [733, 385], [724, 389], [712, 390], [702, 389], [698, 390], [689, 403]], root: [686, 404], tip: [738, 366], by: [2, 9], every: 1100 },
  { of: [[222, 435], [209, 434], [190, 420], [183, 410], [183, 397], [190, 397], [195, 410], [200, 414], [208, 415], [217, 420], [219, 422], [224, 432]], root: [184, 400], tip: [222, 432], by: [-2, 6], every: 2150 },
  { of: [[261, 401], [258, 401], [255, 398], [258, 393], [263, 388], [269, 386], [275, 386], [279, 383], [284, 373], [288, 384], [287, 385], [282, 391], [271, 400]], root: [288, 380], tip: [254, 396], by: [1, 6], every: 1500 },
  { of: [[478,440],[482,452],[486,468],[494,478],[502,488],[504,500],[498,501],[488,492],[484,482],[480,470],[476,455],[474,446]], root: [477, 444], tip: [502, 498], by: [7, -2], every: 2350 },
  { of: [[971, 275], [961, 268], [954, 259], [942, 255], [935, 249], [935, 236], [947, 246], [954, 250], [962, 249], [968, 252], [972, 256], [975, 264], [974, 271]], root: [934, 240], tip: [972, 272], by: [-2, 6], every: 1300 },
  { of: [[1504, 266], [1501, 265], [1497, 256], [1498, 246], [1493, 239], [1494, 216], [1495, 216], [1498, 222], [1503, 240], [1509, 252], [1507, 262]], root: [1495, 218], tip: [1504, 262], by: [6, 0], every: 1750 },
];

export const END: Readonly<Record<string, Shot>> = {
  // Over the guard, with everybody who would not step on it; he can't follow. MOVES: her smoke, white by now, and his green clouds; her wheels; the grass on her side. STANDS: the herd and what it looks at, the bars, he and the arm he stretches out, his horse.
  "panel/a3_end_1": [
    { kind: "lick", in: { at: [[176, 324], [200, 250], [290, 190], [400, 160], [520, 190], [500, 220], [380, 226], [250, 270], [200, 326]], soft: 8 }, by: 7, size: 50, speed: 34 },
    { kind: "lick", in: { at: [[860, 250], [980, 160], [1180, 100], [1200, 20], [1700, -20], [1700, 200], [1400, 200], [1120, 200], [960, 250]], soft: 18 }, by: 12, size: 120, speed: 26 },
    ...driven({ xs: [262, 335, 407, 467], y: 547, r: 29, hub: 9, rod: [6.5, 4], speed: -110 }),
    { kind: "sway", in: { at: [[-30, 960], [-30, 760], [100, 730], [260, 800], [300, 960]], soft: 30 }, root: [120, 985], tip: [120, 760], by: [8, 1], beat: { every: 2300 }, lag: 0.2 },
    { kind: "sway", in: { at: [[320, 960], [330, 880], [430, 850], [540, 890], [560, 960]], soft: 20 }, root: [430, 985], tip: [430, 860], by: [7, 1], beat: { every: 2000, phase: 0.4 }, lag: 0.2 },
  ],

  // The line stops in the grass. MOVES: the last of her smoke, her tail, Clinker's tail, the grass. STANDS: she, one hoof still up, and her eyes; he, who leans on his shovel.
  "panel/a3_end_2": [
    { kind: "lick", in: { at: [[626, 282], [616, 180], [614, 60], [640, 20], [684, 24], [676, 120], [664, 200], [664, 282]], soft: 7 }, by: 7, size: 60, speed: 30 },
    { kind: "sway", in: { at: [[396, 590], [420, 590], [444, 660], [430, 712], [404, 700], [408, 640]], soft: 7 }, root: [402, 584], tip: [424, 700], by: [6, 0], beat: { every: 1900, calm: 0.3, spell: 4200 }, lag: 0.25 },
    { kind: "sway", in: { at: [[1262, 520], [1284, 530], [1290, 580], [1272, 600], [1256, 586]], soft: 5 }, root: [1258, 520], tip: [1272, 590], by: [4, 0], beat: { every: 1700, phase: 0.4, calm: 0.35 }, lag: 0.25 },
    { kind: "sway", in: { at: [[-30, 960], [-30, 840], [110, 780], [300, 830], [330, 960]], soft: 28 }, root: [150, 985], tip: [150, 810], by: [8, 1], beat: { every: 2300 }, lag: 0.2 },
    { kind: "sway", in: { at: [[520, 960], [530, 850], [700, 800], [900, 840], [920, 960]], soft: 28 }, root: [720, 985], tip: [720, 820], by: [8, 1], beat: { every: 2500, phase: 0.4 }, lag: 0.2 },
    { kind: "sway", in: { at: [[1080, 960], [1090, 850], [1300, 800], [1520, 840], [1540, 960]], soft: 28 }, root: [1310, 985], tip: [1310, 820], by: [8, 1], beat: { every: 2200, phase: 0.75 }, lag: 0.2 },
  ],

  // From the other side of the guard. MOVES: his smoke, the coat on its post, her smoke far away, the grass between the stones. STANDS: he and his hat, the bars, the rails, the cows.
  "panel/a3_end_4": [
    { kind: "lick", in: { at: [[1000, 220], [1080, 170], [1200, 130], [1090, 40], [1100, -20], [1330, -20], [1300, 110], [1200, 190], [1060, 240]], soft: 14 }, by: 13, size: 100, speed: 32 },
    { kind: "lick", in: { at: [[1430, -20], [1700, -20], [1700, 420], [1560, 420], [1540, 240], [1480, 160], [1430, 80]], soft: 16 }, by: 13, size: 100, speed: 32 },
    { kind: "sway", in: { at: [[1090, 420], [1200, 400], [1252, 600], [1254, 790], [1096, 780], [1080, 600]], soft: 14 }, root: [1170, 360], tip: [1176, 790], by: [9, 0], beat: { every: 2600, calm: 0.1 }, lag: 0.25 },
    { kind: "lick", in: { at: [[350, 362], [366, 330], [400, 304], [450, 300], [440, 322], [390, 346], [366, 366]], soft: 6 }, by: 5, size: 34, speed: 24 },
    { kind: "sway", in: { at: [[540, 910], [550, 860], [610, 840], [660, 870], [660, 910]], soft: 12 }, root: [604, 918], tip: [604, 850], by: [5, 1], beat: { every: 1800 }, lag: 0.2 },
    { kind: "sway", in: { at: [[1580, 890], [1590, 850], [1650, 836], [1690, 850], [1690, 890]], soft: 12 }, root: [1640, 900], tip: [1640, 842], by: [4, 1], beat: { every: 1900, phase: 0.5 }, lag: 0.2 },
  ],

  // What the two of them wanted. MOVES: his smoke, both their jaws, the grass, his tail. STANDS: their faces, the six men and their engine, the two old oxen, the bird on the shovel.
  "panel/a3_end_5": [
    { kind: "lick", in: { at: [[1040, 590], [1030, 540], [1016, 510], [1036, 480], [1066, 490], [1076, 540], [1064, 592]], soft: 6 }, by: 7, size: 34, speed: 30 },
    { kind: "sway", in: { at: [[450, 706], [540, 700], [530, 770], [460, 774]], soft: 7 }, root: [500, 700], tip: [488, 766], by: [4, 3], beat: { every: 1050, calm: 0.3, spell: 3000 }, lag: 0.1 },
    { kind: "sway", in: { at: [[676, 690], [740, 676], [766, 706], [700, 744], [676, 736]], soft: 7 }, root: [752, 690], tip: [690, 732], by: [3, 4], beat: { every: 1250, phase: 0.3, calm: 0.3, spell: 3000 }, lag: 0.1 },
    { kind: "sway", in: { at: [[940, 900], [1020, 880], [1090, 890], [1100, 940], [1000, 950]], soft: 8 }, root: [930, 912], tip: [1070, 920], by: [1, 5], beat: { every: 1900, calm: 0.35, spell: 3600 }, lag: 0.25 },
    { kind: "sway", in: { at: [[-30, 960], [-30, 880], [200, 868], [420, 880], [440, 960]], soft: 20 }, root: [200, 985], tip: [200, 872], by: [7, 1], beat: { every: 2300 }, lag: 0.2 },
    { kind: "sway", in: { at: [[1380, 960], [1390, 880], [1540, 850], [1680, 870], [1690, 960]], soft: 20 }, root: [1540, 985], tip: [1540, 860], by: [7, 1], beat: { every: 2100, phase: 0.5 }, lag: 0.2 },
  ],

  // They graze where the line ends. MOVES: her smoke, eight tails, each in its own time, the grass before them. STANDS: the engine, all their bodies and faces, the two old oxen, the sun.
  "panel/a3_end_3": [
    { kind: "run", spine: [[270, 144, 27], [288, 104, 40], [330, 78, 55], [400, 50, 70], [490, 44, 75], [580, 40, 82], [680, 36, 88], [780, 42, 75], [880, 48, 58], [980, 34, 45], [1090, 10, 38]], in: { at: [[238, 124], [312, 124], [345, 134], [700, 128], [900, 112], [1120, 70], [1120, -20], [330, -20], [238, 60]], soft: 2.5 }, speed: 10.8, churn: 0.04, edge: 0.15, level: 1, seam: 0.2, from: [0.135, 0.443], fade: [0, 0.4] },
    ...HERD_TAILS.map(({ of, every, ...way }, i) => ({ kind: "cut", of: { at: of, soft: 1.5 }, behind: "round", goes: { how: "bend", ...way, beat: { every, phase: i * 0.37, calm: 0.45, spell: 3400 + i * 370 }, lag: 0.25 } }) as const),
    { kind: "sway", in: { at: [[1600, 640], [1632, 644], [1654, 690], [1654, 750], [1628, 778], [1606, 768], [1598, 710]], soft: 14 }, root: [1606, 636], tip: [1620, 762], by: [6, 0], beat: { every: 2600, calm: 0.3 }, lag: 0.25 },
    { kind: "sway", in: { at: [[-30, 960], [-30, 830], [60, 800], [170, 830], [190, 960]], soft: 26 }, root: [70, 980], tip: [70, 810], by: [8, 1], beat: { every: 2100 }, lag: 0.2 },
    { kind: "sway", in: { at: [[360, 960], [370, 860], [460, 810], [600, 840], [620, 960]], soft: 26 }, root: [490, 980], tip: [490, 822], by: [7, 1], beat: { every: 2400, phase: 0.4 }, lag: 0.2 },
    { kind: "sway", in: { at: [[1100, 960], [1110, 890], [1200, 876], [1330, 884], [1350, 960]], soft: 20 }, root: [1220, 980], tip: [1220, 884], by: [6, 1], beat: { every: 2000, phase: 0.7 }, lag: 0.2 },
  ],

};
