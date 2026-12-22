/** What lies over a pane: frost on a frozen one, cracks in a hurt one, and the disc whose halves are the two turns. */
import { Cartoon, G, TAU, circ, cut, glow, poly, star } from '../glass/draw';
import { NOISE, canvas, clamp, glaze, hash, noise, smooth, type Glass, type Sheet } from '../glass/glaze';

type Point = [number, number];
const fbm = (x: number, y: number) => noise(x, y) * 0.5 + noise(x * 2.1 + 7, y * 2.1 + 3) * 0.3 + noise(x * 4.3 + 1, y * 4.3 + 9) * 0.2;

export function frost(w: number, h: number, seed: number): Sheet {
  const [sheet, brush] = canvas(w, h), { width: W, height: H } = sheet, image = brush.createImageData(W, H), out = image.data;
  const u = w / 186, ox = seed % 91, cy = (H / u) * 0.52;
  for (let y = 0, p = 0; y < H; y++) {
    for (let x = 0; x < W; x++, p += 4) {
      const X = x / u, Y = y / u, rim = Math.min(X, 186 - X, Y, H / u - Y) / 93, wob = fbm(X * 0.022 + ox, Y * 0.022) - 0.5;
      const a = Math.atan2(Y - cy, X - 93) + wob * 1.5, far = Math.hypot(X - 93, (Y - cy) * 0.78);
      const plume = noise(a * 9 + ox, far * 0.012), spine = 1 - Math.abs(noise(a * 26 + ox, far * 0.02) * 2 - 1);
      const barb = 1 - Math.abs(noise(far * 0.3 + spine * 3.4, a * 7) * 2 - 1), reach = smooth(0.5, 0, rim + wob * 0.34 - plume * 0.2);
      const v = clamp(reach * (0.44 + 0.34 * spine * spine + 0.42 * barb * barb * reach) + smooth(0.12, 0, rim) * 0.35);
      const speck = NOISE[(x * 37 + y * 811) & 65535] > 0.985 ? 0.3 : 0;
      out[p] = 226 + 29 * v;
      out[p + 1] = 241 + 14 * v;
      out[p + 2] = 252;
      out[p + 3] = 255 * clamp(v * 0.94 + speck * reach + 0.07);
    }
  }
  brush.putImageData(image, 0, 0);
  return sheet;
}

/** 1: a crack; 2: two, with glass gone at the edge; 3: struck in the middle, and about to fall. */
export function cracks(w: number, h: number, seed: number, much: number): Sheet {
  const [sheet, x] = canvas(w, h), u = w / 186, lines: [Point[], number][] = [], gone: Point[][] = [];
  let n = seed * 37;
  const rnd = () => hash(n++);
  const run = (px: number, py: number, a: number, len: number, deep: number) => {
    const line: Point[] = [[px, py]], parts = 2 + Math.floor(rnd() * 2);
    for (let k = 0; k < parts; k++) {
      a += (rnd() - 0.5) * 0.36;
      px += (Math.cos(a) * len) / parts;
      py += (Math.sin(a) * len) / parts;
      line.push([px, py]);
      if (deep < 2 && k < parts - 1 && rnd() < 0.38) run(px, py, a + (rnd() < 0.5 ? -1 : 1) * (0.6 + rnd() * 0.5), len * 0.46, deep + 1);
    }
    lines.push([line, deep]);
  };
  if (much < 3) {
    for (let i = 0; i < much; i++) {
      const left = (seed + i) & 1, x0 = left ? 0 : w, y0 = h * (0.56 + rnd() * 0.12 - i * 0.26), s = left ? 1 : -1;
      run(x0, y0, left ? 0.12 : Math.PI - 0.12, h * 0.4, 0);
      run(x0, y0, left ? 0.75 : Math.PI - 0.75, h * 0.22, 1);
      gone.push([[x0, y0 - 17 * u], [x0 + s * 20 * u, y0 - 3 * u], [x0 + s * 7 * u, y0 + 15 * u], [x0, y0 + 19 * u]]);
    }
  } else {
    const cx = w * 0.52, cy = h * 0.46, rays = 11, tips: Point[][] = [];
    for (let i = 0; i < rays; i++) {
      const a = ((i + rnd() * 0.6) * TAU) / rays;
      const line: Point[] = [[cx, cy], ...[0.22, 0.52, 1.1].map((q): Point => [cx + Math.cos(a + (rnd() - 0.5) * 0.34) * q * h * 0.62, cy + Math.sin(a + (rnd() - 0.5) * 0.34) * q * h * 0.62])];
      lines.push([line, 0]);
      tips.push(line);
    }
    tips.forEach((p, i) => {
      const q = tips[(i + 1) % rays];
      if (rnd() < 0.7) lines.push([[p[2], q[1 + Math.floor(rnd() * 2)]], 1]);
      if (i % 3 === 0) gone.push([p[1], p[2], q[2], q[1]]);
    });
    gone.push(tips.map(([, p]) => [cx + (p[0] - cx) * 0.55, cy + (p[1] - cy) * 0.55]));
  }
  x.lineCap = 'round';
  const trace = (line: Point[]) => {
    x.beginPath();
    line.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p)));
  };
  for (const hole of gone) {
    trace(hole);
    x.closePath();
    x.fillStyle = 'rgba(255,250,232,.94)';
    x.fill();
    x.lineWidth = 1.8 * u;
    x.strokeStyle = 'rgba(28,18,26,.9)';
    x.stroke();
  }
  for (const [line, deep] of lines) {
    trace(line);
    x.lineWidth = (deep ? 2.4 : 3.8) * u;
    x.strokeStyle = 'rgba(26,16,24,.82)';
    x.stroke();
    x.lineWidth = (deep ? 0.9 : 1.6) * u;
    x.strokeStyle = 'rgba(255,252,240,.96)';
    x.stroke();
  }
  return sheet;
}

/** Half sun, half moon. */
export function disc(size: number): Glass {
  const a = new Cartoon(400, 400, {
    c: (x, y) => (x < 200 ? (glow(120, 200, 210, [G.white, G.straw, G.gold, G.amber]) as (x: number, y: number, k: number) => string)(x, y, 0)
      : (glow(290, 200, 210, [G.sky, G.azure, G.cobalt, G.ink]) as (x: number, y: number, k: number) => string)(x, y, 0)),
    cut: (x, y) => (x < 200 ? cut.rays(112, 200, 20, 0.02, [104, 150])(x, y) : 1000 + cut.rays(288, 200, 20, 0.02, [104, 150])(x, y)), sun: [200, 200],
  });
  a.s(star(112, 200, 12, 88, 50), G.flame, { cut: cut.rays(112, 200, 12, 0.04) }).s(star(112, 200, 12, 66, 42, 0), G.gold).s(circ(112, 200, 34), G.white);
  a.s('M306 124C258 132 234 164 236 202C238 242 266 272 308 274C280 254 268 230 270 200C272 170 282 146 306 124Z', G.white, { cut: cut.bands(0, 50) });
  for (const [x, y, r] of [[324, 164, 13], [344, 216, 10], [308, 214, 8]]) a.s(star(x, y, 4, r * 1.5, r * 0.5), G.straw);
  a.s(poly([196, 0], [204, 0], [204, 400], [196, 400]), G.slate);
  return glaze(a, size, size, { frame: 'round', came: 6, unit: size / 140 });
}
