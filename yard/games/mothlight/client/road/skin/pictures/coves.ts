// The coves of the last two acts, each seen from a place of its own: a flooded chapel, from under its roof, and a hole in
// a black cliff, from far out on the water. The first act's is in stands.ts. Where Pip's lantern is at night, and where he
// is by day, asleep.ts knows too; where the hole is, cove.tsx.

import type { P } from "./kit.ts";
import { FLAME, H, Paint, W, curve, f, line, nights } from "./kit.ts";
import { blob, boat } from "./places.ts";

const DEG = Math.PI / 180;
const mid = (a: P, b: P, t = 0.5): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** Points of a thing's own, laid on the page: its middle at (x, y), turned by so many degrees. */
const laid = (x: number, y: number, turn: number, k = 1) => (px: number, py: number): P => [x + k * (px * Math.cos(turn * DEG) - py * Math.sin(turn * DEG)), y + k * (px * Math.sin(turn * DEG) + py * Math.cos(turn * DEG))];
const ring = (at: P, r: number, n = 40, ry = r): P[] => Array.from({ length: n }, (_, i): P => [at[0] + Math.cos((i / n) * 2 * Math.PI) * r, at[1] + Math.sin((i / n) * 2 * Math.PI) * ry]);

/** The point of the chapel's floor that is straight under the eye. What stands up from the floor leans away from it. */
const UNDER: P = [864, 650];
/** Where a thing over the floor's point `p` is seen, `h` of the way up to the eye. */
const up = (p: P, h: number): P => [UNDER[0] + (p[0] - UNDER[0]) / (1 - h), UNDER[1] + (p[1] - UNDER[1]) / (1 - h)];
const lifted = (points: readonly P[], h: number): P[] => points.map((p) => up(p, h));

/** The cove of Act 2: a drowned chapel seen from under its roof. The bed, the lamp and the bench each stand on a warm island of its floor. */
export function chapel(): string {
  const p = new Paint(nights[1], 250, 112), n = p.night, WALL = 250, LAMP: P = [862, 392], hot = { x: 862, y: 420, r: 640 };
  p.moon = [668, 110];
  const box = (points: readonly P[]) => line(points, true);
  /** A thing with straight sides, from its foot to its top: the sides we see, and then its top. */
  const block = (foot: readonly P[], h0: number, h1: number, top: readonly [string, string], side: readonly [string, string], o: { more?: string; warm?: number; glow?: typeof hot } = {}): string => {
    const a = lifted(foot, h0), b = lifted(foot, h1), light = o.glow ?? hot, all: string[] = [];
    foot.forEach((_, i) => {
      const j = (i + 1) % foot.length, m = mid(a[i]!, a[j]!), out: P = [a[j]![1] - a[i]![1], a[i]![0] - a[j]![0]];
      // Only the sides that look toward the point under the eye are seen.
      if (out[0] * (UNDER[0] - m[0]) + out[1] * (UNDER[1] - m[1]) <= 0) return;
      const d = Math.hypot(light.x - m[0], light.y - m[1]), toward = Math.max(0, (out[0] * (light.x - m[0]) + out[1] * (light.y - m[1])) / (Math.hypot(...out) * d || 1)), k = toward * Math.max(0, 1 - d / light.r) * (o.warm ?? 1);
      const quad = box([a[i]!, a[j]!, b[j]!, b[i]!]);
      all.push(`<path d="${quad}" fill="${side[0]}"/><path d="${quad}" fill="${FLAME.edge}" opacity="${(0.75 * k).toFixed(2)}"/><path d="${quad}" fill="${p.lin([[0, side[1], 0], [1, side[1], 0.8]])}"/>`);
    });
    const d = box(b);
    return all.join("") + p.solid(d, top, { hot: light, edge: [light.x > b[0]![0] ? -2 : 2, 2], cool: [0, 2], coolA: 0.3, ...(o.more === undefined ? {} : { more: o.more }) });
  };

  // ---- the floor, under a hand's depth of water
  p.add(`<rect width="${W}" height="${H}" fill="${n.deep}"/>`);
  let slabs = "", joints = "";
  for (let y = WALL, r = 0; y < H; y += 66, r++) for (let x = -60 + (r % 2) * 62; x < W; x += 124) {
    if (x + 124 > 746 && x < 978) continue;
    slabs += `<path d="${box([[x + 2, y + 2], [x + 122, y + 2], [x + 122, y + 64], [x + 2, y + 64]])}" fill="${[n.far, n.mid, n.mid][Math.floor(p.roll() * 3)]}" opacity="${f(p.between(0.4, 0.8))}"/>`;
    if (p.roll() < 0.16) joints += `M${f(x + p.between(10, 60))} ${y}l${f(p.between(-10, 30))} ${f(p.between(20, 34))}l${f(p.between(-20, 20))} 32`;
  }
  // The way up the middle of it, laid in squares set on their corners.
  for (let y = WALL - 30; y < H; y += 58) for (const [i, x] of [-87, -29, 29, 87].entries()) slabs += `<path d="${box([[864 + x, y], [864 + x + 29, y + 29], [864 + x, y + 58], [864 + x - 29, y + 29]])}" fill="${(i + Math.round(y / 58)) % 2 === 0 ? n.low : n.mid}" opacity="${f(p.between(0.45, 0.8))}"/>`;
  p.add(`<g filter="${p.drowned(9)}">${slabs}<path d="M748 ${WALL}V${H}M980 ${WALL}V${H}" stroke="${n.low}" stroke-width="7" opacity=".7"/><path d="${joints}" stroke="${n.deep}" stroke-width="3" fill="none"/></g>`);
  p.add(`<rect width="${W}" height="${H}" fill="${n.water}" opacity=".5"/>`, `<ellipse cx="864" cy="${WALL}" rx="900" ry="400" fill="${p.rad([[0, n.haze, 0.42], [0.4, n.low, 0.26], [1, n.low, 0]])}"/>`);
  // The water itself: a net of light on it, cold under the windows and warm round the lamp.
  p.add(p.dappled(p.rad([[0, FLAME.glow, 0.8], [0.26, FLAME.glow, 0.62], [0.44, n.rim, 0.4], [0.7, n.rim, 0.2], [1, n.rim, 0]]), 1, [864, 470, 860, 440]));

  // ---- the end wall, its three windows, and the moon in them
  const TALL = 0.4, wall = box([[-900, 0], [W + 900, 0], [W + 900, WALL], [-900, WALL]]);
  let courses = "";
  for (let i = 0; i < 12; i++) {
    const h = (i / 12) * TALL, y = up([0, WALL], h)[1];
    courses += `M0 ${f(y)}H${W}`;
    for (let x = -60 + (i % 2) * 46; x < W + 60; x += 92) { const a = up([x, WALL], h), b = up([x, WALL], h + TALL / 12); courses += `M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}`; }
  }
  p.add(`<path d="${wall}" fill="${p.lin([[0, n.near], [0.6, n.mid], [1, n.far]])}"/><path d="${courses}" stroke="${n.deep}" stroke-width="2.4" stroke-opacity=".55" fill="none"/><path d="${courses}" stroke="${n.rim}" stroke-width="1" stroke-opacity=".12" fill="none" transform="translate(1.5 1.5)"/>`);
  const lancet = (x: number, w: number, h0: number, h1: number, top: number): P[] => {
    const out: P[] = [];
    // Two arcs that meet in a point, each about the other's foot.
    for (const [side, i] of [...[0, 1, 2, 3, 4, 5, 6].map((i) => [-1, i] as const), ...[5, 4, 3, 2, 1, 0].map((i) => [1, i] as const)]) out.push(up([x + side * w * (2 * Math.cos(i * 10 * DEG) - 1), WALL], h1 + ((top - h1) * Math.sin(i * 10 * DEG)) / Math.sin(60 * DEG)));
    return [up([x - w, WALL], h0), ...out, up([x + w, WALL], h0)];
  };
  for (const [x, w, top] of [[708, 42, 0.335], [864, 50, 0.365], [1020, 42, 0.335]] as const) {
    const h0 = 0.07, h1 = top - 0.1, glass = box(lancet(x, w, h0, h1, top)), rim = box(lancet(x, w + 13, h0 - 0.02, h1, top + 0.016));
    let lead = "";
    for (let i = 1; i < 7; i++) { const h = h0 + ((top - h0) * i) / 7; lead += line([up([x - w, WALL], h), up([x + w, WALL], h)]); }
    const bar = line([up([x, WALL], h0), up([x, WALL], top)]);
    p.add(p.solid(rim, [n.mid, n.far], { cool: [0, -3], coolA: 0.5 }), `<path d="${glass}" fill="${p.lin([[0, n.sky], [0.3, n.low], [0.7, n.haze], [1, "#c9d6ff"]])}"/>`);
    p.add(`<g clip-path="${p.clip(glass)}">${x < 800 ? `<circle cx="668" cy="110" r="84" fill="${p.rad([[0, n.moon, 0.9], [0.4, n.moon, 0.42], [1, n.moon, 0]])}"/><circle cx="668" cy="110" r="24" fill="#fbfdff"/>` : ""}<path d="${lead}" stroke="${n.near}" stroke-width="3" fill="none"/><path d="${bar}" stroke="${n.near}" stroke-width="7"/><path d="${glass}" fill="none" stroke="${n.deep}" stroke-width="9" stroke-opacity=".6"/></g>`);
    // Its light comes down, and lies on the water.
    p.add(`<path d="${line([up([x - w, WALL], top - 0.03), up([x + w, WALL], top - 0.03), [x + w * 2 + (x - 864) * 1.5, 700], [x - w * 2 + (x - 864) * 1.5, 700]], true)}" fill="${p.lin([[0, n.moon, 0.2], [0.5, n.haze, 0.1], [1, n.haze, 0]], [0, 1], [0, 60, 0, 700])}" filter="${p.soft(7)}"/>`);
    p.glitter(864 + (x - 864) * 0.94, 96, 92, n.moon, 0.8, WALL + 3);
  }
  p.add(`<path d="M0 ${WALL}H${W}" stroke="${n.rim}" stroke-width="2" stroke-opacity=".5"/><rect y="${WALL}" width="${W}" height="26" fill="${p.lin([[0, n.deep, 0.6], [1, n.deep, 0]])}"/>`);

  // The pillars, and the dark they throw.
  for (const [x, y, r, moonward] of [[470, 268, 34, 1], [1258, 268, 34, -1], [84, 392, 40, 1], [1644, 392, 40, -1]] as const) {
    const top = up([x, y], 0.62), foot = up([x, y], 0.012), d = Math.hypot(top[0] - x, top[1] - y), across: P = [-(top[1] - y) / d, (top[0] - x) / d], wide = 1 / (1 - 0.62);
    const side = (at: P, k: number, s: number): P => [at[0] + across[0] * r * k * s, at[1] + across[1] * r * k * s];
    p.add(`<path d="${curve(ring([x + (864 - x) * -0.03, y + 16], r * 2.1, 14, r * 1.7), true)}" fill="${n.deep}" opacity=".6" filter="${p.soft(9)}"/>`);
    p.add(p.solid(curve(ring([x, y], r * 1.62, 8), true), [n.far, n.mid], { cool: [0, 3], coolA: 0.5 }), p.solid(curve(ring(up([x, y], 0.012), r * 1.36, 20), true), [n.far, n.mid], { cool: [0, 3], coolA: 0.6 }));
    for (const s of [-0.78, 0.78, 0]) {
      const b = side(foot, 1, s), t = side(top, wide, s), k = s === 0 ? 0.62 : 0.4, [a0, a1] = [side(b, 1, -k), side(b, 1, k)];
      const shaft = `M${f(a0[0])} ${f(a0[1])}A${f(r * k)} ${f(r * k)} 0 0 0 ${f(a1[0])} ${f(a1[1])}L${line([side(t, wide, k), side(t, wide, -k)]).slice(1)}Z`;
      p.add(`<path d="${shaft}" fill="${p.lin([[0, n.near], [0.3, n.far], [0.6, n.mid], [1, n.deep]], [0, 1], moonward > 0 ? [a0[0], a0[1], a1[0], a1[1]] : [a1[0], a1[1], a0[0], a0[1]])}"/>`);
    }
  }

  // Toward the edges the dark is deeper; and what lives in the water keeps to it.
  p.add(`<rect y="${WALL}" width="${W}" height="${H - WALL}" fill="${p.lin([[0, n.deep, 0], [0.5, n.deep, 0.12], [1, n.deep, 0.75]])}"/><rect width="${W}" height="${H}" fill="${p.lin([[0, n.deep, 0.75], [0.16, n.deep, 0.1], [0.84, n.deep, 0.1], [1, n.deep, 0.75]], [1, 0])}"/>`);
  for (const [x, y, turn, long] of [[650, 676, -34, 52], [700, 700, -20, 40], [1070, 268, 24, 40], [1082, 676, 212, 48]] as const) {
    const q = laid(x, y, turn, long / 50), body = curve([q(-22, 0), q(-10, -6), q(8, -8), q(24, -3), q(28, 0), q(24, 3), q(8, 7), q(-10, 5)], true), tail = box([q(-20, 0), q(-36, -9), q(-31, 0), q(-36, 8)]);
    p.add(`<g transform="translate(9 13)" fill="${n.deep}" opacity=".6" filter="${p.soft(3)}"><path d="${body}${tail}"/></g><path d="${tail}${box([q(6, -7), q(-2, -15), q(-4, -6)])}${box([q(6, 7), q(-2, 14), q(-4, 5)])}" fill="${n.haze}" opacity=".5"/><path d="${body}" fill="${n.haze}" opacity=".85"/><path d="${curve([q(-18, -1), q(0, -4), q(22, -1)])}" stroke="${n.moon}" stroke-width="2" stroke-opacity=".6" fill="none"/>`);
  }
  // What is left of the pews.
  p.add('<g opacity=".5">');
  for (const [x, y, turn, long] of [[380, 700, 2, 560], [1330, 706, -3, 540], [330, 822, -2, 600], [1380, 830, 2, 560]] as const) {
    const q = laid(x, y, turn);
    p.add(`<path d="${box([q(-long / 2, 20), q(long / 2, 20), q(long / 2, 46), q(-long / 2, 46)])}" fill="${n.deep}" opacity=".7" filter="${p.soft(6)}"/>`, block([q(-long / 2, -12), q(long / 2, -12), q(long / 2, 14), q(-long / 2, 14)], 0, 0.03, [n.far, n.mid], [n.near, n.deep], { warm: 0.4 }), block([q(-long / 2, 14), q(long / 2, 14), q(long / 2, 22), q(-long / 2, 22)], 0.03, 0.065, [n.far, n.mid], [n.far, n.near], { warm: 0.5 }));
  }
  p.add("</g>");

  // ---- the three islands
  /** A piece of the floor that stands out of the water: worn slabs with a broken edge, warm on top. */
  const island = (edge: readonly P[], h: number, marks: string): string => {
    const low = box(edge), wet = curve(edge.map((q): P => mid(q, [edge.reduce((a, b) => a + b[0], 0) / edge.length, edge.reduce((a, b) => a + b[1], 0) / edge.length], -0.05)), true);
    return `<path d="${low}" fill="${n.deep}" stroke="${n.deep}" stroke-width="26" stroke-linejoin="round" opacity=".7" filter="${p.soft(9)}"/><path d="${wet}" fill="none" stroke="${FLAME.edge}" stroke-width="2.5" stroke-dasharray="46 22 90 34 20 40" stroke-opacity=".5"/><path d="${wet}" fill="none" stroke="${n.rim}" stroke-width="1.6" stroke-dasharray="30 60 70 44" stroke-opacity=".5" transform="translate(-3 5)"/>` +
      block(edge, 0, h, ["#927a72", "#5b4a5e"], ["#4a3a4c", n.deep], { more: marks });
  };
  /** The joints between an island's slabs, and each slab's own tone. */
  const laying = (x0: number, y0: number, x1: number, y1: number, h: number): string => {
    let out = "";
    for (let y = y0, r = 0; y < y1; y += 74, r++) for (let x = x0 - (r % 2) * 58; x < x1; x += 116) {
      const q = lifted([[x, y], [x + 116, y], [x + 116, y + 74], [x, y + 74]], h), t = p.roll();
      out += `<path d="${box(q)}" fill="${t < 0.5 ? "#000" : "#ffe9c4"}" fill-opacity="${(0.03 + 0.32 * Math.abs(t - 0.5)).toFixed(2)}" stroke="#1d1730" stroke-width="3" stroke-opacity=".75"/><path d="${line([q[3]!, q[0]!, q[1]!])}" stroke="${FLAME.glow}" stroke-width="1.4" stroke-opacity=".28" fill="none" transform="translate(2 2.5)"/>`;
    }
    for (let i = 0; i < 26; i++) { const a = up([p.between(x0, x1), p.between(y0, y1)], h); out += `<path d="M${f(a[0])} ${f(a[1])}l${f(p.between(-9, 9))} ${f(p.between(-6, 6))}" stroke="#1d1730" stroke-width="2" stroke-opacity=".4"/>`; }
    return out;
  };
  const RISE = 0.034;
  p.add(island([[250, 322], [366, 316], [372, 298], [604, 302], [612, 420], [598, 424], [604, 566], [590, 636], [420, 644], [416, 628], [254, 634], [250, 574], [204, 570], [208, 416], [250, 410]], RISE, laying(200, 298, 640, 640, RISE)));
  p.add(island([[1108, 306], [1326, 300], [1334, 316], [1456, 318], [1462, 398], [1486, 404], [1484, 520], [1460, 526], [1454, 632], [1284, 628], [1280, 646], [1114, 640], [1102, 560], [1110, 430], [1098, 424]], RISE, laying(1074, 300, 1504, 640, RISE)));
  // The middle one is round: two steps up to where the font stood.
  const MID: P = [862, 478];
  let spokes = "";
  for (let i = 0; i < 18; i++) { const a = (i / 18) * 2 * Math.PI + 0.1; spokes += line([up([MID[0] + Math.cos(a) * 136, MID[1] + Math.sin(a) * 136], 0.02), up([MID[0] + Math.cos(a) * 200, MID[1] + Math.sin(a) * 200], 0.02)]); }
  p.add(island(ring(MID, 178, 44), 0.02, `<path d="${spokes}" stroke="#1d1730" stroke-width="3" stroke-opacity=".7"/>`));
  p.add(`<path d="${curve(ring(up(MID, 0.02), 152, 30), true)}" fill="#120d20" opacity=".55" filter="${p.soft(5)}"/>`, block(ring(MID, 146, 44), 0.02, 0.05, ["#8d7a80", "#5a4d68"], ["#40365a", n.deep]));

  /** Candles in a corner of an island, each in its own wax. */
  const candles = (all: readonly (readonly [x: number, y: number, r: number, h: number])[]): void => {
    const [cx, cy] = up([all[0]![0], all[0]![1]], 0.05);
    p.add(p.glow(cx, cy, 230, 0.75));
    for (const [x, y, r, h] of all) {
      const a = up([x, y], RISE), b = up([x, y], RISE + h);
      p.add(`<path d="${curve(ring(a, r * 1.7, 9, r * 1.5), true)}" fill="#e6d3ae" opacity=".55"/><path d="${line([a, b])}" stroke="#f0dcb4" stroke-width="${2 * r}" stroke-linecap="round"/><circle cx="${f(b[0])}" cy="${f(b[1])}" r="${r}" fill="${FLAME.heart}"/><circle cx="${f(b[0])}" cy="${f(b[1])}" r="${f(r * 0.62)}" fill="${FLAME.edge}"/>`, p.flame(b[0], b[1] + 2, r * 2.7));
    }
    p.lives.lamps.push({ x: cx, y: cy, h: 16 });
  };
  candles([[566, 344, 9, 0.03], [546, 326, 7, 0.018], [580, 370, 6, 0.012]]);
  candles([[1142, 604, 9, 0.03], [1166, 618, 7, 0.02], [1134, 576, 6, 0.012]]);
  // A box by the bed, for a cup by day and a lantern at night.
  const by = laid(262, 532, 14), lidded = ([[-27, -25], [27, -25], [27, 25], [-27, 25]] as const).map(([x, y]) => by(x, y)), cup = up(by(8, -4), 0.072);
  p.add(`<path d="${box(lifted(lidded, RISE))}" fill="#0c0716" opacity=".8" transform="translate(-9 9)" filter="${p.soft(6)}"/>`, block(lidded, RISE, 0.062, ["#8a5c45", "#5a3a34"], ["#4a3230", "#120c18"], { more: `<path d="${line([up(by(-27, -8), 0.062), up(by(27, -8), 0.062)])}${line([up(by(-27, 9), 0.062), up(by(27, 9), 0.062)])}" stroke="#2a1a1c" stroke-width="2.4"/>` }));
  p.add(`<circle cx="${f(cup[0] - 3)}" cy="${f(cup[1] + 4)}" r="11" fill="#0c0716" opacity=".5" filter="${p.soft(2)}"/><path d="M${f(cup[0] + 8)} ${f(cup[1])}q9 -3 9 4" stroke="#c9d4e4" stroke-width="3.4" fill="none"/><circle cx="${f(cup[0])}" cy="${f(cup[1])}" r="10" fill="#c9d4e4"/><circle cx="${f(cup[0])}" cy="${f(cup[1])}" r="7.4" fill="#5a3226"/><path d="M${f(cup[0] - 5)} ${f(cup[1] - 2)}q5 -5 9 -1" stroke="${FLAME.edge}" stroke-width="1.6" fill="none"/>`);

  // ---- the bed: a boat drawn up on the stone, a mattress in it and a patched quilt
  const BED = laid(424, 470, 24), GUNWALE: readonly P[] = [[-222, 0], [-214, -6], [-172, -42], [-104, -76], [-20, -90], [80, -84], [168, -62], [180, -54], [184, 0], [180, 54], [168, 62], [80, 84], [-20, 90], [-104, 76], [-172, 42], [-214, 6]];
  const hull = (k: number, h: number): string => curve(lifted(GUNWALE.map(([x, y]) => BED(x * (0.4 + 0.6 * k) + 8 * (1 - k), y * k)), h), true);
  p.add(`<path d="${hull(1.02, 0.02)}" fill="#0c0716" opacity=".8" transform="translate(-20 16)" filter="${p.soft(10)}"/>`);
  for (let i = 0; i <= 6; i++) p.add(`<path d="${hull(0.8 + 0.2 * (i / 6) ** 0.7, 0.036 + 0.05 * (i / 6))}" fill="${["#1f1624", "#2c1f2b", "#392731", "#472f36", "#55393b", "#64433f", "#8a5c45"][i]}" stroke="#160e1a" stroke-width="1.6"/>`);
  p.add(p.solid(hull(1, 0.088), ["#b57c55", "#74503f"], { hot, edge: [-3, 2] }), `<path d="${hull(0.89, 0.088)}" fill="#150d1a"/>`);
  /** Something soft that lies in her, `h` over the floor. */
  const inBed = (points: readonly P[], h = 0.088): string => curve(points.map(([x, y]) => up(BED(x, y), h)), true);
  p.add(p.solid(inBed([[-172, 0], [-150, -34], [-100, -58], [-30, -73], [60, -70], [140, -52], [156, 0], [140, 52], [60, 70], [-30, 73], [-100, 58], [-150, 34]]), ["#cfc3c4", "#8c7f97"], { hot, more: `<path d="${inBed([[-172, 0], [-150, -34], [-100, -58], [-30, -73], [60, -70], [140, -52], [156, 0], [140, 52], [60, 70], [-30, 73], [-100, 58], [-150, 34]])}" fill="none" stroke="#3a2c48" stroke-width="22" stroke-opacity=".5" filter="${p.soft(6)}"/>` }));
  // The little deck in her bow, and her rope on it.
  const bow = inBed([[-206, 0], [-172, -34], [-160, -40], [-154, 0], [-160, 40], [-172, 34]], 0.092), coil = up(BED(-174, 0), 0.094);
  p.add(p.solid(bow, ["#8a5c45", "#4b3230"], { hot, edge: [-2, 2], more: `<path d="${line([up(BED(-215, 0), 0.092), up(BED(-150, 0), 0.092)])}" stroke="#2a1a1c" stroke-width="2.4"/>` }));
  for (const c of [11, 7, 3]) p.add(`<circle cx="${f(coil[0])}" cy="${f(coil[1])}" r="${c}" fill="none" stroke="#c9a98a" stroke-width="3.4"/><circle cx="${f(coil[0] + 0.6)}" cy="${f(coil[1] + 0.8)}" r="${c + 1.9}" fill="none" stroke="#2a1a1c" stroke-width=".9"/>`);
  // The pillow, with the hollow a head has left in it.
  const pillow = inBed([[-150, 0], [-146, -34], [-124, -54], [-84, -58], [-58, -50], [-62, 0], [-58, 50], [-84, 58], [-124, 54], [-146, 34]], 0.096);
  p.add(`<path d="${pillow}" fill="#2a1f3a" opacity=".6" transform="translate(-6 8)" filter="${p.soft(5)}"/>`, p.solid(pillow, ["#fbf1dc", "#b3a5b4"], { hot, edge: [-3, 3], more: `<path d="${inBed([[-132, 0], [-120, -26], [-94, -30], [-80, 0], [-94, 30], [-120, 26]], 0.096)}" fill="#8d8098" opacity=".55" filter="${p.soft(8)}"/><path d="${line([up(BED(-150, -30), 0.096), up(BED(-128, -20), 0.096)])}${line([up(BED(-150, 30), 0.096), up(BED(-130, 18), 0.096)])}${line([up(BED(-74, -40), 0.096), up(BED(-92, -26), 0.096)])}${line([up(BED(-74, 40), 0.096), up(BED(-92, 28), 0.096)])}" stroke="#8d8098" stroke-width="3" stroke-linecap="round"/>` }));
  p.add(p.pip(...up(BED(-65, 50), 0.1), 172, { stance: "abed", look: [0, 0], when: "asleep", as: "cove-2-asleep" }));
  // The quilt hangs over both her sides.
  const COVER: P[] = [[-44, -92], [0, -100], [40, -95], [84, -98], [124, -84], [146, -74], [154, -40], [151, 0], [154, 40], [145, 74], [122, 86], [84, 98], [42, 94], [0, 101], [-44, 93], [-38, 40], [-36, 0], [-38, -42]];
  const quilt = inBed(COVER, 0.1), cloth = ["#a34a3e", "#d59a4e", "#56779c", "#7a64a0", "#c9bda2", "#3f7f86"];
  let patches = "";
  for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) {
    const x = -46 + i * 38, y = -114 + j * 38, q = [[x, y], [x + 38, y], [x + 38, y + 38], [x, y + 38]].map(([a, b]) => up(BED(a!, b!), 0.1)), color = cloth[(i * 5 + j * 2 + Math.floor(p.roll() * 2)) % 6]!, c = up(BED(x + 19, y + 19), 0.1);
    patches += `<path d="${box(q)}" fill="${color}"/>${(i + j) % 3 === 0 ? `<path d="${line([mid(q[0]!, q[1]!), mid(q[1]!, q[2]!), mid(q[2]!, q[3]!), mid(q[3]!, q[0]!)], true)}" fill="${cloth[(i + j * 3 + 4) % 6]}"/>` : ""}<circle cx="${f(c[0])}" cy="${f(c[1])}" r="25" fill="${p.rad([[0, "#fff1d0", 0.3], [0.6, "#fff1d0", 0.05], [0.72, "#1c1026", 0], [1, "#1c1026", 0.42]])}"/><path d="${box(q)}" fill="none" stroke="#1c1026" stroke-width="2.4" stroke-opacity=".6"/><path d="${box(q.map((a) => mid(a, c, 0.14)))}" fill="none" stroke="#fff1d0" stroke-width="1.2" stroke-dasharray="4 4" stroke-opacity=".5"/>`;
  }
  const ridge = (y: number) => [-40, 0, 50, 100, 160].map((x, i): P => up(BED(x, y + [4, -5, 5, -4, 0][i]!), 0.1));
  p.add(`<path d="${quilt}" fill="#0c0716" opacity=".65" transform="translate(-8 12)" filter="${p.soft(6)}"/>`, p.solid(quilt, ["#a34a3e", "#7b3238"], { hot, edge: [-3, 3], more: `${patches}<path d="${curve(ridge(-80))}${curve(ridge(84))}" stroke="#120a1c" stroke-width="30" stroke-opacity=".5" fill="none" filter="${p.soft(8)}"/><path d="${curve(ridge(8))}" stroke="${FLAME.glow}" stroke-width="44" stroke-opacity=".2" fill="none" filter="${p.soft(12)}"/>` }));
  // Its edge is turned down, the lining out.
  const fold = inBed([[-58, -90], [-32, -95], [-26, -50], [-22, 0], [-26, 50], [-32, 95], [-58, 89], [-52, 40], [-50, 0], [-52, -42]], 0.106);
  p.add(`<path d="${fold}" fill="#120a1c" opacity=".5" transform="translate(6 7)" filter="${p.soft(4)}"/>`, p.solid(fold, ["#f0e4cc", "#a89aa8"], { hot, edge: [-2, 3] }));

  // ---- the bench: a table, the pattern of a wing pinned out on it, and what it is sewn with
  const DESK = laid(1288, 462, -9), at = (x: number, y: number, h = 0.1): P => up(DESK(x, y), h);
  const TOP: P[] = ([[-172, -92], [172, -92], [172, 92], [-172, 92]] as const).map(([x, y]) => DESK(x, y));
  p.add(`<path d="${box(lifted(TOP, 0.034))}" fill="#0c0716" opacity=".85" transform="translate(24 22)" filter="${p.soft(12)}"/>`);
  for (const [x, y] of [[-150, -72], [150, -72], [-150, 72], [150, 72]] as const) p.add(block(([[-13, -13], [13, -13], [13, 13], [-13, 13]] as const).map(([a, b]) => DESK(x + a, y + b)), 0.034, 0.086, ["#3a2726", "#241a28"], ["#4a3230", "#120c18"]));
  let grain = "";
  for (let i = 0; i < 4; i++) {
    const y = -92 + i * 46, q = [at(-172, y), at(172, y), at(172, y + 46), at(-172, y + 46)];
    grain += `<path d="${box(q)}" fill="${["#000", "#ffdca8", "#000", "#ffdca8"][i]}" fill-opacity="${[0.12, 0.08, 0.03, 0.02][i]}" stroke="#2a1a1c" stroke-width="2.6"/>`;
    for (let j = 0; j < 7; j++) { const x = p.between(-168, 90), g = y + p.between(5, 41), w = p.between(30, 120); grain += `<path d="${curve([at(x, g), at(x + w / 2, g + p.between(-3, 3)), at(x + w, g)])}" stroke="#2a1a1c" stroke-width="1.6" stroke-opacity=".4" fill="none"/>`; }
  }
  p.add(block(TOP, 0.086, 0.1, ["#96694b", "#6a4640"], ["#5a3a34", "#1c1220"], { more: grain }));
  // The cloth it is drawn on.
  const sheet = curve([at(-122, -74), at(-40, -78), at(60, -75), at(134, -70), at(130, 0), at(136, 60), at(40, 66), at(-60, 62), at(-126, 68), at(-119, 0)], true);
  p.add(`<path d="${sheet}" fill="#0c0716" opacity=".5" transform="translate(5 6)" filter="${p.soft(4)}"/>`, p.solid(sheet, ["#efe2c8", "#a898a8"], { hot, edge: [-2, 2], more: `<path d="${[-90, -60, -30, 0, 30, 60, 90, 120].map((x) => line([at(x, -80), at(x, 72)])).join("")}${[-50, -20, 10, 40].map((y) => line([at(-130, y), at(138, y)])).join("")}" stroke="#6d7ea8" stroke-width="1.2" stroke-opacity=".4"/>` }));
  const [wx, wy] = at(6, 0), wing = (s: number): string => { const t = `transform="translate(${f(wx)} ${f(wy)}) rotate(-9) scale(${0.62 * s} .62)"`;
    return `<path ${t} d="M6 -10C30 -96 120 -124 168 -92C190 -60 150 -6 70 4C130 10 156 48 122 76C80 88 30 44 6 12Z" fill="${p.rad([[0, "#e8f4ff"], [0.7, "#8fb2d6"], [1, "#4d6a98"]])}" stroke="#21304f" stroke-width="7"/><path ${t} d="M12 -6Q70 -50 156 -84M12 -2Q70 -20 150 -34M14 8Q70 26 116 66" stroke="#21304f" stroke-width="3.5" stroke-opacity=".7" fill="none"/><circle ${t} cx="112" cy="-60" r="19" fill="${FLAME.edge}" stroke="#21304f" stroke-width="5"/>`; };
  p.add(`<g opacity=".5" transform="translate(4 6)" filter="${p.soft(3)}"><path transform="translate(${f(wx)} ${f(wy)}) rotate(-9) scale(.62)" d="M6 -10C30 -96 120 -124 168 -92C190 -60 150 -6 70 4C130 10 156 48 122 76C80 88 30 44 6 12Z" fill="#1c1026"/><path transform="translate(${f(wx)} ${f(wy)}) rotate(-9) scale(-.62 .62)" d="M6 -10C30 -96 120 -124 168 -92C190 -60 150 -6 70 4C130 10 156 48 122 76C80 88 30 44 6 12Z" fill="#1c1026"/></g>`, wing(1), wing(-1));
  for (const [x, y] of [[-116, -66], [128, -62], [-118, 58], [128, 52]] as const) { const [a, b] = at(x, y); p.add(`<path d="M${f(a + 2)} ${f(b + 3)}l7 5" stroke="#1c1026" stroke-width="3" stroke-opacity=".5"/><circle cx="${f(a)}" cy="${f(b)}" r="5" fill="${FLAME.ember}"/><circle cx="${f(a - 1.5)}" cy="${f(b - 1.5)}" r="1.8" fill="${FLAME.heart}"/>`); }
  // Thread, stood on end, and a length of it let out over the cloth.
  for (const [x, y, c] of [[-150, -66, "#c4502c"], [-150, -30, "#5b8fd0"], [152, 66, "#d9b45a"]] as const) {
    const a = at(x, y, 0.1), b = at(x, y, 0.135);
    p.add(`<circle cx="${f(a[0] + 5)}" cy="${f(a[1] + 6)}" r="16" fill="#0c0716" opacity=".5" filter="${p.soft(3)}"/><circle cx="${f(a[0])}" cy="${f(a[1])}" r="15" fill="#8a684e"/><path d="${line([a, b])}" stroke="${c}" stroke-width="22" stroke-linecap="round"/><circle cx="${f(b[0])}" cy="${f(b[1])}" r="15" fill="#d9b896" stroke="#5a3a34" stroke-width="1.6"/><circle cx="${f(b[0])}" cy="${f(b[1])}" r="5" fill="#2a1a1c"/>`);
  }
  p.add(`<path d="${curve([at(-138, -26), at(-112, -6), at(-124, 22), at(-96, 40), at(-60, 30)])}" stroke="#5b8fd0" stroke-width="2.6" fill="none"/>`);
  // Shears, and a tape that has slid over the edge.
  const s0 = laid(...at(-128, 76), 14, 0.9);
  p.add(`<g stroke-linecap="round" fill="none"><path d="${line([s0(4, 5), s0(70, -4)])}${line([s0(4, -3), s0(70, 14)])}" stroke="#0c0716" stroke-width="8" stroke-opacity=".4" transform="translate(4 5)"/><path d="${line([s0(4, 5), s0(72, -6)])}${line([s0(4, -5), s0(72, 10)])}" stroke="#c9d4e4" stroke-width="7"/></g>${[[-9, 9], [-9, -10]].map(([x, y]) => { const [a, b] = s0(x!, y!); return `<circle cx="${f(a)}" cy="${f(b)}" r="9" fill="none" stroke="${FLAME.ember}" stroke-width="5"/>`; }).join("")}`);
  const tape = curve([at(40, 80), at(76, 70), at(104, 84), at(112, 104, 0.09), at(98, 122, 0.05), at(110, 142, 0.036)]);
  p.add(`<path d="${tape}" stroke="#0c0716" stroke-width="13" stroke-opacity=".4" fill="none" transform="translate(4 5)"/><path d="${tape}" stroke="#e8c257" stroke-width="12" fill="none"/><path d="${tape}" stroke="#5a3a1c" stroke-width="5" stroke-dasharray="1.6 7" fill="none" transform="translate(0 -2)"/>`);
  // The stool.
  const seat = DESK(8, 148);
  p.add(`<circle cx="${f(seat[0] + 16)}" cy="${f(seat[1] + 14)}" r="42" fill="#0c0716" opacity=".7" filter="${p.soft(8)}"/>`, block(ring(seat, 36, 30), 0.034, 0.07, ["#96694b", "#6a4640"], ["#4a3230", "#120c18"]), p.solid(curve(ring(up(seat, 0.075), 32, 12), true), ["#4f86a0", "#2c4f73"], { hot, edge: [-2, 2], more: `<circle cx="${f(up(seat, 0.075)[0])}" cy="${f(up(seat, 0.075)[1])}" r="4" fill="#1c2b48"/>` }));

  // ---- a rug on the middle one, the lamp that hangs over it, and Pip on his back
  const RUG = up(MID, 0.052);
  for (const [r, a, b] of [[132, "#e6d3ae", "#a08a94"], [124, "#27456b", "#1b2a50"], [106, "#e6d3ae", "#a08a94"], [101, "#2f6c86", "#224a70"], [66, "#e6d3ae", "#a08a94"], [61, "#27456b", "#1b2a50"]] as const) p.add(p.solid(curve(ring(RUG, r, 24), true), [a, b], { hot: { ...hot, r: 300, a: 0.42 } }));
  p.add(p.glow(LAMP[0], LAMP[1] + 30, 420, 0.42));
  p.add(p.pip(RUG[0] + 22, RUG[1] + 108, 196, { stance: "lies", look: [0, 0], when: "awake" }));
  const lamp = up(LAMP, 0.26);
  p.lives.lamps.push({ x: lamp[0], y: lamp[1] + 40, h: 34 });
  let chain = "";
  for (let h = 0.34, i = 0; h < 0.75; i++) { const a = up(LAMP, h), k = 1 / (1 - h); chain += `<ellipse cx="${f(a[0])}" cy="${f(a[1])}" rx="${f(k * (i % 2 === 0 ? 3.4 : 1.2))}" ry="${f(k * 5.4)}" fill="none" stroke="#171026" stroke-width="${f(1.7 * k)}"/><path d="M${f(a[0] + k * 1.2)} ${f(a[1] - k * 4)}q${f(k * 2)} ${f(k * 4)} 0 ${f(k * 8)}" stroke="${FLAME.edge}" stroke-width="${f(0.7 * k)}" stroke-opacity="${f(Math.max(0.1, 0.8 - i * 0.09))}" fill="none"/>`; h += 0.009 * 2.1 * (1 - h) * 3; }
  // We see its lid, and under it a little of the glass, where the light comes out.
  const [lx, ly] = lamp, lid = curve(ring(lamp, 41, 18, 38), true);
  p.add(chain, `<circle cx="${f(lx)}" cy="${f(ly + 26)}" r="120" fill="${p.rad([[0, FLAME.heart, 0.85], [0.2, FLAME.glow, 0.5], [0.5, FLAME.edge, 0.14], [1, FLAME.edge, 0]])}"/>`,
    `<path d="M${f(lx - 27)} ${f(ly + 14)}V${f(ly + 44)}Q${f(lx)} ${f(ly + 62)} ${f(lx + 27)} ${f(ly + 44)}V${f(ly + 14)}Z" fill="${p.lin([[0, FLAME.edge], [0.3, FLAME.heart], [0.75, FLAME.glow], [1, FLAME.edge]])}"/><path d="M${f(lx - 27)} ${f(ly + 44)}Q${f(lx)} ${f(ly + 62)} ${f(lx + 27)} ${f(ly + 44)}V${f(ly + 52)}Q${f(lx)} ${f(ly + 71)} ${f(lx - 27)} ${f(ly + 52)}Z" fill="#3a2430"/><path d="M${f(lx - 14)} ${f(ly + 20)}v33M${f(lx + 14)} ${f(ly + 20)}v33" stroke="#3a2430" stroke-width="4"/>`,
    p.solid(lid, ["#51405c", "#2a1b2c"], { cool: [0, 3], coolA: 0.8, hot: { x: lx, y: ly + 46, r: 46 }, edge: [0, -3], more: `<path d="${Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * 2 * Math.PI + 0.2; return line([[lx, ly - 9], [lx + 44 * Math.cos(a), ly + 41 * Math.sin(a)]]); }).join("")}" stroke="#160e1e" stroke-width="2.4" stroke-opacity=".8"/>` }),
    p.solid(curve(ring([lx, ly - 11], 15, 12, 14), true), ["#6b5670", "#37283f"], { cool: [0, 2.5], coolA: 0.8 }), `<path d="M${f(lx - 8)} ${f(ly - 14)}q0 -20 8 -20t8 20" fill="none" stroke="#1c1226" stroke-width="5"/><path d="M${f(lx - 8)} ${f(ly - 14)}q0 -20 8 -20" fill="none" stroke="${n.rim}" stroke-width="1.4" stroke-opacity=".7"/>`,
    p.sparks(LAMP[0], 600, 420, 330, 18, FLAME.glow));

  return p.svg();
}

/** The cove of Act 3: a cliff of black pillars with one hole in it, a light on, and someone at home. */
export function cliff(): string {
  const p = new Paint(nights[2], 640, 113), n = p.night, SEA = 640, SILL = 572, CX = 820, HALF = 264, LAMP: P = [CX + 6, 446], hot = { x: LAMP[0], y: LAMP[1] - 10, r: 340 };
  p.moon = [40, 300];
  p.sky(null, 0.6);
  p.add(`<ellipse cx="20" cy="330" rx="620" ry="330" fill="${p.rad([[0, n.moon, 0.7], [0.3, n.haze, 0.5], [0.65, n.low, 0.35], [1, n.low, 0]])}"/>`);

  // ---- the pillars, each three-sided to us, wider apart toward the top
  type Pillar = { readonly x: number; readonly w: number; readonly top: number; readonly end: number; readonly sill: number };
  const RIDGE: readonly P[] = [[-60, 372], [40, 344], [96, 300], [170, 282], [214, 214], [310, 186], [352, 112], [440, 92], [500, 20], [620, -60], [W + 200, -60]];
  const ridge = (x: number): number => { const i = Math.max(1, RIDGE.findIndex(([a]) => a > x)), [a, b] = [RIDGE[i - 1]!, RIDGE[i]!]; return a[1] + ((x - a[0]) / (b[0] - a[0])) * (b[1] - a[1]); };
  // A star behind the cliff is not there to twinkle.
  p.lives.stars.splice(0, Infinity, ...p.lives.stars.filter(({ x, y }) => y < ridge(x) - 30));
  const lean = (x: number, y: number): P => [x + (x - CX) * 0.07 * ((SEA - y) / SEA), y];
  const arch = (x: number): number => { const u = Math.abs(x - CX) / HALF; return u >= 1 ? SILL : SILL - 200 * (1 - u ** 2.7) ** 0.6; };
  const pillars: Pillar[] = [];
  for (let x = -50; x < W + 60;) { const w = p.between(25, 42), m = x + w / 2; pillars.push({ x, w, top: ridge(m) + p.between(-16, 12), end: arch(m) + (Math.abs(m - CX) < HALF ? p.between(-9, 9) : 0), sill: SILL + p.between(-3, 4) }); x += w; }
  const inHole = (c: Pillar): boolean => c.end < SILL - 14;
  const all = line([[-60, SEA + 6], ...pillars.flatMap((c): P[] => [lean(c.x, c.top), lean(c.x + c.w * 0.3, c.top + 5), lean(c.x + c.w, c.top - 2)]), [W + 80, SEA + 6]], true);
  const holed = pillars.filter(inHole), HEX = 8;
  /** The opening: along the broken ends of the pillars over it, and back along its sill. */
  const hole = line([...holed.flatMap((c): P[] => [lean(c.x, c.end), lean(c.x + c.w * 0.28, c.end + HEX), lean(c.x + c.w * 0.74, c.end + HEX), lean(c.x + c.w, c.end)]), ...[...holed].reverse().flatMap((c): P[] => [lean(c.x + c.w, c.sill), lean(c.x, c.sill)])], true);

  // ---- the water, and what it gives back of the light
  p.water(`<rect width="${W}" height="${SEA}" fill="#04020a"/><path d="${line([[-20, SEA], [-20, 372], [96, 300], [310, 186], [440, 92], [620, -60], [-20, -60]], true)}" fill="${p.lin([[0, n.low], [1, n.haze]])}" opacity=".7"/><ellipse cx="${CX}" cy="500" rx="300" ry="170" fill="${p.rad([[0, FLAME.edge, 0.95], [0.5, FLAME.ember, 0.5], [1, FLAME.ember, 0]])}"/>`);
  p.glitter(60, 250, 260, n.haze, 0.35);
  p.glitter(CX, 250, 300, FLAME.edge, 0.7, SEA + 8);
  p.glitter(CX, 230, 130, FLAME.glow, 1, SEA + 6);

  // ---- the cliff
  let lit = "", front = "", dark = "", cracks = "", ledges = "";
  for (const c of pillars) {
    const fold = 0.5 + 0.34 * Math.sin(c.x * 0.0125 + 0.6) + 0.16 * Math.sin(c.x * 0.041), k = Math.max(0.05, fold * p.between(0.6, 1.2)), low = SEA + 6;
    const face = (a: number, b: number): string => line([lean(c.x + c.w * a, c.top), lean(c.x + c.w * b, c.top), lean(c.x + c.w * b, low), lean(c.x + c.w * a, low)], true);
    lit += `<path d="${face(0, 0.3)}" opacity="${(0.52 * k).toFixed(2)}"/>`;
    front += `<path d="${face(0.3, 0.75)}" opacity="${(0.42 * k).toFixed(2)}"/>`;
    dark += `<path d="${face(0.75, 1)}" opacity="${(0.4 + 0.4 * p.roll()).toFixed(2)}"/>`;
    for (let y = c.top + p.between(20, 90); y < SEA; y += p.between(50, 240)) {
      const tip = p.between(-9, 9), q = [lean(c.x, y), lean(c.x + c.w * 0.3, y + 3 + tip * 0.3), lean(c.x + c.w * 0.75, y + 3 + tip * 0.75), lean(c.x + c.w, y + tip)];
      if (p.roll() < 0.6) cracks += line(q.slice(0, 2 + Math.floor(p.roll() * 3)));
      // Here and there a length of a pillar has fallen out.
      if (p.roll() < 0.2) { const t = p.between(16, 70); ledges += line(q.map(([a, b]): P => [a, b + t + 2])); dark += `<path d="${line([...q, ...[...q].reverse().map(([a, b]): P => [a, b + t])], true)}" opacity=".85"/>`; }
    }
  }
  p.add(`<path d="${all}" fill="${n.near}"/><g clip-path="${p.clip(all)}"><g fill="${n.haze}">${lit}</g><g fill="${n.low}">${front}</g><g fill="#04020a">${dark}</g><path d="${cracks}" stroke="#04020a" stroke-width="3" fill="none"/><path d="${ledges}" stroke="${n.rim}" stroke-width="1.6" stroke-opacity=".22" fill="none"/>`,
    // Where the sky reaches it there is a little colour; the rest is night.
    `<rect width="${W}" height="${SEA + 10}" fill="${p.lin([[0, "#04020a", 0.1], [0.34, "#04020a", 0.62], [1, "#04020a", 0.84]], [0, 1], [120, 120, 900, 420])}"/></g>`);
  // Great ledges, each a step back in the wall: what is under one is in its shadow.
  const step = (x0: number, x1: number, y: number, fall: number): void => {
    const run = pillars.filter((c) => c.x >= x0 && c.x < x1), edge = run.flatMap((c, i): P[] => { const h = y + fall * i + p.between(-20, 20); return [lean(c.x, h - 2), lean(c.x + c.w * 0.3, h + 2), lean(c.x + c.w * 0.74, h + 2), lean(c.x + c.w, h - 1)]; });
    let caught = "";
    for (let i = 0; i < edge.length; i += 4) if (p.roll() < 0.62) caught += line(edge.slice(i, i + 2 + Math.floor(p.roll() * 3)));
    p.add(`<path d="${line([...edge, ...[...edge].reverse().map(([a, b], i): P => [a, b + 74 + 24 * Math.sin(i * 0.7)])], true)}" fill="#04020a" opacity=".75" filter="${p.soft(5)}"/><path d="${caught}" stroke="${n.rim}" stroke-width="2.2" stroke-opacity=".3" fill="none"/>`);
  };
  step(330, 640, 236, 5), step(860, 1290, 168, -4), step(1230, W + 40, 372, 6), step(60, 400, 470, 3), step(1420, W + 40, 96, 3);
  // Snow along the broken top.
  let snow = "", rim = "";
  for (const c of pillars) if (c.top > -20) { const a = lean(c.x, c.top), b = lean(c.x + c.w * 0.3, c.top + 5), d = lean(c.x + c.w, c.top - 2); snow += `M${f(a[0] - 2)} ${f(a[1] + 3)}Q${f(b[0])} ${f(b[1] - 10 - p.between(0, 5))} ${f(d[0] + 1)} ${f(d[1] + 2)}L${f(b[0])} ${f(b[1] + 4)}Z`; rim += line([a, lean(c.x, c.top + p.between(40, 130))]); }
  p.add(`<path d="${rim}" stroke="${n.rim}" stroke-width="2.4" stroke-opacity=".6" fill="none"/><path d="${snow}" fill="${n.moon}" opacity=".85"/>`);

  // ---- the hole: a room with a lamp in it
  let back = "";
  for (let x = CX - HALF, i = 0; x < CX + HALF; i++) { const w = p.between(15, 25); back += `<rect x="${f(x)}" y="340" width="${f(w * 0.36)}" height="240" fill="#3a0f14" opacity="${(0.16 + 0.2 * p.roll()).toFixed(2)}"/>`; x += w; }
  const deeper = curve([[CX - 236, SILL + 6], [CX - 226, 486], [CX - 170, 418], [CX - 60, 384], [CX + 70, 386], [CX + 176, 420], [CX + 226, 490], [CX + 234, SILL + 6]]);
  p.add(`<g clip-path="${p.clip(hole)}"><rect x="500" y="330" width="640" height="260" fill="#451a1c"/><path d="${deeper}Z" fill="#7c3322"/><circle cx="${CX}" cy="446" r="300" fill="${p.rad([[0, FLAME.heart, 1], [0.12, FLAME.glow, 0.95], [0.36, FLAME.edge, 0.78], [0.7, FLAME.ember, 0.4], [1, FLAME.ember, 0]])}"/>${back}<path d="${deeper}" fill="none" stroke="#2a0c14" stroke-width="16" stroke-opacity=".5" filter="${p.soft(7)}"/><rect x="500" y="440" width="640" height="150" fill="${p.lin([[0, "#5a1a1a", 0], [1, "#5a1a1a", 0.5]])}"/></g>`);

  // Its light on the stone round it: the broken ends over it, the sides that look toward it, and its sill.
  let ends = "", edges = "", sill = "";
  for (const c of pillars) {
    const m = c.x + c.w / 2, off = Math.abs(m - CX);
    if (inHole(c)) {
      const a = (1 - off / HALF) * 0.5 + 0.5, h = c.end;
      ends += `<path d="${line([lean(c.x, h), lean(c.x + c.w * 0.28, h + HEX), lean(c.x + c.w * 0.74, h + HEX), lean(c.x + c.w, h), lean(c.x + c.w * 0.74, h - 5), lean(c.x + c.w * 0.28, h - 5)], true)}" fill="${FLAME.edge}" opacity="${(0.85 * a).toFixed(2)}"/>`;
      sill += line([lean(c.x + 1, c.sill), lean(c.x + c.w - 1, c.sill)]);
    }
    if (off < HALF + 190) {
      const over = inHole(c) ? c.end : SILL - 10, near = Math.max(0, 1 - Math.max(0, off - HALF) / 190), side = m < CX ? c.x + c.w - 1.5 : c.x + 1.5;
      edges += `<path d="${line([lean(side, over + (inHole(c) ? 0 : 50)), lean(side, over - 150 * near - 30)])}" stroke="${p.lin(inHole(c) ? [[0, FLAME.ember, 0], [1, FLAME.edge, 0.9]] : [[0, FLAME.ember, 0], [0.6, FLAME.edge, 0.7], [1, FLAME.ember, 0]], [0, 1], [0, over - 150 * near - 30, 0, over + (inHole(c) ? 0 : 50)])}" stroke-width="3" opacity="${near.toFixed(2)}"/>`;
    }
  }
  p.add(`<ellipse cx="${CX}" cy="500" rx="${HALF + 210}" ry="230" fill="${p.rad([[0, FLAME.edge, 0.42], [0.45, FLAME.ember, 0.22], [1, FLAME.ember, 0]])}"/>`, edges, ends);

  // ---- what stands in it: dark against the light, which lies along its upper edges
  const INK = "#1b0a14", floor = SILL + 1;
  const shape = (d: string, top = "#4a2222"): string => `<path d="${d}" fill="${p.lin([[0, top], [1, INK]])}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>`;
  const lights = (d: string, a = 0.85): string => `<path d="${d}" stroke="${FLAME.glow}" stroke-width="2" stroke-opacity="${a}" stroke-linecap="round" fill="none"/>`;
  // The bed, and by it a box for the lantern.
  p.add(shape(`M578 ${floor}V544H606V${floor}Z`), `<path d="M578 558H606" stroke="${INK}" stroke-width="2"/>`, lights("M579 544H605"));
  p.add(shape(`M610 ${floor}V494Q610 485 617 485Q624 485 624 494V${floor}ZM762 ${floor}V518Q762 510 769 510Q776 510 776 518V${floor}Z`), shape("M622 500Q634 494 636 508V548H622Z"), lights("M612 489Q617 484 622 489M622 500Q633 494 636 506M764 514Q769 509 774 514"));
  p.add(shape(blob([[624, 549], [626, 538], [690, 535], [760, 538], [764, 550], [690, 555]]), "#b98a66"), shape(blob([[628, 541], [629, 524], [642, 516], [666, 519], [672, 531], [666, 541]]), "#ecc992"), lights("M630 523Q644 513 666 518"));
  p.add(p.pip(676, 547, 96, { stance: "dozes", look: [16, 0], when: "asleep", as: "cove-3-asleep" }));
  const cover = "M676 522Q704 511 736 517Q762 519 765 533L767 557Q756 568 742 560Q728 570 712 561Q696 570 682 560Q668 548 676 522Z";
  let patch = "";
  for (let y = 508; y < 572; y += 15) for (let x = 668; x < 770; x += 17) patch += `<rect x="${x}" y="${y}" width="17" height="15" fill="${["#7b2f2c", "#8f5228", "#343d60", "#4d3a62", "#74603f"][Math.floor(p.roll() * 5)]}" stroke="${INK}" stroke-width="1.4"/>`;
  p.add(`<g clip-path="${p.clip(cover)}">${patch}<path d="${cover}" fill="${p.lin([[0, INK, 0.1], [0.5, INK, 0.45], [1, INK, 0.9]])}"/></g>`, lights("M678 521Q704 510 736 516Q761 518 765 531"), shape(`M614 557H774V568H614Z`), lights("M676 557H762", 0.35));
  // The bench: thread and a stool, and the pattern of a wing on its board.
  p.add(shape("M936 438H1052V514H936Z", "#5b2c24"), `<path d="M944 446H1044V508H944Z" fill="#8a4c30"/>`, lights("M937 438H1051M936 440V512", 0.9));
  const wing = "M3 -5C15 -48 60 -62 84 -46C95 -30 75 -3 35 2C65 5 78 24 61 38C40 44 15 22 3 6Z";
  p.add(...[1, -1].map((k) => `<g transform="translate(994 480) scale(${0.52 * k} .56)"><path d="${wing}" fill="#2b3560" stroke="${INK}" stroke-width="5"/><path d="M10 -14Q35 -44 74 -42" stroke="#8fa6d6" stroke-width="3.4" stroke-opacity=".7" fill="none"/><circle cx="56" cy="-28" r="8" fill="${FLAME.edge}"/></g>`));
  p.add(shape(`M916 ${floor}L925 520H934L928 ${floor}ZM1064 ${floor}L1055 520H1046L1052 ${floor}ZM924 550H1056V555H924Z`), shape("M904 512H1076V522H904Z", "#6b3524"), lights("M905 512H1075"));
  p.add(shape("M912 511V499H908V495H926V499H922V511ZM1062 511V497H1058V493H1076V497H1072V511Z", "#8c3a2c"), lights("M909 495H925M1059 493H1075", 0.6), `<path d="M880 505l22 6M880 511l22 -5" stroke="${INK}" stroke-width="3" stroke-linecap="round" transform="translate(48 1)"/>`);
  p.add(shape(`M956 ${floor}L960 548H992L996 ${floor}H989L985 555H967L963 ${floor}ZM954 542H998V549H954Z`), lights("M955 542H997"));
  // The lamp, on its chain out of the dark over it.
  p.add(p.glow(LAMP[0], LAMP[1] - 20, 210, 0.8), p.glow(LAMP[0], LAMP[1] - 20, 420, 0.4), `<path d="M${LAMP[0]} 374V${LAMP[1] - 52}" stroke="${INK}" stroke-width="3.4" stroke-dasharray="7 2.5"/>`, p.lantern(LAMP[0], LAMP[1], 60));
  p.add(p.sparks(CX, SILL - 20, 300, 150, 16, FLAME.glow));

  // ---- its sill, his boat under it, and the ladder he came up by
  p.add(`<path d="${sill}" stroke="${FLAME.glow}" stroke-width="3" stroke-opacity=".9"/>`);
  let rungs = "";
  for (let y = SILL + 9; y < SEA + 2; y += 9) rungs += `M${f(934 + (y - SILL) * 0.08)} ${y}h17`;
  p.add(`<path d="M934 ${SILL}q5 34 6 ${SEA - SILL + 4}M951 ${SILL}q5 34 6 ${SEA - SILL + 4}${rungs}" stroke="#04020a" stroke-width="4" fill="none" transform="translate(3 2)"/><path d="M934 ${SILL}q5 34 6 ${SEA - SILL + 4}M951 ${SILL}q5 34 6 ${SEA - SILL + 4}${rungs}" stroke="#b8763f" stroke-width="2" fill="none"/>`);
  p.add(`<rect y="${SEA - 46}" width="${W}" height="70" fill="${p.lin([[0, n.haze, 0], [0.62, n.haze, 0.2], [1, n.haze, 0]])}"/>`, p.foam(-10, W, SEA + 5, 0.34));
  for (const [x, w, h, color, a] of [[318, 130, 26, n.rim, 0.3], [452, 46, 10, n.rim, 0.3], [600, 84, 15, FLAME.glow, 0.7], [1190, 170, 34, FLAME.edge, 0.4], [1392, 60, 12, n.rim, 0.2]] as const) {
    const top: P[] = [[x, SEA + 14], [x + w * 0.12, SEA + 14 - h * 0.62], [x + w * 0.3, SEA + 14 - h * 0.76], [x + w * 0.44, SEA + 14 - h], [x + w * 0.66, SEA + 14 - h * 0.7], [x + w * 0.86, SEA + 14 - h * 0.42], [x + w, SEA + 14]];
    p.add(`<path d="${line(top, true)}" fill="#07040e"/><path d="${line(x < CX ? top.slice(3, 6) : top.slice(1, 4))}" stroke="${color}" stroke-width="2" stroke-opacity="${a}" fill="none"/>`, p.foam(x - 8, x + w, SEA + 15, 0.4));
  }
  p.add(boat(p, 985, SEA + 18, 96, { hot: { ...hot, y: 570 }, tones: ["#5a3a34", "#1c0f1a"] }), `<path d="M946 ${SEA - 4}q-4 10 -8 12" stroke="#b8763f" stroke-width="1.6" fill="none"/>`);
  // Gulls, to say how high it is.
  p.add(`<path d="${[[300, 120, 11], [338, 146, 8], [262, 96, 7], [1180, 300, 9], [1222, 272, 7], [640, 210, 7]].map(([x, y, k]) => `M${x! - k!} ${y! - k! * 0.35}q${k! * 0.6} ${-k! * 0.5} ${k!} ${k! * 0.35}q${k! * 0.4} ${-k! * 0.85} ${k!} ${-k! * 0.35}`).join("")}" stroke="${n.moon}" stroke-width="2.2" stroke-linecap="round" fill="none" opacity=".8"/>`);

  // The landing he sits on: two boards, out over the water on their brackets.
  p.add(`<path d="M722 ${SILL + 12}H936L926 ${SILL + 30}H732Z" fill="#04020a" opacity=".55" filter="${p.soft(4)}"/>`, shape(`M752 ${SILL + 10}H762L758 ${SILL + 34}L746 ${SILL + 38}ZM896 ${SILL + 10}H906L912 ${SILL + 38}L900 ${SILL + 34}Z`), shape(`M716 ${SILL - 1}H942V${SILL + 12}H716Z`, "#8a4c2e"), `<path d="M716 ${SILL + 5}H942" stroke="${INK}" stroke-width="1.6" stroke-opacity=".7"/><ellipse cx="${CX + 15}" cy="${SILL + 1}" rx="44" ry="5" fill="${INK}" opacity=".55" filter="${p.soft(2)}"/>`, lights(`M717 ${SILL - 1}H941`, 1));
  p.add(p.pip(CX + 15, SILL + 1, 110, { stance: "perches", look: [10, 4], when: "awake" }));
  return p.svg();
}
