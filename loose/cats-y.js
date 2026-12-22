"use strict";
var Y = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // src/table/games/cats/layout.ts
  var layout_exports = {};
  __export(layout_exports, {
    edgeAt: () => edgeAt,
    layoutOf: () => layoutOf,
    poseAt: () => poseAt,
    seats: () => seats
  });
  var scaled = (v, s, key = "") => typeof v === "number" ? ["u", "standU", "k", "paper"].includes(key) ? v : v * s : Array.isArray(v) ? v.map((x) => scaled(x, s, key)) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, scaled(x, s, k)])) : v;
  function layoutOf(width, height) {
    const phone = width < 700;
    const s = phone ? width / 390 : Math.min(width / 1728, height / 894);
    const plain = phone ? small(height / s) : large(width / s, height / s);
    return { ...scaled(plain, s), s };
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
        bowl: { x: X(236), y: 640 + more * 0.7, w: 176 },
        head: { x: X(1322), y: 232 + more * 0.3, u: 1.32 },
        shelf: { x: X(1322), y: 232 + more * 0.3, w: 226 },
        score: { x: X(1560), y: 176 + more * 0.3, h: 104 },
        rule: { x: X(1452), y: 262 + more * 0.3, w: 236, h: 84 },
        signs: { couch: { x: X(1449), y: 652 + more * 0.8 }, sunbeam: { x: X(560), y: 500 + more * 0.45 }, bowl: { x: X(236), y: 616 + more * 0.7 } },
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
        bowl: { x: X(938), y: 232, w: 104 },
        head: { x: X(612), y: 104, u: 0.62 },
        shelf: { x: X(612), y: 104, w: 108 },
        score: { x: X(712), y: 78, h: 56 },
        rule: { x: X(770), y: 42, w: 276, h: 60 },
        signs: { couch: { x: X(363), y: 236 }, sunbeam: { x: X(588), y: 168 }, bowl: { x: X(938), y: 216 } },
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
      words: { foe: { x: X(346), y: 312 + more * 0.45, w: 196, h: 104 }, you: { x: X(724), y: 312 + more * 0.45, w: 196, h: 104 } },
      tag: 25,
      basket: { x: X(118), y: H - 18, w: 158 },
      tools: { x: X(1388), y: H - 138, w: 316, h: 126 }
    };
  }
  function small(H) {
    const W = 390, more = H - 800, top = Math.min(0, more) * 0.3, room = more - top;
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
        bowl: { x: 76, y: 552 + top + room * 0.8, w: 84 },
        head: { x: 40, y: 396 + top + room * 0.3, u: 0.62 },
        shelf: { x: 40, y: 396 + top + room * 0.3, w: 70 },
        score: { x: 109, y: 372 + top + room * 0.3, h: 42 },
        rule: { x: 6, y: 404 + top + room * 0.3, w: 140, h: 40 },
        signs: { couch: { x: 268, y: 441 + top + room * 0.5 }, sunbeam: { x: 196, y: 478 + top + room * 0.6 }, bowl: { x: 76, y: 541 + top + room * 0.8 } },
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
        bowl: { x: 316, y: 128, w: 56 },
        head: { x: 176, y: 54, u: 0.42 },
        shelf: { x: 176, y: 54, w: 50 },
        score: { x: 222, y: 38, h: 33 },
        rule: { x: 252, y: 14, w: 112, h: 42 },
        signs: { couch: { x: 91, y: 127 }, sunbeam: { x: 186, y: 91 }, bowl: { x: 316, y: 121 } },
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
      words: { foe: { x: 4, y: sill + 12, w: 188, h: 48 }, you: { x: 198, y: sill + 12, w: 188, h: 48 } },
      tag: 15,
      basket: { x: 44, y: H - 8, w: 68 },
      tools: { x: 92, y: H - 52, w: 292, h: 46 }
    };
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
        const t = rows === 1 ? 0.76 : mixed(0.36, 0.97, r / (rows - 1));
        const left = mixed(a[0], d[0], t), right = mixed(b[0], c[0], t), y2 = mixed(a[1], c[1], t), w2 = right - left;
        const spread = Math.min(1, 0.34 * row);
        return { x: left + w2 / 2 + (j - (row - 1) / 2) * (w2 * spread / Math.max(1, row - 0.35)) + (r % 2 ? w2 * 0.05 : 0), y: y2, u: u2, flip: j % 2 === 1, pose: pose(id, i) };
      });
    }
    const { x, y, w } = at.bowl, u = at.u * (n <= 4 ? 0.86 : n <= 7 ? 0.74 : 0.6);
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
  return __toCommonJS(layout_exports);
})();
