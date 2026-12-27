import type { P, Shot } from "../shot.ts";
import { box, rod, round } from "./round.ts";

const OPEN_COAT: readonly P[] = [[941, 448], [931, 446], [919, 442], [908, 434], [886, 416], [872, 411], [860, 412], [852, 415], [826, 426], [824, 426], [802, 435], [798, 437], [792, 436], [790, 439], [787, 438], [757, 447], [751, 443], [763, 433], [802, 404], [816, 392], [830, 376], [853, 342], [867, 324], [886, 307], [902, 299], [924, 292], [938, 290], [969, 290], [986, 294], [987, 297], [964, 314], [962, 320], [964, 327], [967, 334], [970, 338], [974, 336], [978, 340], [991, 346], [995, 350], [997, 376], [991, 382], [988, 383], [986, 381], [982, 383], [968, 397], [963, 404], [959, 415], [962, 417], [964, 414], [968, 418], [951, 434]];
const OPEN_COAT_2: readonly P[] = [[1399, 565], [1396, 563], [1390, 552], [1382, 542], [1351, 514], [1318, 472], [1301, 459], [1288, 453], [1287, 454], [1288, 462], [1285, 461], [1281, 447], [1275, 438], [1260, 407], [1252, 394], [1247, 392], [1244, 354], [1244, 350], [1247, 346], [1243, 342], [1243, 332], [1246, 329], [1249, 330], [1254, 329], [1260, 324], [1263, 325], [1264, 320], [1272, 312], [1278, 317], [1281, 315], [1286, 317], [1302, 316], [1305, 318], [1318, 320], [1353, 332], [1358, 332], [1370, 330], [1376, 328], [1384, 327], [1404, 314], [1424, 306], [1438, 304], [1450, 304], [1464, 306], [1484, 312], [1502, 325], [1521, 344], [1540, 371], [1553, 402], [1558, 425], [1560, 428], [1559, 432], [1557, 431], [1539, 410], [1527, 401], [1509, 394], [1484, 392], [1468, 394], [1450, 400], [1428, 413], [1404, 434], [1405, 451], [1414, 484], [1415, 502], [1411, 534], [1403, 560]];
const AUCTION_TAG: readonly P[] = [[374, 393], [350, 386], [346, 380], [345, 377], [353, 356], [352, 351], [356, 342], [358, 340], [362, 340], [369, 336], [380, 335], [383, 336], [390, 344], [393, 355], [381, 385], [376, 391]];
const AUCTION_TAG_2: readonly P[] = [[795, 424], [788, 422], [786, 420], [770, 384], [770, 381], [775, 370], [780, 366], [785, 364], [789, 364], [799, 367], [804, 371], [820, 407], [820, 412], [815, 416]];
const AUCTION_TAG_3: readonly P[] = [[1265, 450], [1262, 449], [1240, 440], [1238, 438], [1237, 433], [1253, 396], [1264, 391], [1270, 391], [1279, 395], [1284, 403], [1286, 411], [1272, 444]];
const AUCTION_TAG_4: readonly P[] = [[1519, 453], [1494, 448], [1488, 441], [1489, 432], [1487, 428], [1487, 425], [1495, 399], [1501, 393], [1506, 394], [1510, 392], [1515, 392], [1520, 394], [1526, 393], [1528, 395], [1534, 407], [1534, 410], [1524, 446], [1522, 451]];
const WAIT_CLOTH: readonly P[] = [[1162, 526], [1158, 524], [1156, 522], [1162, 502], [1163, 492], [1157, 490], [1149, 491], [1147, 488], [1146, 484], [1158, 453], [1164, 440], [1161, 435], [1162, 432], [1166, 429], [1179, 433], [1185, 431], [1189, 434], [1197, 442], [1203, 460], [1204, 476], [1208, 482], [1208, 486], [1202, 494], [1202, 497], [1205, 503], [1203, 505], [1187, 516], [1185, 516], [1178, 513], [1173, 520]];
const WAIT_LAMP: readonly P[] = [[506, 297], [481, 297], [476, 293], [477, 284], [475, 268], [478, 255], [473, 245], [475, 241], [485, 231], [496, 234], [505, 239], [509, 238], [513, 240], [515, 243], [513, 248], [510, 252], [514, 270], [509, 285], [513, 292], [512, 294]];

/** The steam of the four cups that stand in the embers of the riders' fire. */

export const ACT_3: Readonly<Record<string, Shot>> = {
  // The riders are away, and their horses wait. MOVES: her smoke, the fire and the steam over the cups, the grass. STANDS: the horses, the boots, she, Clinker and the cup he holds out.
  "panel/a3_camp": [
    { kind: "lick", in: { at: [[1090, 140], [1130, 60], [1300, 10], [1672, -20], [1672, 40], [1400, 90], [1200, 120], [1120, 160]], soft: 9 }, by: 10, size: 70, speed: 44 },
    { kind: "lick", in: { at: [[344, 700], [366, 630], [390, 626], [410, 690], [430, 726], [350, 730]], soft: 6 }, by: 8, size: 26, speed: 80 },
    { kind: "lick", in: { at: [[306, 670], [330, 590], [360, 570], [372, 620], [340, 676]], soft: 7 }, by: 5, size: 30, speed: 34 },
    { kind: "lick", in: { at: [[404, 640], [410, 570], [430, 580], [420, 660]], soft: 6 }, by: 5, size: 30, speed: 34 },
    { kind: "lick", in: { at: [[446, 660], [452, 590], [476, 600], [474, 676]], soft: 6 }, by: 5, size: 30, speed: 34 },
  ],

  // An engine that went under long ago, and the grass over it. MOVES: her smoke, the grass in front. STANDS: the wreck, he before it, she.
  "panel/a3_wreck": [
    { kind: "lick", in: { at: [[-20, 250], [0, 120], [60, 60], [200, 10], [430, -20], [420, 40], [200, 100], [90, 160], [40, 250]], soft: 10 }, by: 9, size: 80, speed: 40 },
    { kind: "sway", in: { at: [[500, 960], [520, 860], [640, 820], [740, 860], [750, 960]], soft: 24 }, root: [630, 985], tip: [630, 838], by: [8, 1], beat: { every: 2300, calm: 0.2 }, lag: 0.2 },
    { kind: "sway", in: { at: [[880, 960], [900, 850], [1040, 810], [1160, 850], [1180, 960]], soft: 24 }, root: [1030, 985], tip: [1030, 830], by: [8, 1], beat: { every: 2500, phase: 0.4, calm: 0.2 }, lag: 0.2 },
    { kind: "sway", in: { at: [[1280, 960], [1300, 850], [1460, 820], [1660, 850], [1680, 960]], soft: 24 }, root: [1480, 985], tip: [1480, 838], by: [8, 1], beat: { every: 2100, phase: 0.7, calm: 0.2 }, lag: 0.2 },
  ],

  // A long way up yet. MOVES: her smoke, the clouds, slowly. STANDS: the mountain, the line, those who stand at the guard.
  "panel/a3_mid": [
    { kind: "lick", in: { at: [[482, 650], [462, 610], [342, 570], [192, 540], [0, 530], [0, 640], [192, 630], [342, 620], [432, 660]], soft: 9 }, by: 9, size: 60, speed: 40 },
    { kind: "lick", in: { at: [[1252, 100], [972, 20], [372, -20], [-28, -20], [-28, 260], [272, 230], [472, 130], [772, 120], [1072, 140]], soft: 26 }, by: 7, size: 160, speed: 10 },
  ],

  // The runaway, and the trestle burning behind her. MOVES: every wheel and the rod, sleepers and grass that go by, fire at her stack and on the trestle, her smoke, the sparks, the firebox. STANDS: she, Clinker and his shovel, the engine, the rider on his hill.
  "panel/a3_late": [
    { kind: "light", in: { at: [[325, 60], [560, 60], [560, 120], [440, 140], [400, 215], [345, 268], [325, 260]], soft: 14 }, more: 0.1, less: 1, like: { twinkle: 24 } },
    { kind: "lick", in: { at: [[440, 250], [480, 150], [600, 60], [760, -20], [1560, -20], [1400, 60], [1160, 130], [960, 190], [700, 220], [560, 262]], soft: 12 }, by: 14, size: 110, speed: 70 },
    { kind: "lick", in: { at: [[340, 262], [362, 226], [410, 204], [452, 216], [466, 246], [440, 262], [400, 258], [354, 264]], soft: 9 }, by: 8, size: 34, speed: 120 },
    { kind: "lick", in: { at: [[-20, 70], [70, 66], [116, 130], [150, 184], [180, 158], [224, 196], [246, 250], [268, 248], [292, 306], [326, 340], [-20, 200]], soft: 9 }, by: 14, size: 44, speed: 115 },
    { kind: "light", in: { at: [[-40, 60], [120, 60], [330, 340], [260, 520], [90, 500], [-40, 420]], soft: 60 }, more: 0.1, less: 0.26, like: "fire", beat: 0.7 },
    { kind: "lick", in: { at: [[1284, 412], [1300, 412], [1312, 440], [1304, 454], [1284, 452], [1274, 436]], soft: 6 }, by: 8, size: 18, speed: 75 },
    { kind: "light", in: { at: box(1262, 398, 54, 138), not: [[[1222, 466], [1262, 466], [1274, 458], [1300, 456], [1308, 498], [1262, 516], [1222, 500]]], soft: 7 }, more: 0.1, less: 0.34, like: "fire" },
    { kind: "run", spine: [[-20, 818, 14], [1692, 818, 14]], in: { at: box(-40, 806, 1760, 24), soft: 3 }, speed: 290, edge: 0.06, seam: 0.03, from: [0.03, 0.912] },
    { kind: "run", spine: [[-20, 900, 72], [1692, 900, 72]], in: { at: box(-40, 834, 1760, 170), soft: 6 }, speed: 290, edge: 0.03, seam: 0.1, from: [0.205, 0.985] },
    { kind: "patch", in: { at: box(673, 688, 24, 10), soft: 2 }, from: [0, -14] },
    { kind: "patch", in: { at: box(673, 698, 24, 11), soft: 2 }, from: [0, 14] },
    { kind: "patch", in: { at: box(851, 688, 24, 10), soft: 2 }, from: [0, -14] },
    { kind: "patch", in: { at: box(851, 698, 24, 11), soft: 2 }, from: [0, 14] },
    { kind: "patch", in: { at: box(1029, 688, 27, 10), soft: 2 }, from: [0, -14] },
    { kind: "patch", in: { at: box(1029, 698, 27, 11), soft: 2 }, from: [0, 14] },
    { kind: "wheel", c: [598, 698], hub: 22, r: [0, 72], spokes: 10, clean: 234, speed: -200 },
    { kind: "wheel", c: [776, 698], hub: 22, r: [0, 72], spokes: 10, clean: 234, speed: -200 },
    { kind: "wheel", c: [954.5, 698], hub: 22, r: [0, 72], spokes: 10, clean: 234, speed: -200 },
    { kind: "wheel", c: [1135, 698], hub: 22, r: [0, 72], spokes: 10, clean: 234, speed: -200 },
    { kind: "wheel", c: [348.5, 733], hub: 11, r: [0, 34], spokes: 8, clean: 247.5, speed: -365 },
    { kind: "wheel", c: [456, 733], hub: 11, r: [0, 34], spokes: 8, clean: 247.5, speed: -365 },
    { kind: "wheel", c: [1376, 741], r: [11.5, 24], spokes: 8, clean: 247.5, speed: -450, in: { at: round([1376, 741], 24, 24), not: [box(1376, 728, 30, 25), box(1395, 700, 17, 40)], soft: 1.5 } },
    { kind: "wheel", c: [1455, 741], r: [11.5, 24], spokes: 8, clean: 247.5, speed: -450, in: { at: round([1455, 741], 24, 24), not: [box(1425, 728, 30, 25), box(1419, 700, 17, 40)], soft: 1.5 } },
    { kind: "wheel", c: [1552, 741], r: [11.5, 24], spokes: 8, clean: 247.5, speed: -450, in: { at: round([1552, 741], 24, 24), not: [box(1552, 728, 30, 25), box(1571, 700, 17, 40)], soft: 1.5 } },
    { kind: "wheel", c: [1629, 741], r: [11.5, 24], spokes: 8, clean: 247.5, speed: -450, in: { at: round([1629, 741], 24, 24), not: [box(1599, 728, 30, 25), box(1593, 700, 17, 40)], soft: 1.5 } },
    { kind: "cut", of: { at: rod([598, 776, 954, 1135], 698, 13, 9.5), soft: 1.5 }, goes: { how: "crank", r: 17, speed: -200, from: 90 } },
    { kind: "sparks", at: [405, 262], to: [330, -120], spread: 60, every: 120, lasts: 1200, size: 4, ink: "lemon" },
  ],

  // Along the gorge, he beside her, the trestle on fire behind them. MOVES: the fire, her smoke going away behind her, both wings of his coat, his horse's forelock, the dust they raise. STANDS: she and he, the horse, the engine that comes at us, the two riders far off, the rocks.
  "panel/act3_open": [
    { kind: "lick", in: { at: [[514, -20], [790, -20], [806, 60], [870, 104], [940, 170], [956, 240], [948, 258], [905, 254], [874, 246], [860, 222], [796, 170], [706, 114], [640, 108], [540, 108], [518, 100], [512, 60]], soft: 12 }, by: 16, size: 110, speed: 70 },
    { kind: "lick", in: { at: [[1286, 306], [1286, 284], [1350, 236], [1480, 212], [1600, 214], [1656, 178], [1700, 178], [1700, 250], [1640, 262], [1530, 262], [1450, 275], [1380, 290], [1300, 312]], soft: 9 }, by: 12, size: 34, speed: 105 },
    { kind: "lick", in: { at: [[1530, 338], [1545, 302], [1600, 282], [1636, 268], [1675, 250], [1672, 296], [1600, 316]], soft: 7 }, by: 9, size: 28, speed: 95 },
    { kind: "lick", in: { at: [[1326, 200], [1326, 156], [1376, 152], [1386, 200], [1350, 206]], soft: 9 }, by: 9, size: 28, speed: 90 },
    { kind: "lick", in: { at: [[1284, 268], [1286, 218], [1308, 192], [1326, 240], [1304, 264]], soft: 8 }, by: 9, size: 28, speed: 90 },
    { kind: "lick", in: { at: [[856, 432], [880, 412], [905, 436], [925, 478], [924, 502], [870, 470]], soft: 8 }, by: 9, size: 28, speed: 90 },
    { kind: "light", in: { at: [[1290, 300], [1400, 230], [1560, 210], [1690, 160], [1690, 320], [1530, 340]], soft: 40 }, more: 0.1, less: 0.24, like: "fire", beat: 0.7 },
    { kind: "lick", in: { at: [[540, 826], [620, 782], [760, 768], [850, 706], [960, 700], [984, 790], [978, 870], [900, 850], [840, 790], [700, 812]], soft: 18 }, by: 13, size: 74, speed: 80 },
    { kind: "lick", in: { at: [[1092, 860], [1190, 800], [1236, 724], [1318, 730], [1312, 800], [1230, 884], [1092, 902]], soft: 16 }, by: 13, size: 74, speed: 80 },
    { kind: "cut", of: { at: OPEN_COAT, soft: 1.5 }, behind: "round", goes: { how: "bend", root: [975, 330], tip: [742, 445], by: [3, 13], beat: { every: 1700 }, lag: 0.35 } },
    { kind: "cut", of: { at: OPEN_COAT_2, soft: 1.5 }, behind: "round", goes: { how: "bend", root: [1255, 330], tip: [1556, 440], by: [-4, 13], beat: { every: 1500, phase: 0.35 }, lag: 0.4 } },
    { kind: "sway", in: { at: [[1008, 246], [1060, 222], [1130, 240], [1168, 292], [1110, 282], [1064, 270], [1014, 284]], soft: 14 }, root: [1085, 296], tip: [1070, 232], by: [5, 2], beat: { every: 1100 }, lag: 0.3 },
  ],

  // All they own, up for sale, and one bidder. MOVES: her smoke, winding up from behind the hill, the steam under the cab, the tags on their strings, the auctioneer's tail, the grass. STANDS: every face, the vulture and his paddle, the chairs, the moon.
  "panel/a3_auction": [
    { kind: "run", spine: [[452, 216, 11], [446, 194, 15], [422, 181, 28], [403, 163, 42], [396, 138, 42], [372, 116, 42], [334, 107, 40], [296, 113, 42], [262, 100, 52], [238, 72, 60], [196, 50, 60], [140, 44, 62], [70, 44, 72], [-10, 30, 90], [-90, 10, 105]], in: { at: [[430, 213], [470, 211], [480, 150], [446, 60], [330, -40], [-20, -40], [-20, 112], [100, 122], [250, 160], [340, 165], [380, 210]], soft: 3 }, speed: 7, churn: 0.04, edge: 0.18, level: 1, seam: 0.2, from: [0.3, 0.85], fade: [0.05, 0] },
    { kind: "lick", in: { at: [[246, 566], [270, 534], [312, 514], [346, 512], [342, 540], [330, 560], [280, 574]], soft: 10 }, by: 9, size: 34, speed: 32 },
    { kind: "cut", of: { at: AUCTION_TAG, soft: 1.5 }, behind: "round", goes: { how: "swing", pivot: [381, 344], deg: 4, beat: { every: 1900, calm: 0.3 } } },
    { kind: "cut", of: { at: AUCTION_TAG_2, soft: 1.5 }, behind: "round", goes: { how: "swing", pivot: [789, 374], deg: 4, beat: { every: 2100, phase: 0.6, calm: 0.3 } } },
    { kind: "cut", of: { at: AUCTION_TAG_3, soft: 1.5 }, behind: "round", goes: { how: "swing", pivot: [1274, 402], deg: 4, beat: { every: 1800, phase: 0.3, calm: 0.3 } } },
    { kind: "cut", of: { at: AUCTION_TAG_4, soft: 1.5 }, behind: "round", goes: { how: "swing", pivot: [1520, 404], deg: 4, beat: { every: 2000, phase: 0.8, calm: 0.3 } } },
    { kind: "sway", in: { at: [[1229, 349], [1221, 345], [1207, 318], [1208, 291], [1201, 276], [1202, 249], [1197, 234], [1182, 210], [1183, 196], [1190, 190], [1196, 190], [1207, 198], [1228, 221], [1236, 236], [1237, 277], [1245, 286], [1253, 306], [1254, 313], [1252, 323], [1245, 335]], soft: 8 }, root: [1198, 200], tip: [1236, 340], by: [4.6, -0.8], beat: { every: 1500, calm: 0.35, spell: 3800 }, lag: 0.25 },
    { kind: "sway", in: { at: [[-20, 860], [60, 864], [66, 960], [-20, 960]], soft: 18 }, root: [20, 955], tip: [20, 870], by: [7, 1], beat: { every: 2600, calm: 0.25 }, lag: 0.15 },
    { kind: "sway", in: { at: [[1600, 780], [1690, 780], [1690, 900], [1610, 900]], soft: 22 }, root: [1645, 910], tip: [1645, 795], by: [8, 1], beat: { every: 2400, phase: 0.5, calm: 0.25 }, lag: 0.15 },
  ],

  // Where the line goes on, up to the moon. MOVES: her smoke, both oxen's tails and her headlamp. STANDS: the moon and the hoof print on it, the oxen, the line.
  "panel/a3_moon": [
    { kind: "lick", in: { at: [[196, 420], [190, 360], [280, 330], [120, 290], [90, 240], [150, 200], [-20, 190], [-20, 60], [240, 100], [300, 180], [300, 214], [400, 230], [440, 300], [420, 360], [340, 390], [320, 424]], soft: 20 }, by: 17, size: 96, speed: 40 },
    { kind: "light", in: { at: round([176, 563], 28, 34), soft: 12 }, more: 0.06, less: 0.14, like: "lamp" },
    { kind: "sway", in: { at: [[768, 640], [796, 632], [802, 650], [796, 680], [776, 706], [756, 710], [756, 676]], soft: 9 }, root: [796, 600], tip: [764, 700], by: [-4.2, 1], beat: { every: 1500, calm: 0.35, spell: 4200 }, lag: 0.2 },
    { kind: "sway", in: { at: [[946, 648], [958, 632], [972, 640], [970, 672], [960, 694], [944, 694]], soft: 8 }, root: [968, 596], tip: [952, 692], by: [3.8, 0.5], beat: { every: 1700, phase: 0.5, calm: 0.35, spell: 5000 }, lag: 0.2 },
  ],

  // A sermon, and a plate that goes round. MOVES: her smoke, the lamps in the tent, the cloth over its door and the curtain, his coat's tail, tufts of grass. STANDS: the preacher and his finger, every sheep, the plate, she.
  "panel/a3_tent": [
    { kind: "run", spine: [[480, 218, 6], [474, 198, 11], [465, 176, 22], [450, 152, 30], [450, 124, 38], [438, 98, 45], [404, 82, 54], [352, 74, 76], [296, 60, 78], [230, 46, 78], [156, 28, 72], [80, 8, 78], [-20, -20, 88]], in: { at: [[440, 226], [500, 226], [510, 120], [460, 20], [380, -20], [-20, -20], [-20, 82], [120, 104], [280, 128], [380, 142], [414, 176]], soft: 3 }, speed: 7, churn: 0.04, edge: 0.18, level: 1, seam: 0.2, from: [0.42, 0.92], fade: [0.05, 0] },
    { kind: "light", in: { at: round([1112, 340], 42, 30), soft: 18 }, more: 0.05, less: 0.12, like: "lamp" },
    { kind: "light", in: { at: round([1312, 348], 42, 30), soft: 18 }, more: 0.05, less: 0.12, like: "lamp" },
    { kind: "light", in: { at: round([978, 408], 32, 24), soft: 16 }, more: 0.05, less: 0.12, like: "lamp" },
    { kind: "sway", in: { at: [[940, 262], [1068, 236], [1250, 256], [1410, 236], [1420, 274], [1360, 278], [1180, 296], [1010, 296], [940, 308]], soft: 20 }, root: [1180, 220], tip: [1180, 290], by: [2, 5], beat: { every: 2700, calm: 0.1 }, lag: 0.3 },
    { kind: "sway", in: { at: [[1552, 600], [1660, 590], [1690, 700], [1690, 830], [1530, 830], [1540, 700]], soft: 34 }, root: [1580, 560], tip: [1590, 810], by: [9, 0], beat: { every: 3100, calm: 0.15 }, lag: 0.25 },
    { kind: "sway", in: { at: [[884, 500], [918, 500], [944, 606], [908, 600]], soft: 16 }, root: [884, 470], tip: [928, 600], by: [5, 2], beat: { every: 1600, calm: 0.25 }, lag: 0.2 },
    { kind: "sway", in: { at: [[506, 742], [566, 742], [570, 784], [502, 784]], soft: 14 }, root: [536, 786], tip: [536, 750], by: [5, 1], beat: { every: 2200, calm: 0.25 }, lag: 0.15 },
    { kind: "sway", in: { at: [[1040, 876], [1104, 876], [1110, 926], [1036, 926]], soft: 14 }, root: [1072, 928], tip: [1072, 884], by: [6, 1], beat: { every: 2500, phase: 0.5, calm: 0.25 }, lag: 0.15 },
  ],

  // Somebody waits at the crossing and lifts his hat. MOVES: her smoke, the lamp under her roof, the cloth tied to his scythe, his horse's tail and mane, the grass. STANDS: he and his hat, the horse that grazes, the gate, she.
  "panel/a3_wait": [
    { kind: "run", spine: [[572, 178, 12], [564, 154, 19], [532, 141, 22], [492, 127, 29], [452, 111, 39], [410, 101, 45], [360, 91, 46], [310, 80, 48], [262, 84, 45], [214, 72, 60], [166, 48, 82], [100, 34, 95], [20, 20, 102], [-80, 0, 112]], in: { at: [[584, 174], [572, 164], [548, 153], [400, 148], [200, 141], [140, 150], [-20, 150], [-20, -20], [260, -20], [440, 40], [590, 110]], soft: 2 }, speed: 7, churn: 0.04, edge: 0.18, level: 1, seam: 0.2, from: [0.4, 0.9], fade: [0.03, 0] },
    { kind: "cut", of: { at: WAIT_LAMP, soft: 1.5 }, behind: "round", goes: { how: "swing", pivot: [494, 214], deg: 3.6, beat: { every: 1900, calm: 0.25 } } },
    { kind: "light", in: { at: round([494, 268], 60, 60), soft: 44 }, more: 0.08, less: 0.2, like: "lamp" },
    { kind: "cut", of: { at: WAIT_CLOTH, soft: 1.5 }, behind: "round", goes: { how: "bend", root: [1178, 432], tip: [1176, 526], by: [9, -1], beat: { every: 2200, calm: 0.15 }, lag: 0.3 } },
    { kind: "sway", in: { at: [[1123, 659], [1112, 654], [1103, 636], [1100, 623], [1098, 591], [1099, 582], [1103, 577], [1112, 572], [1123, 570], [1129, 573], [1135, 580], [1140, 617], [1139, 637], [1131, 654]], soft: 8 }, root: [1122, 572], tip: [1122, 648], by: [4.6, 0], beat: { every: 1800, calm: 0.35, spell: 4200 }, lag: 0.2 },
    { kind: "sway", in: { at: [[818, 470], [862, 440], [902, 480], [880, 540], [838, 572], [812, 540]], soft: 16 }, root: [872, 430], tip: [846, 560], by: [5, 1], beat: { every: 2400, calm: 0.2 }, lag: 0.25 },
    { kind: "sway", in: { at: [[694, 622], [742, 618], [744, 688], [690, 688]], soft: 14 }, root: [728, 692], tip: [716, 628], by: [5, 1], beat: { every: 2100, calm: 0.25 }, lag: 0.15 },
    { kind: "sway", in: { at: [[-20, 770], [84, 776], [84, 838], [-20, 838]], soft: 18 }, root: [40, 846], tip: [40, 782], by: [7, 1], beat: { every: 2700, phase: 0.4, calm: 0.25 }, lag: 0.15 },
    { kind: "sway", in: { at: [[210, 846], [300, 846], [300, 890], [210, 880]], soft: 14 }, root: [250, 896], tip: [250, 852], by: [6, 1], beat: { every: 2300, phase: 0.7, calm: 0.25 }, lag: 0.15 },
    { kind: "sway", in: { at: [[1392, 860], [1494, 850], [1494, 940], [1392, 940]], soft: 18 }, root: [1440, 945], tip: [1440, 862], by: [7, 1], beat: { every: 2500, phase: 0.2, calm: 0.25 }, lag: 0.15 },
  ],

  // The field at the end of the line. MOVES: the clouds, the daisies, each by itself, the long blades in the corners. STANDS: the sun, the trees, the rails, the stone.
  "panel/last_field": [
    { kind: "run", spine: [[2560, 200, 150], [460, 200, 150]], in: { at: [[520, 70], [1720, 70], [1720, 330], [520, 340]], soft: 26 }, speed: 7, edge: 0.05, seam: 0.05 },
    { kind: "sway", in: { at: [[100, 740], [152, 748], [156, 836], [96, 836]], soft: 14 }, root: [148, 846], tip: [134, 762], by: [6, 1], beat: { every: 2100, calm: 0.2 }, lag: 0.15 },
    { kind: "sway", in: { at: [[154, 722], [212, 726], [196, 790], [178, 836], [152, 836]], soft: 14 }, root: [158, 846], tip: [180, 742], by: [7, 1], beat: { every: 2500, phase: 0.3, calm: 0.2 }, lag: 0.15 },
    { kind: "sway", in: { at: [[202, 772], [250, 776], [250, 830], [192, 836]], soft: 13 }, root: [180, 846], tip: [220, 786], by: [5, 1], beat: { every: 1900, phase: 0.6, calm: 0.2 }, lag: 0.15 },
    { kind: "sway", in: { at: [[950, 790], [1022, 790], [1030, 864], [940, 864]], soft: 15 }, root: [988, 868], tip: [986, 800], by: [7, 1], beat: { every: 2300, phase: 0.5, calm: 0.2 }, lag: 0.15 },
    { kind: "sway", in: { at: [[1448, 690], [1498, 696], [1500, 746], [1444, 746]], soft: 13 }, root: [1486, 752], tip: [1476, 706], by: [5, 1], beat: { every: 2000, phase: 0.2, calm: 0.2 }, lag: 0.15 },
    { kind: "sway", in: { at: [[1500, 664], [1556, 664], [1560, 744], [1500, 744]], soft: 14 }, root: [1512, 752], tip: [1526, 680], by: [6, 1], beat: { every: 2400, phase: 0.7, calm: 0.2 }, lag: 0.15 },
    { kind: "sway", in: { at: [[-20, 712], [90, 722], [110, 800], [-20, 830]], soft: 22 }, root: [0, 840], tip: [70, 740], by: [6, 7], beat: { every: 3000, calm: 0.2 }, lag: 0.2 },
    { kind: "sway", in: { at: [[1530, 770], [1690, 760], [1690, 960], [1520, 960]], soft: 30 }, root: [1610, 965], tip: [1620, 780], by: [11, 1], beat: { every: 2800, phase: 0.5, calm: 0.2 }, lag: 0.2 },
  ],
};
