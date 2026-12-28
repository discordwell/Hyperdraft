import type { Shot } from "../shot.ts";
import { driven } from "./round.ts";


export const END: Readonly<Record<string, Shot>> = {
  // They come home, at evening. MOVES: her smoke, the stars, Buck's partner's tail, two of the cows', the grass. STANDS: the two old oxen, Clinker and the old lady he hands down, the three at the plank.
  "panel/a3_end_3": [
    { kind: "light", in: { at: [[-10, -10], [1682, -10], [1682, 160], [1240, 110], [900, 130], [600, 130], [340, 130], [-10, 300]], soft: 20 }, more: 0.5, less: 0.7, like: { twinkle: 34 } },
    { kind: "lick", in: { at: [[330, 126], [420, 80], [560, 40], [800, -10], [1240, -10], [1530, 30], [1500, 60], [1240, 80], [900, 110], [560, 110], [400, 130]], soft: 9 }, by: 8, size: 80, speed: 24 },
    { kind: "sway", in: { at: [[1586, 590], [1618, 600], [1640, 700], [1624, 776], [1598, 740], [1586, 660]], soft: 9 }, root: [1590, 580], tip: [1616, 764], by: [6, 0], beat: { every: 2600, calm: 0.3 }, lag: 0.25 },
    { kind: "sway", in: { at: [[336, 520], [364, 540], [380, 606], [362, 634], [346, 600], [338, 560]], soft: 7 }, root: [336, 516], tip: [364, 626], by: [6, 0], beat: { every: 1900, calm: 0.4, spell: 3400 }, lag: 0.25 },
    { kind: "sway", in: { at: [[-30, 960], [-30, 840], [120, 780], [330, 820], [360, 960]], soft: 28 }, root: [150, 985], tip: [150, 810], by: [8, 1], beat: { every: 2300 }, lag: 0.2 },
    { kind: "sway", in: { at: [[440, 960], [450, 840], [600, 780], [800, 830], [820, 960]], soft: 28 }, root: [630, 985], tip: [630, 810], by: [8, 1], beat: { every: 2500, phase: 0.4 }, lag: 0.2 },
  ],

  // Over the guard, with everybody who would not step on it; he can't follow. MOVES: her smoke, white by now, and his green clouds; her wheels; his coat, which the caboose's lamp has taken along; the grass on her side. STANDS: the herd and what it looks at, the bars, the six men, he on his hooves and the arm he stretches out, his boots, his horse.
  "panel/a3_end_1": [
    { kind: "lick", in: { at: [[122, 340], [160, 285], [200, 230], [250, 190], [360, 160], [510, 190], [510, 215], [400, 235], [290, 260], [220, 300], [160, 346]], soft: 8 }, by: 7, size: 50, speed: 34 },
    { kind: "lick", in: { at: [[830, 250], [980, 160], [1180, 80], [1200, 20], [1700, -20], [1700, 250], [1400, 250], [1240, 262], [1140, 262], [960, 262]], soft: 18 }, by: 12, size: 120, speed: 26 },
    ...driven({ xs: [204, 262.4, 316.4, 369.6], y: 546, r: 27, hub: 8, rod: [5.5, 4], speed: -110 }),
    { kind: "sway", in: { at: [[1262, 404], [1300, 380], [1402, 366], [1412, 396], [1376, 442], [1336, 466], [1296, 444]], soft: 6 }, root: [1258, 412], tip: [1402, 394], by: [3, 10], beat: { every: 520 }, lag: 0.35 },
    { kind: "sway", in: { at: [[-30, 960], [-30, 790], [120, 780], [260, 810], [300, 960]], soft: 30 }, root: [120, 985], tip: [120, 790], by: [8, 1], beat: { every: 2300 }, lag: 0.2 },
    { kind: "sway", in: { at: [[320, 960], [330, 880], [430, 850], [520, 890], [540, 960]], soft: 20 }, root: [430, 985], tip: [430, 860], by: [7, 1], beat: { every: 2000, phase: 0.4 }, lag: 0.2 },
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

  // He sees where his coat has got to. MOVES: the green clouds on his side, what hangs out of her mouth and her jaw, her tail, the rags on the post, the smoke of the train, the grass. STANDS: he, his open mouth, his boots, the bars.
  "panel/a3_end_4": [
    { kind: "lick", in: { at: [[1000, 232], [1080, 180], [1200, 130], [1090, 40], [1100, -20], [1330, -20], [1300, 100], [1200, 196], [1060, 246]], soft: 14 }, by: 13, size: 100, speed: 32 },
    { kind: "lick", in: { at: [[1470, -20], [1700, -20], [1700, 400], [1560, 300], [1540, 220], [1480, 120]], soft: 16 }, by: 13, size: 100, speed: 32 },
    { kind: "sway", in: { at: [[214, 570], [252, 566], [250, 630], [236, 656], [220, 640]], soft: 6 }, root: [250, 560], tip: [234, 650], by: [5, 2], beat: { every: 1050, calm: 0.3, spell: 3000 }, lag: 0.15 },
    { kind: "sway", in: { at: [[214, 526], [276, 522], [280, 556], [222, 566]], soft: 6 }, root: [216, 530], tip: [256, 560], by: [3, 3], beat: { every: 1050, calm: 0.3, spell: 3000 }, lag: 0.1 },
    { kind: "sway", in: { at: [[2, 610], [4, 560], [24, 500], [40, 480], [44, 500], [30, 560], [28, 606]], soft: 6 }, root: [44, 474], tip: [16, 600], by: [7, 1], beat: { every: 1800, calm: 0.35, spell: 4200 }, lag: 0.25 },
    { kind: "sway", in: { at: [[272, 700], [300, 640], [344, 600], [356, 690], [320, 704]], soft: 8 }, root: [340, 560], tip: [306, 696], by: [6, 0], beat: { every: 2400, calm: 0.1 }, lag: 0.25 },
    { kind: "lick", in: { at: [[194, 372], [206, 342], [236, 320], [290, 314], [282, 332], [240, 348], [212, 374]], soft: 6 }, by: 5, size: 34, speed: 24 },
    { kind: "sway", in: { at: [[540, 920], [550, 860], [610, 840], [660, 870], [660, 920]], soft: 12 }, root: [604, 926], tip: [604, 850], by: [5, 1], beat: { every: 1800 }, lag: 0.2 },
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

};
