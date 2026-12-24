// The Stinging Net (Act 1), from inside the net: live jellyfish crowd all its edges in their own blue light, what is bright
// lies under them, and between the ropes are Pip's face, large, and the hand he has put in.

import type { P } from "./kit.ts";
import { FLAME, H, Paint, W, curve, f, nights } from "./kit.ts";

const N = nights[0], BLUE = { heart: "#eaffff", pale: "#a8f2f6", glow: "#4fc4e6", deep: "#1b5f9c", dark: "#0c2a58" } as const;
/** Where his hand has come through, and how wide it has pulled the ropes apart. */
const HAND = { x: 386, y: 560, r: 104 } as const, MID: P = [500, 420];

export function net(): string {
  const p = new Paint(N, 640, 23);
  p.moon = [900, -80];
  p.add(`<rect width="${W}" height="${H}" fill="${p.lin([[0, "#081a34"], [0.45, "#123a56"], [0.7, "#2a6274"], [0.715, "#0d2c46"], [1, N.deep]])}"/>`);
  let stars = "";
  for (let i = 0; i < 60; i++) { const x = p.between(0, 1000), y = p.between(0, 480), r = p.between(0.8, 2.1); if (r > 1.5) p.lives.stars.push({ x, y, r }); stars += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" opacity="${f(p.between(0.3, 0.9))}"/>`; }
  p.add(`<g fill="#e9f0ff">${stars}</g>`, p.hills(642, 60, N.far, -40, 700), p.hills(642, 40, N.mid, 500, 1200));
  // The quay he stands on, wet, with what is in the net shining on it.
  let boards = "";
  for (let i = -12; i <= 14; i++) boards += `M${500 + i * 74} 738L${500 + i * 122} ${H}`;
  p.add(`<path d="M-20 738H1240V${H}H-20Z" fill="${p.about([[0, "#a8704a"], [0.34, "#5a4448"], [0.75, "#1c3148"], [1, "#0a1830"]], 540, 800, 620)}"/><path d="${boards}" stroke="#081426" stroke-opacity=".8" stroke-width="5"/><path d="M-20 738H1240" stroke="${BLUE.pale}" stroke-opacity=".6" stroke-width="2.500"/><ellipse cx="482" cy="770" rx="150" ry="17" fill="#050b16" opacity=".6"/>`);
  p.cool(60, 200, 760, 1, "#4fc4ff"); p.cool(900, 180, 700, 0.75, "#58b8ff");
  p.add(p.glow(500, 940, 560, 0.75));
  p.add(p.pip(492, 772, 620, { stance: "gropes", look: [-3, 16], eye: { near: 1.4, at: 0.6 }, shines: 150 }));
  p.add(ropes(p));
  // Those behind first, and dimmer; then the near ones, that the edge of the picture cuts.
  const jellies = [
    [96, 452, 104, 58, 0], [890, 520, 100, -62, 0], [612, -14, 100, 8, 0],
    [880, 190, 172, -108, 1], [212, 96, 188, 128, 1], [28, 716, 190, 42, 1], [812, 836, 150, -30, 1], [286, 846, 128, 14, 1],
  ] as const;
  for (const [x, y, r, turn, near] of jellies.slice(0, 3)) p.add(jelly(p, x, y, r, turn, near));
  p.add(gold(p));
  for (const [x, y, r, turn, near] of jellies.slice(3)) p.add(jelly(p, x, y, r, turn, near));
  for (let i = 0; i < 10; i++) p.lives.motes.push({ x: p.between(120, 860), y: p.between(120, 780), r: p.between(1.6, 2.8), color: BLUE.pale });
  p.add(`<rect x="660" width="${W - 660}" height="${H}" fill="${p.lin([[0, N.deep, 0], [0.32, N.deep, 0.66], [1, N.deep, 0.92]], [1, 0])}"/>`);
  return p.svg();
}

/** The net round us, bulging, one of its meshes pulled wide by his wrist. */
function ropes(p: Paint): string {
  const bend = (x: number, y: number): P => {
    const dx = x - MID[0], dy = y - MID[1], k = 1 + (dx * dx + dy * dy) / 1500000, u = MID[0] + dx * k, v = MID[1] + dy * k, hx = u - HAND.x, hy = v - HAND.y, d = Math.hypot(hx, hy) || 1, out = Math.sqrt(d * d + HAND.r * HAND.r * Math.exp(-d / 190));
    return [HAND.x + (hx / d) * out, HAND.y + (hy / d) * out];
  };
  const [wide, tall] = [77, 98], knots: P[] = [];
  let all = "";
  for (const way of [1, -1]) for (let i = -9; i <= 9; i++) {
    const pts: P[] = [];
    for (let k = -20; k <= 20; k++) { const v = k * 0.5, u = i * 2 + way * v; pts.push(bend(HAND.x + (u + 0) * wide + Math.sin(i * 3 + k) * 2, HAND.y + (v + 1) * tall)); }
    const seen = pts.filter(([x, y]) => x > -120 && x < 1240 && y > -120 && y < H + 120);
    if (seen.length > 1) all += curve(seen);
  }
  for (let i = -9; i <= 9; i++) for (let k = -10; k <= 10; k++) if ((i + k) % 2 === 0) { const [x, y] = bend(HAND.x + i * wide, HAND.y + (k + 1) * tall); if (x > -20 && x < 1160 && y > -20 && y < H + 20) knots.push([x, y]); }
  const knot = (dx: number, dy: number, rx: number, ry: number) => knots.map(([x, y]) => `M${f(x + dx - rx)} ${f(y + dy)}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`).join("");
  let drops = "";
  for (const [x, y] of knots) if (p.roll() < 0.4) drops += `<path d="M${f(x)} ${f(y + 8)}q-5 9 0 13q5 -4 0 -13Z"/>`;
  return `<g fill="none" stroke-linecap="round"><path d="${all}" stroke="#040a16" stroke-width="12"/><path d="${all}" stroke="#34505e" stroke-width="8"/><path d="${all}" stroke="#0e2234" stroke-width="8" stroke-dasharray="3 8"/><path d="${all}" stroke="${BLUE.pale}" stroke-opacity=".75" stroke-width="1.800" transform="translate(-2 -2.500)"/></g><path d="${knot(0, 0, 11, 9)}" fill="#040a16"/><path d="${knot(0, -0.5, 8.5, 6.5)}" fill="#45646f"/><path d="${knot(-2, -3, 4, 2)}" fill="${BLUE.pale}"/><g fill="${BLUE.heart}" opacity=".85">${drops}</g>`;
}

/** What is bright under them: gold buttons, on the bottom of the net. */
function gold(p: Paint): string {
  const button = (x: number, y: number, r: number, turn: number) => {
    let holes = "";
    for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) holes += `<ellipse cx="${f(u * r * 0.2)}" cy="${f(v * r * 0.11)}" rx="${f(r * 0.1)}" ry="${f(r * 0.065)}"/>`;
    return `<g transform="translate(${x} ${y}) rotate(${turn})"><ellipse cy="${f(r * 0.16)}" rx="${r}" ry="${f(r * 0.56)}" fill="#7a3a1e"/><ellipse rx="${r}" ry="${f(r * 0.56)}" fill="${p.lin([[0, "#ffe9a0"], [0.45, "#ffc24e"], [1, "#ea8a2e"]], [0.4, 1])}"/><ellipse rx="${f(r * 0.74)}" ry="${f(r * 0.4)}" fill="${p.lin([[0, "#d98a35"], [1, "#ffd98c"]], [0.3, 1])}"/><ellipse cy="${f(r * 0.03)}" rx="${f(r * 0.66)}" ry="${f(r * 0.34)}" fill="${p.lin([[0, "#ffd06a"], [1, "#ee9a38"]], [0.3, 1])}"/><g fill="#6a3018">${holes}</g><path d="M${f(-r * 0.8)} ${f(-r * 0.2)}Q${f(-r * 0.4)} ${f(-r * 0.5)} ${f(r * 0.1)} ${f(-r * 0.5)}" stroke="#fffbe6" stroke-width="${f(r * 0.06)}" stroke-linecap="round" fill="none"/></g>`;
  };
  const [x, y] = [520, 850];
  return `<circle cx="${x}" cy="${y}" r="300" fill="${p.rad([[0, FLAME.glow, 0.9], [0.24, FLAME.edge, 0.62], [0.56, FLAME.ember, 0.2], [1, FLAME.edge, 0]])}"/>` + ([[404, 838, 46, -12], [628, 836, 50, 10], [470, 812, 44, 6], [562, 806, 46, -8], [520, 838, 54, 2], [436, 876, 54, 8], [604, 882, 56, -6], [520, 892, 60, 0]] as const).map(([a, b, r, turn]) => button(a, b, r, turn)).join("");
}

/** A jellyfish, `r` across its bell, its arms hanging the way `turn` says (0: down). */
function jelly(p: Paint, x: number, y: number, r: number, turn: number, near: 0 | 1): string {
  const q = (u: number, v: number): string => `${f(u * r)} ${f(v * r)}`, w = (k: number): string => f(Math.max(0.8, k * r));
  // Its bell, with a scalloped hem.
  const lobes = 8, hem: string[] = [];
  for (let i = 0; i < lobes; i++) { const a = 1 - (2 * i) / lobes, b = 1 - (2 * (i + 1)) / lobes, m = (a + b) / 2, sag = (u: number) => 0.2 * (1 - u * u); hem.push(`Q${q(m * 1.02, 0.34 + sag(m) * 0.9)} ${q(b, 0.14 + sag(b))}`); }
  const bell = `M${q(-1, 0.14)}C${q(-1.08, -0.66)} ${q(-0.56, -0.98)} ${q(0, -0.98)}C${q(0.56, -0.98)} ${q(1.08, -0.66)} ${q(1, 0.14)}${hem.join("")}Z`;
  // Its thin stinging threads, and the four frilled arms in the middle of them.
  let threads = "", beads = "", canals = "";
  for (let i = 0; i < 15; i++) {
    const u = -0.92 + (i / 14) * 1.84, long = p.between(1, 2), sway = p.between(-0.3, 0.3), end = u * 1.12 + sway;
    threads += `M${q(u, 0.2)}C${q(u + sway * 0.8, 0.2 + long * 0.3)} ${q(end - sway * 1.1, 0.2 + long * 0.66)} ${q(end, 0.2 + long)}`;
    if (i % 2 === 0) beads += `<circle cx="${f(end * r)}" cy="${f((0.2 + long) * r)}" r="${w(0.018)}"/>`;
  }
  let arms = "";
  for (const u of [-0.32, -0.1, 0.13, 0.34]) {
    const long = p.between(0.9, 1.35), sway = p.between(-0.16, 0.16), left: P[] = [], right: P[] = [];
    for (let k = 0; k <= 9; k++) { const t = k / 9, v = 0.1 + t * long, c = u * (1 + t * 0.3) + Math.sin(t * 5 + u * 9) * 0.05 + sway * t, half = 0.1 * (1 - t * 0.86); left.push([(c - half - (k % 2) * 0.045 * (1 - t)) * r, v * r]); right.push([(c + half + ((k + 1) % 2) * 0.045 * (1 - t)) * r, v * r]); }
    arms += `${curve(left)}L${curve(right.reverse()).slice(1)}Z`;
  }
  for (let i = -6; i <= 6; i++) { const u = i / 6.6; canals += `M${q(u * 0.3, -0.62 + Math.abs(u) * 0.06)}Q${q(u * 0.86, -0.42)} ${q(u * 0.97, 0.12 + 0.17 * (1 - u * u))}`; }
  // The four rings one sees through its top.
  const rings = [[-0.36, -0.42, -24], [0.36, -0.42, 24], [-0.15, -0.6, -8], [0.17, -0.6, 8]].map(([u, v, a]) => `<path transform="translate(${q(u!, v!).replace(" ", ",")}) rotate(${a})" d="M${q(-0.14, 0.1)}C${q(-0.24, -0.16)} ${q(0.24, -0.16)} ${q(0.14, 0.1)}"/>`).join("");
  const k = near === 1 ? 1 : 0.72, lit = p.rad([[0, BLUE.heart, 0.95], [0.3, BLUE.pale, 0.86], [0.66, BLUE.glow, 0.84], [0.9, BLUE.deep, 0.9], [1, BLUE.pale, 0.95]]);
  return `<circle cx="${x}" cy="${y}" r="${f(r * 2.1)}" fill="${p.rad([[0, BLUE.glow, 0.5], [0.45, BLUE.glow, 0.2], [1, BLUE.glow, 0]])}"/><g transform="translate(${x} ${y}) rotate(${turn})" opacity="${k}" stroke-linecap="round"><path d="${threads}" stroke="${BLUE.dark}" stroke-opacity=".5" stroke-width="${w(0.034)}" fill="none"/><path d="${threads}" stroke="${BLUE.pale}" stroke-opacity=".85" stroke-width="${w(0.014)}" fill="none"/><g fill="${BLUE.heart}">${beads}</g>` +
    `<path d="${arms}" fill="${p.lin([[0, BLUE.pale, 0.95], [0.5, "#8fb6f4", 0.7], [1, "#8fa0f0", 0.15]])}" stroke="${BLUE.heart}" stroke-opacity=".55" stroke-width="${w(0.01)}"/>` +
    `<path d="${bell}" fill="${BLUE.dark}" fill-opacity=".72"/><path d="${bell}" fill="${lit}" fill-opacity=".9"/><g clip-path="${p.clip(bell)}"><ellipse cx="0" cy="${w(0.16)}" rx="${w(0.98)}" ry="${w(0.34)}" fill="${BLUE.dark}" fill-opacity=".34"/><path d="${canals}" stroke="${BLUE.heart}" stroke-opacity=".42" stroke-width="${w(0.014)}" fill="none"/><path d="M${q(-1, 0.14)}C${q(-1.08, -0.66)} ${q(-0.56, -0.98)} ${q(0, -0.98)}" transform="translate(${w(0.1)} ${w(0.1)})" stroke="#fff" stroke-opacity=".28" stroke-width="${w(0.16)}" fill="none"/></g>` +
    `<g stroke="#f4d9f4" stroke-opacity=".62" stroke-width="${w(0.042)}" fill="none">${rings}</g><path d="${bell}" fill="none" stroke="${BLUE.heart}" stroke-opacity=".85" stroke-width="${w(0.018)}"/><path d="M${q(-0.72, -0.5)}Q${q(-0.52, -0.8)} ${q(-0.2, -0.88)}" stroke="#fff" stroke-opacity=".95" stroke-width="${w(0.05)}" fill="none"/><path d="M${q(-0.82, -0.3)}L${q(-0.8, -0.36)}" stroke="#fff" stroke-opacity=".9" stroke-width="${w(0.05)}"/></g>`;
}
