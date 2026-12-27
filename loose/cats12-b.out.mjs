var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// src/table/games/cats/layout.ts
function layoutOf(width, height) {
  const phone = width < 700;
  const s = phone ? width / 390 : Math.min(width / 1728, height / 894);
  const plain = phone ? small(height / s) : large(width / s, height / s);
  const at4 = scaled(plain, s), { high, hand } = at4.marks;
  return { ...at4, marks: { ...at4.marks, high: Math.max(LEAST, high), hand: Math.max(LEAST, hand) }, s };
}
function large(W, H) {
  const x0 = (W - 1728) / 2, more = H - 894, floor = 470 + more * 0.45, lap = 706 + more;
  const X = (x) => x + x0;
  return {
    phone: false,
    W,
    H,
    k: 1,
    paper: 1,
    floor,
    skirt: 24,
    vx: X(640),
    vy: 150,
    win: { x: X(118), y: 24, w: 1030, h: 392 + more * 0.45 },
    sill: { x: X(92), y: 412 + more * 0.45, w: 1082, h: 26 },
    opp: { x: X(196), y: 30, w: 874, h: 262, floor: 150 },
    hedge: { y: 290, h: 40 },
    curtains: [{ x: X(62), y: 6, w: 84, h: 438 + more * 0.45 }, { x: X(1120), y: 6, w: 84, h: 438 + more * 0.45 }],
    plant: [X(1700), floor + 34, 0.94],
    you: {
      couch: { x: X(1196), y: 688 + more * 0.8, w: 506 },
      beam: [[X(478), floor], [X(860), floor], [X(1130), 700 + more * 0.8], [X(560), 700 + more * 0.8]],
      beamFrom: 0.36,
      bowl: { x: X(236), y: 640 + more * 0.7, w: 176 },
      head: { x: X(1322), y: 232 + more * 0.3, u: 1.32 },
      shelf: { x: X(1322), y: 232 + more * 0.3, w: 226 },
      score: { x: X(1508), y: 176 + more * 0.3, h: 104 },
      next: [X(1435), 124 + more * 0.3],
      rule: { x: X(1452), y: 262 + more * 0.3, w: 236, h: 84 },
      signs: { couch: { x: X(1449), y: 652 + more * 0.8 }, sunbeam: { x: X(500), y: 440 + more * 0.45 }, bowl: { x: X(236), y: 616 + more * 0.7 } },
      sign: 44,
      touch: {
        couch: { x: X(1180), y: 424 + more * 0.7, w: 536, h: 274 + more * 0.1 },
        sunbeam: { x: X(470), y: floor + 4, w: 690, h: 226 + more * 0.35 },
        bowl: { x: X(8), y: floor + 4, w: 452, h: 226 + more * 0.35 }
      },
      u: 1.16
    },
    foe: {
      couch: { x: X(210), y: 250, w: 306 },
      beam: [[X(556), 150], [X(716), 150], [X(800), 266], [X(552), 266]],
      beamFrom: 0.36,
      bowl: { x: X(938), y: 232, w: 104 },
      head: { x: X(572), y: 104, u: 0.62 },
      shelf: { x: X(572), y: 104, w: 108 },
      score: { x: X(664), y: 78, h: 56 },
      next: [X(664), 123],
      rule: { x: X(812), y: 42, w: 236, h: 60 },
      signs: { couch: { x: X(363), y: 236 }, sunbeam: { x: X(774), y: 147 }, bowl: { x: X(938), y: 216 } },
      sign: 32,
      touch: {
        couch: { x: X(206), y: 98, w: 304, h: 160 },
        sunbeam: { x: X(526), y: 146, w: 288, h: 128 },
        bowl: { x: X(816), y: 146, w: 248, h: 128 }
      },
      u: 0.6
    },
    lap: { y: lap, amp: 20, mid: X(864), len: 420, folds: [[X(290), 90, 0.3], [X(1390), 110, 0.3], [X(820), 60, 0.14]], stitch: [10.8, 8.4] },
    hand: { x: X(250), y: lap - 6, w: 1110, h: H - lap + 6, base: H - 66, u: 1.3, step: 208 },
    ears: { x: X(633), y: 298, w: 700, u: 0.56 },
    stand: { foe: { x: X(262), y: 428 + more * 0.45 }, you: { x: X(1004), y: 428 + more * 0.45 } },
    standU: 1.42,
    stake: { x: X(538), y: 304 + more * 0.3, w: 190, h: 118 },
    marks: { foe: { x: X(262), y: 466 + more * 0.45 }, you: { x: X(1004), y: 466 + more * 0.45 }, high: 46, wide: 190, hand: 46 },
    rivals: { open: { x: X(158), y: 290 + more * 0.45, w: 366, h: 126 }, covered: { x: X(368), y: 290 + more * 0.45, w: 196, h: 126 } },
    tag: 25,
    basket: { x: X(118), y: H - 18, w: 158 },
    tools: { x: X(1388), y: H - 138, w: 316, h: 126 }
  };
}
function small(H) {
  const W = 390, more = H - 800, top = Math.min(0, more) * 0.3, room = more - top;
  const headU = Math.min(0.62, (90 + room * 0.3) / 114);
  const sill = 262 + top, floor = 352 + top + room * 0.2, lap = 598 + more;
  return {
    phone: true,
    W,
    H,
    k: 0.5,
    paper: 0.52,
    floor,
    skirt: 11,
    vx: 190,
    vy: 150 + top,
    win: { x: 10, y: 4, w: 370, h: sill - 8 },
    sill: { x: 2, y: sill - 6, w: 386, h: 15 },
    opp: { x: 22, y: 7, w: 346, h: 139, floor: 78 },
    hedge: { y: 144, h: 22 },
    curtains: [{ x: 0, y: 0, w: 17, h: sill + 10 }, { x: 373, y: 0, w: 17, h: sill + 10 }],
    plant: null,
    you: {
      couch: { x: 152, y: 452 + top + room * 0.5, w: 232 },
      beam: [[134, floor], [262, floor], [384, 590 + more], [196, 590 + more]],
      beamFrom: 0.56,
      bowl: { x: 83, y: 552 + top + room * 0.8, w: 84 },
      head: { x: 40, y: 396 + top + room * 0.3, u: headU },
      // on a short phone smaller: its ears stay clear of the signs under their cat (`marks`)
      shelf: { x: 40, y: 396 + top + room * 0.3, w: 70 },
      score: { x: 109, y: 372 + top + room * 0.3, h: 42 },
      next: [80, 351 + top + room * 0.3],
      rule: { x: 6, y: 404 + top + room * 0.3, w: 140, h: 40 },
      signs: { couch: { x: 268, y: 441 + top + room * 0.5 }, sunbeam: { x: 371, y: 467 + top + room * 0.5 + Math.min(0, more) * 0.17 }, bowl: { x: 83, y: 541 + top + room * 0.8 } },
      sign: 25,
      touch: {
        couch: { x: 148, y: 326 + top + room * 0.4, w: 240, h: 132 },
        sunbeam: { x: 158, y: 460 + top + room * 0.5, w: 230, h: 136 + room * 0.4 },
        bowl: { x: 0, y: 460 + top + room * 0.5, w: 156, h: 136 + room * 0.4 }
      },
      u: 0.66
    },
    foe: {
      couch: { x: 28, y: 134, w: 126 },
      beam: [[166, 78], [222, 78], [262, 142], [164, 142]],
      beamFrom: 0.36,
      bowl: { x: 316, y: 123, w: 56 },
      head: { x: 166, y: 54, u: 0.42 },
      shelf: { x: 166, y: 54, w: 50 },
      score: { x: 208, y: 38, h: 33 },
      next: [126, 38],
      rule: { x: 266, y: 14, w: 99, h: 42 },
      signs: { couch: { x: 91 + Math.min(32, -top * 0.7), y: 127 }, sunbeam: { x: 251, y: 72 }, bowl: { x: 316, y: 115 } },
      sign: 19,
      touch: {
        couch: { x: 24, y: 62, w: 132, h: 82 },
        sunbeam: { x: 158, y: 76, w: 104, h: 68 },
        bowl: { x: 264, y: 76, w: 104, h: 68 }
      },
      u: 0.36
    },
    lap: { y: lap, amp: 6, mid: 195, len: 62, folds: [[96, 40, 0.3], [300, 44, 0.3]], stitch: [6.2, 5] },
    hand: { x: 0, y: lap - 4, w: 390, h: 148, base: lap + 96, u: 0.84, step: 78 },
    ears: { x: 195, y: 162, w: 210, u: 0.36 },
    stand: { foe: { x: 58, y: sill }, you: { x: 330, y: sill } },
    standU: 0.92,
    stake: { x: 112, y: 172 + top * 0.6, w: 166, h: 86 + top * 0.4 },
    marks: { foe: { x: 60, y: sill + 27 }, you: { x: 330, y: sill + 27 }, high: 32, wide: 112, hand: 30 },
    rivals: { open: { x: 16, y: sill - 98, w: 122, h: 92 }, covered: { x: 4, y: sill + 12, w: 188, h: Math.min(48, 122 + room * 0.3 - 114 * headU) } },
    // over the ears of your head of the house
    tag: 15,
    basket: { x: 44, y: H - 8, w: 68 },
    tools: { x: 92, y: H - 52, w: 292, h: 46 }
  };
}
function seats(at4, place, ids, keys, sick = false) {
  const n = ids.length, pose = (id, i) => poseAt(keys(id), place, i);
  if (place === "couch") {
    const { x: x2, y: y2, w: w2 } = at4.couch, q = w2 / 506;
    const front = n <= 4 ? n : Math.ceil(n / 2), wide = 372 * q;
    return ids.map((id, i) => {
      const back = i >= front, row = back ? n - front : front, j = back ? i - front : i;
      const u2 = at4.u * (back ? 0.78 : row <= 3 ? 1 : Math.max(0.62, 3.4 / row));
      const step = wide / Math.max(row, 2);
      return {
        x: x2 + w2 / 2 + (j - (row - 1) / 2) * step,
        y: back ? y2 - 226 * q : y2 - 92 * q,
        u: u2,
        flip: j % 2 === 1,
        pose: back ? j % 2 ? "loaf" : "curl" : pose(id, i)
      };
    });
  }
  if (place === "sunbeam") {
    const [a, b, c, d] = at4.beam;
    const rows = n <= 2 ? 1 : n <= 6 ? 2 : n <= 12 ? 3 : 4, per = Math.ceil(n / rows);
    const u2 = at4.u * [1, 0.98, 0.9, 0.74, 0.6][rows] * (per > 3 ? 3 / per : 1);
    return ids.map((id, i) => {
      const r = Math.floor(i / per), row = Math.min(per, n - r * per), j = i - r * per;
      const t = rows === 1 ? 0.76 : mixed(at4.beamFrom, 0.97, r / (rows - 1));
      const left = mixed(a[0], d[0], t), right = mixed(b[0], c[0], t), y2 = mixed(a[1], c[1], t), w2 = right - left;
      const spread = Math.min(1, 0.34 * row);
      return { x: left + w2 / 2 + (j - (row - 1) / 2) * (w2 * spread / Math.max(1, row - 0.35)) + (r % 2 ? w2 * 0.05 : 0), y: y2, u: u2, flip: j % 2 === 1, pose: pose(id, i) };
    });
  }
  const { x, y, w } = at4.bowl, u = at4.u * (n <= 4 ? 0.86 : n <= 7 ? 0.74 : 0.6);
  const ring = [
    [-0.86, 0.12, "eat", false],
    [0.86, 0.12, "eat", true],
    [-0.42, -0.3, "eatfront", false],
    [0.42, -0.3, "eatfront", true],
    [-0.36, 0.34, "eat", false],
    [0.42, 0.36, "eat", true],
    [-1.15, -0.22, "eat", false],
    [1.15, -0.22, "eat", true],
    [0, -0.36, "eatfront", false],
    [-1.08, 0.42, "loaf", false],
    [1.08, 0.42, "loaf", true]
  ];
  return ids.map((id, i) => {
    const [dx, dy, p, flip] = ring[i % ring.length], out = 1 + Math.floor(i / ring.length) * 0.3;
    return { x: x + dx * w * out, y: y + dy * w * 0.62, u, flip, pose: sick ? ["belly", "sprawl", "curl"][(sum(keys(id)) + i) % 3] : p };
  });
}
var scaled, LEAST, edgeAt, LYING, sum, mixed, poseAt;
var init_layout = __esm({
  "src/table/games/cats/layout.ts"() {
    "use strict";
    scaled = (v, s, key = "") => typeof v === "number" ? ["u", "standU", "k", "paper", "beamFrom"].includes(key) ? v : v * s : Array.isArray(v) ? v.map((x) => scaled(x, s, key)) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, scaled(x, s, k)])) : v;
    LEAST = 24;
    edgeAt = (lap, x) => lap.y + lap.amp * Math.cos((x - lap.mid) / lap.len);
    LYING = {
      couch: ["loaf", "curl", "sprawl", "sit"],
      sunbeam: ["belly", "stretch", "curl", "sprawl", "loaf"],
      bowl: ["eat"]
    };
    sum = (id) => [...id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7);
    mixed = (a, b, t) => a + (b - a) * t;
    poseAt = (key, place, i) => LYING[place][(sum(key) + (place === "couch" ? i : 0)) % LYING[place].length];
  }
});

// src/table/games/cats/paint/coats.ts
var CREAM, INK, COATS, coatOf;
var init_coats = __esm({
  "src/table/games/cats/paint/coats.ts"() {
    "use strict";
    CREAM = "#f7efe0";
    INK = "#2a2236";
    COATS = {
      // Sleek
      bartholomew: { coat: "#efe0c8", points: "#4a3633", eye: "#4aa3e6", w: 0.96, h: 1.05 },
      brigadier: { coat: "#6d7684", stripe: "#434a59", face: "muzzle", light: "#e9e5dc", bib: "#e9e5dc", eye: "#e8b84a", w: 0.98, h: 1.06, whisk: 1.9, lid: 0.25, wear: "beret" },
      landlord: { coat: "#3a3431", bib: "#efe2c8", face: "muzzle", light: "#efe2c8", eye: "#d8a53a", w: 1.12, lid: 0.4, nose: "#b7776c", wear: "tophat" },
      whiskers: { coat: "#2a2935", bib: CREAM, socks: CREAM, face: "blaze", eye: "#d6dc52", w: 0.95, whisk: 1.7, nose: "#e58f92", wear: "bowtie" },
      primadonna: { coat: "#f1e4e2", points: "#a5647a", eye: "#7a5fc0", w: 0.93, h: 1.05, lid: 0.3, nose: "#c9566f", wear: "boa" },
      duchess: { coat: "#7688a8", eye: "#a5dc5e", w: 0.92, h: 1.03, wear: "gem", nose: "#56607c", lid: 0.25 },
      mittens: { coat: "#5f7f86", socks: CREAM, bib: CREAM, face: "muzzle", light: CREAM, eye: "#f0cf5a", w: 0.93, wear: "scarf" },
      crumpet: { coat: "#e6bd80", spots: "#a66c36", face: "muzzle", light: "#fbecd2", belly: "#fbecd2", eye: "#6faa62" },
      tufts: { coat: "#c3a27c", spots: "#6e4f3a", face: "muzzle", light: "#f3e4c8", bib: "#f3e4c8", eye: "#e2b13a", fur: 0.3, tips: 9, lid: 0.15 },
      tabitha: { coat: "#b2906c", stripe: "#5c4436", belly: "#ead3b2", face: "muzzle", light: "#ead3b2", eye: "#8fbf52" },
      // Fluffy
      pomf: { coat: "#f4efe9", eye: "#4c9bd6", fur: 1.25, w: 1.12, hs: 1.06, nose: "#e79a9a", wear: "crown" },
      snuggles: { coat: "#a3a5ad", stripe: "#4d4e5e", face: "muzzle", light: "#ecebe8", bib: "#ecebe8", eye: "#e2ab3a", fur: 0.8, w: 1.1, chevrons: "#f3cf5a" },
      biscuit: { coat: "#ebb866", shade: "#c98438", face: "muzzle", light: "#fdf0d6", bib: "#fdf0d6", eye: "#6d8c3c", fur: 1, w: 1.08, round: true },
      ottoman: { coat: "#a8566a", shade: "#6d2f4d", face: "muzzle", light: "#f1d8c8", eye: "#e8c05a", fur: 0.7, w: 1.34, h: 0.94, lid: 0.45, round: true, wear: "fez" },
      pillow: { coat: "#f1dcbd", shade: "#d9a877", eye: "#5fa6c9", fur: 1.15, w: 1.1, hs: 1.05, lid: 0.5, round: true, wear: "bow" },
      loafington: { coat: "#e3b173", toast: "#94521f", face: "muzzle", light: "#fbeacb", eye: "#5b7f9c", fur: 0.45, w: 1.16, h: 0.98, lid: 0.35, round: true, wear: "monocle" },
      cinnamon: { coat: "#dfa265", swirl: "#93501f", face: "muzzle", light: "#fbeed8", eye: "#7a9a45", fur: 0.75, round: true },
      doctor: { coat: "#eef0f2", shade: "#a9b9c9", eye: "#4f9a8a", fur: 0.9, w: 1.05, lid: 0.55, nose: "#d58f95", wear: "mirror" },
      marshmallow: { coat: "#f8e9dc", toast: "#b9784a", eye: "#8a6a3c", fur: 1.05, w: 1.12, hs: 1.04, nose: "#d98d86", round: true },
      toby: { coat: "#7f8598", bib: CREAM, belly: CREAM, socks: CREAM, face: "blaze", eye: "#e8b23c", fur: 0.5, w: 1.34, h: 1.06, hs: 1, round: true },
      // Scrappy
      carnage: { coat: "#4b3440", stripe: "#231a26", eye: "#ff6b45", fur: 1.1, w: 1.15, torn: 2, scar: true, slit: true, angry: true, tooth: 2, tips: 5 },
      stranger: { coat: "#75796f", stripe: "#474a4a", eye: "#dcc64a", fur: 0.8, torn: 1, yowl: true },
      eclipse: { coat: "#1f1a2b", eye: "#ffc53d", slit: true, w: 1.02, torn: 1, nose: "#4a3a56", wear: "corona" },
      kevin: { coat: "#e98a3c", blots: [[CREAM, 4, 13]], face: "blaze", light: CREAM, socks: CREAM, eye: "#6fbf73", fur: 0.35, w: 1.08, torn: 1, yowl: true, startled: true },
      earl: { coat: "#8a6750", stripe: "#543a31", eye: "#b8c560", fur: 1, torn: 1, wear: "ruff", lid: 0.4 },
      eduardo: { coat: "#e9e2d2", blots: [["#8b8a8c", 3, 15]], eyepatch: "#8b8a8c", eye: "#b9bf4a", fur: 0.45, torn: 1, tooth: 1 },
      mayhem: { coat: "#3b2c30", blots: [["#cf7a36", 7, 9], ["#e8b36c", 4, 6]], eyepatch: "#cf7a36", eye: "#f1c23a", fur: 0.6, torn: 1, wear: "crown" },
      hairball: { coat: "#8c8a5c", shade: "#54573a", swirl: "#5f5f3c", eye: "#d98f4a", fur: 1.9, w: 1.12, torn: 1, lid: 0.3 },
      phantom: { coat: "#a9adc4", shade: "#6f7597", eye: "#f4f7ff", fur: 0.75, w: 0.92, torn: 2, slit: true, scar: true },
      garyjunior: { coat: "#a5937a", stripe: "#5e5145", face: "muzzle", light: "#e4d6bd", eye: "#a9cf5c", fur: 0.35, torn: 1, wink: true, size: 0.84, scar: true },
      // Sneaky
      unobserved: { coat: "#1b2140", spots: "#c9d8ff", eye: "#bfe3ff", slit: true, w: 0.95, nose: "#3d4675" },
      inkblot: { coat: "#f3efe8", blots: [["#25232f", 6, 12]], eyepatch: "#25232f", darktail: "#25232f", eye: "#e6c33a", slit: true },
      twin: { coat: "#2b2a3b", split: "#e6dfe9", eye: "#b98cf0", slit: true, w: 0.97, darktail: "#e6dfe9" },
      knives: { coat: "#8b91a0", stripe: "#24232e", slash: true, eye: "#f07b3c", slit: true, w: 0.92 },
      dinners: { coat: "#33323f", belly: CREAM, bib: CREAM, socks: CREAM, face: "muzzle", light: CREAM, eye: "#8fd06a", w: 1.2, round: true, slit: true, wear: "napkin" },
      pancake: { coat: "#34375c", eye: "#f2d95a", slit: true, w: 1.22, h: 0.9 },
      delilah: { coat: "#6a3030", blots: [["#c9682f", 6, 10], ["#2c1a22", 4, 9]], eye: "#5fe08a", slit: true, w: 0.93, lid: 0.35, nose: "#b0505c", wear: "heart" },
      burglar: { coat: "#b7b3bd", stripe: "#6d6878", mask: "#201d2b", eye: "#fff2b0", slit: true, w: 0.93, toes: CREAM, wear: "beanie" },
      whispertoes: { coat: "#282a3d", toes: CREAM, eye: "#9ff0b4", slit: true, w: 0.92, nose: "#4b4560" },
      shadowloaf: { coat: "#3a2350", shade: "#1c1030", eye: "#ff9ae0", slit: true, w: 1.14, h: 0.96, lid: 0.35, nose: "#6b4580" },
      // Heads of the house
      karen: { coat: "#f5eee2", blots: [["#d9813a", 4, 16], ["#2f2a35", 3, 14]], eyepatch: "#d9813a", eyepatch2: "#2f2a35", darktail: "#2f2a35", eye: "#92c05a", fur: 0.4, lid: 0.45, wear: "pearls" },
      reginald: { coat: "#c8bfce", shade: "#8d82a2", face: "muzzle", light: "#fbf5ec", eye: "#e09a3a", fur: 1.2, w: 1.16, hs: 1.08, lid: 0.3, round: true, wear: "monocle" },
      mayhem3: { coat: "#f3a657", stripe: "#cf6f2b", face: "muzzle", light: "#fff3dc", bib: "#fff3dc", socks: "#fff3dc", eye: "#4fb0a0", fur: 0.9, w: 0.98, hs: 1.12, size: 0.92, round: true, wear: "crown" },
      gary: { coat: "#97866f", stripe: "#4d4238", face: "muzzle", light: "#e2d3b8", bib: "#e2d3b8", eye: "#a9cf5c", fur: 0.4, w: 1.1, torn: 2, scar: true, wear: "patch" },
      greg: { coat: "#de8b42", stripe: "#b7612a", face: "muzzle", light: "#f8dcb4", bib: "#f8dcb4", eye: "#c9cf66", lid: 0.55, w: 1.08, fur: 0.2 },
      zoomies: { coat: "#7b8fae", stripe: "#46587a", face: "blaze", light: CREAM, socks: CREAM, eye: "#ffe14d", fur: 1.3, w: 0.95, startled: true, tips: 7 }
    };
    coatOf = (key) => COATS[key] ?? COATS.tabitha;
  }
});

// src/table/games/cats/paint/tools.ts
function rng(seed) {
  let a = typeof seed === "string" ? [...seed].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) : seed | 0;
  return () => {
    a = a + 1831565813 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function canvas(w, h) {
  const wide = Math.max(1, Math.ceil(w));
  const high = Math.max(1, Math.ceil(h));
  if (typeof document === "undefined") return new OffscreenCanvas(wide, high);
  const c = document.createElement("canvas");
  c.width = wide;
  c.height = high;
  return c;
}
function curve(p, closed = true, n = 7) {
  const out = [], N = p.length, at4 = (i) => closed ? p[(i + N) % N] : p[clamp(i, 0, N - 1)];
  for (let i = 0; i < (closed ? N : N - 1); i++) {
    const a = at4(i - 1), b = at4(i), c = at4(i + 1), d = at4(i + 2);
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      out.push(
        [0, 1].map(
          (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)
        )
      );
    }
  }
  if (!closed) out.push(p[N - 1]);
  return out;
}
function pathOf(poly, close = true) {
  const p = new Path2D();
  poly.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y));
  if (close) p.closePath();
  return p;
}
function resample(poly, step, closed = true) {
  const out = [];
  let rest = 0;
  const N = poly.length;
  for (let i = 0; i < (closed ? N : N - 1); i++) {
    const a = poly[i], b = poly[(i + 1) % N], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    let s = rest;
    for (; s < l; s += step) out.push([lerp(a[0], b[0], s / l), lerp(a[1], b[1], s / l)]);
    rest = s - l;
  }
  return out;
}
function furry(poly, amp, per, R, lean = 0.8, where = null) {
  if (amp < 0.05) return poly;
  const p = resample(poly, 0.7), sg = Math.sign(area(p)) || 1, N = p.length, out = [];
  let left = 0, len = 1, big = 1;
  for (let i = 0; i < N; i++) {
    if (left <= 0) {
      len = per * (0.55 + R() * 0.9);
      left = len;
      big = 0.35 + R() * 0.85;
    }
    const a = p[(i + N - 2) % N], b = p[(i + 2) % N], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l;
    const f = 1 - left / len, up = f < 0.72 ? (f / 0.72) ** 1.5 : (1 - f) / 0.28, k = amp * big * up * (where ? where(p[i][0], p[i][1]) : 1);
    out.push([p[i][0] + (ty * sg + tx * lean) * k, p[i][1] + (-tx * sg + ty * lean) * k]);
    left -= 0.7;
  }
  return out;
}
function limb(pts, w, n = 8) {
  const c = curve(pts, false, n), N = c.length, L = [], R = [], W = (t) => typeof w === "function" ? w(t) : lerp(w[0], w[1], t);
  let ang = 0;
  for (let i = 0; i < N; i++) {
    const a = c[Math.max(0, i - 1)], b = c[Math.min(N - 1, i + 1)];
    ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const r2 = W(i / (N - 1)) / 2;
    L.push([c[i][0] + Math.sin(ang) * r2, c[i][1] - Math.cos(ang) * r2]);
    R.push([c[i][0] - Math.sin(ang) * r2, c[i][1] + Math.cos(ang) * r2]);
  }
  const e = c[N - 1], r = W(1) / 2, cap = [];
  for (let k = 1; k < 8; k++) {
    const t = ang - Math.PI / 2 + Math.PI * k / 8;
    cap.push([e[0] + Math.cos(t) * r, e[1] + Math.sin(t) * r]);
  }
  const s = c[0], q = Math.atan2(c[1][1] - s[1], c[1][0] - s[0]), r0 = W(0) / 2, cap0 = [];
  for (let k = 1; k < 8; k++) {
    const t = q + Math.PI / 2 + Math.PI * k / 8;
    cap0.push([s[0] + Math.cos(t) * r0, s[1] + Math.sin(t) * r0]);
  }
  return Object.assign([...L, ...cap, ...R.reverse(), ...cap0], { mid: c });
}
function bristles() {
  if (bristle) return bristle;
  const c = canvas(512, 512), g = brushOf(c), R = rng(7), d = g.createImageData(512, 512);
  const row = [];
  let v = 0;
  for (let y = 0; y < 512; y++) {
    v = v * 0.72 + (R() - 0.5) * 0.9;
    row[y] = v;
  }
  const slow = Array.from({ length: 17 * 17 }, () => R() - 0.5), S = (x, y) => {
    const X = x / 32, Y = y / 32, i = X | 0, j = Y | 0, f = X - i, h = Y - j, q = (a, b) => slow[b % 16 * 17 + a % 16];
    return lerp(lerp(q(i, j), q(i + 1, j), f), lerp(q(i, j + 1), q(i + 1, j + 1), f), h);
  };
  for (let y = 0; y < 512; y++)
    for (let x = 0; x < 512; x++) {
      const k = clamp(0.5 + row[y] * 0.32 + S(x, y) * 0.75 + (R() - 0.5) * 0.12), i = (y * 512 + x) * 4;
      d.data[i] = d.data[i + 1] = d.data[i + 2] = k * 255;
      d.data[i + 3] = 255;
    }
  g.putImageData(d, 0, 0);
  return bristle = c;
}
function brushed(g, path, amount = 0.35, ang = 0, scale = 1, mode = "soft-light") {
  const p = g.createPattern(bristles(), "repeat");
  p.setTransform(new DOMMatrix().rotate(ang * 57.3).scale(scale * 1.6, scale));
  g.save();
  g.globalCompositeOperation = mode;
  g.globalAlpha = amount;
  g.fillStyle = p;
  if (path) g.fill(path);
  else g.fillRect(-4e3, -4e3, 9e3, 9e3);
  g.restore();
}
function gouache(g, path, col, o = {}) {
  const { ang = 0, tex = 0.4, near = [], n = 0, box = null, R = Math.random, w = 26, len = 140, a = 0.22, scale = 1 } = o;
  g.fillStyle = col;
  g.fill(path);
  if (n && box) {
    g.save();
    g.clip(path);
    g.lineCap = "round";
    for (let i = 0; i < n; i++) {
      const x = box[0] + R() * box[2], y = box[1] + R() * box[3], l = len * (0.4 + R()), t = ang + (R() - 0.5) * 0.25;
      g.strokeStyle = rgba(near[R() * near.length | 0], a * (0.4 + R() * 0.8));
      g.lineWidth = w * (0.4 + R());
      g.beginPath();
      g.moveTo(x - Math.cos(t) * l / 2, y - Math.sin(t) * l / 2);
      g.quadraticCurveTo(x + (R() - 0.5) * 14, y + (R() - 0.5) * 14, x + Math.cos(t) * l / 2, y + Math.sin(t) * l / 2);
      g.stroke();
    }
    g.restore();
  }
  brushed(g, path, tex, ang, scale);
}
function glyphsOf() {
  if (glyphs) return glyphs;
  const l = (...p) => curve(p, false, 9), s = (...p) => {
    const o = [];
    for (let i = 0; i + 1 < p.length; i++)
      for (let k = 0; k <= 12; k++) o.push([lerp(p[i][0], p[i + 1][0], k / 12), lerp(p[i][1], p[i + 1][1], k / 12)]);
    return o;
  };
  const six = [[45, 17], [27, 24], [14, 46], [13, 70], [30, 87], [47, 75], [46, 57], [31, 47], [15, 59]];
  const D = {
    0: [62, ell(31, 50, 19, 37, 0, 60).concat([[50, 50]])],
    1: [46, s([10, 30], [28, 15], [28, 87]), s([12, 87], [43, 87])],
    2: [60, l([12, 31], [18, 17], [32, 13], [46, 22], [45, 38], [30, 60], [13, 86]), s([13, 86], [50, 86])],
    3: [58, l([12, 23], [27, 13], [43, 20], [42, 37], [26, 46]), l([26, 46], [46, 55], [46, 74], [29, 87], [11, 79])],
    4: [62, s([36, 14], [10, 63], [54, 63]), s([39, 40], [39, 88])],
    5: [59, s([46, 15], [19, 15], [16, 46]), l([16, 46], [32, 40], [48, 53], [46, 73], [31, 87], [11, 80])],
    6: [60, l(...six)],
    7: [56, s([10, 16], [48, 16], [23, 88])],
    8: [60, l([30, 48], [16, 38], [18, 20], [30, 13], [43, 20], [44, 37], [30, 48], [13, 60], [13, 77], [30, 88], [47, 77], [47, 60], [30, 48])],
    9: [60, l(...six.map(([x, y]) => [60 - x, 101 - y]))],
    "+": [58, s([10, 54], [48, 54]), s([29, 35], [29, 73])],
    "-": [50, s([8, 54], [42, 54])],
    ">": [54, s([12, 32], [42, 52], [12, 72])],
    "<": [54, s([42, 32], [12, 52], [42, 72])],
    "/": [40, s([30, 14], [8, 90])],
    "=": [58, s([10, 41], [48, 41]), s([10, 66], [48, 66])],
    "\xB1": [58, s([10, 45], [48, 45]), s([29, 26], [29, 64]), s([10, 80], [48, 80])],
    "?": [52, l([10, 28], [20, 14], [38, 16], [42, 32], [26, 48], [25, 62]), s([25, 86], [25.5, 87])]
  };
  const out = {};
  for (const k in D) {
    const [w, ...lines] = D[k], p = new Path2D();
    for (const q of lines)
      for (const [x, y] of resample(q, 1.3, false)) {
        p.moveTo(x + 11, y);
        p.ellipse(x, y, 10.5, 7.6, -0.42, 0, TAU);
      }
    out[k] = { w, p };
  }
  return glyphs = out;
}
function num(g, value, x, y, h, fill2, align = 0.5) {
  const s = String(value).replace("\u2212", "-");
  g.save();
  g.translate(x - numW(s, h) * align, y - h / 2);
  g.scale(h / 100, h / 100);
  g.fillStyle = fill2;
  for (const c of s) {
    const q = glyphsOf()[c];
    if (q) {
      g.fill(q.p);
      g.translate(q.w, 0);
    }
  }
  g.restore();
}
var TAU, lerp, clamp, hex, mix, rgba, lum, brushOf, mirror, area, ell, bristle, glyphs, numW;
var init_tools = __esm({
  "src/table/games/cats/paint/tools.ts"() {
    "use strict";
    TAU = Math.PI * 2;
    lerp = (a, b, t) => a + (b - a) * t;
    clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
    hex = (c) => {
      const n = parseInt(c.slice(1), 16);
      return [n >> 16, n >> 8 & 255, n & 255];
    };
    mix = (a, b, t) => {
      const A = hex(a), B = hex(b);
      return "#" + A.map(
        (v, i) => Math.round(lerp(v, B[i], t)).toString(16).padStart(2, "0")
      ).join("");
    };
    rgba = (c, a) => `rgba(${hex(c).join(",")},${a})`;
    lum = (c) => {
      const [r, g, b] = hex(c);
      return (r * 0.3 + g * 0.59 + b * 0.11) / 255;
    };
    brushOf = (c) => c.getContext("2d");
    mirror = (half) => [
      ...half,
      ...half.slice().reverse().filter(([x]) => Math.abs(x) > 0.01).map(([x, y]) => [-x, y])
    ];
    area = (p) => p.reduce((s, a, i) => {
      const b = p[(i + 1) % p.length];
      return s + a[0] * b[1] - b[0] * a[1];
    }, 0) / 2;
    ell = (x, y, a, b, rot = 0, n = 28) => Array.from({ length: n }, (_, i) => {
      const t = i / n * TAU, X = Math.cos(t) * a, Y = Math.sin(t) * b;
      return [x + X * Math.cos(rot) - Y * Math.sin(rot), y + X * Math.sin(rot) + Y * Math.cos(rot)];
    });
    bristle = null;
    glyphs = null;
    numW = (s, h) => [...String(s)].reduce((n, c) => n + (glyphsOf()[c]?.w || 30), 0) * h / 100;
  }
});

// src/table/games/cats/paint/fur.ts
function leaf(box, px) {
  const c = canvas(box[2] * px, box[3] * px), g = brushOf(c);
  g.setTransform(px, 0, 0, px, -box[0] * px, -box[1] * px);
  return { c, g, box, px };
}
function scratch(i, L, at4) {
  spare ??= [0, 1].map(() => canvas(8, 8)).map((c) => ({ c, g: brushOf(c) }));
  const s = spare[i], w = L.c.width, h = L.c.height;
  if (s.c.width < w + 8 || s.c.height < h + 8) {
    s.c.width = Math.max(w + 8, s.c.width);
    s.c.height = Math.max(h + 8, s.c.height);
  }
  const g = s.g;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = 1;
  g.globalCompositeOperation = "source-over";
  g.clearRect(...at4);
  g.setTransform(L.px, 0, 0, L.px, -L.box[0] * L.px, -L.box[1] * L.px);
  return s;
}
function part(L, poly, base, paint2, o = {}) {
  const { R = Math.random, hair = 1, flow = () => 1.4, shade = 1, rim = 1, len = 4 } = o, P = pathOf(poly), dark = lum(base) < 0.3;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const [x, y] of poly) {
    x0 = Math.min(x0, x);
    x1 = Math.max(x1, x);
    y0 = Math.min(y0, y);
    y1 = Math.max(y1, y);
  }
  const left = Math.max(0, Math.floor((x0 - 6 - L.box[0]) * L.px)), top = Math.max(0, Math.floor((y0 - 6 - L.box[1]) * L.px)), w = Math.min(L.c.width, Math.ceil((x1 + 6 - L.box[0]) * L.px)) - left, h = Math.min(L.c.height, Math.ceil((y1 + 6 - L.box[1]) * L.px)) - top;
  if (w <= 0 || h <= 0) return;
  const at4 = [left, top, w, h], A = scratch(0, L, at4), a = A.g;
  a.fillStyle = base;
  a.fill(P);
  a.globalCompositeOperation = "source-atop";
  paint2?.(a);
  const N = (x1 - x0) * (y1 - y0) / 7 * hair;
  a.lineCap = "round";
  const hairs = [0, 1].map(() => [0, 1, 2].map(() => new Path2D()));
  for (let i = 0; i < N; i++) {
    const x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0), t = flow(x, y) + (R() - 0.5) * 0.5, l = len * (0.6 + R()), path = hairs[R() < (dark ? 0.72 : 0.45) ? 0 : 1][Math.floor(R() * 3)];
    path.moveTo(x, y);
    path.quadraticCurveTo(x + Math.cos(t) * l * 0.5 + (R() - 0.5), y + Math.sin(t) * l * 0.5, x + Math.cos(t + 0.15) * l, y + Math.sin(t + 0.15) * l);
  }
  hairs.forEach((widths, i) => {
    a.strokeStyle = i ? `rgba(50,30,60,${dark ? 0.2 : 0.085})` : `rgba(255,250,240,${dark ? 0.11 : 0.2})`;
    widths.forEach((path, j) => {
      a.lineWidth = 0.55 + j * 0.2;
      a.stroke(path);
    });
  });
  const band = (dx, dy, col, al, mode) => {
    const B = scratch(1, L, at4), b = B.g;
    b.fillStyle = col;
    b.fill(P);
    b.globalCompositeOperation = "destination-out";
    b.translate(dx, dy);
    b.fill(P);
    a.save();
    a.setTransform(1, 0, 0, 1, 0, 0);
    a.globalCompositeOperation = mode;
    a.globalAlpha = al;
    a.drawImage(B.c, ...at4, ...at4);
    a.restore();
  };
  const S = o.deep || 1;
  if (shade) {
    band(-8 * S, -6 * S, "#7a6fb0", 0.3 * shade, "multiply");
    band(-4.5 * S, -3.4 * S, "#6a5a9c", 0.34 * shade, "multiply");
  }
  if (rim) {
    band(1.5, 1.7, dark ? "#9aa6d8" : "#fff6dc", (dark ? 0.5 : 0.75) * rim, "source-atop");
    if (dark) band(3.6, 4, "#7d86c0", 0.16 * rim, "source-atop");
  }
  L.g.drawImage(A.c, ...at4, L.box[0] + left / L.px, L.box[1] + top / L.px, w / L.px, h / L.px);
}
function stripe(g, pts, w, col, R, a = 0.88) {
  g.fillStyle = rgba(col, a);
  g.fill(
    pathOf(
      furry(limb(pts, (t) => w * (1 - t * 0.85) * (0.75 + 0.5 * Math.sin(t * 3.1)), 6), 0.7, 2, R, 0.3)
    )
  );
}
function blob(g, x, y, r, col, R) {
  const n = 9, p = Array.from({ length: n }, (_, i) => {
    const t = i / n * TAU, q = r * (0.72 + R() * 0.55);
    return [x + Math.cos(t) * q * 1.15, y + Math.sin(t) * q];
  });
  g.fillStyle = col;
  g.fill(pathOf(furry(curve(p), 1.2, 2.2, R, 0.4)));
}
var spare, edge;
var init_fur = __esm({
  "src/table/games/cats/paint/fur.ts"() {
    "use strict";
    init_tools();
    spare = null;
    edge = (s) => s.fur ? [4.2 * s.fur, 5.2] : [0, 5];
  }
});

// src/table/games/cats/paint/poses.ts
var across, POSE;
var init_poses = __esm({
  "src/table/games/cats/paint/poses.ts"() {
    "use strict";
    across = (p) => p.map(([x, y]) => [-x, y]);
    POSE = {
      /** Somebody large sits on it: a rug with four legs. */
      flat: {
        box: [-116, -44, 232, 60],
        head: [0, -12, 0.1, 0.94],
        shadow: [0, 1, 88, 8],
        dizzy: 1,
        tail: { base: [60, -9], pts: [[56, -9], [74, -21], [88, -19], [97, -31]], w: [10, 8], still: 1 },
        body(B) {
          const far = [[40, -13], [68, -16], [94, -9]], near = [[34, -4], [64, 1], [88, 4]];
          for (const leg of [far, across(far)]) B.leg(leg, [15, 9.5], 0, 1);
          B.body(
            [[-62, -5], [-54, -17], [-28, -23], [0, -24], [28, -23], [54, -17], [62, -5], [46, 2], [0, 4], [-46, 2]],
            { stripes: [-46, -32, -18, 18, 32, 46].map((x) => [[x, -27], [x * 1.05, -14], [x * 1.1, -4]]), swirl: [38, -10, 10], badge: [-36, -10, 8] }
          );
          for (const leg of [near, across(near)]) B.leg(leg, [15, 10], 1, 1);
        }
      },
      sit: {
        box: [-70, -84, 140, 98],
        head: [0, -73, 0, 1],
        shadow: [2, -1, 40, 7],
        tail: {
          base: [27, -7],
          pts: [[24, -6], [42, -1], [54, -12], [53, -30], [60, -44]],
          w: [10, 8]
        },
        tag: [0, -47],
        body(B) {
          B.body(
            [
              [-13, -72],
              [-19, -54],
              [-22, -38],
              [-31, -23],
              [-35, -9],
              [-29, 0],
              [-10, 2],
              [12, 2],
              [30, 0],
              [36, -9],
              [32, -24],
              [23, -40],
              [18, -56],
              [12, -72]
            ],
            {
              bib: [[-9, -66], [-14, -50], [-11, -30], [-5, -16], [0, -12], [6, -17], [11, -31], [13, -50], [9, -66]],
              stripes: [[-1, -58], [1, -58], [-1, -45], [1, -45], [-1, -33], [1, -33], [-1, -21], [1, -21], [-1, -11], [1, -11]].map(([s, y], i) => [[s * (26 + (y > -34 ? 12 : 0)), y - 3], [s * 20, y + 2], [s * 11, y + 1 + i % 3]]),
              swirl: [22, -18, 13],
              badge: [17, -34, 8]
            }
          );
          B.line([[-32, -20], [-25, -26], [-18, -17], [-19, -4]], 1.1);
          B.line([[33, -20], [26, -27], [18, -18], [19, -4]], 1.1);
          B.paw(-24, -1.5, 8, 4.4);
          B.paw(25, -1.5, 8, 4.4);
          B.leg([[7, -40], [8, -18], [7.5, -3]], [12, 9.5], 1);
          B.leg([[-7, -41], [-8, -18], [-8.5, -2]], [12.5, 10], 1);
        }
      },
      loaf: {
        box: [-72, -66, 150, 80],
        head: [-23, -47, -0.03, 1],
        tag: [-23, -17],
        shadow: [2, -1, 52, 8],
        tail: {
          base: [42, -8],
          pts: [[44, -14], [52, -3], [34, 3], [12, 2.5], [-6, 1]],
          w: [11, 8],
          front: 1
        },
        body(B) {
          B.body(
            [
              [-38, -30],
              [-32, -45],
              [-14, -51],
              [8, -50],
              [30, -45],
              [44, -33],
              [49, -16],
              [44, -3],
              [30, 1],
              [-28, 1],
              [-42, -3],
              [-46, -16],
              [-42, -25]
            ],
            {
              bib: [[-36, -32], [-42, -16], [-36, -2], [-20, 0], [-10, -8], [-12, -28]],
              belly: null,
              stripes: [[-2, -50], [9, -50], [20, -48], [31, -44], [40, -36]].map(([x, y], i) => [[x, y - 2], [x + 4, y + 14], [x + 1, y + 27 + i % 2 * 5]]),
              swirl: [19, -24, 17],
              badge: [-3, -28, 10]
            }
          );
          B.line([[14, -33], [30, -36], [40, -24], [38, -8]], 1.1);
          B.line([[-8, -28], [-3, -14], [-10, -3]], 1);
          B.paw(-31, -2.5, 9, 5);
          B.paw(-15, -2, 9, 5);
        }
      },
      curl: {
        box: [-70, -64, 144, 82],
        head: [-26, -15, -0.2, 0.96],
        shadow: [0, -2, 52, 9],
        sleep: 1,
        tail: {
          base: [36, -10],
          pts: [[42, -18], [42, -4], [24, 4], [0, 4], [-20, 3], [-34, -1]],
          w: [13, 9],
          front: 1,
          still: 1
        },
        body(B) {
          B.body(
            [[-44, -18], [-40, -36], [-22, -49], [4, -52], [30, -46], [46, -30], [47, -13], [34, 0], [4, 3], [-26, 2], [-42, -4]],
            {
              bib: null,
              stripes: [[-24, -46], [-9, -50], [6, -51], [21, -48], [34, -41], [43, -29]].map(([x, y]) => [[x * 1.04, y - 2], [x * 0.8 + 1, y * 0.72 - 4], [x * 0.55 + 3, y * 0.55 - 6]]),
              swirl: [14, -24, 20],
              badge: [0, -34, 9]
            }
          );
          B.line([[-6, -30], [6, -40], [26, -36], [35, -20], [26, -7], [8, -8]], 1.2);
          B.paw(-8, -5, 9, 5);
        }
      },
      sprawl: {
        box: [-92, -60, 184, 88],
        head: [-44, -25, -0.22, 1],
        shadow: [2, 2, 62, 9],
        half: 1,
        tail: {
          base: [46, -14],
          pts: [[44, -14], [60, -12], [74, -18], [80, -30]],
          w: [10, 8]
        },
        body(B) {
          B.leg([[30, -14], [46, -5], [68, 1]], [15, 9]);
          B.leg([[-26, -12], [-46, 1], [-64, 4]], [12, 9.5]);
          B.body(
            [[-42, -14], [-40, -30], [-22, -36], [4, -32], [28, -37], [44, -29], [50, -13], [38, 0], [8, 2], [-22, 2], [-36, -3]],
            {
              belly: [[-34, -10], [-14, -14], [12, -12], [34, -12], [38, 2], [0, 5], [-34, 3]],
              stripes: [[-24, -36], [-11, -35], [2, -33], [15, -35], [28, -37], [39, -33]].map(([x, y]) => [[x, y - 2], [x + 4, y + 10], [x + 1, y + 21]]),
              swirl: [26, -20, 14],
              badge: [-13, -22, 9]
            }
          );
          B.line([[20, -24], [32, -28], [42, -18], [38, -5]], 1.1);
          B.leg([[26, -8], [38, 5], [55, 11]], [14, 9]);
          B.leg([[-24, -8], [-36, 7], [-46, 14]], [12, 9.5], 1);
        }
      },
      belly: {
        box: [-86, -72, 176, 90],
        head: [-43, -13, -2.45, 1],
        shadow: [0, 1, 58, 8],
        half: 1,
        tail: {
          base: [44, -7],
          pts: [[42, -6], [58, 0], [72, -3], [82, -12]],
          w: [10, 8]
        },
        body(B) {
          B.leg([[8, -26], [12, -44], [4, -55]], [13, 9], 0, 1);
          B.leg([[34, -20], [47, -36], [44, -52]], [16, 9.5], 0, 1);
          B.body(
            [[-36, -4], [-40, -18], [-26, -31], [0, -36], [26, -33], [44, -19], [46, -6], [30, 1], [-20, 1]],
            {
              belly: [[-34, -22], [-18, -36], [6, -40], [30, -36], [40, -22], [24, -17], [0, -20], [-20, -16]],
              bib: null,
              stripes: [[-20, 1], [-6, 2], [8, 2], [22, 2], [35, -1]].map(([x, y]) => [[x, y + 2], [x - 2, y - 9], [x + 2, y - 18]]),
              swirl: [20, -12, 11],
              badge: [-15, -10, 7]
            }
          );
          B.leg([[-20, -27], [-19, -44], [-29, -52]], [12, 9], 0, 1);
          B.leg([[22, -26], [28, -42], [20, -53]], [15, 9.5], 0, 1);
        }
      },
      stretch: {
        box: [-84, -104, 160, 118],
        head: [-37, -30, 0.12, 1],
        shadow: [-6, 0, 58, 7],
        happy: 1,
        tail: {
          base: [38, -52],
          pts: [[36, -50], [48, -62], [46, -80], [54, -94]],
          w: [10, 7.5]
        },
        body(B) {
          B.leg([[38, -38], [45, -20], [41, -2]], [18, 9.5]);
          B.leg([[-20, -18], [-46, -6], [-66, -2]], [13, 9.5]);
          B.body(
            [[-34, -12], [-33, -27], [-14, -33], [10, -42], [28, -56], [44, -52], [49, -38], [42, -25], [24, -22], [2, -12], [-18, -4], [-30, -5]],
            {
              belly: [[-24, -9], [0, -17], [24, -26], [28, -16], [-10, 0]],
              stripes: [[-12, -34], [0, -38], [12, -44], [23, -52], [36, -56]].map(([x, y]) => [[x, y - 2], [x + 5, y + 11], [x + 4, y + 22]]),
              swirl: [32, -38, 11],
              badge: [-15, -20, 8]
            }
          );
          B.leg([[31, -38], [33, -20], [28, -2]], [18, 10], 1);
          B.leg([[-24, -14], [-46, -1], [-62, 5]], [13, 10], 1);
        }
      },
      eat: {
        box: [-66, -62, 150, 78],
        head: [-34, -21, -0.34, 0.98],
        shadow: [4, -1, 46, 7],
        down: 1,
        tail: {
          base: [38, -8],
          pts: [[36, -7], [54, -2], [68, -6], [76, -18]],
          w: [10, 7.5]
        },
        body(B) {
          B.leg([[-20, -24], [-24, -12], [-27, -2]], [13, 9.5]);
          B.body(
            [[-32, -18], [-27, -36], [-10, -47], [14, -50], [34, -40], [45, -20], [42, -4], [30, 1], [-4, 1], [-22, -3]],
            {
              bib: null,
              belly: null,
              stripes: [[-8, -48], [4, -51], [16, -50], [28, -45], [38, -34]].map(([x, y]) => [[x, y - 2], [x + 3, y + 14], [x, y + 26]]),
              swirl: [22, -22, 16],
              badge: [-7, -28, 9]
            }
          );
          B.line([[6, -28], [20, -36], [33, -26], [32, -6]], 1.1);
          B.paw(20, -1.5, 11, 5);
          B.leg([[-14, -20], [-16, -10], [-19, -2]], [13, 10], 1);
        }
      },
      eatfront: {
        box: [-62, -60, 124, 74],
        head: [0, -22, 0, 1],
        shadow: [0, -1, 40, 7],
        down: 1,
        tail: {
          base: [22, -40],
          pts: [[16, -40], [30, -52], [46, -50], [54, -58]],
          w: [10, 7.5]
        },
        body(B) {
          B.body(
            [[-30, -4], [-35, -20], [-26, -40], [-8, -50], [8, -50], [26, -40], [35, -20], [30, -4], [0, 0]],
            {
              stripes: [[-1, -40], [1, -40], [-1, -28], [1, -28], [-1, -16], [1, -16]].map(([s, y]) => [[s * 34, y - 3], [s * 25, y], [s * 15, y - 4]]).concat([
                [[0, -52], [0, -44], [0, -38]]
              ]),
              swirl: [18, -30, 11],
              badge: [-20, -26, 7]
            }
          );
          B.paw(-19, -2, 8, 5);
          B.paw(19, -2, 8, 5);
        }
      },
      // held up: the longest a cat gets. Origin at the scruff, it hangs down from there
      dangle: {
        box: [-56, -34, 112, 190],
        head: [0, 15, 0, 1],
        hang: 1,
        tail: {
          base: [4, 112],
          pts: [[4, 108], [16, 126], [30, 124], [34, 108]],
          w: [10, 8]
        },
        tag: [0, 45],
        body(B) {
          B.leg([[-10, 104], [-15, 126], [-12, 145]], [17, 9]);
          B.leg([[11, 104], [16, 126], [14, 143]], [17, 9]);
          B.body(
            [
              [-12, 10],
              [-19, 26],
              [-18, 48],
              [-20, 74],
              [-22, 98],
              [-14, 114],
              [0, 117],
              [14, 114],
              [22, 98],
              [20, 74],
              [18, 48],
              [19, 26],
              [12, 10]
            ],
            {
              bib: [[-9, 20], [-13, 40], [-10, 70], [-13, 98], [0, 112], [13, 98], [10, 70], [13, 40], [9, 20]],
              belly: [[-8, 40], [-10, 70], [-13, 98], [0, 112], [13, 98], [10, 70], [8, 40]],
              stripes: [34, 46, 58, 70, 82, 94].flatMap(
                (y) => [-1, 1].map((s) => [[s * 24, y - 3], [s * 18, y + 1], [s * 10, y]])
              ),
              swirl: [10, 90, 11],
              badge: [-12, 40, 7]
            }
          );
          B.leg([[-13, 32], [-22, 50], [-18, 64]], [12, 9.5], 1);
          B.leg([[13, 32], [22, 49], [19, 62]], [12, 9.5], 1);
        }
      },
      leap: {
        box: [-108, -66, 206, 90],
        head: [47, -33, 0.06, 1],
        air: 1,
        wide: 1,
        tail: {
          base: [-44, -24],
          pts: [[-40, -22], [-60, -34], [-78, -36], [-98, -26]],
          w: [11, 8]
        },
        body(B) {
          B.leg([[-32, -16], [-54, -10], [-76, -14]], [17, 9]);
          B.leg([[32, -16], [54, -14], [76, -22]], [13, 9.5]);
          B.body(
            [[42, -12], [46, -30], [28, -42], [2, -41], [-26, -35], [-45, -25], [-46, -11], [-30, -5], [-4, -12], [22, -6]],
            {
              belly: [[34, -6], [10, -10], [-10, -14], [-34, -8], [-20, 2], [20, 2]],
              stripes: [[22, -43], [9, -43], [-5, -41], [-18, -38], [-31, -34]].map(([x, y]) => [[x, y - 2], [x - 5, y + 11], [x - 4, y + 23]]),
              swirl: [-28, -20, 11],
              badge: [22, -25, 9]
            }
          );
          B.leg([[-32, -14], [-50, 2], [-72, 8]], [18, 9.5], 1);
          B.leg([[30, -12], [52, -2], [74, -4]], [13.5, 10], 1);
        }
      }
    };
  }
});

// src/table/games/cats/paint/wear.ts
function wearBehind(L, s, R) {
  const { g } = L;
  if (s.wear === "ruff")
    for (let i = 0; i < 15; i++) {
      const t = Math.PI * (-0.08 + 1.16 * i / 14);
      part(L, ell(Math.cos(t) * 25, 8 + Math.sin(t) * 19, 6.5, 4.6, t), "#f3ead8", null, cloth(R));
    }
  if (s.wear === "boa")
    for (let i = 0; i < 13; i++) {
      const t = Math.PI * (-0.12 + 1.24 * i / 12);
      part(L, furry(ell(Math.cos(t) * 23, 11 + Math.sin(t) * 17, 8, 6.5, t), 4, 3, R, 0.4), i % 2 ? "#d94f86" : "#ec7ba6", null, { R, hair: 1.2, deep: 0.4, len: 5 });
    }
  if (s.wear === "corona") {
    const q = g.createRadialGradient(0, -2, 20, 0, -2, 46);
    q.addColorStop(0, "rgba(255,214,92,.95)");
    q.addColorStop(0.35, "rgba(255,196,61,.5)");
    q.addColorStop(1, "rgba(255,196,61,0)");
    g.fillStyle = q;
    g.beginPath();
    g.arc(0, -2, 46, 0, TAU);
    g.fill();
  }
}
function monocle(g) {
  line(g, "#7a5a2a", 3, (c) => c.arc(10, 0, 9.4, 0, TAU));
  line(g, "#f0c648", 1.9, (c) => c.arc(10, 0, 9.4, 0, TAU));
  g.fillStyle = "rgba(255,255,255,.22)";
  g.beginPath();
  g.arc(10, 0, 8.4, 0, TAU);
  g.fill();
  line(g, "#f0c648", 1.1, (c) => {
    c.moveTo(18, 5);
    c.quadraticCurveTo(25, 17, 17, 29);
  });
}
function wear(L, s, R) {
  const { g } = L;
  switch (s.wear) {
    case "crown":
      crown(L, R, -19);
      break;
    case "monocle":
      monocle(g);
      break;
    case "bowtie":
      for (const S of [-1, 1]) part(L, [[0, 23], [S * 13, 16.5], [S * 14.5, 23], [S * 13, 30]], "#c93654", null, cloth(R, 0.35));
      part(L, ell(0, 23, 3.4, 3.8), "#e2526c", null, cloth(R, 0.25));
      break;
    case "bow":
      knot(L, R, 15, -20, 13, "#e88aa8", "#f4aec3");
      break;
    case "pearls":
      for (let i = 0; i < 11; i++) {
        const t = Math.PI * (0.06 + 0.88 * i / 10);
        part(L, ell(Math.cos(t) * 20, 9 + Math.sin(t) * 17, 2.7, 2.7, 0, 14), "#fffaf0", null, cloth(R, 0.25));
      }
      break;
    case "gem":
      collar(g, "#6a3f86", 3.4);
      break;
    case "heart": {
      collar(g, "#2c1a22", 3);
      const y = 25;
      part(L, curve([[0, y + 8], [-8, y - 0.5], [-5, y - 5], [0, y - 2], [5, y - 5], [8, y - 0.5]]), "#e2324f", null, cloth(R));
      break;
    }
    case "scarf":
      part(L, curve([[-19, 12], [-10, 20], [0, 22.5], [10, 20], [19, 12], [19, 19], [10, 27], [0, 29], [-10, 27], [-19, 19]]), "#e0a13c", (c) => {
        c.fillStyle = "#fff1cf";
        for (let i = -3; i <= 3; i++) c.fillRect(i * 5.4 - 0.8, 8, 1.6, 26);
      }, cloth(R, 0.35));
      part(L, [[8, 24], [16, 23], [20, 40], [11, 42]], "#e0a13c", (c) => {
        c.fillStyle = "#fff1cf";
        c.fillRect(6, 35, 18, 2);
      }, cloth(R, 0.35));
      break;
    case "napkin":
      part(L, curve([[-15, 17], [0, 23], [15, 17], [17, 30], [0, 45], [-17, 30]]), "#fdf8ee", (c) => {
        c.fillStyle = "#d9425c";
        for (let i = -3; i <= 3; i++) for (let j = 0; j < 6; j++) if ((i + j) % 2) c.fillRect(i * 6 - 3, 16 + j * 6, 6, 6);
      }, cloth(R, 0.4));
      break;
    case "beret":
      part(L, curve([[-19, -13], [-22, -20], [-10, -29], [8, -30], [22, -22], [17, -14], [0, -17]]), "#a8323f", null, cloth(R, 0.5));
      part(L, ell(-9, -19, 3.4, 3.4), "#f0c648", null, cloth(R, 0.2));
      for (const S of [-1, 1]) part(L, furry(curve([[0, 10], [S * 9, 11], [S * 19, 5], [S * 17, 12], [S * 8, 17], [0, 13]]), 1.2, 2, R, 0.6), "#f6f2e8", null, { R, hair: 1, deep: 0.3 });
      break;
    case "tophat":
      part(L, curve([[-22, -15], [-10, -19], [10, -19], [22, -15], [10, -12.5], [-10, -12.5]]), "#27242f", null, cloth(R, 0.3));
      part(L, [[-12, -16], [-13.5, -40], [13.5, -40], [12, -16], [0, -14]], "#2f2b39", (c) => {
        c.fillStyle = "#b0894a";
        c.fillRect(-20, -23, 40, 5);
      }, cloth(R, 0.6));
      break;
    case "fez":
      part(L, [[-11, -16], [-8, -34], [8, -34], [11, -16], [0, -13.5]], "#3a5f9e", (c) => {
        c.fillStyle = "#f0c648";
        c.fillRect(-20, -20, 40, 2.6);
      }, cloth(R, 0.5));
      line(g, "#f0c648", 1.5, (c) => {
        c.moveTo(0, -34);
        c.quadraticCurveTo(11, -38, 14, -27);
      });
      part(L, curve([[12.6, -28], [15.6, -28], [17, -18], [11.4, -18]]), "#f0c648", null, cloth(R, 0.2));
      break;
    case "mirror":
      line(g, "#3b5a78", 3.6, (c) => {
        c.moveTo(-21, -11);
        c.quadraticCurveTo(0, -19, 21, -11);
      });
      part(L, ell(0, -18, 7, 7), "#dfeaf2", (c) => {
        c.fillStyle = "rgba(255,255,255,.9)";
        c.beginPath();
        c.ellipse(-2, -20, 3, 1.8, -0.5, 0, TAU);
        c.fill();
      }, cloth(R, 0.3));
      line(g, "#8aa2b4", 1.4, (c) => c.arc(0, -18, 7, 0, TAU));
      break;
    case "beanie":
      part(L, curve([[-21, -12], [-17, -25], [0, -31], [17, -25], [21, -12], [0, -16]]), "#2c2937", (c) => {
        c.fillStyle = rgba("#5a5570", 0.8);
        for (let i = -4; i <= 4; i++) c.fillRect(i * 4.8 - 0.6, -40, 1.2, 40);
      }, cloth(R, 0.5));
      part(L, curve([[-22, -9], [0, -14], [22, -9], [22, -14.5], [0, -20], [-22, -14.5]]), "#3b3749", null, cloth(R, 0.25));
      break;
    case "patch": {
      const strap = [[-22, -14], [4, -9], [24, 2]];
      line(g, "#1f1b28", 2.2, (c) => {
        c.moveTo(strap[0][0], strap[0][1]);
        c.quadraticCurveTo(strap[1][0], strap[1][1], strap[2][0], strap[2][1]);
      });
      g.fillStyle = "#1f1b28";
      g.fill(pathOf(curve([[3, -7], [18, -5], [17, 5], [10, 8.5], [3, 3]])));
      line(g, "rgba(255,255,255,.22)", 1, (c) => c.arc(lerp(3, 18, 0.5), 1, 5, 3.6, 5));
      break;
    }
  }
}
var cloth, line, collar, crown, knot;
var init_wear = __esm({
  "src/table/games/cats/paint/wear.ts"() {
    "use strict";
    init_fur();
    init_tools();
    cloth = (R, deep = 0.3) => ({ R, hair: 0, deep });
    line = (g, colour, width, draw) => {
      g.strokeStyle = colour;
      g.lineWidth = width;
      g.lineCap = "round";
      g.beginPath();
      draw(g);
      g.stroke();
    };
    collar = (g, colour, width) => line(g, colour, width, (c) => c.ellipse(0, 11, 18, 12.4, 0, 0.35, Math.PI - 0.35));
    crown = (L, R, y) => part(L, [[-9.5, y + 3], [-12, y - 10], [-5.6, y - 4], [0, y - 13], [5.6, y - 4], [12, y - 10], [9.5, y + 3], [0, y + 5]], "#f0c648", (c) => {
      const gem = (x, dy, r, colour) => {
        c.fillStyle = colour;
        c.beginPath();
        c.arc(x, y + dy, r, 0, TAU);
        c.fill();
      };
      gem(0, -1, 1.9, "#c93654");
      gem(-6, 0, 1.3, "#4c9bd6");
      gem(6, 0, 1.3, "#4c9bd6");
    }, cloth(R));
    knot = (L, R, x, y, r, colour, light) => {
      for (const S of [-1, 1]) part(L, curve([[x, y], [x + S * r * 0.7, y - r * 0.55], [x + S * r, y], [x + S * r * 0.7, y + r * 0.55]]), colour, null, cloth(R));
      part(L, ell(x, y, r * 0.25, r * 0.25), light, null, cloth(R, 0.2));
    };
  }
});

// src/table/games/cats/paint/cat.ts
function coatOn(g, s, o, R, box) {
  const f = pathOf;
  if (s.shade) {
    g.fillStyle = rgba(s.shade, 0.45);
    g.beginPath();
    g.ellipse(box[0] + box[2] * 0.62, box[1] + box[3] * 0.34, box[2] * 0.3, box[3] * 0.2, 0.1, 0, TAU);
    g.fill();
  }
  if (s.toast) {
    const q = g.createLinearGradient(0, box[1] + box[3] * 0.1, 0, box[1] + box[3] * 0.7);
    q.addColorStop(0, rgba(s.toast, 0.85));
    q.addColorStop(0.35, rgba(s.toast, 0.3));
    q.addColorStop(1, rgba(s.toast, 0));
    if (o.body) {
      g.fillStyle = q;
      g.fillRect(-120, -120, 260, 300);
    }
  }
  if (s.blots)
    for (const [c, n, r] of s.blots)
      for (let i = 0; i < n * (o.body ? 1 : 0.4); i++) blob(g, box[0] + R() * box[2], box[1] + R() * box[3], r * (0.7 + R() * 0.6), c, R);
  if (s.points && o.body) {
    const q = g.createLinearGradient(box[0] + box[2], 0, box[0] + box[2] * 0.45, 0);
    q.addColorStop(0, rgba(s.points, 0.5));
    q.addColorStop(1, rgba(s.points, 0));
    g.fillStyle = q;
    g.fillRect(-120, -120, 260, 300);
  }
  if (s.split && o.body) {
    g.fillStyle = s.split;
    const at4 = box[0] + box[2] * 0.5;
    g.fill(f(furry(curve([[at4, box[1] - 20], [at4 + 3, box[1] + box[3] * 0.4], [at4 - 3, box[1] + box[3] * 0.7], [at4 + 2, box[1] + box[3] + 20], [box[0] + box[2] + 30, box[1] + box[3] + 20], [box[0] + box[2] + 30, box[1] - 20]]), 1.6, 2.6, R)));
  }
  if (s.stripe && o.stripes) for (const p of o.stripes) stripe(g, p, s.slash ? 5.2 : 6.2, s.stripe, R);
  if (s.spots)
    for (let i = 0; i < (o.body ? 34 : 6); i++) {
      g.fillStyle = rgba(s.spots, 0.7);
      g.beginPath();
      g.ellipse(box[0] + R() * box[2], box[1] + R() * box[3], 1.6 + R() * 1.4, 1.2 + R(), R() * 3, 0, TAU);
      g.fill();
    }
  if (s.belly && o.belly) {
    g.fillStyle = s.belly;
    g.fill(f(furry(curve(o.belly), 1.6 + (s.fur || 0) * 2, 3, R, 0.3)));
  }
  if (s.bib && o.bib) {
    g.fillStyle = s.bib;
    g.fill(f(furry(curve(o.bib), 1.6 + (s.fur || 0) * 2, 3, R, 0.3)));
  }
  if (s.swirl && o.swirl) {
    const [x, y, r] = o.swirl;
    const p = [];
    for (let i = 0; i <= 50; i++) {
      const t = i / 50;
      p.push([x + Math.cos(t * 13) * r * (1.5 - t * 1.4), y + Math.sin(t * 13) * r * (1.3 - t * 1.2)]);
    }
    g.fillStyle = rgba(s.swirl, 0.85);
    g.fill(f(limb(p, (t) => 5.4 - t * 2.4, 2)));
  }
  if (s.chevrons && o.badge) {
    const [x, y, r] = o.badge;
    for (let i = 0; i < 3; i++) {
      g.strokeStyle = s.chevrons;
      g.lineWidth = r * 0.3;
      g.lineJoin = "miter";
      g.lineCap = "butt";
      g.beginPath();
      g.moveTo(x - r, y + i * r * 0.55 + r * 0.5);
      g.lineTo(x, y + i * r * 0.55);
      g.lineTo(x + r, y + i * r * 0.55 + r * 0.5);
      g.stroke();
    }
  }
}
function paintBody(L, s, P) {
  const R = rng(s.id + "body"), W = s.w || 1, H = s.h || 1, [hx, hy] = P.head, X = (p) => p.map(([x, y]) => [x * W, y * (P.hang ? 1 : H)]), [amp, per] = edge(s);
  const flow = (x, y) => Math.atan2(y - hy * H + 8, (x - hx * W) * 1.1 + 0.01), ink = lum(s.coat) < 0.3 ? "rgba(170,175,220,.3)" : "rgba(60,35,70,.42)";
  const B = {
    body(line3, m) {
      const p = curve(X(line3));
      const b = bounds(p);
      const o = {
        body: true,
        stripes: m.stripes?.map(X),
        bib: m.bib && X(m.bib),
        belly: m.belly && X(m.belly),
        swirl: m.swirl && [m.swirl[0] * W, m.swirl[1] * H, m.swirl[2]],
        badge: m.badge && [m.badge[0] * W, m.badge[1] * H, m.badge[2]]
      };
      part(L, furry(p, amp, per, R, 0.8), s.coat, (g) => coatOn(g, s, o, R, b), { R, flow, len: 3.6 + (s.fur || 0) * 3 });
    },
    leg(line3, w, _front, air) {
      const p = X(line3);
      const k = (s.fur ?? 0) > 0.6 ? 1.18 : 1, q = limb(p, [w[0] * k, w[1] * k]), b = bounds(q), e = p[p.length - 1], c = s.points ? mix(s.coat, s.points, 0.75) : s.coat;
      part(
        L,
        furry(q, amp * 0.4, per * 0.8, R, 0.8),
        c,
        (g2) => {
          coatOn(g2, { ...s, chevrons: void 0, swirl: void 0, toast: void 0, bib: void 0, belly: void 0, shade: void 0, points: void 0 }, {}, R, b);
          if (s.stripe)
            for (let i = 1; i < 4; i++) {
              const m = q.mid[Math.floor(q.mid.length * (0.2 + i * 0.19))];
              g2.strokeStyle = rgba(s.stripe, 0.8);
              g2.lineWidth = 2.1;
              g2.beginPath();
              g2.moveTo(m[0] - 9, m[1] - 1.5);
              g2.quadraticCurveTo(m[0], m[1] + 2.4, m[0] + 9, m[1] - 1.5);
              g2.stroke();
            }
          const cap = (r, col) => {
            g2.fillStyle = col;
            g2.fill(pathOf(furry(ell(e[0], e[1], r, r), 1, 2.4, R)));
          };
          if (s.socks) cap(13, s.socks);
          if (s.toes) cap(6.5, s.toes);
        },
        { R, flow, hair: 0.7, deep: 0.6, len: 3.4 }
      );
      const g = L.g, d = Math.atan2(e[1] - p[p.length - 2][1], e[0] - p[p.length - 2][0]);
      g.strokeStyle = s.socks || s.toes ? "rgba(80,50,80,.45)" : ink;
      g.lineWidth = 0.8;
      g.lineCap = "round";
      if (air) {
        g.fillStyle = "#e8a0a2";
        g.beginPath();
        g.ellipse(e[0] - 0.5, e[1] - 0.5, 2.5, 2, d, 0, TAU);
        g.fill();
        for (let i = -1; i < 2; i++) {
          g.beginPath();
          g.arc(e[0] + Math.cos(d + i * 0.85) * 3.5, e[1] + Math.sin(d + i * 0.85) * 3.5, 0.95, 0, TAU);
          g.fill();
        }
      } else
        for (const k2 of [-1.7, 1.7]) {
          g.beginPath();
          g.moveTo(e[0] + Math.cos(d) * 4.4 - Math.sin(d) * k2, e[1] + Math.sin(d) * 4.4 + Math.cos(d) * k2);
          g.lineTo(e[0] + Math.cos(d) * 1.8 - Math.sin(d) * k2, e[1] + Math.sin(d) * 1.8 + Math.cos(d) * k2);
          g.stroke();
        }
    },
    paw(x0, y, a, b) {
      const x = x0 * W;
      const c = s.socks || s.toes || (s.points ? mix(s.coat, s.points, 0.75) : s.coat);
      part(L, furry(ell(x, y, a, b), amp * 0.3, per, R), c, null, { R, flow, hair: 0.6, deep: 0.35 });
      const g = L.g;
      g.strokeStyle = "rgba(70,45,75,.42)";
      g.lineWidth = 0.8;
      g.lineCap = "round";
      for (const k of [-2.2, 1.4]) {
        g.beginPath();
        g.moveTo(x + k, y + b * 0.2);
        g.lineTo(x + k - 0.3, y + b * 0.85);
        g.stroke();
      }
    },
    line(line3, w) {
      const p = X(line3);
      const g = L.g;
      g.fillStyle = ink;
      g.fill(pathOf(limb(p, (t) => w * 1.5 * Math.sin(0.25 + t * 2.7))));
    }
  };
  P.body(B);
}
function paintTail(L, s, P) {
  const R = rng(s.id + "tail"), W = s.w || 1, T = P.tail, k = 1 + (s.fur || 0) * 0.75, p = T.pts.map(([x, y]) => [x * (P.hang ? 1 : W), y]), q = limb(p, (t) => lerp(T.w[0], T.w[1], t) * (k + ((s.fur ?? 0) > 0.6 ? Math.sin(t * 3) * 0.35 : 0)) * (t > 0.86 ? 1 - (t - 0.86) * 2 : 1)), [amp, per] = edge(s), c = s.darktail || (s.points ? s.points : s.coat);
  part(
    L,
    furry(q, amp * 0.8 + 0.4, per * 0.9, R, 1),
    c,
    (g) => {
      if (s.stripe || s.swirl)
        for (let i = 1; i < 7; i++) {
          const m = q.mid[Math.floor(q.mid.length * (0.12 + i * 0.13))];
          if (!m) continue;
          const n = q.mid[Math.min(q.mid.length - 1, Math.floor(q.mid.length * (0.12 + i * 0.13)) + 2)], d = Math.atan2(n[1] - m[1], n[0] - m[0]) + Math.PI / 2;
          g.strokeStyle = rgba(s.stripe ?? s.swirl, 0.8);
          g.lineWidth = 3;
          g.beginPath();
          g.moveTo(m[0] - Math.cos(d) * 11, m[1] - Math.sin(d) * 11);
          g.lineTo(m[0] + Math.cos(d) * 11, m[1] + Math.sin(d) * 11);
          g.stroke();
        }
      if (s.socks || s.toast) {
        const e = p[p.length - 1];
        g.fillStyle = s.socks ?? s.toast;
        g.fill(pathOf(furry(ell(e[0], e[1], 10, 10), 1.5, 3, R)));
      }
    },
    { R, hair: 0.8, deep: 0.6, flow: () => 0.4 }
  );
}
function paintHead(L, s, o = {}) {
  const { eyes = "open", ears = "up", look = 0, sick = false, cross = false } = o, R = rng(s.id + "head"), g = L.g, [amp, per] = edge(s), dark = lum(s.coat) < 0.3, D = s.round ? 1.05 : 1;
  const earCol = s.points || s.coat;
  wearBehind(L, s, R);
  for (const S of [-1, 1]) {
    const back = ears === "back", tw = ears === "twitch" && S > 0, tip = back ? [34, -17] : tw ? [25, -29] : [18, -36], a = back ? [8, -16] : [3.5, -15], b = back ? [21, -3] : [22.5, -4], q = (u, v, w2) => [0, 0.25, 0.5, 0.75].map((t) => [
      (1 - t) ** 2 * u[0] + 2 * t * (1 - t) * v[0] + t * t * w2[0],
      (1 - t) ** 2 * u[1] + 2 * t * (1 - t) * v[1] + t * t * w2[1]
    ]);
    const m1 = [(a[0] + tip[0]) / 2 - 1.5, (a[1] + tip[1]) / 2 - 2.5], m2 = [(tip[0] + b[0]) / 2 + 3, (tip[1] + b[1]) / 2 - 1];
    let e = [...q(a, m1, tip), ...q(tip, m2, b), b, [12, 0]];
    if (s.torn && (S > 0 || s.torn > 1)) {
      e = [
        ...q(a, m1, tip),
        tip,
        [tip[0] + 1.5, tip[1] + 7],
        [tip[0] - 3.5, tip[1] + 10],
        [tip[0] + 3.2, tip[1] + 14],
        [tip[0] + 0.5, tip[1] + 18],
        b,
        [12, 0]
      ];
    }
    e = e.map(([x, y]) => [x * S, y]);
    const col = s.eyepatch && S < 0 ? s.eyepatch : s.eyepatch2 && S > 0 ? s.eyepatch2 : s.toast || earCol;
    part(L, furry(e, amp * 0.35, per, R, 0.3), col, null, { R, hair: 0.6, deep: 0.4, flow: () => -1.6 });
    const c = [a, tip, b].reduce((u, v) => [u[0] + v[0] / 3, u[1] + v[1] / 3], [0, 0]), k = 0.58;
    g.fillStyle = dark ? "#7a5a74" : "#e9a9a4";
    g.beginPath();
    [a, tip, b].forEach(([x, y], i) => {
      const X = (c[0] + (x - c[0]) * k) * S, Y = c[1] + (y - c[1]) * k + 1.2;
      if (i) g.lineTo(X, Y);
      else g.moveTo(X, Y);
    });
    g.closePath();
    g.fill();
    g.strokeStyle = dark ? "rgba(180,170,210,.35)" : rgba(mix(s.coat, "#ffffff", 0.5), 0.9);
    g.lineWidth = 0.8;
    for (let i = 0; i < 6; i++) {
      g.beginPath();
      g.moveTo((a[0] + 1 + i * 1.4) * S, a[1] + i * 1.4);
      g.lineTo((a[0] + 5 + i * 1.6) * S, a[1] - 7 + i * 1.2);
      g.stroke();
    }
    if (s.tips) {
      g.strokeStyle = "#2b2028";
      g.lineCap = "round";
      for (const d of [-1.4, 0, 1.4]) {
        g.lineWidth = s.tips / 5;
        g.beginPath();
        g.moveTo(tip[0] * S, tip[1] + 2);
        g.quadraticCurveTo((tip[0] + d) * S, tip[1] - s.tips * 0.5, (tip[0] + 1.5 + d * 1.6) * S, tip[1] - s.tips);
        g.stroke();
      }
    }
  }
  const w = 23.5 * D, half = [[0, -17.5], [9.5, -17.8], [18, -12.5], [w, -2], [w + 0.4, 7], [18.5 * D, 15.5], [9, 20.5], [0, 21.8]], head = curve(mirror(half));
  part(
    L,
    furry(head, amp * 0.9, per, R, 0.7, (_x, y) => y > -8 ? 1 : 0.35),
    s.coat,
    (c) => {
      if (s.points) {
        const q = c.createRadialGradient(0, 5, 3, 0, 4, 22);
        q.addColorStop(0, s.points);
        q.addColorStop(0.55, rgba(s.points, 0.75));
        q.addColorStop(1, rgba(s.points, 0));
        c.fillStyle = q;
        c.fillRect(-60, -60, 120, 120);
      }
      if (s.toast) {
        const q = c.createLinearGradient(0, -20, 0, 2);
        q.addColorStop(0, rgba(s.toast, 0.7));
        q.addColorStop(1, rgba(s.toast, 0));
        c.fillStyle = q;
        c.fillRect(-60, -60, 120, 120);
      }
      if (s.shade) {
        c.fillStyle = rgba(s.shade, 0.4);
        c.beginPath();
        c.ellipse(0, -14, 13, 8, 0, 0, TAU);
        c.fill();
      }
      if (s.eyepatch) {
        c.fillStyle = s.eyepatch;
        c.fill(pathOf(furry(curve([[-4, -24], [-2, -8], [-5, 4], [-14, 8], [-25, 4], [-30, -16]]), 1.4, 2.4, R)));
      }
      if (s.eyepatch2) {
        c.fillStyle = s.eyepatch2;
        c.fill(pathOf(furry(curve([[6, -24], [7, -10], [13, -3], [24, -2], [30, -16]]), 1.4, 2.4, R)));
      }
      if (s.blots && !s.eyepatch2) for (let i = 0; i < 3; i++) blob(c, (R() - 0.3) * 34, -14 + R() * 26, 3 + R() * 3, s.blots[0][0], R);
      if (s.split) {
        c.fillStyle = s.split;
        c.fill(pathOf(furry(curve([[0, -30], [1.5, -8], [-1, 6], [1, 30], [40, 30], [40, -30]]), 1.2, 2.2, R)));
      }
      if (s.stripe) {
        const M = s.slash ? 3.4 : 3;
        for (const [a, b, d] of [
          [[0, -20], [0, -13], [0, -7]],
          [[-6, -20], [-5.5, -14], [-4, -8]],
          [[6, -20], [5.5, -14], [4, -8]],
          [[-25, 1], [-19, 3], [-15, 5]],
          [[25, 1], [19, 3], [15, 5]],
          [[-24, 9], [-18, 10], [-14, 10]],
          [[24, 9], [18, 10], [14, 10]],
          [[-20, -11], [-15, -9], [-12, -8]],
          [[20, -11], [15, -9], [12, -8]]
        ])
          stripe(c, [a, b, d], M, s.stripe, R);
      }
      if (s.swirl) {
        c.fillStyle = rgba(s.swirl, 0.8);
        const p = [];
        for (let i = 0; i <= 30; i++) {
          const t = i / 30;
          p.push([Math.cos(t * 9) * 7 * (1 - t * 0.85), -13 + Math.sin(t * 9) * 5 * (1 - t * 0.85)]);
        }
        c.fill(pathOf(limb(p, [2.6, 1.6], 2)));
      }
      if (s.spots)
        for (let i = 0; i < 9; i++) {
          c.fillStyle = rgba(s.spots, 0.7);
          c.beginPath();
          c.arc((R() - 0.5) * 30, -17 + R() * 10, 1.2 + R(), 0, TAU);
          c.fill();
        }
      const light = s.light || s.bib || CREAM;
      c.fillStyle = light;
      if (s.face === "blaze")
        c.fill(pathOf(furry(curve([[0, -19], [2.4, -8], [5, 2], [13, 8], [14, 17], [0, 27], [-14, 17], [-13, 8], [-5, 2], [-2.4, -8]]), 0.9, 2, R)));
      if (s.face === "muzzle") {
        c.fill(pathOf(furry(curve([[0, 1.5], [6, 4], [12, 9], [11, 17], [0, 26], [-11, 17], [-12, 9], [-6, 4]]), 1, 2, R)));
        for (const S of [-1, 1]) {
          c.globalAlpha = 0.7;
          c.beginPath();
          c.ellipse(9.5 * S, -6.5, 5, 1.7, 0.2 * S, 0, TAU);
          c.fill();
          c.globalAlpha = 1;
        }
      }
      if (s.mask) {
        c.fillStyle = s.mask;
        c.fill(pathOf(furry(curve([[-27, -7], [-12, -9.5], [0, -5], [12, -9.5], [27, -7], [26, 5], [12, 7.5], [0, 3], [-12, 7.5], [-26, 5]]), 0.7, 2, R)));
      }
      if (sick) {
        const q = c.createRadialGradient(0, 11, 2, 0, 9, 24);
        q.addColorStop(0, "rgba(142,190,70,.85)");
        q.addColorStop(1, "rgba(142,190,70,.12)");
        c.fillStyle = q;
        c.fillRect(-60, -60, 120, 120);
      }
    },
    { R, flow: (x, y) => Math.atan2(y - 3, x * 1.4 + 0.01), hair: 0.9, len: 3 + (s.fur || 0) * 2, deep: 0.75 }
  );
  const pale = s.face === "blaze" || s.face === "muzzle" ? s.light ?? s.bib ?? CREAM : mix(s.points || s.coat, "#ffffff", dark || s.points ? 0.1 : 0.3);
  for (const S of [-1, 1]) {
    g.fillStyle = pale;
    g.beginPath();
    g.ellipse(4.6 * S + look * 0.8, 10.6, 6, 4.9, 0.12 * S, 0, TAU);
    g.fill();
  }
  const E = (S) => {
    const ex = 10 * S + look * 1.6, closed = eyes === "shut" || (s.wink || s.wear === "patch") && S > 0, happy = eyes === "happy", wide = eyes === "wide" || eyes === "open" && !!s.startled && !cross;
    g.lineCap = "round";
    const lidCol = dark ? "#0f0e18" : mix(s.eyepatch && S < 0 ? s.eyepatch : s.eyepatch2 && S > 0 ? s.eyepatch2 : s.points || s.coat, "#1d1424", 0.72), pen = dark ? "#a9aed6" : lidCol;
    if (eyes === "dizzy") {
      g.strokeStyle = pen;
      g.lineWidth = 1.7;
      g.beginPath();
      for (let i = 0; i < 40; i++) {
        const t = i / 39, r = 5.6 * t;
        g.lineTo(ex + Math.cos(t * 13 * S) * r, Math.sin(t * 13) * r * 0.95);
      }
      g.stroke();
      return;
    }
    if (happy) {
      g.strokeStyle = pen;
      g.lineWidth = 1.9;
      g.beginPath();
      g.moveTo(ex - 5.4, 2);
      g.quadraticCurveTo(ex, -5.6, ex + 5.4, 2);
      g.stroke();
      return;
    }
    if (closed) {
      g.strokeStyle = pen;
      g.lineWidth = 1.8;
      g.beginPath();
      g.moveTo(ex - 5.6, -1);
      g.quadraticCurveTo(ex, 4.8, ex + 5.6, -1);
      g.stroke();
      if (s.wink) {
        g.lineWidth = 1.2;
        g.strokeStyle = "rgba(190,90,100,.9)";
        g.beginPath();
        g.moveTo(ex - 3, -9);
        g.lineTo(ex + 3.5, 8);
        g.stroke();
      }
      return;
    }
    let up = 8.6, lo = 7, tilt = cross ? 5 : s.slit || s.angry ? 2.6 : 1.2;
    const lid = eyes === "half" ? 0.55 : wide ? 0 : cross ? 0.24 : s.lid || (s.slit ? 0.2 : 0);
    if (wide) {
      up = 10.2;
      lo = 9;
    }
    if (s.angry && !wide && !cross) tilt = 4;
    const a = [ex - 6.3 * S, 1.6 + tilt * 0.5], b = [ex + 6.6 * S, -tilt], eye = new Path2D();
    eye.moveTo(a[0], a[1]);
    eye.bezierCurveTo(ex - 4 * S, -up, ex + 5 * S, -up - tilt * 0.5, b[0], b[1]);
    eye.bezierCurveTo(ex + 5 * S, lo - tilt * 0.3, ex - 3 * S, lo + 1, a[0], a[1]);
    g.fillStyle = lidCol;
    g.save();
    g.translate(ex, 0);
    g.scale(1.16, 1.18);
    g.translate(-ex, 0.1);
    g.fill(eye);
    g.restore();
    g.save();
    g.clip(eye);
    g.fillStyle = s.eye;
    g.fillRect(ex - 12, -14, 24, 28);
    g.fillStyle = "rgba(20,20,50,.28)";
    g.fillRect(ex - 12, -14, 24, 10.5);
    g.fillStyle = "rgba(255,255,230,.35)";
    g.beginPath();
    g.ellipse(ex, 5, 6, 3, 0, 0, TAU);
    g.fill();
    const pw = wide ? 4.1 : s.slit ? 1.25 : 2.3, px = ex + look * 2.4;
    g.fillStyle = "#15101c";
    g.beginPath();
    g.ellipse(px, 0, pw, 6.3, 0, 0, TAU);
    g.fill();
    if (lid) {
      g.fillStyle = dark ? mix(s.coat, "#8088b8", 0.18) : mix(s.eyepatch && S < 0 ? s.eyepatch : s.eyepatch2 && S > 0 ? s.eyepatch2 : s.points || s.coat, "#5a3f66", 0.18);
      g.fillRect(ex - 12, -14, 24, 8 + lid * 10);
      g.fillStyle = lidCol;
      g.fillRect(ex - 12, -6.4 + lid * 10, 24, 1.5);
    }
    g.fillStyle = "#fff";
    g.beginPath();
    g.arc(px - 1.9, -2.4 + lid * 4, 1.45, 0, TAU);
    g.fill();
    g.restore();
  };
  E(-1);
  E(1);
  if (s.scar) {
    g.strokeStyle = "#d99a9c";
    g.lineWidth = 1.3;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(-15, 8);
    g.lineTo(-8, 13);
    g.moveTo(-13.5, 12.4);
    g.lineTo(-10.5, 8.6);
    g.stroke();
  }
  const nx = look * 1.4;
  g.fillStyle = s.nose || (dark ? "#5a4a62" : "#df8f8c");
  g.beginPath();
  g.moveTo(nx - 3.3, 5.4);
  g.quadraticCurveTo(nx, 4.2, nx + 3.3, 5.4);
  g.quadraticCurveTo(nx + 2, 8.4, nx, 8.9);
  g.quadraticCurveTo(nx - 2, 8.4, nx - 3.3, 5.4);
  g.fill();
  g.strokeStyle = lum(pale) < 0.3 ? "rgba(170,170,210,.6)" : "rgba(70,40,70,.75)";
  g.lineWidth = 1.05;
  g.lineCap = "round";
  if (s.yowl && eyes !== "shut" || sick) {
    g.fillStyle = "#6b2338";
    g.beginPath();
    g.ellipse(nx, 15, 5, sick ? 3.6 : 6, 0, 0, TAU);
    g.fill();
    g.fillStyle = "#ee8f98";
    g.beginPath();
    g.ellipse(nx, sick ? 18.5 : 18, 3.4, sick ? 4.4 : 2.6, 0, 0, TAU);
    g.fill();
    if (!sick) {
      g.fillStyle = "#fff8ea";
      for (const S of [-1, 1]) {
        g.beginPath();
        g.moveTo(nx + S * 3.9, 10.6);
        g.lineTo(nx + S * 2.2, 10.2);
        g.lineTo(nx + S * 2.8, 14);
        g.fill();
      }
    }
  } else {
    g.beginPath();
    g.moveTo(nx, 8.9);
    g.lineTo(nx, 11);
    g.moveTo(nx - 6.2, 11.4);
    g.quadraticCurveTo(nx - 3.6, 15.2, nx, 11);
    g.quadraticCurveTo(nx + 3.6, 15.2, nx + 6.2, 11.4);
    g.stroke();
    if (s.tooth) {
      g.fillStyle = "#fffaf0";
      for (const S of s.tooth > 1 ? [-1, 1] : [1]) {
        g.beginPath();
        g.moveTo(nx + S * 2, 12.4);
        g.lineTo(nx + S * 4.9, 12.2);
        g.lineTo(nx + S * 3.6, 17);
        g.fill();
      }
    }
  }
  const wl = 1 * (s.whisk || 1), wc = lum(s.coat) > 0.55 && s.face !== "blaze" ? "rgba(110,85,110,.6)" : "rgba(255,252,244,.9)";
  g.strokeStyle = wc;
  for (const S of [-1, 1])
    for (let i = 0; i < 3; i++) {
      g.lineWidth = s.whisk ? 1.1 : 0.75;
      g.beginPath();
      g.moveTo(S * 9 + nx, 9.5 + i * 2.2);
      g.quadraticCurveTo(S * (19 * wl), 5 + i * 4.5 - (s.whisk ? 5 : 0), S * (30 * (wl > 1 ? 1.35 : 1)), (s.whisk ? -2 : 6) + i * (s.whisk ? 8 : 6));
      g.stroke();
    }
  wear(L, s, R);
}
function frameOf(key, name, mood = "up") {
  const s = coatOf(key), P = POSE[name], w = s.w ?? 1, h = P.hang ? 1 : s.h ?? 1;
  return {
    box: [P.box[0] * w - 4, P.box[1] - 8, P.box[2] * w + 8, P.box[3] + 12],
    head: [P.head[0] * w, P.head[1] * h, P.head[2], P.head[3] * (s.hs ?? 1)],
    tail: { x: P.tail.base[0] * (P.hang ? 1 : w), y: P.tail.base[1], front: !!P.tail.front, still: !!P.tail.still },
    tag: P.tag ? [P.tag[0] * w, P.tag[1] * h] : null,
    shadow: P.shadow ? [P.shadow[0] * w, P.shadow[1], P.shadow[2] * w, P.shadow[3]] : null,
    blinks: mood !== "sick" && !P.sleep && !P.down && !P.happy && !P.dizzy,
    size: s.size ?? 1,
    pose: P
  };
}
function paintCat(key, name, px, mood = "up") {
  const s = { ...coatOf(key), id: key }, P = POSE[name], { box } = frameOf(key, name, mood);
  const body = leaf(box, px), tail = leaf(box, px);
  paintBody(body, s, P);
  paintTail(tail, s, P);
  const face2 = (o) => {
    const L = leaf(HEADBOX, px);
    paintHead(L, s, o);
    return L.c;
  };
  const sick = mood === "sick", ears = mood === "up" ? "up" : "back";
  const open = face2({ eyes: sick || P.dizzy ? "dizzy" : P.wide ? "wide" : P.half ? "half" : P.happy ? "happy" : P.sleep || P.down ? "shut" : "open", ears, sick, cross: mood === "cross" });
  const shut = P.sleep || sick || P.dizzy || P.down || P.happy ? open : face2({ eyes: "shut", ears });
  return { box, body: body.c, tail: tail.c, open, shut };
}
var HEADBOX, bounds;
var init_cat = __esm({
  "src/table/games/cats/paint/cat.ts"() {
    "use strict";
    init_coats();
    init_fur();
    init_poses();
    init_tools();
    init_wear();
    HEADBOX = [-56, -58, 112, 104];
    bounds = (p) => {
      let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
      for (const [x, y] of p) {
        a = Math.min(a, x);
        b = Math.min(b, y);
        c = Math.max(c, x);
        d = Math.max(d, y);
      }
      return [a, b, c - a, d - b];
    };
  }
});

// src/table/games/cats/paint/room.ts
function leafPath(x, y, len, wid, a) {
  const c = Math.cos(a), s = Math.sin(a), at4 = (u, v) => [x + u * c - v * s, y + u * s + v * c], p = new Path2D();
  p.moveTo(x, y);
  p.quadraticCurveTo(...at4(len * 0.45, -wid), ...at4(len, 0));
  p.quadraticCurveTo(...at4(len * 0.4, wid * 0.8), x, y);
  return p;
}
function wallpaper(g, box, R, tone = PAL, s = 1) {
  const [x0, y0, w, h] = box, dx = 138 * s, dy = 176 * s;
  g.save();
  g.lineCap = "round";
  for (let i = -1; i * dx < w + dx; i++)
    for (let j = -1; j * dy < h + dy; j++) {
      const f = (i + j) % 2 ? 1 : -1, x = x0 + i * dx + (R() - 0.5) * 5, y = y0 + j * dy + (i % 2 ? dy / 2 : 0) + (R() - 0.5) * 5, P = (u, v) => [x + u * f * s, y + v * s];
      g.strokeStyle = rgba(tone.leaf, 0.55);
      g.lineWidth = 2.6 * s;
      g.beginPath();
      g.moveTo(...P(-10, 92));
      g.bezierCurveTo(...P(-52, 40), ...P(48, 14), ...P(4, -70));
      g.stroke();
      const leaves = [
        [-22, 62, 40, 12, -2.6],
        [-20, 58, 38, 11, -0.6],
        [-4, 34, 46, 13, -2.9],
        [4, 26, 44, 13, -0.35],
        [20, 0, 42, 12, -2.55],
        [22, -8, 40, 11, -0.2],
        [15, -34, 36, 10, -2.7],
        [14, -40, 34, 10, -0.55]
      ];
      for (const [u, v, l, q, a] of leaves) {
        const [px, py] = P(u, v), an = f > 0 ? a : Math.PI - a;
        g.fillStyle = rgba(R() < 0.35 ? tone.leafDark : tone.leaf, 0.5 + R() * 0.22);
        g.fill(leafPath(px, py, l * s, q * s, an + (R() - 0.5) * 0.12));
      }
      {
        const [px, py] = P(6, -78);
        g.fillStyle = rgba(tone.bird, 0.72);
        g.beginPath();
        g.ellipse(px, py, 13 * s, 8.6 * s, f * 0.35, 0, TAU);
        g.fill();
        g.beginPath();
        g.arc(px + 10 * f * s, py - 7 * s, 5.8 * s, 0, TAU);
        g.fill();
        g.fill(leafPath(px - 8 * f * s, py + 2 * s, 24 * s, 5 * s, f > 0 ? 2.7 : 0.44));
        g.beginPath();
        g.moveTo(px + 15 * f * s, py - 9 * s);
        g.lineTo(px + 21 * f * s, py - 6 * s);
        g.lineTo(px + 15 * f * s, py - 4.5 * s);
        g.fill();
        g.fillStyle = rgba(tone.leafDark, 0.8);
        g.fill(leafPath(px + 5 * f * s, py - 2 * s, 17 * s, 5 * s, f > 0 ? 2.85 : 0.3));
        g.beginPath();
        g.arc(px + 11 * f * s, py - 8 * s, 1.2 * s, 0, TAU);
        g.fill();
      }
      for (const [u, v] of [[34, 50], [40, 58], [30, 60], [-38, -16], [-44, -8]]) {
        const [px, py] = P(u, v);
        g.fillStyle = rgba(tone.bird, 0.55);
        g.beginPath();
        g.arc(px, py, 3.4 * s, 0, TAU);
        g.fill();
      }
    }
  g.restore();
}
function boards(g, L, cols, line3, R) {
  const { W, H } = L, y = L.floor, vx = L.vx, vy = L.vy, bot = H + 40, k = (bot - vy) / (y - vy), step = L.phone ? 34 : 74, X = (x) => vx + (x - vx) * k;
  const n = Math.ceil(W / step) + 2;
  for (let i = -n; i < n * 2; i++) {
    const a = i * step - W * 0.2, b = a + step, p = quad([a, y], [b, y], [X(b), bot], [X(a), bot]);
    if (X(b) < -20 && b < 0 || X(a) > W + 20 && a > W) continue;
    const c = cols[(i * 7 + 70) % cols.length];
    g.fillStyle = c;
    g.fill(p);
    const ang = Math.atan2(bot - y, X(a) - a);
    brushed(g, p, 0.5, ang, 1.2);
    g.strokeStyle = rgba(line3, 0.55);
    g.lineWidth = L.phone ? 1 : 1.8;
    g.beginPath();
    g.moveTo(a, y);
    g.lineTo(X(a), bot);
    g.stroke();
    for (let j = 0; j < 2; j++) {
      const t = (R() * 0.5 + j * 0.5) ** 1.6, Y = lerp(y, bot, t), xa = lerp(a, X(a), t), xb = lerp(b, X(b), t);
      g.beginPath();
      g.moveTo(xa, Y);
      g.lineTo(xb, Y);
      g.stroke();
    }
  }
}
function couch(g, x, y, w, pal, sun2 = 1) {
  const k = w / 500;
  g.save();
  g.translate(x, y);
  g.scale(k, k);
  const R = rng(5);
  g.fillStyle = "rgba(35,20,60,.42)";
  g.beginPath();
  g.ellipse(256, -4, 268, 17, 0, 0, TAU);
  g.fill();
  for (const fx of [34, 466]) {
    gouache(
      g,
      pathOf([[fx - 11, -26], [fx + 11, -26], [fx + 7, 2], [fx - 7, 2]]),
      pal.wood,
      { tex: 0.4 }
    );
  }
  const back = pathOf(
    curve([
      [30, -40],
      [22, -150],
      [32, -212],
      [84, -238],
      [160, -226],
      [250, -252],
      [340, -226],
      [416, -238],
      [468, -212],
      [478, -150],
      [470, -40]
    ])
  );
  gouache(g, back, pal.base, {
    ang: 1.4,
    tex: 0.45,
    near: [pal.light, pal.dark, pal.base],
    n: 46,
    box: [20, -250, 460, 200],
    R,
    w: 24,
    len: 90,
    a: 0.2
  });
  g.save();
  g.clip(back);
  g.strokeStyle = rgba(pal.deep, 0.5);
  g.lineWidth = 2.2;
  const B = [];
  for (let j = 0; j < 3; j++) for (let i = 0; i < 9; i++) B.push([40 + i * 53 + (j % 2 ? 26 : 0), -206 + j * 36]);
  for (const [bx, by] of B) {
    g.beginPath();
    g.moveTo(bx, by);
    g.quadraticCurveTo(bx + 11, by + 20, bx + 26.5, by + 36);
    g.moveTo(bx, by);
    g.quadraticCurveTo(bx - 11, by + 20, bx - 26.5, by + 36);
    g.stroke();
    g.fillStyle = rgba(pal.light, 0.4);
    g.beginPath();
    g.ellipse(bx + 1, by + 17, 11, 7, 0, 0, TAU);
    g.fill();
  }
  for (const [bx, by] of B) {
    g.fillStyle = pal.deep;
    g.beginPath();
    g.arc(bx, by + 1, 4.6, 0, TAU);
    g.fill();
    g.fillStyle = pal.light;
    g.beginPath();
    g.arc(bx - 1, by - 0.5, 2.6, 0, TAU);
    g.fill();
  }
  const q = g.createLinearGradient(0, -130, 0, -90);
  q.addColorStop(0, rgba(pal.deep, 0));
  q.addColorStop(1, rgba(pal.deep, 0.75));
  g.fillStyle = q;
  g.fillRect(0, -140, 500, 60);
  g.restore();
  g.strokeStyle = rgba(pal.light, 0.95);
  g.lineWidth = 4.5;
  g.lineCap = "round";
  g.stroke(
    pathOf(
      curve([[30, -208], [84, -236], [160, -224], [250, -250], [340, -224], [416, -236], [466, -210]], false),
      false
    )
  );
  gouache(g, rr(44, -84, 412, 62, 10), pal.dark, { tex: 0.4, ang: 0.05 });
  for (let i = 0; i < 3; i++) {
    const cx = 50 + i * 134, p = pathOf(
      curve([
        [cx + 3, -106],
        [cx + 34, -115],
        [cx + 98, -115],
        [cx + 129, -106],
        [cx + 132, -84],
        [cx + 122, -70],
        [cx + 66, -67],
        [cx + 10, -70],
        [cx, -84]
      ])
    );
    gouache(g, p, mix(pal.base, pal.light, 0.22), {
      tex: 0.45,
      near: [pal.light, pal.base],
      n: 12,
      box: [cx, -115, 132, 46],
      R,
      w: 16,
      len: 80,
      a: 0.3
    });
    g.strokeStyle = rgba(pal.deep, 0.55);
    g.lineWidth = 2.2;
    g.stroke(p);
    g.strokeStyle = rgba(mix(pal.light, "#ffffff", 0.25), 0.8);
    g.lineWidth = 3.4;
    g.beginPath();
    g.moveTo(cx + 14, -109.5);
    g.quadraticCurveTo(cx + 66, -117.5, cx + 118, -109.5);
    g.stroke();
  }
  for (const S of [0, 1]) {
    g.save();
    if (S) {
      g.translate(500, 0);
      g.scale(-1, 1);
    }
    const p = pathOf(curve([[4, -24], [2, -104], [-10, -126], [-4, -152], [22, -164], [50, -154], [60, -132], [52, -108], [54, -24], [30, -20]]));
    gouache(g, p, S ? mix(pal.base, pal.dark, 0.35) : mix(pal.base, pal.light, 0.18 * sun2), {
      ang: 1.5,
      tex: 0.5,
      near: [pal.light, pal.dark],
      n: 14,
      box: [0, -160, 56, 140],
      R,
      w: 12,
      len: 70,
      a: 0.25
    });
    g.strokeStyle = rgba(pal.deep, 0.55);
    g.lineWidth = 2.2;
    g.stroke(p);
    g.beginPath();
    for (let i = 0; i < 34; i++) {
      const t = i / 33 * 8.2, r = 20 - t * 2.1;
      g.lineTo(25 + Math.cos(t + 2.4) * r, -133 + Math.sin(t + 2.4) * r * 0.95);
    }
    g.stroke();
    g.strokeStyle = rgba(pal.light, 0.85);
    g.lineWidth = 3.4;
    g.beginPath();
    g.arc(25, -132, 28, 3.3, 5.4);
    g.stroke();
    g.restore();
  }
  g.restore();
}
function outside(g, L) {
  const { x, y, w, h } = L.win, R = rng(12), k = L.k, O = L.opp;
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  const sky = g.createLinearGradient(0, y, 0, y + h * 0.8);
  sky.addColorStop(0, "#9fd6dc");
  sky.addColorStop(1, "#f7f0cf");
  g.fillStyle = sky;
  g.fillRect(x, y, w, h);
  brushed(g, rr(x, y, w, h, 0), 0.3, 0.1, 2);
  const hx = O.x - 62 * k, hw = O.w + 124 * k;
  gouache(g, rr(hx, y - 20, hw, h, 0), "#f2b8a6", {
    near: ["#f8ccb8", "#e9a596", "#fbd9c2"],
    n: 60,
    box: [hx, y, hw, h],
    R,
    w: 26 * k,
    len: 160 * k,
    a: 0.3,
    tex: 0.35
  });
  g.fillStyle = "rgba(255,240,205,.5)";
  g.fillRect(hx, y - 20, 9 * k, h);
  for (const S of [0, 1]) {
    const sx = S ? O.x + O.w + 5 * k : O.x - 43 * k, p = rr(sx, O.y - 3 * k, 38 * k, O.h + 8 * k, 2);
    gouache(g, p, S ? "#3f8f8f" : "#58a9a3", { tex: 0.4 });
    g.strokeStyle = "rgba(20,60,70,.5)";
    g.lineWidth = 1.5 * k;
    for (let i = 1; i < 15; i++) {
      g.beginPath();
      g.moveTo(sx + 5 * k, O.y + i * O.h / 15);
      g.lineTo(sx + 33 * k, O.y + i * O.h / 15);
      g.stroke();
    }
  }
  gouache(g, rr(O.x - 5 * k, O.y - 5 * k, O.w + 10 * k, O.h + 10 * k, 1), "#fdf6e2", { tex: 0.2 });
  g.save();
  g.beginPath();
  g.rect(O.x, O.y, O.w, O.h);
  g.clip();
  gouache(g, rr(O.x, O.y, O.w, O.h, 0), "#e9c04e", {
    near: ["#f2d067", "#dcae3e"],
    n: 40,
    box: [O.x, O.y, O.w, O.h],
    R,
    w: 20 * k,
    len: 120 * k,
    a: 0.3,
    tex: 0.35
  });
  g.fillStyle = "rgba(255,246,205,.5)";
  for (let i = 0; i < O.w / (16 * k); i++) g.fillRect(O.x + i * 16 * k, O.y, 5 * k, O.floor - O.y);
  const sh = g.createLinearGradient(0, O.y, 0, O.y + 46 * k);
  sh.addColorStop(0, "rgba(120,70,60,.5)");
  sh.addColorStop(1, "rgba(120,70,60,0)");
  g.fillStyle = sh;
  g.fillRect(O.x, O.y, O.w, 46 * k);
  gouache(g, rr(O.x, O.floor, O.w, O.h, 0), "#a7698a", {
    near: ["#b87a98", "#94597b"],
    n: 20,
    box: [O.x, O.floor, O.w, O.h],
    R,
    w: 8 * k,
    len: 140 * k,
    a: 0.4
  });
  g.fillStyle = "#fbf0d8";
  g.fillRect(O.x, O.floor - 5 * k, O.w, 5 * k);
  {
    const [a, b, c, d] = L.foe.beam;
    g.fillStyle = "#ffe9a4";
    g.fill(quad(a, b, c, d));
    brushed(g, quad(a, b, c, d), 0.3);
  }
  couch(g, L.foe.couch.x, L.foe.couch.y, L.foe.couch.w, PAL.theirs, 0.4);
  shelf(g, L.foe.shelf.x, L.foe.shelf.y, L.foe.shelf.w, k * 0.6);
  g.restore();
  const gy = L.hedge.y + L.hedge.h * 0.4;
  gouache(g, rr(x, gy, w, h, 0), "#a9c964", {
    near: ["#c7db7c", "#8fb556", "#d9e58c"],
    n: 50,
    box: [x, gy, w, y + h - gy],
    R,
    w: 14 * k,
    len: 60 * k,
    a: 0.5,
    tex: 0.3
  });
  for (let i = 0; i < w / (22 * k); i++) {
    const X = x + R() * w, Y = gy + 26 * k + R() * (y + h - gy - 30 * k), c = ["#fff6e6", "#f07f95", "#f7cf52", "#fff6e6", "#b48ad6"][i % 5];
    g.strokeStyle = "#6d9a4c";
    g.lineWidth = 1.3 * k;
    g.beginPath();
    g.moveTo(X, Y);
    g.lineTo(X + 1, Y + 12 * k);
    g.stroke();
    g.fillStyle = c;
    for (let j = 0; j < 5; j++) {
      g.beginPath();
      g.arc(X + Math.cos(j * 1.26) * 3 * k, Y + Math.sin(j * 1.26) * 3 * k, 2.4 * k, 0, TAU);
      g.fill();
    }
  }
  const hz = g.createLinearGradient(0, y + h - 40 * k, 0, y + h);
  hz.addColorStop(0, "rgba(255,248,210,0)");
  hz.addColorStop(1, "rgba(255,248,210,.55)");
  g.fillStyle = hz;
  g.fillRect(x, y + h - 40 * k, w, 40 * k);
  g.restore();
}
function paintHedge(L, dpr) {
  const { win, hedge: hedge3, k } = L, pad = 34 * k, w = win.w, h = hedge3.h + pad;
  const c = canvas(w * dpr, h * dpr), g = brushOf(c), R = rng(21);
  g.scale(dpr, dpr);
  const bush = (bx, by, r2, tones) => {
    gouache(g, pathOf(furry(ell(bx, by, r2 * 1.16, r2 * 0.74, 0, 60), 9 * k, 13 * k, R, 0.5)), tones[2], { tex: 0.4 });
    g.fillStyle = rgba(tones[3], 0.7);
    g.fill(pathOf(furry(ell(bx + r2 * 0.16, by + r2 * 0.24, r2 * 0.9, r2 * 0.48, 0, 40), 7 * k, 11 * k, R, 0.5)));
    for (let i = 0; i < r2 * 2.6 / k; i++) {
      const a = R() * TAU, q = Math.sqrt(R()) * r2, X = bx + Math.cos(a) * q * 1.25, Y = by + Math.sin(a) * q * 0.8, l = (7 + R() * 9) * k;
      const shade = clamp((Y - by) / r2 * 0.5 + 0.5) * 0.7 + clamp((X - bx) / r2 * 0.5 + 0.5) * 0.3 + (R() - 0.5) * 0.35;
      g.fillStyle = tones[clamp(Math.floor(shade * tones.length), 0, tones.length - 1)];
      g.fill(leafPath(X, Y, l, l * 0.3, R() * TAU));
    }
  };
  const light = ["#d3e07c", "#a5c660", "#7aa850", "#558a54"], deep = ["#b9d886", "#7fb474", "#4f8f6c", "#3c7565"];
  const r = hedge3.h * 0.62, n = Math.ceil(w / (r * 1.5));
  for (let i = 0; i <= n; i++) bush(w * i / n, pad * 0.7 + r * 0.8, r * (i === 0 || i === n ? 1.25 : 0.9 + R() * 0.2), i % 2 ? light : deep);
  return c;
}
function windowFrame(g, L) {
  const { x, y, w, h } = L.win, k = L.k, d = 17 * k;
  const wood = (p2, c, a = 0) => gouache(g, p2, c, { tex: 0.35, ang: a });
  wood(quad([x - d, y - d], [x + w + d, y - d], [x + w, y], [x, y]), "#9cbcb0");
  wood(quad([x - d, y - d], [x, y], [x, y + h], [x - d, y + h + d]), "#86a9a2", 1.57);
  wood(quad([x + w + d, y - d], [x + w, y], [x + w, y + h], [x + w + d, y + h + d]), "#fff4d2", 1.57);
  g.strokeStyle = "rgba(30,60,70,.35)";
  g.lineWidth = 1.4 * k;
  g.strokeRect(x, y, w, h);
  const s = L.sill, p = quad([x - d, y + h - 2 * k], [x + w + d, y + h - 2 * k], [s.x + s.w, s.y + s.h * 0.5], [s.x, s.y + s.h * 0.5]);
  wood(p, "#fff3cd");
  wood(rr(s.x, s.y + s.h * 0.5, s.w, s.h * 0.55, 3 * k), "#c8d9c6");
  g.fillStyle = "rgba(255,255,255,.7)";
  g.fillRect(s.x, s.y + s.h * 0.5, s.w, 2.4 * k);
  g.fillStyle = "rgba(20,45,60,.38)";
  g.fill(
    quad(
      [s.x + 14 * k, s.y + s.h * 1.05],
      [s.x + s.w, s.y + s.h * 1.05],
      [s.x + s.w - 8 * k, s.y + s.h * 1.05 + 13 * k],
      [s.x + 40 * k, s.y + s.h * 1.05 + 13 * k]
    )
  );
}
function plant(g, x, y, s) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.lineCap = "round";
  const f = [[-0.5, 250], [-1.05, 215], [0.1, 285], [-1.5, 160], [0.55, 220], [-0.2, 200], [-0.8, 290], [0.9, 150]];
  for (const [a, l] of f) {
    const ex = Math.sin(a) * l, ey = -60 - Math.cos(a) * l, mx = Math.sin(a * 0.5) * l * 0.5, my = -60 - l * 0.62;
    g.strokeStyle = "#2f6b4c";
    g.lineWidth = 3.4;
    g.beginPath();
    g.moveTo(0, -60);
    g.quadraticCurveTo(mx, my, ex, ey);
    g.stroke();
    const n = 12;
    for (let i = 3; i <= n; i++) {
      const t = i / n, X = (1 - t) ** 2 * 0 + 2 * t * (1 - t) * mx + t * t * ex, Y = (1 - t) ** 2 * -60 + 2 * t * (1 - t) * my + t * t * ey, d = Math.atan2(ey - my, ex - mx) * t + Math.atan2(my + 60, mx) * (1 - t), len = 58 * Math.sin(0.5 + t * 2.3) + 12;
      for (const S of [-1, 1]) {
        g.fillStyle = S < 0 ? ["#86c07a", "#6cb06f"][i % 2] : ["#3f8a5e", "#347653"][i % 2];
        g.fill(leafPath(X, Y, len, 7.5, d + S * 0.95));
      }
    }
  }
  const pot = pathOf([[-44, -72], [44, -72], [33, 0], [-33, 0]]);
  gouache(g, pot, "#e9e2d0", { tex: 0.4 });
  g.save();
  g.clip(pot);
  g.fillStyle = "#4d7fc0";
  for (let i = 0; i < 9; i++) {
    g.beginPath();
    g.moveTo(-50 + i * 12, -46);
    g.lineTo(-44 + i * 12, -34);
    g.lineTo(-38 + i * 12, -46);
    g.lineTo(-44 + i * 12, -58);
    g.fill();
  }
  g.fillStyle = "rgba(80,60,120,.3)";
  g.fillRect(12, -80, 60, 90);
  g.restore();
  gouache(g, rr(-49, -82, 98, 15, 4), "#f6f0de", { tex: 0.3 });
  g.restore();
}
function shelf(g, x, y, w, k) {
  gouache(g, rr(x - w / 2, y, w, 10 * k, 2), "#e9dcc0", { tex: 0.4 });
  g.fillStyle = "rgba(15,35,50,.35)";
  g.fill(quad([x - w / 2 + 6 * k, y + 10 * k], [x + w / 2, y + 10 * k], [x + w / 2 + 10 * k, y + 22 * k], [x - w / 2 + 24 * k, y + 22 * k]));
  g.strokeStyle = "#c9b98f";
  g.lineWidth = 4 * k;
  for (const S of [-1, 1]) {
    g.beginPath();
    g.moveTo(x + S * w * 0.34, y + 10 * k);
    g.quadraticCurveTo(x + S * w * 0.34, y + 26 * k, x + S * w * 0.2, y + 10 * k);
    g.stroke();
  }
}
function paintRoom(L, dpr) {
  const { W, H, k } = L, c = canvas(W * dpr, H * dpr), g = c.getContext("2d");
  g.scale(dpr, dpr);
  const R = rng(41), w = L.win;
  const wall = rr(0, 0, W, L.floor, 0);
  g.fillStyle = PAL.wall;
  g.fill(wall);
  let q = g.createRadialGradient(w.x + w.w * 0.55, w.y + w.h * 0.7, w.w * 0.3, w.x + w.w * 0.55, w.y + w.h * 0.6, w.w * 1.05);
  q.addColorStop(0, rgba(PAL.wallLit, 0.95));
  q.addColorStop(0.6, rgba(PAL.wallLit, 0.1));
  q.addColorStop(1, rgba(PAL.wallDark, 0.75));
  g.fillStyle = q;
  g.fill(wall);
  wallpaper(g, [-30, L.phone ? L.sill.y - 12 : -10, W + 60, L.floor], R, PAL, L.paper);
  brushed(g, wall, 0.26, 1.5, 1.4);
  q = g.createLinearGradient(0, 0, 0, L.floor);
  q.addColorStop(0, "rgba(15,35,60,.35)");
  q.addColorStop(0.35, "rgba(15,35,60,0)");
  g.fillStyle = q;
  g.fill(wall);
  outside(g, L);
  windowFrame(g, L);
  for (const { x, y, w: cw, h: ch } of L.curtains) {
    q = g.createLinearGradient(x - cw * 0.3, 0, x + cw * 1.35, 0);
    q.addColorStop(0, "rgba(12,30,50,0)");
    q.addColorStop(0.35, "rgba(12,30,50,.42)");
    q.addColorStop(0.8, "rgba(12,30,50,.42)");
    q.addColorStop(1, "rgba(12,30,50,0)");
    g.fillStyle = q;
    g.fillRect(x - cw * 0.3, y, cw * 1.65, ch * 1.02);
  }
  const s = L.skirt;
  gouache(g, rr(-5, L.floor - s, W + 10, s, 0), "#8fb5a6", { tex: 0.35 });
  g.fillStyle = "rgba(255,250,220,.35)";
  g.fillRect(0, L.floor - s, W, 2 * k);
  g.fillStyle = "rgba(20,40,60,.35)";
  g.fillRect(0, L.floor - 3 * k, W, 3 * k);
  const fl = new Path2D();
  fl.rect(0, L.floor, W, H);
  g.save();
  g.clip(fl);
  boards(g, L, PAL.floor, PAL.floorLine, rng(2));
  q = g.createLinearGradient(0, L.floor, 0, L.floor + 60 * k);
  q.addColorStop(0, "rgba(40,20,60,.42)");
  q.addColorStop(1, "rgba(40,20,60,0)");
  g.fillStyle = q;
  g.fillRect(0, L.floor, W, 60 * k);
  g.restore();
  const [a, b, d, e] = L.you.beam, at4 = (u, v) => {
    const t = [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], z = [lerp(e[0], d[0], u), lerp(e[1], d[1], u)];
    return [lerp(t[0], z[0], v), lerp(t[1], z[1], v)];
  };
  const panes = new Path2D();
  for (const [u0, u1] of [[0, 0.485], [0.515, 1]])
    for (const [v0, v1] of [[0, 0.4], [0.45, 1]])
      panes.addPath(quad(at4(u0, v0), at4(u1, v0), at4(u1, v1), at4(u0, v1)));
  g.save();
  g.globalAlpha = 0.22;
  g.fillStyle = "#ffdc9c";
  g.fill(quad(at4(-0.03, -0.02), at4(1.03, -0.02), at4(1.05, 1.04), at4(-0.05, 1.04)));
  g.restore();
  g.save();
  g.clip(fl);
  g.clip(panes);
  boards(g, L, PAL.lit, PAL.litLine, rng(2));
  g.restore();
  g.save();
  g.globalCompositeOperation = "screen";
  q = g.createLinearGradient(0, w.y + w.h, 0, d[1]);
  q.addColorStop(0, "rgba(255,232,160,.34)");
  q.addColorStop(1, "rgba(255,232,160,.05)");
  g.fillStyle = q;
  g.fill(quad([w.x + w.w * 0.16, L.sill.y + L.sill.h], [w.x + w.w * 0.8, L.sill.y + L.sill.h], b, d, e, a));
  g.restore();
  if (L.plant) plant(g, ...L.plant);
  couch(g, L.you.couch.x, L.you.couch.y, L.you.couch.w, PAL.couch);
  shelf(g, L.you.shelf.x, L.you.shelf.y, L.you.shelf.w, k);
  q = g.createRadialGradient(W * 0.46, H * 0.42, Math.min(W, H) * 0.5, W * 0.46, H * 0.45, Math.max(W, H) * 0.68);
  q.addColorStop(0, "rgba(25,15,60,0)");
  q.addColorStop(1, "rgba(25,15,60,.42)");
  g.fillStyle = q;
  g.fillRect(0, 0, W, H);
  return c;
}
function paintLap(L, dpr) {
  const { W, H } = L, top = L.lap.y, c = canvas(W * dpr, (H - top + 60) * dpr), g = c.getContext("2d");
  g.scale(dpr, dpr);
  g.translate(0, 60 - top);
  const R = rng(8), [sw, sh] = L.lap.stitch, edge2 = (x) => edgeAt(L.lap, x);
  const outline = new Path2D();
  outline.moveTo(-10, H + 10);
  for (let x = -10; x <= W + 10; x += 8) outline.lineTo(x, edge2(x));
  outline.lineTo(W + 10, H + 10);
  g.save();
  g.shadowColor = "rgba(25,12,55,.55)";
  g.shadowBlur = 26 * dpr;
  g.shadowOffsetY = -5 * dpr;
  g.fillStyle = PAL.knitDark;
  g.fill(outline);
  g.restore();
  g.save();
  g.clip(outline);
  const rows = Math.ceil((H - top + 40) / sh), cols = Math.ceil(W / sw) + 1;
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const x = i * sw, y = edge2(x) + j * sh + 1;
      if (y > H + 10) continue;
      let col = PAL.knit;
      if (j < 3) col = j === 1 ? PAL.knitRed : PAL.knitPale;
      else if (j > 5 && j < 13) col = CHART[j - 6][i % 22] === "#" ? mix(PAL.knit, PAL.knitPale, 0.38) : PAL.knit;
      else if (j === 14) col = i % 2 ? PAL.knitRed : PAL.knitPale;
      else if (j === 15) col = PAL.knitRed;
      else if (j > 16) col = (i + (j % 12 < 6 ? 0 : 4)) % 8 === 0 && j % 6 === 1 ? PAL.knitPale : PAL.knit;
      const n = (R() - 0.5) * 0.16;
      col = n > 0 ? mix(col, "#ffffff", n) : mix(col, "#1f2a60", -n * 1.4);
      g.fillStyle = col;
      g.beginPath();
      g.ellipse(x - sw * 0.23, y, sw * 0.33, sh * 0.68, -0.5, 0, TAU);
      g.fill();
      g.fillStyle = mix(col, "#1c2458", 0.17);
      g.beginPath();
      g.ellipse(x + sw * 0.23, y, sw * 0.33, sh * 0.68, 0.5, 0, TAU);
      g.fill();
      g.fillStyle = "rgba(255,255,255,.16)";
      g.beginPath();
      g.ellipse(x - sw * 0.28, y - sh * 0.16, sw * 0.13, sh * 0.4, -0.5, 0, TAU);
      g.fill();
    }
  for (const [fx, fw, al] of L.lap.folds) {
    const q2 = g.createLinearGradient(fx - fw, 0, fx + fw, 0);
    q2.addColorStop(0, "rgba(20,18,70,0)");
    q2.addColorStop(0.5, `rgba(20,18,70,${al})`);
    q2.addColorStop(0.56, `rgba(255,255,255,${al * 0.3})`);
    q2.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = q2;
    g.fillRect(fx - fw, top - 60, fw * 2, H);
  }
  const q = g.createLinearGradient(0, top, 0, H);
  q.addColorStop(0, "rgba(255,240,190,.16)");
  q.addColorStop(0.35, "rgba(255,240,190,0)");
  q.addColorStop(1, "rgba(18,14,64,.5)");
  g.fillStyle = q;
  g.fillRect(0, top - 60, W, H);
  g.restore();
  return c;
}
function paintCurtain(w, h, px, flip) {
  const c = canvas(w * px, h * px), g = c.getContext("2d");
  g.scale(px, px);
  if (flip) {
    g.translate(w, 0);
    g.scale(-1, 1);
  }
  const n = 6;
  for (let i = 0; i < n; i++) {
    const a = i / n * w, b = (i + 1.25) / n * w, m = h * (0.972 - i % 2 * 0.014), p = new Path2D();
    p.moveTo(a, 0);
    p.lineTo(b, 0);
    p.quadraticCurveTo(b - w * 0.02, h * 0.5, b + w * 0.03, m);
    p.quadraticCurveTo((a + b) / 2, h * 1.02, a - w * 0.01, m);
    p.closePath();
    const q = g.createLinearGradient(a, 0, b, 0);
    q.addColorStop(0, "#fff6dd");
    q.addColorStop(0.45, "#fbdcc8");
    q.addColorStop(1, "#dba9b4");
    g.fillStyle = q;
    g.fill(p);
    brushed(g, p, 0.35, 1.57, 0.8);
    g.save();
    g.clip(p);
    for (let y = 12; y < h; y += w * 0.24)
      for (let j = 0; j < 2; j++) {
        g.fillStyle = "rgba(201,54,84,.62)";
        g.beginPath();
        g.ellipse(a + (b - a) * (0.28 + j * 0.5), y + (j + i % 2) * w * 0.12, w * 0.022, w * 0.03, 0, 0, TAU);
        g.fill();
      }
    g.restore();
  }
  return c;
}
var PAL, quad, rr, FACE, FISH, CHART;
var init_room = __esm({
  "src/table/games/cats/paint/room.ts"() {
    "use strict";
    init_layout();
    init_tools();
    PAL = {
      wall: "#2f716c",
      wallLit: "#4b9184",
      wallDark: "#1d4a50",
      leaf: "#5da596",
      leafDark: "#245b5b",
      bird: "#e6a9a0",
      trim: "#bcd3c4",
      trimLit: "#fbf3dc",
      trimDark: "#7ea39b",
      floor: ["#83698b", "#8d7192", "#795f84", "#937899"],
      floorLine: "#4d3c5c",
      lit: ["#ffe58f", "#ffeca6", "#fbdb80", "#fff1b8"],
      litLine: "#e2a35f",
      couch: { base: "#c43f63", dark: "#8a2850", light: "#ec7c93", deep: "#6b1f45", wood: "#5a3340" },
      theirs: { base: "#5a86c9", dark: "#3c5fa0", light: "#93b6e4", deep: "#2c4680", wood: "#7a4a3a" },
      enamel: "#2f58b8",
      enamelDark: "#1f3d8c",
      brass: "#f0c758",
      brassDark: "#b07f2c",
      knit: "#4d68b8",
      knitDark: "#3a5099",
      knitPale: "#eef0ea",
      knitRed: "#e2607a",
      sick: "#8fae3a"
    };
    quad = (...p) => pathOf(p);
    rr = (x, y, w, h, r) => {
      const p = new Path2D();
      p.roundRect(x, y, w, h, r);
      return p;
    };
    FACE = ["#.....#", "##...##", "#######", "#.###.#", "#######", "###.###", ".#####."];
    FISH = [".........", "..###...#", ".#####.##", "##.#####.", ".#####.##", "..###...#", "........."];
    CHART = FACE.map((f, i) => f + "..." + FISH[i] + "...");
  }
});

// src/table/games/cats/paint/signs.ts
function kibble(g, x, y, s, i) {
  const c = ["#c98a4e", "#e0a866", "#b26f45", "#dc7f5f", "#efc37f"][i % 5];
  g.save();
  g.translate(x, y);
  g.rotate(KIB[i % 260][3] * 6.28);
  g.scale(s, s);
  g.fillStyle = "rgba(70,35,40,.55)";
  g.beginPath();
  g.ellipse(0.7, 0.9, 5.6, 3.6, 0, 0, TAU);
  g.moveTo(-3, 0);
  g.lineTo(-8.4, -3.4);
  g.lineTo(-8, 4.6);
  g.fill();
  g.fillStyle = c;
  g.beginPath();
  g.ellipse(0, 0, 5.4, 3.3, 0, 0, TAU);
  g.moveTo(-3, 0);
  g.lineTo(-8.6, -3.6);
  g.lineTo(-8.2, 3.6);
  g.fill();
  g.fillStyle = "rgba(255,240,200,.5)";
  g.beginPath();
  g.ellipse(1, -1.2, 2.6, 1, 0, 0, TAU);
  g.fill();
  g.restore();
}
function bowl(g, x, y, w, fill2, sick) {
  const k = w / 150;
  g.save();
  g.translate(x, y);
  g.scale(k, k);
  g.fillStyle = "rgba(35,20,60,.42)";
  g.beginPath();
  g.ellipse(10, 0, 82, 13, 0, 0, TAU);
  g.fill();
  const rim = -52, m = Math.min(1.5, fill2), top = m * 34;
  g.fillStyle = PAL.enamelDark;
  g.beginPath();
  g.ellipse(0, rim, 74, 15, 0, 0, TAU);
  g.fill();
  g.fillStyle = "#e9eef4";
  g.beginPath();
  g.ellipse(0, rim, 69, 12.4, 0, 0, TAU);
  g.fill();
  if (fill2 > 0) {
    const n = Math.round(30 + 80 * m);
    g.save();
    const pile = [];
    for (let i = 0; i < n; i++) {
      const [a, b, c] = KIB[i], r = Math.sqrt(a), th = b * TAU, px = Math.cos(th) * r * 62, h = (1 - r * r) * top;
      pile.push([px, rim + Math.sin(th) * r * 9 - h * (0.35 + c * 0.65), i]);
    }
    g.fillStyle = "#7d4a3c";
    g.beginPath();
    g.ellipse(0, rim, 65, 11, 0, 0, TAU);
    g.fill();
    g.beginPath();
    g.moveTo(-60, rim);
    g.quadraticCurveTo(-22, rim - top * 1.55, 0, rim - top * 0.96);
    g.quadraticCurveTo(22, rim - top * 1.55, 60, rim);
    g.fill();
    pile.sort((p, q) => p[1] - q[1]);
    for (const [px, py, i] of pile) kibble(g, px, py, 1, i);
    g.restore();
  }
  const body = pathOf([
    ...ell(0, rim, 74, 15, 0, 40).slice(0, 21).reverse(),
    [-74, rim],
    [-60, -6],
    ...ell(0, -7, 60, 11, 0, 40).slice(0, 21).reverse(),
    [60, -6],
    [74, rim]
  ]);
  gouache(g, body, sick ? "#6f8f35" : PAL.enamel, { tex: 0.4 });
  g.save();
  g.clip(body);
  g.fillStyle = sick ? "rgba(40,60,20,.4)" : rgba(PAL.enamelDark, 0.55);
  g.beginPath();
  g.moveTo(34, -60);
  g.quadraticCurveTo(40, -20, 20, 8);
  g.lineTo(90, 8);
  g.lineTo(90, -60);
  g.fill();
  g.fillStyle = "rgba(255,255,255,.35)";
  g.beginPath();
  g.moveTo(-64, -44);
  g.quadraticCurveTo(-56, -14, -46, -2);
  g.lineTo(-52, -2);
  g.quadraticCurveTo(-66, -20, -70, -44);
  g.fill();
  g.restore();
  g.strokeStyle = "#f2f5f8";
  g.lineWidth = 4;
  g.beginPath();
  g.ellipse(0, rim, 73, 14.6, 0, 0.02, Math.PI - 0.02);
  g.stroke();
  g.restore();
}
function yarn(g, x, y, r, on) {
  g.save();
  g.translate(x, y);
  g.fillStyle = "rgba(15,10,50,.4)";
  g.beginPath();
  g.ellipse(r * 0.1, r * 0.92, r * 1.05, r * 0.24, 0, 0, TAU);
  g.fill();
  const p = new Path2D();
  p.arc(0, 0, r, 0, TAU);
  const col = on ? "#e2607a" : "#8f86a8";
  g.fillStyle = mix(col, "#2a1846", 0.3);
  g.fill(p);
  g.save();
  g.clip(p);
  g.lineCap = "round";
  for (const [a2, n] of [[0.5, 9], [-0.9, 8], [1.5, 7]]) {
    g.save();
    g.rotate(a2);
    for (let i = -n; i <= n; i++) {
      const u = i / n;
      g.strokeStyle = mix(col, i % 2 ? "#ffffff" : "#5a1d46", i % 2 ? 0.22 : 0.12);
      g.lineWidth = r * 0.13;
      g.beginPath();
      g.ellipse(0, u * r * 0.5, r * 1.02, r * 0.62, 0, Math.PI * (1.12 + 0.1 * Math.abs(u)), Math.PI * (1.88 - 0.1 * Math.abs(u)));
      g.stroke();
    }
    g.restore();
  }
  const q = g.createRadialGradient(-r * 0.4, -r * 0.5, r * 0.1, 0, 0, r * 1.1);
  q.addColorStop(0, "rgba(255,255,255,.35)");
  q.addColorStop(0.5, "rgba(255,255,255,0)");
  q.addColorStop(1, "rgba(40,10,60,.5)");
  g.fillStyle = q;
  g.fillRect(-r, -r, r * 2, r * 2);
  g.restore();
  g.strokeStyle = "rgba(25,12,55,.35)";
  g.lineWidth = r * 0.2;
  const A = new Path2D();
  A.arc(0, 0, r * 0.52, -0.2, Math.PI * 1.32, false);
  g.save();
  g.translate(r * 0.05, r * 0.07);
  g.stroke(A);
  g.restore();
  g.strokeStyle = "#fff6e4";
  g.lineWidth = r * 0.17;
  g.stroke(A);
  const a = Math.PI * 1.32, hx = Math.cos(a) * r * 0.52, hy = Math.sin(a) * r * 0.52;
  g.fillStyle = "#fff6e4";
  g.save();
  g.translate(hx, hy);
  g.rotate(a + Math.PI / 2);
  g.beginPath();
  g.moveTo(r * 0.42, 0);
  g.lineTo(-r * 0.06, -r * 0.3);
  g.lineTo(-r * 0.06, r * 0.3);
  g.fill();
  g.restore();
  g.restore();
}
function clock(g, x, y, r, round, on) {
  g.save();
  g.translate(x, y);
  g.fillStyle = "rgba(15,10,50,.4)";
  g.beginPath();
  g.ellipse(r * 0.1, r * 1.12, r * 1.08, r * 0.24, 0, 0, TAU);
  g.fill();
  for (const S of [-1, 1]) {
    g.save();
    g.rotate(S * 0.62);
    g.fillStyle = "#d9a93f";
    g.beginPath();
    g.arc(0, -r * 1.12, r * 0.36, Math.PI, 0);
    g.fill();
    g.fillStyle = "#f7dc86";
    g.beginPath();
    g.arc(-r * 0.06, -r * 1.14, r * 0.24, Math.PI, 0);
    g.fill();
    g.restore();
    g.save();
    g.rotate(S * 0.5);
    g.fillStyle = "#7a5a2a";
    g.fillRect(-r * 0.07, r * 0.85, r * 0.14, r * 0.35);
    g.restore();
  }
  g.fillStyle = "#7a5a2a";
  g.fillRect(-r * 0.06, -r * 1.36, r * 0.12, r * 0.4);
  const d = new Path2D();
  d.arc(0, 0, r, 0, TAU);
  gouache(g, d, on ? "#3f9c8c" : "#7d8aa0", { tex: 0.35 });
  const f = new Path2D();
  f.arc(0, 0, r * 0.83, 0, TAU);
  gouache(g, f, "#fdf6e4", { tex: 0.2 });
  const a0 = -Math.PI / 2, A = (i) => a0 + i / 10 * TAU;
  g.fillStyle = "rgba(247,207,82,.6)";
  g.beginPath();
  g.moveTo(0, 0);
  g.arc(0, 0, r * 0.8, a0, A(round));
  g.fill();
  for (let i = 0; i < 10; i++) {
    const p = A(i);
    g.fillStyle = i <= round && i ? "#c93654" : INK;
    g.beginPath();
    g.arc(Math.cos(p) * r * 0.66, Math.sin(p) * r * 0.66, i % 5 ? r * 0.055 : r * 0.095, 0, TAU);
    g.fill();
  }
  g.strokeStyle = INK;
  g.lineWidth = r * 0.1;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(-Math.cos(A(round)) * r * 0.14, -Math.sin(A(round)) * r * 0.14);
  g.lineTo(Math.cos(A(round)) * r * 0.52, Math.sin(A(round)) * r * 0.52);
  g.stroke();
  g.fillStyle = "#c93654";
  g.beginPath();
  g.arc(0, 0, r * 0.1, 0, TAU);
  g.fill();
  g.restore();
}
function basket(g, x, y, w, full) {
  const k = w / 170;
  g.save();
  g.translate(x, y);
  g.scale(k, k);
  g.fillStyle = "rgba(15,10,50,.42)";
  g.beginPath();
  g.ellipse(6, 0, 92, 15, 0, 0, TAU);
  g.fill();
  g.fillStyle = "#6b4636";
  g.beginPath();
  g.ellipse(0, -62, 80, 20, 0, 0, TAU);
  g.fill();
  g.fillStyle = "#f2e6d0";
  g.beginPath();
  g.ellipse(0, -60, 72, 16, 0, 0, TAU);
  g.fill();
  const br = 0, back = (cx, cy, rx, ry, c, c2, flip) => {
    g.fillStyle = c;
    g.beginPath();
    g.ellipse(cx, cy, rx, ry + br, 0, Math.PI, 0);
    g.lineTo(cx + rx, cy + 12);
    g.lineTo(cx - rx, cy + 12);
    g.fill();
    g.strokeStyle = c2;
    g.lineWidth = 5;
    for (let i = -1; i < 2; i++) {
      g.beginPath();
      g.moveTo(cx + i * rx * 0.36, cy - (ry + br) * Math.sqrt(1 - (i * 0.36) ** 2));
      g.quadraticCurveTo(cx + i * rx * 0.36 + 4 * flip, cy - ry * 0.6, cx + i * rx * 0.38 + 2, cy - ry * 0.32);
      g.stroke();
    }
  };
  if (full) back(-26, -58, 44, 34, "#d88f4c", "#b4662d", 1);
  if (full) back(34, -58, 38, 26, "#5b5f78", "#474a62", -1);
  g.fillStyle = "#d88f4c";
  if (full) for (const S of [-1, 1]) {
    g.beginPath();
    g.moveTo(-40 + S * 15 - 7, -84 - br);
    g.lineTo(-40 + S * 18, -106 - br);
    g.lineTo(-40 + S * 15 + 9, -80 - br);
    g.fill();
  }
  const b = pathOf([
    ...ell(0, -62, 82, 20, 0, 40).slice(0, 21).reverse(),
    [-82, -62],
    [-68, -8],
    ...ell(0, -9, 68, 14, 0, 40).slice(0, 21).reverse(),
    [68, -8],
    [82, -62]
  ]);
  gouache(g, b, "#c79a62", { tex: 0.4 });
  g.save();
  g.clip(b);
  for (let j = 0; j < 6; j++)
    for (let i = 0; i < 17; i++) {
      g.fillStyle = (i + j) % 2 ? "#a87545" : "#dcb57e";
      g.beginPath();
      g.ellipse(-84 + i * 10.6, -52 + j * 9.6 + 14 * Math.sqrt(Math.max(0, 1 - ((-84 + i * 10.6) / 84) ** 2)), 6.4, 4, 0, 0, TAU);
      g.fill();
    }
  g.fillStyle = "rgba(50,25,60,.3)";
  g.fillRect(24, -90, 90, 110);
  g.restore();
  g.strokeStyle = "#e6c391";
  g.lineWidth = 7;
  g.beginPath();
  g.ellipse(0, -61, 81, 20, 0, 0.02, Math.PI - 0.02);
  g.stroke();
  g.strokeStyle = "#a87545";
  g.lineWidth = 2;
  g.setLineDash([6, 7]);
  g.beginPath();
  g.ellipse(0, -61, 81, 20, 0, 0.02, Math.PI - 0.02);
  g.stroke();
  g.setLineDash([]);
  g.save();
  g.translate(44, -18);
  g.rotate(-0.1);
  g.fillStyle = "rgba(25,12,55,.3)";
  g.fill(rr(-24, -13, 52, 31, 4));
  const p = rr(-26, -16, 52, 31, 4);
  gouache(g, p, "#fbf3dd", { tex: 0.3 });
  g.restore();
  g.restore();
}
function sun(g, x, y, r) {
  g.save();
  g.translate(x, y);
  g.scale(r / 50, r / 50);
  g.fillStyle = "#f7a93a";
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * TAU, l = i % 2 ? 46 : 52;
    g.beginPath();
    g.moveTo(Math.cos(a - 0.17) * 30, Math.sin(a - 0.17) * 30);
    g.lineTo(Math.cos(a) * l, Math.sin(a) * l);
    g.lineTo(Math.cos(a + 0.17) * 30, Math.sin(a + 0.17) * 30);
    g.fill();
  }
  gouache(g, pathOf(ell(0, 0, 31, 31, 0, 50)), "#ffd447", { tex: 0.4, near: ["#ffe58a", "#fbb93c"], n: 14, box: [-30, -30, 60, 60], R: rng(3), w: 8, len: 30, a: 0.35 });
  g.strokeStyle = "rgba(255,250,215,.85)";
  g.lineWidth = 4;
  g.lineCap = "round";
  g.beginPath();
  g.arc(0, 0, 23, 3.4, 4.7);
  g.stroke();
  g.restore();
}
function blanket(g, x, y, s) {
  const R = rng(15);
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.lineCap = "round";
  g.strokeStyle = "#3a3350";
  g.lineWidth = 11;
  g.stroke(pathOf(curve([[34, -5], [56, -2], [68, -14], [64, -32]], false), false));
  const p = pathOf(curve([
    [-52, 3],
    [-50, -22],
    [-38, -52],
    [-33, -78],
    [-33, -104],
    [-14, -92],
    [0, -95],
    [15, -92],
    [34, -105],
    [33, -78],
    [40, -50],
    [50, -22],
    [54, 3],
    [26, 7],
    [2, 4],
    [-26, 7]
  ]));
  gouache(g, p, "#e8dcc2", { tex: 0.35, near: ["#f6eedb", "#d5c4a4"], n: 22, box: [-55, -105, 112, 112], R, w: 9, len: 60, a: 0.3, ang: 1.4 });
  g.save();
  g.clip(p);
  for (let i = 0; i < 8; i++) {
    g.strokeStyle = ["#c93654", "#4d68b8", "#e9b64a"][i % 3];
    g.globalAlpha = 0.82;
    g.lineWidth = i % 3 ? 3.4 : 6;
    const yy = -96 + i * 15;
    g.beginPath();
    g.moveTo(-60, yy + 12);
    g.quadraticCurveTo(0, yy - 5, 60, yy + 12);
    g.stroke();
  }
  g.globalAlpha = 1;
  g.fillStyle = "rgba(60,35,80,.26)";
  g.fill(pathOf(curve([[12, -92], [36, -108], [58, -30], [60, 10], [22, 10], [30, -40]])));
  g.strokeStyle = "rgba(80,50,80,.4)";
  g.lineWidth = 2.4;
  for (const [a, b, c, d] of [[-18, -70, -34, 2], [8, -66, 4, 3], [24, -60, 32, 2]]) {
    g.beginPath();
    g.moveTo(a, b);
    g.quadraticCurveTo((a + c) / 2 + 5, (b + d) / 2, c, d);
    g.stroke();
  }
  g.restore();
  g.strokeStyle = "#fbf3dd";
  g.lineWidth = 2;
  for (let i = 0; i < 17; i++) {
    const X = -50 + i * 6.4;
    g.beginPath();
    g.moveTo(X, 3 + Math.sin(i * 0.8) * 2);
    g.lineTo(X + (R() - 0.5) * 3, 11);
    g.stroke();
  }
  g.restore();
}
function drape(g, x, y, s) {
  const R = rng(16);
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  const p = pathOf(curve([[-54, 4], [-50, -20], [-36, -44], [-14, -40], [2, -32], [18, -41], [38, -44], [50, -20], [56, 4], [26, 8], [2, 5], [-26, 8]]));
  gouache(g, p, "#e8dcc2", { tex: 0.35, near: ["#f6eedb", "#d5c4a4"], n: 14, box: [-55, -46, 112, 54], R, w: 9, len: 50, a: 0.3, ang: 1.4 });
  g.save();
  g.clip(p);
  for (let i = 0; i < 4; i++) {
    g.strokeStyle = ["#c93654", "#4d68b8", "#e9b64a"][i % 3];
    g.globalAlpha = 0.82;
    g.lineWidth = i % 3 ? 3.4 : 6;
    g.beginPath();
    g.moveTo(-60, -34 + i * 14);
    g.quadraticCurveTo(0, -14 + i * 14, 60, -34 + i * 14);
    g.stroke();
  }
  g.restore();
  g.restore();
}
function dust(g, x, y, r) {
  const R = rng(31);
  g.save();
  g.translate(x, y);
  g.scale(r / 100, r / 100);
  for (const [a, l, col] of [[0.4, 96, "#3a3350"], [2.5, 92, "#d88f4c"], [4.1, 90, "#3a3350"], [5.4, 98, "#d88f4c"]]) {
    g.strokeStyle = col;
    g.lineWidth = 15;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(Math.cos(a + 0.4) * l * 0.6, Math.sin(a + 0.4) * l * 0.6, Math.cos(a) * l, Math.sin(a) * l);
    g.stroke();
  }
  for (let i = 0; i < 13; i++) {
    const a = i / 13 * TAU, q = 48 + R() * 14;
    gouache(g, pathOf(furry(ell(Math.cos(a) * q, Math.sin(a) * q * 0.82, 30, 27, 0, 30), 4, 12, R, 0.3)), i % 2 ? "#f6ecd6" : "#e6d6ba", { tex: 0.3 });
  }
  gouache(g, pathOf(ell(0, 0, 58, 48, 0, 40)), "#fbf4e2", { tex: 0.3 });
  g.strokeStyle = "#8a7a90";
  g.lineWidth = 4;
  for (const [a, b] of [[-30, -14], [16, 16], [22, -22], [-16, 20]]) {
    g.beginPath();
    for (let i = 0; i < 22; i++) g.lineTo(a + Math.cos(i * 0.62) * i * 0.7, b + Math.sin(i * 0.62) * i * 0.7);
    g.stroke();
  }
  g.fillStyle = "#e04b72";
  for (let i = 0; i < 5; i++) {
    const a = i * 1.3 + 0.5, X = Math.cos(a) * 92, Y = Math.sin(a) * 78, S = new Path2D();
    for (let j = 0; j < 10; j++) S.lineTo(X + Math.cos(j * TAU / 10) * (j % 2 ? 4 : 11), Y + Math.sin(j * TAU / 10) * (j % 2 ? 4 : 11));
    g.fill(S);
  }
  g.restore();
}
function rosette(g, x, y, r, torn) {
  const [light, dark, deep] = torn ? ["#b9b3c4", "#8f879f", "#665d78"] : ["#f08fa9", "#e04b72", "#a92c55"];
  const whole = () => {
    for (const S of [-1, 1]) {
      g.fillStyle = S < 0 ? deep : dark;
      g.fill(pathOf([[S * r * 0.15, r * 0.7], [S * r * 0.95, r * 1.86], [S * r * 0.45, r * 1.68], [S * r * 0.1, r * 1.95], [-S * r * 0.45, r * 0.8]]));
    }
    for (let i = 0; i < 14; i++) {
      const a = i / 14 * TAU;
      g.fillStyle = i % 2 ? dark : light;
      g.fill(pathOf(ell(Math.cos(a) * r, Math.sin(a) * r, r * 0.32, r * 0.32)));
    }
    g.fillStyle = deep;
    g.fill(pathOf(ell(0, 0, r * 0.98, r * 0.98, 0, 40)));
    g.fillStyle = torn ? "#d9d4de" : "#fff6e4";
    g.fill(pathOf(ell(0, 0, r * 0.8, r * 0.8, 0, 40)));
    g.fillStyle = torn ? "#8f879f" : "#e0a52e";
    g.fill(pathOf(curve([[0, -r * 0.08], [r * 0.34, r * 0.24], [r * 0.24, r * 0.48], [0, r * 0.42], [-r * 0.24, r * 0.48], [-r * 0.34, r * 0.24]])));
    for (const [a, b] of [[-0.44, -0.08], [-0.17, -0.38], [0.17, -0.38], [0.44, -0.08]]) g.fill(pathOf(ell(a * r, b * r, r * 0.13, r * 0.19)));
  };
  g.save();
  g.translate(x, y);
  if (!torn) whole();
  else for (const S of [-1, 1]) {
    const crack = [[0, -60], [6, -34], [-7, -18], [8, -2], [-6, 14], [7, 30], [0, 70]];
    g.save();
    g.translate(S * r * 0.2, S * r * 0.12);
    g.rotate(S * 0.16);
    g.clip(pathOf([...crack, [S * 90, 70], [S * 90, -60]]));
    whole();
    g.restore();
  }
  g.restore();
}
function tag(g, x, y, r, n, won) {
  if (won) {
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * TAU;
      g.fillStyle = i % 2 ? "#e04b72" : "#f08fa9";
      g.fill(pathOf(ell(x + Math.cos(a) * r * 1.22, y + Math.sin(a) * r * 1.22, r * 0.42, r * 0.42)));
    }
    g.fillStyle = "#fff6e4";
    g.fill(pathOf(ell(x, y, r * 1.2, r * 1.2, 0, 40)));
  } else {
    g.fillStyle = "#7a4a20";
    g.fill(pathOf(ell(x, y, r * 1.14, r * 1.14, 0, 40)));
  }
  g.fillStyle = won ? "#f5cd55" : "#b99a86";
  g.fill(pathOf(ell(x, y, r, r, 0, 40)));
  num(g, n, x, y, r * 1.36, won ? "#2a2236" : "#5a3a26");
}
function patch(g, kind, leads = 0) {
  const R = rng(kind), felt = rr(-43, -43, 86, 86, 25), cream = "#fff4dc";
  g.save();
  g.lineCap = g.lineJoin = "round";
  g.fillStyle = "rgba(25,12,45,.4)";
  g.fill(rr(-44, -41, 92, 91, 28));
  g.fillStyle = cream;
  g.fill(rr(-48, -48, 96, 96, 29));
  gouache(g, felt, PATCH[kind], { tex: 0.4, near: [mix(PATCH[kind], "#ffffff", 0.8), mix(PATCH[kind], "#1d1238", 0.75)], n: 26, box: [-44, -44, 88, 88], R, w: 7, len: 34, a: 0.28, ang: 0.8 });
  if (kind === "sleek") {
    num(g, leads ? `+${leads}` : "+", -3, -9, 62, cream);
    g.strokeStyle = "#f5cd55";
    g.lineWidth = 9;
    g.stroke(pathOf([[-26, 30], [24, 30]], false));
    g.stroke(pathOf([[13, 19], [26, 30], [13, 41]], false));
  } else if (kind === "fluffy") {
    g.fillStyle = cream;
    g.fill(pathOf([[-27, -4], [27, -4], [27, 33], [-27, 33]]));
    g.strokeStyle = cream;
    g.lineWidth = 12;
    g.stroke(pathOf([[-33, -3], [0, -31], [33, -3]], false));
    g.fill(pathOf([[-30, -2], [0, -29], [30, -2]]));
    g.fillStyle = PATCH.fluffy;
    g.fill(pathOf(ell(0, 18, 12, 10.5)));
    for (const [x, y] of [[-15, 4], [-5.5, -4], [5.5, -4], [15, 4]]) g.fill(pathOf(ell(x, y, 4.6, 6.4)));
  } else if (kind === "scrappy") {
    tag(g, 15, -13, 22, 9, false);
    tag(g, -13, 13, 18, 3, true);
  } else {
    g.save();
    g.clip(felt);
    g.fillStyle = "#1b1433";
    g.fillRect(-43, -43, 86, 86);
    for (const x of [-17, 17]) {
      g.fillStyle = "#ffe07a";
      g.fill(pathOf(ell(x, 19, 11.5, 10.5)));
      g.fillStyle = "#1b1433";
      g.fill(pathOf(ell(x, 19, 3, 9)));
    }
    const cloth2 = pathOf(curve([[-52, 14], [-46, -14], [-33, -40], [-14, -28], [0, -30], [14, -28], [33, -40], [46, -14], [52, 14], [34, 6], [17, 9], [0, 4], [-17, 9], [-34, 6]]));
    gouache(g, cloth2, "#f3e7cc", { tex: 0.35 });
    g.clip(cloth2);
    for (const [y, colour] of [[-20, "#4d68b8"], [-5, "#c93654"]]) {
      g.strokeStyle = colour;
      g.lineWidth = 7;
      g.stroke(pathOf(curve([[-52, y + 9], [0, y], [52, y + 9]], false), false));
    }
    g.restore();
  }
  g.restore();
}
function paintSign(name, px, n = 0) {
  const [x, y, w, h] = SIGN_BOX[name], c = canvas(w * px, h * px), g = brushOf(c);
  g.scale(px, px);
  g.translate(-x, -y);
  if (name === "couch") couch(g, -57, 6, 114, PAL.couch);
  else if (name === "sunbeam") sun(g, 0, 0, 52);
  else if (name === "bowl" || name === "sick") bowl(g, -2, 8, 104, name === "sick" ? 1.3 : 0.75, name === "sick");
  else if (name.startsWith("yarn")) yarn(g, 0, 0, 42, name === "yarn");
  else if (name.startsWith("clock")) clock(g, 0, 0, 44, n, name === "clock");
  else if (name.startsWith("basket")) basket(g, 0, 0, 170, name === "basket");
  else if (name === "blanket") blanket(g, 0, 0, 1);
  else if (name === "drape") drape(g, 0, 0, 1);
  else if (name === "dust") dust(g, 0, 0, 100);
  else patch(g, name, n || void 0);
  return c;
}
function paintBowl(px, fill2, sick) {
  const [x, y, w, h] = BOWL_BOX, c = canvas(w * px, h * px), g = brushOf(c);
  g.scale(px, px);
  g.translate(-x, -y);
  bowl(g, 0, 0, 150, fill2, sick);
  return c;
}
var KIB, PATCH, SIGN_BOX, BOWL_BOX;
var init_signs = __esm({
  "src/table/games/cats/paint/signs.ts"() {
    "use strict";
    init_room();
    init_coats();
    init_tools();
    KIB = (() => {
      const R = rng(77);
      return Array.from({ length: 260 }, () => [R(), R(), R(), R()]);
    })();
    PATCH = { sleek: "#23808f", fluffy: "#a9527f", scrappy: "#94391f", sneaky: "#453a75" };
    SIGN_BOX = {
      couch: [-60, -62, 120, 72],
      sunbeam: [-54, -54, 108, 108],
      bowl: [-60, -74, 120, 92],
      sick: [-60, -74, 120, 92],
      yarn: [-50, -50, 100, 100],
      "yarn-off": [-50, -50, 100, 100],
      clock: [-56, -68, 112, 124],
      "clock-off": [-56, -68, 112, 124],
      basket: [-88, -112, 176, 130],
      "basket-empty": [-88, -112, 176, 130],
      blanket: [-60, -114, 138, 130],
      drape: [-60, -52, 122, 66],
      dust: [-108, -104, 216, 208],
      sleek: [-50, -50, 100, 100],
      fluffy: [-50, -50, 100, 100],
      scrappy: [-50, -50, 100, 100],
      sneaky: [-50, -50, 100, 100]
    };
    BOWL_BOX = [-92, -112, 184, 130];
  }
});

// src/table/games/cats/paint/marks.ts
function markOf(of) {
  const [name, rest = ""] = of.split(":"), words = rest.split(" ").filter(Boolean);
  const n = words.find((w) => /\d|^[=?]$/.test(w)) ?? null;
  return { name, n, also: new Set(words.filter((w) => w !== n)) };
}
function markBox(of) {
  const { name, n, also } = markOf(of);
  const w = name === "plate" ? 84 + 24 * Math.max(0, (n?.length ?? 0) - 1) + (also.has("each") ? 34 : 0) : name === "brass" && also.has("each") ? 132 : 100;
  return [-w / 2, -50, w, 100];
}
function face(g, x, y, r, coat = GINGER, plain = false) {
  at(g, x, y, r / 40, () => {
    for (const S of [-1, 1]) {
      fill(g, [[S * 38, 4], [S * 37, -44], [S * 8, -24]], coat);
      if (!plain) fill(g, [[S * 31, -10], [S * 31, -32], [S * 16, -20]], "#f3b7a6");
    }
    const head = ell(0, 4, 40, 32, 0, 50);
    if (plain) fill(g, head, coat);
    else gouache(g, pathOf(furry(head, 3, 9, rng(4), 0.4)), coat, { tex: 0.35 });
    if (!plain) {
      for (const X of [-11, 0, 11]) line2(g, [[X, -25], [X * 0.8, -13]], mix(coat, "#5a2414", 0.55), 5);
      fill(g, ell(0, 20, 18, 12), "#fbeedb");
      fill(g, [[-5, 12], [5, 12], [0, 18]], "#c4475f");
    }
    for (const S of [-1, 1]) {
      if (!plain) fill(g, ell(S * 17, 3, 9.5, 10), "#fff8e2");
      fill(g, ell(S * 17, 3, plain ? 6 : 5, plain ? 9 : 9), INK);
    }
  });
}
function runs(g, x, y, s, coat = GINGER) {
  at(g, x, y, s, () => {
    const dark = mix(coat, "#4a1c14", 0.35);
    line2(g, [[-24, -2], [-40, -10], [-46, -26]], coat, 9, true);
    line2(g, [[-18, 6], [-34, 20], [-44, 20]], dark, 10, true);
    line2(g, [[18, 8], [32, 20], [44, 17]], dark, 10, true);
    line2(g, [[-14, 8], [-24, 26], [-34, 32]], coat, 10, true);
    line2(g, [[14, 10], [22, 27], [34, 30]], coat, 10, true);
    fill(g, curve([[-28, -4], [-10, -14], [14, -12], [26, 0], [16, 14], [-8, 13], [-24, 12]]), coat);
    face(g, 28, -13, 19, coat, true);
  });
}
function puffs(g, spots) {
  for (const [x, y, r] of spots) fill(g, ell(x, y, r, r * 0.86), "#e9dcc3");
}
function hedge(g, w) {
  const R = rng(9);
  for (const [y, r, tone] of [[36, 12, "#3c7565"], [40, 11, "#5f9c58"], [45, 8, "#a5c660"]]) {
    for (let x = -w / 2 + 6; x <= w / 2 - 6; x += r * 1.15) fill(g, furry(ell(x, y + (R() - 0.5) * 3, r, r * 0.85), 2.4, 6, R, 0.4), tone);
  }
}
function wool(g, top) {
  const R = rng(6), cloth2 = pathOf(curve([[-44, top + 4], [-20, top - 2], [6, top + 4], [44, top], [44, 34], [40, 41], [10, 37], [-14, 42], [-43, 38]]));
  gouache(g, cloth2, PAL.knit, { tex: 0.3 });
  g.save();
  g.clip(cloth2);
  for (const [y, c] of [[top + 5, PAL.knitPale], [top + 13, PAL.knitRed], [top + 21, PAL.knitPale]]) line2(g, [[-50, y + 2], [-18, y - 3], [6, y + 2], [50, y - 1]], c, 7.5, true);
  for (let y = top + 32; y < 44; y += 9) for (let x = -44; x < 46; x += 11) {
    const c = R() > 0.75 ? "#93a5df" : "#6f86d0";
    line2(g, [[x, y], [x + 4, y + 5]], c, 3.4);
    line2(g, [[x + 8.5, y], [x + 4.5, y + 5]], c, 3.4);
  }
  g.restore();
}
function hop(g, from, over2, onto, colour = GOLD) {
  const arc = curve([from, over2, onto], false, 12), [ax, ay] = arc[arc.length - 4], a = Math.atan2(onto[1] - ay, onto[0] - ax);
  const tip = (r) => [0, 2.35, -2.35].map((t) => [onto[0] + Math.cos(a + t) * r, onto[1] + Math.sin(a + t) * r]);
  for (const [c, w] of [[GOLD_DARK, 15], [colour, 8.5]]) {
    line2(g, arc, c, w);
    fill(g, tip(w === 15 ? 21 : 15), c);
  }
}
function crossed(g, r) {
  for (const [c, w] of [["#6d1230", 19], [RED, 12]]) for (const S of [-1, 1]) line2(g, [[-r * S, -r], [r * S, r]], c, w);
}
function plate(g, w, n, many) {
  const right = w / 2 - (many ? 32 : 4), left = -w / 2 + 4, mid = (left + right) / 2, slab = rr(left, -39, right - left, 78, 14);
  gouache(g, slab, PAL.enamel, { tex: 0.25 });
  g.save();
  g.clip(slab);
  fill(g, [[left, -39], [mid + 14, -39], [mid - 18, 39], [left, 39]], "rgba(255,255,255,.17)");
  g.restore();
  g.strokeStyle = "#f6f5ee";
  g.lineWidth = 4.5;
  g.stroke(rr(left + 3.5, -35.5, right - left - 7, 71, 11));
  num(g, n, mid - (many ? 2 : 0), 0, 62, "#ffffff");
  if (many) each(g, w / 2 - 25, 22);
}
function brass(g, x, y, r, n) {
  fill(g, ell(x, y, r, r, 0, 60), PAL.brassDark);
  const q = g.createRadialGradient(x - r * 0.36, y - r * 0.48, r * 0.1, x, y, r);
  for (const [t, c] of [[0, "#fff2b8"], [0.5, PAL.brass], [1, "#e0ad3c"]]) q.addColorStop(t, c);
  g.fillStyle = q;
  g.fill(pathOf(ell(x, y, r * 0.88, r * 0.88, 0, 60)));
  num(g, n, x, y, r * (n.length > 2 ? 0.94 : n.length > 1 ? 1.24 : 1.5), INK);
}
function bow(g, x, y, s) {
  at(g, x, y, s, () => {
    for (const S of [-1, 1]) {
      fill(g, curve([[0, 0], [S * 12, -15], [S * 31, -17], [S * 32, 3], [S * 26, 13], [S * 10, 7]]), "#e04b72");
      fill(g, curve([[S * 6, -1], [S * 16, -8], [S * 24, -6], [S * 22, 4]]), "#a92c55");
    }
    fill(g, ell(0, -1, 8, 8.5), "#f08fa9");
  });
}
function hedge2(g) {
  const R = rng(12);
  for (const [d, r, c] of [[-3, 10, "#3c7565"], [1, 9, "#5f9c58"], [4, 6, "#a5c660"]]) for (let x = -44; x <= 44; x += r) fill(g, furry(ell(x, 2 + x * 0.18 + d, r, r * 0.8), 2, 6, R, 0.4), c);
}
function over(g, { also, name }, w) {
  if (also.has("theirs") && name !== "behind" && name !== "steal") hedge(g, w);
  if (also.has("none")) at(g, 0, -4, 1, () => crossed(g, 27));
  if (also.has("also") && name !== "gift") {
    fill(g, ell(26, -26, 19, 19), GOLD_DARK);
    fill(g, ell(26, -26, 15.5, 15.5), GOLD);
    for (const p of [[[17, -26], [35, -26]], [[26, -35], [26, -17]]]) line2(g, p, INK, 6.5);
  }
}
function paintMark(of, px) {
  const mark = markOf(of), [x, y, w, h] = markBox(of), own = canvas(w * px, h * px), g = brushOf(own);
  g.scale(px, px);
  g.translate(-x, -y);
  if (!(mark.name in DRAW)) throw new Error(`no such sign: ${of}`);
  at(g, 0, 0, 0.93, () => {
    DRAW[mark.name](g, mark, w);
    over(g, mark, w);
  });
  const out = canvas(w * px, h * px), o = brushOf(out);
  const shape = (colour) => {
    const c = canvas(w * px, h * px), b = brushOf(c);
    b.drawImage(own, 0, 0);
    b.globalCompositeOperation = "source-in";
    b.fillStyle = colour;
    b.fillRect(0, 0, c.width, c.height);
    return c;
  };
  const edge2 = shape(CREAM2), under = shape("#1d1238"), r = 3.6 * px;
  o.globalAlpha = 0.12;
  for (let i = 0; i < 8; i++) o.drawImage(under, Math.cos(i / 8 * TAU) * r + px, Math.sin(i / 8 * TAU) * r + 3 * px);
  o.globalAlpha = 1;
  for (let i = 0; i < 20; i++) o.drawImage(edge2, Math.cos(i / 20 * TAU) * r, Math.sin(i / 20 * TAU) * r);
  o.drawImage(own, 0, 0);
  return out;
}
var CREAM2, GOLD, GOLD_DARK, RED, GINGER, GREY, line2, fill, at, each, DRAW, MARKS;
var init_marks = __esm({
  "src/table/games/cats/paint/marks.ts"() {
    "use strict";
    init_coats();
    init_room();
    init_signs();
    init_tools();
    CREAM2 = "#fff4dc";
    GOLD = "#f5cd55";
    GOLD_DARK = "#9a6420";
    RED = "#d8395c";
    GINGER = "#e8924a";
    GREY = "#7d86a8";
    line2 = (g, p, colour, w, smooth = false) => {
      g.strokeStyle = colour;
      g.lineWidth = w;
      g.lineCap = g.lineJoin = "round";
      g.stroke(pathOf(smooth ? curve(p, false) : p, false));
    };
    fill = (g, p, colour) => {
      g.fillStyle = colour;
      g.fill(pathOf(p));
    };
    at = (g, x, y, s, draw, turn = 0) => {
      g.save();
      g.translate(x, y);
      g.rotate(turn);
      g.scale(s, s);
      draw();
      g.restore();
    };
    each = (g, x, y) => {
      for (const [r, c] of [[1.32, CREAM2], [1, "#b04a2a"]]) {
        at(g, x, y, r * 0.52, () => {
          for (const S of [-1, 1]) fill(g, [[S * 38, 4], [S * 36, -42], [S * 8, -24]], c);
          fill(g, ell(0, 4, 40, 32, 0, 40), c);
        });
      }
      for (const S of [-1, 1]) fill(g, ell(x + S * 8, y + 2, 3.6, 5), CREAM2);
    };
    DRAW = {
      rosette: (g) => rosette(g, 0, -8, 30, false),
      torn: (g) => rosette(g, 0, -6, 30, true),
      nap: (g) => {
        fill(g, ell(-2, 34, 44, 8), "rgba(40,20,60,.35)");
        gouache(g, pathOf(furry(ell(-2, 17, 42, 22, 0, 60), 3, 9, rng(8), 0.5)), GINGER, { tex: 0.35 });
        for (const X of [-6, 7, 20]) line2(g, [[X, -3], [X + 5, 9]], "#b05a28", 5.5);
        line2(g, [[36, 26], [12, 37], [-14, 33]], "#c96f34", 10, true);
        for (const S of [-1, 1]) fill(g, [[-23 + S * 17, 6], [-23 + S * 19, -19], [-23 + S * 2, -8]], GINGER);
        fill(g, ell(-23, 11, 20, 16), GINGER);
        for (const S of [-1, 1]) line2(g, [[-23 + S * 13, 9], [-23 + S * 8.5, 13], [-23 + S * 4, 9]], INK, 4, true);
        for (const [x, y, s] of [[13, -22, 1], [34, -36, 0.72]]) at(g, x, y, s, () => {
          line2(g, [[-10, -11], [10, -11], [-10, 11], [10, 11]], "#35417c", 15);
          line2(g, [[-10, -11], [10, -11], [-10, 11], [10, 11]], CREAM2, 7);
        });
      },
      arrow: (g) => {
        const head = [[4, -34], [44, 0], [4, 34]], shaft = [[-38, 0], [12, 0]];
        line2(g, shaft, GOLD_DARK, 32);
        line2(g, [...head, head[0]], GOLD_DARK, 12);
        line2(g, shaft, GOLD, 21);
        fill(g, [[6, -29], [40, 0], [6, 29]], GOLD);
        line2(g, [[-36, -5], [10, -5]], "#fff0b4", 5);
      },
      behind: (g, { also }) => {
        const far = also.has("theirs") ? 3 : 9, near = 12 - far;
        for (const [x, y, w, h, n] of [[16, -14, 56, 62, far], [-25, 23, 42, 42, near]]) {
          fill(g, [[x - w / 2 - 5, y - h / 2 - 5], [x + w / 2 + 5, y - h / 2 - 5], [x + w / 2 + 5, y + h / 2 + 5], [x - w / 2 - 5, y + h / 2 + 5]], CREAM2);
          gouache(g, rr(x - w / 2, y - h / 2, w, h, 7), n === near ? PAL.enamel : "#5b75ba", { tex: 0.25 });
          if (n === far) {
            g.save();
            g.translate(16, -23);
            g.scale(0.6, 1);
            hedge(g, 100);
            g.restore();
          }
          num(g, n, x, n === far ? y - 7 : y, h * 0.76, "#ffffff");
        }
      },
      sofa: (g, { also }) => {
        const far = also.has("theirs"), low = also.has("to") || also.has("also");
        couch(g, low ? -43 : -47, far ? 30 : low ? 42 : 27, low ? 86 : 94, far ? PAL.theirs : PAL.couch);
        if (also.has("to")) hop(g, [-36, -22], [-14, -42], [4, 2]);
      },
      sun: (g, { also }) => {
        const to = also.has("to");
        sun(g, to ? 6 : 0, to ? 12 : also.has("theirs") ? -8 : 0, to ? 36 : also.has("theirs") ? 40 : 47);
        if (to) hop(g, [-42, 10], [-30, -36], [0, -6]);
      },
      dish: (g, { also }) => {
        const to = also.has("to");
        bowl(g, -3, to ? 32 : also.has("theirs") ? 26 : 30, to ? 76 : 86, 0.75, false);
        if (to) hop(g, [-40, -16], [-20, -44], [4, -6]);
      },
      quilt: (g, { also }) => {
        const to = also.has("to");
        wool(g, to ? -4 : -22);
        if (to) hop(g, [-40, -16], [-18, -44], [6, -6]);
        else face(g, 0, -24, 17, GINGER, true);
      },
      plate: (g, { n, also }, w) => plate(g, w, n ?? "", also.has("each")),
      brass: (g, { n, also }, w) => {
        const many = also.has("each");
        brass(g, many ? -w / 2 + 46 : 0, also.has("theirs") ? -8 : 0, also.has("theirs") ? 38 : 43, n ?? "");
        if (many) each(g, w / 2 - 25, 22);
      },
      gift: (g, { n }) => {
        brass(g, 0, 8, 41, n ?? "");
        bow(g, 0, -35, 0.9);
      },
      room: (g, { n, also }) => {
        const up = also.has("theirs") ? 4 : 0;
        bowl(g, -3, 6 - up, 84, 0.85, false);
        g.fillStyle = "#231940";
        g.fill(rr(-45, -7 - up, 90, 50, 25));
        fill(g, ell(-27, 18 - up, 9, 9), "#ffd978");
        num(g, n ?? "", 12, 18 - up, 47, "#fff6e0");
      },
      head: (g, { n, also }) => {
        const up = also.has("theirs") ? 14 : 0;
        face(g, n ? -8 : 0, (n ? -8 : 0) - up / 2, n ? 35 : up ? 38 : 43, up ? GREY : GINGER);
        if (!n) return;
        fill(g, ell(23, 22 - up, 26, 26), CREAM2);
        fill(g, ell(23, 22 - up, 22, 22), "#7a3a22");
        num(g, n, 23, 22 - up, 38, CREAM2);
      },
      friend: (g, { also }) => {
        basket(g, -6, 42, 80, false);
        face(g, -8, -8, 23, also.has("theirs") ? GREY : GINGER);
        fill(g, [[-42, 14], [28, 14], [24, 24], [-38, 24]], "#c79a62");
        line2(g, [[-42, 13], [-8, 19], [28, 13]], "#e6c391", 6, true);
        hop(g, [8, -36], [30, -40], [37, -4]);
      },
      off: (g, { also }) => {
        if (also.has("all")) {
          puffs(g, [[-38, 34, 9], [-26, 40, 7], [-42, -2, 7]]);
          runs(g, -4, -18, 0.78, GREY);
          runs(g, 6, 16, 0.86);
          return;
        }
        const up = also.has("theirs") ? -8 : 0, coat = up ? GREY : GINGER;
        puffs(g, [[-36, 26 + up, 11], [-22, 34 + up, 9], [-42, 8 + up, 7]]);
        runs(g, 3, -2 + up, 1, coat);
      },
      on: (g) => {
        for (const [x, y, c, d] of [[0, -28, PAL.couch.base, "#7a1f42"], [28, 20, "#ffd447", "#b26f1e"], [-28, 20, PAL.enamel, PAL.enamelDark]]) {
          fill(g, ell(x, y, 15, 15), d);
          fill(g, ell(x, y, 11.5, 11.5), c);
        }
        for (const a of [-0.62, 1.47, 3.57]) {
          const p = (t2, r = 33) => [Math.cos(t2) * r, Math.sin(t2) * r + 3], [x, y] = p(a + 0.42), t = a + 0.42 + Math.PI / 2;
          for (const [c, w, r] of [[GOLD_DARK, 13, 16], [GOLD, 7, 11]]) {
            line2(g, [p(a - 0.16), p(a + 0.1), p(a + 0.36)], c, w, true);
            fill(g, [0, 2.4, -2.4].map((k) => [x + Math.cos(t + k) * r, y + Math.sin(t + k) * r]), c);
          }
        }
      },
      signpost: (g) => {
        line2(g, [[-2, -38], [-2, 44]], "#5b3524", 13);
        line2(g, [[-4, -36], [-4, 42]], "#a8703f", 6);
        for (const [y, S, c] of [[-29, 1, PAL.couch.base], [-4, -1, "#f2b632"], [21, 1, PAL.enamel]]) {
          const board = [[-S * 26, y - 11], [S * 26, y - 11], [S * 43, y], [S * 26, y + 11], [-S * 26, y + 11]];
          line2(g, [...board, board[0]], mix(c, "#1d1030", 0.45), 5);
          gouache(g, pathOf(board), c, { tex: 0.35 });
        }
      },
      swap: (g) => {
        for (const [S, c, d] of [[1, PAL.couch.base, "#701c3e"], [-1, PAL.theirs.base, "#24407a"]]) {
          const arc = curve([[-34 * S, 4 * S], [-24 * S, -24 * S], [2 * S, -33 * S], [24 * S, -20 * S]], false, 10);
          const tip = (r) => [0.75, 0.75 + 2.3, 0.75 - 2.3].map((a) => [28 * S + Math.cos(a) * r * S, -13 * S + Math.sin(a) * r * S]);
          for (const [k, w, r] of [[d, 23, 28], [c, 14, 20]]) {
            line2(g, arc, k, w);
            fill(g, tip(r), k);
          }
        }
      },
      steal: (g, { also }) => {
        if (also.has("theirs")) {
          hedge(g, 96);
          face(g, -16, 14, 27);
          hop(g, [-20, -24], [12, -46], [31, 0]);
          return;
        }
        face(g, 13, 4, 27, GREY);
        hedge(g, 96);
        hop(g, [26, -36], [-16, -40], [-33, 6]);
      },
      peek: (g, { also }) => {
        const eye = curve([[-42, -8], [-22, -30], [0, -36], [22, -30], [42, -8], [20, 12], [0, 17], [-20, 12]]);
        line2(g, [...eye, eye[0]], "#3a2350", 9);
        fill(g, eye, "#fff8e2");
        fill(g, ell(0, -10, 20, 21), "#8fbf3f");
        fill(g, ell(0, -10, 7.5, 19), INK);
        fill(g, ell(-7, -18, 4.5, 5), "#ffffff");
        if (also.has("quilt")) wool(g, 17);
        else hedge(g, 96);
      },
      secret: (g) => {
        const cloth2 = pathOf(curve([[-42, 38], [-40, -4], [-28, -36], [0, -42], [28, -36], [40, -4], [42, 38], [20, 33], [0, 39], [-20, 33]]));
        gouache(g, cloth2, "#e8dcc2", { tex: 0.35 });
        g.save();
        g.clip(cloth2);
        for (const [y, c] of [[-36, RED], [22, PAL.knit], [35, RED]]) line2(g, [[-50, y + 5], [0, y], [50, y + 5]], c, 8, true);
        g.restore();
        num(g, "?", 0, -6, 58, "#3a2350");
      },
      both: (g) => {
        face(g, 17, -21, 23);
        hedge2(g);
        face(g, -15, 21, 25);
      },
      hushed: (g) => {
        const star = Array.from({ length: 10 }, (_, i) => [Math.sin(i * TAU / 10) * (i % 2 ? 21 : 44), 2 - Math.cos(i * TAU / 10) * (i % 2 ? 21 : 44)]);
        line2(g, [...star, star[0]], GOLD_DARK, 7);
        fill(g, star, GOLD);
        for (const [c, w] of [["#6d1230", 17], [RED, 10]]) line2(g, [[-33, -33], [33, 33]], c, w);
      },
      home: (g) => patch(g, "fluffy"),
      low: (g) => patch(g, "scrappy"),
      high: (g) => {
        fill(g, ell(0, 0, 1, 1), PATCH.sleek);
        tag(g, 11, -8, 26, 9, true);
        tag(g, -27, 24, 16, 3, false);
      }
    };
    MARKS = Object.keys(DRAW);
  }
});

// src/table/games/cats/paint/jobs.ts
var jobs_exports = {};
__export(jobs_exports, {
  paint: () => paint
});
function paint(job) {
  switch (job.what) {
    case "cat": {
      const { tail, body, open, shut } = paintCat(job.key, job.pose, job.px, job.mood);
      return { tail, body, open, ...shut === open ? {} : { shut } };
    }
    case "room":
      return { body: paintRoom(job.at, job.px) };
    case "hedge":
      return { body: paintHedge(job.at, job.px) };
    case "lap":
      return { body: paintLap(job.at, job.px) };
    case "curtain":
      return { body: paintCurtain(job.w, job.h, job.px, job.flip) };
    case "bowl":
      return { body: paintBowl(job.px, job.fill, job.sick) };
    case "sign":
      return { body: paintSign(job.name, job.px, job.n) };
    case "mark":
      return { body: paintMark(job.of, job.px) };
  }
}
var init_jobs = __esm({
  "src/table/games/cats/paint/jobs.ts"() {
    "use strict";
    init_cat();
    init_marks();
    init_room();
    init_signs();
  }
});

// <stdin>
init_layout();

// src/table/games/cats/Drawn.tsx
import { memo as memo2, useLayoutEffect, useRef } from "react";

// src/table/games/cats/bake.ts
import { useEffect, useState } from "react";
var STEPS = [0.5, 0.75, 1, 1.5, 2, 2.75, 4];
var HANDS = 3;
var away = typeof Worker !== "undefined" && typeof OffscreenCanvas !== "undefined" && typeof ImageBitmap !== "undefined";
var ready = /* @__PURE__ */ new Map();
var asked = /* @__PURE__ */ new Map();
var FIRST = 0;
var SHOWN = 1;
var queues = [[], [], []];
var idle = [];
var hands = 0;
var count = 0;
function hire() {
  hands++;
  return new Worker(new URL("./paint/worker.ts", import.meta.url), { type: "module" });
}
function next() {
  for (let queue; queue = queues.find((q) => q.length); ) {
    const worker = idle.pop() ?? (hands < HANDS ? hire() : void 0);
    if (!worker) return;
    const { key, job, done } = queue.shift(), n = ++count;
    const end = (out) => {
      worker.onmessage = worker.onerror = null;
      ready.set(key, out);
      idle.push(worker);
      done(out);
      next();
    };
    worker.onmessage = ({ data }) => data.n === n && end(data.out ?? null);
    worker.onerror = () => end(null);
    worker.postMessage({ n, job });
  }
}
var keyOf = (job) => JSON.stringify(job);
function bake(job, rank = SHOWN) {
  const key = keyOf(job), there = asked.get(key);
  if (there) {
    for (const lower of queues.slice(rank + 1)) {
      const at4 = lower.findIndex((o) => o.key === key);
      if (at4 >= 0) queues[rank].push(...lower.splice(at4, 1));
    }
    return there;
  }
  const made = away ? new Promise((done) => {
    queues[rank].push({ key, job, done });
    next();
  }) : Promise.resolve().then(() => (init_jobs(), jobs_exports)).then(({ paint: paint2 }) => paint2(job)).catch((why) => {
    console.warn("Not painted:", key, why);
    return null;
  }).then((out) => {
    ready.set(key, out);
    return out;
  });
  asked.set(key, made);
  return made;
}
function likeIt(job) {
  if (job.what !== "cat") return null;
  const sizes = [...STEPS].sort((a, b) => Math.abs(a - job.px) - Math.abs(b - job.px));
  for (const as of [{}, { pose: "sit", mood: "up" }]) {
    for (const px of sizes) {
      const other = { ...job, ...as, px }, out = ready.get(keyOf(other));
      if (out) return { job: other, out };
    }
  }
  return null;
}
function useBaked(job, rank) {
  const key = keyOf(job);
  const [hung, hang] = useState(null);
  const there = ready.get(key);
  useEffect(() => {
    let live = true;
    void bake(job, rank).then((out) => live && out && hang({ job, out }));
    return () => {
      live = false;
    };
  }, [key]);
  return there ? { job, out: there } : hung ?? likeIt(job);
}

// src/table/games/cats/Plain.tsx
init_coats();
import { memo } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
var Couch = ({ of, colour }) => /* @__PURE__ */ jsx("path", { fill: colour, d: `M${of.x} ${of.y}v${-of.w * 0.3}q${of.w * 0.02} ${-of.w * 0.06} ${of.w * 0.1} ${-of.w * 0.05}q${of.w * 0.4} ${-of.w * 0.3} ${of.w * 0.8} 0q${of.w * 0.08} ${-of.w * 0.01} ${of.w * 0.1} ${of.w * 0.05}v${of.w * 0.3}Z` });
var Beam = ({ of }) => /* @__PURE__ */ jsx("polygon", { fill: "#f5cf6d", points: of.map((p) => p.join()).join(" ") });
var PlainRoom = memo(function PlainRoom2({ at: at4 }) {
  const { win, opp, W, H, floor } = at4;
  return /* @__PURE__ */ jsxs("svg", { className: "cats-room", style: { left: 0, top: 0 }, width: W, height: H, viewBox: `0 0 ${W} ${H}`, "aria-hidden": true, children: [
    /* @__PURE__ */ jsx("rect", { width: W, height: floor, fill: "#2b6963" }),
    /* @__PURE__ */ jsx("rect", { y: floor, width: W, height: H - floor, fill: "#74597f" }),
    /* @__PURE__ */ jsx("rect", { ...rect(win), fill: "#b5cf72" }),
    /* @__PURE__ */ jsx("rect", { ...rect(opp), fill: "#e2b24e" }),
    /* @__PURE__ */ jsx("rect", { x: opp.x, y: opp.floor, width: opp.w, height: opp.y + opp.h - opp.floor, fill: "#7f4467" }),
    /* @__PURE__ */ jsx(Beam, { of: at4.foe.beam }),
    /* @__PURE__ */ jsx(Couch, { of: at4.foe.couch, colour: "#4a68b4" }),
    /* @__PURE__ */ jsx(Beam, { of: at4.you.beam }),
    /* @__PURE__ */ jsx(Couch, { of: at4.you.couch, colour: "#a92c4c" }),
    /* @__PURE__ */ jsx("rect", { y: at4.lap.y, width: W, height: H - at4.lap.y, fill: "#4257a8" })
  ] });
});
var rect = ({ x, y, w, h }) => ({ x, y, width: w, height: h });
function PlainCat({ k, f, z }) {
  const [x, y, w, h] = f.box, [hx, hy, , size] = f.head, r = 27 * size, sits = hy < -50, wide = w * (sits ? 0.24 : 0.36), high = sits ? -hy * 0.5 : 20;
  return /* @__PURE__ */ jsx("svg", { className: "cats-plain", style: { left: x * z, top: y * z, transformOrigin: `${-x * z}px 0` }, width: w * z, height: h * z, viewBox: `${x} ${y} ${w} ${h}`, "aria-hidden": true, children: /* @__PURE__ */ jsxs("g", { fill: coatOf(k).coat, children: [
    /* @__PURE__ */ jsx("ellipse", { cx: hx * 0.3, cy: -high, rx: wide, ry: high }),
    /* @__PURE__ */ jsx("ellipse", { cx: hx, cy: hy, rx: r * 1.12, ry: r }),
    /* @__PURE__ */ jsx("path", { d: `M${hx - r} ${hy - 6}l3 ${-r * 1.3}l${r * 0.8} ${r * 0.6}ZM${hx + r} ${hy - 6}l-3 ${-r * 1.3}l${-r * 0.8} ${r * 0.6}Z` })
  ] }) });
}

// src/table/games/cats/Drawn.tsx
init_cat();
init_signs();
import { jsx as jsx2, jsxs as jsxs2 } from "react/jsx-runtime";
var dense = () => Math.min(2, typeof devicePixelRatio === "number" ? devicePixelRatio : 1);
var pxFor = (size) => STEPS.find((p) => p >= size * dense() * 0.92) ?? 4;
function Sheet({ of, late, stirs, awaited, className, style }) {
  const own = useRef(null);
  useLayoutEffect(() => {
    const c = own.current;
    if (!c || !of) return;
    c.width = of.width;
    c.height = of.height;
    const g = c.getContext("2d");
    if (!g) return;
    g.drawImage(of, 0, 0);
    if (!late) return;
    const light = g.createLinearGradient(c.width * 0.6, 0, c.width * 0.4, c.height);
    for (const [at4, colour] of [[0, "#ffd2a1"], [0.55, "#e9b6c4"], [1, "#a99ad6"]]) light.addColorStop(at4, colour);
    g.globalCompositeOperation = "multiply";
    g.globalAlpha = late * 0.9;
    g.fillStyle = light;
    g.fillRect(0, 0, c.width, c.height);
  }, [of, late]);
  return /* @__PURE__ */ jsx2("canvas", { ref: own, className, "data-may-stir": stirs && of ? "" : void 0, "data-arriving": awaited && !of ? "" : void 0, style: { pointerEvents: "none", ...style }, "aria-hidden": true });
}
function useCame(there) {
  const waited = useRef(!there);
  return there && waited.current;
}
var at2 = ([x, y, w, h], u) => ({ left: x * u, top: y * u, width: w * u, height: h * u });
var catJob = (k, pose, u, mood = "up") => ({ what: "cat", key: k, pose, mood, px: pxFor(u) });
var Cat = memo2(function Cat2({ k, pose, mood = "up", u, flip = false, live = true, first = false, className = "", style }) {
  const hung = useBaked(catJob(k, pose, u, mood), first ? FIRST : void 0), baked = hung?.out, came = useCame(!!baked);
  const f = hung ? frameOf(hung.job.key, hung.job.pose, hung.job.mood) : frameOf(k, pose, mood), z = u * f.size;
  const [hx, hy, turn, size] = f.head, [x, y] = f.box;
  const tail = /* @__PURE__ */ jsx2(Sheet, { of: baked?.tail, className: "cats-tail", style: { ...at2(f.box, z), transformOrigin: `${(f.tail.x - x) * z}px ${(f.tail.y - y) * z}px` } }, "tail");
  const body = /* @__PURE__ */ jsx2(Sheet, { of: baked?.body, className: "cats-body", style: { ...at2(f.box, z), transformOrigin: `${-x * z}px ${-y * z}px` } }, "body");
  return /* @__PURE__ */ jsxs2(
    "span",
    {
      className: `cats-at cats-cat ${className}`,
      "data-may-stir": live && baked ? "" : void 0,
      "data-still": f.tail.still ? "" : void 0,
      "data-flip": flip ? "" : void 0,
      "data-arriving": first && !baked ? "" : void 0,
      style,
      children: [
        !baked && /* @__PURE__ */ jsx2(PlainCat, { k, f, z }),
        /* @__PURE__ */ jsxs2("span", { className: "cats-whole", "data-ready": baked ? "" : void 0, "data-came": came ? "" : void 0, children: [
          f.shadow && /* @__PURE__ */ jsx2("i", { className: "cats-shadow", style: at2([f.shadow[0] - f.shadow[2], f.shadow[1] - f.shadow[3], f.shadow[2] * 2, f.shadow[3] * 2], z) }),
          f.tail.front ? [body, tail] : [tail, body],
          /* @__PURE__ */ jsx2("span", { className: "cats-head", style: { left: hx * z, top: hy * z, transform: `rotate(${turn}rad)` }, children: /* @__PURE__ */ jsxs2("span", { className: "cats-nod", children: [
            /* @__PURE__ */ jsx2(Sheet, { of: baked?.open, className: "cats-face", style: at2(HEADBOX, z * size) }),
            f.blinks && baked?.shut && /* @__PURE__ */ jsx2(Sheet, { of: baked.shut, className: "cats-face cats-shut", style: at2(HEADBOX, z * size) })
          ] }) })
        ] })
      ]
    }
  );
});
function bodyOf(k, pose, u, flip = false) {
  const f = frameOf(k, pose), z = u * f.size, up = pose === "sit" ? 26 : 12;
  const x = (f.box[0] + 14) * z, w = (f.box[2] - 28) * z;
  return [flip ? -x - w : x, (f.box[1] - up + 8) * z, w, (-f.box[1] + up - 4) * z];
}

// <stdin>
init_cat();
var at3 = layoutOf(1728, 894);
for (const k of ["penumbra", "twin", "kevin", "bun", "eclipse", "tabitha", "large", "snuggles"]) {
  try {
    const [s] = seats(at3.you, "bowl", [k], (i) => i);
    console.log(k, JSON.stringify(s), JSON.stringify(bodyOf(k, s.pose, s.u * at3.s, s.flip)), JSON.stringify(frameOf(k, s.pose).box), frameOf(k, s.pose).size);
  } catch (e) {
    console.log(k, String(e).slice(0, 80));
  }
}
