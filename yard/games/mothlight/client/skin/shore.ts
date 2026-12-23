// The coast behind every page between fights (shore.tsx frames it), painted once for an act and a size: the night, the
// moon, the act's own places, its beacon dark on its rock, all of it given back by the water, and a quay to stand things
// on. Nothing here moves and nothing is lit: what the run has lit is laid over it by shore.tsx, at the spots `spotsOf`
// names. The middle is kept plain and dark on purpose: that is where the words and the cards stand.

/** A coast's night. `veil` is what the far shore fades into, `rim` the moon's edge on things near by. */
export const nights = [
  { zenith: "#060d22", sky: "#10294a", low: "#2c5f7c", haze: "#7fb6be", moon: "#fdf3d6", rim: "#b9e6ea", far: "#24506c", mid: "#143350", near: "#0a1a33", deep: "#050c1c", water: "#0c2440" },
  { zenith: "#070820", sky: "#1a1f52", low: "#3a4a90", haze: "#8b9fe0", moon: "#e4f1ff", rim: "#a9c8ff", far: "#353f80", mid: "#1f2658", near: "#0f1236", deep: "#07081c", water: "#141a46" },
  { zenith: "#0a0818", sky: "#291a40", low: "#6a3a66", haze: "#d08a9c", moon: "#ffe3cf", rim: "#f0b4c8", far: "#4f2f58", mid: "#2f1c40", near: "#170f28", deep: "#0a0716", water: "#23163a" },
] as const;

/** The one warm light, wherever it burns. */
export const flame = { heart: "#fff6d8", glow: "#ffd58a", edge: "#f2a24a" } as const;

export type Spot = { readonly x: number; readonly y: number };
/** Where things are on the painted coast, in the box's own px: what a light or a page is laid on. `u` is 1 on a page 900 high. */
export type Spots = {
  readonly u: number;
  /** The waterline far off, and the quay's near edge, where things stand. */
  readonly horizon: number;
  readonly quay: number;
  readonly moon: Spot & { readonly r: number };
  /** This act's beacon: its lamp. */
  readonly beacon: Spot;
  /** The beacons of the acts before, far off, first act first. */
  readonly past: readonly Spot[];
};

export function spotsOf(act: number, w: number, h: number): Spots {
  const u = h / 900;
  const horizon = 0.565 * h;
  return {
    u,
    horizon,
    quay: 0.752 * h,
    moon: act === 1 ? { x: w * 0.235, y: 0.235 * h, r: 62 * u } : act === 2 ? { x: w * 0.77, y: 0.2 * h, r: 54 * u } : { x: w * 0.27, y: 0.25 * h, r: 66 * u },
    beacon: act === 1 ? { x: w * 0.86, y: horizon - 206 * u } : act === 2 ? { x: w * 0.155, y: horizon - 238 * u } : { x: w * 0.855, y: horizon - 262 * u },
    past: [{ x: w * 0.4, y: horizon - 17 * u }, { x: w * 0.57, y: horizon - 21 * u }].slice(0, Math.max(0, act - 1)),
  };
}

type Ctx = CanvasRenderingContext2D;
type Night = (typeof nights)[number];

const alpha = (hex: string, a: number): string => hex + Math.round(Math.max(0, Math.min(1, a)) * 255).toString(16).padStart(2, "0");
const smooth = (t: number): number => t * t * (3 - 2 * t);
const clamp = (t: number): number => Math.max(0, Math.min(1, t));

/** The same dice for the same act: a coast is the same place every time you come back to it. */
function dice(seed: number): () => number {
  let s = seed;
  return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
}

function fields(random: () => number) {
  const grid = Float32Array.from({ length: 65536 }, random);
  const at = (x: number, y: number): number => grid[(x & 255) + ((y & 255) << 8)]!;
  const noise = (x: number, y: number): number => {
    const c = Math.floor(x), r = Math.floor(y), a = smooth(x - c), d = smooth(y - r);
    return (1 - d) * ((1 - a) * at(c, r) + a * at(c + 1, r)) + d * ((1 - a) * at(c, r + 1) + a * at(c + 1, r + 1));
  };
  const cloud = (x: number, y: number): number => 0.5 * noise(x, y) + 0.25 * noise(x * 2.03, y * 2.03) + 0.14 * noise(x * 4.1, y * 4.1) + 0.11 * noise(x * 8.3, y * 8.3);
  return { noise, cloud };
}

const rgb = (hex: string): [number, number, number] => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];

function glow(ctx: Ctx, x: number, y: number, r: number, color: string, a: number) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, alpha(color, a));
  g.addColorStop(0.35, alpha(color, a * 0.38));
  g.addColorStop(1, alpha(color, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
}

function surface(w: number, h: number): Ctx {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c.getContext("2d", { willReadFrequently: false })!;
}

/** Paints the coast of `act` over a canvas `w` by `h` in the box's px, at `scale` device px to each. */
export function paintShore(canvas: HTMLCanvasElement, act: number, w: number, h: number, scale: number): void {
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);
  const ctx = canvas.getContext("2d")!;
  const night = nights[act - 1] ?? nights[0];
  const s = spotsOf(act, w, h);
  const random = dice(9176 + act * 7919);
  const f = fields(random);
  ctx.scale(scale, scale);
  sky(ctx, night, s, act, w, random, f.cloud);
  ranges(ctx, night, s, act, w, f.cloud);
  places[act - 1]!(ctx, night, s, w, random, f.cloud);
  water(ctx, canvas, night, s, w, h, scale, random, f.noise);
  // After the water, or the dark disc would lie in it like a hole.
  if (act === 3) eclipse(ctx, night, s, random);
  quay(ctx, night, s, act, w, h, random, f.cloud);
}

function sky(ctx: Ctx, n: Night, s: Spots, act: number, w: number, random: () => number, cloud: (x: number, y: number) => number) {
  const { horizon, u, moon } = s;
  const g = ctx.createLinearGradient(0, 0, 0, horizon);
  g.addColorStop(0, n.zenith);
  g.addColorStop(0.52, n.sky);
  g.addColorStop(0.9, n.low);
  g.addColorStop(1, n.haze);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, horizon + 1);
  // Stars, thinner toward the water.
  for (let i = 0; i < 420; i++) {
    const x = random() * w, y = random() ** 1.25 * horizon * 0.86, big = random();
    const r = (0.5 + big ** 9 * 1.7) * Math.max(0.7, u);
    ctx.globalAlpha = (0.18 + 0.72 * random()) * (1 - y / horizon);
    ctx.fillStyle = big > 0.86 ? n.rim : n.moon;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 7);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  glow(ctx, moon.x, moon.y, moon.r * 9, n.haze, act === 3 ? 0.42 : 0.36);
  glow(ctx, moon.x, moon.y, moon.r * 2.6, n.moon, act === 3 ? 0.5 : 0.42);
  if (act !== 3) disc(ctx, n, s, act, cloud);
  clouds(ctx, n, s, act, w, cloud);
}

function disc(ctx: Ctx, n: Night, s: Spots, act: number, cloud: (x: number, y: number) => number) {
  const { moon } = s;
  const size = Math.ceil(moon.r * 4);
  const m = surface(size, size);
  const px = m.createImageData(size, size);
  const [r, g, b] = rgb(n.moon);
  for (let i = 0; i < size * size; i++) {
    const x = ((i % size) + 0.5) / size * 2 - 1, y = (Math.floor(i / size) + 0.5) / size * 2 - 1;
    const d = Math.hypot(x, y);
    if (d > 1) continue;
    const sea = smooth(clamp((cloud(x * 1.25 + 9, y * 1.25 + 4) - 0.4) * 3.4)) * 0.2;
    // The second act's moon is on the wane: its left side is in shadow.
    const lit = act === 2 ? smooth(clamp((x - 0.32 * Math.sqrt(Math.max(0, 1 - y * y)) + 0.08) * 5)) : 1;
    const v = 1.03 - sea - 0.14 * d ** 5;
    px.data.set([r * v, g * v, b * v, 255 * clamp((1 - d) * size * 0.32) * (0.07 + 0.93 * lit)], i * 4);
  }
  m.putImageData(px, 0, 0);
  ctx.drawImage(m.canvas, moon.x - moon.r, moon.y - moon.r, moon.r * 2, moon.r * 2);
}

/** The third act's moon is covered: a dark disc, its light standing out all round it. */
function eclipse(ctx: Ctx, n: Night, s: Spots, random: () => number) {
  const { moon, u } = s;
  ctx.save();
  ctx.translate(moon.x, moon.y);
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 90; i++) {
    const a = random() * Math.PI * 2, long = moon.r * (1.12 + random() ** 3 * 0.95), wide = 0.02 + random() * 0.07;
    const g = ctx.createRadialGradient(0, 0, moon.r * 0.96, 0, 0, long);
    g.addColorStop(0, alpha(n.moon, 0.2));
    g.addColorStop(1, alpha(n.rim, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a - wide) * moon.r * 0.9, Math.sin(a - wide) * moon.r * 0.9);
    ctx.lineTo(Math.cos(a) * long, Math.sin(a) * long);
    ctx.lineTo(Math.cos(a + wide) * moon.r * 0.9, Math.sin(a + wide) * moon.r * 0.9);
    ctx.fill();
  }
  ctx.globalCompositeOperation = "source-over";
  ctx.shadowColor = n.moon;
  ctx.shadowBlur = 26 * u;
  ctx.strokeStyle = n.moon;
  ctx.lineWidth = 3.2 * u;
  ctx.beginPath();
  ctx.arc(0, 0, moon.r, 0, 7);
  ctx.stroke();
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.fillStyle = n.zenith;
  ctx.beginPath();
  ctx.arc(0, 0, moon.r - 0.5 * u, 0, 7);
  ctx.fill();
  ctx.restore();
}

function clouds(ctx: Ctx, n: Night, s: Spots, act: number, w: number, cloud: (x: number, y: number) => number) {
  const cols = 520, rows = Math.max(40, Math.round((cols * s.horizon) / w));
  const c = surface(cols, rows);
  const px = c.createImageData(cols, rows);
  const light = rgb(n.haze), dark = rgb(n.zenith);
  const mx = (s.moon.x / w) * cols, my = (s.moon.y / s.horizon) * rows, reach = (s.moon.r * 7 * cols) / w;
  for (let i = 0; i < cols * rows; i++) {
    const x = i % cols, y = Math.floor(i / cols), down = y / rows;
    const d = cloud(x / 62 + act * 40 + Math.sin(y / 17) * 0.35, y / 15 + act * 9);
    const body = clamp((d - 0.47) * 4.6) * Math.sin(Math.PI * clamp(down * 0.92 + 0.12));
    const near = clamp(1 - Math.hypot(x - mx, (y - my) * 1.5) / reach);
    const edge = clamp(1 - Math.abs(d - 0.56) * 9);
    const v = clamp(0.1 + near * (0.35 + 0.65 * edge) + down * 0.22);
    px.data.set([dark[0] + (light[0] - dark[0]) * v, dark[1] + (light[1] - dark[1]) * v, dark[2] + (light[2] - dark[2]) * v, 255 * body * (0.42 + 0.35 * near)], i * 4);
  }
  c.putImageData(px, 0, 0);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(c.canvas, 0, 0, w, s.horizon);
}

/** Three far shores, each nearer one darker, low in the middle so the page stays open there. */
function ranges(ctx: Ctx, n: Night, s: Spots, act: number, w: number, cloud: (x: number, y: number) => number) {
  const { horizon, u } = s;
  const tall = act === 3 ? 1.75 : act === 2 ? 0.7 : 1;
  const rows = [
    { color: n.far, rise: 74, open: 0.02, grain: 150, a: 0.55 },
    { color: n.mid, rise: 112, open: 0.2, grain: 105, a: 0.78 },
    { color: n.near, rise: 150, open: 0.36, grain: 78, a: 0.92 },
  ];
  rows.forEach((r, k) => {
    ctx.beginPath();
    ctx.moveTo(0, horizon + 2);
    for (let x = 0; x <= w; x += 3) {
      const off = Math.abs(x / w - 0.5) * 2;
      const side = clamp((off - r.open) / (1 - r.open)) ** 1.15;
      const crag = cloud(x / u / r.grain + k * 31 + act * 13, k * 7.7);
      const height = side * r.rise * tall * u * (0.35 + 1.35 * crag) + (k === 0 ? 7 * u * crag : 0);
      ctx.lineTo(x, horizon + 1 - height);
    }
    ctx.lineTo(w, horizon + 2);
    ctx.closePath();
    const g = ctx.createLinearGradient(0, horizon - r.rise * 1.2 * tall * u, 0, horizon);
    g.addColorStop(0, alpha(r.color, r.a));
    g.addColorStop(1, alpha(k === 2 ? n.mid : n.low, r.a * 0.92));
    ctx.fillStyle = g;
    ctx.fill();
    // Mist lying between one shore and the next.
    const m = ctx.createLinearGradient(0, horizon - 40 * u, 0, horizon);
    m.addColorStop(0, alpha(n.haze, 0));
    m.addColorStop(1, alpha(n.haze, 0.2 - k * 0.05));
    ctx.fillStyle = m;
    ctx.fillRect(0, horizon - 40 * u, w, 41 * u);
  });
}

/** Fills a shape in the night's own dark and lays the moon's light along one side of it. */
function stood(ctx: Ctx, n: Night, path: Path2D, color: string, moonFrom: -1 | 1, u: number, rim = 0.5) {
  ctx.fillStyle = color;
  ctx.fill(path);
  ctx.save();
  ctx.clip(path);
  ctx.translate(moonFrom * -1.1 * u, 0.9 * u);
  ctx.strokeStyle = alpha(n.rim, rim);
  ctx.lineWidth = 2.2 * u;
  ctx.stroke(path);
  ctx.restore();
}

/** The harbour's red by moonlight, from the moon's side round to the dark: the bands and the cap its fights show too (skin/shores.ts). */
const RED = ["#ae5f68", "#6c2c3a", "#261028"] as const;

/** Four iron legs, crossed: what the last coast's beacon stands on. */
function legs(ctx: Ctx, n: Night, moonFrom: -1 | 1) {
  const at = (y: number) => 13 + ((y + 178) / 184) * 20;
  const rungs = [6, -52, -100, -142, -178];
  let far = "", near = "";
  for (const m of [-1, 1]) near += `M${m * at(6)} 6L${m * at(-178)} -178`;
  for (const [i, y] of rungs.slice(1).entries()) {
    const under = rungs[i]!;
    near += `M${-at(y)} ${y}H${at(y)}`;
    far += `M${-at(under)} ${under}L${at(y)} ${y}M${at(under)} ${under}L${-at(y)} ${y}`;
  }
  ctx.strokeStyle = n.near;
  ctx.lineWidth = 2.6;
  ctx.stroke(new Path2D(far));
  ctx.lineWidth = 6;
  ctx.stroke(new Path2D(near));
  // The stair up the middle.
  ctx.lineWidth = 7;
  ctx.stroke(new Path2D("M0 6V-178"));
  ctx.strokeStyle = alpha(n.rim, 0.45);
  ctx.lineWidth = 1.5;
  ctx.stroke(new Path2D(`M${moonFrom * (at(6) + 2.4)} 6L${moonFrom * (at(-178) + 2.4)} -178M${moonFrom * 3} 6V-178`));
}

/** A lighthouse, its lamp dark, its foot at 0,0 and its lamp `tall` over it: stone in dark bands or in red ones, or an iron frame. */
function tower(ctx: Ctx, n: Night, x: number, y: number, tall: number, moonFrom: -1 | 1, of: "stone" | "red" | "iron" = "stone") {
  const k = tall / 200;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  const across = (lit: string, own: string, shade: string, dark: string) => {
    const g = ctx.createLinearGradient(-22, 0, 22, 0);
    const [a, b] = moonFrom < 0 ? [0, 1] : [1, 0];
    g.addColorStop(a, lit);
    g.addColorStop(0.2 + 0.6 * a, own);
    g.addColorStop(0.55, shade);
    g.addColorStop(b, dark);
    return g;
  };
  if (of === "iron") legs(ctx, n, moonFrom);
  else {
    const body = new Path2D("M-25 6L-15 -172H15L25 6Z");
    ctx.fillStyle = of === "red" ? across(n.rim, n.haze, n.far, n.near) : across(n.rim, n.far, n.mid, n.near);
    ctx.fill(body);
    ctx.save();
    ctx.clip(body);
    ctx.fillStyle = of === "red" ? across(RED[0], RED[1], RED[1], RED[2]) : alpha(n.deep, 0.62);
    for (const top of [-138, -76, -14]) ctx.fillRect(-40, top, 80, 32);
    ctx.restore();
  }
  const iron = n.deep;
  ctx.fillStyle = iron;
  ctx.fillRect(-22, -178, 44, 8);
  ctx.fillRect(-25, -190, 50, 2.4);
  for (let p = -24; p <= 24; p += 8) ctx.fillRect(p - 0.8, -190, 1.6, 14);
  // The lamp room: glass, and nothing burning in it.
  ctx.fillStyle = alpha(n.haze, 0.3);
  ctx.fillRect(-13, -216, 26, 38);
  ctx.fillStyle = iron;
  for (const p of [-14, -5, 4, 12]) ctx.fillRect(p, -216, 2, 38);
  if (of !== "stone") ctx.fillStyle = across(RED[0], RED[1], RED[1], RED[2]);
  ctx.fill(new Path2D("M-18 -215Q-12 -232 0 -236Q12 -232 18 -215ZM-1.2 -248H1.2V-234H-1.2Z"));
  ctx.strokeStyle = alpha(n.rim, 0.6);
  ctx.lineWidth = 1.6;
  ctx.stroke(new Path2D(moonFrom < 0 ? "M-17 -216Q-11 -231 0 -235M-22 -178H-4" : "M17 -216Q11 -231 0 -235M22 -178H4"));
  ctx.fillStyle = alpha(n.deep, 0.85);
  if (of !== "iron") for (const [px, py] of [[-3, -152], [4, -104], [-4, -52]] as const) ctx.fillRect(px - 3, py, 6, 11);
  ctx.restore();
}

/** Rocks heaped to a crown at `x`, their faces turned to the moon a little lighter. */
function rocks(ctx: Ctx, n: Night, x: number, y: number, wide: number, tall: number, count: number, random: () => number, moonFrom: -1 | 1) {
  for (let i = 0; i < count; i++) {
    const t = i / count, off = (random() * 2 - 1) * (0.4 + 0.6 * t);
    const cx = x + off * wide, r = (0.1 + 0.14 * random()) * wide * (1 - 0.35 * t);
    const peak = tall * Math.max(0.12, 1 - Math.abs(off) ** 1.4) * (1 - 0.72 * t) * (0.75 + 0.5 * random());
    const base = y + t * tall * 0.12;
    const tip = cx + (random() - 0.5) * r;
    ctx.fillStyle = i % 3 === 0 ? n.near : n.deep;
    ctx.beginPath();
    ctx.moveTo(cx - r, base + 2);
    ctx.lineTo(cx - r * 0.62, base - peak * 0.58);
    ctx.lineTo(tip, base - peak);
    ctx.lineTo(cx + r * 0.7, base - peak * 0.5);
    ctx.lineTo(cx + r, base + 2);
    ctx.fill();
    ctx.fillStyle = alpha(n.rim, 0.05 + 0.15 * random() * (1 - t));
    ctx.beginPath();
    ctx.moveTo(tip, base - peak);
    ctx.lineTo(cx + moonFrom * r * 0.66, base - peak * 0.55);
    ctx.lineTo(cx + moonFrom * r * 0.5, base);
    ctx.lineTo(cx + moonFrom * r * 0.08, base - peak * 0.22);
    ctx.fill();
  }
}

type Place = (ctx: Ctx, n: Night, s: Spots, w: number, random: () => number, cloud: (x: number, y: number) => number) => void;

/** Glass Harbour: boats asleep at their moorings, a breakwater, and the beacon at the end of it. */
const harbour: Place = (ctx, n, s, w, random) => {
  const { u, horizon } = s;
  // The town over the water on the left: roofs, chimneys, no window lit.
  let x = -10 * u;
  while (x < w * 0.16) {
    const wide = (34 + random() * 34) * u, tall = (30 + random() * 40) * u * (1 - x / (w * 0.24));
    const p = new Path2D(`M${x} ${horizon + 2}V${horizon - tall}L${x + wide / 2} ${horizon - tall - 22 * u}L${x + wide} ${horizon - tall}V${horizon + 2}Z`);
    stood(ctx, n, p, n.near, 1, u, 0.3);
    if (random() > 0.4) stood(ctx, n, new Path2D(`M${x + wide * 0.68} ${horizon - tall - 6 * u}v${-20 * u}h${6 * u}v${22 * u}Z`), n.near, 1, u, 0.3);
    ctx.fillStyle = alpha(n.haze, 0.13);
    for (let k = 0; k < 3; k++) if (random() > 0.35) ctx.fillRect(x + wide * (0.2 + 0.24 * k), horizon - tall * 0.62, 4.5 * u, 7 * u);
    x += wide * (0.86 + random() * 0.2);
  }
  // The breakwater, out to the beacon.
  const end = s.beacon.x;
  const wall = new Path2D(`M${w} ${horizon + 7 * u}V${horizon - 15 * u}L${end - 74 * u} ${horizon - 13 * u}L${end - 92 * u} ${horizon + 7 * u}Z`);
  tower(ctx, n, end, horizon - 12 * u, 194 * u, -1, "red");
  stood(ctx, n, wall, n.near, -1, u, 0.5);
  rocks(ctx, n, end - 30 * u, horizon + 6 * u, 78 * u, 22 * u, 26, random, -1);
  // Boats, masts bare.
  for (const [bx, k, turn] of [[0.215, 1.15, 1], [0.285, 0.8, -1], [0.735, 0.92, -1], [0.675, 0.6, 1]] as const) boat(ctx, n, w * bx, horizon + 8 * u * k, k * u, turn);
};

function boat(ctx: Ctx, n: Night, x: number, y: number, k: number, turn: 1 | -1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k * turn, k);
  ctx.strokeStyle = n.deep;
  ctx.lineWidth = 2.6;
  ctx.stroke(new Path2D("M4 -10V-108M-22 -10V-72"));
  ctx.lineWidth = 0.9;
  ctx.stroke(new Path2D("M4 -106L48 -12M4 -106L-40 -14M-22 -72L-42 -14M-22 -72L4 -56M4 -84L-22 -60M4 -24H36"));
  // The sail rolled along its boom.
  ctx.fillStyle = n.mid;
  ctx.fill(new Path2D("M5 -30Q22 -36 38 -27Q22 -21 5 -23Z"));
  const hull = new Path2D("M-46 -14Q0 -4 54 -18Q46 3 30 7H-30Q-42 3 -46 -14Z");
  ctx.fillStyle = n.deep;
  ctx.fill(hull);
  ctx.strokeStyle = alpha(n.rim, 0.55);
  ctx.lineWidth = 1.4;
  ctx.stroke(new Path2D("M-45 -13Q0 -3 53 -17"));
  ctx.fillStyle = n.near;
  ctx.fill(new Path2D("M-20 -9V-21H-2L2 -9Z"));
  ctx.restore();
}

/** The Drowned Choir: a town gone under, its spires and its arches standing out of the sea, bells still hung in them. */
const choir: Place = (ctx, n, s, w) => {
  const { u, horizon } = s;
  const spire = (x: number, k: number, lean: number, color: string, kind: number, rim = 0.42) => {
    ctx.save();
    ctx.translate(x, horizon + 6 * u);
    ctx.rotate(lean);
    ctx.scale(k * u, k * u);
    const shape = [
      "M-20 10V-92L-24 -94L-20 -112L0 -204L20 -112L24 -94L20 -92V10Z",
      "M-28 10V-70H-31V-80H-24V-92H-18V-80H-10V-92H-4V-80H4V-92H10V-80H18V-92H24V-80H31V-70H28V10Z",
      "M-13 10V-66L0 -142L13 -66V10Z",
    ][kind]!;
    stood(ctx, n, new Path2D(shape), color, 1, 1, rim);
    // An arch open to the sky behind, and the bell in it.
    ctx.fillStyle = alpha(n.haze, 0.42);
    if (kind === 0) ctx.fill(new Path2D("M-10 -48V-72Q-9 -84 0 -90Q9 -84 10 -72V-48Z"));
    if (kind === 1) ctx.fill(new Path2D("M-20 -30V-52Q-18 -62 -11 -64Q-4 -62 -3 -52V-30ZM4 -30V-52Q6 -62 12 -64Q18 -62 20 -52V-30Z"));
    ctx.fillStyle = n.deep;
    if (kind === 0) ctx.fill(new Path2D("M-1 -86H1V-76Q7 -74 7 -62L9 -57H-9L-7 -62Q-7 -74 -1 -76Z"));
    if (kind !== 1) {
      const tip = kind === 0 ? -203 : -141;
      ctx.fill(new Path2D(`M-1 ${tip + 4}V${tip - 20}H1V${tip + 4}ZM-9 ${tip - 14}L0 ${tip - 17}L8 ${tip - 20}L5 ${tip - 14.5}L9 ${tip - 9}L0 ${tip - 12}Z`));
    }
    ctx.restore();
  };
  // Far ones, in the mist.
  for (const [x, k, lean, kind] of [[0.3, 0.42, 0.03, 0], [0.335, 0.34, -0.04, 2], [0.665, 0.36, -0.03, 2], [0.7, 0.46, 0.02, 1], [0.735, 0.4, 0.05, 0]] as const) spire(w * x, k, lean, alpha(n.far, 0.95), kind, 0.2);
  // A row of arches walking out into the water on the right.
  ctx.save();
  ctx.translate(w * 0.775, horizon + 6 * u);
  ctx.scale(u, u);
  let d = "M0 8V-66L10 -78H262V8Z";
  for (let i = 0; i < 4; i++) d += `M${14 + i * 62} 10V-32Q${18 + i * 62} -58 ${38 + i * 62} -64Q${58 + i * 62} -58 ${62 + i * 62} -32V10Z`;
  const arcade = new Path2D(d);
  ctx.fillStyle = n.mid;
  ctx.fill(arcade, "evenodd");
  ctx.strokeStyle = alpha(n.rim, 0.3);
  ctx.lineWidth = 1.5;
  ctx.stroke(new Path2D("M1 -65L10 -77H258"));
  ctx.restore();
  spire(w * 0.93, 1.02, -0.045, n.near, 0);
  spire(w * 0.985, 0.8, 0.06, n.near, 1);
  spire(w * 0.865, 0.62, 0.05, n.mid, 2, 0.3);
  // The beacon stands on the roof of what was the harbour chapel.
  const b = s.beacon;
  tower(ctx, n, b.x, horizon - 40 * u, 198 * u, 1);
  ctx.save();
  ctx.translate(b.x, horizon + 6 * u);
  ctx.scale(u, u);
  stood(ctx, n, new Path2D("M-92 6V-26L-52 -62H52L92 -26V6Z"), n.near, 1, 1, 0.45);
  ctx.fillStyle = alpha(n.haze, 0.2);
  ctx.beginPath();
  ctx.arc(0, -24, 13, 0, 7);
  ctx.fill();
  ctx.strokeStyle = n.near;
  ctx.lineWidth = 2;
  ctx.stroke(new Path2D("M-13 -24H13M0 -37V-11M-9 -33L9 -15M9 -33L-9 -15"));
  ctx.restore();
  spire(w * 0.045, 0.86, 0.05, n.near, 0);
  spire(w * 0.085, 0.5, -0.06, n.mid, 2, 0.3);
};

/** Midnight Sound: cliffs close in on both sides, stacks of black rock between them, and the beacon on the last one. */
const sound: Place = (ctx, n, s, w, random, cloud) => {
  const { u, horizon } = s;
  const cliff = (from: number, to: number, tall: number, color: string, seed: number, rim: number) => {
    const p = new Path2D(), top = new Path2D();
    p.moveTo(from, horizon + 4 * u);
    let first = true;
    const step = Math.sign(to - from) * 5 * u;
    for (let x = from; (to - x) * step > 0; x += step) {
      const t = (x - from) / (to - from);
      const shelf = Math.floor(cloud(x / u / 46 + seed, 3) * 9) / 9;
      const y = horizon - tall * u * (1 - t ** 1.7) * (0.45 + 0.95 * shelf);
      p.lineTo(x, y);
      if (first) top.moveTo(x, y);
      else top.lineTo(x, y);
      first = false;
    }
    p.lineTo(to, horizon + 4 * u);
    p.closePath();
    ctx.fillStyle = color;
    ctx.fill(p);
    ctx.save();
    ctx.clip(p);
    ctx.strokeStyle = alpha(n.rim, rim);
    ctx.lineWidth = 3 * u;
    ctx.stroke(top);
    // Water has run down the faces.
    ctx.lineWidth = 1.2 * u;
    for (let i = 0; i < 60; i++) {
      const x = from + (to - from) * random(), y = horizon - tall * u * random() * 0.9;
      ctx.strokeStyle = alpha(n.rim, 0.05 + 0.07 * random());
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (random() - 0.5) * 7 * u, y + (20 + 60 * random()) * u);
      ctx.stroke();
    }
    ctx.restore();
  };
  cliff(-6, w * 0.2, 330, n.near, 11, 0.34);
  cliff(w + 6, w * 0.93, 300, n.mid, 23, 0.26);
  // Stacks of rock the sea has cut loose: shouldered, broken at the top, leaning a little.
  const stack = (x: number, tall: number, wide: number, color: string, rim: number, flat = 0.18) => {
    const l: string[] = [], r: string[] = [], foot = horizon + 5 * u;
    const lean = (cloud(x, 31) - 0.5) * wide * 0.5;
    for (let i = 0; i <= 11; i++) {
      const t = i / 11, girth = wide * (flat + (1 - flat) * t ** 0.8), y = foot - tall * (1 - t);
      const jut = (k: number) => (cloud(i * 2.3 + x * 0.7, k) - 0.5) * wide * 0.3 * (1 - t * 0.6);
      l.push(`${x + lean * (1 - t) - girth / 2 + jut(5)} ${y + (i === 0 ? 5 * u : 0)}`);
      r.unshift(`${x + lean * (1 - t) + girth / 2 + jut(19)} ${y + (i % 2 ? 3 * u : 0)}`);
    }
    stood(ctx, n, new Path2D(`M${[...l, ...r].join("L")}Z`), color, -1, u, rim);
  };
  stack(w * 0.31, 74 * u, 34 * u, alpha(n.far, 0.9), 0.24);
  stack(w * 0.345, 44 * u, 24 * u, alpha(n.far, 0.9), 0.24);
  stack(w * 0.72, 92 * u, 40 * u, n.mid, 0.3);
  stack(w * 0.76, 52 * u, 30 * u, n.mid, 0.3);
  tower(ctx, n, s.beacon.x, horizon - 92 * u, 170 * u, -1, "iron");
  stack(s.beacon.x, 100 * u, 150 * u, n.near, 0.5, 0.5);
  rocks(ctx, n, s.beacon.x, horizon + 6 * u, 96 * u, 34 * u, 24, random, -1);
};

const places: readonly Place[] = [harbour, choir, sound];

/** The sea gives back what stands over it, each row of it a little out of true, darker toward the quay. */
function water(ctx: Ctx, canvas: HTMLCanvasElement, n: Night, s: Spots, w: number, h: number, scale: number, random: () => number, noise: (x: number, y: number) => number) {
  const { horizon, u, moon } = s;
  const top = Math.round(horizon * scale), deep = Math.round(h * scale) - top;
  const above = surface(canvas.width, top);
  above.drawImage(canvas, 0, 0);
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const strip = Math.max(1, Math.round(scale));
  for (let y = 0; y < deep; y += strip) {
    const t = y / deep, from = top - 1 - y * (1.02 + 0.07 * t);
    const sway = (noise(y / scale / (3 + 16 * t), 2.5) - 0.5) * (5 + 62 * t) * u * scale + Math.sin(y / scale / (4 + 20 * t)) * (1 + 7 * t) * u * scale;
    if (from < 0) {
      ctx.fillStyle = n.sky;
      ctx.fillRect(0, top + y, canvas.width, strip);
    } else {
      ctx.drawImage(above.canvas, 0, from, canvas.width, strip, sway - 40 * scale, top + y, canvas.width + 80 * scale, strip);
    }
  }
  ctx.restore();
  const g = ctx.createLinearGradient(0, horizon, 0, h);
  g.addColorStop(0, alpha(n.water, 0.26));
  g.addColorStop(0.25, alpha(n.water, 0.6));
  g.addColorStop(0.5, alpha(n.deep, 0.86));
  g.addColorStop(0.62, alpha(n.deep, 0.94));
  ctx.fillStyle = g;
  ctx.fillRect(0, horizon, w, h - horizon);
  // Where the far water meets the shore it shines.
  const line = ctx.createLinearGradient(0, horizon - 2 * u, 0, horizon + 9 * u);
  line.addColorStop(0, alpha(n.haze, 0));
  line.addColorStop(0.25, alpha(n.haze, 0.34));
  line.addColorStop(1, alpha(n.haze, 0));
  ctx.fillStyle = line;
  ctx.fillRect(0, horizon - 2 * u, w, 11 * u);
  // Ripples everywhere, and the moon's road.
  const dash = (x: number, y: number, long: number, thick: number, color: string, a: number) => {
    ctx.fillStyle = alpha(color, a);
    ctx.beginPath();
    ctx.ellipse(x, y, long / 2, thick / 2, 0, 0, 7);
    ctx.fill();
  };
  for (let i = 0; i < 620; i++) {
    const t = random() ** 1.7, y = horizon + 3 * u + t * (h - horizon);
    dash(random() * w, y, (8 + 90 * t * random() + 14 * random()) * u, (0.7 + 2 * t) * u, random() > 0.45 ? n.haze : n.deep, 0.05 + 0.13 * random());
  }
  for (let i = 0; i < 330; i++) {
    const t = random() ** 1.35, y = horizon + 2 * u + t * (h - horizon) * 0.92;
    const spread = (moon.r * (0.5 + 2.6 * t)) * (random() + random() + random() - 1.5);
    dash(moon.x + spread, y, (6 + 44 * t * random()) * u, (1 + 2.6 * t) * u, n.moon, (0.5 * (1 - t * 0.75) * random()) * clamp(1.15 - Math.abs(spread) / (moon.r * (0.8 + 2.2 * t))));
  }
}

/** The quay in front, in shadow: what the page's things stand on. Its near half is all but black, so words read on it. */
function quay(ctx: Ctx, n: Night, s: Spots, act: number, w: number, h: number, random: () => number, cloud: (x: number, y: number) => number) {
  const { u, quay: q } = s;
  const back = (x: number): number => {
    const off = Math.abs(x / w - 0.5) * 2;
    if (act === 1) return q - 34 * u;
    if (act === 2) return q - 34 * u - Math.floor(clamp((off - 0.62) / 0.3) * 3) * 11 * u;
    return q - 34 * u - clamp((off - 0.5) / 0.5) ** 2 * 60 * u * (0.5 + cloud(x / u / 60, 2)) - cloud(x / u / 22, 6) * 5 * u;
  };
  const top = new Path2D(`M0 ${back(0)}`);
  for (let x = 3; x <= w; x += 3) top.lineTo(x, back(x));
  const ground = new Path2D(top);
  ground.lineTo(w, h);
  ground.lineTo(0, h);
  ground.closePath();
  const g = ctx.createLinearGradient(0, q - 40 * u, 0, h);
  g.addColorStop(0, n.near);
  g.addColorStop(0.3, n.deep);
  g.addColorStop(1, n.zenith);
  ctx.fillStyle = g;
  ctx.fill(ground);
  ctx.save();
  ctx.clip(ground);
  // What it is made of: laid stone, a drowned stair, broken shale.
  const seam = alpha(n.zenith, 0.75), face = alpha(n.rim, 0.07);
  if (act === 3) {
    for (let i = 0; i < 260; i++) {
      const x = random() * w, t = random(), y = back(x) + 8 * u + t * (h - q + 30 * u), r = (9 + 30 * t) * u;
      ctx.fillStyle = random() > 0.5 ? alpha(n.zenith, 0.5) : alpha(n.rim, 0.035);
      ctx.beginPath();
      ctx.moveTo(x - r, y);
      ctx.lineTo(x - r * 0.3, y - r * 0.3);
      ctx.lineTo(x + r * 0.8, y - r * 0.18);
      ctx.lineTo(x + r, y + r * 0.12);
      ctx.fill();
    }
  } else {
    // Courses widening toward you, joints aimed at the page's middle.
    let y = q - 34 * u, tall = act === 1 ? 14 : 20;
    const mid = w / 2;
    for (let row = 0; y < h; row++) {
      ctx.fillStyle = seam;
      ctx.fillRect(0, y, w, (1 + row * 0.5) * u);
      ctx.fillStyle = face;
      ctx.fillRect(0, y + (1 + row * 0.5) * u, w, 1.3 * u);
      const next = y + tall * u, wide = (act === 1 ? 74 : 150) * (1 + row * 0.42) * u;
      for (let k = -Math.ceil(mid / wide) - 1; k <= Math.ceil(mid / wide) + 1; k++) {
        const x = mid + (k + (row % 2) * 0.5) * wide + (random() - 0.5) * 10 * u;
        ctx.strokeStyle = seam;
        ctx.lineWidth = (1 + row * 0.4) * u;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + (x - mid) * 0.035, next);
        ctx.stroke();
        if (random() > 0.55) {
          ctx.fillStyle = alpha(random() > 0.5 ? n.rim : n.zenith, 0.045);
          ctx.fillRect(x, y, wide, tall * u);
        }
      }
      y = next;
      tall *= 1.42;
    }
  }
  ctx.strokeStyle = alpha(n.rim, 0.62);
  ctx.lineWidth = 2.4 * u;
  ctx.stroke(top);
  ctx.strokeStyle = alpha(n.rim, 0.16);
  ctx.lineWidth = 9 * u;
  ctx.stroke(top);
  ctx.restore();
}
