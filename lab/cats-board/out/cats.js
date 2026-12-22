// ── the cats: one cat built from parts, a line of data for each ────────────
// coat, second colours, pattern, eyes, build, fur, what it wears. Names and numbers are the game's own.
const CREAM = '#f7efe0',
  INK = '#2a2236';
const CAT = {
  pomf: { n: 'Empress Pomf', v: 8, k: 'fluffy', coat: '#f4efe9', eye: '#4c9bd6', fur: 1.25, w: 1.12, hs: 1.06, nose: '#e79a9a', wear: 'crown' },
  whiskers: {
    n: 'Mister Whiskers',
    v: 7,
    k: 'sleek',
    coat: '#2a2935',
    bib: CREAM,
    socks: CREAM,
    face: 'blaze',
    eye: '#d6dc52',
    w: 0.95,
    whisk: 1.7,
    nose: '#e58f92',
    wear: 'bowtie',
  },
  marsh: {
    n: 'Marshmallow',
    v: 3,
    k: 'fluffy',
    coat: '#f8e9dc',
    toast: '#b9784a',
    eye: '#8a6a3c',
    fur: 1.05,
    w: 1.12,
    hs: 1.04,
    nose: '#d98d86',
    round: 1,
  },
  whisper: { n: 'Whispertoes', v: 3, k: 'sneaky', coat: '#282a3d', toes: CREAM, eye: '#9ff0b4', slit: 1, w: 0.92, nose: '#4b4560' },
  toby: {
    n: 'Toby the Tubster',
    v: 1,
    counts: 2,
    k: 'fluffy',
    coat: '#7f8598',
    bib: CREAM,
    belly: CREAM,
    socks: CREAM,
    face: 'blaze',
    eye: '#e8b23c',
    fur: 0.5,
    w: 1.3,
    h: 1.06,
    hs: 1,
    round: 1,
  },
  tabitha: { n: 'Tabitha', v: 5, k: 'sleek', coat: '#b2906c', stripe: '#5c4436', belly: '#ead3b2', face: 'muzzle', light: '#ead3b2', eye: '#8fbf52' },
  pillow: {
    n: 'Pillow Princess',
    v: 6,
    k: 'fluffy',
    coat: '#f1dcbd',
    shade: '#d9a877',
    eye: '#5fa6c9',
    fur: 1.15,
    w: 1.1,
    hs: 1.05,
    lid: 0.5,
    wear: 'bow',
    round: 1,
  },
  bun: {
    n: 'Cinnamon Bun',
    v: 4,
    k: 'fluffy',
    coat: '#dfa265',
    swirl: '#93501f',
    face: 'muzzle',
    light: '#fbeed8',
    eye: '#7a9a45',
    fur: 0.75,
    round: 1,
  },
  snuggles: {
    n: 'Sergeant Snuggles',
    v: 6,
    k: 'fluffy',
    coat: '#a3a5ad',
    stripe: '#4d4e5e',
    face: 'muzzle',
    light: '#ecebe8',
    bib: '#ecebe8',
    eye: '#e2ab3a',
    fur: 0.8,
    w: 1.1,
    chevrons: '#f3cf5a',
  },
  eduardo: {
    n: 'One-Tooth Eduardo',
    v: 5,
    k: 'scrappy',
    coat: '#e9e2d2',
    blots: [['#8b8a8c', 3, 15]],
    eyepatch: '#8b8a8c',
    eye: '#b9bf4a',
    fur: 0.45,
    torn: 1,
    tooth: 1,
  },
  inkblot: {
    n: 'Madam Inkblot',
    v: 6,
    k: 'sneaky',
    coat: '#f3efe8',
    blots: [['#25232f', 6, 12]],
    eyepatch: '#25232f',
    darktail: '#25232f',
    eye: '#e6c33a',
    slit: 1,
  },
  crumpet: { n: 'Crumpet', v: 4, k: 'sleek', coat: '#e6bd80', spots: '#a66c36', face: 'muzzle', light: '#fbecd2', belly: '#fbecd2', eye: '#6faa62' },
  karen: {
    n: 'Karen the Dignified Calico',
    v: 0,
    k: 'boss',
    coat: '#f5eee2',
    blots: [
      ['#d9813a', 4, 16],
      ['#2f2a35', 3, 14],
    ],
    eyepatch: '#d9813a',
    eyepatch2: '#2f2a35',
    darktail: '#2f2a35',
    eye: '#92c05a',
    fur: 0.4,
    lid: 0.45,
    wear: 'pearls',
  },
  greg: {
    n: 'Greg',
    v: 0,
    k: 'boss',
    coat: '#de8b42',
    stripe: '#b7612a',
    face: 'muzzle',
    light: '#f8dcb4',
    bib: '#f8dcb4',
    eye: '#c9cf66',
    lid: 0.55,
    w: 1.08,
    fur: 0.2,
  },
  velvet: { n: 'Duchess Velvet', v: 6, k: 'sleek', coat: '#7688a8', eye: '#a5dc5e', w: 0.92, h: 1.03, wear: 'gem', nose: '#56607c', lid: 0.25 },
  knives: { n: 'Knives', v: 6, k: 'sneaky', coat: '#8b91a0', stripe: '#24232e', slash: 1, eye: '#f07b3c', slit: 1, w: 0.92 },
  pancake: { n: 'Midnight Pancake', v: 5, k: 'sneaky', coat: '#34375c', eye: '#f2d95a', slit: 1, w: 1.22, h: 0.9 },
  mayhem: {
    n: 'Princess Mayhem the Fourth',
    v: 4,
    k: 'scrappy',
    coat: '#3b2c30',
    blots: [
      ['#cf7a36', 7, 9],
      ['#e8b36c', 4, 6],
    ],
    eyepatch: '#cf7a36',
    eye: '#f1c23a',
    fur: 0.6,
    torn: 1,
    wear: 'crown',
  },
  stranger: { n: 'The Yowling Stranger', v: 9, k: 'scrappy', coat: '#75796f', stripe: '#474a4a', eye: '#dcc64a', fur: 0.8, torn: 1, yowl: 1 },
  earl: { n: 'The Bedraggled Earl', v: 5, k: 'scrappy', coat: '#8a6750', stripe: '#543a31', eye: '#b8c560', fur: 1, torn: 1, wear: 'ruff', lid: 0.4 },
  bart: { n: 'The Magnificent Bartholomew', v: 8, k: 'sleek', coat: '#efe0c8', points: '#4a3633', eye: '#4aa3e6', w: 0.96, h: 1.05 },
  biscuit: {
    n: 'Biscuit',
    v: 7,
    k: 'fluffy',
    coat: '#ebb866',
    shade: '#c98438',
    face: 'muzzle',
    light: '#fdf0d6',
    bib: '#fdf0d6',
    eye: '#6d8c3c',
    fur: 1,
    w: 1.08,
    round: 1,
  },
  carnage: {
    n: 'Maximum Carnage',
    v: 10,
    k: 'scrappy',
    coat: '#4b3440',
    stripe: '#231a26',
    eye: '#ff6b45',
    fur: 1.1,
    w: 1.15,
    torn: 2,
    scar: 1,
    slit: 1,
    angry: 1,
    tooth: 2,
    tips: 5,
  },
  gary: {
    n: 'Gary Junior',
    v: 2,
    k: 'scrappy',
    coat: '#a5937a',
    stripe: '#5e5145',
    face: 'muzzle',
    light: '#e4d6bd',
    eye: '#a9cf5c',
    fur: 0.35,
    torn: 1,
    wink: 1,
    size: 0.84,
    scar: 1,
  },
  tufts: {
    n: 'Lord Tufts',
    v: 3,
    k: 'sleek',
    coat: '#c3a27c',
    spots: '#6e4f3a',
    face: 'muzzle',
    light: '#f3e4c8',
    bib: '#f3e4c8',
    eye: '#e2b13a',
    fur: 0.3,
    tips: 9,
    lid: 0.15,
  },
  reginald: {
    n: 'Sir Reginald Loafington',
    v: 0,
    k: 'boss',
    coat: '#c8bfce',
    shade: '#8d82a2',
    face: 'muzzle',
    light: '#fbf5ec',
    eye: '#e09a3a',
    fur: 1.2,
    w: 1.16,
    hs: 1.08,
    lid: 0.3,
    round: 1,
    wear: 'monocle',
  },
};
for (const k in CAT) CAT[k].id = k;

const SCR = [canvas(8, 8), canvas(8, 8)].map((c) => ({ c, g: c.getContext('2d', { willReadFrequently: false }) }));
function sheet(box, px) {
  const c = canvas(box[2] * px, box[3] * px),
    g = c.getContext('2d');
  g.setTransform(px, 0, 0, px, -box[0] * px, -box[1] * px);
  return { c, g, box, px };
}
function scratch(i, L) {
  const s = SCR[i],
    w = L.c.width,
    h = L.c.height;
  if (s.c.width < w + 8 || s.c.height < h + 8) {
    s.c.width = Math.max(w + 8, s.c.width);
    s.c.height = Math.max(h + 8, s.c.height);
  }
  const g = s.g;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  g.clearRect(0, 0, w + 8, h + 8);
  g.setTransform(L.px, 0, 0, L.px, -L.box[0] * L.px, -L.box[1] * L.px);
  return s;
}

// one part of a cat: flat colour, its pattern, hairs, shade on the far side from the window, light on the near side
function part(L, poly, base, paint, o = {}) {
  const { R = Math.random, hair = 1, flow = () => 1.4, shade = 1, rim = 1, len = 4 } = o,
    w = L.c.width,
    h = L.c.height,
    P = pathOf(poly),
    A = scratch(0, L),
    a = A.g,
    dark = lum(base) < 0.3;
  a.fillStyle = base;
  a.fill(P);
  a.globalCompositeOperation = 'source-atop';
  paint && paint(a);
  let x0 = 1e9,
    y0 = 1e9,
    x1 = -1e9,
    y1 = -1e9;
  for (const [x, y] of poly) {
    x0 = Math.min(x0, x);
    x1 = Math.max(x1, x);
    y0 = Math.min(y0, y);
    y1 = Math.max(y1, y);
  }
  const N = (((x1 - x0) * (y1 - y0)) / 7) * hair;
  a.lineCap = 'round';
  for (let i = 0; i < N; i++) {
    const x = x0 + R() * (x1 - x0),
      y = y0 + R() * (y1 - y0),
      t = flow(x, y) + (R() - 0.5) * 0.5,
      l = len * (0.6 + R());
    a.strokeStyle = R() < (dark ? 0.72 : 0.45) ? `rgba(255,250,240,${dark ? 0.11 : 0.2})` : `rgba(50,30,60,${dark ? 0.2 : 0.085})`;
    a.lineWidth = 0.45 + R() * 0.6;
    a.beginPath();
    a.moveTo(x, y);
    a.quadraticCurveTo(x + Math.cos(t) * l * 0.5 + (R() - 0.5), y + Math.sin(t) * l * 0.5, x + Math.cos(t + 0.15) * l, y + Math.sin(t + 0.15) * l);
    a.stroke();
  }
  const band = (dx, dy, col, al, mode) => {
    const B = scratch(1, L),
      b = B.g;
    b.fillStyle = col;
    b.fill(P);
    b.globalCompositeOperation = 'destination-out';
    b.translate(dx, dy);
    b.fill(P);
    a.save();
    a.setTransform(1, 0, 0, 1, 0, 0);
    a.globalCompositeOperation = mode;
    a.globalAlpha = al;
    a.drawImage(B.c, 0, 0, w, h, 0, 0, w, h);
    a.restore();
  };
  const S = o.deep || 1;
  if (shade) {
    band(-8 * S, -6 * S, '#7a6fb0', 0.3 * shade, 'multiply');
    band(-4.5 * S, -3.4 * S, '#6a5a9c', 0.34 * shade, 'multiply');
  }
  if (rim) {
    band(1.5, 1.7, dark ? '#9aa6d8' : '#fff6dc', (dark ? 0.5 : 0.75) * rim, 'source-atop');
    if (dark) band(3.6, 4, '#7d86c0', 0.16 * rim, 'source-atop');
  }
  L.g.drawImage(A.c, 0, 0, w, h, L.box[0], L.box[1], L.box[2], L.box[3]);
}

const EDGE = (s) => (s.fur ? [4.2 * s.fur, 5.2] : [0, 5]);
function stripe(g, pts, w, col, R, a = 0.88) {
  g.fillStyle = rgba(col, a);
  g.fill(
    pathOf(
      furry(
        limb(pts, (t) => w * (1 - t * 0.85) * (0.75 + 0.5 * Math.sin(t * 3.1)), 6),
        0.7,
        2,
        R,
        0.3,
      ),
    ),
  );
}
function blob(g, x, y, r, col, R) {
  const n = 9,
    p = Array.from({ length: n }, (_, i) => {
      const t = (i / n) * TAU,
        q = r * (0.72 + R() * 0.55);
      return [x + Math.cos(t) * q * 1.15, y + Math.sin(t) * q];
    });
  g.fillStyle = col;
  g.fill(pathOf(furry(curve(p), 1.2, 2.2, R, 0.4)));
}

// ── poses. Origin on the ground under the cat, y up is minus, a sitting cat is about 100 high ──
// each gives: body(B) draws it; head: where the head sits; tail: how it hangs
const POSE = {
  sit: {
    box: [-70, -84, 140, 98],
    head: [0, -73, 0, 1],
    shadow: [2, -1, 40, 7],
    tail: {
      base: [27, -7],
      pts: [
        [24, -6],
        [42, -1],
        [54, -12],
        [53, -30],
        [60, -44],
      ],
      w: [10, 8],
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
          [12, -72],
        ],
        {
          bib: [
            [-9, -66],
            [-14, -50],
            [-11, -30],
            [-5, -16],
            [0, -12],
            [6, -17],
            [11, -31],
            [13, -50],
            [9, -66],
          ],
          stripes: [
            [-1, -58],
            [1, -58],
            [-1, -45],
            [1, -45],
            [-1, -33],
            [1, -33],
            [-1, -21],
            [1, -21],
            [-1, -11],
            [1, -11],
          ].map(([s, y], i) => [
            [s * (26 + (y > -34 ? 12 : 0)), y - 3],
            [s * 20, y + 2],
            [s * 11, y + 1 + (i % 3)],
          ]),
          swirl: [22, -18, 13],
          badge: [17, -34, 8],
        },
      );
      B.line(
        [
          [-32, -20],
          [-25, -26],
          [-18, -17],
          [-19, -4],
        ],
        1.1,
      );
      B.line(
        [
          [33, -20],
          [26, -27],
          [18, -18],
          [19, -4],
        ],
        1.1,
      );
      B.paw(-24, -1.5, 8, 4.4);
      B.paw(25, -1.5, 8, 4.4);
      B.leg(
        [
          [7, -40],
          [8, -18],
          [7.5, -3],
        ],
        [12, 9.5],
        1,
      );
      B.leg(
        [
          [-7, -41],
          [-8, -18],
          [-8.5, -2],
        ],
        [12.5, 10],
        1,
      );
    },
  },
  loaf: {
    box: [-72, -66, 150, 80],
    head: [-23, -47, -0.03, 1],
    tag: [-23, -17],
    shadow: [2, -1, 52, 8],
    tail: {
      base: [42, -8],
      pts: [
        [44, -14],
        [52, -3],
        [34, 3],
        [12, 2.5],
        [-6, 1],
      ],
      w: [11, 8],
      front: 1,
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
          [-42, -25],
        ],
        {
          bib: [
            [-36, -32],
            [-42, -16],
            [-36, -2],
            [-20, 0],
            [-10, -8],
            [-12, -28],
          ],
          belly: null,
          stripes: [
            [-2, -50],
            [9, -50],
            [20, -48],
            [31, -44],
            [40, -36],
          ].map(([x, y], i) => [
            [x, y - 2],
            [x + 4, y + 14],
            [x + 1, y + 27 + (i % 2) * 5],
          ]),
          swirl: [19, -24, 17],
          badge: [-3, -28, 10],
        },
      );
      B.line(
        [
          [14, -33],
          [30, -36],
          [40, -24],
          [38, -8],
        ],
        1.1,
      );
      B.line(
        [
          [-8, -28],
          [-3, -14],
          [-10, -3],
        ],
        1,
      );
      B.paw(-31, -2.5, 9, 5);
      B.paw(-15, -2, 9, 5);
    },
  },
  curl: {
    box: [-70, -64, 144, 82],
    head: [-26, -15, -0.2, 0.96],
    shadow: [0, -2, 52, 9],
    sleep: 1,
    tail: {
      base: [36, -10],
      pts: [
        [42, -18],
        [42, -4],
        [24, 4],
        [0, 4],
        [-20, 3],
        [-34, -1],
      ],
      w: [13, 9],
      front: 1,
      still: 1,
    },
    body(B) {
      B.body(
        [
          [-44, -18],
          [-40, -36],
          [-22, -49],
          [4, -52],
          [30, -46],
          [46, -30],
          [47, -13],
          [34, 0],
          [4, 3],
          [-26, 2],
          [-42, -4],
        ],
        {
          bib: null,
          stripes: [
            [-24, -46],
            [-9, -50],
            [6, -51],
            [21, -48],
            [34, -41],
            [43, -29],
          ].map(([x, y]) => [
            [x * 1.04, y - 2],
            [x * 0.8 + 1, y * 0.72 - 4],
            [x * 0.55 + 3, y * 0.55 - 6],
          ]),
          swirl: [14, -24, 20],
          badge: [0, -34, 9],
        },
      );
      B.line(
        [
          [-6, -30],
          [6, -40],
          [26, -36],
          [35, -20],
          [26, -7],
          [8, -8],
        ],
        1.2,
      );
      B.paw(-8, -5, 9, 5);
    },
  },
  sprawl: {
    box: [-92, -60, 184, 88],
    head: [-44, -25, -0.22, 1],
    shadow: [2, 2, 62, 9],
    half: 1,
    tail: {
      base: [46, -14],
      pts: [
        [44, -14],
        [60, -12],
        [74, -18],
        [80, -30],
      ],
      w: [10, 8],
    },
    body(B) {
      B.leg(
        [
          [30, -14],
          [46, -5],
          [68, 1],
        ],
        [15, 9],
      );
      B.leg(
        [
          [-26, -12],
          [-46, 1],
          [-64, 4],
        ],
        [12, 9.5],
      );
      B.body(
        [
          [-42, -14],
          [-40, -30],
          [-22, -36],
          [4, -32],
          [28, -37],
          [44, -29],
          [50, -13],
          [38, 0],
          [8, 2],
          [-22, 2],
          [-36, -3],
        ],
        {
          belly: [
            [-34, -10],
            [-14, -14],
            [12, -12],
            [34, -12],
            [38, 2],
            [0, 5],
            [-34, 3],
          ],
          stripes: [
            [-24, -36],
            [-11, -35],
            [2, -33],
            [15, -35],
            [28, -37],
            [39, -33],
          ].map(([x, y]) => [
            [x, y - 2],
            [x + 4, y + 10],
            [x + 1, y + 21],
          ]),
          swirl: [26, -20, 14],
          badge: [-13, -22, 9],
        },
      );
      B.line(
        [
          [20, -24],
          [32, -28],
          [42, -18],
          [38, -5],
        ],
        1.1,
      );
      B.leg(
        [
          [26, -8],
          [38, 5],
          [55, 11],
        ],
        [14, 9],
      );
      B.leg(
        [
          [-24, -8],
          [-36, 7],
          [-46, 14],
        ],
        [12, 9.5],
        1,
      );
    },
  },
  belly: {
    box: [-86, -72, 176, 90],
    head: [-43, -13, -2.45, 1],
    shadow: [0, 1, 58, 8],
    half: 1,
    tail: {
      base: [44, -7],
      pts: [
        [42, -6],
        [58, 0],
        [72, -3],
        [82, -12],
      ],
      w: [10, 8],
    },
    body(B) {
      B.leg(
        [
          [8, -26],
          [12, -44],
          [4, -55],
        ],
        [13, 9],
        0,
        1,
      );
      B.leg(
        [
          [34, -20],
          [47, -36],
          [44, -52],
        ],
        [16, 9.5],
        0,
        1,
      );
      B.body(
        [
          [-36, -4],
          [-40, -18],
          [-26, -31],
          [0, -36],
          [26, -33],
          [44, -19],
          [46, -6],
          [30, 1],
          [-20, 1],
        ],
        {
          belly: [
            [-34, -22],
            [-18, -36],
            [6, -40],
            [30, -36],
            [40, -22],
            [24, -17],
            [0, -20],
            [-20, -16],
          ],
          bib: null,
          stripes: [
            [-20, 1],
            [-6, 2],
            [8, 2],
            [22, 2],
            [35, -1],
          ].map(([x, y]) => [
            [x, y + 2],
            [x - 2, y - 9],
            [x + 2, y - 18],
          ]),
          swirl: [20, -12, 11],
          badge: [-15, -10, 7],
        },
      );
      B.leg(
        [
          [-20, -27],
          [-19, -44],
          [-29, -52],
        ],
        [12, 9],
        0,
        1,
      );
      B.leg(
        [
          [22, -26],
          [28, -42],
          [20, -53],
        ],
        [15, 9.5],
        0,
        1,
      );
    },
  },
  stretch: {
    box: [-84, -104, 160, 118],
    head: [-37, -30, 0.12, 1],
    shadow: [-6, 0, 58, 7],
    happy: 1,
    tail: {
      base: [38, -52],
      pts: [
        [36, -50],
        [48, -62],
        [46, -80],
        [54, -94],
      ],
      w: [10, 7.5],
    },
    body(B) {
      B.leg(
        [
          [38, -38],
          [45, -20],
          [41, -2],
        ],
        [18, 9.5],
      );
      B.leg(
        [
          [-20, -18],
          [-46, -6],
          [-66, -2],
        ],
        [13, 9.5],
      );
      B.body(
        [
          [-34, -12],
          [-33, -27],
          [-14, -33],
          [10, -42],
          [28, -56],
          [44, -52],
          [49, -38],
          [42, -25],
          [24, -22],
          [2, -12],
          [-18, -4],
          [-30, -5],
        ],
        {
          belly: [
            [-24, -9],
            [0, -17],
            [24, -26],
            [28, -16],
            [-10, 0],
          ],
          stripes: [
            [-12, -34],
            [0, -38],
            [12, -44],
            [23, -52],
            [36, -56],
          ].map(([x, y]) => [
            [x, y - 2],
            [x + 5, y + 11],
            [x + 4, y + 22],
          ]),
          swirl: [32, -38, 11],
          badge: [-15, -20, 8],
        },
      );
      B.leg(
        [
          [31, -38],
          [33, -20],
          [28, -2],
        ],
        [18, 10],
        1,
      );
      B.leg(
        [
          [-24, -14],
          [-46, -1],
          [-62, 5],
        ],
        [13, 10],
        1,
      );
    },
  },
  eat: {
    box: [-66, -62, 150, 78],
    head: [-34, -21, -0.34, 0.98],
    shadow: [4, -1, 46, 7],
    down: 1,
    tail: {
      base: [38, -8],
      pts: [
        [36, -7],
        [54, -2],
        [68, -6],
        [76, -18],
      ],
      w: [10, 7.5],
    },
    body(B) {
      B.leg(
        [
          [-20, -24],
          [-24, -12],
          [-27, -2],
        ],
        [13, 9.5],
      );
      B.body(
        [
          [-32, -18],
          [-27, -36],
          [-10, -47],
          [14, -50],
          [34, -40],
          [45, -20],
          [42, -4],
          [30, 1],
          [-4, 1],
          [-22, -3],
        ],
        {
          bib: null,
          belly: null,
          stripes: [
            [-8, -48],
            [4, -51],
            [16, -50],
            [28, -45],
            [38, -34],
          ].map(([x, y]) => [
            [x, y - 2],
            [x + 3, y + 14],
            [x, y + 26],
          ]),
          swirl: [22, -22, 16],
          badge: [-7, -28, 9],
        },
      );
      B.line(
        [
          [6, -28],
          [20, -36],
          [33, -26],
          [32, -6],
        ],
        1.1,
      );
      B.paw(20, -1.5, 11, 5);
      B.leg(
        [
          [-14, -20],
          [-16, -10],
          [-19, -2],
        ],
        [13, 10],
        1,
      );
    },
  },
  eatfront: {
    box: [-62, -60, 124, 74],
    head: [0, -22, 0, 1],
    shadow: [0, -1, 40, 7],
    down: 1,
    tail: {
      base: [22, -40],
      pts: [
        [16, -40],
        [30, -52],
        [46, -50],
        [54, -58],
      ],
      w: [10, 7.5],
    },
    body(B) {
      B.body(
        [
          [-30, -4],
          [-35, -20],
          [-26, -40],
          [-8, -50],
          [8, -50],
          [26, -40],
          [35, -20],
          [30, -4],
          [0, 0],
        ],
        {
          stripes: [
            [-1, -40],
            [1, -40],
            [-1, -28],
            [1, -28],
            [-1, -16],
            [1, -16],
          ]
            .map(([s, y]) => [
              [s * 34, y - 3],
              [s * 25, y],
              [s * 15, y - 4],
            ])
            .concat([
              [
                [0, -52],
                [0, -44],
                [0, -38],
              ],
            ]),
          swirl: [18, -30, 11],
          badge: [-20, -26, 7],
        },
      );
      B.paw(-19, -2, 8, 5);
      B.paw(19, -2, 8, 5);
    },
  },
  // held up: the longest a cat gets. Origin at the scruff, it hangs down from there
  dangle: {
    box: [-56, -34, 112, 190],
    head: [0, 15, 0, 1],
    hang: 1,
    tail: {
      base: [4, 112],
      pts: [
        [4, 108],
        [16, 126],
        [30, 124],
        [34, 108],
      ],
      w: [10, 8],
    },
    tag: [0, 45],
    body(B) {
      B.leg(
        [
          [-10, 104],
          [-15, 126],
          [-12, 145],
        ],
        [17, 9],
      );
      B.leg(
        [
          [11, 104],
          [16, 126],
          [14, 143],
        ],
        [17, 9],
      );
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
          [12, 10],
        ],
        {
          bib: [
            [-9, 20],
            [-13, 40],
            [-10, 70],
            [-13, 98],
            [0, 112],
            [13, 98],
            [10, 70],
            [13, 40],
            [9, 20],
          ],
          belly: [
            [-8, 40],
            [-10, 70],
            [-13, 98],
            [0, 112],
            [13, 98],
            [10, 70],
            [8, 40],
          ],
          stripes: [34, 46, 58, 70, 82, 94].flatMap((y) =>
            [-1, 1].map((s) => [
              [s * 24, y - 3],
              [s * 18, y + 1],
              [s * 10, y],
            ]),
          ),
          swirl: [10, 90, 11],
          badge: [-12, 40, 7],
        },
      );
      B.leg(
        [
          [-13, 32],
          [-22, 50],
          [-18, 64],
        ],
        [12, 9.5],
        1,
      );
      B.leg(
        [
          [13, 32],
          [22, 49],
          [19, 62],
        ],
        [12, 9.5],
        1,
      );
    },
  },
  leap: {
    box: [-108, -66, 206, 90],
    head: [47, -33, 0.06, 1],
    air: 1,
    wide: 1,
    tail: {
      base: [-44, -24],
      pts: [
        [-40, -22],
        [-60, -34],
        [-78, -36],
        [-98, -26],
      ],
      w: [11, 8],
    },
    body(B) {
      B.leg(
        [
          [-32, -16],
          [-54, -10],
          [-76, -14],
        ],
        [17, 9],
      );
      B.leg(
        [
          [32, -16],
          [54, -14],
          [76, -22],
        ],
        [13, 9.5],
      );
      B.body(
        [
          [42, -12],
          [46, -30],
          [28, -42],
          [2, -41],
          [-26, -35],
          [-45, -25],
          [-46, -11],
          [-30, -5],
          [-4, -12],
          [22, -6],
        ],
        {
          belly: [
            [34, -6],
            [10, -10],
            [-10, -14],
            [-34, -8],
            [-20, 2],
            [20, 2],
          ],
          stripes: [
            [22, -43],
            [9, -43],
            [-5, -41],
            [-18, -38],
            [-31, -34],
          ].map(([x, y]) => [
            [x, y - 2],
            [x - 5, y + 11],
            [x - 4, y + 23],
          ]),
          swirl: [-28, -20, 11],
          badge: [22, -25, 9],
        },
      );
      B.leg(
        [
          [-32, -14],
          [-50, 2],
          [-72, 8],
        ],
        [18, 9.5],
        1,
      );
      B.leg(
        [
          [30, -12],
          [52, -2],
          [74, -4],
        ],
        [13.5, 10],
        1,
      );
    },
  },
};

const HEADBOX = [-56, -58, 112, 104];
function coatOn(g, s, o, R, box) {
  // everything that lies on the base colour of a body or a leg
  const f = (p) => pathOf(p);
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
      g.lineJoin = 'miter';
      g.lineCap = 'butt';
      g.beginPath();
      g.moveTo(x - r, y + i * r * 0.55 + r * 0.5);
      g.lineTo(x, y + i * r * 0.55);
      g.lineTo(x + r, y + i * r * 0.55 + r * 0.5);
      g.stroke();
    }
  }
}
const bounds = (p) => {
  let a = 1e9,
    b = 1e9,
    c = -1e9,
    d = -1e9;
  for (const [x, y] of p) {
    a = Math.min(a, x);
    b = Math.min(b, y);
    c = Math.max(c, x);
    d = Math.max(d, y);
  }
  return [a, b, c - a, d - b];
};

function paintBody(L, s, P) {
  const R = rng(s.n + 'body'),
    W = s.w || 1,
    H = s.h || 1,
    [hx, hy] = P.head,
    X = (p) => p && p.map(([x, y]) => [x * W, y * (P.hang ? 1 : H)]),
    [amp, per] = EDGE(s);
  const flow = (x, y) => Math.atan2(y - hy * H + 8, (x - hx * W) * 1.1 + 0.01),
    line = lum(s.coat) < 0.3 ? 'rgba(170,175,220,.3)' : 'rgba(60,35,70,.42)';
  const B = {
    body(p, o) {
      p = curve(X(p));
      const b = bounds(p);
      o = {
        ...o,
        body: 1,
        stripes: o.stripes?.map(X),
        bib: X(o.bib),
        belly: X(o.belly),
        swirl: o.swirl && [o.swirl[0] * W, o.swirl[1] * H, o.swirl[2]],
        badge: o.badge && [o.badge[0] * W, o.badge[1] * H, o.badge[2]],
      };
      part(L, furry(p, amp, per, R, 0.8), s.coat, (g) => coatOn(g, s, o, R, b), { R, flow, len: 3.6 + (s.fur || 0) * 3 });
    },
    leg(p, w, front, air) {
      p = X(p);
      const k = s.fur > 0.6 ? 1.18 : 1,
        q = limb(p, [w[0] * k, w[1] * k]),
        b = bounds(q),
        e = p[p.length - 1],
        c = s.points ? mix(s.coat, s.points, 0.75) : s.coat;
      part(
        L,
        furry(q, amp * 0.4, per * 0.8, R, 0.8),
        c,
        (g) => {
          coatOn(g, { ...s, chevrons: 0, swirl: 0, toast: 0, bib: 0, belly: 0, shade: 0, points: 0 }, {}, R, b);
          if (s.stripe)
            for (let i = 1; i < 4; i++) {
              const m = q.mid[Math.floor(q.mid.length * (0.2 + i * 0.19))];
              g.strokeStyle = rgba(s.stripe, 0.8);
              g.lineWidth = 2.1;
              g.beginPath();
              g.moveTo(m[0] - 9, m[1] - 1.5);
              g.quadraticCurveTo(m[0], m[1] + 2.4, m[0] + 9, m[1] - 1.5);
              g.stroke();
            }
          const cap = (r, col) => {
            g.fillStyle = col;
            g.fill(pathOf(furry(ell(e[0], e[1], r, r), 1, 2.4, R)));
          };
          if (s.socks) cap(13, s.socks);
          if (s.toes) cap(6.5, s.toes);
        },
        { R, flow, hair: 0.7, deep: 0.6, len: 3.4 },
      );
      const g = L.g,
        d = Math.atan2(e[1] - p[p.length - 2][1], e[0] - p[p.length - 2][0]);
      g.strokeStyle = s.socks || s.toes ? 'rgba(80,50,80,.45)' : line;
      g.lineWidth = 0.8;
      g.lineCap = 'round';
      if (air) {
        g.fillStyle = '#e8a0a2';
        g.beginPath();
        g.ellipse(e[0] - 0.5, e[1] - 0.5, 2.5, 2, d, 0, TAU);
        g.fill();
        for (let i = -1; i < 2; i++) {
          g.beginPath();
          g.arc(e[0] + Math.cos(d + i * 0.85) * 3.5, e[1] + Math.sin(d + i * 0.85) * 3.5, 0.95, 0, TAU);
          g.fill();
        }
      } else
        for (const k of [-1.7, 1.7]) {
          g.beginPath();
          g.moveTo(e[0] + Math.cos(d) * 4.4 - Math.sin(d) * k, e[1] + Math.sin(d) * 4.4 + Math.cos(d) * k);
          g.lineTo(e[0] + Math.cos(d) * 1.8 - Math.sin(d) * k, e[1] + Math.sin(d) * 1.8 + Math.cos(d) * k);
          g.stroke();
        }
    },
    paw(x, y, a, b) {
      x *= W;
      const c = s.socks || s.toes || (s.points ? mix(s.coat, s.points, 0.75) : s.coat);
      part(L, furry(ell(x, y, a, b), amp * 0.3, per, R), c, null, { R, flow, hair: 0.6, deep: 0.35 });
      const g = L.g;
      g.strokeStyle = 'rgba(70,45,75,.42)';
      g.lineWidth = 0.8;
      g.lineCap = 'round';
      for (const k of [-2.2, 1.4]) {
        g.beginPath();
        g.moveTo(x + k, y + b * 0.2);
        g.lineTo(x + k - 0.3, y + b * 0.85);
        g.stroke();
      }
    },
    line(p, w) {
      p = X(p);
      const g = L.g;
      g.fillStyle = line;
      g.fill(pathOf(limb(p, (t) => w * 1.5 * Math.sin(0.25 + t * 2.7))));
    },
  };
  P.body(B);
}
function paintTail(L, s, P) {
  const R = rng(s.n + 'tail'),
    W = s.w || 1,
    T = P.tail,
    k = 1 + (s.fur || 0) * 0.75,
    p = T.pts.map(([x, y]) => [x * (P.hang ? 1 : W), y]),
    q = limb(p, (t) => lerp(T.w[0], T.w[1], t) * (k + (s.fur > 0.6 ? Math.sin(t * 3) * 0.35 : 0)) * (t > 0.86 ? 1 - (t - 0.86) * 2 : 1)),
    [amp, per] = EDGE(s),
    c = s.darktail || (s.points ? s.points : s.coat);
  part(
    L,
    furry(q, amp * 0.8 + 0.4, per * 0.9, R, 1),
    c,
    (g) => {
      if (s.stripe || s.swirl)
        for (let i = 1; i < 7; i++) {
          const m = q.mid[Math.floor(q.mid.length * (0.12 + i * 0.13))];
          if (!m) continue;
          const n = q.mid[Math.min(q.mid.length - 1, Math.floor(q.mid.length * (0.12 + i * 0.13)) + 2)],
            d = Math.atan2(n[1] - m[1], n[0] - m[0]) + Math.PI / 2;
          g.strokeStyle = rgba(s.stripe || s.swirl, 0.8);
          g.lineWidth = 3;
          g.beginPath();
          g.moveTo(m[0] - Math.cos(d) * 11, m[1] - Math.sin(d) * 11);
          g.lineTo(m[0] + Math.cos(d) * 11, m[1] + Math.sin(d) * 11);
          g.stroke();
        }
      if (s.socks || s.toast) {
        const e = p[p.length - 1];
        g.fillStyle = s.socks || s.toast;
        g.fill(pathOf(furry(ell(e[0], e[1], 10, 10), 1.5, 3, R)));
      }
    },
    { R, hair: 0.8, deep: 0.6, flow: () => 0.4 },
  );
}

// ── the face ──
function paintHead(L, s, o = {}) {
  const { eyes = 'open', ears = 'up', look = 0, sick = 0 } = o,
    R = rng(s.n + 'head'),
    g = L.g,
    [amp, per] = EDGE(s),
    dark = lum(s.coat) < 0.3,
    D = s.round ? 1.05 : 1;
  const line = dark ? 'rgba(165,170,215,.4)' : 'rgba(60,35,70,.6)',
    earCol = s.points || s.coat;
  const wears = s.wear;
  // what it wears round the neck lies behind the chin
  if (wears === 'ruff') {
    for (let i = 0; i < 15; i++) {
      const t = Math.PI * (-0.08 + (1.16 * i) / 14),
        x = Math.cos(t) * 25,
        y = 8 + Math.sin(t) * 19;
      part(L, ell(x, y, 6.5, 4.6, t), '#f3ead8', null, { R, hair: 0, deep: 0.3 });
    }
  }
  // ears
  for (const S of [-1, 1]) {
    const back = ears === 'back',
      tw = ears === 'twitch' && S > 0,
      tip = back ? [34, -17] : tw ? [25, -29] : [18, -36],
      a = back ? [8, -16] : [3.5, -15],
      b = back ? [21, -3] : [22.5, -4],
      q = (u, v, w) =>
        [0, 0.25, 0.5, 0.75].map((t) => [
          (1 - t) ** 2 * u[0] + 2 * t * (1 - t) * v[0] + t * t * w[0],
          (1 - t) ** 2 * u[1] + 2 * t * (1 - t) * v[1] + t * t * w[1],
        ]);
    const m1 = [(a[0] + tip[0]) / 2 - 1.5, (a[1] + tip[1]) / 2 - 2.5],
      m2 = [(tip[0] + b[0]) / 2 + 3, (tip[1] + b[1]) / 2 - 1];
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
        [12, 0],
      ];
    }
    e = e.map(([x, y]) => [x * S, y]);
    const col = s.eyepatch && S < 0 ? s.eyepatch : s.eyepatch2 && S > 0 ? s.eyepatch2 : s.toast || earCol;
    part(L, furry(e, amp * 0.35, per, R, 0.3), col, null, { R, hair: 0.6, deep: 0.4, flow: () => -1.6 });
    const c = [a, tip, b].reduce((u, v) => [u[0] + v[0] / 3, u[1] + v[1] / 3], [0, 0]),
      k = 0.58;
    g.fillStyle = dark ? '#7a5a74' : '#e9a9a4';
    g.beginPath();
    [a, tip, b].forEach(([x, y], i) => {
      const X = (c[0] + (x - c[0]) * k) * S,
        Y = c[1] + (y - c[1]) * k + 1.2;
      i ? g.lineTo(X, Y) : g.moveTo(X, Y);
    });
    g.closePath();
    g.fill();
    g.strokeStyle = dark ? 'rgba(180,170,210,.35)' : rgba(mix(s.coat, '#ffffff', 0.5), 0.9);
    g.lineWidth = 0.8;
    for (let i = 0; i < 6; i++) {
      g.beginPath();
      g.moveTo((a[0] + 1 + i * 1.4) * S, a[1] + i * 1.4);
      g.lineTo((a[0] + 5 + i * 1.6) * S, a[1] - 7 + i * 1.2);
      g.stroke();
    }
    if (s.tips) {
      g.strokeStyle = '#2b2028';
      g.lineCap = 'round';
      for (const d of [-1.4, 0, 1.4]) {
        g.lineWidth = s.tips / 5;
        g.beginPath();
        g.moveTo(tip[0] * S, tip[1] + 2);
        g.quadraticCurveTo((tip[0] + d) * S, tip[1] - s.tips * 0.5, (tip[0] + 1.5 + d * 1.6) * S, tip[1] - s.tips);
        g.stroke();
      }
    }
  }
  // the head
  const w = 23.5 * D,
    half = [
      [0, -17.5],
      [9.5, -17.8],
      [18, -12.5],
      [w, -2],
      [w + 0.4, 7],
      [18.5 * D, 15.5],
      [9, 20.5],
      [0, 21.8],
    ],
    head = curve(mirror(half));
  part(
    L,
    furry(head, amp * 0.9, per, R, 0.7, (x, y) => (y > -8 ? 1 : 0.35)),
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
        c.fill(
          pathOf(
            furry(
              curve([
                [-4, -24],
                [-2, -8],
                [-5, 4],
                [-14, 8],
                [-25, 4],
                [-30, -16],
              ]),
              1.4,
              2.4,
              R,
            ),
          ),
        );
      }
      if (s.eyepatch2) {
        c.fillStyle = s.eyepatch2;
        c.fill(
          pathOf(
            furry(
              curve([
                [6, -24],
                [7, -10],
                [13, -3],
                [24, -2],
                [30, -16],
              ]),
              1.4,
              2.4,
              R,
            ),
          ),
        );
      }
      if (s.blots && !s.eyepatch2) for (let i = 0; i < 3; i++) blob(c, (R() - 0.3) * 34, -14 + R() * 26, 3 + R() * 3, s.blots[0][0], R);
      if (s.stripe) {
        const M = s.slash ? 3.4 : 3;
        for (const [a, b, d] of [
          [
            [0, -20],
            [0, -13],
            [0, -7],
          ],
          [
            [-6, -20],
            [-5.5, -14],
            [-4, -8],
          ],
          [
            [6, -20],
            [5.5, -14],
            [4, -8],
          ],
          [
            [-25, 1],
            [-19, 3],
            [-15, 5],
          ],
          [
            [25, 1],
            [19, 3],
            [15, 5],
          ],
          [
            [-24, 9],
            [-18, 10],
            [-14, 10],
          ],
          [
            [24, 9],
            [18, 10],
            [14, 10],
          ],
          [
            [-20, -11],
            [-15, -9],
            [-12, -8],
          ],
          [
            [20, -11],
            [15, -9],
            [12, -8],
          ],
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
      if (s.face === 'blaze')
        c.fill(
          pathOf(
            furry(
              curve([
                [0, -19],
                [2.4, -8],
                [5, 2],
                [13, 8],
                [14, 17],
                [0, 27],
                [-14, 17],
                [-13, 8],
                [-5, 2],
                [-2.4, -8],
              ]),
              0.9,
              2,
              R,
            ),
          ),
        );
      if (s.face === 'muzzle') {
        c.fill(
          pathOf(
            furry(
              curve([
                [0, 1.5],
                [6, 4],
                [12, 9],
                [11, 17],
                [0, 26],
                [-11, 17],
                [-12, 9],
                [-6, 4],
              ]),
              1,
              2,
              R,
            ),
          ),
        );
        for (const S of [-1, 1]) {
          c.globalAlpha = 0.7;
          c.beginPath();
          c.ellipse(9.5 * S, -6.5, 5, 1.7, 0.2 * S, 0, TAU);
          c.fill();
          c.globalAlpha = 1;
        }
      }
      if (sick) {
        const q = c.createRadialGradient(0, 11, 2, 0, 9, 24);
        q.addColorStop(0, 'rgba(142,190,70,.85)');
        q.addColorStop(1, 'rgba(142,190,70,.12)');
        c.fillStyle = q;
        c.fillRect(-60, -60, 120, 120);
      }
    },
    { R, flow: (x, y) => Math.atan2(y - 3, x * 1.4 + 0.01), hair: 0.9, len: 3 + (s.fur || 0) * 2, deep: 0.75 },
  );
  // cheeks above the mouth
  const pale = s.face === 'blaze' || s.face === 'muzzle' ? s.light || s.bib : mix(s.points || s.coat, '#ffffff', dark || s.points ? 0.1 : 0.3);
  for (const S of [-1, 1]) {
    g.fillStyle = pale;
    g.beginPath();
    g.ellipse(4.6 * S + look * 0.8, 10.6, 6, 4.9, 0.12 * S, 0, TAU);
    g.fill();
  }
  // eyes
  const E = (S) => {
    const ex = 10 * S + look * 1.6,
      closed = eyes === 'shut' || (s.wink && S > 0),
      happy = eyes === 'happy';
    g.lineCap = 'round';
    const lidCol = dark
        ? '#0f0e18'
        : mix(s.eyepatch && S < 0 ? s.eyepatch : s.eyepatch2 && S > 0 ? s.eyepatch2 : s.points || s.coat, '#1d1424', 0.72),
      pen = dark ? '#a9aed6' : lidCol;
    if (eyes === 'dizzy') {
      g.strokeStyle = pen;
      g.lineWidth = 1.7;
      g.beginPath();
      for (let i = 0; i < 40; i++) {
        const t = i / 39,
          r = 5.6 * t;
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
        g.strokeStyle = 'rgba(190,90,100,.9)';
        g.beginPath();
        g.moveTo(ex - 3, -9);
        g.lineTo(ex + 3.5, 8);
        g.stroke();
      }
      return;
    }
    let up = 8.6,
      lo = 7,
      tilt = s.slit || s.angry ? 2.6 : 1.2;
    const lid = eyes === 'half' ? 0.55 : eyes === 'wide' ? 0 : s.lid || (s.slit ? 0.2 : 0);
    if (eyes === 'wide') {
      up = 10.2;
      lo = 9;
    }
    if (s.angry && eyes !== 'wide') tilt = 4;
    const a = [ex - 6.3 * S, 1.6 + tilt * 0.5],
      b = [ex + 6.6 * S, -tilt],
      eye = new Path2D();
    eye.moveTo(...a);
    eye.bezierCurveTo(ex - 4 * S, -up, ex + 5 * S, -up - tilt * 0.5, ...b);
    eye.bezierCurveTo(ex + 5 * S, lo - tilt * 0.3, ex - 3 * S, lo + 1, ...a);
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
    g.fillStyle = 'rgba(20,20,50,.28)';
    g.fillRect(ex - 12, -14, 24, 10.5);
    g.fillStyle = 'rgba(255,255,230,.35)';
    g.beginPath();
    g.ellipse(ex, 5, 6, 3, 0, 0, TAU);
    g.fill();
    const pw = eyes === 'wide' ? 4.1 : s.slit ? 1.25 : 2.3,
      px = ex + look * 2.4;
    g.fillStyle = '#15101c';
    g.beginPath();
    g.ellipse(px, 0, pw, 6.3, 0, 0, TAU);
    g.fill();
    if (lid) {
      g.fillStyle = dark
        ? mix(s.coat, '#8088b8', 0.18)
        : mix(s.eyepatch && S < 0 ? s.eyepatch : s.eyepatch2 && S > 0 ? s.eyepatch2 : s.points || s.coat, '#5a3f66', 0.18);
      g.fillRect(ex - 12, -14, 24, 8 + lid * 10);
      g.fillStyle = lidCol;
      g.fillRect(ex - 12, -6.4 + lid * 10, 24, 1.5);
    }
    g.fillStyle = '#fff';
    g.beginPath();
    g.arc(px - 1.9, -2.4 + lid * 4, 1.45, 0, TAU);
    g.fill();
    g.restore();
  };
  E(-1);
  E(1);
  if (s.scar) {
    g.strokeStyle = '#d99a9c';
    g.lineWidth = 1.3;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(-15, 8);
    g.lineTo(-8, 13);
    g.moveTo(-13.5, 12.4);
    g.lineTo(-10.5, 8.6);
    g.stroke();
  }
  // nose, mouth, whiskers
  const nx = look * 1.4;
  g.fillStyle = s.nose || (dark ? '#5a4a62' : '#df8f8c');
  g.beginPath();
  g.moveTo(nx - 3.3, 5.4);
  g.quadraticCurveTo(nx, 4.2, nx + 3.3, 5.4);
  g.quadraticCurveTo(nx + 2, 8.4, nx, 8.9);
  g.quadraticCurveTo(nx - 2, 8.4, nx - 3.3, 5.4);
  g.fill();
  g.strokeStyle = lum(pale) < 0.3 ? 'rgba(170,170,210,.6)' : 'rgba(70,40,70,.75)';
  g.lineWidth = 1.05;
  g.lineCap = 'round';
  if ((s.yowl && eyes !== 'shut') || sick) {
    g.fillStyle = '#6b2338';
    g.beginPath();
    g.ellipse(nx, 15, 5, sick ? 3.6 : 6, 0, 0, TAU);
    g.fill();
    g.fillStyle = '#ee8f98';
    g.beginPath();
    g.ellipse(nx, sick ? 18.5 : 18, 3.4, sick ? 4.4 : 2.6, 0, 0, TAU);
    g.fill();
    if (!sick) {
      g.fillStyle = '#fff8ea';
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
      g.fillStyle = '#fffaf0';
      for (const S of s.tooth > 1 ? [-1, 1] : [1]) {
        g.beginPath();
        g.moveTo(nx + S * 2, 12.4);
        g.lineTo(nx + S * 4.9, 12.2);
        g.lineTo(nx + S * 3.6, 17);
        g.fill();
      }
    }
  }
  const wl = 1 * (s.whisk || 1),
    wc = lum(s.coat) > 0.55 && s.face !== 'blaze' ? 'rgba(110,85,110,.6)' : 'rgba(255,252,244,.9)';
  g.strokeStyle = wc;
  for (const S of [-1, 1])
    for (let i = 0; i < 3; i++) {
      g.lineWidth = s.whisk ? 1.1 : 0.75;
      g.beginPath();
      g.moveTo(S * 9 + nx, 9.5 + i * 2.2);
      g.quadraticCurveTo(S * (19 * wl), 5 + i * 4.5 - (s.whisk ? 5 : 0), S * (30 * (wl > 1 ? 1.35 : 1)), (s.whisk ? -2 : 6) + i * (s.whisk ? 8 : 6));
      g.stroke();
    }
  // what it wears
  if (wears === 'bowtie') {
    for (const S of [-1, 1])
      part(
        L,
        [
          [0, 23],
          [S * 13, 16.5],
          [S * 14.5, 23],
          [S * 13, 30],
        ],
        '#c93654',
        null,
        { R, hair: 0, deep: 0.35 },
      );
    part(L, ell(0, 23, 3.4, 3.8), '#e2526c', null, { R, hair: 0, deep: 0.25 });
  }
  if (wears === 'crown') {
    const y = -19;
    part(
      L,
      [
        [-9.5, y + 3],
        [-12, y - 10],
        [-5.6, y - 4],
        [0, y - 13],
        [5.6, y - 4],
        [12, y - 10],
        [9.5, y + 3],
        [0, y + 5],
      ],
      '#f0c648',
      (c) => {
        c.fillStyle = '#c93654';
        c.beginPath();
        c.arc(0, y - 1, 1.9, 0, TAU);
        c.fill();
        c.fillStyle = '#4c9bd6';
        for (const S of [-1, 1]) {
          c.beginPath();
          c.arc(6 * S, y, 1.3, 0, TAU);
          c.fill();
        }
      },
      { R, hair: 0, deep: 0.3 },
    );
  }
  if (wears === 'bow') {
    const x = 15,
      y = -20;
    for (const S of [-1, 1])
      part(
        L,
        curve([
          [x, y],
          [x + S * 9, y - 7],
          [x + S * 13, y],
          [x + S * 9, y + 7],
        ]),
        '#e88aa8',
        null,
        { R, hair: 0, deep: 0.3 },
      );
    part(L, ell(x, y, 3.2, 3.2), '#f4aec3', null, { R, hair: 0, deep: 0.2 });
  }
  if (wears === 'pearls')
    for (let i = 0; i < 11; i++) {
      const t = Math.PI * (0.06 + (0.88 * i) / 10);
      part(L, ell(Math.cos(t) * 20, 9 + Math.sin(t) * 17, 2.7, 2.7, 0, 14), '#fffaf0', null, { R, hair: 0, deep: 0.25 });
    }
  if (wears === 'monocle') {
    g.strokeStyle = '#7a5a2a';
    g.lineWidth = 3;
    g.beginPath();
    g.arc(10, 0, 9.4, 0, TAU);
    g.stroke();
    g.strokeStyle = '#f0c648';
    g.lineWidth = 1.9;
    g.beginPath();
    g.arc(10, 0, 9.4, 0, TAU);
    g.stroke();
    g.fillStyle = 'rgba(255,255,255,.22)';
    g.beginPath();
    g.arc(10, 0, 8.4, 0, TAU);
    g.fill();
    g.strokeStyle = '#f0c648';
    g.lineWidth = 1.1;
    g.beginPath();
    g.moveTo(18, 5);
    g.quadraticCurveTo(25, 17, 17, 29);
    g.stroke();
  }
  if (wears === 'gem') {
    g.strokeStyle = '#6a3f86';
    g.lineWidth = 3.4;
    g.beginPath();
    g.ellipse(0, 11, 18, 12.4, 0, 0.35, Math.PI - 0.35);
    g.stroke();
  }
}

// ── a finished cat, kept. px: pixels for one unit ──
const SPR = new Map();
function sprite(id, pose, px, ears = 'up') {
  px = Math.ceil(px * 4) / 4;
  const key = `${id}|${pose}|${px}|${ears}`;
  let q = SPR.get(key);
  if (q) return q;
  const s = CAT[id];
  const P = POSE[pose],
    W = s.w || 1,
    box = [P.box[0] * W - 4, P.box[1] - 8, P.box[2] * W + 8, P.box[3] + 12],
    body = sheet(box, px),
    tail = sheet(box, px);
  paintBody(body, s, P);
  paintTail(tail, s, P);
  const sick = ears === 'sick',
    faces = {},
    hx = (o) => {
      const L = sheet(HEADBOX, px);
      paintHead(L, s, o);
      return L.c;
    };
  const e = sick ? 'back' : ears;
  faces.open = hx({
    eyes: sick ? 'dizzy' : P.wide ? 'wide' : P.half ? 'half' : P.happy ? 'happy' : P.sleep || P.down ? 'shut' : 'open',
    ears: e,
    sick,
  });
  faces.shut = P.sleep || sick || P.down || P.happy ? faces.open : hx({ eyes: 'shut', ears: e });
  faces.twitch = e === 'up' ? hx({ eyes: P.half ? 'half' : P.sleep || P.down ? 'shut' : P.happy ? 'happy' : 'open', ears: 'twitch' }) : faces.open;
  q = {
    px,
    box,
    body: body.c,
    tail: tail.c,
    faces,
    P,
    s,
    W,
    H: P.hang ? 1 : s.h || 1,
    head: [P.head[0] * W, P.head[1] * (P.hang ? 1 : s.h || 1), P.head[2], P.head[3] * (s.hs || 1)],
    shadow: P.shadow && [P.shadow[0] * W, P.shadow[1], P.shadow[2] * W, P.shadow[3]],
  };
  // a face that looks to one side, made when asked for
  q.look = (d) => (q['look' + d] ||= hx({ eyes: ears === 'back' ? 'half' : 'open', ears: e, look: d }));
  SPR.set(key, q);
  return q;
}

// draw it, alive: it breathes, its tail moves, it blinks, an ear twitches now and then
function drawCat(g, q, x, y, u, o = {}) {
  const { flip = 1, t = 0, seed = 0, rot = 0, look = 0, alpha = 1, sway = 1, squash = 0, face = null } = o;
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  const z = q.s?.size || 1;
  g.scale(u * flip * z * (1 + squash * 0.5), u * z * (1 - squash));
  if (alpha < 1) g.globalAlpha *= alpha;
  const [bx, by, bw, bh] = q.box;
  const T = q.P.tail,
    br = q.P.air || q.P.hang ? 1 : 1 + 0.013 * Math.sin(t * 1.7 + seed * 2.1),
    [tx, ty] = [T.base[0] * q.W, T.base[1]],
    a = T.still ? 0.012 * Math.sin(t + seed) : (0.07 * Math.sin(t * 1.3 + seed * 3) + 0.05 * Math.sin(t * 2.9 + seed)) * sway * (T.front ? 0.3 : 1);
  const tail = () => {
    g.save();
    g.translate(tx, ty);
    g.rotate(a);
    g.drawImage(q.tail, bx - tx, by - ty, bw, bh);
    g.restore();
  };
  if (!T.front) tail();
  g.save();
  g.scale(1, br);
  g.drawImage(q.body, bx, by, bw, bh);
  g.restore();
  if (T.front) tail();
  const [hx, hy, hr, hs] = q.head,
    c = (t * 0.9 + seed * 1.37) % 5.2,
    d = (t + seed * 2.3) % 7.7;
  let f = face ? q.faces[face] : look ? q.look(look) : q.faces.open;
  if (!face && c < 0.13) f = q.faces.shut;
  else if (!face && !look && d < 0.16) f = q.faces.twitch;
  g.translate(hx, hy * br);
  g.rotate(hr + 0.022 * Math.sin(t * 0.8 + seed));
  g.scale(hs, hs);
  g.drawImage(f, HEADBOX[0], HEADBOX[1], HEADBOX[2], HEADBOX[3]);
  g.restore();
}
function shadowOf(g, q, x, y, u, a = 0.3, dx = 0.22, col = '#2c2350') {
  if (!q.shadow) return;
  const [sx, sy, rx, ry] = q.shadow,
    z = u * (q.s?.size || 1);
  g.save();
  g.translate(x + sx * z, y + sy * z);
  g.fillStyle = rgba(col, a);
  g.beginPath();
  g.ellipse(rx * z * dx, ry * z * 0.2, rx * z * 1.06, ry * z, 0, 0, TAU);
  g.fill();
  g.fillStyle = rgba(col, a * 0.8);
  g.beginPath();
  g.ellipse(rx * z * dx * 0.4, 0, rx * z * 0.86, ry * z * 0.6, 0, 0, TAU);
  g.fill();
  g.restore();
}
