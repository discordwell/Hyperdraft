// The Oil Boat (Act 2), seen from straight above: the round tops of her casks about one lamp, an oar adrift beside her, the
// drowned roofs far down under the water, and Pip coming down on her edge with his wings spread.

import type { P } from "./kit.ts";
import { FLAME, H, Paint, W, curve, f, line, nights } from "./kit.ts";

const N = nights[1];
/** Where the boat lies, how far she is turned, and her lamp, in her own measure: her bow is up, her keel at 0. */
const BOAT = { x: 512, y: 452, turn: 22 } as const, LAMP: P = [36, -22];
const out = ([x, y]: P): P => { const r = (BOAT.turn * Math.PI) / 180; return [BOAT.x + x * Math.cos(r) - y * Math.sin(r), BOAT.y + x * Math.sin(r) + y * Math.cos(r)]; };
/** Her outline, as much smaller or larger as `by` px. */
const hull = (by = 0): string => {
  const side: P[] = [[0, -382 - by], [58 + by * 0.8, -304 - by * 0.5], [112 + by, -196], [146 + by, -60], [150 + by, 60], [134 + by, 186], [104 + by * 0.9, 284 + by * 0.3], [78 + by * 0.7, 326 + by]];
  return curve(side) + curve(side.map(([x, y]): P => [-x, y]).reverse()).replace("M", "L") + "Z";
};

/** A ring in the water about her. */
const ring = (by: number): string => {
  const side: P[] = [[0, -386 - by], [70 + by * 0.7, -300 - by * 0.5], [146 + by, -70], [140 + by, 170], [84 + by * 0.8, 322 + by * 0.6]];
  return curve([...side, [0, 356 + by], ...side.slice(1).map(([x, y]): P => [-x, y]).reverse(), side[0]!]);
};

export function oil(): string {
  const p = new Paint(N, 0, 37), lamp = out(LAMP);
  // The water under us: lighter where the moon is in it, and black to the right.
  p.add(`<rect width="${W}" height="${H}" fill="${p.about([[0, "#3a4796"], [0.35, "#232c6a"], [0.7, "#141a45"], [1, N.deep]], 300, 330, 1000)}"/>`);
  p.add(drowned(p));
  p.moon = [180, 176];
  p.add(moonIn(p, 178, 178, 50));
  let crests = "", troughs = "";
  for (let i = 0; i < 330; i++) {
    const x = p.between(-40, 1300), y = p.between(-20, H + 20), long = p.between(16, 74), sway = p.between(-0.22, 0.1), d = `M${f(x)} ${f(y)}q${f(long * 0.5)} ${f(-long * 0.16 + sway * long)} ${f(long)} ${f(sway * long * 2)}`;
    if (i % 3 === 0) troughs += d; else crests += d;
  }
  p.add(`<path d="${troughs}" stroke="${N.deep}" stroke-opacity=".34" stroke-width="5" fill="none" stroke-linecap="round"/><path d="${crests}" stroke="${N.rim}" stroke-opacity=".17" stroke-width="1.800" fill="none" stroke-linecap="round"/>`);
  p.glitter(178, 70, 100, N.moon, 0.6, 214);
  for (let i = 0; i < 16; i++) { const x = p.between(20, 900), y = p.between(60, 840); p.lives.stars.push({ x, y, r: 1.6 }); p.add(`<circle cx="${f(x)}" cy="${f(y)}" r="1.6" fill="${N.moon}" opacity=".55"/>`); }
  const at = `transform="translate(${BOAT.x} ${BOAT.y}) rotate(${BOAT.turn})"`;
  // The sea dark along her, and rings going out from her as she rocks.
  p.add(`<g ${at}><path d="${hull(26)}" transform="translate(16 14)" fill="${N.deep}" opacity=".5" filter="${p.soft(12)}"/>${[[14, 0.55], [38, 0.3], [72, 0.17], [116, 0.09]].map(([by, a]) => `<path d="${ring(by!)}" fill="none" stroke="${N.rim}" stroke-opacity="${a}" stroke-width="2.500" stroke-linecap="round" stroke-dasharray="${60 + by! * 4} 46 ${by! * 2} 70"/>`).join("")}</g>`);
  let warm = "";
  for (let i = 0; i < 90; i++) { const a = p.between(0, Math.PI * 2), d = 180 + 190 * p.between(0, 1) ** 1.6, x = lamp[0] + Math.cos(a) * d, y = lamp[1] + Math.sin(a) * d * 1.15, long = p.between(10, 40); warm += `M${f(x)} ${f(y)}q${f(long / 2)} ${f(-long * 0.18)} ${f(long)} 0`; }
  p.add(p.glow(lamp[0], lamp[1], 430, 0.6), `<path d="${warm}" stroke="${FLAME.glow}" stroke-opacity=".5" stroke-width="2.200" fill="none" stroke-linecap="round"/>`, oar(p, 772, 640, -32));
  p.add(`<g ${at}>${boat(p)}</g>`);
  p.lives.lamps.push({ x: lamp[0], y: lamp[1] + 24, h: 48 });
  for (let i = 0; i < 9; i++) p.lives.motes.push({ x: lamp[0] + p.between(-90, 90), y: lamp[1] + p.between(-90, 60), r: 2, color: FLAME.glow });
  p.add(p.pip(376, 410, 186, { stance: "lands", eye: { down: 76, roll: 74 } }));
  p.add(`<rect x="700" width="${W - 700}" height="${H}" fill="${p.lin([[0, N.deep, 0], [0.34, N.deep, 0.62], [1, N.deep, 0.92]], [1, 0])}"/>`);
  return p.svg();
}

/** What lies on the bottom: the ridge of a nave, the crossing, and a spire looked down on. */
function drowned(p: Paint): string {
  const d: P = [0.62, -0.785], n: P = [0.785, 0.62], at = (a: number, b: number): P => [196 + d[0] * a + n[0] * b, 356 + d[1] * a + n[1] * b];
  const roof = (a0: number, a1: number, wide: number) => `<path d="${line([at(a0, 0), at(a1, 0), at(a1, -wide), at(a0, -wide)], true)}" fill="#46549f"/><path d="${line([at(a0, 0), at(a1, 0), at(a1, wide), at(a0, wide)], true)}" fill="#1c2359"/>`;
  let tiles = "";
  for (let a = -620; a < 700; a += 26) tiles += line([at(a, -104), at(a, 104)]);
  const cross = (b0: number, b1: number) => `<path d="${line([at(-70, b0), at(-70, b1), at(0, b1), at(0, b0)], true)}" fill="#2c367c"/><path d="${line([at(70, b0), at(70, b1), at(0, b1), at(0, b0)], true)}" fill="#40509a"/>`;
  const [t, a, b, c, e] = [at(6, -12), at(-74, -74), at(74, -74), at(74, 74), at(-74, 74)];
  return `<g opacity=".34">${roof(-640, 760, 104)}<path d="${tiles}" stroke="#141a45" stroke-opacity=".5" stroke-width="3"/>${cross(-250, 250)}<path d="${line([a, b, t], true)}" fill="#7f92dc"/><path d="${line([b, c, t], true)}" fill="#4a589f"/><path d="${line([c, e, t], true)}" fill="#10163c"/><path d="${line([e, a, t], true)}" fill="#3a4790"/></g><rect width="${W}" height="${H}" fill="${p.about([[0, "#2a357c", 0.25], [0.6, "#141a45", 0.7], [1, N.deep, 0.9]], 220, 260, 760)}"/>`;
}

/** The moon as the water has it: broken across, each slice pushed aside by its own small wave. */
function moonIn(p: Paint, x: number, y: number, r: number): string {
  let slices = "";
  for (let i = 0; i < 13; i++) {
    const t = -1 + (i + 0.5) * (2 / 13), half = Math.sqrt(1 - t * t) * r + 3, off = Math.sin(i * 2.1) * 6 + p.between(-3, 3), yy = y + t * r * 1.1, right = Math.min(half, Math.abs(t) * r * 1.15 - r * 0.2), a = x - half + off, b = x + right + off, m = (a + b) / 2;
    slices += `M${f(a - 7)} ${f(yy + 1)}Q${f(m)} ${f(yy - 9)} ${f(b + 7)} ${f(yy)}Q${f(m)} ${f(yy + 8)} ${f(a - 7)} ${f(yy + 1)}Z`;
  }
  return `<circle cx="${x}" cy="${y}" r="${r * 4.4}" fill="${p.rad([[0, N.moon, 0.36], [0.22, N.moon, 0.18], [0.55, N.haze, 0.07], [1, N.haze, 0]])}"/><path d="${slices}" fill="${N.moon}"/>`;
}

/** An oar lying on the water, its blade under it. */
function oar(p: Paint, x: number, y: number, turn: number): string {
  const rings = [[30, 0.5], [54, 0.3], [84, 0.16]].map(([r, a]) => `<ellipse cy="-20" rx="${r! * 0.5 + 8}" ry="${r! + 110}" fill="none" stroke="${N.rim}" stroke-opacity="${a}" stroke-width="2.200" stroke-dasharray="${r! * 3} 30 ${r!} 22"/>`).join("");
  return `<g transform="translate(${x} ${y}) rotate(${turn})">${rings}<path d="M-6 -178H6L7 78Q26 92 24 150Q22 184 0 188Q-22 184 -24 150Q-26 92 -7 78Z" fill="${N.deep}" opacity=".5" transform="translate(12 10)"/>` +
    `<path d="M-7 66L7 66Q26 92 24 150Q22 184 0 188Q-22 184 -24 150Q-26 92 -7 66Z" fill="${p.lin([[0, "#6b6382"], [0.5, "#4a4a7c"], [1, "#2b3268"]])}"/>` +
    p.carve(`<path d="M-7 -176Q0 -186 7 -176L7 80H-7Z" fill="#a98a72"/><path d="M-9 -168H9V-130H-9Z" fill="#6a4a44"/><path d="M-10 -40H10V-18H-10Z" fill="#54404a"/>`, [-20, -196, 40, 290], { round: 3, high: 8, dark: "#2a2c52", lights: [{ x: -170, y: -60, z: 60, color: "#ffc27a", k: 0.7 }, { x: -200, y: -300, z: 90, color: "#a9c0ff", k: 0.6 }] }) +
    `<path d="M-15 82q15 -8 30 0" stroke="${N.rim}" stroke-opacity=".8" stroke-width="2" fill="none"/><path d="M0 92V178" stroke="#8f95cf" stroke-opacity=".4" stroke-width="2"/></g>`;
}

function boat(p: Paint): string {
  const [lx, ly] = LAMP, dim = "#1a1428";
  let seams = "", ribs = "";
  for (const by of [-44, -62, -80, -98]) seams += hull(by);
  for (let y = -270; y < 300; y += 58) ribs += `M-150 ${y}Q0 ${y + 16} 150 ${y}`;
  const inside = `<path d="${hull(-20)}" fill="${p.about([[0, "#8a5b3c"], [0.3, "#5a3c34"], [0.62, "#2c2030"], [1, "#120e1e"]], lx, ly, 380)}"/><g clip-path="${p.clip(hull(-20))}"><path d="${ribs}" stroke="${dim}" stroke-width="11" stroke-opacity=".6" fill="none"/><path d="${ribs}" stroke="${FLAME.edge}" stroke-width="2" stroke-opacity=".3" fill="none" transform="translate(0 7)"/><path d="${seams}" stroke="${dim}" stroke-width="3" stroke-opacity=".7" fill="none"/><path d="${hull(-20)}" fill="none" stroke="${N.deep}" stroke-width="30" stroke-opacity=".45"/></g>`;
  // Her edge, broad enough to walk on, and the seats across her.
  const plank = (d: string, color: string) => `<path d="${d}" fill="${color}"/>`;
  const lights = [{ x: lx, y: ly, z: 34, color: "#ffc27a", k: 1.05 }, { x: -420, y: -420, z: 130, color: "#9fb6ff", k: 0.62 }] as const;
  const edge = p.carve(`<path d="${hull(0)}${hull(-23)}" fill-rule="evenodd" fill="#a27c62"/>` + plank("M-62 -286Q0 -270 62 -286L34 -340L0 -372L-34 -340Z", "#93705a"), [-170, -400, 340, 740], { round: 2.6, high: 7, dark: "#3a3350", lights: [{ x: lx, y: ly, z: 90, color: "#ffc27a", k: 1.25 }, { x: -420, y: -420, z: 200, color: "#9fb6ff", k: 0.55 }] });
  const seat = (y: number, w: number, h: number) => `<path d="M${-w} ${y + 9}H${w}V${y + h + 14}H${-w}Z" fill="${N.deep}" opacity=".6"/>` + p.carve(plank(`M${-w} ${y}H${w}V${y + h}H${-w}Z`, "#96715a") + `<path d="M${-w} ${y + h * 0.5}H${w}" stroke="#4a3434" stroke-width="2"/>`, [-w - 6, y - 6, w * 2 + 12, h + 12], { round: 3, high: 8, dark: "#25233f", lights });
  // The casks, the low ones first; one stands on the others and the lamp on it.
  const casks = [[-50, -186, 43], [44, -190, 41], [-88, -96, 42], [2, -106, 45], [92, -108, 39], [-90, 4, 46], [98, 44, 41], [-28, 62, 48], [-88, 104, 40], [54, 124, 47], [-34, 158, 38]] as const;
  const marks = ["", "M-12 -10v20M-4 -10v20M4 -10v20M-18 6L12 -8", "", "", "M-10 -4q10 -12 14 0q0 8 -14 14h16", "", "M-8 -12L-8 2H8M4 -6V12", "", "", "M-12 10V-10L0 2L12 -10V10", ""];
  const shade = casks.map(([x, y, r]) => { const d = Math.max(1, Math.hypot(lx - x, ly - y)); return `<circle cx="${f(x - ((lx - x) / d) * r * 0.36)}" cy="${f(y - ((ly - y) / d) * r * 0.36)}" r="${f(r * 1.34)}" fill="${p.rad([[0, "#07060e", 0.9], [0.7, "#07060e", 0.7], [1, "#07060e", 0]])}"/>`; }).join("");
  const all = casks.map(([x, y, r], i) => cask(p, x, y, r, i, marks[i]!)).join("");
  // Rope, a measure, and the prices along her side.
  const coil = `<g transform="translate(6 -318)" fill="none" stroke-linecap="round">${[24, 17, 10].map((r) => `<ellipse rx="${r}" ry="${r * 0.86}" stroke="#2b2030" stroke-width="8"/><ellipse rx="${r}" ry="${r * 0.86}" stroke="#a58a6a" stroke-width="5"/>`).join("")}<path d="M22 6Q60 -10 40 -52Q30 -90 76 -122" stroke="#2b2030" stroke-width="7"/><path d="M22 6Q60 -10 40 -52Q30 -90 76 -122" stroke="#a58a6a" stroke-width="4.200"/></g>`;
  const chalk = (y: number, d: string) => { const x = 137 - Math.abs(y - 10) * 0.0009 * Math.abs(y - 10) * 0.4; return `<g transform="translate(${f(x)} ${y}) rotate(90)"><path d="${d}"/></g>`; };
  const prices = `<g fill="none" stroke="#eef2ff" stroke-opacity=".85" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round">${chalk(-34, "M-26 -7V7M-20 -7V7M-14 -7V7M-30 4L-10 -5M2 -7a7 7 0 1 0 .1 0M20 -5q6 -4 9 1t-9 10h10")}${chalk(146, "M-32 -7a7 7 0 1 0 .1 0M-14 -7V7M-6 -7V7M6 0H18M12 -6V6M28 -7a7 7 0 1 0 .1 0")}</g>`;
  return inside + seat(-262, 74, 30) + seat(214, 112, 34) + `<g transform="translate(-26 268)">${tin(p)}</g>` + `<g clip-path="${p.clip(hull(-14))}">${shade}</g>` + edge + coil + prices + all + lampOver(p, lx, ly);
}

/** A cask looked down on: its shadow, a little of its side, the hoop, the lid let into it. */
function cask(p: Paint, x: number, y: number, r: number, i: number, mark: string): string {
  const [lx, ly] = LAMP, d = Math.max(1, Math.hypot(lx - x, ly - y)), ux = (lx - x) / d, uy = (ly - y) / d, near = Math.max(0.16, 1 - d / 330), tone = (k: number) => mix("#1d1930", "#e0a066", Math.min(1, k));
  const across = (a: number, b: number, c: number) => p.lin([[0, tone(a)], [0.5, tone(b)], [1, tone(c)]], [0, 1], [x + ux * r, y + uy * r, x - ux * r, y - uy * r]);
  let staves = "", boards = "", light = "";
  for (let k = 0; k < 18; k++) { const a = (k / 18) * Math.PI * 2 + i; staves += `M${f(x + Math.cos(a) * r * 0.83)} ${f(y + Math.sin(a) * r * 0.83)}L${f(x + Math.cos(a) * r * 0.98)} ${f(y + Math.sin(a) * r * 0.98)}`; }
  const turn = (i * 47) % 180, c = Math.cos((turn * Math.PI) / 180), s = Math.sin((turn * Math.PI) / 180), R = r * 0.79;
  for (const o of [-0.62, -0.22, 0.2, 0.6]) { const h = Math.sqrt(1 - o * o) * R, px = x - s * o * R, py = y + c * o * R; boards += `M${f(px - c * h)} ${f(py - s * h)}L${f(px + c * h)} ${f(py + s * h)}`; }
  for (const o of [-0.2, 0.22]) { const h = Math.sqrt(1 - o * o) * R * 0.9, px = x - s * o * R, py = y + c * o * R; light += `M${f(px - c * h)} ${f(py - s * h)}L${f(px + c * h)} ${f(py + s * h)}`; }
  const bx = x + c * R * 0.42 - s * R * 0.02, by = y + s * R * 0.42;
  return `<circle cx="${f(x - x * 0.075)}" cy="${f(y - y * 0.06)}" r="${f(r * 0.98)}" fill="#241a2a"/><circle cx="${x}" cy="${y}" r="${r}" fill="${across(near * 1.15 + 0.16, near * 0.6 + 0.1, 0.08)}"/><path d="${staves}" stroke="#150f1c" stroke-opacity=".6" stroke-width="2"/>` +
    `<circle cx="${x}" cy="${y}" r="${f(r * 0.965)}" fill="none" stroke="#1a1622" stroke-width="${f(r * 0.11)}"/><circle cx="${x}" cy="${y}" r="${f(r * 0.985)}" fill="none" stroke="${p.lin([[0, "#ffe0a4", near * 1.1], [0.42, "#ffb668", near * 0.4], [0.7, N.rim, 0.1], [1, N.rim, 0.45]], [0, 1], [x + ux * r, y + uy * r, x - ux * r, y - uy * r])}" stroke-width="2.200"/>` +
    `<circle cx="${x}" cy="${y}" r="${f(r * 0.81)}" fill="#120d18"/><circle cx="${f(x - ux * r * 0.035)}" cy="${f(y - uy * r * 0.035)}" r="${f(r * 0.775)}" fill="${across(near * 1.02 + 0.1, near * 0.84 + 0.08, near * 0.44 + 0.05)}"/>` +
    `<path d="${boards}" stroke="#150f1c" stroke-opacity=".7" stroke-width="2.200"/><path d="${light}" stroke="#ffd9a0" stroke-opacity="${f(near * 0.4)}" stroke-width="1.200" transform="translate(${f(-ux * 2)} ${f(-uy * 2)})"/>` +
    `<circle cx="${f(bx)}" cy="${f(by)}" r="${f(r * 0.13)}" fill="#120d18"/><circle cx="${f(bx + ux)}" cy="${f(by + uy)}" r="${f(r * 0.09)}" fill="${tone(near * 0.8 + 0.12)}"/>` +
    (mark === "" ? "" : `<path transform="translate(${x} ${y}) rotate(${-BOAT.turn + 6 * (i % 3)}) scale(${f(r / 36)})" d="${mark}" stroke="#f3efe6" stroke-opacity=".85" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`);
}
const mix = (a: string, b: string, k: number): string => `#${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, "0")).join("")}`;

/** The tin she was poured with. */
const tin = (p: Paint): string => `<circle cx="6" cy="8" r="26" fill="#07060e" opacity=".6"/><path d="M-6 -8L-40 -26L-44 -18L-12 6Z" fill="${p.lin([[0, "#4a4458"], [1, "#a0785a"]], [1, 0])}"/><circle r="22" fill="${p.lin([[0, "#c79566"], [0.5, "#5a4450"], [1, "#201a2e"]], [0.2, 1])}"/><circle r="15" fill="#15101c"/><circle r="15" fill="none" stroke="#ffcf8e" stroke-opacity=".6" stroke-width="1.600"/><path d="M-9 4a10 10 0 0 0 16 3" stroke="#e8a653" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>`;

/** The lamp from over it: its cap and its ring, the light out on all four sides, and the shadows its posts throw. */
function lampOver(p: Paint, x: number, y: number): string {
  const post = (a: number) => `<path transform="rotate(${a})" d="M-3 -30L-34 -330H34L3 -30Z" fill="${p.about([[0, "#0c0914", 0.5], [0.5, "#0c0914", 0.24], [1, "#0c0914", 0]], 0, 0, 300)}"/>`;
  const glass = p.lin([[0, FLAME.glow], [0.5, FLAME.heart], [1, "#fff6e0"]]), pane = (a: number) => `<path transform="rotate(${a})" d="M-24 -24L-30 -43H30L24 -24Z" fill="${glass}"/><path transform="rotate(${a})" d="M-31 -43H31" stroke="#5a3a30" stroke-width="4.500" stroke-linecap="round"/><path transform="rotate(${a})" d="M-28 -45.500H28" stroke="${FLAME.glow}" stroke-width="1.200"/>`;
  const facet = (a: number, color: string) => `<path transform="rotate(${a})" d="M0 0L-27 -27H27Z" fill="${color}"/>`;
  return `<g transform="translate(${x} ${y}) rotate(12)">${[45, 135, 225, 315].map(post).join("")}<circle r="150" fill="${p.rad([[0, FLAME.heart, 0.95], [0.3, FLAME.glow, 0.62], [0.62, FLAME.edge, 0.2], [1, FLAME.edge, 0]])}"/>${[0, 90, 180, 270].map(pane).join("")}<path d="M-33 -33L-22 -22M33 -33L22 -22M-33 33L-22 22M33 33L22 22" stroke="#2b1e28" stroke-width="7" stroke-linecap="round"/><rect x="-29" y="-29" width="58" height="58" rx="5" fill="#1c1420"/>${facet(0, "#5b4a5e")}${facet(90, "#33283a")}${facet(180, "#231a2a")}${facet(270, "#7a6474")}<circle r="9" fill="#1a121e"/><path d="M-11 -3a12 7 0 1 1 22 4" fill="none" stroke="#d9a86c" stroke-width="4"/></g>`;
}
