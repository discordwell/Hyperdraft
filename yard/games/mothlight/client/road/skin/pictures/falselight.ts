// The False Light (Act 1), from out at sea, low in the swell: dark waves and the ribs of the last ship that steered by it stand
// large before us, and far off, high on its rock, the fire is one small point with Pip a speck beside it.

import type { P } from "./kit.ts";
import { FLAME, H, Paint, W, curve, f, line, nights } from "./kit.ts";

const N = nights[0];
/** The fire on its pole, and the ledge it stands on. */
const FIRE: P = [600, 196], LEDGE = 236;

export function falselight(_: number, out = false): string {
  const p = new Paint(N, 520, 3, out);
  p.sky(null, 0.75);
  // The moon is out of the picture, up to the left: it lies along the clouds and on the wet wood.
  p.moon = [-160, 60];
  p.add(`<rect width="900" height="520" fill="${p.about([[0, N.moon, 0.2], [0.4, N.haze, 0.12], [1, N.haze, 0]], 120, 60, 620)}"/>`, p.hills(520, 34, N.far, 640, 1240), p.hills(520, 26, N.far, -40, 420));
  p.haze(0.5, 100);
  p.water();
  p.add(p.glow(FIRE[0], FIRE[1], 330, 0.8), rock(p, out));
  p.add(p.pip(558, LEDGE + 1, 38, { look: [46, 14] }));
  p.add(p.flame(FIRE[0], FIRE[1] + 11, 34), p.flame(FIRE[0] - 6, FIRE[1] + 10, 18), p.flame(FIRE[0] + 7, FIRE[1] + 10, 20), p.sparks(FIRE[0], FIRE[1] - 10, 30, 90, 18));
  p.add(`<path d="M${FIRE[0] - 14} ${FIRE[1] - 2}Q${FIRE[0] - 11} ${FIRE[1] + 14} ${FIRE[0]} ${FIRE[1] + 15}Q${FIRE[0] + 11} ${FIRE[1] + 14} ${FIRE[0] + 14} ${FIRE[1] - 2}M${FIRE[0]} ${FIRE[1] - 2}V${LEDGE + 2}" fill="none" stroke="#120f1a" stroke-width="3.200"/><path d="M622 ${LEDGE + 5}V${LEDGE - 4}H637V${LEDGE + 6}M619 ${LEDGE - 5}H640" fill="none" stroke="#120f1a" stroke-width="3"/>`);

  // The swell, wave before wave, each darker and nearer, and the wreck between them.
  p.add(swell(p, [[-40, 566], [120, 546], [300, 576], [470, 554], [640, 580], [820, 550], [1010, 574], [1260, 560]], { top: "#3d7484", mid: "#17405a", foot: "#0a1e36", deep: 120, chop: 3, wide: 40, foam: 0.5 }, out));
  p.add(swell(p, [[-40, 590], [100, 644], [290, 612], [450, 662], [620, 676], [790, 616], [930, 586], [1080, 630], [1280, 650]], { top: "#397085", mid: "#123750", foot: "#071728", deep: 170, chop: 4, wide: 56, foam: 0.7 }, out));
  p.add(ribs(p, 3, 6, out));
  p.add(swell(p, [[-40, 744], [130, 712], [280, 694], [430, 738], [590, 776], [750, 728], [880, 654], [990, 636], [1130, 700], [1300, 730]], { top: "#33687c", mid: "#0f3048", foot: "#050f1e", deep: 200, chop: 6, wide: 76, foam: 0.9 }, out));
  p.add(ribs(p, 0, 3, out));
  p.add(swell(p, [[-40, 760], [90, 800], [240, 846], [390, 838], [540, 796], [680, 806], [860, 856], [1060, 830], [1300, 800]], { top: "#285a6e", mid: "#0b2438", foot: "#030a14", deep: 150, chop: 7, wide: 92, foam: 0.95 }, out));
  p.add(`<rect x="660" width="${W - 660}" height="${H}" fill="${p.lin([[0, N.deep, 0], [0.34, N.deep, 0.66], [1, N.deep, 0.9]], [1, 0])}"/>`);
  return p.svg();
}

/** The rock with the fire on it, far off: its shape against the haze, the surf at its foot, the light on what is near the flame. */
function rock(p: Paint, out: boolean): string {
  const shape: P[] = [[418, 530], [432, 470], [452, 452], [460, 396], [484, 372], [490, 318], [512, 300], [516, 262], [536, 240], [566, LEDGE], [606, LEDGE - 1], [634, 242], [650, 268], [648, 300], [668, 322], [676, 372], [698, 398], [702, 446], [728, 474], [738, 530]];
  const d = line(shape, true), teeth = line([[352, 530], [364, 500], [378, 508], [388, 530]], true) + line([[762, 530], [776, 488], [790, 504], [800, 530]], true) + line([[820, 530], [830, 510], [842, 530]], true);
  const cracks = "M536 240L530 290L546 330L534 392L548 450M606 236L612 286L598 340L614 402L604 470M490 318L508 352L500 410M668 322L652 366L660 430M566 236L574 270";
  let surf = "";
  for (const [x, high] of [[424, 30], [446, 16], [706, 34], [734, 20], [366, 14], [772, 18]] as const) for (let i = 0; i < 16; i++) { const k = p.roll(); surf += `<circle cx="${f(x + p.between(-15, 15) * (0.4 + k))}" cy="${f(526 - k * high)}" r="${f(p.between(0.8, 3.2) * (1.1 - k * 0.6))}" opacity="${f(0.75 - k * 0.5)}"/>`; }
  surf = `<g fill="#dff0ee">${surf}</g>`;
  return `<path d="${d}${teeth}" fill="${p.lin([[0, "#0b1524"], [0.6, "#132c40"], [1, "#2c5a6a"]], [0, 1], [0, 230, 0, 530])}"/><path d="${cracks}" fill="none" stroke="#050b16" stroke-opacity=".7" stroke-width="3.500"/><path d="${cracks}" fill="none" stroke="${N.rim}" stroke-opacity=".16" stroke-width="1.400" transform="translate(-2.500 0)"/><path d="${line(shape.slice(0, 10))}" fill="none" stroke="${N.rim}" stroke-opacity=".5" stroke-width="1.800"/>` +
    (out ? "" : `<g clip-path="${p.clip(d)}"><circle cx="${FIRE[0]}" cy="${FIRE[1]}" r="190" fill="${p.rad([[0, FLAME.glow, 0.95], [0.28, FLAME.edge, 0.5], [0.6, FLAME.ember, 0.18], [1, FLAME.ember, 0]])}"/></g><path d="${line(shape.slice(7, 15))}" fill="none" stroke="${p.about([[0, FLAME.heart], [0.4, FLAME.glow, 0.9], [1, FLAME.edge, 0]], ...FIRE, 130)}" stroke-width="2.600"/>`) +
    `${p.foam(400, 750, 526, 0.8)}${p.foam(346, 396, 528, 0.6)}${p.foam(756, 846, 528, 0.6)}${surf}`;
}

type Swell = { readonly top: string; readonly mid: string; readonly foot: string; readonly deep: number; readonly chop: number; readonly wide: number; readonly foam: number };
/** One wave of the swell from its crest down: the light in its thin top, the ripples running down its face, foam where it is about to break, and the fire's light broken along it. */
function swell(p: Paint, through: readonly P[], o: Swell, out: boolean): string {
  const at = (x: number): number => { let i = 0; while (i < through.length - 2 && through[i + 1]![0] < x) i++; const [a, b] = [through[i]!, through[i + 1]!], k = Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0]))), s = k * k * (3 - 2 * k); return a[1] + (b[1] - a[1]) * s; };
  const seed = p.between(0, 9), y = (x: number): number => at(x) + Math.sin(x * 0.041 + seed) * o.chop * 0.5 + Math.sin(x * 0.097 + seed * 2) * o.chop * 0.34;
  const crest: P[] = Array.from({ length: 84 }, (_, i): P => [-40 + i * 16, y(-40 + i * 16)]), high = Math.min(...crest.map(([, v]) => v)), rise = (x: number): number => Math.max(0, y(x - 26) - y(x));
  /** A sliver lying on the wave, thickest in its middle. */
  const sliver = (x: number, down: number, long: number, thick: number): string => { const ks = [0, 0.2, 0.4, 0.6, 0.8, 1], edge = (side: number) => ks.map((k): P => { const u = x + long * k; return [u, y(u) + down * (1 + 0.1 * Math.sin(u * 0.02 + seed)) + side * thick * Math.sin(Math.PI * k)]; }); return `${curve(edge(-1))}L${curve(edge(0.6).reverse()).slice(1)}Z`; };
  let light = "", dark = "", foam = "", lace = "", drops = "", lit = "", hollow = "";
  // Its sides toward the moon are pale with it, its other sides hollow and dark.
  for (let i = 0; i < 46; i++) { const x = p.between(-60, 1060), down = 8 + p.roll() * o.deep * 0.7, long = p.between(60, 170) * (0.5 + o.chop / 9), thick = (2 + o.chop * 1.5) * p.between(0.6, 1.6); if (rise(x + long / 2) > 1.5) { if (down < o.deep * 0.4) lit += sliver(x, down, long, thick * 0.8); } else hollow += sliver(x, down, long, thick * 1.5); }
  for (let i = 0; i < 58; i++) { const down = 6 + p.roll() ** 1.6 * o.deep * 1.3, long = p.between(26, 90) * (0.6 + down / o.deep), d = sliver(p.between(-40, 1080), down, long, (0.8 + o.chop * 0.24) * p.between(0.6, 1.4)); if (i % 3 === 0) dark += d; else light += d; }
  for (let x = -30; x < 1120; x += p.between(10, 26)) {
    const k = rise(x) / 9;
    if (p.roll() > 0.2 + k) continue;
    foam += sliver(x, p.between(0, 3), p.between(20, 56), (0.8 + o.chop * 0.5) * p.between(0.6, 1.5));
    if (k > 0.35) { for (let j = 0; j < 2; j++) lace += sliver(x + p.between(-20, 16), p.between(6, 14 + o.chop * 3), p.between(18, 46), (0.4 + o.chop * 0.18) * p.between(0.6, 1.4)); for (let j = 0; j < 4; j++) { const up = p.roll(); drops += `<circle cx="${f(x + p.between(-10, 16) + up * 16)}" cy="${f(y(x) - 2 - up * (6 + o.chop * 4))}" r="${f((0.7 + o.chop * 0.3) * p.between(0.4, 1.1) * (1.1 - up * 0.6))}"/>`; } }
  }
  let warm = "", hot = "";
  for (let i = 0; i < 19; i++) { const k = p.roll() ** 1.3, down = 3 + k * o.deep * 0.6, x = FIRE[0] + (p.roll() - 0.5) * o.wide * (1.5 - k * 0.6), long = p.between(0.16, 0.5) * o.wide, thick = (0.9 + o.chop * 0.3) * p.between(0.6, 1.3); if (!out) p.lives.glints.push({ x, y: y(x) + down, w: long, h: 2.4, color: FLAME.glow }); warm += sliver(x - long * 0.6, down, long * 1.2, thick * 1.7); hot += sliver(x - long * 0.4, down, long * 0.8, thick * 0.8); }
  const body = `${line(crest)}L1300 ${H + 10}L-40 ${H + 10}Z`, tall: readonly [number, number, number, number] = [0, high, 0, high + o.deep];
  const paint = (d: string, color: string, a: number) => `<path d="${d}" fill="${color}" fill-opacity="${f(a * 10) === "0" ? 0 : a.toFixed(2)}"/>`;
  return `<path d="${body}" fill="${p.lin([[0, o.top], [0.32, o.mid], [0.8, o.foot], [1, o.foot]], [0, 1], tall)}"/>` + paint(hollow, N.deep, 0.34) + paint(lit, N.haze, 0.16) + paint(dark, N.deep, 0.42) + paint(light, N.rim, 0.24) +
    `<path d="${line(crest)}" stroke="${N.rim}" stroke-opacity=".4" stroke-width="1.600" fill="none"/>` + paint(lace, N.rim, o.foam * 0.5) + (out ? "" : paint(warm, FLAME.edge, 0.42) + paint(hot, FLAME.glow, 0.85)) + paint(foam, "#e6f6f4", o.foam) + `<g fill="#e6f6f4" opacity="${o.foam}">${drops}</g>`;
}

/** What stands of the ship, nearest first: where each rib comes out of the sea, how high it went, how thick it is, and how much of it is left. */
const RIBS = [
  { x: 176, y: 880, h: 830, w: 33, left: 1 }, { x: 330, y: 860, h: 640, w: 27, left: 0.74 }, { x: 442, y: 830, h: 500, w: 22, left: 0.92 },
  { x: 520, y: 760, h: 380, w: 16, left: 0.46 }, { x: 580, y: 740, h: 300, w: 13, left: 0.62 }, { x: 628, y: 730, h: 240, w: 10, left: 0.36 },
] as const;
function ribs(p: Paint, from: number, to: number, out: boolean): string {
  /** A place on a rib, and which way it goes there: out from the keel, round, and in again at the top. */
  const on = ({ x, y, h }: (typeof RIBS)[number], t: number): { at: P; way: P } => {
    const [a, b, c, d]: readonly [P, P, P, P] = [[x, y], [x - h * 0.3, y - h * 0.3], [x - h * 0.24, y - h * 0.86], [x + h * 0.2, y - h]], u = 1 - t, of = (k: 0 | 1) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k], go = (k: 0 | 1) => u * u * (b[k] - a[k]) + 2 * u * t * (c[k] - b[k]) + t * t * (d[k] - c[k]), n = Math.hypot(go(0), go(1)) || 1;
    return { at: [of(0), of(1)], way: [go(0) / n, go(1) / n] };
  };
  let all = "";
  for (let i = to - 1; i >= from; i--) {
    const rib = RIBS[i]!, n = 22, a: P[] = [], b: P[] = [], far = i / 7;
    for (let k = 0; k <= n; k++) { const t = (rib.left * k) / n, { at: [x, y], way } = on(rib, t), w = rib.w * (1.08 - 0.5 * t) * p.between(0.95, 1.05); a.push([x + way[1] * w, y - way[0] * w]); b.push([x - way[1] * w, y + way[0] * w]); }
    // Broken off, it ends in splinters.
    const { at: top, way } = on(rib, rib.left), w = rib.w * (1.08 - 0.5 * rib.left), split = (across: number, up: number): P => [top[0] + way[1] * w * across + way[0] * w * up, top[1] - way[0] * w * across + way[1] * w * up], tips: P[] = rib.left > 0.95 ? [split(0.7, 0.5), split(-0.5, 0.7)] : [split(0.8, 1.5), split(0.4, 0.5), split(0, 2.3), split(-0.35, 0.7), split(-0.8, 1.7)];
    const deep = (q: P): P => [q[0] + rib.w * 0.72, q[1] + rib.w * 0.16], face = line([...a, ...tips, ...[...b].reverse()], true), side = line([...a.map(deep), ...tips.map(deep), ...[...b].reverse().map(deep)], true);
    all += `<path d="${side}" fill="${p.lin([[0, out ? "#152638" : "#6b4a3c"], [0.45, out ? "#0f1d2e" : "#33272f"], [1, "#081020"]], [0, 1], [0, rib.y - rib.h, 0, rib.y - 40])}"/><path d="${face}" fill="${p.lin([[0, mix("#1d3346", "#2b4d5e", far)], [0.5, mix("#0d1b2b", "#1a3648", far)], [1, "#060d1a"]], [0, 1], [0, rib.y - rib.h, 0, rib.y - 40])}"/>`;
    // Its grain, the holes its nails left, the weed on it.
    let grain = "", weed = "", nails = "";
    for (const off of [-0.45, 0.05, 0.5]) { const from_ = p.between(0.02, 0.3), to_ = p.between(0.5, 0.94); grain += curve(Array.from({ length: 9 }, (_, k): P => { const { at: [x, y], way: [ux, uy] } = on(rib, rib.left * (from_ + ((to_ - from_) * k) / 8)), o = rib.w * (off + p.between(-0.06, 0.06)); return [x + uy * o, y - ux * o]; })); }
    for (let k = 1; k < 7; k++) { const { at: [x, y] } = on(rib, rib.left * k * 0.15); nails += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(rib.w * 0.13)}"/>`; }
    for (let k = 0; k < 9; k++) { const { at: [x, y], way: [ux, uy] } = on(rib, rib.left * p.between(0.12, 0.5)), o = rib.w * p.between(-0.9, 0.9), long = rib.w * p.between(0.7, 2.2); weed += `M${f(x + uy * o)} ${f(y - ux * o)}q${f(p.between(-6, 6))} ${f(long * 0.5)} ${f(p.between(-3, 5))} ${f(long)}`; }
    all += `<path d="${grain}" stroke="#040914" stroke-opacity=".7" stroke-width="${f(rib.w * 0.09)}" fill="none"/><path d="${weed}" stroke="#1f4a42" stroke-width="${f(rib.w * 0.16)}" stroke-linecap="round" fill="none" opacity=".9"/><g fill="#040914">${nails}</g>`;
    all += `<path d="${line(a)}" stroke="${N.rim}" stroke-opacity="${f(0.75 - far * 0.4)}" stroke-width="${f(1.4 + rib.w * 0.05)}" fill="none" stroke-linejoin="round"/>` + (out ? "" : `<path d="${line(b.slice(4).map(deep))}" stroke="${p.about([[0, FLAME.glow], [0.45, FLAME.edge, 0.8], [1, FLAME.ember, 0.12]], ...FIRE, 640)}" stroke-width="${f(1.4 + rib.w * 0.07)}" fill="none" stroke-linejoin="round"/><path d="${line(tips)}" stroke="${N.rim}" stroke-opacity=".3" stroke-width="1.400" fill="none"/>`);
  }
  if (from === 0) {
    // Two of her planks still hang on, and a rope from the tallest to the next.
    const plank = (t0: number, t1: number, k0: number, k1: number, wide: number) => { const mix2 = (q: P, r: P, k: number): P => [q[0] + (r[0] - q[0]) * k, q[1] + (r[1] - q[1]) * k], l = on(RIBS[k0]!, t0).at, r = on(RIBS[k1]!, t1).at, l2 = mix2(l, r, -0.32), r2 = mix2(l, r, 1.22), d = line([l2, [l2[0] + 12, l2[1] + wide * 0.4], [l2[0] - 6, l2[1] + wide], [r2[0] - 8, r2[1] + wide * 0.86], [r2[0] + 10, r2[1] + wide * 0.5], [r2[0] - 4, r2[1]]], true); return `<path d="${d}" fill="${p.lin([[0, "#1c3548"], [1, "#08121f"]])}"/><path d="${line([l2, [r2[0] - 4, r2[1]]])}" stroke="${N.rim}" stroke-opacity=".55" stroke-width="2.200" fill="none"/><path d="${line([mix2(l2, r2, 0.1), mix2(l2, r2, 0.9)])}" transform="translate(0 ${f(wide * 0.5)})" stroke="#040914" stroke-opacity=".7" stroke-width="2.500"/>`; };
    const [q0, q1] = [on(RIBS[0], 0.8).at, on(RIBS[1], 0.62).at];
    all += plank(0.36, 0.38, 0, 1, 44) + `<path d="M${f(q0[0])} ${f(q0[1])}Q${f((q0[0] + q1[0]) / 2 - 20)} ${f(Math.max(q0[1], q1[1]) + 110)} ${f(q1[0])} ${f(q1[1])}M${f(q0[0] + 6)} ${f(q0[1] + 8)}q26 90 6 190" stroke="#0a1422" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M${f(q0[0])} ${f(q0[1])}Q${f((q0[0] + q1[0]) / 2 - 20)} ${f(Math.max(q0[1], q1[1]) + 110)} ${f(q1[0])} ${f(q1[1])}M${f(q0[0] + 6)} ${f(q0[1] + 8)}q26 90 6 190" stroke="#56707c" stroke-width="2.200" fill="none" stroke-linecap="round" stroke-dasharray="5 4"/>`;
  }
  return all;
}
const mix = (a: string, b: string, k: number): string => `#${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, "0")).join("")}`;
