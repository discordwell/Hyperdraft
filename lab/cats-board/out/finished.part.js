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
