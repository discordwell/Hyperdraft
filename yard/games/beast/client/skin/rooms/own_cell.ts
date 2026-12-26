import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { light as shines, twitch, type Part } from "../moves.ts";
import { FLOOR, type Room } from "../room.ts";
import { TAU, dusk } from "./strokes.ts";

// Behind the Shields (2026-12-23): his own cell, at night. It has a bed that was never made for him and gave way in the middle, and
// no view; so he has drawn himself one in pink marker, from wall to wall, with a gate in it. The moon comes in by the window
// at our backs and lies on the gate, at the far end from his bed (asked for, 2026-12-23: on the right). In the light stand
// the shadows of two tall shields (2026-12-24, asked for so), or those of three houses on their legs: the New Neighbours.

const { deep, light } = ROOM_INKS.own_cell;
const PINK = "#ff4fb2", FAR = "#c9489c";

/** The window's light on the wall: where its top left pane's corner lies, and how far a pane goes across and down. */
const MOON = { x: 1080, y: 158, across: [122, -17], down: [30, 178] } as const, PANES = [3, 2] as const;
/** The gate he drew, under the counters and over the last figure's number, its foot on the drawn hill; and his bed, behind the cage. */
const GATE = { x: 1318, y: 458 } as const, BED = { x0: -800, x1: -330, y: 508 } as const;

type Way = readonly (readonly [number, number])[];
/** Lines by one marker, all in one stroke of the pen. */
function drawn(pen: Pen, color: string, width: number, lines: readonly Way[]): void {
  pen.strokeStyle = color;
  pen.lineWidth = width;
  pen.lineCap = pen.lineJoin = "round";
  pen.beginPath();
  for (const line of lines) line.forEach(([x, y], k) => (k === 0 ? pen.moveTo(x, y) : pen.lineTo(x, y)));
  pen.stroke();
}
/** As a hand draws it that has never held anything so small: round the shape and a little past where it began. */
const loop = (x: number, y: number, rx: number, ry: number, turns = 1.06, from = 0): Way => Array.from({ length: Math.ceil(26 * turns) + 1 }, (_, k) => { const a = from + (k / 26) * TAU, r = 1 + 0.05 * Math.sin(a * 3 + x) + 0.03 * Math.sin(a * 5 + y); return [x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r] as const; });
const hill = (x: number): number => 452 + 34 * Math.sin(x / 310 + 2.3) + 14 * Math.sin(x / 131);

/** What he has drawn: hills, trees like sweets on sticks, a house with smoke, a kite, clouds, birds; a road through all of it to the gate. */
function view(pen: Pen): void {
  const lines: Way[] = [Array.from({ length: 129 }, (_, k) => { const x = -1920 + k * 30; return [x, hill(x)] as const; })];
  for (const [x, size] of [[-1720, 1], [-1120, 0.8], [-430, 1.05], [250, 0.8], [960, 1], [1760, 0.95]] as const) {
    const y = hill(x);
    lines.push([[x - 7 * size, y], [x - 5 * size, y - 86 * size]], [[x + 9 * size, y], [x + 6 * size, y - 86 * size]], loop(x, y - 140 * size, 62 * size, 58 * size, 1.05, 1), Array.from({ length: 34 }, (_, k) => { const a = k * 0.42, r = (4 + k * 1.25) * size; return [x + Math.cos(a) * r, y - 140 * size + Math.sin(a) * r] as const; }));
  }
  const h = hill(640);
  lines.push([[560, h], [558, h - 104], [724, h - 100], [722, h]], [[534, h - 96], [642, h - 178], [750, h - 92]], [[616, h], [618, h - 58], [660, h - 58], [660, h]], [[690, h - 134], [690, h - 176], [710, h - 176], [710, h - 118]], ...[0, 1, 2].map((k) => loop(712 + k * 22, h - 206 - k * 34, 15 + k * 5, 11 + k * 4, 0.96, 2)));
  for (const [x, y, k] of [[-1420, 120, 1.1], [-60, 84, 0.9], [944, 92, 1.1], [1830, 90, 1]] as const) lines.push(Array.from({ length: 41 }, (_, i) => { const a = (i / 40) * TAU, r = 1 + 0.2 * Math.abs(Math.sin(a * 2.5)); return [x + Math.cos(a) * 92 * k * r, y + Math.sin(a) * 36 * k * r] as const; }));
  for (const [x, y] of [[-1230, 220], [-1160, 190], [80, 190], [160, 222], [226, 184], [-700, 170], [-630, 140]] as const) lines.push([[x - 26, y - 4], [x - 14, y - 16], [x, y], [x + 14, y - 17], [x + 28, y - 6]]);
  // A kite, its string down to nobody.
  lines.push([[-1000, 96], [-958, 150], [-992, 216], [-1036, 152], [-1000, 96], [-992, 216]], [[-1036, 152], [-958, 150]], Array.from({ length: 16 }, (_, k) => [-992 + 16 * Math.sin(k * 0.9) + k * 3, 216 + k * 15] as const));
  for (let x = -1880; x < 1900; x += 74) { if (Math.abs(x - GATE.x) < 190) continue; const y = hill(x) + 34 + 40 * Math.abs(Math.sin(x)); lines.push([[x, y + 30], [x + 2, y]], loop(x + 2, y - 9, 8, 8, 1), [[x - 12, y + 10], [x, y + 25], [x + 13, y + 7]]); }
  drawn(pen, FAR, 7, lines);
}

/** The gate, and the road out of it: the one place he has gone over again and again. */
function gate(pen: Pen): void {
  const { x, y } = GATE, lines: Way[] = [];
  for (const s of [-1, 1]) lines.push([[x + s * 96, y + 6], [x + s * 94, y - 236]], [[x + s * 124, y + 4], [x + s * 122, y - 232]], [[x + s * 92, y - 238], [x + s * 126, y - 234]], loop(x + s * 108, y - 256, 17, 17));
  // Its leaves stand open, away from us; the road goes on between them and over the hill.
  for (const s of [-1, 1]) { lines.push([[x + s * 92, y - 206], [x + s * 50, y - 176], [x + s * 50, y - 34], [x + s * 92, y - 14]]); for (let k = 1; k < 4; k++) lines.push([[x + s * (92 - k * 10.5), y - 206 + k * 7], [x + s * (92 - k * 10.5), y - 14 - k * 5]]); }
  lines.push([[x - 84, y + 40], [x - 44, y - 20], [x - 16, y - 66], [x + 14, y - 96]], [[x + 96, y + 40], [x + 60, y - 16], [x + 32, y - 62], [x + 26, y - 96]]);
  // The sun, half up behind the hill the road goes over, and its rays.
  lines.push(Array.from({ length: 15 }, (_, k) => { const a = Math.PI + (k / 14) * Math.PI; return [x + 20 + Math.cos(a) * 34, y - 98 + Math.sin(a) * 34] as const; }), ...[0, 1, 2, 3, 4].map((k): Way => { const a = Math.PI * (1.12 + k * 0.19); return [[x + 20 + Math.cos(a) * 48, y - 98 + Math.sin(a) * 48], [x + 20 + Math.cos(a) * (74 + (k % 2) * 12), y - 98 + Math.sin(a) * (74 + (k % 2) * 12)]]; }));
  drawn(pen, "#8a2070", 14, lines);
  drawn(pen, PINK, 10, lines);
}

/** His bed: on two chains, made for a man; and he is not one. The blanket lies on it. */
function bed(b: Brush): void {
  const { x0, x1, y } = BED, mid = (x0 + x1) / 2 + 14;
  for (const x of [x0 + 14, x1 - 14]) for (let k = 0; k < 7; k++) b.stroke(k % 2 === 0 ? "#9db6c4" : "#5c7a8c", 6, [x, 330 + k * 25 + 4], [x, 330 + k * 25 + 20]);
  for (const x of [x0 + 14, x1 - 14]) b.round(x - 13, 314, 26, 20, 4, "#7f9aaa");
  b.form("#060e18b0", `M${x0} ${y + 26}L${mid} ${y + 176}L${x1} ${y + 26}V${FLOOR}H${x0}Z`, 0, 0, 1);
  // The frame, broken in the middle; the mattress folded into it with the shape of him.
  b.stroke("#1a2c3c", 26, [x0, y + 14], [mid - 12, y + 150]);
  b.stroke("#1a2c3c", 26, [mid + 14, y + 156], [x1, y + 14]);
  b.stroke("#8fabba", 8, [x0, y + 8], [mid - 14, y + 142]);
  b.stroke("#8fabba", 8, [mid + 16, y + 148], [x1, y + 8]);
  b.form(b.shade(y - 40, y + 140, "#d4e6f0", "#93adbe", "#4d6578"), `M${x0 - 6} ${y - 32}C${x0 + 60} ${y - 26} ${mid - 80} ${y + 92} ${mid} ${y + 96}C${mid + 80} ${y + 92} ${x1 - 60} ${y - 26} ${x1 + 6} ${y - 32}V${y + 6}C${x1 - 60} ${y + 20} ${mid + 60} ${y + 140} ${mid} ${y + 144}C${mid - 60} ${y + 140} ${x0 + 60} ${y + 20} ${x0 - 6} ${y + 6}Z`, 0, 0, 1);
  for (let k = 0; k < 6; k++) { const u = (k + 0.7) / 6.4, x = x0 + (x1 - x0) * u, d = 122 * Math.sin(Math.PI * u) ** 1.5; b.stroke("#7f9ab080", 5, [x - 4, y - 24 + d], [x + 4, y + 6 + d]); }
  b.form(b.shade(y - 70, y - 10, "#e6f4fc", "#9fb8c8"), `M${x0 + 2} ${y - 34}C${x0 - 10} ${y - 72} ${x0 + 20} ${y - 80} ${x0 + 56} ${y - 62}C${x0 + 92} ${y - 52} ${x0 + 116} ${y - 28} ${x0 + 104} ${y + 6}C${x0 + 70} ${y + 4} ${x0 + 30} ${y - 18} ${x0 + 2} ${y - 34}Z`, 0, 0, 1);
  // The blanket, thrown back to the foot of it, one side over the edge.
  b.form(b.shade(y - 40, y + 190, "#c876a8", "#a03f82", "#4e1d50"), `M${mid - 78} ${y + 62}C${mid - 20} ${y + 96} ${mid + 60} ${y + 82} ${x1 - 70} ${y - 22}C${x1 - 40} ${y - 48} ${x1 - 10} ${y - 48} ${x1 + 10} ${y - 38}L${x1 + 16} ${y + 34}C${x1 - 40} ${y + 60} ${mid + 100} ${y + 178} ${mid + 6} ${y + 186}C${mid - 40} ${y + 180} ${mid - 84} ${y + 130} ${mid - 78} ${y + 62}Z`, 0, 0, 1);
  for (const [dx, dy] of [[-22, 92], [58, 72], [116, 12]] as const) b.form("#0000", `M${mid + dx} ${y + dy}Q${mid + dx + 22} ${y + dy + 44} ${mid + dx + 14 + dx * 0.12} ${y + dy + 90}`, 0, 0, 1, ["#e6b6d2", 8]);
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.own_cell), random = randomSource(43);
  // Blocks as long as he is, painted over so often that their edges are round.
  b.rect(-1920, 0, 3840, 1080, b.shade(0, FLOOR, "#4c6a80", "#456178", "#2c4256"));
  pen.fillStyle = "#1c2f4090";
  pen.beginPath();
  for (let row = 0, y = -20; y < FLOOR; row++, y += 118) { pen.rect(-1920, y, 3840, 5); for (let x = -1920 + (row % 2) * 150; x < 1920; x += 300) pen.rect(x, y, 5, 118); }
  pen.fill();
  pen.fillStyle = "#a9c6d626";
  pen.beginPath();
  for (let row = 0, y = -15; y < FLOOR; row++, y += 118) pen.rect(-1920, y, 3840, 4);
  pen.fill();
  for (let k = 0; k < 26; k++) b.oval(-1900 + random() * 3800, 40 + random() * 600, 20 + random() * 60, 8 + random() * 26, "#1c2f4018");
  view(pen);
  bed(b);
  dusk(pen, "12 22 38", [{ x: 1318, y: 320, w: 440, h: 270 }, { x: -580, y: 520, w: 420, h: 260, full: 0.6 }], { top: 0.4, low: 0.44, side: 0.2, most: 0.86 });
  // The moon, through two rows of three panes and what is between them.
  const { x, y, across, down } = MOON;
  for (const [grow, color] of [[7, "#cfeaff14"], [3, "#cfeaff1c"], [0, "#cfe4ff4c"]] as const) {
    pen.save();
    pen.globalCompositeOperation = "lighter";
    pen.transform(across[0] / 100, across[1] / 100, down[0] / 100, down[1] / 100, x, y);
    pen.fillStyle = color;
    pen.beginPath();
    for (let row = 0; row < PANES[1]; row++) for (let k = 0; k < PANES[0]; k++) pen.rect(k * 100 + k * 18 - grow, row * 100 + row * 9 - grow * 0.6, 100 + grow * 2, 100 + grow * 1.2);
    pen.fill();
    pen.restore();
  }
  gate(pen);
  b.rect(-1920, 610, 3840, 110, b.shade(610, FLOOR, `${deep}00`, `${deep}90`));
}

/** What stands before his window: where, how large, and its shadow. */
const SHIELD = "M44 60C42 26 60 8 78 8C96 8 114 26 112 60H120Q136 60 136 78V292H14V78Q14 60 30 60ZM36 96V128H114V96Z";
/** A house, from before: a gable with a chimney, its window lit, and a hen's legs. */
const HOUSE = "M4 112L74 24L100 57V30H122V84L146 112H128V214H22V112ZM54 132V176H98V132ZM52 214H64V262L78 284H66L58 270L48 284H34L52 262ZM92 214H104V262L118 284H106L98 270L88 284H74L92 262Z";
type Stands = readonly (readonly [x: number, y: number, size: number, late: number, shadow: string])[];

const cell = (stands: Stands): Room => ({
  wall,
  tints: { slab: "#4d6a80", joint: "#0b1420", moon: "#cfe9ff" },
  // Bare concrete falling a little toward the drain in the middle of it, its grate shut.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec3 color = slab * (.07 + .13*near);
    color *= .9 + .12*sin(pos.x*1.4+sin(pos.y*2.1))*sin(pos.y*1.6+pos.x*.4);
    vec2 to = (pos - vec2(-2.7,-4.35)) * vec2(1.,2.35);
    float d = length(to), wide = fwidth(d);
    color *= 1. - .3*exp(-d*.7);
    color = mix(color, moon*.16, smoothstep(.62-wide,.62,d) * (1.-smoothstep(.74,.74+wide,d)));
    color = mix(color, vec3(.002,.004,.008), 1.-smoothstep(.62-wide,.62,d));
    float wet = exp(-max(d-.7,0.)*1.5);
    color += shine(pos + .01*sin(pos.yx*9.), vec2(.006,.03)) * (.08 + .3*wet);
    float lid = d, bars = step(.32, fract((to.x*.9+to.y*.4)*3.6));
    float iron = max((1.-smoothstep(.62,.62+wide,lid))*bars, smoothstep(.56-wide,.56,lid)*(1.-smoothstep(.64,.64+wide,lid)));
    color = mix(color, moon*(.09+.05*near), iron);
    float over = length(vec2(pos.x - 13.2, (pos.y + 5.4)*1.3));
    color += moon * .05 * exp(-over*over*.2);
    return color * (.94+.12*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  moves: [
    // Clouds go over the moon; and those who stand there shift from one foot to the other.
    ...stands.map(([x, y, size, late, d]): Part => ({
      w: 170 * size, h: 330 * size, at: [x, y], does: twitch({ right: 9, turn: 0.012, every: 13, times: 1, about: true, late }),
      // Its slot lets the light through, and the top of a helmet is over it.
      paint(pen) { pen.scale(size, size); pen.transform(1, -0.12, 0.13, 1, 0, 14); const shadow = new Path2D(d); pen.fillStyle = "#16263af0"; pen.fill(shadow, "evenodd"); },
    })),
    { w: 560, h: 560, at: [MOON.x + 220, MOON.y + 190], color: light, lit: true, does: shines({ seen: 0.09, by: 0.05, every: 17 }) },
  ],
});

export const own_cell = cell([[1172, 392, 1, 0, SHIELD], [1432, 350, 1.06, 0.45, SHIELD]]);
export const neighbours = cell([[1148, 420, 0.86, 0, HOUSE], [1300, 372, 1.02, 0.35, HOUSE], [1456, 372, 0.84, 0.7, HOUSE]]);
