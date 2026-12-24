// The Burnt Boat (Act 2), from down in her hull: her black ribs go up round us like trees, the strongbox stands large in front in
// what is still red, and Pip leans in over her side with his lantern hanging down.

import { coal } from "./coals.ts";
import type { P } from "./kit.ts";
import { FLAME, H, Paint, W, curve, f, line, nights } from "./kit.ts";
import { spire } from "./places.ts";

const N = nights[1];
/** Where her keel runs to. */
const V: P = [540, 326];
/** Half her section, from the keel to the rail, as wide and as high as she is there. */
const SIDE: readonly P[] = [[0, 0.62], [0.36, 0.54], [0.64, 0.28], [0.8, -0.1], [0.88, -0.34]];
/** Her frames from the bow back to us: how near, how broad and how high there. */
const FRAMES = [{ s: 104, w: 0.5, h: 1.9 }, { s: 148, w: 0.74, h: 1.5 }, { s: 212, w: 0.9, h: 1.24 }, { s: 306, w: 1, h: 1.08 }, { s: 446, w: 1.05, h: 1 }, { s: 660, w: 1.08, h: 1 }] as const;
type Frame = { readonly s: number; readonly w: number; readonly h: number };
/** A place on her side: `t` from the keel, 0, to the rail, 1, above 1 off the end of it; below 0 on her other side. */
function on({ s, w, h }: Frame, t: number): P {
  const a = Math.abs(t) * 4, i = Math.min(3, Math.floor(a)), k = a - i, [p0, p1, p2, p3] = [SIDE[Math.max(0, i - 1)]!, SIDE[i]!, SIDE[i + 1]!, SIDE[Math.min(4, i + 2)]!];
  const mid = (j: 0 | 1) => { const q = i === 0 && j === 0 ? -p2[0] : p0[j]; return p1[j] + 0.5 * k * (p2[j] - q + k * (2 * q - 5 * p1[j] + 4 * p2[j] - p3[j] + k * (3 * (p1[j] - p2[j]) + p3[j] - q))); };
  const y = mid(1);
  return [V[0] + Math.sign(t || 1) * mid(0) * s * w, V[1] + y * s * (y < 0 ? h : 1)];
}
const between = (a: Frame, b: Frame, k: number): Frame => ({ s: a.s + (b.s - a.s) * k, w: a.w + (b.w - a.w) * k, h: a.h + (b.h - a.h) * k });
const away = ([x, y]: P, k: number): P => [V[0] + (x - V[0]) * k, V[1] + (y - V[1]) * k];

export function burnt(_: number, out = false): string {
  const p = new Paint(N, V[1], 43);
  outside(p);
  p.add(skin(p), ribs(p, 0, 4));
  p.add(p.glow(540, 700, 520, 0.7), bed(p), ribs(p, 4, 6), rail(p, -1), rail(p, 1));
  const box = strongbox(p);
  p.add(out ? "" : box, front(p));
  // He lies over the rail: it hides what is behind it of him, and his arms come over it.
  p.add(p.pip(222, 280, 230, { stance: "leans", look: [40, 10], eye: { down: -20 } }), `<g clip-path="${p.clip("M176 100H232V300H176ZM266 100H340V300H266Z")}">${rail(p, -1)}</g>`);
  p.add(p.sparks(540, 690, 460, 520, 70, FLAME.edge));
  p.add(`<rect x="660" width="${W - 660}" height="${H}" fill="${p.lin([[0, N.deep, 0], [0.32, N.deep, 0.72], [1, N.deep, 0.94]], [1, 0])}"/>`);
  return p.svg();
}

/** The night outside, palest low down at her bow, where the ribs stand black against it. */
function outside(p: Paint): void {
  p.add(`<rect width="${W}" height="${H}" fill="${p.lin([[0, N.zenith], [0.16, N.sky], [0.3, N.low], [0.364, "#6f7fc6"], [0.37, N.far], [0.5, N.water], [1, N.deep]])}"/>`);
  let stars = "";
  for (let i = 0; i < 70; i++) { const x = p.between(0, 1100), y = p.between(4, 230), r = p.between(0.7, 2); if (r > 1.5) p.lives.stars.push({ x, y, r }); stars += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" opacity="${f(p.between(0.3, 0.95))}"/>`; }
  p.add(`<g fill="#e9f0ff">${stars}</g><ellipse cx="${V[0]}" cy="${V[1] - 10}" rx="620" ry="280" fill="${p.rad([[0, "#c9d5ff", 0.8], [0.3, N.haze, 0.5], [0.65, N.haze, 0.14], [1, N.haze, 0]])}"/>`);
  p.add(p.hills(V[1], 40, "#5866ab", 60, 1000), spire(p, 446, V[1] + 1, 74, "#4c5a9d", -2), spire(p, 652, V[1] + 1, 50, "#5866ab", 3));
  p.glitter(V[0], 22, 60, N.moon, 0.5);
}

/** Her planking, that burned down to the ragged line where it still glows. */
function skin(p: Paint): string {
  const lit = p.about([[0, "#a5623c"], [0.26, "#5f3a34"], [0.55, "#2a1f2c"], [1, "#100e1b"]], V[0], 660, 560);
  let boards = "", seams = "", hot = "";
  for (let i = 0; i + 1 < FRAMES.length; i++) for (const side of [-1, 1] as const) {
    const [a, b] = [FRAMES[i]!, FRAMES[i + 1]!], tops = 6 + Math.round(p.between(-0.6, 1.6)), n = 5;
    // A board or two is left higher up, hanging from its nails.
    for (let j = 0; j < 9; j++) {
      const [t0, t1] = [j * 0.1 + 0.004, (j + 1) * 0.1 - 0.004];
      if (j >= tops && !(j === tops + 1 && p.roll() < 0.45)) continue;
      const last = j >= tops - 1, from = j > tops ? p.between(0.3, 0.55) : 0, edge: P[] = [];
      for (let k = 0; k <= n; k++) edge.push(on(between(a, b, from + ((1 - from) * k) / n), side * (t1 - (last ? p.between(0, 0.07) : 0))));
      const foot = Array.from({ length: n + 1 }, (_, k) => on(between(a, b, from + ((1 - from) * k) / n), side * t0));
      boards += line([...edge, ...foot.reverse()], true);
      seams += line(foot);
      if (last) hot += line(edge);
    }
  }
  return `<path d="${boards}" fill="${lit}"/><path d="${seams}" stroke="#0a0812" stroke-opacity=".8" stroke-width="3" fill="none"/><path d="${hot}" stroke="${FLAME.ember}" stroke-width="5" stroke-opacity=".9" fill="none" stroke-linejoin="round"/><path d="${hot}" stroke="${FLAME.edge}" stroke-width="1.800" fill="none" stroke-linejoin="round"/>`;
}

/** Her frames, burned to different heights: the face that looks at us, and the one that looks at her keel and has the red on it. */
function ribs(p: Paint, from: number, to: number): string {
  let all = "";
  // The stem, that they all run to.
  if (from === 0) all += `<path d="M532 392L526 230Q522 170 536 118L552 112Q548 170 550 230L552 392Z" fill="#1a1a3a"/><path d="M536 118Q522 170 526 230L530 330" stroke="${N.rim}" stroke-opacity=".7" stroke-width="2" fill="none"/>`;
  for (let i = from; i < to; i++) for (const side of [-1, 1] as const) {
    const at = FRAMES[i]!, wide = at.s * 0.05, top = side === -1 ? [1.12, 1.04, 0.98, 1.1, 1.02, 1.1][i]! : [1.1, 0.8, 1.06, 0.74, 1.12, 0.9][i]!, n = 16, left: P[] = [], right: P[] = [];
    for (let k = 0; k <= n; k++) {
      const t = 0.03 + (top - 0.03) * (k / n), [x, y] = on(at, side * t), [x1, y1] = on(at, side * (t + 0.02)), [x0, y0] = on(at, side * Math.max(0.005, t - 0.02)), d = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / d, ny = (x1 - x0) / d;
      const w = wide * (1.12 - 0.34 * (k / n)) * (k === n ? 0.35 : 1);
      left.push([x + nx * w * p.between(0.9, 1.1), y + ny * w]); right.push([x - nx * w * p.between(0.9, 1.1), y - ny * w]);
    }
    const [ex, ey] = on(at, side * (top + 0.05)), d = line([...left, [ex, ey], ...right.reverse()], true), depth = [...left, [ex, ey] as P, ...right].map((q) => away(q, 0.9));
    // Paler and bluer the farther off; the near ones are black but for what the embers put on them.
    const far = Math.max(0, 1 - i / 3.6), face = p.about([[0, mix("#8a5038", "#6a5570", far)], [0.34, mix("#3c2830", "#3c3a66", far)], [0.62, mix("#15111d", "#2c3263", far)], [1, mix("#0b0a15", "#28305f", far)]], V[0], 730, 640);
    all += `<path d="${line([...depth], true)}" fill="${p.about([[0, "#ffb060"], [0.22, mix("#c0683a", "#8a6070", far)], [0.5, mix("#4a2c33", "#3f3a68", far)], [0.8, mix("#1c1626", "#2c3263", far)], [1, mix("#120f1e", "#28305f", far)]], V[0], 730, 640)}"/><path d="${d}" fill="${face}"/>`;
    // The bark of burnt wood: checks across it, and the ash along their lips.
    let checks = "";
    if (i >= 2) for (let k = 0; k < 11; k++) {
      const t = 0.1 + ((top - 0.16) * (k + p.between(0.1, 0.9))) / 11, [x, y] = on(at, side * t), [x1, y1] = on(at, side * (t + 0.02)), long = Math.hypot(x1 - x, y1 - y) || 1, ux = (x1 - x) / long, uy = (y1 - y) / long, a = p.between(-0.86, 0.1) * wide, b = a + p.between(0.4, 0.8) * wide, lift = p.between(-0.2, 0.2) * wide;
      checks += `M${f(x - uy * a)} ${f(y + ux * a)}L${f(x - uy * b + ux * lift)} ${f(y + ux * b + uy * lift)}`;
    }
    all += `<path d="${checks}" stroke="#07060d" stroke-width="${f(1.4 + at.s * 0.005)}" stroke-opacity=".8" fill="none"/><path d="${checks}" stroke="#a58d92" stroke-width="1.200" stroke-opacity="${i > 3 ? 0.34 : 0.2}" fill="none" transform="translate(1.500 2.500)"/>`;
    // The pale night on their outer edge, up where it is behind them.
    all += `<path d="${line(side === -1 ? right : left)}" stroke="${p.lin([[0, N.rim, 0.75], [0.5, N.rim, 0.4], [1, N.rim, 0]], [0, 1], [0, 60, 0, 520])}" stroke-width="${f(1.2 + at.s * 0.002)}" fill="none" stroke-linejoin="round"/>`;
    // The tip still burns.
    if (top < 1) all += `<path d="${line([left.at(-2)!, left.at(-1)!, [ex, ey], right[0]!, right[1]!])}" stroke="${FLAME.ember}" stroke-width="${f(2 + at.s * 0.008)}" fill="none" stroke-linejoin="round"/><path d="${line([left.at(-1)!, [ex, ey], right[0]!])}" stroke="${FLAME.edge}" stroke-width="2.400" fill="none" stroke-linejoin="round"/>`;
  }
  return all;
}

/** Her rail: whole along her near side, where he leans, and burned off short of the bow; on the other side only a piece of it hangs. */
function rail(p: Paint, side: 1 | -1): string {
  const [from, to] = side === -1 ? [224, 1100] : [176, 268];
  const at = (s: number): Frame => { const i = Math.max(0, Math.min(FRAMES.length - 2, FRAMES.findIndex((a) => a.s > s) - 1)), a = FRAMES[s > 660 ? 4 : i]!, b = FRAMES[s > 660 ? 5 : i + 1]!; return { ...between(a, b, (s - a.s) / (b.s - a.s)), s }; };
  const row = (t: number, jag: number) => Array.from({ length: 15 }, (_, k): P => on(at(from + (to - from) * (k / 14) + (k === 0 ? jag : 0)), side * t)), up = row(1.06, 0), low = row(0.92, 14), mid = row(0.99, -10);
  return `<path d="${line([...up, ...[...low].reverse(), mid[0]!], true)}" fill="${p.about([[0, "#c08a5a"], [0.22, "#5d4038"], [0.6, "#241b2a"], [1, "#100e1c"]], 259, 290, 420)}"/><path d="${line(up)}" stroke="${N.rim}" stroke-opacity=".75" stroke-width="2.400" fill="none"/><path d="${line(low)}" stroke="${p.about([[0, FLAME.glow, 1], [0.5, FLAME.edge, 0.5], [1, FLAME.ember, 0.3]], 259, 290, 330)}" stroke-width="2.600" fill="none"/><path d="${line(mid)}" stroke="#0a0812" stroke-opacity=".6" stroke-width="3" fill="none"/><path d="${line([up[0]!, mid[0]!, low[0]!])}" stroke="${FLAME.ember}" stroke-width="6" fill="none" stroke-linejoin="round"/><path d="${line([up[0]!, mid[0]!, low[0]!])}" stroke="${FLAME.edge}" stroke-width="2.200" fill="none" stroke-linejoin="round"/>`;
}

/** What is left of her floor: red, from the box back toward the bow. */
function bed(p: Paint): string {
  let lumps = "";
  const rows = 12;
  for (let j = 0; j < rows; j++) {
    const s = 225 + 560 * (j / (rows - 1)) ** 1.2, y = V[1] + 0.6 * s, r = s * 0.05, half = s * 0.5;
    // Where the box stands there is nothing to see of it.
    for (let x = V[0] - half + p.between(0, r); x <= V[0] + half; x += r * 1.62) { const u = Math.abs(x - V[0]) / half; if (y > 570 && Math.abs(x - V[0]) < 150) continue; lumps += coal(p, x, y - u * u * s * 0.12 + p.between(-0.2, 0.2) * r, r * p.between(0.8, 1.12), Math.max(0, p.between(0.35, 1.05) - u * 0.5)); }
  }
  const area = curve([[420, 470], [540, 460], [660, 470], [800, 580], [960, 740], [1000, 900], [80, 900], [130, 740], [290, 580]], true);
  return `<path d="${area}" fill="${p.about([[0, "#ff9a3e"], [0.3, "#d8522a"], [0.62, "#7a2220"], [1, "#2a1018", 0]], V[0], 650, 440)}"/>${lumps}`;
}

/** The nearest of the embers, over the foot of the box. */
function front(p: Paint): string {
  let lumps = "";
  for (const [y, r, step] of [[806, 44, 66], [858, 56, 84], [910, 66, 98]] as const) for (let x = 60 + p.between(0, 30); x < 1040; x += step * p.between(0.85, 1.15)) lumps += coal(p, x, y + p.between(-8, 8) - (Math.abs(x - V[0]) / 480) ** 2 * 26, r * p.between(0.75, 1.1), Math.max(0.05, p.between(0.4, 1.05) - (Math.abs(x - V[0]) / 460) * 0.6));
  return `<path d="M20 800Q300 770 540 776T1060 800V${H}H20Z" fill="${p.about([[0, "#ff9a3e"], [0.34, "#c8482a"], [0.7, "#5a1a1e"], [1, "#1c0c16", 0]], V[0], 830, 520)}"/>${p.flame(316, 806, 52)}${p.flame(784, 800, 60)}${lumps}`;
}

/** The strongbox: iron all over, scorched, and shut. */
function strongbox(p: Paint): string {
  const [l, r, t, b] = [360, 728, 540, 812], back = 0.86, lid: P[] = [[l, t], [r, t], away([r, t], back), away([l, t], back)];
  const lights = [{ x: 540, y: 980, z: 70, color: "#ff9a4a", k: 1.15 }, { x: 250, y: 360, z: 150, color: "#ffc27a", k: 0.7 }, { x: 700, y: 200, z: 220, color: "#8fa4ee", k: 0.42 }] as const;
  const band = (x: number, w: number) => `<path d="M${x} ${t}H${x + w}V${b}H${x}Z" fill="#a3a9b8"/>`;
  let rivets = "", shines = "";
  const rivet = (x: number, y: number) => { rivets += `<circle cx="${x}" cy="${y}" r="5.500" fill="#c3c8d4"/>`; shines += `<circle cx="${x}" cy="${y + 6}" r="5" fill="#0b0a14" opacity=".45"/>`; };
  for (const x of [378, 470, 618, 710]) for (const y of [559, 632, 700, 762]) rivet(x, y);
  for (const x of [424, 512, 576, 664]) for (const y of [559, 632]) rivet(x, y);
  const face = p.carve(`<path d="M${l} ${t}H${r}V${b}H${l}Z" fill="#70768a"/>`, [l - 4, t - 4, r - l + 8, b - t + 8], { round: 7, high: 12, dark: "#1b1a30", lights }) +
    p.carve(band(l, 36) + band(r - 36, 36) + band(452, 36) + band(600, 36) + `<path d="M${l} ${t}H${r}V${t + 38}H${l}ZM${l} 614H${r}V650H${l}Z" fill="#a7abb8"/>`, [l - 4, t - 4, r - l + 8, b - t + 8], { round: 3, high: 8, dark: "#2a2a44", lights }) +
    shines + p.carve(rivets, [l, t, r - l, b - t], { round: 2.4, high: 7, dark: "#2a2a44", lights });
  // Its lid goes back from us, with his lantern on it.
  const seam = (x: number) => line([[x, t], away([x, t], back)]);
  const top = `<path d="${line(lid, true)}" fill="${p.lin([[0, "#8d7a72"], [0.4, "#5d5a70"], [1, "#2b2c4a"]], [1, 0])}"/><path d="${[396, 452, 488, 600, 636, 692].map(seam).join("")}" stroke="#14131f" stroke-width="3" stroke-opacity=".7"/><path d="${line([lid[0]!, lid[1]!])}" stroke="#ffd9a4" stroke-opacity=".75" stroke-width="2.500"/><path d="${line([lid[3]!, lid[2]!])}" stroke="${N.rim}" stroke-opacity=".7" stroke-width="2"/>`;
  const lock = `<g transform="translate(0 -6)"><ellipse cx="546" cy="704" rx="50" ry="50" fill="#0b0a14" opacity=".5"/>` + p.carve(`<path d="M506 648Q544 636 582 648L588 712Q572 744 544 754Q516 744 500 712Z" fill="#d9a05a"/>`, [496, 638, 98, 122], { round: 6, high: 14, dark: "#3a2634", lights }) +
    `<path d="M544 682a12 12 0 0 1 7 22l5 26h-24l5 -26a12 12 0 0 1 7 -22Z" fill="#160d14"/><path d="M539 728h12" stroke="${FLAME.glow}" stroke-width="2" stroke-opacity=".8"/><circle cx="516" cy="664" r="4" fill="#5a3a2a"/><circle cx="572" cy="664" r="4" fill="#5a3a2a"/></g>`;
  const soot = `<path d="M${l} ${t}H${r}V${b}H${l}Z" fill="${p.lin([[0, "#0d0b16", 0.1], [0.55, "#0d0b16", 0], [1, "#ff8a3a", 0.42]])}"/>`;
  return `<ellipse cx="544" cy="806" rx="250" ry="44" fill="#0a0509" opacity=".7"/>${top}${face}${soot}${lock}`;
}

const mix = (a: string, b: string, k: number): string => `#${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, "0")).join("")}`;
