// The Old Shark (Act 3), from under the water, looking up: the sea's bright skin over us with the darkened moon broken on
// it, his belly across all of it, and in front of his snout one small warm light, which is Pip.

import type { P } from "./kit.ts";
import { FLAME, H, Paint, W, curve, f, line, nights } from "./kit.ts";

const N = nights[2];
/** The darkened moon through the water, and Pip's light on it. */
const MOON = { x: 548, y: 128, r: 56 } as const, LIGHT: P = [196, 148];

/** His keel, from the snout to the tail, as a row of places a few px apart. */
const KEEL = ((): readonly { at: P; along: P }[] => {
  const [a, b, c, d]: readonly P[] = [[286, 244], [470, 400], [700, 600], [1330, 560]] as const as readonly P[], all: { at: P; along: P }[] = [];
  for (let i = 0; i <= 200; i++) {
    const t = i / 200, u = 1 - t, of = (k: 0 | 1) => u * u * u * a![k] + 3 * u * u * t * b![k] + 3 * u * t * t * c![k] + t * t * t * d![k], go = (k: 0 | 1) => u * u * (b![k] - a![k]) + 2 * u * t * (c![k] - b![k]) + t * t * (d![k] - c![k]), n = Math.hypot(go(0), go(1));
    all.push({ at: [of(0), of(1)], along: [go(0) / n, go(1) / n] });
  }
  return all;
})();
/** A place on him: `s` of the way down his keel, `w` px to the side of it (above 0: up the page). */
const on = (s: number, w: number): P => { const { at, along } = KEEL[Math.max(0, Math.min(200, Math.round(s * 200)))]!; return [at[0] + along[1] * w, at[1] - along[0] * w]; };
/** Half his breadth, from the snout back. */
const BROAD: readonly P[] = [[0, 0], [0.005, 14], [0.02, 32], [0.05, 54], [0.1, 80], [0.16, 104], [0.24, 130], [0.32, 143], [0.4, 142], [0.5, 126], [0.6, 102], [0.7, 74], [0.8, 46], [0.88, 28], [0.94, 20], [1, 18]];
const flank = (k: number, from = 0): string => { const side = BROAD.filter(([s]) => s >= from); return curve([...side.map(([s, w]) => on(s, w * k)), ...side.slice(from === 0 ? 1 : 0).map(([s, w]) => on(s, -w * k)).reverse()], true); };

export function shark(): string {
  const p = new Paint(N, 0, 61);
  p.moon = [MOON.x, MOON.y];
  p.add(`<rect width="${W}" height="${H}" fill="${p.about([[0, "#c98a94"], [0.1, "#9a5a77"], [0.26, "#623660"], [0.5, "#331c49"], [0.78, "#170e2b"], [1, N.deep]], MOON.x, MOON.y, 980)}"/>`);
  p.add(skin(p), beams(p, 17, 0.2), brokenMoon(p));
  for (let i = 0; i < 16; i++) p.lives.motes.push({ x: p.between(60, 860), y: p.between(160, 820), r: p.between(1.5, 2.6), color: N.rim });
  p.add(blood(p), pipsLight(p));
  // The deep, that closes in from below.
  p.add(`<rect width="${W}" height="${H}" fill="${p.lin([[0, N.deep, 0], [0.45, N.deep, 0.1], [1, N.deep, 0.86]])}"/>`);
  p.add(body(p));
  p.add(beams(p, 6, 0.09), motes(p));
  p.add(`<rect x="700" width="${W - 700}" height="${H}" fill="${p.lin([[0, N.deep, 0], [0.3, N.deep, 0.66], [1, N.deep, 0.92]], [1, 0])}"/>`);
  return p.svg();
}

/** The skin of the sea from beneath: slivers of light where a ripple turns to the moon, close by it and thinning out, and the dark hollows between. */
function skin(p: Paint): string {
  let bright = "", mid = "", dim = "", dark = "";
  for (let i = 0; i < 760; i++) {
    const far = 40 + p.roll() ** 1.35 * 960, a = p.between(0, Math.PI * 2), x = MOON.x + Math.cos(a) * far * 1.2, y = MOON.y + Math.sin(a) * far * 0.96;
    if (x > 1200 || y > H + 20 || y < -20 || x < -40) continue;
    // Each lies across the way to the light, but flatter: it is a ceiling of water, not a well.
    const across = Math.atan(-Math.cos(a) / (Math.sin(a) || 0.01)), turn = across * 0.42 + p.between(-0.2, 0.2), long = (9 + far * 0.075) * p.between(0.5, 1.5), thick = (1.6 + far * 0.004) * p.between(0.6, 1.5);
    const [c, s] = [Math.cos(turn), Math.sin(turn)], sag = long * p.between(0.06, 0.26), at = (u: number, v: number) => `${f(x + c * u - s * v)} ${f(y + s * u + c * v)}`;
    const d = `M${at(-long, 0)}Q${at(-long * 0.2, -sag - thick)} ${at(long, 0)}Q${at(long * 0.1, -sag + thick)} ${at(-long, 0)}Z`;
    if (i % 4 === 0) dark += `M${at(-long * 1.5, 0)}Q${at(0, sag * 1.6 + 7)} ${at(long * 1.5, 0)}Q${at(0, sag * 1.6 - 7)} ${at(-long * 1.5, 0)}Z`; else if (far < 190) bright += d; else if (far < 430) mid += d; else dim += d;
  }
  const fill = (d: string, color: string, a: number) => `<path d="${d}" fill="${color}" fill-opacity="${a}"/>`;
  return fill(dark, N.deep, 0.36) + fill(dim, N.haze, 0.26) + fill(mid, N.rim, 0.42) + fill(bright, N.moon, 0.72);
}

/** Its light coming down through the water. */
function beams(p: Paint, n: number, a: number): string {
  let all = "";
  for (let i = 0; i < n; i++) {
    const at = p.between(0.24, 2.7), wide = p.between(0.012, 0.045), far = 1000, from = MOON.r * 1.3;
    all += `M${f(MOON.x + Math.cos(at - wide * 0.4) * from)} ${f(MOON.y + Math.sin(at - wide * 0.4) * from)}L${f(MOON.x + Math.cos(at - wide) * far)} ${f(MOON.y + Math.sin(at - wide) * far)}L${f(MOON.x + Math.cos(at + wide) * far)} ${f(MOON.y + Math.sin(at + wide) * far)}L${f(MOON.x + Math.cos(at + wide * 0.4) * from)} ${f(MOON.y + Math.sin(at + wide * 0.4) * from)}Z`;
  }
  return `<path d="${all}" fill="${p.about([[0, N.moon, a * 1.4], [0.35, N.rim, a], [1, N.haze, 0]], MOON.x, MOON.y, 940)}"/>`;
}

/** The moon with the dark across it, as the moving water has it: its ring pulled to and fro, and slivers of it cast off. */
function brokenMoon(p: Paint): string {
  const { x, y, r } = MOON, wag = (v: number) => 7 * Math.sin(v * 0.115) + 3.4 * Math.sin(v * 0.31 + 1);
  const round = (k: number, dx: number, dy: number) => curve(Array.from({ length: 72 }, (_, i): P => { const a = (i / 72) * Math.PI * 2, v = Math.sin(a) * r * k + dy; return [x + Math.cos(a) * r * k + dx + wag(v), y + v]; }), true);
  let cast = "";
  for (let i = 0; i < 26; i++) {
    const a = p.between(0, Math.PI * 2), far = r * p.between(1.06, 1.5), at: P = [x + Math.cos(a) * far * 1.15, y + Math.sin(a) * far], w = p.between(7, 21);
    cast += `M${f(at[0] - w)} ${f(at[1])}Q${f(at[0])} ${f(at[1] - 4.5)} ${f(at[0] + w)} ${f(at[1])}Q${f(at[0])} ${f(at[1] + 4.5)} ${f(at[0] - w)} ${f(at[1])}Z`;
    p.lives.glints.push({ x: at[0], y: at[1], w: w * 1.5, h: 3, color: N.moon });
  }
  return `<circle cx="${x}" cy="${y}" r="${r * 4.2}" fill="${p.rad([[0, N.moon, 0.62], [0.2, N.moon, 0.42], [0.45, N.rim, 0.16], [1, N.haze, 0]])}"/><path d="${round(1.04, 0, 0)}" fill="#fff4e4"/><path d="${round(0.92, -4, -3)}" fill="${N.zenith}"/><path d="${cast}" fill="#fff4e4" fill-opacity=".85"/>`;
}

/** Pip's boat from under her, no longer than one of the shark's teeth is wide, and his lantern broken on the water beside it. */
function pipsLight(p: Paint): string {
  const [x, y] = LIGHT;
  let slices = "", rings = "";
  for (let i = 0; i < 11; i++) {
    const t = (i - 5) / 5, w = 26 * Math.sqrt(1 - t * t * 0.86) * p.between(0.7, 1.15), off = Math.sin(i * 2.2) * 6, yy = y + t * 31;
    slices += `M${f(x + off - w)} ${f(yy)}Q${f(x + off)} ${f(yy - 5.5)} ${f(x + off + w)} ${f(yy)}Q${f(x + off)} ${f(yy + 5.5)} ${f(x + off - w)} ${f(yy)}Z`;
    p.lives.glints.push({ x: x + off, y: yy, w: w * 1.6, h: 3, color: FLAME.glow });
  }
  for (const r of [58, 84, 116]) for (let k = 0; k < 5; k++) { const a = p.between(0, 6.28), b = a + p.between(0.4, 0.95); rings += `M${f(x + Math.cos(a) * r * 1.15)} ${f(y + Math.sin(a) * r * 0.8)}A${f(r * 1.15)} ${f(r * 0.8)} 0 0 1 ${f(x + Math.cos(b) * r * 1.15)} ${f(y + Math.sin(b) * r * 0.8)}`; }
  p.onlyLight(x, y, 60);
  p.lives.lamps.push({ x, y: y + 20, h: 44 });
  const hull = "M-66 0Q-40 -19 6 -19Q46 -17 68 0Q46 17 6 19Q-40 19 -66 0Z";
  return p.glow(x, y, 250, 0.95) + `<path d="${rings}" stroke="${FLAME.glow}" stroke-opacity=".6" stroke-width="2.400" fill="none" stroke-linecap="round"/><path d="${slices}" fill="${FLAME.edge}" transform="translate(${f(-x * 0.16)} ${f(-y * 0.16)}) scale(1.16)" opacity=".8"/><path d="${slices}" fill="${FLAME.glow}"/><path d="${slices}" fill="${FLAME.heart}" transform="translate(${f(x * 0.42)} ${f(y * 0.42)}) scale(.58)"/>` +
    `<g transform="translate(${x - 62} ${y + 18}) rotate(-38)"><path d="M10 -40L22 -20M6 42L18 20" stroke="#1a1020" stroke-width="4" stroke-linecap="round"/><path d="${hull}" fill="${p.lin([[0, "#50303a"], [0.4, "#241524"], [1, "#130c1c"]], [0, 1])}"/><path d="M-62 0Q0 4 66 0" stroke="#0c0714" stroke-width="4" fill="none"/><path d="M-20 -17Q8 -21 34 -15Q56 -9 67 0Q50 13 28 17" fill="none" stroke="${FLAME.glow}" stroke-width="2.600" stroke-linecap="round" opacity=".9"/><path d="M-50 -7Q0 -13 58 -5M-50 7Q0 13 58 5" stroke="#6b4040" stroke-width="1.400" stroke-opacity=".6" fill="none"/></g>`;
}

/** What he has followed: a thread of blood, coming down to him. */
function blood(p: Paint): string {
  const [x, y] = [LIGHT[0] - 44, LIGHT[1] + 40], strand = (o: number) => `M${f(x + o)} ${f(y)}C${f(x - 26 + o * 2)} ${f(y + 60)} ${f(x + 74 - o)} ${f(y + 52)} ${f(x + 66 + o)} ${f(y + 104)}S${f(x + 132 - o * 2)} ${f(y + 128 + o)} ${f(x + 160)} ${f(y + 82 + o)}`;
  return `<g fill="none" stroke-linecap="round"><path d="${strand(0)}" stroke="#b3274a" stroke-opacity=".3" stroke-width="17"/><path d="${strand(5)}" stroke="#d63b57" stroke-opacity=".55" stroke-width="5"/><path d="${strand(-7)}" stroke="#ef6a72" stroke-opacity=".55" stroke-width="2.200"/><path d="${strand(12)}" stroke="#b3274a" stroke-opacity=".6" stroke-width="2.600"/></g>`;
}

function body(p: Paint): string {
  // His two broad fins, his small ones, his tail far back: each lit along the edge that goes before.
  const fin = (side: 1 | -1, out: number, back: number) => curve([[0.235, 96], [0.262, 118 + out * 0.2], [0.262 + back * 0.32, 118 + out * 0.62], [0.262 + back * 0.72, 118 + out * 0.93], [0.262 + back * 0.95, 118 + out], [0.262 + back * 0.97, 118 + out * 0.95], [0.262 + back * 0.74, 118 + out * 0.6], [0.262 + back * 0.68, 118 + out * 0.3], [0.262 + back * 0.8, 128], [0.4, 90]].map(([s, w]) => on(s!, side * w!)));
  const low = (side: 1 | -1) => curve([on(0.6, side * 70), on(0.68, side * 128), on(0.725, side * 150), on(0.715, side * 104), on(0.735, side * 40)]);
  const shaded = (side: 1 | -1, s: number, w: number, d: string) => { const [a, b] = [on(s, side * w), on(s + 0.13, side * (w - 30))]; return `<path d="${d}" fill="${p.lin([[0, side === 1 ? "#a77590" : "#71507a"], [0.16, side === 1 ? "#6a4668" : "#4c3560"], [0.5, "#33234b"], [1, "#1a1230"]], [0, 1], [...a, ...b])}"/><path d="${d}" fill="none" stroke="${N.rim}" stroke-opacity="${side === 1 ? 0.75 : 0.42}" stroke-width="2.200"/>`; };
  const ray = (side: 1 | -1, out: number, back: number) => [0.3, 0.5, 0.7].map((k) => curve([on(0.3 + k * 0.05, side * 130), on(0.27 + back * k * 0.72, side * (118 + out * 0.5)), on(0.262 + back * (0.62 + k * 0.32), side * (118 + out * 0.84))])).join("");
  const tail = line([on(0.94, 16), [1420, 330], [1392, 470], on(0.995, 0), [1440, 700], [1360, 640], on(0.94, -16)], true);
  const limbs = shaded(1, 0.33, 250, fin(1, 292, 0.33)) + shaded(-1, 0.3, 250, fin(-1, 318, 0.23)) + shaded(1, 0.65, 96, low(1)) + shaded(-1, 0.65, 96, low(-1)) + `<path d="${tail}" fill="#241936"/><path d="${ray(1, 292, 0.33) + ray(-1, 318, 0.23)}" stroke="#120b20" stroke-opacity=".34" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  // From beneath he is pale along the middle and dark at his sides.
  const whole = flank(1), tones = Array.from({ length: 9 }, (_, i) => `<path d="${flank(0.94 - i * 0.075, 0.004 + i * 0.004)}" fill="${mix("#5a4870", "#cdb2b8", (i + 1) / 9)}"/>`).join("");
  const lit = p.carve(`<path d="${whole}" fill="#5a4870"/>${tones}`, [262, 214, 860, 420], { round: 22, high: 40, dark: "#372648", lights: [{ x: MOON.x + 60, y: MOON.y - 40, z: 30, color: "#d98fae", k: 0.9 }, { x: 330, y: 700, z: 300, color: "#6a6ab4", k: 0.34 }] });
  const warm = `<path d="${whole}" fill="${p.about([[0, FLAME.glow, 0.95], [0.3, FLAME.edge, 0.6], [0.62, FLAME.ember, 0.22], [1, FLAME.ember, 0]], ...LIGHT, 330)}"/>`;
  const rim = `<path d="${whole}" fill="none" stroke="${p.about([[0, FLAME.heart, 1], [0.34, FLAME.glow, 0.9], [0.62, N.rim, 0.5], [1, N.rim, 0.6]], ...LIGHT, 460)}" stroke-width="2.600"/>`;
  const crease = [1, -1].map((side) => `<path d="${curve([on(0.25, side * 128), on(0.33, side * 112), on(0.41, side * 128)])}" stroke="#120b20" stroke-opacity=".4" stroke-width="7" fill="none" stroke-linecap="round"/>`).join("");
  let gills = "", glow = "";
  for (const side of [1, -1]) for (let i = 0; i < 5; i++) { const s = 0.186 + i * 0.018, w = 108 + i * 5, d = curve([on(s - 0.008, side * (w + 6)), on(s + 0.012, side * w * 0.8), on(s + 0.006, side * w * 0.52)]); gills += d; glow += d; }
  // His mouth, a bow across the underside, and what is in it.
  const bow = (front: number, back: number, k: number) => curve([-1, -0.72, -0.36, 0, 0.36, 0.72, 1].map((t) => on(front + (back - front) * Math.abs(t) ** 2.1, t * k))), upper = bow(0.074, 0.142, 72), lower = bow(0.106, 0.145, 68);
  const gape = `${upper}L${curve([1, 0.72, 0.36, 0, -0.36, -0.72, -1].map((t) => on(0.108 + 0.036 * Math.abs(t) ** 2.1, t * 68))).slice(1)}Z`;
  let teeth = "", under = "";
  for (let i = -8; i <= 8; i++) {
    const t = i / 8.8, h = 0.021 * (1 - Math.abs(t) * 0.55), s = 0.074 + 0.068 * Math.abs(t) ** 2.1, half = 3.8, [a, b, c] = [on(s + 0.004 * Math.abs(t), t * 72 - half), on(s + h, t * 70), on(s + 0.004 * Math.abs(t), t * 72 + half)];
    if (i !== 3) teeth += line([a, b, c], true);
    if (i > -7 && i < 7) { const v = (i + 0.5) / 8.2, q = 0.109 + 0.036 * Math.abs(v) ** 2.1; under += line([on(q, v * 68 - 3.4), on(q - 0.013, v * 68), on(q, v * 68 + 3.4)], true); }
  }
  const mouth = `<path d="${gape}" fill="#1c0714"/><path d="${under}" fill="#cfa9a6"/><path d="${teeth}" fill="#ffe9cf"/><path d="${upper}" stroke="#2a1628" stroke-width="5" fill="none" stroke-linecap="round"/><path d="${lower}" stroke="${N.rim}" stroke-opacity=".3" stroke-width="2.500" fill="none" transform="translate(5 5)"/>`;
  const eye = (side: 1 | -1) => { const [x, y] = on(0.1, side * 71); return `<g transform="translate(${f(x)} ${f(y)}) rotate(${side === 1 ? 12 : 66})"><ellipse rx="11" ry="6.500" fill="#1a0f22"/><ellipse rx="8" ry="4.600" fill="#5c3a3c"/><ellipse rx="3" ry="4.600" fill="#0c0612"/><path d="M-6 ${side * -2.4}Q-1 ${side * -5} 5 ${side * -3}" stroke="${FLAME.heart}" stroke-width="1.800" fill="none" stroke-linecap="round"/></g>`; };
  const face = ([1, -1] as const).map((side) => `<path d="${curve([on(0.034, side * 20), on(0.044, side * 28), on(0.04, side * 38)])}" stroke="#1a0f24" stroke-width="5.500" fill="none" stroke-linecap="round"/>` + eye(side)).join("");
  // Old hurts: long pale scars, a bite out of a fin, and an iron still in his side with its rope.
  const scar = (points: readonly P[], w: number) => { const d = curve(points.map(([s, o]) => on(s, o))); return `<path d="${d}" stroke="#1c1129" stroke-opacity=".6" stroke-width="${w + 3}" fill="none" stroke-linecap="round" transform="translate(2 3)"/><path d="${d}" stroke="#dcb9bf" stroke-opacity=".72" stroke-width="${w}" fill="none" stroke-linecap="round"/>`; };
  const scars = scar([[0.21, -46], [0.27, -12], [0.35, 8]], 3) + scar([[0.235, -58], [0.29, -28], [0.35, -14]], 2.4) + scar([[0.42, 60], [0.46, 10], [0.52, -30]], 2.6) + scar([[0.13, 30], [0.17, 44], [0.2, 40]], 2);
  const [hx, hy] = on(0.47, -74);
  const iron = `<path d="M${f(hx - 74)} ${f(hy + 104)}C${f(hx - 150)} ${f(hy + 150)} ${f(hx - 60)} ${f(hy + 190)} ${f(hx - 110)} ${f(hy + 270)}" stroke="#5d4a5e" stroke-width="3.400" fill="none"/><path d="M${f(hx)} ${f(hy)}L${f(hx - 82)} ${f(hy + 116)}" stroke="#120a1c" stroke-width="11" stroke-linecap="round"/><path d="M${f(hx - 2)} ${f(hy)}L${f(hx - 83)} ${f(hy + 114)}" stroke="#9c7f8a" stroke-width="4" stroke-linecap="round"/><ellipse cx="${f(hx)}" cy="${f(hy)}" rx="13" ry="9" fill="#120a1c" opacity=".7"/>`;
  return limbs + lit + warm + `<g clip-path="${p.clip(whole)}">${crease}<path d="${gills}" stroke="#140c22" stroke-opacity=".85" stroke-width="6.500" fill="none" stroke-linecap="round"/><path d="${glow}" stroke="${N.rim}" stroke-opacity=".32" stroke-width="2" fill="none" stroke-linecap="round" transform="translate(4 4)"/></g>` + rim + scars + mouth + face + iron;
}

const mix = (a: string, b: string, k: number): string => `#${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, "0")).join("")}`;

/** What hangs in the water between us and him. */
function motes(p: Paint): string {
  let out = "";
  for (let i = 0; i < 70; i++) out += `<circle cx="${f(p.between(0, 1000))}" cy="${f(p.between(20, H))}" r="${f(p.between(0.8, 2.4))}" opacity="${f(p.between(0.2, 0.7))}"/>`;
  return `<g fill="${N.rim}">${out}</g>`;
}
