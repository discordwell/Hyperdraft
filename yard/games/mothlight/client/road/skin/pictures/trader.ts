// The trading boat that comes alongside: a broad old lighter seen from Pip's own boat, over her rail and into her hold.
// Three paintings on a clear ground, one over another (trader.tsx): she with her lamps out, the light of her hold and of
// the lamps on her line, and the fire in her stern with whoever keeps her.

import { FAR, FIRE, HOLDS, MASTS, NEAR, PEGS, railAt } from "../../lighter.ts";
import type { P } from "./kit.ts";
import { FLAME, H, Paint, curve, f, nights } from "./kit.ts";
import type { Act } from "./stands.ts";

const TAR = ["#3b3040", "#15111f"] as const, OLD = ["#5a4650", "#2a2130"] as const, ROPE = "#8b7a62", IRON = "#15121f";
/** Her foot on the water, under each point of the near rail. */
const FOOT = 846, BILGE: readonly P[] = NEAR.map(([x], i) => [[118, 128, 214, 344, 560, 790, 1020, 1240, 1420, 1560, 1652][i]!, FOOT - (i === 0 ? 40 : 0)] as P);
const STRAKES = [0.13, 0.3, 0.47, 0.64, 0.81] as const;
const strake = (t: number): P[] => NEAR.map(([x, y], i) => [x + (BILGE[i]![0] - x) * t ** 1.4, y + (BILGE[i]![1] - y) * t] as P);
const back = (points: readonly P[]): string => curve([...points].reverse()).replace("M", "L");

const HULL = `${curve(NEAR)}Q1700 700 1652 ${FOOT}${back(BILGE).replace(/^L/, "L")}Q46 660 22 504Z`;
const DECK = `${curve(FAR)}Q1712 500 1702 528${back(NEAR)}Z`;
/** The hold: its mouth in the deck, and how far down its far wall is seen. */
const MOUTH = "M346 520Q790 538 1230 519L1286 626Q790 660 292 628Z", FLOOR = 584;

/** A mast from the deck up past the top of the picture. */
const mast = (p: Paint, x: number, foot: number, w: number): string =>
  p.solid(`M${x - w * 0.5} ${foot}L${x - w * 0.36} -40H${x + w * 0.36}L${x + w * 0.5} ${foot}Q${x} ${foot + 7} ${x - w * 0.5} ${foot}Z`, ["#4a3a48", "#1c1626"], { across: true, cool: [w > 26 ? -4 : 4, 0], coolA: 0.75, more: `<path d="M${x - w * 0.16} -40L${x - w * 0.2} ${foot}M${x + w * 0.14} 40L${x + w * 0.2} ${foot}" stroke="${p.night.deep}" stroke-width="2.500" stroke-opacity=".6"/>` }) +
  [0.24, 0.62].map((t) => `<path d="M${x - w * 0.5} ${f(foot * t)}q${w * 0.5} 6 ${w} 0v12q${-w * 0.5} 6 ${-w} 0Z" fill="${IRON}"/><path d="M${x - w * 0.5} ${f(foot * t)}q${w * 0.5} 6 ${w} 0" stroke="${p.night.rim}" stroke-opacity=".3" stroke-width="1.500" fill="none"/>`).join("");
/** A line in the air, or under a load. */
const rope = (d: string, w: number, color: string, a = 1): string => `<path d="${d}" stroke="${color}" stroke-width="${w}" stroke-opacity="${a}" stroke-linecap="round" fill="none"/>`;
/** A sail rolled up on its spar from (x0, y0) to (x1, y1), tied. */
function furled(p: Paint, x0: number, y0: number, x1: number, y1: number, thick: number): string {
  const long = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / long, uy = (y1 - y0) / long, n = 7, top: P[] = [], under: P[] = [];
  for (let i = 0; i <= n * 2; i++) {
    const t = i / (n * 2), fat = thick * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.94)) * (i % 2 === 0 ? 0.72 : 1);
    top.push([x0 + ux * long * t + uy * fat * 0.22, y0 + uy * long * t - ux * fat * 0.22]);
    under.push([x0 + ux * long * t - uy * fat, y0 + uy * long * t + ux * fat]);
  }
  const roll = `${curve(top)}${back(under)}Z`;
  let ties = "", folds = "";
  for (let i = 0; i <= n; i++) { const a = top[i * 2]!, b = under[i * 2]!; ties += `M${f(a[0])} ${f(a[1])}Q${f((a[0] + b[0]) / 2 + 5)} ${f((a[1] + b[1]) / 2)} ${f(b[0])} ${f(b[1])}`; if (i < n) { const c = under[i * 2 + 1]!, e = top[i * 2 + 1]!; folds += `M${f(a[0] * 0.8 + b[0] * 0.2)} ${f(a[1] * 0.8 + b[1] * 0.2)}Q${f((c[0] + e[0]) / 2)} ${f((c[1] * 2 + e[1]) / 3)} ${f(top[i * 2 + 2]![0] * 0.5 + under[i * 2 + 2]![0] * 0.5)} ${f(top[i * 2 + 2]![1] * 0.5 + under[i * 2 + 2]![1] * 0.5)}`; } }
  return rope(`M${x0 - ux * 14} ${y0 - uy * 14}L${x1 + ux * 26} ${y1 + uy * 26}`, 11, "#2a2130") + rope(`M${x0} ${y0 - 4}L${x1 + ux * 24} ${y1 + uy * 24 - 4}`, 2, p.night.rim, 0.5) +
    p.solid(roll, [p.night.haze, p.night.mid], { cool: [1, 4], coolA: 0.6, more: `<path d="${roll}" fill="${p.night.near}" opacity=".45"/><path d="${folds}" stroke="${p.night.deep}" stroke-width="3" stroke-opacity=".55" fill="none"/>` }) + rope(ties, 4.5, "#2a2130");
}
/** An old rope fender over her side. */
function fender(p: Paint, x: number, long: number): string {
  const y = railAt(x) + 6, body = `M${x - 13} ${f(y + 34)}Q${x - 17} ${f(y + 34 + long / 2)} ${x - 10} ${f(y + 34 + long)}Q${x} ${f(y + 44 + long)} ${x + 10} ${f(y + 34 + long)}Q${x + 17} ${f(y + 34 + long / 2)} ${x + 13} ${f(y + 34)}Q${x} ${f(y + 24)} ${x - 13} ${f(y + 34)}Z`;
  let turns = "";
  for (let i = 0; i < long / 11; i++) turns += `M${x - 17} ${f(y + 42 + i * 11)}q17 9 34 -3`;
  return rope(`M${x - 3} ${f(y - 6)}L${x - 1} ${f(y + 32)}`, 4, ROPE, 0.8) + p.solid(body, ["#6d5d50", "#2a2130"], { cool: [3, 0], coolA: 0.45, more: `<path d="${turns}" stroke="${p.night.deep}" stroke-width="3" stroke-opacity=".6" fill="none"/>` });
}

/** She, with every lamp of hers out: what the night shows of her. */
export function trader(act: Act): string {
  const p = new Paint(nights[act - 1]!, 520, 330 + act), n = p.night;
  // What the water gives back of her, dark, and the white along her foot.
  p.add(`<path d="M100 ${FOOT - 4}H1660Q1560 ${H} 1420 ${H + 20}H300Q160 ${H} 100 ${FOOT - 4}Z" fill="${p.lin([[0, n.deep, 0.9], [1, n.deep, 0]])}"/>`);
  // Stays and shrouds that stand behind everything else.
  p.add(rope(`M74 -30L24 500M78 -30L${206} 494M80 -30L262 496M1392 -30L1236 492M1390 -30L1180 496`, 3, n.deep, 0.85), rope("M75 -30L25 500M1403 -30L1694 452", 1.2, n.rim, 0.35));
  // The far rail, the deck between, and the rail that is near to us.
  const deckRim = curve(FAR);
  p.add(rope(deckRim, 26, "#1a1524"), p.solid(DECK, ["#3a3040", "#2a2233"], { cool: [0, 4], coolA: 0.28, more: `<path d="${[0.2, 0.4, 0.6, 0.8].map((t) => curve(FAR.map(([x, y], i) => [x + (NEAR[i]![0] - x) * t, y + (NEAR[i]![1] - y) * t] as P))).join("")}" stroke="${n.deep}" stroke-width="2.500" stroke-opacity=".55" fill="none"/>` }));
  p.add(rope(deckRim, 15, "#4a3a48"), rope(curve(FAR.map(([x, y]) => [x, y - 6] as P)), 2.5, n.rim, 0.5));
  // Down in the hold: its far wall, ribs, and straw to the edge.
  const mouth = p.clip(MOUTH);
  let ribs = "", straw = "", ends = "";
  for (let x = 330; x < 1290; x += 74) ribs += `<path d="M${x} 500q-6 50 0 ${FLOOR - 480}h15q-7 -50 -1 -110Z" fill="#241b29"/><path d="M${x + 2} 520q-5 40 0 70" stroke="${n.rim}" stroke-opacity=".12" stroke-width="2" fill="none"/>`;
  const heap = `M280 620Q360 574 470 592Q560 566 640 596Q740 572 800 594Q900 566 980 594Q1080 566 1150 590Q1240 580 1300 622V700H280Z`;
  for (let i = 0; i < 300; i++) { const x = p.between(296, 1280), y = 590 + p.roll() ** 0.8 * 62, a = p.between(-0.6, 0.6), l = p.between(16, 40); straw += `M${f(x)} ${f(y)}q${f(l * 0.5)} ${f(-6 + a * 8)} ${f(l)} ${f(a * 18)}`; if (i % 5 === 0) ends += `M${f(x)} ${f(y - 6)}l${f(l * 0.7)} ${f(-14 * p.roll())}`; }
  p.add(`<g clip-path="${mouth}"><path d="${MOUTH}" fill="#0f0b16"/><path d="M280 500H1300V${FLOOR + 10}H280Z" fill="${p.lin([[0, "#0f0b16"], [1, "#2b2029"]])}"/><path d="M280 540H1300M280 562H1300" stroke="${n.deep}" stroke-width="3" stroke-opacity=".8"/>${ribs}
    <path d="${heap}" fill="${p.lin([[0, "#5c4a3e"], [1, "#2c222b"]])}"/>${rope(straw, 2.6, "#8d7352", 0.55)}${rope(ends, 2.2, "#b0936a", 0.5)}</g>`);
  // A scrap of cloth spread for each find, with the hollow it lies in.
  for (const [i, { x, y }] of HOLDS.entries()) {
    const w = 118, cloth = curve([[x - w, y - 8], [x - w * 0.6, y - 25], [x, y - 31], [x + w * 0.62, y - 26], [x + w, y - 9], [x + w * 0.7, y + 9], [x + w * 0.1, y + 14], [x - w * 0.66, y + 10]], true);
    p.add(p.solid(cloth, [["#6b5a60", "#59606f", "#6d5a54"][i]!, "#2c2432"], { cool: [1, 3], coolA: 0.35, more: `<path d="M${x - 90} ${y - 12}q40 10 60 22M${x + 34} ${y - 26}q30 14 50 30M${x - 20} ${y - 30}q-20 18 -8 40" stroke="${n.deep}" stroke-width="3" stroke-opacity=".4" fill="none"/>` }), `<ellipse cx="${x}" cy="${y - 9}" rx="62" ry="13" fill="${n.deep}" opacity=".62"/><path d="M${x - 58} ${y - 5}q58 19 116 0" stroke="#a8926f" stroke-opacity=".35" stroke-width="2.500" fill="none"/>`);
  }
  // The coaming round it.
  p.add(rope("M346 520Q790 538 1230 519", 13, "#33283a"), rope("M346 514Q790 532 1230 513", 2, n.rim, 0.32), rope("M346 520L292 628M1230 519L1286 626", 14, "#33283a"), rope("M340 520L286 628", 2, n.rim, 0.35));
  // The side she shows us: tarred planks, patched, the iron under her bolts gone to rust.
  const seams = STRAKES.map((t) => curve(strake(t))).join("");
  let butts = "", nails = "";
  STRAKES.forEach((t, i) => { const of = strake(t), next = strake(STRAKES[i + 1] ?? 1); for (const k of [[2, 8], [1, 9], [3, 7], [1, 8], [2, 9]][i]!) { const [x, y] = of[k]!, [u, v] = next[k]!, at = 14 * (i % 3); butts += `M${f(x + at)} ${f(y)}L${f(u + at)} ${f(v)}`; for (const s of [-7, 7]) nails += `<circle cx="${f(x + at + s)}" cy="${f(y + 9)}" r="2"/><circle cx="${f((x + u) / 2 + at + s)}" cy="${f((y + v) / 2 + 6)}" r="2"/>`; } });
  const patch = (x: number, y: number, w: number, h: number, turn: number, tone: string): string => `<g transform="rotate(${turn} ${x} ${y})"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${tone}"/><path d="M${x} ${y}h${w}" stroke="${n.rim}" stroke-opacity=".3" stroke-width="2"/><path d="M${x} ${y + h}h${w}v${-h}" stroke="${n.deep}" stroke-width="4" stroke-opacity=".7" fill="none"/>${[[8, 8], [w - 8, 8], [8, h - 8], [w - 8, h - 8]].map(([a, b]) => `<circle cx="${x + a!}" cy="${y + b!}" r="2.600" fill="${n.deep}"/>`).join("")}</g>`;
  p.add(p.solid(HULL, TAR, { cool: [2, 6], coolA: 0.5, more: `<path d="M-20 480H420V900H-20Z" fill="${p.lin([[0, n.rim, 0.13], [1, n.rim, 0]], [1, 0])}"/><path d="${seams}" stroke="${n.deep}" stroke-width="5" stroke-opacity=".8" fill="none"/><path d="${seams}" stroke="${n.rim}" stroke-width="1.500" stroke-opacity=".17" fill="none" transform="translate(0 4)"/><path d="${butts}" stroke="${n.deep}" stroke-width="3" stroke-opacity=".7"/>
    ${patch(338, 806, 96, 34, 2, "#43354a")}${patch(1176, 800, 112, 36, -3, "#46363f")}<g fill="${n.deep}" opacity=".8">${nails}</g>${[[352, 690], [1326, 690]].map(([x, y]) => `<path d="M${x} ${y}h16v9h-16Z" fill="${n.deep}"/><path d="M${x! + 3} ${y! + 9}q-3 40 2 86M${x! + 12} ${y! + 9}q3 26 0 58" stroke="#6b3a34" stroke-width="4" stroke-opacity=".4" fill="none" stroke-linecap="round"/>`).join("")}
    <path d="M-20 ${FOOT - 60}H1740V900H-20Z" fill="${p.lin([[0, n.deep, 0], [1, n.deep, 0.8]])}"/>` }));
  // What was her name, scraped by every quay she lay at.
  p.add(`<g transform="translate(1408 772) skewX(-8) rotate(-6)" stroke="${n.haze}" stroke-opacity=".2" stroke-width="5" fill="none" stroke-linecap="round"><path d="M0 0v22M0 0q16 0 14 10M30 4v18M30 22h12M62 2l-8 20M62 2l7 14M88 3v9M112 1q-12 4 -10 12M136 4v17M136 12h10"/></g>`);
  // The rail itself, a wale under it, and her stem.
  p.add(rope(curve(NEAR.map(([x, y]) => [x, y + 8] as P)), 9, n.deep, 0.7), rope(curve(NEAR), 17, "#4d3c48"), rope(curve(NEAR.map(([x, y]) => [x, y + 6] as P)), 4, "#241b2a", 0.9), rope(curve(NEAR.map(([x, y]) => [x, y - 6] as P)), 2.4, n.rim, 0.55));
  p.add(p.solid(`M4 476Q18 470 34 480L46 520Q60 690 132 ${FOOT - 20}L112 ${FOOT - 14}Q34 700 14 530Z`, OLD, { cool: [4, 2], coolA: 0.8 }), rope(curve(strake(0.88)), 10, "#2c2231"), rope(curve(strake(0.875).map(([x, y]) => [x, y - 5] as P)), 1.8, n.rim, 0.3));
  p.add(fender(p, 304, 96), fender(p, 1310, 96), fender(p, 1674, 70));
  // Her sails are rolled up; the masts stand before them.
  p.add(furled(p, 1410, 236, 1690, 160, 34), furled(p, 64, 430, 34, 150, 26), mast(p, MASTS.fore.x, 556, 26), mast(p, MASTS.main.x, 604, 34));
  p.add(rope(`M1400 -30L1470 590M1402 -30L1508 582`, 3.4, "#2a2130"), rope([1, 2, 3, 4, 5, 6].map((i) => { const y = 120 + i * 68, a = 1400 + ((y + 30) / 620) * 70, b = 1402 + ((y + 30) / 612) * 106; return `M${f(a - 4)} ${y}L${f(b + 4)} ${y - 2}`; }).join(""), 2.6, "#2a2130"));
  // The line, tied off round each of them.
  const line = curve([[MASTS.fore.x, MASTS.fore.y], ...PEGS.map(({ x, y }) => [x, y] as P), [MASTS.main.x, MASTS.main.y]]);
  p.add(rope(line, 5.5, "#1a1524"), rope(line, 3.4, ROPE), [MASTS.fore, MASTS.main].map(({ x, y }) => [0, 7, 14].map((d) => rope(`M${x - 17} ${y + d}q17 7 34 0`, 5, ROPE) + rope(`M${x - 17} ${y + d + 3}q17 7 34 0`, 1.5, n.deep, 0.6)).join("") + rope(`M${x + (x < 800 ? -12 : 12)} ${y + 16}q${x < 800 ? -10 : 10} 40 ${x < 800 ? -4 : 6} 84`, 3.4, ROPE)).join(""));
  // On her bow: bitts, a coil of rope, the fluke of an anchor over the rail.
  p.add(p.solid("M150 566V516h16v56ZM186 580V526h16v60Z", OLD, { cool: [3, 2] }), rope("M142 534h70", 11, "#3a2d3c"), [0, 1, 2, 3].map((i) => `<ellipse cx="244" cy="${572 - i * 7}" rx="${31 - i * 2}" ry="9" fill="none" stroke="${i % 2 ? "#6d5f50" : ROPE}" stroke-width="7"/>`).join(""));
  p.add(p.foam(120, 1650, FOOT + 2, 0.42));
  return p.svg();
}

/** The light of the lamps on her line and in her hold, where it falls on her and on the water. */
export function traderLit(act: Act): string {
  const p = new Paint(nights[act - 1]!, 520, 340 + act);
  const pool = (x: number, y: number, rx: number, ry: number, a: number): string => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${p.rad([[0, FLAME.glow, 0.8], [0.4, FLAME.edge, 0.34], [1, FLAME.ember, 0]])}" opacity="${a}"/>`;
  const along = p.lin([[0, FLAME.glow, 0], [0.12, FLAME.glow, 0.5], [0.4, FLAME.glow, 0.95], [0.6, FLAME.glow, 0.95], [0.86, FLAME.glow, 0.5], [1, FLAME.glow, 0]], [1, 0], [120, 0, 1420, 0]);
  // On the deck under the line, and on both masts.
  p.add(`<g clip-path="${p.clip(DECK)}">${PEGS.map(({ x }) => pool(x, 506, 190, 60, 0.5)).join("")}</g>`, rope(curve(FAR.map(([x, y]) => [x, y - 5] as P)), 3.5, along, 0.75));
  p.add(`<path d="M80 90L86 520" stroke="${p.lin([[0, FLAME.glow, 0.1], [0.4, FLAME.glow, 0.8], [1, FLAME.glow, 0.2]], [0, 1], [0, 90, 0, 520])}" stroke-width="5"/><path d="M1386 90L1383 560" stroke="${p.lin([[0, FLAME.glow, 0.1], [0.4, FLAME.glow, 0.8], [1, FLAME.glow, 0.2]], [0, 1], [0, 90, 0, 560])}" stroke-width="5"/>`);
  // Up out of the hold.
  p.add(`<g clip-path="${p.clip(MOUTH)}">${HOLDS.map(({ x, y }) => pool(x, y - 40, 230, 104, 0.3)).join("")}</g>`, rope("M352 526Q790 544 1224 525", 4, along, 0.9), rope("M352 524L300 626M1224 523L1278 624", 4, FLAME.edge, 0.55));
  const rail = curve(NEAR.map(([x, y]) => [x, y - 5] as P));
  p.add(rope(rail, 5, along, 0.9), `<g clip-path="${p.clip(HULL)}"><path d="${curve(NEAR.map(([x, y]) => [x, y + 14] as P))}" stroke="${along}" stroke-width="16" stroke-opacity=".32" fill="none" filter="${p.soft(6)}"/></g>`);
  // Broken on the water under her.
  for (const [x, w, a] of [[470, 150, 0.4], [790, 220, 0.5], [1110, 150, 0.4]] as const) p.glitter(x, 46, w, FLAME.glow, a, FOOT + 6);
  return p.svg();
}

/** The fire in the iron basket at her stern, its light, and whoever keeps her beside it. */
export function traderFire(act: Act): string {
  const p = new Paint(nights[act - 1]!, 520, 350 + act), n = p.night, { x, y } = FIRE, hot = { x, y: y - 40, r: 250 };
  p.add(p.glow(x, y - 44, 250, 0.9));
  p.add(`<g clip-path="${p.clip(DECK)}"><ellipse cx="${x}" cy="548" rx="190" ry="56" fill="${p.rad([[0, FLAME.glow, 0.8], [0.5, FLAME.edge, 0.3], [1, FLAME.ember, 0]])}"/></g>`);
  // The one who keeps her: a sou'wester, two eyes, a pipe.
  const kx = 1668, ky = 536;
  const cloak = `M${kx - 58} ${ky + 6}Q${kx - 64} ${ky - 70} ${kx - 38} ${ky - 104}Q${kx - 20} ${ky - 124} ${kx + 6} ${ky - 122}Q${kx + 38} ${ky - 116} ${kx + 48} ${ky - 70}Q${kx + 56} ${ky - 30} ${kx + 50} ${ky}Z`;
  const head = `M${kx - 38} ${ky - 112}Q${kx - 44} ${ky - 146} ${kx - 6} ${ky - 152}Q${kx + 30} ${ky - 146} ${kx + 28} ${ky - 110}Q${kx - 4} ${ky - 92} ${kx - 38} ${ky - 112}Z`;
  const hat = `M${kx - 62} ${ky - 128}Q${kx - 40} ${ky - 142} ${kx - 32} ${ky - 150}Q${kx - 26} ${ky - 186} ${kx + 2} ${ky - 186}Q${kx + 30} ${ky - 182} ${kx + 32} ${ky - 146}Q${kx + 54} ${ky - 122} ${kx + 56} ${ky - 100}Q${kx + 30} ${ky - 122} ${kx - 4} ${ky - 132}Q${kx - 34} ${ky - 138} ${kx - 62} ${ky - 128}Z`;
  p.add(p.solid(cloak, [n.near, n.deep], { cool: [-3, 3], coolA: 0.5, hot, edge: [4, 2], more: `<path d="M${kx - 20} ${ky - 100}Q${kx - 34} ${ky - 50} ${kx - 26} ${ky + 6}M${kx + 14} ${ky - 100}Q${kx + 22} ${ky - 50} ${kx + 18} ${ky + 6}" stroke="${n.deep}" stroke-width="5" stroke-opacity=".6" fill="none"/>` }),
    `<path d="${head}" fill="${n.deep}"/><g fill="${FLAME.heart}"><ellipse cx="${kx - 22}" cy="${ky - 122}" rx="4.600" ry="5.400"/><ellipse cx="${kx - 1}" cy="${ky - 121}" rx="4.600" ry="5.400"/></g>`,
    p.solid(hat, [n.mid, n.deep], { cool: [-2, 4], coolA: 0.7, hot, edge: [3, 3] }),
    `<path d="M${kx - 26} ${ky - 104}L${kx - 58} ${ky - 96}" stroke="${IRON}" stroke-width="5" stroke-linecap="round"/><path d="M${kx - 70} ${ky - 112}h15l-2 17q-6 4 -11 0Z" fill="#4a3638"/><ellipse cx="${kx - 62.5}" cy="${ky - 111}" rx="7" ry="2.600" fill="${FLAME.edge}"/>`, p.glow(kx - 62, ky - 114, 22, 0.8), `<path d="M${kx - 62} ${ky - 120}q-12 -22 0 -40t-4 -44" stroke="${n.haze}" stroke-width="6" stroke-opacity=".3" fill="none" stroke-linecap="round" filter="${p.soft(3)}"/>`);
  // The tiller lies under an arm.
  p.add(rope(`M1700 494Q1650 500 1612 514`, 11, "#33283a"), rope("M1698 490Q1650 496 1612 510", 2.4, FLAME.edge, 0.7));
  // The basket on its post, coals and flames.
  p.add(rope(`M${x} ${y + 50}V${railAt(x) + 4}M${x - 30} ${railAt(x - 30) + 2}L${x} ${y + 66}L${x + 30} ${railAt(x + 30) + 2}`, 9, IRON), rope(`M${x - 3} ${y + 54}V${railAt(x)}`, 1.8, FLAME.edge, 0.6));
  p.add(p.flame(x - 32, y + 8, 66), p.flame(x + 34, y + 8, 62), p.flame(x, y + 12, 118));
  p.add(`<path d="M${x - 54} ${y - 8}Q${x - 46} ${y + 50} ${x} ${y + 56}Q${x + 46} ${y + 50} ${x + 54} ${y - 8}Q${x} ${y + 10} ${x - 54} ${y - 8}Z" fill="${p.rad([[0, "#fff0c0"], [0.4, FLAME.edge], [1, FLAME.ember]])}" opacity=".9"/>`,
    `<path d="M${x - 58} ${y - 10}Q${x} ${y + 12} ${x + 58} ${y - 10}M${x - 53} ${y + 18}Q${x} ${y + 38} ${x + 53} ${y + 18}M${x - 58} ${y - 10}Q${x - 50} ${y + 52} ${x} ${y + 58}Q${x + 50} ${y + 52} ${x + 58} ${y - 10}M${x - 30} ${y - 3}Q${x - 28} ${y + 40} ${x - 12} ${y + 55}M${x + 30} ${y - 3}Q${x + 28} ${y + 40} ${x + 12} ${y + 55}M${x} ${y}V${y + 58}" stroke="${IRON}" stroke-width="7" stroke-linecap="round" fill="none"/>`, p.sparks(x, y - 60, 90, 230, 34));
  const rail = p.lin([[0, FLAME.glow, 0], [0.5, FLAME.glow, 0.95], [1, FLAME.glow, 0]], [1, 0], [1390, 0, 1712, 0]);
  p.add(rope(curve(NEAR.map(([a, b]) => [a, b - 5] as P)), 5, rail), `<g clip-path="${p.clip(HULL)}"><ellipse cx="${x}" cy="580" rx="180" ry="70" fill="${p.rad([[0, FLAME.edge, 0.5], [1, FLAME.ember, 0]])}"/></g>`);
  p.glitter(x - 20, 46, 130, FLAME.glow, 0.5, FOOT + 6);
  return p.svg();
}
