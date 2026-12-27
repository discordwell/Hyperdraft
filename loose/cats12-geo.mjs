// ../../wt/cats/frontend/src/table/games/cats/layout.ts
var windowBox = () => ({ w: window.innerWidth, h: window.innerHeight - (window.innerWidth < 700 ? 44 : 40) });
var scaled = (v, s, key = "") => typeof v === "number" ? ["u", "standU", "k", "paper", "beamFrom"].includes(key) ? v : v * s : Array.isArray(v) ? v.map((x) => scaled(x, s, key)) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, scaled(x, s, k)])) : v;
var LEAST = 24;
function layoutOf(width, height) {
  const phone = width < 700;
  const s = phone ? width / 390 : Math.min(width / 1728, height / 894);
  const plain = phone ? small(height / s) : large(width / s, height / s);
  const at = scaled(plain, s), { high, hand } = at.marks;
  return { ...at, marks: { ...at.marks, high: Math.max(LEAST, high), hand: Math.max(LEAST, hand) }, s };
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
function ringOf({ phone, stand: { you, foe }, standU, s }) {
  const grow = phone ? 1.36 : 1.65;
  return { mid: (you.x + foe.x) / 2, y: you.y, half: (phone ? 68 : 100) * standU * s * grow, grow };
}
var edgeAt = (lap, x) => lap.y + lap.amp * Math.cos((x - lap.mid) / lap.len);
var LYING = {
  couch: ["loaf", "curl", "sprawl", "sit"],
  sunbeam: ["belly", "stretch", "curl", "sprawl", "loaf"],
  bowl: ["eat"]
};
var sum = (id) => [...id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7);
var mixed = (a, b, t) => a + (b - a) * t;
var poseAt = (key, place, i) => LYING[place][(sum(key) + (place === "couch" ? i : 0)) % LYING[place].length];
function seats(at, place, ids, keys, sick = false) {
  const n = ids.length, pose = (id, i) => poseAt(keys(id), place, i);
  if (place === "couch") {
    const { x: x2, y: y2, w: w2 } = at.couch, q = w2 / 506;
    const front = n <= 4 ? n : Math.ceil(n / 2), wide = 372 * q;
    return ids.map((id, i) => {
      const back = i >= front, row = back ? n - front : front, j = back ? i - front : i;
      const u2 = at.u * (back ? 0.78 : row <= 3 ? 1 : Math.max(0.62, 3.4 / row));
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
    const [a, b, c, d] = at.beam;
    const rows = n <= 2 ? 1 : n <= 6 ? 2 : n <= 12 ? 3 : 4, per = Math.ceil(n / rows);
    const u2 = at.u * [1, 0.98, 0.9, 0.74, 0.6][rows] * (per > 3 ? 3 / per : 1);
    return ids.map((id, i) => {
      const r = Math.floor(i / per), row = Math.min(per, n - r * per), j = i - r * per;
      const t = rows === 1 ? 0.76 : mixed(at.beamFrom, 0.97, r / (rows - 1));
      const left = mixed(a[0], d[0], t), right = mixed(b[0], c[0], t), y2 = mixed(a[1], c[1], t), w2 = right - left;
      const spread = Math.min(1, 0.34 * row);
      return { x: left + w2 / 2 + (j - (row - 1) / 2) * (w2 * spread / Math.max(1, row - 0.35)) + (r % 2 ? w2 * 0.05 : 0), y: y2, u: u2, flip: j % 2 === 1, pose: pose(id, i) };
    });
  }
  const { x, y, w } = at.bowl, u = at.u * (n <= 4 ? 0.86 : n <= 7 ? 0.74 : 0.6);
  const ring = [
    [-0.86, 0.12, "eat"],
    [0.86, 0.12, "eat"],
    [-0.42, -0.3, "eatfront"],
    [0.42, -0.3, "eatfront"],
    [-0.36, 0.34, "eat"],
    [0.42, 0.36, "eat"],
    [-1.15, -0.22, "eat"],
    [1.15, -0.22, "eat"],
    [0, -0.36, "eatfront"],
    [-1.08, 0.42, "loaf"],
    [1.08, 0.42, "loaf"]
  ];
  return ids.map((id, i) => {
    const [dx, dy, p] = ring[i % ring.length], flip = dx < 0, out = 1 + Math.floor(i / ring.length) * 0.3;
    return { x: x + dx * w * out, y: y + dy * w * 0.62, u, flip, pose: sick ? ["belly", "sprawl", "curl"][(sum(keys(id)) + i) % 3] : p };
  });
}

// ../../wt/cats/frontend/src/table/games/cats/paint/coats.ts
var CREAM = "#f7efe0";
var COATS = {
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
var coatOf = (key) => COATS[key] ?? COATS.tabitha;

// ../../wt/cats/frontend/src/table/games/cats/paint/tools.ts
var TAU = Math.PI * 2;

// ../../wt/cats/frontend/src/table/games/cats/paint/poses.ts
var across = (p) => p.map(([x, y]) => [-x, y]);
var POSE = {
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

// ../../wt/cats/frontend/src/table/games/cats/paint/cat.ts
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
export {
  LEAST,
  edgeAt,
  frameOf,
  layoutOf,
  poseAt,
  ringOf,
  seats,
  windowBox
};
