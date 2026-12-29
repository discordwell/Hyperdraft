/** The place: a stone wall with windows cut in it, a whitened table before it, and the kiln. Everything is painted once,
 *  in units of the layout, and laid under the board. */
import { Cartoon, cut, poly, ramp, type Colour, type Fill } from '../glass/draw';
import { NOISE, canvas, clamp, glaze, hash, inside, noise, smooth, type Glass, type Sheet } from '../glass/glaze';

export interface Opening {
  x: number;
  y: number;
  w: number;
  h: number;
  frame: 'arch' | 'rect';
  rise?: number;
  /** How deep the stone round it is cut; 1 for a window. */
  lip?: number;
}

/** The colours of the stone and of the table as a whole, and how much of the paintings' own life they keep. */
const STONE = [214, 190, 158], OAK = [206, 180, 142], KEEPS = { wall: 0.6, table: 0.85 };

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const fbm = (x: number, y: number) => noise(x, y) * 0.5 + noise(x * 2.1 + 7, y * 2.1 + 3) * 0.3 + noise(x * 4.3 + 1, y * 4.3 + 9) * 0.2;
const grain = (x: number, y: number) => NOISE[(x * 13 + y * 557) & 65535];
/** The moulding round an opening: how high the stone stands at a distance from the edge. */
const moulding = (d: number) =>
  d < 0 ? 0 : d < 15 ? 3 + d * 0.85 : d < 18 ? 13.4 : d < 31 ? 14 + Math.sqrt(Math.max(0, 42 - (d - 24.5) ** 2)) * 0.9 : 15.5;

/** A painting as a ground to carve in: how much each place of it is lighter or darker, and redder or bluer, than the whole of it. `wide` by `high` places of it are
 * asked for, at `scale` of its own size at most: seen larger than it is, it would show how it was made. */
function groundOf(art: ImageBitmap | null, wide: number, high: number, scale: number, from = 0): { at: Uint8ClampedArray; mean: [number, number, number] } | null {
  if (!art || high < 1) return null;
  const [sheet, x] = canvas(wide, high), across = Math.min(art.width, wide / scale), down = Math.min(art.height, high / scale);
  x.imageSmoothingQuality = 'high';
  x.drawImage(art, (art.width - across) / 2, Math.min(from * art.height, art.height - down), across, down, 0, 0, sheet.width, sheet.height);
  const at = x.getImageData(0, 0, sheet.width, sheet.height).data, mean: [number, number, number] = [0, 0, 0];
  let n = 0;
  for (let q = 0; q < at.length; q += 4 * 97, n++) for (const c of [0, 1, 2]) mean[c] += at[q + c];
  return { at, mean: mean.map((sum) => sum / n) as [number, number, number] };
}

/** The wall with its openings, and from `table` down the board they work on. `u` is 1 at a desk, less on a phone. It is more than a
 *  million places, and a door waits for it: what holds for a whole row, a course or a stone is worked out once for that. */
export function carve(W: number, H: number, openings: Opening[], table: number, u: number, stones: ImageBitmap | null = null, boards: ImageBitmap | null = null): Sheet {
  // The windows are the picture, and the room is what holds them: of the paintings' own colour it keeps a part.
  const wall = groundOf(stones, W, Math.ceil(table), 1.125 * u), top = groundOf(boards, W, H - Math.floor(table), 0.41 * u, 0.5), first = Math.floor(table);
  const [sheet, brush] = canvas(W, H), image = brush.createImageData(W, H), out = image.data;
  const away = new Float32Array(W * H).fill(999), whose = new Uint8Array(W * H), reach = 60;
  openings.forEach((o, i) => {
    const depth = inside[o.frame](o.w, o.h, o.rise ?? 0), lip = o.lip ?? 1;
    for (let y = Math.max(0, Math.floor(o.y - reach)); y < Math.min(H, o.y + o.h + reach); y++) {
      for (let x = Math.max(0, Math.floor(o.x - reach)); x < Math.min(W, o.x + o.w + reach); x++) {
        const d = -depth(x + 0.5 - o.x, y + 0.5 - o.y) / lip, p = y * W + x;
        if (d < away[p]) {
          away[p] = d;
          whose[p] = i;
        }
      }
    }
  });
  const height = new Float32Array(W * H), course = 58 * u, plank = 71 * u;
  for (let p = 0; p < height.length; p++) height[p] = moulding(away[p] / u) * u;
  const round = openings.map((o) => { // the stones of an arch stand round its centre
    const rise = o.rise ?? 0, low = rise < o.w * 0.5, r = (o.w * o.w / 4 + rise * rise) / (2 * rise);
    return { to: o.frame === 'arch' ? o.y + rise + 4 : -1, cx: o.x + o.w / 2, cy: low ? o.y + r : o.y + rise, per: low ? (Math.round(o.w / (54 * u)) / o.w) * r : 14 / Math.PI };
  });
  const middle = Float64Array.from({ length: W }, (_, x) => ((x / W - 0.5) * 1.7) ** 2), sides = Float64Array.from({ length: W }, (_, x) => 1 - 0.18 * smooth(0.3, 1, Math.abs(x / W - 0.5) * 2));
  for (let y = 0, p = 0; y < H; y++) {
    if (y < table) {
      const row = Math.floor((y + 26) / course), long = (118 + hash(row) * 60) * u, off = hash(row * 7) * long, jy = y + 26 - row * course, flat = Math.min(jy, course - jy);
      const down = ((y / H - 0.42) * 1.25) ** 2, low = 1 - 0.28 * smooth(table - 40 * u, table, y);
      let col = NaN, stone = 0;
      for (let x = 0; x < W; x++, p++) {
        const q = p * 4, n = fbm(x * 0.021, y * 0.021), fine = grain(x, y), d = away[p] / u;
        // Which block of stone, and how near its joint.
        const c = Math.floor((x + off) / long), jx = x + off - c * long;
        if (c !== col) {
          col = c;
          stone = hash(col * 131 + row * 17);
        }
        let block = stone, joint = Math.min(jx, long - jx, flat);
        if (d < 46 && y < round[whose[p]].to) {
          const { cx, cy, per } = round[whose[p]], far = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2), t = Math.atan2(y - cy, x - cx) * per, f = t - Math.floor(t);
          block = hash(Math.floor(t) * 91 + whose[p]);
          joint = (Math.min(f, 1 - f) / per) * far;
          if (d > 44) joint = Math.min(joint, (46 - d) * u * 0.7);
        }
        // Lit from the upper left.
        const rough = ((fine - 0.5) * 0.12 + (n - 0.5) * 0.3) * 0.3;
        const nx = -(x ? height[p] - height[p - 1] : 0) * 0.8 + rough, ny = -(y ? height[p] - height[p - W] : 0) * 0.8 + rough;
        const k = 1 / Math.sqrt(nx * nx + ny * ny + 1);
        const bare = wall ? smooth(30, 33, d) : 0; // the mouldings are cut out of plain stone
        let light = (0.6 + 0.44 * (nx * -0.5 + ny * -0.62) * k + 0.24 * k) * (0.86 + n * 0.26 + (block - 0.5) * 0.075 * (1 - bare) + (fine - 0.5) * 0.05);
        if (joint < 1.7 * u && d > 31 && !wall) light *= 0.74 + (joint * 0.14) / u;
        if (d > 15 && d < 19) light *= 0.72;
        light *= (1 - 0.3 * smooth(0.35, 1, Math.sqrt(middle[x] + down))) * low;
        for (let c = 0; c < 3; c++) out[q + c] = STONE[c] * light * (wall ? 1 + (wall.at[q + c] / wall.mean[c] - 1) * KEEPS.wall * bare : 1) + (c === 2 ? 14 : 6);
        out[q + 3] = 255;
      }
      continue;
    }
    // Whitened oak, drawn on and wiped for years.
    if (top) {
      const shade = 1 - 0.45 * Math.exp(-(y - table) / (16 * u));
      for (let x = 0; x < W; x++, p++) {
        const q = p * 4, g = ((y - first) * W + x) * 4, light = shade * sides[x];
        for (let c = 0; c < 3; c++) out[q + c] = OAK[c] * light * (1 + (top.at[g + c] / top.mean[c] - 1) * KEEPS.table);
        out[q + 3] = 255;
      }
      continue;
    }
    const t = y - table, row = Math.floor(t / plank), jy = t - row * plank, wood = 0.8 + (hash(row * 5) - 0.5) * 0.06, shade = 1 - 0.45 * Math.exp(-t / (16 * u)), seam = row && jy < 1.6 ? 0.62 : row && jy < 3.4 ? 1.07 : 1;
    for (let x = 0; x < W; x++, p++) {
      const q = p * 4, n = fbm(x * 0.021, y * 0.021), bend = noise(x * 0.006 + row * 9, row) * 9;
      const vein = noise(x * 0.01 + row * 31, (y + bend) * 0.34) * 0.45 + noise(x * 0.035 + row * 17, (y + bend) * 0.95) * 0.55;
      const worn = smooth(0.5, 0.86, fbm(x * 0.012 + 40, y * 0.05 + row * 3)) * 0.42 + smooth(0.6, 0.86, vein) * 0.5;
      const light = (wood + vein * 0.12 + n * 0.08) * shade * sides[x] * seam;
      out[q] = mix(216, 184, worn) * light;
      out[q + 1] = mix(205, 156, worn) * light;
      out[q + 2] = mix(184, 118, worn) * light;
      out[q + 3] = 255;
    }
  }
  brush.putImageData(image, 0, 0);
  return sheet;
}

/** Half of the great window: small panes of plain glass with a land painted across them. Theirs is a winter sky over
 *  mountains, yours a field in the morning. */
export function field(w: number, h: number, k: number, whose: 'you' | 'foe', rise: number, pane: number, scene: ImageBitmap | null = null, from = 0.33): Glass {
  const mine = whose === 'you';
  if (scene) return country(scene, from, w, h, k, mine, rise, pane);
  const ridge = (u: number) => (mine ? 0.42 + 0.12 * Math.sin(u * 3.1 + 0.6) + 0.05 * Math.sin(u * 9 + 2)
    : 0.78 - 0.34 * Math.max(0, 1 - Math.abs(u - 0.74) * 3.4) - 0.24 * Math.max(0, 1 - Math.abs(u - 0.28) * 4) + 0.03 * Math.sin(u * 31));
  const [sky, land]: Colour[][] = mine
    ? [['#fdf1cf', '#fbe6b4', '#f7d898'], ['#efc680', '#e6b369', '#d99e55']]
    : [['#7fb0dc', '#a9cbe6', '#cfe4ef'], ['#5b7fb6', '#4a689f', '#3b5288']];
  const at: Fill = (x, y) => {
    const v = y / h, edge = ridge(x / w);
    return v > edge ? ramp(land, (v - edge) / (1 - edge)) : ramp(sky, v / edge);
  };
  const tall = pane * 1.28, art = new Cartoon(w, h, { c: at, cut: cut.quarry(pane, tall), v: 0.05, sun: mine ? [w * 0.12, h * 0.6] : [w * 0.88, h * 0.3] });
  for (let r = 0; r < h / tall; r++) { // a small sprig painted on some of them
    for (let c = 0; c < w / pane; c++) {
      if (hash(c * 131 + r * 17 + (mine ? 0 : 5)) > 0.4) continue;
      const x = (c + 0.5) * pane, y = (r + 0.5) * tall, s = pane / 58;
      art.p(mine
        ? `M${x} ${y + 15 * s}L${x} ${y - 13 * s}M${x} ${y + 4 * s}C${x - 11 * s} ${y + 2 * s} ${x - 12 * s} ${y - 7 * s} ${x - 9 * s} ${y - 11 * s}M${x} ${y + 4 * s}C${x + 11 * s} ${y + 2 * s} ${x + 12 * s} ${y - 7 * s} ${x + 9 * s} ${y - 11 * s}`
        : `M${x} ${y - 12 * s}L${x} ${y + 12 * s}M${x - 10 * s} ${y - 6 * s}L${x + 10 * s} ${y + 6 * s}M${x - 10 * s} ${y + 6 * s}L${x + 10 * s} ${y - 6 * s}`,
      1.6 * s, 0.3, mine ? '#6b4a22' : '#1d3a6e');
    }
  }
  return glaze(art, w * k, h * k, {
    frame: rise ? 'arch' : 'rect', rise: rise * k, came: 4, lead: 0.85, fillet: pane / 6, unit: (pane / 52) * k,
    bead: mine ? '#d9992f' : '#2f62b8', filletColor: mine ? '#ffe9b4' : '#d8eaf6', seed: 3,
  });
}

/** The same window with a landscape painted on its panes: a strip of it, which begins `from` its height, pale enough for whoever stands before it, in the light of its side. */
function country(scene: ImageBitmap, from: number, w: number, h: number, k: number, mine: boolean, rise: number, pane: number): Glass {
  const tall = pane * 1.28, high = Math.min(scene.height, (scene.width * h) / w), [strip, x] = canvas(w * k, h * k);
  x.imageSmoothingQuality = 'high';
  x.drawImage(scene, 0, Math.min(scene.height * from, scene.height - high), scene.width, high, 0, 0, strip.width, strip.height);
  // The light of its side comes through it: yours is the sun's, theirs the moon's.
  x.globalCompositeOperation = 'soft-light';
  x.fillStyle = mine ? '#ffd98a' : '#8fb8f0';
  x.globalAlpha = mine ? 0.3 : 0.6;
  x.fillRect(0, 0, strip.width, strip.height);
  x.globalCompositeOperation = 'source-over';
  x.fillStyle = mine ? '#fff3d2' : '#c9dcf4';
  x.globalAlpha = mine ? 0.1 : 0.16;
  x.fillRect(0, 0, strip.width, strip.height);
  const art = new Cartoon(w, h, { c: mine ? '#fbe6b4' : '#a9cbe6', cut: cut.quarry(pane, tall), v: 0.24, sun: mine ? [w * 0.12, h * 0.6] : [w * 0.88, h * 0.3] });
  art.picture = { image: strip, d: `M0 0L${w} 0L${w} ${h}L0 ${h}Z`, a: 0.88 }; // each pane is a glass of its own
  return glaze(art, w * k, h * k, {
    frame: rise ? 'arch' : 'rect', rise: rise * k, came: 4, lead: 0.98, fillet: pane / 6, unit: (pane / 52) * k,
    bead: mine ? '#d9992f' : '#2f62b8', filletColor: mine ? '#ffe9b4' : '#d8eaf6', seed: 3,
  });
}

/** The trough a hearth's stones stand in, with an empty bed for each. `beds` are their middles. */
export function trough(w: number, h: number, k: number, beds: [number, number][], [bw, bh]: [number, number], whose: 'you' | 'foe'): Glass {
  const art = new Cartoon(w, h, { c: whose === 'you' ? '#7b6a55' : '#53607a', v: 0.07, sun: [w / 2, h / 2] });
  for (const [x, y] of beds) {
    art.s(poly([x, y - bh / 2], [x + bw / 2, y], [x, y + bh / 2], [x - bw / 2, y]), whose === 'you' ? '#3a3130' : '#283046', { v: 0.05 });
  }
  return glaze(art, w * k, h * k, { came: 3, lead: 1.1, unit: (bh / 72) * k });
}

export interface Kiln {
  on: Sheet;
  mouth: { x: number; y: number; w: number; h: number };
}
/** A brick beehive with a mouth, half limed. */
export function kiln(w: number, h: number, k: number): Kiln {
  const [on, brush] = canvas(w * k, h * k), image = brush.createImageData(on.width, on.height), out = image.data;
  const W = w * k, H = h * k, u = W / 300, body = inside.arch(W, H + 40 * u, W * 0.6);
  const mw = W * 0.52, mh = H * 0.44, mx = (W - mw) / 2, my = H - mh - 40 * u, mouth = inside.arch(mw, mh, mw * 0.56);
  const cx = W / 2, cy = my + mw * 0.56;
  for (let y = 0, p = 0; y < on.height; y++) {
    for (let x = 0; x < on.width; x++, p += 4) {
      const e = body(x + 0.5, y + 0.5), m = mouth(x + 0.5 - mx, y + 0.5 - my), d = -m / u;
      if (e < -1 || m > 1) continue;
      let brick: number, joint: number;
      if (d < 40 && y < cy + 2) { // two rings of bricks round the mouth
        const ring = d < 21 ? 0 : 1, a = (Math.atan2(y - cy, x - cx) / Math.PI + 1) * 15 + ring * 0.5, f = a - Math.floor(a);
        brick = Math.floor(a) + ring * 50;
        joint = Math.min((Math.min(f, 1 - f) * Math.hypot(x - cx, y - cy) * Math.PI) / 15 / u, Math.abs(d - 21), Math.abs(d - 41));
      } else {
        const row = Math.floor(y / u / 19), a = x / u / 44 + (row & 1) * 0.5, f = a - Math.floor(a), g = y / u - row * 19;
        brick = Math.floor(a) * 31 + row * 7 + 200;
        joint = Math.min(Math.min(f, 1 - f) * 44, g, 19 - g);
      }
      const n = fbm((x / u) * 0.03, (y / u) * 0.03), lime = smooth(0.47, 0.66, fbm((x / u) * 0.016 + 7, (y / u) * 0.02 + 3) + (grain(x, y) - 0.5) * 0.05);
      const round = clamp(e / (74 * u)), nz = Math.sqrt(1 - (1 - round) ** 2), tone = 0.84 + hash(brick) * 0.32;
      let light = (0.36 + 0.62 * nz + (x < cx ? 1 : -1) * (1 - nz) * 0.16 - (y / H - 0.5) * 0.12) * (0.86 + n * 0.26);
      if (joint < 1.5) light *= 0.68;
      const warm = Math.exp(-Math.max(0, d) / 34) * 0.85;
      out[p] = mix(183 * tone, 224, lime) * light * (1 + warm * 0.9) + warm * 46;
      out[p + 1] = mix(100 * tone, 206, lime) * light * (1 + warm * 0.42) + warm * 14;
      out[p + 2] = mix(76 * tone, 184, lime) * light * (1 - warm * 0.1);
      out[p + 3] = 255 * clamp(e + 0.5) * clamp(0.5 - m);
    }
  }
  brush.putImageData(image, 0, 0);
  return { on, mouth: { x: mx / W, y: my / H, w: mw / W, h: mh / H } };
}
