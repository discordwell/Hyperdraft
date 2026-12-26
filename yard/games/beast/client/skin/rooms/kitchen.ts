import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { breath, drip, light as shines } from "../moves.ts";
import { FLOOR, type Room } from "../room.ts";
import { TAU, disc, dusk, placed } from "./strokes.ts";

// Feeding Time (2026-12-23): the block's kitchen. The guard who feeds them has nodded off, and nobody has turned the gas down. The big pot lies on
// its side, empty and licked out, and whoever had what was in it has walked off over the front of the range on four small round paws, green up to
// the ankles (2026-12-25; until then the pot boiled over, and it told of nobody).
// Party Leftovers is the same kitchen with the lamp on a table: a hundredth birthday, and an animal somebody was still blowing up (SCP-4743).

const { deep, light, signal } = ROOM_INKS.kitchen;

/** The pot: the middle of its foot, half its width, how tall; the range it stands on. */
const POT = { x: 884, foot: 488, half: 172, tall: 204 } as const, RANGE = { x0: 540, x1: 1270, top: 506 } as const;

function tiles(b: Brush, pen: Pen, random: () => number): void {
  b.rect(-1920, 0, 3840, 1080, b.shade(0, FLOOR, "#c4848c", "#d8979a", "#8a5660"));
  pen.fillStyle = "#6a344280";
  pen.beginPath();
  for (let y = 0, row = 0; y < FLOOR; y += 44, row++) { pen.rect(-1920, y, 3840, 3); for (let x = -1920 + (row % 2) * 44; x < 1920; x += 88) pen.rect(x, y, 3, 44); }
  pen.fill();
  for (let k = 0; k < 60; k++) { const row = Math.floor(random() * 15); b.rect(-1917 + (row % 2) * 44 + Math.floor(random() * 43) * 88, row * 44 + 3, 85, 41, random() > 0.5 ? "#ffe0dc30" : "#4a202c30"); }
}
/** Pans on their hooks, from the largest to one for an egg; ladles after them. */
function pans(b: Brush, pen: Pen): void {
  const y = 118;
  b.rect(-1920, y - 14, 2300, 16, "#2a121a"); b.rect(-1920, y - 11, 2300, 8, "#b8a0a0");
  for (let k = 0, x = -1840; k < 13; k++) {
    const r = 92 - (k % 7) * 11;
    pen.strokeStyle = "#2a121a"; pen.lineWidth = 9; pen.lineCap = "round";
    b.stroke("#2a121a", 13, [x + r, y - 4], [x + r, y + 74]); b.stroke("#a88890", 6, [x + r, y - 2], [x + r, y + 74]);
    pen.fillStyle = "#2a121a"; pen.beginPath(); pen.arc(x + r, y + 66 + r, r + 5, 0, TAU); pen.fill();
    pen.fillStyle = b.across(x, x + r * 2, k % 3 === 1 ? "#d88a58" : "#9a8890", k % 3 === 1 ? "#8a4a2c" : "#5c4a54"); pen.beginPath(); pen.arc(x + r, y + 66 + r, r, 0, TAU); pen.fill();
    pen.strokeStyle = "#2a121a50"; pen.lineWidth = 5; pen.beginPath(); pen.arc(x + r, y + 66 + r, r * 0.74, 0, TAU); pen.stroke();
    x += r * 2 + 26;
  }
}
/** The bowls it goes into, on their shelf: each its own size, and one of them a bath. */
function bowls(b: Brush): void {
  const y = 520;
  b.rect(-1860, y, 2120, 20, "#2a121a"); b.rect(-1860, y + 2, 2120, 12, "#c89a90");
  for (const [x, w, h, c] of [[-1660, 150, 74, "#7fa0b8"], [-1440, 76, 40, "#d8c070"], [-1270, 210, 108, "#b8c4c8"], [-1010, 56, 30, "#c86a5a"], [-900, 34, 20, "#7fa0b8"], [-90, 120, 60, "#d8c070"], [80, 190, 96, "#8aa88a"]] as const) {
    b.form("#2a121a", `M${-w / 2 - 5} ${-h - 5}H${w / 2 + 5}C${w / 2} ${-h * 0.2} ${w * 0.3} 0 ${w * 0.2} 2H${-w * 0.2}C${-w * 0.3} 0 ${-w / 2} ${-h * 0.2} ${-w / 2 - 5} ${-h - 5}Z`, x, y, 1);
    b.form(b.across(-w / 2, w / 2, c, "#4a3440"), `M${-w / 2} ${-h}H${w / 2}C${w / 2 - 4} ${-h * 0.24} ${w * 0.28} -3 ${w * 0.18} -3H${-w * 0.18}C${-w * 0.28} -3 ${-w / 2 + 4} ${-h * 0.24} ${-w / 2} ${-h}Z`, x, y, 1);
  }
}

/** The range: enamel, its doors, its rail with a cloth on it, the ring that burns. */
function range(b: Brush, pen: Pen): void {
  const { x0, x1, top } = RANGE;
  b.round(x0 - 8, top - 8, x1 - x0 + 16, FLOOR - top + 8, 10, "#1c0c14");
  b.round(x0, top, x1 - x0, FLOOR - top - 14, 8, b.shade(top, FLOOR, "#e8ddd4", "#b8a8a4", "#7a6a6c"));
  b.rect(x0, top, x1 - x0, 14, "#3a2630"); b.rect(x0, top + 14, x1 - x0, 3, "#ffffff80");
  for (const [x, w] of [[x0 + 26, 208], [x0 + 260, 208], [x0 + 494, 208]] as const) { b.round(x, top + 74, w, 108, 10, "#2a1a22"); b.round(x + 5, top + 79, w - 10, 98, 8, b.shade(top + 79, top + 177, "#d8ccc6", "#9a8a8a")); b.round(x + 20, top + 91, w - 40, 11, 5, "#5a484e"); }
  for (let k = 0; k < 7; k++) { const x = x0 + 70 + k * 98; b.oval(x, top + 44, 17, 17, "#2a1a22"); b.oval(x, top + 43, 13, 13, k === 3 ? "#e85a3c" : "#6a585e"); b.rect(x - 2, top + 31, 4, 13, "#f4ecea"); }
  // The flame, all round under the pot.
  for (const [n, r, h, c] of [[15, POT.half + 4, 40, "#2f6af0"], [15, POT.half - 4, 30, "#58b0ff"], [13, POT.half - 14, 18, "#dff6ff"]] as const) {
    pen.fillStyle = c; pen.beginPath();
    for (let k = 0; k < n; k++) { const x = POT.x - r + (k / (n - 1)) * r * 2, tall = h * (0.7 + 0.5 * Math.abs(Math.sin(k * 2.3))), lean = (x - POT.x) * 0.06; pen.moveTo(x - 11, top); pen.quadraticCurveTo(x - 9, top - tall * 0.5, x + lean, top - tall); pen.quadraticCurveTo(x + 9, top - tall * 0.5, x + 11, top); pen.closePath(); }
    pen.fill();
  }
  for (const dx of [-150, -50, 50, 150]) b.rect(POT.x + dx - 7, POT.foot - 2, 14, 20, "#1c0c14");
}
/** The pot on its side, its mouth to the left, and what is left of the porridge in it and before it. */
function pot(b: Brush, pen: Pen): void {
  const { x, foot, half, tall } = POT, y = foot - half + 26, l = x - tall * 0.62, r = x + tall * 0.6, ink = "#1c0c14", green = "#b4d848";
  b.round(l, y - half - 7, r - l + 8, half * 2 + 14, 30, ink); b.round(l, y - half, r - l, half * 2, 26, b.shade(y - half, y + half, "#f0a874", "#c87850", "#7a3c28", "#4c2220"));
  for (const dx of [40, 178]) b.rect(l + dx, y - half + 2, 7, half * 2 - 4, "#5a2c2060");
  b.oval(l, y, 54, half + 13, ink); b.oval(l, y, 47, half + 6, b.shade(y - half, y + half, "#ffd0a0", "#c87850", "#8a4a30")); b.oval(l + 3, y, 37, half - 6, "#2c1218");
  b.form(green, `M-24 ${half - 40}C-10 ${half - 62} 18 ${half - 60} 30 ${half - 44}C26 ${half - 18} 8 ${half - 6} -4 ${half - 8}Z`, l + 3, y, 1);
  // The board that kept it in, and one of its bricks, on the floor; the other went further.
  b.form(ink, "M-6 -8L330 -22L334 6L-2 18Z", l - 270, FLOOR - 8, 1); b.form("#c08850", "M2 -2L324 -15L327 1L4 11Z", l - 270, FLOOR - 8, 1); b.round(l - 150, FLOOR - 62, 112, 40, 5, ink); b.round(l - 145, FLOOR - 57, 102, 30, 3, "#dc7c5c");
  // Out of it over the enamel, in long runs, and a pool.
  pen.fillStyle = "#1c2c14"; pen.beginPath(); pen.ellipse(l - 26, foot + 16, 118, 17, 0, 0, TAU); pen.fill(); pen.fillStyle = green; pen.beginPath(); pen.ellipse(l - 26, foot + 13, 111, 13, 0, 0, TAU); pen.fill();
  for (const [dx, w, long] of [[-96, 13, 70], [-48, 18, 138], [2, 12, 54], [44, 15, 92]] as const) { b.round(l - 26 + dx - w - 4, foot + 14, w * 2 + 8, long + 8, w + 4, "#1c2c14"); b.round(l - 26 + dx - w, foot + 10, w * 2, long + 6, w, green); b.stroke("#f0ffa8", 5, [l - 32 + dx, foot + 24], [l - 32 + dx, foot + long - 10]); }
  // Small round paws, away to the right, fainter with every step.
  for (let k = 0; k < 11; k++) { const px = l + 96 + k * 47, py = RANGE.top + (k % 2 ? 40 : 66) + k * 4, seen = Math.round(235 - k * 17).toString(16).padStart(2, "0"); b.oval(px, py, 13, 11, `${green}${seen}`); for (const [dx, dy] of [[-13, -13], [-4, -18], [7, -18], [16, -12]] as const) b.oval(px + dx, py + dy, 5, 5.4, `${green}${seen}`); }
}

/** The table of the party: a cloth with its hem in points, a cake, the hats, and at its end the steel bottle and what hangs on it. */
const PARTY = { x: 800, top: 520, half: 330 } as const, BOTTLE = { x: 1040, y: 330 } as const;
function table(b: Brush, pen: Pen, random: () => number): void {
  const { x, top, half } = PARTY, ink = "#1c0c14";
  for (const dx of [-half + 40, half - 40]) b.rect(x + dx - 9, top, 18, FLOOR - top, ink);
  const hem = Array.from({ length: 12 }, (_, k): readonly [number, number][] => { const at = x + half - (k * half) / 6; return [[at, top + 96], [at - half / 12, top + 132]]; }).flat();
  b.shape(ink, [x - half - 8, top - 6], [x + half + 8, top - 6], [x + half + 6, top + 100], ...hem.map(([hx, hy]): readonly [number, number] => [hx, hy + 8]), [x - half - 6, top + 100]);
  b.shape(b.shade(top, top + 130, "#ffe9c8", "#f0b888", "#b8705c"), [x - half, top], [x + half, top], [x + half, top + 94], ...hem, [x - half, top + 94]);
  for (let k = 0; k < 22; k++) disc(pen, x - half + 20 + random() * (half * 2 - 40), top + 16 + random() * 74, 6, ["#e85a6c", "#58a8d8", "#f0c040"][k % 3]!);
  // Two tiers of it left, a slice gone, and a candle bent down by the heat.
  b.round(x - 210, top - 66, 176, 66, 9, ink); b.round(x - 204, top - 60, 164, 57, 6, "#fff2e4"); b.rect(x - 204, top - 38, 164, 13, "#e8788a"); b.round(x - 176, top - 122, 108, 60, 8, ink); b.round(x - 170, top - 116, 96, 52, 5, "#fff2e4"); b.rect(x - 170, top - 96, 96, 11, "#e8788a");
  b.shape("#7a3c2c", [x - 84, top - 60], [x - 40, top - 60], [x - 40, top - 4], [x - 62, top - 4]); for (let k = 0; k < 4; k++) b.oval(x - 158 + k * 24, top - 119, 10, 8, "#fff");
  for (let k = 0; k < 9; k++) { const cx = x - 164 + k * 10.5; b.rect(cx, top - 146 - (k % 3) * 4, 4, 26, k % 2 ? "#58a8d8" : "#e85a6c"); }
  // Hats, one on its side; plates; a fork stood in the cloth with rubber on it.
  for (const [hx, turn, c] of [[x - 286, 0, "#58a8d8"], [x + 34, 1.35, "#e85a6c"], [x + 116, 0, "#f0c040"]] as const) placed(pen, hx, top - (turn > 1 ? 20 : 0), turn, 1, () => { b.shape(ink, [-33, 4], [33, 4], [0, -84]); b.shape(c, [-25, -2], [25, -2], [0, -72]); disc(pen, 0, -80, 10, "#fff2e4"); for (let k = 0; k < 3; k++) disc(pen, (k - 1) * 11, -16 - (k % 2) * 18, 4, "#ffffffb0"); });
}
/** A balloon by its middle: `long` of it, its neck where it is tied. */
function balloon(b: Brush, x: number, y: number, r: number, long: number, turn: number, pen: Pen, color: string): void {
  placed(pen, x, y, turn, 1, () => { b.oval(0, 0, r + 4, long + 4, "#1c0c14"); b.oval(0, 0, r, long, color); b.oval(-r * 0.36, -long * 0.42, r * 0.2, long * 0.24, "#ffffffa0"); });
}
/** The steel bottle on its foot, its gauge, and what is on its spout: four legs and a body blown, the neck and the head still limp. */
function bottle(b: Brush, pen: Pen): void {
  const { x, y } = BOTTLE, ink = "#1c0c14";
  b.round(x - 52, y, 104, FLOOR - y - 4, 44, ink); b.round(x - 45, y + 7, 90, FLOOR - y - 14, 38, b.across(x - 45, x + 45, "#5c7a94", "#c8e0ec", "#7896ac", "#3c5468")); b.rect(x - 45, y + 96, 90, 34, "#f0c040"); b.rect(x - 45, y + 136, 90, 8, ink);
  b.rect(x - 13, y - 36, 26, 42, ink); b.rect(x - 7, y - 32, 14, 38, "#d8a850"); disc(pen, x + 34, y - 26, 21, ink); disc(pen, x + 34, y - 26, 16, "#fff2e4"); b.stroke("#e85a6c", 3.4, [x + 34, y - 26], [x + 44, y - 35]); b.stroke(ink, 12, [x - 6, y - 26], [x - 56, y - 30]); b.stroke("#d8a850", 6, [x - 6, y - 26], [x - 58, y - 30]);
}
/** The animal on the spout, by its tail at 0,0. */
function animal(b: Brush, pen: Pen): void {
  const c = "#f57a18", d = "#d8500f";
  for (const [x, y, r, long, a, color] of [[-98, 62, 12, 42, 0.12, d], [-190, 62, 12, 42, -0.14, d], [-74, 66, 13, 45, -0.1, c], [-168, 66, 13, 45, 0.12, c], [-122, 6, 31, 88, Math.PI / 2, c], [-16, -8, 10, 26, 1.1, d]] as const) balloon(b, x, y, r, long, a, pen, color);
  // Its neck and its head have not been reached yet.
  b.form("#1c0c14", "M-206 -6C-226 6 -232 40 -226 74C-222 98 -236 112 -252 106C-266 100 -262 82 -250 84C-246 60 -252 22 -232 -12Z", 0, 0, 1); b.form(d, "M-208 -1C-222 10 -227 42 -221 74C-219 92 -236 104 -248 100C-256 96 -254 90 -245 90C-240 60 -246 26 -228 -6Z", 0, 0, 1);
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.kitchen), random = randomSource(157);
  tiles(b, pen, random);
  pans(b, pen);
  bowls(b);
  // The hood over the range, black with years of it.
  b.shape("#1c0c14", [RANGE.x0 + 90, -10], [RANGE.x1 - 90, -10], [RANGE.x1 + 34, 92], [RANGE.x0 - 34, 92]);
  b.shape(b.shade(0, 90, "#5a444c", "#8a747a"), [RANGE.x0 + 98, -10], [RANGE.x1 - 98, -10], [RANGE.x1 + 20, 84], [RANGE.x0 - 20, 84]);
  dusk(pen, "28 11 20", { x: POT.x, y: 366, w: 400, h: 290 }, { top: 0.5, low: 0.38, side: 0.13, most: 0.89 });
  b.glow(POT.x, 366, 470, 310, `${light}34`);
  range(b, pen);
  b.form(b.shade(RANGE.top + 20, FLOOR, "#1c0c1420", "#1c0c14a0"), `M${RANGE.x0} ${RANGE.top + 20}H${RANGE.x1}V${FLOOR}H${RANGE.x0}Z`, 0, 0, 1);
  pot(b, pen);
  b.rect(-1920, 620, 3840, 88, b.shade(620, FLOOR, `${deep}00`, `${deep}90`));
}

export const kitchen: Room = {
  wall,
  tints: { tile: "#a87a80", gap: "#1c0c14", lamp: light, gas: "#4a9aff" },
  // Quarry tiles, laid square, greasy.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec2 at = pos / vec2(.78,.74), cell = fract(at)-.5;
    float own = fract(sin(dot(floor(at),vec2(12.99,78.2)))*437.5), seam = min(line(cell.x,.014) + line(cell.y,.024), 1.);
    vec3 color = mix(tile*(.74+.4*own), gap, .75*seam) * (.07 + .13*near);
    float from = pos.x - ${(POT.x / 100).toFixed(2)}, down = pos.y + 6.;
    color += lamp * .07 * exp(-pow(from*.3,2.)) * exp(-.42*down) + gas * .05 * exp(-pow(from*.42,2.)) * exp(-.9*down);
    color += shine(pos, vec2(.03,.08)) * .16;
    return color * (.94+.1*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  moves: [
    // The last of it, by the drop.
    { w: 20, h: 30, at: [POT.x - POT.tall * 0.62 - 74, POT.foot + 156], hold: [10, 2], does: drip({ falls: FLOOR - POT.foot - 176, every: 3.6 }), paint: (pen) => brush(pen, ROOM_INKS.kitchen).form("#b4d848", "M10 2C12 10 17 15 17 20C17 25 14 28 10 28C6 28 3 25 3 20C3 15 8 10 10 2Z", 0, 0, 1, ["#1c2c14", 4]) },
    { w: 760, h: 620, at: [POT.x, 330], color: signal, lit: true, does: shines({ seen: 0.1, by: 0.014, every: 2.8 }) },
  ],
};

/** The same kitchen, the lamp on the table of a party nobody stayed for. */
function leftovers(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.party), random = randomSource(743), { x } = PARTY;
  tiles(b, pen, random);
  pans(b, pen);
  bowls(b);
  // Flags across it on a string, some of them down.
  b.stroke("#2a121a", 5, [-1920, 40], [-900, 150], [100, 60], [760, 196], [1300, 70], [1920, 150]);
  for (let k = 0; k < 44; k++) { const at = -1880 + k * 86, u = [[-1920, 40], [-900, 150], [100, 60], [760, 196], [1300, 70], [1920, 150]] as const, i = u.findIndex(([ux]) => ux > at), [x0, y0] = u[Math.max(0, i - 1)]!, [x1, y1] = u[Math.max(1, i)]!, y = y0 + ((y1 - y0) * (at - x0)) / (x1 - x0); if (k % 7 !== 3) b.shape(["#e85a6c", "#58a8d8", "#f0c040", "#fff2e4"][k % 4]!, [at - 26, y], [at + 26, y + 2], [at + 2, y + 62]); }
  dusk(pen, "28 11 20", { x: x + 40, y: 400, w: 440, h: 290 }, { top: 0.44, low: 0.4, side: 0.13, most: 0.88 });
  b.glow(x, 380, 480, 320, `${light}30`);
  table(b, pen, random);
  bottle(b, pen);
  // Rubber, burst, on the floor all about.
  for (let k = 0; k < 26; k++) placed(pen, x + (random() + random() - 1) * 620, FLOOR - 6 - random() * 8, random() * TAU, 0.5 + random() * 0.6, () => b.form(["#1f63d6", "#f57a18", "#23a047", "#e85a6c"][k % 4]!, "M-20 0C-14 -10 -2 -6 6 -12C16 -10 22 0 14 6C6 4 -6 12 -20 0Z", 0, 0, 1, ["#1c0c14", 2.4]));
  b.rect(-1920, 620, 3840, 88, b.shade(620, FLOOR, `${deep}00`, `${deep}90`));
}
export const party: Room = {
  wall: leftovers,
  tints: { ...kitchen.tints, gas: "#ff9a6c" },
  floor: kitchen.floor.replaceAll((POT.x / 100).toFixed(2), (PARTY.x / 100).toFixed(2)),
  moves: [
    { w: 820, h: 640, at: [PARTY.x + 20, 380], color: signal, lit: true, does: shines({ seen: 0.1, by: 0.014, every: 3.4 }) },
    // It is still being blown up, very slowly, and lets it all out again.
    { w: 330, h: 250, at: [BOTTLE.x - 58, BOTTLE.y - 30], hold: [300, 80], does: breath({ wide: 0.03, tall: 0.05, every: 4.6 }), paint(pen) { pen.translate(300, 80); animal(brush(pen, ROOM_INKS.party), pen); } },
  ],
};
