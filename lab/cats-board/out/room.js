// ── the room, painted once for each size of page ───────────────────────────
const PAL = {
  wall: '#2f716c',
  wallLit: '#4b9184',
  wallDark: '#1d4a50',
  leaf: '#5da596',
  leafDark: '#245b5b',
  bird: '#e6a9a0',
  trim: '#bcd3c4',
  trimLit: '#fbf3dc',
  trimDark: '#7ea39b',
  floor: ['#83698b', '#8d7192', '#795f84', '#937899'],
  floorLine: '#4d3c5c',
  lit: ['#ffe58f', '#ffeca6', '#fbdb80', '#fff1b8'],
  litLine: '#e2a35f',
  couch: { base: '#c43f63', dark: '#8a2850', light: '#ec7c93', deep: '#6b1f45', wood: '#5a3340' },
  theirs: { base: '#5a86c9', dark: '#3c5fa0', light: '#93b6e4', deep: '#2c4680', wood: '#7a4a3a' },
  enamel: '#2f58b8',
  enamelDark: '#1f3d8c',
  brass: '#f0c758',
  brassDark: '#b07f2c',
  knit: '#4d68b8',
  knitDark: '#3a5099',
  knitPale: '#eef0ea',
  knitRed: '#e2607a',
  sick: '#8fae3a',
};
const quad = (...p) => pathOf(p);
const rr = (x, y, w, h, r) => {
  const p = new Path2D();
  p.roundRect(x, y, w, h, r);
  return p;
};
function leafPath(x, y, len, wid, a) {
  const c = Math.cos(a),
    s = Math.sin(a),
    at = (u, v) => [x + u * c - v * s, y + u * s + v * c],
    p = new Path2D();
  p.moveTo(x, y);
  p.quadraticCurveTo(...at(len * 0.45, -wid), ...at(len, 0));
  p.quadraticCurveTo(...at(len * 0.4, wid * 0.8), x, y);
  return p;
}

function wallpaper(g, L, box, R, tone = PAL, s = 1) {
  const [x0, y0, w, h] = box,
    dx = 138 * s,
    dy = 176 * s;
  g.save();
  g.lineCap = 'round';
  for (let i = -1; i * dx < w + dx; i++)
    for (let j = -1; j * dy < h + dy; j++) {
      const f = (i + j) % 2 ? 1 : -1,
        x = x0 + i * dx + (R() - 0.5) * 5,
        y = y0 + j * dy + (i % 2 ? dy / 2 : 0) + (R() - 0.5) * 5,
        P = (u, v) => [x + u * f * s, y + v * s];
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
        [14, -40, 34, 10, -0.55],
      ];
      for (const [u, v, l, q, a] of leaves) {
        const [px, py] = P(u, v),
          an = f > 0 ? a : Math.PI - a;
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
      for (const [u, v] of [
        [34, 50],
        [40, 58],
        [30, 60],
        [-38, -16],
        [-44, -8],
      ]) {
        const [px, py] = P(u, v);
        g.fillStyle = rgba(tone.bird, 0.55);
        g.beginPath();
        g.arc(px, py, 3.4 * s, 0, TAU);
        g.fill();
      }
    }
  g.restore();
}

// boards that run to one point under the window
function boards(g, L, cols, line, R) {
  const { W, H } = L,
    y = L.floor,
    vx = L.vx,
    vy = L.vy,
    bot = H + 40,
    k = (bot - vy) / (y - vy),
    step = L.phone ? 34 : 74,
    X = (x) => vx + (x - vx) * k;
  const n = Math.ceil(W / step) + 2;
  for (let i = -n; i < n * 2; i++) {
    const a = i * step - W * 0.2,
      b = a + step,
      p = quad([a, y], [b, y], [X(b), bot], [X(a), bot]);
    if ((X(b) < -20 && b < 0) || (X(a) > W + 20 && a > W)) continue;
    const c = cols[(i * 7 + 70) % cols.length];
    g.fillStyle = c;
    g.fill(p);
    const ang = Math.atan2(bot - y, X(a) - a);
    brushed(g, p, 0.5, ang, 1.2);
    g.strokeStyle = rgba(line, 0.55);
    g.lineWidth = L.phone ? 1 : 1.8;
    g.beginPath();
    g.moveTo(a, y);
    g.lineTo(X(a), bot);
    g.stroke();
    for (let j = 0; j < 2; j++) {
      const t = (R() * 0.5 + j * 0.5) ** 1.6,
        Y = lerp(y, bot, t),
        xa = lerp(a, X(a), t),
        xb = lerp(b, X(b), t);
      g.beginPath();
      g.moveTo(xa, Y);
      g.lineTo(xb, Y);
      g.stroke();
    }
  }
}
function couch(g, x, y, w, pal, sun = 1) {
  const k = w / 500;
  g.save();
  g.translate(x, y);
  g.scale(k, k);
  const R = rng(5);
  g.fillStyle = 'rgba(35,20,60,.42)';
  g.beginPath();
  g.ellipse(256, -4, 268, 17, 0, 0, TAU);
  g.fill();
  for (const fx of [34, 466]) {
    gouache(
      g,
      pathOf([
        [fx - 11, -26],
        [fx + 11, -26],
        [fx + 7, 2],
        [fx - 7, 2],
      ]),
      pal.wood,
      { tex: 0.4 },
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
      [470, -40],
    ]),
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
    a: 0.2,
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
  g.lineCap = 'round';
  g.stroke(
    pathOf(
      curve(
        [
          [30, -208],
          [84, -236],
          [160, -224],
          [250, -250],
          [340, -224],
          [416, -236],
          [466, -210],
        ],
        false,
      ),
      false,
    ),
  );
  gouache(g, rr(44, -84, 412, 62, 10), pal.dark, { tex: 0.4, ang: 0.05 });
  for (let i = 0; i < 3; i++) {
    const cx = 50 + i * 134,
      p = pathOf(
        curve([
          [cx + 3, -106],
          [cx + 34, -115],
          [cx + 98, -115],
          [cx + 129, -106],
          [cx + 132, -84],
          [cx + 122, -70],
          [cx + 66, -67],
          [cx + 10, -70],
          [cx, -84],
        ]),
      );
    gouache(g, p, mix(pal.base, pal.light, 0.22), {
      tex: 0.45,
      near: [pal.light, pal.base],
      n: 12,
      box: [cx, -115, 132, 46],
      R,
      w: 16,
      len: 80,
      a: 0.3,
    });
    g.strokeStyle = rgba(pal.deep, 0.55);
    g.lineWidth = 2.2;
    g.stroke(p);
    g.strokeStyle = rgba(mix(pal.light, '#ffffff', 0.25), 0.8);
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
    const p = pathOf(
      curve([
        [4, -24],
        [2, -104],
        [-10, -126],
        [-4, -152],
        [22, -164],
        [50, -154],
        [60, -132],
        [52, -108],
        [54, -24],
        [30, -20],
      ]),
    );
    gouache(g, p, S ? mix(pal.base, pal.dark, 0.35) : mix(pal.base, pal.light, 0.18 * sun), {
      ang: 1.5,
      tex: 0.5,
      near: [pal.light, pal.dark],
      n: 14,
      box: [0, -160, 56, 140],
      R,
      w: 12,
      len: 70,
      a: 0.25,
    });
    g.strokeStyle = rgba(pal.deep, 0.55);
    g.lineWidth = 2.2;
    g.stroke(p);
    g.beginPath();
    for (let i = 0; i < 34; i++) {
      const t = (i / 33) * 8.2,
        r = 20 - t * 2.1;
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

// the enamel bowl: how full it is you see, what it is worth is painted on it
const KIB = (() => {
  const R = rng(77);
  return Array.from({ length: 260 }, () => [R(), R(), R(), R()]);
})();
function kibbleRaw(g, x, y, s, i) {
  const c = ['#c98a4e', '#e0a866', '#b26f45', '#dc7f5f', '#efc37f'][i % 5];
  g.save();
  g.translate(x, y);
  g.rotate(KIB[i % 260][3] * 6.28);
  g.scale(s, s);
  g.fillStyle = 'rgba(70,35,40,.55)';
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
  g.fillStyle = 'rgba(255,240,200,.5)';
  g.beginPath();
  g.ellipse(1, -1.2, 2.6, 1, 0, 0, TAU);
  g.fill();
  g.restore();
}
function bowlRaw(g, x, y, w, fill, label, o = {}) {
  const k = w / 150,
    { sick = 0, wob = 0, t = 0 } = o;
  g.save();
  g.translate(x, y);
  g.scale(k, k);
  g.rotate(wob);
  g.fillStyle = 'rgba(35,20,60,.42)';
  g.beginPath();
  g.ellipse(10, 0, 82, 13, 0, 0, TAU);
  g.fill();
  const rim = -52,
    m = Math.min(1.5, fill),
    top = m * 34;
  g.fillStyle = PAL.enamelDark;
  g.beginPath();
  g.ellipse(0, rim, 74, 15, 0, 0, TAU);
  g.fill();
  g.fillStyle = '#e9eef4';
  g.beginPath();
  g.ellipse(0, rim, 69, 12.4, 0, 0, TAU);
  g.fill();
  if (fill > 0) {
    const n = Math.round(30 + 80 * m);
    g.save();
    const pile = [];
    for (let i = 0; i < n; i++) {
      const [a, b, c] = KIB[i],
        r = Math.sqrt(a),
        th = b * TAU,
        px = Math.cos(th) * r * 62,
        h = (1 - r * r) * top;
      pile.push([px, rim + Math.sin(th) * r * 9 - h * (0.35 + c * 0.65), i]);
    }
    g.fillStyle = '#7d4a3c';
    g.beginPath();
    g.ellipse(0, rim, 65, 11, 0, 0, TAU);
    g.fill();
    g.beginPath();
    g.moveTo(-60, rim);
    g.quadraticCurveTo(-22, rim - top * 1.55, 0, rim - top * 0.96);
    g.quadraticCurveTo(22, rim - top * 1.55, 60, rim);
    g.fill();
    pile.sort((p, q) => p[1] - q[1]);
    for (const [px, py, i] of pile) kibbleRaw(g, px, py, 1, i);
    g.restore();
  }
  const body = pathOf([
    ...ell(0, rim, 74, 15, 0, 40).slice(0, 21).reverse(),
    [-74, rim],
    [-60, -6],
    ...ell(0, -7, 60, 11, 0, 40).slice(0, 21).reverse(),
    [60, -6],
    [74, rim],
  ]);
  gouache(g, body, sick ? '#6f8f35' : PAL.enamel, { tex: 0.4 });
  g.save();
  g.clip(body);
  g.fillStyle = sick ? 'rgba(40,60,20,.4)' : rgba(PAL.enamelDark, 0.55);
  g.beginPath();
  g.moveTo(34, -60);
  g.quadraticCurveTo(40, -20, 20, 8);
  g.lineTo(90, 8);
  g.lineTo(90, -60);
  g.fill();
  g.fillStyle = 'rgba(255,255,255,.35)';
  g.beginPath();
  g.moveTo(-64, -44);
  g.quadraticCurveTo(-56, -14, -46, -2);
  g.lineTo(-52, -2);
  g.quadraticCurveTo(-66, -20, -70, -44);
  g.fill();
  g.restore();
  g.strokeStyle = '#f2f5f8';
  g.lineWidth = 4;
  g.beginPath();
  g.ellipse(0, rim, 73, 14.6, 0, 0.02, Math.PI - 0.02);
  g.stroke();
  if (label != null && !o.hide) num(g, label, 0, -20.5, 34, '#fff');
  g.restore();
}

// a house number: points, always white on blue enamel
function plateRaw(g, x, y, h, s, o = {}) {
  const { col = PAL.enamel, hang = 0, alpha = 1, dash = 0, tilt = 0 } = o,
    w = Math.max(h * 1.25, numW(s, h * 0.66) + h * 0.55);
  g.save();
  g.translate(x, y);
  g.rotate(tilt);
  g.globalAlpha *= alpha;
  const r = h * 0.13;
  if (hang) {
    g.strokeStyle = '#3b3350';
    g.lineWidth = Math.max(1.2, h * 0.045);
    for (const S of [-1, 1]) {
      g.beginPath();
      g.moveTo(S * w * 0.32, -h / 2 + 2);
      g.lineTo(S * w * 0.32, -h / 2 - hang);
      g.stroke();
    }
  }
  g.fillStyle = 'rgba(25,15,50,.35)';
  g.fill(rr(-w / 2 + h * 0.05, -h / 2 + h * 0.07, w, h, r));
  const p = rr(-w / 2, -h / 2, w, h, r);
  gouache(g, p, '#f6f5ee', { tex: 0.25 });
  const q = rr(-w / 2 + h * 0.06, -h / 2 + h * 0.06, w - h * 0.12, h - h * 0.12, r * 0.7);
  gouache(g, q, col, { tex: 0.45, ang: 0.3 });
  g.fillStyle = 'rgba(255,255,255,.2)';
  g.beginPath();
  g.moveTo(-w / 2 + h * 0.1, -h / 2 + h * 0.1);
  g.lineTo(w * 0.1, -h / 2 + h * 0.1);
  g.lineTo(-w * 0.16, h / 2 - h * 0.1);
  g.lineTo(-w / 2 + h * 0.1, h / 2 - h * 0.1);
  g.fill();
  num(g, s, 0, h * 0.01, h * 0.66, '#fff');
  if (!hang && h > 40)
    for (const S of [-1, 1]) {
      g.fillStyle = '#d9c27a';
      g.beginPath();
      g.arc(S * (w / 2 - h * 0.13), -h / 2 + h * 0.15, h * 0.032, 0, TAU);
      g.arc(S * (w / 2 - h * 0.13), h / 2 - h * 0.15, h * 0.032, 0, TAU);
      g.fill();
    }
  g.restore();
  return w;
}
// a collar tag: what a cat is worth in a trick, always ink on brass
function tagRaw(g, x, y, r, s, o = {}) {
  const { col = PAL.brass, ink = INK, plus = 0, ring = 1, up = 0 } = o,
    dark = up ? PAL.couch.base : PAL.brassDark;
  g.save();
  g.translate(x, y);
  if (ring) {
    g.strokeStyle = dark;
    g.lineWidth = r * 0.16;
    g.beginPath();
    g.arc(0, -r * 1.08, r * 0.24, 0, TAU);
    g.stroke();
  }
  g.fillStyle = 'rgba(25,15,50,.38)';
  g.beginPath();
  g.arc(r * 0.09, r * 0.13, r, 0, TAU);
  g.fill();
  g.fillStyle = dark;
  g.beginPath();
  g.arc(0, 0, r, 0, TAU);
  g.fill();
  g.fillStyle = col;
  g.beginPath();
  g.arc(-r * 0.02, -r * 0.04, r * 0.88, 0, TAU);
  g.fill();
  g.fillStyle = 'rgba(255,250,215,.6)';
  g.beginPath();
  g.ellipse(-r * 0.3, -r * 0.42, r * 0.46, r * 0.24, -0.6, 0, TAU);
  g.fill();
  num(g, s, 0, r * 0.03, r * (String(s).length > 1 ? 1.04 : 1.26), ink);
  if (plus) {
    g.fillStyle = PAL.couch.dark;
    g.beginPath();
    g.arc(r * 0.84, r * 0.8, r * 0.5, 0, TAU);
    g.fill();
    g.fillStyle = PAL.couch.base;
    g.beginPath();
    g.arc(r * 0.82, r * 0.77, r * 0.44, 0, TAU);
    g.fill();
    num(g, '+' + plus, r * 0.82, r * 0.78, r * 0.56, '#fff');
  }
  g.restore();
}
// a show rosette: this one wins, and by how much
function rosetteRaw(g, x, y, r, s, o = {}) {
  const { col = '#e04b72', dark = '#a92c55', t = 0 } = o;
  g.save();
  g.translate(x, y);
  g.rotate(0.05 * Math.sin(t * 1.3));
  for (const S of [-1, 1]) {
    g.fillStyle = S < 0 ? dark : col;
    g.beginPath();
    g.moveTo(S * r * 0.1, r * 0.4);
    g.lineTo(S * r * 0.78, r * 1.86);
    g.lineTo(S * r * 0.42, r * 1.68);
    g.lineTo(S * r * 0.16, r * 1.98);
    g.lineTo(-S * r * 0.3, r * 0.5);
    g.fill();
  }
  g.fillStyle = 'rgba(25,15,50,.3)';
  g.beginPath();
  g.arc(r * 0.08, r * 0.12, r, 0, TAU);
  g.fill();
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU;
    g.fillStyle = i % 2 ? col : mix(col, '#ffffff', 0.22);
    g.beginPath();
    g.moveTo(0, 0);
    g.arc(Math.cos(a) * r * 0.84, Math.sin(a) * r * 0.84, r * 0.24, a - 1.5, a + 1.5);
    g.fill();
  }
  g.fillStyle = dark;
  g.beginPath();
  g.arc(0, 0, r * 0.72, 0, TAU);
  g.fill();
  g.fillStyle = '#fff6e4';
  g.beginPath();
  g.arc(0, 0, r * 0.66, 0, TAU);
  g.fill();
  num(g, s, 0, 0, r * 0.86, dark);
  g.restore();
}
// a drooping paper slip: this one loses, and by how much
function slipRaw(g, x, y, r, s) {
  g.save();
  g.translate(x, y);
  g.rotate(0.12);
  const w = r * 1.9,
    h = r * 1.2;
  g.fillStyle = 'rgba(25,15,50,.28)';
  g.fill(rr(-w / 2 + 2, -h / 2 + 3, w, h, r * 0.2));
  g.fillStyle = '#cfd4e4';
  const p = pathOf([
    [-w / 2, 0],
    [-w / 2 + r * 0.4, -h / 2],
    [w / 2, -h / 2],
    [w / 2, h / 2],
    [-w / 2 + r * 0.4, h / 2],
  ]);
  g.fill(p);
  brushed(g, p, 0.3);
  g.fillStyle = '#5a5f86';
  g.beginPath();
  g.arc(-w / 2 + r * 0.34, 0, r * 0.1, 0, TAU);
  g.fill();
  num(g, s, r * 0.14, 0, r * 0.84, '#4a4f78');
  g.restore();
}

// what lies outside: a lane, a garden, and the neighbour's house with its front open to the afternoon
function outside(g, L) {
  const { x, y, w, h } = L.win,
    R = rng(12),
    k = L.k,
    O = L.opp;
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  const sky = g.createLinearGradient(0, y, 0, y + h * 0.8);
  sky.addColorStop(0, '#9fd6dc');
  sky.addColorStop(1, '#f7f0cf');
  g.fillStyle = sky;
  g.fillRect(x, y, w, h);
  brushed(g, rr(x, y, w, h, 0), 0.3, 0.1, 2);
  // the house
  const hx = O.x - 62 * k,
    hw = O.w + 124 * k;
  gouache(g, rr(hx, y - 20, hw, h, 0), '#f2b8a6', {
    near: ['#f8ccb8', '#e9a596', '#fbd9c2'],
    n: 60,
    box: [hx, y, hw, h],
    R,
    w: 26 * k,
    len: 160 * k,
    a: 0.3,
    tex: 0.35,
  });
  g.fillStyle = 'rgba(255,240,205,.5)';
  g.fillRect(hx, y - 20, 9 * k, h);
  for (const S of [0, 1]) {
    const sx = S ? O.x + O.w + 5 * k : O.x - 43 * k,
      p = rr(sx, O.y - 3 * k, 38 * k, O.h + 8 * k, 2);
    gouache(g, p, S ? '#3f8f8f' : '#58a9a3', { tex: 0.4 });
    g.strokeStyle = 'rgba(20,60,70,.5)';
    g.lineWidth = 1.5 * k;
    for (let i = 1; i < 15; i++) {
      g.beginPath();
      g.moveTo(sx + 5 * k, O.y + (i * O.h) / 15);
      g.lineTo(sx + 33 * k, O.y + (i * O.h) / 15);
      g.stroke();
    }
  }
  // their room
  gouache(g, rr(O.x - 5 * k, O.y - 5 * k, O.w + 10 * k, O.h + 10 * k, 1), '#fdf6e2', { tex: 0.2 });
  g.save();
  g.beginPath();
  g.rect(O.x, O.y, O.w, O.h);
  g.clip();
  gouache(g, rr(O.x, O.y, O.w, O.h, 0), '#e9c04e', {
    near: ['#f2d067', '#dcae3e'],
    n: 40,
    box: [O.x, O.y, O.w, O.h],
    R,
    w: 20 * k,
    len: 120 * k,
    a: 0.3,
    tex: 0.35,
  });
  g.fillStyle = 'rgba(255,246,205,.5)';
  for (let i = 0; i < O.w / (16 * k); i++) g.fillRect(O.x + i * 16 * k, O.y, 5 * k, O.floor - O.y);
  const sh = g.createLinearGradient(0, O.y, 0, O.y + 46 * k);
  sh.addColorStop(0, 'rgba(120,70,60,.5)');
  sh.addColorStop(1, 'rgba(120,70,60,0)');
  g.fillStyle = sh;
  g.fillRect(O.x, O.y, O.w, 46 * k);
  gouache(g, rr(O.x, O.floor, O.w, O.h, 0), '#a7698a', {
    near: ['#b87a98', '#94597b'],
    n: 20,
    box: [O.x, O.floor, O.w, O.h],
    R,
    w: 8 * k,
    len: 140 * k,
    a: 0.4,
  });
  g.fillStyle = '#fbf0d8';
  g.fillRect(O.x, O.floor - 5 * k, O.w, 5 * k);
  {
    const [a, b, c, d] = O.beam;
    g.fillStyle = '#ffe9a4';
    g.fill(quad(a, b, c, d));
    brushed(g, quad(a, b, c, d), 0.3);
  }
  couch(g, O.couch.x, O.couch.y, O.couch.w, PAL.theirs, 0.4);
  g.restore();
  // garden
  const gy = O.y + O.h + 8 * k;
  gouache(g, rr(x, gy, w, h, 0), '#a9c964', {
    near: ['#c7db7c', '#8fb556', '#d9e58c'],
    n: 50,
    box: [x, gy, w, y + h - gy],
    R,
    w: 14 * k,
    len: 60 * k,
    a: 0.5,
    tex: 0.3,
  });
  const bush = (bx, by, r, c) => {
    gouache(g, pathOf(furry(ell(bx, by, r * 1.16, r * 0.74, 0, 60), 9 * k, 13 * k, R, 0.5)), c[2], { tex: 0.4 });
    g.fillStyle = rgba(c[3], 0.7);
    g.fill(pathOf(furry(ell(bx + r * 0.16, by + r * 0.24, r * 0.9, r * 0.48, 0, 40), 7 * k, 11 * k, R, 0.5)));
    for (let i = 0; i < (r * 3) / k; i++) {
      const a = R() * TAU,
        q = Math.sqrt(R()) * r,
        X = bx + Math.cos(a) * q * 1.25,
        Y = by + Math.sin(a) * q * 0.8,
        l = (7 + R() * 9) * k;
      g.fillStyle =
        c[
          Math.min(
            c.length - 1,
            Math.floor((clamp(((Y - by) / r) * 0.5 + 0.5) * 0.7 + clamp(((X - bx) / r) * 0.5 + 0.5) * 0.3 + (R() - 0.5) * 0.35) * c.length),
          ) < 0
            ? 0
            : Math.max(
                0,
                Math.min(
                  c.length - 1,
                  Math.floor((clamp(((Y - by) / r) * 0.5 + 0.5) * 0.7 + clamp(((X - bx) / r) * 0.5 + 0.5) * 0.3 + (R() - 0.5) * 0.35) * c.length),
                ),
              )
        ];
      g.fill(leafPath(X, Y, l, l * 0.3, R() * TAU));
    }
  };
  const G1 = ['#d3e07c', '#a5c660', '#7aa850', '#558a54'],
    G2 = ['#b9d886', '#7fb474', '#4f8f6c', '#3c7565'];
  for (let i = 0; i < 7; i++) bush(hx + (hw * (i + 0.5)) / 7, gy + 8 * k, 26 * k, i % 2 ? G1 : G2);
  bush(x + 40 * k, y + h * 0.5, 84 * k, G2);
  bush(x + w - 40 * k, y + h * 0.46, 90 * k, G1);
  bush(x + 10 * k, y + h * 0.72, 60 * k, G1);
  bush(x + w - 8 * k, y + h * 0.72, 64 * k, G2);
  for (let i = 0; i < 46; i++) {
    const X = x + R() * w,
      Y = gy + 18 * k + R() * (y + h - gy - 20 * k),
      c = ['#fff6e6', '#f07f95', '#f7cf52', '#fff6e6', '#b48ad6'][i % 5];
    g.strokeStyle = '#6d9a4c';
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
  hz.addColorStop(0, 'rgba(255,248,210,0)');
  hz.addColorStop(1, 'rgba(255,248,210,.55)');
  g.fillStyle = hz;
  g.fillRect(x, y + h - 40 * k, w, 40 * k);
  g.restore();
}

function windowFrame(g, L) {
  const { x, y, w, h } = L.win,
    k = L.k,
    R = rng(3),
    d = 17 * k;
  const wood = (p, c, a = 0) => gouache(g, p, c, { tex: 0.35, ang: a });
  // the reveal: the thickness of the wall, bright on the right where the sun comes in
  wood(quad([x - d, y - d], [x + w + d, y - d], [x + w, y], [x, y]), '#9cbcb0');
  wood(quad([x - d, y - d], [x, y], [x, y + h], [x - d, y + h + d]), '#86a9a2', 1.57);
  wood(quad([x + w + d, y - d], [x + w, y], [x + w, y + h], [x + w + d, y + h + d]), '#fff4d2', 1.57);
  g.strokeStyle = 'rgba(30,60,70,.35)';
  g.lineWidth = 1.4 * k;
  g.strokeRect(x, y, w, h);
  const s = L.sill,
    p = quad([x - d, y + h - 2 * k], [x + w + d, y + h - 2 * k], [s.x + s.w, s.y + s.h * 0.5], [s.x, s.y + s.h * 0.5]);
  wood(p, '#fff3cd');
  wood(rr(s.x, s.y + s.h * 0.5, s.w, s.h * 0.55, 3 * k), '#c8d9c6');
  g.fillStyle = 'rgba(255,255,255,.7)';
  g.fillRect(s.x, s.y + s.h * 0.5, s.w, 2.4 * k);
  g.fillStyle = 'rgba(20,45,60,.38)';
  g.fill(
    quad(
      [s.x + 14 * k, s.y + s.h * 1.05],
      [s.x + s.w, s.y + s.h * 1.05],
      [s.x + s.w - 8 * k, s.y + s.h * 1.05 + 13 * k],
      [s.x + 40 * k, s.y + s.h * 1.05 + 13 * k],
    ),
  );
}

function plant(g, x, y, s) {
  const R = rng(9);
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.lineCap = 'round';
  const f = [
    [-0.5, 250],
    [-1.05, 215],
    [0.1, 285],
    [-1.5, 160],
    [0.55, 220],
    [-0.2, 200],
    [-0.8, 290],
    [0.9, 150],
  ];
  for (const [a, l] of f) {
    const ex = Math.sin(a) * l,
      ey = -60 - Math.cos(a) * l,
      mx = Math.sin(a * 0.5) * l * 0.5,
      my = -60 - l * 0.62;
    g.strokeStyle = '#2f6b4c';
    g.lineWidth = 3.4;
    g.beginPath();
    g.moveTo(0, -60);
    g.quadraticCurveTo(mx, my, ex, ey);
    g.stroke();
    const n = 12;
    for (let i = 3; i <= n; i++) {
      const t = i / n,
        X = (1 - t) ** 2 * 0 + 2 * t * (1 - t) * mx + t * t * ex,
        Y = (1 - t) ** 2 * -60 + 2 * t * (1 - t) * my + t * t * ey,
        d = Math.atan2(ey - my, ex - mx) * t + Math.atan2(my + 60, mx) * (1 - t),
        len = 58 * Math.sin(0.5 + t * 2.3) + 12;
      for (const S of [-1, 1]) {
        g.fillStyle = S < 0 ? ['#86c07a', '#6cb06f'][i % 2] : ['#3f8a5e', '#347653'][i % 2];
        g.fill(leafPath(X, Y, len, 7.5, d + S * 0.95));
      }
    }
  }
  const pot = pathOf([
    [-44, -72],
    [44, -72],
    [33, 0],
    [-33, 0],
  ]);
  gouache(g, pot, '#e9e2d0', { tex: 0.4 });
  g.save();
  g.clip(pot);
  g.fillStyle = '#4d7fc0';
  for (let i = 0; i < 9; i++) {
    g.beginPath();
    g.moveTo(-50 + i * 12, -46);
    g.lineTo(-44 + i * 12, -34);
    g.lineTo(-38 + i * 12, -46);
    g.lineTo(-44 + i * 12, -58);
    g.fill();
  }
  g.fillStyle = 'rgba(80,60,120,.3)';
  g.fillRect(12, -80, 60, 90);
  g.restore();
  gouache(g, rr(-49, -82, 98, 15, 4), '#f6f0de', { tex: 0.3 });
  g.restore();
}
function shelf(g, x, y, w, k) {
  gouache(g, rr(x - w / 2, y, w, 10 * k, 2), '#e9dcc0', { tex: 0.4 });
  g.fillStyle = 'rgba(15,35,50,.35)';
  g.fill(quad([x - w / 2 + 6 * k, y + 10 * k], [x + w / 2, y + 10 * k], [x + w / 2 + 10 * k, y + 22 * k], [x - w / 2 + 24 * k, y + 22 * k]));
  g.strokeStyle = '#c9b98f';
  g.lineWidth = 4 * k;
  for (const S of [-1, 1]) {
    g.beginPath();
    g.moveTo(x + S * w * 0.34, y + 10 * k);
    g.quadraticCurveTo(x + S * w * 0.34, y + 26 * k, x + S * w * 0.2, y + 10 * k);
    g.stroke();
  }
}

function paintRoom(L, dpr) {
  const { W, H, k } = L,
    c = canvas(W * dpr, H * dpr),
    g = c.getContext('2d');
  g.scale(dpr, dpr);
  const R = rng(41),
    w = L.win;
  // wall
  const wall = rr(0, 0, W, L.floor, 0);
  g.fillStyle = PAL.wall;
  g.fill(wall);
  let q = g.createRadialGradient(w.x + w.w * 0.55, w.y + w.h * 0.7, w.w * 0.3, w.x + w.w * 0.55, w.y + w.h * 0.6, w.w * 1.05);
  q.addColorStop(0, rgba(PAL.wallLit, 0.95));
  q.addColorStop(0.6, rgba(PAL.wallLit, 0.1));
  q.addColorStop(1, rgba(PAL.wallDark, 0.75));
  g.fillStyle = q;
  g.fill(wall);
  wallpaper(g, L, [-30, L.phone ? 280 : -10, W + 60, L.floor], R, PAL, L.paper);
  brushed(g, wall, 0.26, 1.5, 1.4);
  q = g.createLinearGradient(0, 0, 0, L.floor);
  q.addColorStop(0, 'rgba(15,35,60,.35)');
  q.addColorStop(0.35, 'rgba(15,35,60,0)');
  g.fillStyle = q;
  g.fill(wall);
  outside(g, L);
  windowFrame(g, L);
  for (const [x, y, cw, ch] of L.curtain) {
    q = g.createLinearGradient(x - cw * 0.3, 0, x + cw * 1.35, 0);
    q.addColorStop(0, 'rgba(12,30,50,0)');
    q.addColorStop(0.35, 'rgba(12,30,50,.42)');
    q.addColorStop(0.8, 'rgba(12,30,50,.42)');
    q.addColorStop(1, 'rgba(12,30,50,0)');
    g.fillStyle = q;
    g.fillRect(x - cw * 0.3, y, cw * 1.65, ch * 1.02);
  }
  // skirting
  const s = L.skirt;
  gouache(g, rr(-5, L.floor - s, W + 10, s, 0), '#8fb5a6', { tex: 0.35 });
  g.fillStyle = 'rgba(255,250,220,.35)';
  g.fillRect(0, L.floor - s, W, 2 * k);
  g.fillStyle = 'rgba(20,40,60,.35)';
  g.fillRect(0, L.floor - 3 * k, W, 3 * k);
  // floor in the shade, then the same floor again in the sun, cut to the shape of the window
  const fl = new Path2D();
  fl.rect(0, L.floor, W, H);
  g.save();
  g.clip(fl);
  boards(g, L, PAL.floor, PAL.floorLine, rng(2));
  q = g.createLinearGradient(0, L.floor, 0, L.floor + 60 * k);
  q.addColorStop(0, 'rgba(40,20,60,.42)');
  q.addColorStop(1, 'rgba(40,20,60,0)');
  g.fillStyle = q;
  g.fillRect(0, L.floor, W, 60 * k);
  g.restore();
  const [a, b, d, e] = L.beam,
    at = (u, v) => {
      const t = [lerp(a[0], b[0], u), lerp(a[1], b[1], u)],
        z = [lerp(e[0], d[0], u), lerp(e[1], d[1], u)];
      return [lerp(t[0], z[0], v), lerp(t[1], z[1], v)];
    };
  const panes = new Path2D();
  for (const [u0, u1] of [
    [0, 0.485],
    [0.515, 1],
  ])
    for (const [v0, v1] of [
      [0, 0.4],
      [0.45, 1],
    ])
      panes.addPath(quad(at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)));
  L.at = at;
  g.save();
  g.globalAlpha = 0.22;
  g.fillStyle = '#ffdc9c';
  g.fill(quad(at(-0.03, -0.02), at(1.03, -0.02), at(1.05, 1.04), at(-0.05, 1.04)));
  g.restore();
  g.save();
  g.clip(fl);
  g.clip(panes);
  boards(g, L, PAL.lit, PAL.litLine, rng(2));
  g.restore();
  // the light in the air
  g.save();
  g.globalCompositeOperation = 'screen';
  q = g.createLinearGradient(0, w.y + w.h, 0, d[1]);
  q.addColorStop(0, 'rgba(255,232,160,.34)');
  q.addColorStop(1, 'rgba(255,232,160,.05)');
  g.fillStyle = q;
  g.fill(quad([w.x + w.w * 0.16, L.sill.y + L.sill.h], [w.x + w.w * 0.8, L.sill.y + L.sill.h], b, d, e, a));
  g.restore();
  if (L.plant) plant(g, ...L.plant);
  couch(g, L.couch.x, L.couch.y, L.couch.w, PAL.couch);
  shelf(g, L.boss.x, L.boss.y, L.boss.w, k);
  // the corners fall away
  q = g.createRadialGradient(W * 0.46, H * 0.42, Math.min(W, H) * 0.5, W * 0.46, H * 0.45, Math.max(W, H) * 0.68);
  q.addColorStop(0, 'rgba(25,15,60,0)');
  q.addColorStop(1, 'rgba(25,15,60,.42)');
  g.fillStyle = q;
  g.fillRect(0, 0, W, H);
  return c;
}

// your lap: a knitted blanket. Every stitch is there
const FACE = ['#.....#', '##...##', '#######', '#.###.#', '#######', '###.###', '.#####.'],
  FISH = ['.........', '..###...#', '.#####.##', '##.#####.', '.#####.##', '..###...#', '.........'],
  CHART = FACE.map((f, i) => f + '...' + FISH[i] + '...');
function paintLap(L, dpr) {
  const { W, H } = L,
    top = L.lap.y,
    c = canvas(W * dpr, (H - top + 60) * dpr),
    g = c.getContext('2d');
  g.scale(dpr, dpr);
  g.translate(0, 60 - top);
  const R = rng(8),
    sw = L.phone ? 6.2 : 10.8,
    sh = L.phone ? 5 : 8.4,
    edge = L.lap.edge;
  L.lapTop = edge;
  const outline = new Path2D();
  outline.moveTo(-10, H + 10);
  for (let x = -10; x <= W + 10; x += 8) outline.lineTo(x, edge(x));
  outline.lineTo(W + 10, H + 10);
  g.save();
  g.shadowColor = 'rgba(25,12,55,.55)';
  g.shadowBlur = 26 * dpr;
  g.shadowOffsetY = -5 * dpr;
  g.fillStyle = PAL.knitDark;
  g.fill(outline);
  g.restore();
  g.save();
  g.clip(outline);
  const rows = Math.ceil((H - top + 40) / sh),
    cols = Math.ceil(W / sw) + 1;
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const x = i * sw,
        y = edge(x) + j * sh + 1;
      if (y > H + 10) continue;
      let col = PAL.knit;
      if (j < 3) col = j === 1 ? PAL.knitRed : PAL.knitPale;
      else if (j > 5 && j < 13) col = CHART[j - 6][i % 22] === '#' ? mix(PAL.knit, PAL.knitPale, 0.38) : PAL.knit;
      else if (j === 14) col = i % 2 ? PAL.knitRed : PAL.knitPale;
      else if (j === 15) col = PAL.knitRed;
      else if (j > 16) col = (i + (j % 12 < 6 ? 0 : 4)) % 8 === 0 && j % 6 === 1 ? PAL.knitPale : PAL.knit;
      const n = (R() - 0.5) * 0.16;
      col = n > 0 ? mix(col, '#ffffff', n) : mix(col, '#1f2a60', -n * 1.4);
      g.fillStyle = col;
      g.beginPath();
      g.ellipse(x - sw * 0.23, y, sw * 0.33, sh * 0.68, -0.5, 0, TAU);
      g.fill();
      g.fillStyle = mix(col, '#1c2458', 0.17);
      g.beginPath();
      g.ellipse(x + sw * 0.23, y, sw * 0.33, sh * 0.68, 0.5, 0, TAU);
      g.fill();
      g.fillStyle = 'rgba(255,255,255,.16)';
      g.beginPath();
      g.ellipse(x - sw * 0.28, y - sh * 0.16, sw * 0.13, sh * 0.4, -0.5, 0, TAU);
      g.fill();
    }
  for (const [fx, fw, al] of L.lap.folds) {
    const q = g.createLinearGradient(fx - fw, 0, fx + fw, 0);
    q.addColorStop(0, 'rgba(20,18,70,0)');
    q.addColorStop(0.5, `rgba(20,18,70,${al})`);
    q.addColorStop(0.56, `rgba(255,255,255,${al * 0.3})`);
    q.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = q;
    g.fillRect(fx - fw, top - 60, fw * 2, H);
  }
  const q = g.createLinearGradient(0, top, 0, H);
  q.addColorStop(0, 'rgba(255,240,190,.16)');
  q.addColorStop(0.35, 'rgba(255,240,190,0)');
  q.addColorStop(1, 'rgba(18,14,64,.5)');
  g.fillStyle = q;
  g.fillRect(0, top - 60, W, H);
  g.restore();
  return c;
}

// a ball of yarn: pull it and the last thing comes undone
function yarnRaw(g, x, y, r, on = 1, t = 0) {
  const R = rng(4);
  g.save();
  g.translate(x, y);
  g.fillStyle = 'rgba(15,10,50,.4)';
  g.beginPath();
  g.ellipse(r * 0.1, r * 0.92, r * 1.05, r * 0.24, 0, 0, TAU);
  g.fill();
  g.rotate(on ? 0.06 * Math.sin(t * 1.1) : 0);
  const p = new Path2D();
  p.arc(0, 0, r, 0, TAU);
  const col = on ? '#e2607a' : '#8f86a8';
  g.fillStyle = mix(col, '#2a1846', 0.3);
  g.fill(p);
  g.save();
  g.clip(p);
  g.lineCap = 'round';
  for (const [a, n] of [
    [0.5, 9],
    [-0.9, 8],
    [1.5, 7],
  ]) {
    g.save();
    g.rotate(a);
    for (let i = -n; i <= n; i++) {
      const u = i / n;
      g.strokeStyle = mix(col, i % 2 ? '#ffffff' : '#5a1d46', i % 2 ? 0.22 : 0.12);
      g.lineWidth = r * 0.13;
      g.beginPath();
      g.ellipse(0, u * r * 0.5, r * 1.02, r * 0.62, 0, Math.PI * (1.12 + 0.1 * Math.abs(u)), Math.PI * (1.88 - 0.1 * Math.abs(u)));
      g.stroke();
    }
    g.restore();
  }
  const q = g.createRadialGradient(-r * 0.4, -r * 0.5, r * 0.1, 0, 0, r * 1.1);
  q.addColorStop(0, 'rgba(255,255,255,.35)');
  q.addColorStop(0.5, 'rgba(255,255,255,0)');
  q.addColorStop(1, 'rgba(40,10,60,.5)');
  g.fillStyle = q;
  g.fillRect(-r, -r, r * 2, r * 2);
  g.restore();
  // the loose end curls back into an arrow
  g.strokeStyle = 'rgba(25,12,55,.35)';
  g.lineWidth = r * 0.2;
  const A = new Path2D();
  A.arc(0, 0, r * 0.52, -0.2, Math.PI * 1.32, false);
  g.save();
  g.translate(r * 0.05, r * 0.07);
  g.stroke(A);
  g.restore();
  g.strokeStyle = '#fff6e4';
  g.lineWidth = r * 0.17;
  g.stroke(A);
  const a = Math.PI * 1.32,
    hx = Math.cos(a) * r * 0.52,
    hy = Math.sin(a) * r * 0.52;
  g.fillStyle = '#fff6e4';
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
// the clock: ten rounds in an afternoon. Press it and time goes on
function clockRaw(g, x, y, r, round, on = 1, t = 0) {
  g.save();
  g.translate(x, y);
  g.fillStyle = 'rgba(15,10,50,.4)';
  g.beginPath();
  g.ellipse(r * 0.1, r * 1.12, r * 1.08, r * 0.24, 0, 0, TAU);
  g.fill();
  if (on) g.rotate(0.012 * Math.sin(t * 9) * (Math.sin(t * 0.9) > 0.86 ? 3 : 0.2));
  for (const S of [-1, 1]) {
    g.save();
    g.rotate(S * 0.62);
    g.fillStyle = '#d9a93f';
    g.beginPath();
    g.arc(0, -r * 1.12, r * 0.36, Math.PI, 0);
    g.fill();
    g.fillStyle = '#f7dc86';
    g.beginPath();
    g.arc(-r * 0.06, -r * 1.14, r * 0.24, Math.PI, 0);
    g.fill();
    g.restore();
    g.save();
    g.rotate(S * 0.5);
    g.fillStyle = '#7a5a2a';
    g.fillRect(-r * 0.07, r * 0.85, r * 0.14, r * 0.35);
    g.restore();
  }
  g.fillStyle = '#7a5a2a';
  g.fillRect(-r * 0.06, -r * 1.36, r * 0.12, r * 0.4);
  const d = new Path2D();
  d.arc(0, 0, r, 0, TAU);
  gouache(g, d, on ? '#3f9c8c' : '#7d8aa0', { tex: 0.35 });
  const f = new Path2D();
  f.arc(0, 0, r * 0.83, 0, TAU);
  gouache(g, f, '#fdf6e4', { tex: 0.2 });
  const a0 = -Math.PI / 2,
    A = (i) => a0 + (i / 10) * TAU;
  g.fillStyle = 'rgba(247,207,82,.6)';
  g.beginPath();
  g.moveTo(0, 0);
  g.arc(0, 0, r * 0.8, a0, A(round));
  g.fill();
  for (let i = 0; i < 10; i++) {
    const p = A(i);
    g.fillStyle = i <= round && i ? '#c93654' : INK;
    g.beginPath();
    g.arc(Math.cos(p) * r * 0.66, Math.sin(p) * r * 0.66, i % 5 ? r * 0.055 : r * 0.095, 0, TAU);
    g.fill();
  }
  g.strokeStyle = INK;
  g.lineWidth = r * 0.1;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-Math.cos(A(round)) * r * 0.14, -Math.sin(A(round)) * r * 0.14);
  g.lineTo(Math.cos(A(round)) * r * 0.52, Math.sin(A(round)) * r * 0.52);
  g.stroke();
  g.fillStyle = '#c93654';
  g.beginPath();
  g.arc(0, 0, r * 0.1, 0, TAU);
  g.fill();
  g.restore();
}
// a basket with the cats still to come asleep in it
function basketRaw(g, x, y, w, n, t = 0) {
  const k = w / 170;
  g.save();
  g.translate(x, y);
  g.scale(k, k);
  g.fillStyle = 'rgba(15,10,50,.42)';
  g.beginPath();
  g.ellipse(6, 0, 92, 15, 0, 0, TAU);
  g.fill();
  g.fillStyle = '#6b4636';
  g.beginPath();
  g.ellipse(0, -62, 80, 20, 0, 0, TAU);
  g.fill();
  g.fillStyle = '#f2e6d0';
  g.beginPath();
  g.ellipse(0, -60, 72, 16, 0, 0, TAU);
  g.fill();
  const br = Math.sin(t * 1.4) * 1.2,
    back = (cx, cy, rx, ry, c, c2, flip) => {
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
  back(-26, -58, 44, 34, '#d88f4c', '#b4662d', 1);
  back(34, -58, 38, 26, '#5b5f78', '#474a62', -1);
  g.fillStyle = '#d88f4c';
  for (const S of [-1, 1]) {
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
    [82, -62],
  ]);
  gouache(g, b, '#c79a62', { tex: 0.4 });
  g.save();
  g.clip(b);
  for (let j = 0; j < 6; j++)
    for (let i = 0; i < 17; i++) {
      g.fillStyle = (i + j) % 2 ? '#a87545' : '#dcb57e';
      g.beginPath();
      g.ellipse(-84 + i * 10.6, -52 + j * 9.6 + 14 * Math.sqrt(Math.max(0, 1 - ((-84 + i * 10.6) / 84) ** 2)), 6.4, 4, 0, 0, TAU);
      g.fill();
    }
  g.fillStyle = 'rgba(50,25,60,.3)';
  g.fillRect(24, -90, 90, 110);
  g.restore();
  g.strokeStyle = '#e6c391';
  g.lineWidth = 7;
  g.beginPath();
  g.ellipse(0, -61, 81, 20, 0, 0.02, Math.PI - 0.02);
  g.stroke();
  g.strokeStyle = '#a87545';
  g.lineWidth = 2;
  g.setLineDash([6, 7]);
  g.beginPath();
  g.ellipse(0, -61, 81, 20, 0, 0.02, Math.PI - 0.02);
  g.stroke();
  g.setLineDash([]);
  g.save();
  g.translate(44, -18);
  g.rotate(-0.1);
  g.fillStyle = 'rgba(25,12,55,.3)';
  g.fill(rr(-24, -13, 52, 31, 4));
  const p = rr(-26, -16, 52, 31, 4);
  gouache(g, p, '#fbf3dd', { tex: 0.3 });
  num(g, n, 0, 0, 24, '#6b4636');
  g.restore();
  g.restore();
}
// a curtain, hung in folds, lit from behind
function paintCurtain(w, h, px, flip) {
  const c = canvas(w * px, h * px),
    g = c.getContext('2d');
  g.scale(px, px);
  if (flip) {
    g.translate(w, 0);
    g.scale(-1, 1);
  }
  const R = rng(6),
    n = 6;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * w,
      b = ((i + 1.25) / n) * w,
      m = h * (0.972 - (i % 2) * 0.014),
      p = new Path2D();
    p.moveTo(a, 0);
    p.lineTo(b, 0);
    p.quadraticCurveTo(b - w * 0.02, h * 0.5, b + w * 0.03, m);
    p.quadraticCurveTo((a + b) / 2, h * 1.02, a - w * 0.01, m);
    p.closePath();
    const q = g.createLinearGradient(a, 0, b, 0);
    q.addColorStop(0, '#fff6dd');
    q.addColorStop(0.45, '#fbdcc8');
    q.addColorStop(1, '#dba9b4');
    g.fillStyle = q;
    g.fill(p);
    brushed(g, p, 0.35, 1.57, 0.8);
    g.save();
    g.clip(p);
    for (let y = 12; y < h; y += w * 0.24)
      for (let j = 0; j < 2; j++) {
        g.fillStyle = 'rgba(201,54,84,.62)';
        g.beginPath();
        g.ellipse(a + (b - a) * (0.28 + j * 0.5), y + (j + (i % 2)) * w * 0.12, w * 0.022, w * 0.03, 0, 0, TAU);
        g.fill();
      }
    g.restore();
  }
  return c;
}

const STAMP = new Map();
function stamp(g, key, x, y, box, draw, rot = 0, alpha = 1, z = 1) {
  const q = Q();
  let c = STAMP.get(key);
  if (!c) {
    c = canvas(box[2] * q, box[3] * q);
    const t = c.getContext('2d');
    t.setTransform(q, 0, 0, q, -box[0] * q, -box[1] * q);
    draw(t);
    STAMP.set(key, c);
  }
  g.save();
  g.translate(x, y);
  if (rot) g.rotate(rot);
  if (z !== 1) g.scale(z, z);
  if (alpha < 1) g.globalAlpha *= alpha;
  g.drawImage(c, box[0], box[1], c.width / q, c.height / q);
  g.restore();
}
const sq = (r) => [-r, -r, r * 2, r * 2];
function plate(g, x, y, h, s, o = {}) {
  const { tilt = 0, alpha = 1, col = '' } = o;
  stamp(g, `p${h}|${s}|${col}`, x, y, [-h * 1.6, -h * 0.8, h * 3.2, h * 1.6], (t) => plateRaw(t, 0, 0, h, s, col ? { col } : {}), tilt, alpha);
}
function tag(g, x, y, r, s, o = {}) {
  stamp(g, `t${r}|${s}|${o.plus || 0}|${o.ring ?? 1}|${o.col || ''}|${o.up ? 1 : 0}`, x, y, sq(r * 1.7), (t) => tagRaw(t, 0, 0, r, s, o));
}
function rosette(g, x, y, r, s, o = {}) {
  stamp(g, `r${r}|${s}`, x, y, sq(r * 2.2), (t) => rosetteRaw(t, 0, 0, r, s), 0.05 * Math.sin((o.t || 0) * 1.3));
}
function slip(g, x, y, r, s) {
  stamp(g, `s${r}|${s}`, x, y, sq(r * 1.5), (t) => slipRaw(t, 0, 0, r, s));
}
function bowl(g, x, y, w, fill, label, o = {}) {
  const f = Math.round(fill * 40) / 40;
  stamp(
    g,
    `b${w}|${f}|${label}|${!!o.hide}|${!!o.sick}`,
    x,
    y,
    [-w * 0.72, -w * 1.05, w * 1.5, w * 1.25],
    (t) => bowlRaw(t, 0, 0, w, f, label, { hide: o.hide, sick: o.sick }),
    o.wob || 0,
  );
}
function kibble(g, x, y, s, i) {
  stamp(
    g,
    `k${i % 5}`,
    x,
    y,
    sq(18),
    (t) => {
      const z = KIB[i % 260][3];
      KIB[i % 260][3] = 0;
      kibbleRaw(t, 0, 0, 1.6, i);
      KIB[i % 260][3] = z;
    },
    KIB[i % 260][3] * 6.28,
    1,
    s / 1.6,
  );
}
function yarn(g, x, y, r, on, t) {
  stamp(g, `y${r}|${on}`, x, y, sq(r * 1.4), (q) => yarnRaw(q, 0, 0, r, on, 0), on ? 0.06 * Math.sin(t * 1.1) : 0);
}
function clock(g, x, y, r, round, on, t) {
  stamp(
    g,
    `c${r}|${round}|${on}`,
    x,
    y,
    sq(r * 1.6),
    (q) => clockRaw(q, 0, 0, r, round, on, 0),
    on && Math.sin(t * 0.9) > 0.86 ? 0.035 * Math.sin(t * 9) : 0,
  );
}
function basket(g, x, y, w, n, t) {
  const f = Math.round(Math.sin(t * 1.4) * 4);
  stamp(g, `k${w}|${n}|${f}`, x, y, [-w * 0.62, -w * 0.75, w * 1.25, w * 0.9], (q) => basketRaw(q, 0, 0, w, n, Math.asin(f / 4) / 1.4));
}
