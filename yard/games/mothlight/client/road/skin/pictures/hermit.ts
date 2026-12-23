// The Hermit (Act 2), seen from inside the bell it lives in: the mouth of the bell is a dark ring round the night outside,
// the crab stands before us with its back to us, and Pip is small in the bright round with his lantern, its spare beside him.

import type { P } from "./kit.ts";
import { FLAME, H, Paint, W, curve, f, nights } from "./kit.ts";
import { arcade, blob, spire } from "./places.ts";

const N = nights[1];
/** The mouth of the bell, and how its rings come toward us and to the right, where the wall goes dark for the words. */
const MOUTH = { x: 466, y: 396, rx: 356, ry: 342 } as const, COMES = [150, 34] as const;
const ring = (t: number): { cx: number; cy: number; rx: number; ry: number } => ({ cx: MOUTH.x + (t - 1) * COMES[0], cy: MOUTH.y + (t - 1) * COMES[1], rx: MOUTH.rx * t, ry: MOUTH.ry * t });
const round = (t: number): string => { const { cx, cy, rx, ry } = ring(t); return `M${f(cx - rx)} ${f(cy)}a${f(rx)} ${f(ry)} 0 1 0 ${f(2 * rx)} 0a${f(rx)} ${f(ry)} 0 1 0 ${f(-2 * rx)} 0Z`; };
/** A place on the wall: `t` as its rings have it, `a` in degrees, 0 to the right and 90 down. */
const on = (t: number, a: number): P => { const { cx, cy, rx, ry } = ring(t), r = (a * Math.PI) / 180; return [cx + Math.cos(r) * rx, cy + Math.sin(r) * ry]; };
/** A light lying along a ring from one angle to another, thinning to both ends. */
function sheen(p: Paint, t: number, a: number, b: number, color: string, k: number, wide: number, blur: number): string {
  const [x0, y0] = on(t, a), [x1, y1] = on(t, b), { rx, ry } = ring(t);
  return `<path d="M${f(x0)} ${f(y0)}A${f(rx)} ${f(ry)} 0 ${b - a > 180 ? 1 : 0} 1 ${f(x1)} ${f(y1)}" fill="none" stroke="${p.lin([[0, color, 0], [0.3, color, k], [0.65, color, k], [1, color, 0]], [0, 1], [x0, y0, x1, y1])}" stroke-width="${wide}" filter="${p.soft(blur)}"/>`;
}

export function hermit(_: number, out = false): string {
  const p = new Paint(N, 474, 41), lamp = { x: 346, y: 516 };
  p.seen = [100, 830]; p.low = 600;
  p.sky(null, 0.7);
  const far = p.hills(474, 60, N.far, -40, 700) + p.hills(474, 44, N.far, 380, 1000) + arcade(p, 420, 476, 4, 66, 70, N.mid) + spire(p, 214, 476, 236, N.mid, -3) + spire(p, 380, 476, 96, N.far, 2);
  // The night is brightest low down, behind him.
  p.add(`<ellipse cx="450" cy="440" rx="460" ry="250" fill="${p.rad([[0, "#c3d0ff", 0.62], [0.5, N.haze, 0.26], [1, N.haze, 0]])}"/>`, far);
  p.haze(0.6, 110);
  p.water(far);
  p.glitter(560, 90, 150, N.moon, 0.55);
  // The ledge outside, the tide that comes in under it, and what stands on it.
  const top = curve([[90, 630], [150, 598], [260, 580], [400, 573], [540, 581], [680, 576], [800, 604], [850, 640]] as P[]);
  p.add(`<rect x="100" y="600" width="740" height="150" fill="${p.lin([[0, N.water], [1, N.deep]])}"/>`);
  p.glitter(lamp.x + 14, 84, 120, FLAME.glow, 0.85, 646);
  p.glitter(560, 60, 170, N.rim, 0.4, 648);
  p.add(p.carve(`<path d="${top}L842 652Q700 640 600 650Q480 662 380 646Q250 640 100 660Z" fill="#7577ae"/>`, [90, 560, 770, 110], { round: 11, high: 26, dark: "#23264d", lights: [{ x: 500, y: 300, z: 90, color: "#6f86d8", k: 0.5 }, { x: lamp.x, y: lamp.y + 30, z: 34, color: "#ffbe6a", k: 1 }] }),
    `<path d="M196 612l26 12l-10 22M392 598l-20 16l18 18l-8 16M548 604l24 14l-6 20M640 596l-18 20l22 22M730 606l12 18" stroke="${N.deep}" stroke-width="3.500" stroke-opacity=".6" fill="none" stroke-linejoin="round"/><path d="M196 612l26 12l-10 22M392 598l-20 16l18 18l-8 16" stroke="${FLAME.glow}" stroke-width="1.400" stroke-opacity=".4" fill="none" transform="translate(3 1)"/>`,
    `<path d="${top}" fill="none" stroke="${N.rim}" stroke-opacity=".45" stroke-width="2.200"/>`, p.foam(130, 830, 652, 0.55), p.glow(lamp.x, lamp.y, 330, 0.75), `<ellipse cx="${lamp.x}" cy="586" rx="170" ry="17" fill="${FLAME.edge}" opacity=".34" filter="${p.soft(8)}"/>`);
  // The spare: a small bell set down on its mouth, its side to his lantern.
  const bell = spare(p, 478, 590, 0.44, lamp);
  if (!out) p.add(`<path d="M400 592Q500 576 600 604L590 616Q490 600 396 602Z" fill="${N.deep}" opacity=".75" filter="${p.soft(5)}"/>`, bell);
  p.add(p.pip(302, 582, 134, { stance: "lifts", look: [30, 4] }));

  // The bell from within: its mouth, the mouldings that run round it, the green of the sea on it.
  const wall = `M-20 -20H${W + 20}V${H + 20}H-20Z${round(1)}`;
  let green = "", runs = "", tally = "";
  for (let i = 0; i < 70; i++) { const [x, y] = on(p.between(1.1, 2.1), p.between(-200, 110)), r = p.between(4, 22); green += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r)}" ry="${f(r * p.between(0.4, 0.9))}" transform="rotate(${f(p.between(-40, 40))} ${f(x)} ${f(y)})" opacity="${f(p.between(0.3, 1))}"/>`; }
  for (let i = 0; i < 90; i++) { const a = p.between(-180, 180), t = p.between(1.13, 1.7), [x0, y0] = on(t, a), [x1, y1] = on(t + p.between(0.03, 0.16), a + p.between(-1, 1)); runs += `M${f(x0)} ${f(y0)}L${f(x1)} ${f(y1)}`; }
  // The days it has counted, five and five, scratched along a ring.
  for (let i = 0; i < 28; i++) { const five = i % 5 === 4, a = 186 + i * 2 + Math.floor(i / 5) * 2.4, [x0, y0] = on(five ? 1.21 : 1.19, five ? a - 8 : a), [x1, y1] = on(five ? 1.29 : 1.32, five ? a + 0.4 : a + p.between(-0.6, 0.6)); tally += `M${f(x0)} ${f(y0)}L${f(x1)} ${f(y1)}`; }
  p.add(`<path d="${wall}" fill-rule="evenodd" fill="${p.about([[0.34, "#574b47"], [0.42, "#40383a"], [0.6, "#25212b"], [1, "#0e0f1e"]], 520, 408, 1000, 0.96)}"/>`,
    `<path d="${runs}" stroke="${N.deep}" stroke-width="5" stroke-opacity=".2" stroke-linecap="round"/><g fill="#5fae92" opacity=".2">${green}</g>`,
    ...([[0.006, 20, "#0b0a14", 0.6], [0, 11, "#1c1820", 1], [-0.008, 8, "#554a48", 1], [-0.016, 2.5, "#b09a86", 0.35]] as const).map(([by, wide, color, a]) => `<path d="${[1.085, 1.47, 1.53, 2.15].map((t) => round(t + by)).join("")}" fill="none" stroke="${color}" stroke-width="${wide}" stroke-opacity="${a}"/>`));
  // His lantern finds the side of it across from him; the sky lies along the rest.
  for (const [t, a, b, color, k, wide, blur] of [[1.035, -30, 62, FLAME.glow, 0.7, 11, 5], [1.29, -26, 52, FLAME.edge, 0.4, 80, 24], [1.75, -18, 44, FLAME.edge, 0.17, 120, 40], [1.03, 100, 216, N.rim, 0.34, 9, 5], [1.28, 104, 204, "#7f96d8", 0.17, 90, 28], [1.03, 226, 318, N.rim, 0.26, 8, 4]] as const) p.add(sheen(p, t, a, b, color, k, wide, blur));
  p.add(`<path d="${tally}" stroke="#0c0c18" stroke-width="5" stroke-linecap="round" fill="none"/><path d="${tally}" stroke="#c9bfc4" stroke-opacity=".6" stroke-width="1.500" stroke-linecap="round" fill="none" transform="translate(2.200 2.200)"/>`);
  // It is cracked from the lip up, and rings no more.
  const crack = [on(1, 148), on(1.05, 150.5), on(1.09, 148.6), on(1.17, 152), on(1.23, 150.4), on(1.36, 154)];
  p.add(`<path d="M${crack.map(([x, y]) => `${f(x)} ${f(y)}`).join("L")}" fill="none" stroke="#07070f" stroke-width="6" stroke-linejoin="round"/><path d="M${crack.map(([x, y]) => `${f(x)} ${f(y)}`).join("L")}" fill="none" stroke="${N.rim}" stroke-opacity=".45" stroke-width="1.600" transform="translate(3 3)"/>`);
  p.add(`<path d="${wall}" fill-rule="evenodd" fill="${p.about([[0.42, N.deep, 0], [0.62, N.deep, 0.5], [0.86, N.deep, 0.92], [1, N.deep]], 470, 400, 900)}"/>`);
  p.add(`<path d="${round(1.004)}" fill="none" stroke="${N.rim}" stroke-width="2.500" stroke-opacity=".7"/>`);
  p.add(crab(p, lamp));
  return p.svg();
}

/** Its back, its legs braced on the wall, its eyes on him, and the great claw up beside them. */
function crab(p: Paint, lamp: { x: number; y: number }): string {
  const lights = [{ x: 480, y: 330, z: 22, color: "#9fb4ff", k: 0.85 }, { x: lamp.x, y: lamp.y, z: 10, color: "#ff9c48", k: 0.8 }] as const, dark = "#3b2a49";
  const red = "#dd7a60", deep = "#a94a44", pale = "#f0b291";
  /** A leg or an arm, joint by joint, the last joint first: each its own shell, thickest a third of the way along. */
  const limb = (points: readonly P[], w0: number, w1: number): string => {
    let out = "";
    const n = points.length - 1;
    for (let i = n - 1; i >= 0; i--) {
      const a = points[i]!, b = points[i + 1]!, wa = w0 + ((w1 - w0) * i) / n, wb = (w0 + ((w1 - w0) * (i + 1)) / n) * (i === n - 1 ? 0.24 : 0.78), l = Math.hypot(b[0] - a[0], b[1] - a[1]), at = (along: number, off: number): P => [a[0] + ((b[0] - a[0]) * along) / l - ((b[1] - a[1]) * off) / l, a[1] + ((b[1] - a[1]) * along) / l + ((b[0] - a[0]) * off) / l];
      const d = blob([at(-wa * 0.55, 0), at(0, wa * 0.86), at(l * 0.34, wa), at(l * 0.8, wb * 1.02), at(l + wb * 0.3, wb * 0.7), at(l + wb * 0.5, 0), at(l + wb * 0.3, -wb * 0.7), at(l * 0.8, -wb), at(l * 0.34, -wa * 0.9), at(0, -wa * 0.8)]), room = wa * 2;
      out += p.carve(`<path d="${d}" fill="${i % 2 === 0 ? red : deep}"/>`, [Math.min(a[0], b[0]) - room, Math.min(a[1], b[1]) - room, Math.abs(a[0] - b[0]) + 2 * room, Math.abs(a[1] - b[1]) + 2 * room], { round: Math.max(3, wa * 0.34), high: wa * 0.95, dark, lights });
    }
    return out;
  };
  const legs = limb([[480, 812], [336, 682], [262, 716], [230, 656]], 33, 15) + limb([[460, 880], [310, 796], [214, 806], [180, 742]], 33, 15) + limb([[800, 830], [924, 748], [962, 660], [936, 604]], 31, 15);
  const arm = limb([[730, 770], [838, 668], [852, 548]], 50, 44);
  const palm = blob([[-38, 14], [-80, -46], [-92, -116], [-70, -172], [-32, -184], [-4, -198], [4, -232], [18, -262], [14, -300], [30, -346], [66, -306], [92, -244], [102, -160], [94, -76], [60, -6], [10, 24]] as P[]);
  const thumb = blob([[-62, -158], [-104, -196], [-118, -258], [-92, -318], [-34, -362], [-48, -312], [-62, -274], [-46, -246], [-52, -216], [-30, -190], [-36, -166]] as P[]);
  /** Bumps of the shell, each with its own small lit side toward the mouth. */
  const bumps = (n: number, at: () => P, big: number): string => { let low = "", up = ""; for (let i = 0; i < n; i++) { const [x, y] = at(), r = p.between(0.4, 1) * big; low += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}"/>`; up += `<circle cx="${f(x - r * 0.3)}" cy="${f(y - r * 0.34)}" r="${f(r * 0.5)}"/>`; } return `<g fill="#7a2f36" opacity=".55">${low}</g><g fill="#ffb592" opacity=".42">${up}</g>`; };
  const claw = p.carve(`<g transform="translate(846 566) rotate(-17) scale(1.12)"><path d="${thumb}" fill="${deep}"/><path d="${palm}" fill="${p.lin([[0, pale], [0.35, red], [1, deep]])}"/>${bumps(30, () => [p.between(-64, 84), p.between(-160, -10)], 6)}<path d="M2 -190Q40 -160 90 -170" stroke="#7a2f36" stroke-width="5" stroke-opacity=".6" fill="none"/></g>`, [620, 120, 360, 500], { round: 20, high: 34, dark, lights, wet: { x: 520, y: 260, z: 120, color: "#9fb4ff", k: 0.35, fine: 16 } });
  const back = blob([[396, 930], [404, 812], [440, 724], [500, 668], [560, 644], [604, 634], [636, 640], [668, 634], [716, 646], [776, 678], [828, 740], [856, 826], [860, 930]] as P[]);
  const shell = p.carve(`<path d="${back}" fill="${p.lin([[0, pale], [0.12, red], [1, deep]])}"/>${bumps(40, () => { const a = p.between(Math.PI * 1.06, Math.PI * 1.94), r = p.between(0.5, 0.95); return [630 + Math.cos(a) * 214 * r, 880 + Math.sin(a) * 232 * r]; }, 8)}`, [360, 600, 540, 298], { round: 30, high: 60, dark, lights })
    + `<path d="M462 778Q540 722 600 726Q632 742 666 726Q728 722 802 778M632 736V900" stroke="#1c0d18" stroke-width="7" fill="none" stroke-opacity=".75"/><path d="M462 778Q540 722 600 726Q632 742 666 726Q728 722 802 778" stroke="#ff9a72" stroke-width="2.500" fill="none" stroke-opacity=".5" transform="translate(0 6)"/>`
    + [[738, 706, 17], [766, 726, 13], [714, 724, 11], [752, 750, 15], [782, 758, 10]].map(([x, y, r]) => barnacle(p, x!, y!, r!)).join("");
  const feeler = (d: string) => `<path d="${d}" stroke="#4a1f2c" stroke-width="6" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#cf8f8c" stroke-width="2.200" fill="none" stroke-linecap="round" transform="translate(-1.500 0)"/>`;
  const eye = (x: number, y: number, bx: number, by: number) => p.carve(`<path d="M${bx - 11} ${by}Q${(x + bx) / 2 - 14} ${(y + by) / 2} ${x - 8} ${y + 14}H${x + 10}Q${(x + bx) / 2 + 10} ${(y + by) / 2} ${bx + 13} ${by}Z" fill="${red}"/><ellipse cx="${x}" cy="${y}" rx="25" ry="27" fill="#fff0d6"/>`, [Math.min(x, bx) - 50, y - 50, Math.abs(x - bx) + 100, by - y + 70], { round: 8, high: 20, dark: "#5d4d68", lights: [{ x: 470, y: 380, z: 26, color: "#c3ceff", k: 0.9 }, { x: lamp.x, y: lamp.y, z: 14, color: "#ffb060", k: 0.8 }] }) + `<ellipse cx="${x - 15}" cy="${y + 1}" rx="9" ry="14" fill="#130f1c"/><circle cx="${x - 18}" cy="${y - 5}" r="3" fill="#fff" opacity=".9"/>`;
  return legs + feeler("M590 646C566 560 560 420 500 330C462 274 404 250 350 262") + feeler("M690 650C716 560 690 420 640 320C610 262 560 200 498 190") + arm + claw + eye(576, 520, 606, 648) + eye(672, 508, 662, 648) + shell;
}

function spare(p: Paint, x: number, y: number, s: number, lamp: { x: number; y: number }): string {
  const d = "M-150 -40C-140 -170 -90 -270 0 -280C90 -270 140 -170 150 -40Q168 -6 190 6Q0 50 -190 6Q-168 -6 -150 -40Z";
  return p.carve(`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-26 -270Q-34 -334 0 -336Q34 -334 26 -270" stroke="#a39a8c" stroke-width="20" fill="none"/><path d="${d}" fill="#b0a696"/><path d="M-158 -50Q0 0 158 -50M-120 -190Q0 -160 120 -190" stroke="#4a4550" stroke-width="9" fill="none"/><path d="M-160 -36Q0 14 160 -36M-124 -176Q0 -146 124 -176" stroke="#e8dcc2" stroke-width="4" stroke-opacity=".6" fill="none"/></g>`,
    [x - 110, y - 170, 220, 200], { round: 14, high: 30, dark: "#20234a", lights: [{ x: lamp.x, y: lamp.y, z: 50, color: "#ffc47a", k: 1.05 }, { x: x + 130, y: y - 200, z: 20, color: "#7f97ea", k: 0.5 }] });
}

const barnacle = (p: Paint, x: number, y: number, r: number): string => `<path d="M${f(x - r)} ${f(y + r * 0.7)}Q${f(x - r * 0.8)} ${f(y - r * 0.5)} ${f(x - r * 0.4)} ${f(y - r * 0.8)}H${f(x + r * 0.4)}Q${f(x + r * 0.8)} ${f(y - r * 0.5)} ${f(x + r)} ${f(y + r * 0.7)}Q${f(x)} ${f(y + r)} ${f(x - r)} ${f(y + r * 0.7)}Z" fill="${p.lin([[0, "#c8c2cf"], [0.45, "#6b6480"], [1, "#2b2338"]], [1, 0.4])}"/><ellipse cx="${f(x)}" cy="${f(y - r * 0.74)}" rx="${f(r * 0.4)}" ry="${f(r * 0.2)}" fill="#120e1c"/>`;
