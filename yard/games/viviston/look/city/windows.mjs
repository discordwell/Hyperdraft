// node look/city/windows.mjs, from the game's folder: finds the windows in the three pictures of Viviston (look/art/city-*.webp, needs ffmpeg) and writes windows.ts: for each of the forty lights the windows that are its own, its great one first, the same quarter of the city in every picture (asked for so, 2026-12-24).
import { execFileSync } from 'node:child_process'; import { writeFileSync } from 'node:fs';

/** By the number of the light: where its great window is painted near by and from the middle, more that are certainly its own, and where its one light hangs from far off, where no windows are painted. In the dots of each picture. All other windows go to the quarter whose great one is nearest. */
const LIGHTS = {
  // Each of the great ones has one large window and no more, for with few left they are counted. The harbour, the top of the tallest tower, and the four others: along the lowest ring to the left and to the right of the gate, and on the highest ring in the middle and to the right.
  0: [[[827, 748]], [[870, 786]], [760, 762]],
  26: [[[686, 44]], [[824, 57]], [706, 291]],
  38: [[[369, 808]], [[379, 810]], [470, 788]],
  28: [[[1301, 807]], [[1361, 808]], [985, 789]],
  34: [[[892, 315]], [[925, 476]], [800, 576]],
  12: [[[1427, 391]], [[1203, 466]], [1000, 562]],
  // The rest of the tallest tower.
  1: [[[590, 80]], [[709, 92]], [668, 324]], 2: [[[676, 105]], [[792, 131]], [744, 327]], 3: [[[538, 162]], [[728, 191], [630, 180]], [630, 369]], 4: [[[687, 185]], [[833, 221]], [728, 376]],
  // The tower on the left.
  5: [[[280, 171]], [[273, 260]], [402, 424]], 6: [[[307, 206]], [[322, 303]], [434, 447]], 7: [[[230, 251]], [[269, 339]], [382, 474]],
  // The small one behind.
  8: [[[831, 218], [856, 242]], [[935, 320], [966, 345]], [814, 468]], 9: [[[808, 258]], [[920, 367]], [806, 487]],
  // The second tallest.
  10: [[[1090, 135]], [[1180, 224]], [968, 397]], 11: [[[1162, 159]], [[1250, 259]], [1000, 420]], 13: [[[1054, 192]], [[1162, 297]], [934, 446]], 14: [[[1157, 214]], [[1247, 324]], [985, 454]],
  // The one on the right.
  15: [[[1451, 213]], [[1525, 313]], [1160, 465]], 16: [[[1407, 232]], [[1498, 338]], [1134, 484]], 17: [[[1464, 257]], [[1535, 371]], [1180, 497]], 18: [[[1440, 315], [1499, 307]], [[1503, 421], [1552, 421]], [1167, 524]],
  // The one in front.
  19: [[[1289, 287], [1253, 316]], [[1396, 492], [1357, 515]], [1060, 612]],
  // The highest ring.
  20: [[[237, 390]], [[420, 454]], [468, 562]], 21: [[[505, 328]], [[520, 464]], [530, 574]], 22: [[[1155, 335]], [[1091, 471]], [905, 571]],
  // The middle one: near by one sees it from below, and only its houses.
  23: [[[152, 527], [118, 534]], [[273, 598], [163, 576]], [345, 652]], 24: [[[409, 455], [448, 451]], [[421, 613]], [462, 661]], 25: [[[747, 419], [715, 421]], [[613, 623]], [600, 662]], 27: [[[982, 425], [1008, 427]], [[991, 562], [971, 561]], [850, 618]], 29: [[[1081, 434]], [[1222, 626]], [955, 662]], 30: [[[1301, 456], [1256, 450]], [[1430, 620]], [1118, 655]], 31: [[[1486, 507]], [[1535, 611], [1623, 598]], [1208, 645]],
  // The lowest.
  32: [[[97, 847]], [[98, 752]], [258, 750]], 33: [[[199, 828]], [[214, 783]], [345, 775]], 35: [[[299, 652], [213, 652], [165, 656], [354, 572], [472, 667]], [[348, 733], [316, 731]], [420, 722]], 36: [[[1471, 827]], [[1569, 779], [1468, 796]], [1140, 776]], 37: [[[1571, 847]], [[1680, 753]], [1280, 746]], 39: [[[1452, 643], [1393, 646], [1517, 643], [1209, 612], [1170, 609]], [[1350, 744], [1321, 744]], [1150, 722]],
};
const OF = 40, GREAT = [0, 26, 38, 28, 34, 12];
/** The small lights: how far they are from each other at least, and how many a quarter has at most. */
const SPARK = { apart: { near: 13, middle: 11, far: 13 }, most: { near: 13, middle: 12, far: 5 } };

const all = {}, sparks = {}, boxes = {};
['near', 'middle', 'far'].forEach((near, column) => {
  const src = `look/art/city-${near}.webp`, [W, H] = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', src]).toString().trim().split(',').map(Number);
  const px = execFileSync('ffmpeg', ['-loglevel', 'error', '-i', src, '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'], { maxBuffer: 1 << 28 }), at = (i) => px.subarray(i * 4, i * 4 + 4), light = ([r, g, b]) => 0.3 * r + 0.59 * g + 0.11 * b;
  let [x0, y0, x1, y1] = [W, H, 0, 0]; for (let i = 0; i < W * H; i++) if (at(i)[3] > 128) { const x = i % W, y = (i / W) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const wide = x1 - x0 + 1, unit = 1000 / wide; boxes[near] = [x0, y0, wide, y1 - y0 + 1];
  // Patches of near-black plum with the pink of a wall round them.
  const hole = new Uint8Array(W * H).map((_, i) => { const p = at(i); return Number(p[3] > 200 && light(p) < 62 && p[2] > p[1] + 6 && p[0] > p[1] + 10); }), seen = new Uint8Array(W * H), found = [];
  for (let s = 0; s < W * H; s++) {
    if (!hole[s] || seen[s]) continue;
    const stack = [s]; seen[s] = 1; let n = 0, sx = 0, sy = 0, xx = 0, yy = 0, xy = 0;
    while (stack.length) { const i = stack.pop(), x = i % W, y = (i / W) | 0; n++; sx += x; sy += y; xx += x * x; yy += y * y; xy += x * y; for (const j of [i - 1, i + 1, i - W, i + W]) if (hole[j] && !seen[j]) { seen[j] = 1; stack.push(j); } }
    if (n < 14) continue;
    const x = sx / n, y = sy / n, a = xx / n - x * x, c = yy / n - y * y, b = xy / n - x * y, m = (a + c) / 2, d = Math.hypot((a - c) / 2, b), rx = 2 * Math.sqrt(m + d), ry = 2 * Math.sqrt(Math.max(0.1, m - d)), turn = Math.atan2(2 * b, a - c) / 2;
    let wall = 0; for (let k = 0; k < 24; k++) { const q = (k * Math.PI) / 12, [u, v] = [Math.cos(q) * (rx + 4), Math.sin(q) * (ry + 4)], p = at(Math.round(y + u * Math.sin(turn) + v * Math.cos(turn)) * W + Math.round(x + u * Math.cos(turn) - v * Math.sin(turn))); if (p[0] > p[1] + 22 && light(p) > 74) wall++; }
    found.push({ x, y, rx, ry, turn, n, wall: wall / 24, fill: n / (Math.PI * rx * ry) });
  }
  const mine = Array.from({ length: OF }, () => []), taken = new Set(), key = ({ x, y, rx, ry, turn }) => [(x - x0) * unit, (y - y0) * unit, rx * unit, ry * unit].map((v) => Math.round(v * 10)).concat(Math.round((turn * 180) / Math.PI));
  for (let q = 0; q < OF; q++) {
    if (near === 'far') { const [x, y] = LIGHTS[q][2], [rx, ry] = q === 0 ? [76, 61] : [6, 3.6]; mine[q].push({ x, y, rx, ry, turn: 0 }); continue; }
    for (const [x, y] of LIGHTS[q][column]) { const best = found.reduce((a, b) => (Math.hypot(b.x - x, b.y - y) < Math.hypot(a.x - x, a.y - y) ? b : a)); if (Math.hypot(best.x - x, best.y - y) > 5 || taken.has(best)) throw new Error(`${near}: no window of its own for light ${q} at ${x}, ${y}`); taken.add(best); mine[q].push(best); }
  }
  const nearest = (x, y) => { let best = 1, far = Infinity; for (let q = 1; q < OF; q++) { const c = mine[q][0], d = Math.hypot(c.x - x, (c.y - y) * 1.5); if (d < far) [best, far] = [q, d]; } return [best, far * unit]; };
  let left = 0; if (near !== 'far') for (const f of found) { if (taken.has(f)) continue; if (f.wall < 0.6 || f.fill < 0.72 || f.rx * unit > 14 || f.rx > 4 * f.ry) { left++; continue; } const q = nearest(f.x, f.y)[0]; if (GREAT.includes(q) && f.rx * unit > 8) { left++; continue; } mine[q].push(f); }
  // The small lights among the trees and at the houses: from the painted green, and from far off, where there is none, on the rings and discs.
  const small = Array.from({ length: OF }, () => []), put = []; let r = 7; const dice = () => (r = (r * 48271) % 2147483647) / 2147483647;
  for (let k = 0; k < 400000; k++) {
    const x = (x0 + dice() * wide) | 0, y = (y0 + dice() * boxes[near][3]) | 0, p = at(y * W + x); if (p[3] < 250) continue;
    const l = light(p); if (near === 'far' ? l < 58 || l > 96 : !(p[1] > p[2] + 6 && p[0] - p[1] < 16 && l > 34)) continue;
    const u = [(x - x0) * unit, (y - y0) * unit]; if (put.some(([a, b]) => Math.hypot(a - u[0], (b - u[1]) * 1.4) < SPARK.apart[near])) continue;
    const [q, far] = nearest(x, y); if (small[q].length >= SPARK.most[near] || far > 120) continue; put.push(u); small[q].push(...[]); small[q].push(u.map((v) => Math.round(v * 10)));
  }
  all[near] = mine.map((of) => of.flatMap(key)); sparks[near] = small.map((of) => of.flat());
  console.log(near, boxes[near], 'windows', mine.flat().length, 'left out', left, 'sparks', put.length);
});
const rows = (of) => Object.entries(of).map(([near, q]) => `  ${near}: [\n${q.map((one) => `    [${one.join(',')}],`).join('\n')}\n  ],`).join('\n');
writeFileSync('look/city/windows.ts', `// Made by windows.mjs out of the three pictures of the city. In tenths, in a city 1000 wide.\nimport type { Nearness } from '../../client/berths.ts';\n\n/** Where the city is in its picture: left, top, width, height, in dots. */\nexport const BOXES: Readonly<Record<Nearness, readonly [x: number, y: number, w: number, h: number]>> = ${JSON.stringify(boxes)};\n/** For each light the windows that are its own, its great one first: middle, half axes, turn in degrees. */\nexport const WINDOWS: Readonly<Record<Nearness, readonly (readonly number[])[]>> = {\n${rows(all)}\n};\n/** And the small lights among the trees and houses round it: x, y. */\nexport const SPARKS: Readonly<Record<Nearness, readonly (readonly number[])[]>> = {\n${rows(sparks)}\n};\n`);
