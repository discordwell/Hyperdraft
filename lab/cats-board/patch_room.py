import os, re
p = os.path.expanduser('~/wt/cats/frontend/src/table/games/cats/paint/room.ts')
t = open(p).read()
def sub(a, b, n=1):
    global t
    assert t.count(a) >= 1, a[:80]
    t = t.replace(a, b) if n == 0 else t.replace(a, b, n)
sub("P = (u, v) => [x + u * f * s, y + v * s];", "P = (u: number, v: number): [number, number] => [x + u * f * s, y + v * s];")
sub("at = (u, v) => [x + u * c - v * s, y + u * s + v * c],", "at = (u: number, v: number): [number, number] => [x + u * c - v * s, y + u * s + v * c],")
sub("X = (x) => vx", "X = (x: number) => vx")
t = t.replace("getContext('2d');", "getContext('2d')!;")
sub("const wood = (p, c, a = 0) =>", "const wood = (p: Path2D, c: string, a = 0) =>")
sub("wallpaper(g, L, [", "wallpaper(g, [")
# outside: rewritten from the room on
a = t.index("  couch(g, O.couch.x, O.couch.y, O.couch.w, PAL.theirs, 0.4);")
b = t.index("function windowFrame(")
t = t[:a] + """  couch(g, L.foe.couch.x, L.foe.couch.y, L.foe.couch.w, PAL.theirs, 0.4);
  shelf(g, L.foe.shelf.x, L.foe.shelf.y, L.foe.shelf.w, k * 0.6);
  g.restore();
  // the garden between the houses
  const gy = L.hedge.y + L.hedge.h * 0.4;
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
  for (let i = 0; i < w / (22 * k); i++) {
    const X = x + R() * w, Y = gy + 26 * k + R() * (y + h - gy - 30 * k), c = ['#fff6e6', '#f07f95', '#f7cf52', '#fff6e6', '#b48ad6'][i % 5];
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

/** The hedge between the houses, a sheet of its own: their hand sits behind it. */
export function paintHedge(L: Layout, dpr: number): Sheet {
  const { win, hedge, k } = L, pad = 34 * k, w = win.w, h = hedge.h + pad;
  const c = canvas(w * dpr, h * dpr), g = brushOf(c), R = rng(21);
  g.scale(dpr, dpr);
  const bush = (bx: number, by: number, r: number, tones: string[]) => {
    gouache(g, pathOf(furry(ell(bx, by, r * 1.16, r * 0.74, 0, 60), 9 * k, 13 * k, R, 0.5)), tones[2], { tex: 0.4 });
    g.fillStyle = rgba(tones[3], 0.7);
    g.fill(pathOf(furry(ell(bx + r * 0.16, by + r * 0.24, r * 0.9, r * 0.48, 0, 40), 7 * k, 11 * k, R, 0.5)));
    for (let i = 0; i < (r * 2.6) / k; i++) {
      const a = R() * TAU, q = Math.sqrt(R()) * r, X = bx + Math.cos(a) * q * 1.25, Y = by + Math.sin(a) * q * 0.8, l = (7 + R() * 9) * k;
      const shade = clamp(((Y - by) / r) * 0.5 + 0.5) * 0.7 + clamp(((X - bx) / r) * 0.5 + 0.5) * 0.3 + (R() - 0.5) * 0.35;
      g.fillStyle = tones[clamp(Math.floor(shade * tones.length), 0, tones.length - 1)];
      g.fill(leafPath(X, Y, l, l * 0.3, R() * TAU));
    }
  };
  const light = ['#d3e07c', '#a5c660', '#7aa850', '#558a54'], deep = ['#b9d886', '#7fb474', '#4f8f6c', '#3c7565'];
  const r = hedge.h * 0.62, n = Math.ceil(w / (r * 1.5));
  for (let i = 0; i <= n; i++) bush((w * i) / n, pad * 0.7 + r * 0.8, r * (i === 0 || i === n ? 1.25 : 0.9 + R() * 0.2), i % 2 ? light : deep);
  return c;
}

""" + t[b:]
sub("const [a, b, c, d] = O.beam;", "const [a, b, c, d] = L.foe.beam;")
sub("k = L.k,\n    R = rng(3),\n    d = 17 * k;", "k = L.k,\n    d = 17 * k;")
sub("function plant(g: Brush, x: number, y: number, s: number) {\n  const R = rng(9);\n", "function plant(g: Brush, x: number, y: number, s: number) {\n")
sub("for (const [x, y, cw, ch] of L.curtain) {", "for (const { x, y, w: cw, h: ch } of L.curtains) {")
sub("wallpaper(g, [-30, L.phone ? 280 : -10, W + 60, L.floor], R, PAL, L.paper);", "wallpaper(g, [-30, L.phone ? L.sill.y - 12 : -10, W + 60, L.floor], R, PAL, L.paper);")
sub("const [a, b, d, e] = L.beam,\n    at = (u, v) => {", "const [a, b, d, e] = L.you.beam,\n    at = (u: number, v: number): Pt => {")
sub("  L.at = at;\n", "")
sub("couch(g, L.couch.x, L.couch.y, L.couch.w, PAL.couch);", "couch(g, L.you.couch.x, L.you.couch.y, L.you.couch.w, PAL.couch);")
sub("shelf(g, L.boss.x, L.boss.y, L.boss.w, k);", "shelf(g, L.you.shelf.x, L.you.shelf.y, L.you.shelf.w, k);")
sub("  const { W, H } = L,\n    top = L.lap.y,", "  const { W, H } = L,\n    top = L.lap.y,")
sub("sw = L.phone ? 6.2 : 10.8,\n    sh = L.phone ? 5 : 8.4,\n    edge = L.lap.edge;\n  L.lapTop = edge;", "[sw, sh] = L.lap.stitch,\n    edge = (x: number) => edgeAt(L.lap, x);")
t = t.replace("import { TAU, brushOf, brushed, canvas, clamp, curve, ell, furry, gouache, lerp, mix, pathOf, rgba, rng, type Box, type Brush, type Poly, type Pt, type Rand, type Sheet }", "import { TAU, brushOf, brushed, canvas, clamp, curve, ell, furry, gouache, lerp, mix, pathOf, rgba, rng, type Box, type Brush, type Pt, type Rand, type Sheet }")
open(p,'w').write(t)
p = os.path.expanduser('~/wt/cats/frontend/src/table/games/cats/paint/signs.ts')
t = open(p).read()
sub("  const k = w / 150,\n    { sick = 0, wob = 0, t = 0 } = o;", "  const k = w / 150;")
sub("  g.rotate(wob);\n", "")
sub("  if (label != null && !o.hide) num(g, label, 0, -20.5, 34, '#fff');\n", "")
sub("kibbleRaw(g, px, py, 1, i)", "kibble(g, px, py, 1, i)")
sub("  g.rotate(on ? 0.06 * Math.sin(t * 1.1) : 0);\n", "")
sub("  if (on) g.rotate(0.012 * Math.sin(t * 9) * (Math.sin(t * 0.9) > 0.86 ? 3 : 0.2));\n", "")
t = re.sub(r"A = \(i\) => a0", "A = (i: number) => a0", t)
sub("const br = Math.sin(t * 1.4) * 1.2,\n    back = (cx, cy, rx, ry, c, c2, flip) => {", "const br = 0,\n    back = (cx: number, cy: number, rx: number, ry: number, c: string, c2: string, flip: number) => {")
sub("  back(-26, -58, 44, 34,", "  if (full) back(-26, -58, 44, 34,")
sub("  back(34, -58, 38, 26,", "  if (full) back(34, -58, 38, 26,")
sub("  for (const S of [-1, 1]) {\n    g.beginPath();\n    g.moveTo(-40", "  if (full) for (const S of [-1, 1]) {\n    g.beginPath();\n    g.moveTo(-40")
sub("  num(g, n, 0, 0, 24, '#6b4636');\n", "")
open(p,'w').write(t)
