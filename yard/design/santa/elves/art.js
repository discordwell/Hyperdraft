// Everything drawn: plain shapes with a front and a side. `g` is the canvas.
const cv = document.getElementById('c'), g = cv.getContext('2d');
const C = { night: '#0a1530', sky: '#122a5c', sky2: '#1f4687', snow: '#eaf2ff', snow2: '#bcd0f2', shade: '#8aa6d6', green: '#3fb874', green2: '#237a4c', red: '#ff5468', red2: '#b3243c', lit: '#ffd75e', lit2: '#e0a92c', ink: '#0d1b3d', dim: '#7f97c6', foe: '#8d84c9', foe2: '#544c93', foe3: '#37316b', wood: '#a97c5d', wood2: '#74503a', steel: '#c7d6ee', steel2: '#7f97c6' };
const poly = (pts, fill, stroke, w = 2) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = w; g.stroke(); } };
const rr = (x, y, w, h, r, fill, stroke, lw = 2) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } };
const disc = (x, y, r, fill, stroke, lw = 2) => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 7); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } };
const line = (pts, stroke, w = 2) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.strokeStyle = stroke; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); };
const FONT = '"Avenir Next","Segoe UI",system-ui,sans-serif';
const txt = (s, x, y, size, fill = C.snow, align = 'center', weight = 700) => { g.font = `${weight} ${size}px ${FONT}`; g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = fill; g.fillText(s, x, y); return g.measureText(s).width; };
/** Words that stand on snow and on night alike: with a dark edge. */
const otxt = (s, x, y, size, fill) => { g.font = `800 ${size}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = C.ink; g.lineWidth = size * 0.2; g.strokeText(s, x, y); txt(s, x, y, size, fill, 'center', 800); };
const wide = (s, size, weight = 700) => { g.font = `${weight} ${size}px ${FONT}`; return g.measureText(s).width; };
const at = (x, y, s, f) => { g.save(); g.translate(x, y); g.scale(s, s); f(); g.restore(); };

/** A helper, seen from the front (at home) or from the side (on the way, to the left). (x, y) is where he stands, `h` his height. */
function helper(x, y, h, side = false, walk = 0, faint = false) {
  g.save(); if (faint) g.globalAlpha *= 0.3;
  at(x, y, h / 100, () => {
    if (!side) {
      poly([[-9, 0], [-3, 0], [-3, -12], [-11, -12]], C.ink); poly([[3, 0], [9, 0], [11, -12], [3, -12]], C.ink);
      poly([[-22, -10], [22, -10], [14, -50], [-14, -50]], C.green); poly([[10, -10], [22, -10], [14, -50], [7, -50]], C.green2);
      line([[-19, -26], [19, -26]], C.ink, 5); disc(0, -58, 13, C.snow2); poly([[4, -46], [13, -56], [12, -66], [4, -70]], C.shade); disc(-5, -58, 2.2, C.ink); disc(4, -58, 2.2, C.ink);
      poly([[-18, -65], [18, -65], [5, -104]], C.green); poly([[7, -65], [18, -65], [5, -104]], C.green2); line([[-17, -65], [17, -65]], C.snow, 6);
    } else {
      const w = Math.sin(walk) * 9;
      line([[2, -14], [2 - w, 0]], C.ink, 8); line([[2, -14], [2 + w, 0]], C.ink, 8);
      poly([[-13, -10], [17, -10], [10, -50], [-7, -50]], C.green); poly([[5, -10], [17, -10], [10, -50], [3, -50]], C.green2); line([[-12, -26], [15, -26]], C.ink, 5);
      disc(-1, -58, 12, C.snow2); poly([[-12, -58], [-18, -55], [-12, -52]], C.snow2); disc(-7, -59, 2.2, C.ink);
      poly([[-14, -64], [12, -64], [24, -96]], C.green); poly([[4, -64], [12, -64], [24, -96]], C.green2); line([[-14, -64], [12, -64]], C.snow, 6);
    }
  });
  g.restore();
}

/** The house: a front with the door, a side with the windows. (x, y) is its front corner on the ground. */
function house(x, y, s, lit, barred) {
  at(x, y, s, () => {
    poly([[0, 0], [150, 0], [150, -110], [0, -110]], '#3a5fa3'); poly([[150, 0], [250, -14], [250, -116], [150, -110]], '#26437a');
    poly([[-12, -106], [75, -196], [162, -106]], '#4b74bd'); poly([[75, -196], [185, -196], [264, -112], [162, -106]], C.snow); poly([[150, -110], [162, -106], [264, -112], [250, -118]], C.shade);
    poly([[176, -176], [176, -228], [198, -228], [198, -176]], '#8f3a4c'); poly([[198, -176], [198, -228], [210, -224], [210, -180]], '#64263a'); poly([[172, -228], [202, -228], [214, -224], [186, -236]], C.snow);
    rr(52, -78, 48, 78, 3, C.wood2); rr(56, -74, 40, 74, 2, barred ? '#5b7fb8' : '#8f3a4c'); disc(88, -36, 3, C.lit);
    if (barred) { rr(44, -56, 64, 10, 2, C.wood); rr(44, -30, 64, 10, 2, C.wood); }
    for (const [a, b] of [[14, -82], [112, -82]]) { rr(a, b, 26, 32, 2, lit ? C.lit : C.ink); line([[a + 13, b], [a + 13, b + 32]], '#26437a', 3); line([[a, b + 16], [a + 26, b + 16]], '#26437a', 3); }
    for (const a of [168, 210]) { poly([[a, -84], [a + 26, -87], [a + 26, -54], [a, -50]], lit ? C.lit2 : C.ink); line([[a + 13, -86], [a + 13, -52]], '#1b3566', 3); }
  });
}

const FOE = {
  clock(f, S, on, t) {
    const near = ((f.phase - S.turn) % 3 + 3) % 3;
    for (const [a, b] of [[-34, -52], [-14, -20], [18, 24], [42, 58]]) line([[a, -44], [b * 1.15, -26], [b, 0]], C.foe3, 8);
    poly([[-38, -40], [24, -40], [24, -178], [-38, -178]], C.foe); poly([[24, -40], [50, -48], [50, -172], [24, -178]], C.foe3);
    poly([[-44, -176], [-7, -204], [30, -176]], C.foe2); poly([[-7, -204], [22, -196], [56, -170], [30, -176]], C.foe3);
    disc(-7, -146, 26, C.snow); disc(-7, -146, 26, null, C.foe3, 4);
    for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + (i * 2 * Math.PI) / 3; g.beginPath(); g.moveTo(-7, -146); g.arc(-7, -146, 21, a, a + (2 * Math.PI) / 3); g.closePath(); g.fillStyle = i === 2 ? C.red : i % 2 ? C.snow2 : C.shade; g.fill(); }
    const a = -Math.PI / 2 + ((2 - near + 0.5) * 2 * Math.PI) / 3; line([[-7, -146], [-7 + Math.cos(a) * 20, -146 + Math.sin(a) * 20]], C.ink, 5);
    rr(-26, -110, 38, 58, 3, C.foe3); const w = Math.sin(t * 2.6) * 10; line([[-7, -108], [-7 + w, -68]], C.steel, 3); disc(-7 + w, -66, 8, on ? C.red : C.steel);
  },
  grow(f, S, on, t) {
    const q = 0.62 + Math.min(1, (f.now - 3) / 28) * 0.62 + Math.sin(t * 1.7) * 0.012;
    g.scale(q, q);
    poly([[-92, 0], [40, 0], [34, -82], [2, -140], [-40, -128], [-80, -70]], '#6f9bb8'); poly([[40, 0], [88, 0], [76, -66], [40, -118], [2, -140], [34, -82]], '#3a5f80'); poly([[-80, -70], [-40, -128], [2, -140], [-14, -84]], '#96bfd6');
    line([[-60, -40], [-30, -52]], C.ink, 9); line([[-4, -54], [22, -44]], C.ink, 9); line([[-58, -40], [-32, -50]], C.red, 4); line([[-2, -52], [20, -44]], C.red, 4);
    for (const [a, b] of [[-70, 14], [-22, 20], [60, 10]]) { line([[a, -6], [a, b * (0.6 + 0.4 * Math.sin(t + a))]], '#6f9bb8', 9); }
  },
  rise(f, S, on, t) {
    if (f.down || f.hp <= 0) { poly([[-78, 0], [70, 0], [58, -22], [-50, -30], [-74, -18]], C.foe2); poly([[70, 0], [92, -8], [76, -26], [58, -22]], C.foe3); line([[40, -18], [54, -52 - Math.sin(t * 3) * 4], [66, -58]], C.foe2, 11); disc(-60, -20, 15, C.foe); line([[-68, -20], [-56, -18]], C.red2, 4); return; }
    line([[-24, -40], [-30, 0]], C.foe3, 15); line([[20, -40], [26, 0]], C.foe3, 15);
    poly([[-38, -34], [28, -34], [44, -112], [4, -134], [-44, -108]], C.foe2); poly([[28, -34], [52, -44], [62, -104], [44, -112]], C.foe3);
    line([[-40, -104], [-62, -56], [-56, -8]], C.foe, 13); line([[50, -104], [70, -58], [66, -10]], C.foe3, 13);
    poly([[-34, -122], [-4, -122], [0, -154], [-20, -166], [-38, -150]], C.foe); poly([[-4, -122], [12, -128], [14, -150], [0, -154]], C.foe3); line([[-30, -142], [-20, -140]], C.red, 5); line([[-12, -140], [-4, -142]], C.red, 5);
    for (let i = 0; i < 4; i++) line([[-22 + i * 13, -92 + i * 3], [-16 + i * 13, -72 + i * 3]], C.snow2, 3);
  },
  flick(f, S, on, t) {
    poly([[-36, 0], [22, 0], [14, -18], [-28, -18]], C.steel2); poly([[22, 0], [44, -6], [34, -22], [14, -18]], C.foe3);
    poly([[-14, -16], [2, -16], [0, -130], [-12, -130]], C.steel2); poly([[2, -16], [10, -18], [8, -132], [0, -130]], C.foe3);
    const flick = on ? 0.75 + 0.25 * Math.sin(t * 21) * Math.sin(t * 5) : 0;
    if (on) { g.save(); g.globalAlpha *= 0.28 * flick; poly([[-52, -124], [16, -124], [48, 0], [-112, 0]], C.red); g.restore(); }
    poly([[-60, -128], [18, -128], [6, -178], [-44, -178]], C.steel); poly([[18, -128], [48, -136], [34, -176], [6, -178]], C.steel2); poly([[-52, -124], [12, -124], [18, -132], [-60, -132]], on ? C.red : C.ink);
    line([[-44, -154], [-26, -150]], on ? C.red : C.ink, 6); line([[-12, -150], [4, -154]], on ? C.red : C.ink, 6);
    line([[34, -150], [60, -116], [50, -84], [66, -58 + Math.sin(t * 2) * 6]], C.foe3, 6); line([[-46, -160], [-72, -128], [-62, -98 + Math.sin(t * 2.4) * 6]], C.foe3, 6);
  },
  sack(f, S, on, t) {
    const full = S.sack; const b = 1 + full * 0.12;
    at(56, -84, b, () => { poly([[-34, 66], [40, 62], [58, 10], [34, -34], [-12, -44], [-40, -6]], '#8f3a4c'); poly([[40, 62], [58, 10], [34, -34], [20, 8]], '#64263a'); line([[-14, -44], [6, -60]], '#64263a', 12); });
    for (let i = 0; i < full; i++) helper(48 + i * 26, -118 * b, 52);
    poly([[-66, 0], [30, 0], [22, -120], [-6, -160], [-44, -150], [-58, -110]], C.foe2); poly([[30, 0], [58, -8], [44, -104], [22, -120], [-6, -160]], C.foe3); poly([[-24, 0], [6, 0], [-4, -112], [-18, -112]], C.ink);
    poly([[-46, -146], [-2, -146], [4, -186], [-22, -200], [-50, -184]], C.foe); poly([[-2, -146], [18, -152], [18, -184], [4, -186]], C.foe3);
    line([[-44, -190], [-66, -210], [-66, -238]], C.steel, 9); line([[4, -190], [28, -208], [32, -236]], C.steel2, 9);
    line([[-40, -170], [-26, -166]], C.red, 5); line([[-14, -166], [-2, -170]], C.red, 5); line([[-56, -118], [-84, -84], [-80 - (on ? 14 : 0), -50]], C.foe, 12); line([[26, -116], [46, -124]], C.foe2, 12);
  },
};
const foeArt = (f, S, x, y, h, on, t) => at(x, y, h / 200, () => FOE[f.type](f, S, on, t));

/** Small pictures: what a card is, what it does, what stands beside a number. Each fits a square of 100 round the middle. */
const ICON = {
  errand() { disc(6, 8, 24, C.snow); disc(12, 13, 18, C.snow2); line([[-44, 28], [-30, 28]], C.dim, 5); line([[-46, 12], [-26, 12]], C.dim, 5); },
  snow() { for (const [x, y] of [[-22, 20], [22, 20], [0, -14]]) { disc(x, y, 22, C.snow); disc(x + 6, y + 5, 15, C.snow2); } },
  axe() { line([[-26, 42], [18, -34]], C.wood, 11); poly([[4, -44], [42, -26], [36, 6], [20, 4], [-2, -20]], C.steel); poly([[42, -26], [48, -20], [42, 10], [36, 6]], C.steel2); },
  log() { poly([[-44, 4], [26, -22], [26, 14], [-44, 40]], C.wood); poly([[-44, 4], [-26, -8], [38, -32], [26, -22]], C.snow); disc(30, -4, 20, C.wood2); disc(30, -4, 12, C.wood); disc(30, -4, 5, C.wood2); },
  sledge() { line([[-44, 14], [-36, 30], [40, 30]], C.red, 8); poly([[-34, 6], [38, 6], [44, -6], [-26, -6]], C.wood); poly([[-34, 6], [38, 6], [38, 14], [-34, 14]], C.wood2); disc(-6, -18, 13, C.snow); disc(18, -18, 13, C.snow2); disc(6, -34, 12, C.snow); },
  boards() { rr(-32, -40, 28, 80, 3, C.green); rr(4, -40, 28, 80, 3, C.green2); for (let i = -28; i < 36; i += 14) { line([[-26, i], [-10, i]], C.ink, 4); line([[10, i], [26, i]], C.ink, 4); } },
  ball() { disc(8, 4, 38, C.snow); g.beginPath(); g.arc(8, 4, 38, -0.9, 1.9); g.arc(-4, -6, 34, 1.6, -0.7, true); g.fillStyle = C.shade; g.fill(); disc(-36, 28, 10, C.snow2); line([[-20, 18], [-12, 12]], C.dim, 4); },
  choir() { helper(-24, 42, 62); helper(24, 42, 62); helper(0, 46, 72); },
  house() { poly([[-34, 40], [16, 40], [16, -2], [-34, -2]], '#4b74bd'); poly([[16, 40], [38, 34], [38, -4], [16, -2]], '#26437a'); poly([[-42, 0], [-9, -38], [24, 0]], C.snow); poly([[-9, -38], [18, -36], [46, -6], [24, 0]], C.shade); rr(-24, 8, 12, 14, 1, C.lit); rr(-6, 8, 12, 14, 1, C.lit); },
  news() { rr(-38, -24, 76, 52, 4, C.snow); poly([[-38, -22], [38, -22], [0, 10]], C.snow2); disc(0, 6, 9, C.red); },
  friend() { helper(-10, 44, 88); rr(20, -8, 26, 8, 2, C.lit); rr(29, -17, 8, 26, 2, C.lit); },
  whistle() { disc(-12, 10, 24, C.lit); disc(-12, 10, 11, C.lit2); poly([[-16, -14], [40, -14], [40, 2], [8, 6]], C.lit); poly([[40, -14], [46, -10], [46, 4], [40, 2]], C.lit2); for (const [a, b] of [[-2, -26], [14, -34], [-20, -30]]) line([[a, b], [a - 3, b - 12]], C.snow, 5); },
  wait() { rr(-36, -40, 38, 82, 3, C.wood2); rr(-31, -35, 28, 77, 2, '#8f3a4c'); helper(22, 42, 70); },
  again() { g.beginPath(); g.arc(0, 2, 28, -0.6, 4.4); g.strokeStyle = C.green; g.lineWidth = 11; g.stroke(); poly([[8, -34], [40, -26], [18, 0]], C.green); },
  candle() { rr(-12, -8, 24, 48, 3, C.snow); rr(4, -8, 8, 48, 3, C.snow2); line([[0, -8], [0, -16]], C.ink, 3); poly([[0, -46], [11, -24], [0, -12], [-11, -24]], C.lit); },
  road() { for (const x of [-26, 0, 26]) line([[x + 10, -24], [x - 12, 2], [x + 10, 28]], x ? C.snow2 : C.lit, 10); },
  bar() { rr(-26, -40, 52, 82, 3, C.wood2); rr(-20, -34, 40, 76, 2, '#8f3a4c'); rr(-42, -22, 84, 14, 2, C.wood); rr(-42, 10, 84, 14, 2, C.wood); },
  fourth() { for (let i = 0; i < 4; i++) rr(-34 + (i % 2) * 36, -34 + (i >> 1) * 36, 32, 32, 3, i === 3 ? C.lit : C.lit2); line([[18, 10], [18, 28]], C.ink, 5); line([[9, 19], [27, 19]], C.ink, 5); },
  hit() { poly([[0, -46], [10, -16], [40, -28], [22, 0], [44, 20], [12, 16], [2, 46], [-10, 16], [-42, 24], [-20, 0], [-40, -26], [-10, -16]], C.snow); },
  claw() { for (const x of [-22, 2, 26]) poly([[x - 4, -42], [x + 8, -38], [x - 4, 10], [x - 22, 42], [x - 12, 4]], C.red); },
  shield() { poly([[-34, -36], [0, -44], [34, -36], [30, 10], [0, 44], [-30, 10]], C.green); poly([[0, -44], [34, -36], [30, 10], [0, 44]], C.green2); },
  heart() { g.beginPath(); g.moveTo(0, 40); g.bezierCurveTo(-60, -4, -36, -48, 0, -20); g.bezierCurveTo(36, -48, 60, -4, 0, 40); g.fillStyle = C.red; g.fill(); },
  moon() { g.beginPath(); g.arc(0, 0, 36, 0.7, 5.6); g.arc(16, -4, 28, 5.1, 1.2, true); g.closePath(); g.fillStyle = C.snow2; g.fill(); },
  card() { rr(-26, -38, 52, 76, 6, C.snow); rr(-18, -30, 36, 30, 3, C.shade); },
  skull() { disc(0, -8, 32, C.snow); rr(-18, 14, 36, 24, 4, C.snow); disc(-12, -6, 8, C.ink); disc(12, -6, 8, C.ink); line([[-6, 26], [-6, 38]], C.ink, 4); line([[6, 26], [6, 38]], C.ink, 4); },
  up() { g.beginPath(); g.arc(0, 2, 28, -0.6, 4.4); g.strokeStyle = C.red; g.lineWidth = 11; g.stroke(); poly([[8, -34], [40, -26], [18, 0]], C.red); },
  more() { poly([[0, -40], [32, 0], [12, 0], [12, 38], [-12, 38], [-12, 0], [-32, 0]], C.red); },
  sack() { poly([[-30, 40], [32, 40], [40, 0], [16, -26], [-12, -26], [-38, 0]], '#c0506a'); poly([[32, 40], [40, 0], [16, -26], [8, 10]], '#8f3a4c'); line([[-10, -30], [12, -36]], C.snow, 8); },
  helper() { helper(0, 46, 92); },
};
const icon = (name, x, y, s) => at(x, y, s / 100, ICON[name]);
/** A window of a day: one pane for each light it can hold; `n` are lit. */
function panes(x, y, w, h, cap, n, candle) {
  const gap = w * 0.12, W = cap * w + (cap + 1) * gap;
  rr(x, y, W, h + 2 * gap, 3, '#5a3f56');
  for (let i = 0; i < cap; i++) { const on = i < n; const px = x + gap + i * (w + gap); rr(px, y + gap, w, h, 2, on ? C.lit : '#152a57'); if (on && i >= n - candle) icon('candle', px + w / 2, y + gap + h * 0.55, h * 0.8); }
  return W;
}
