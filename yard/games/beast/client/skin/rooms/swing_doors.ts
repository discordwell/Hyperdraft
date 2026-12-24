import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { door, light as shines } from "../moves.ts";
import { FLOOR, type Room } from "../room.ts";
import { TAU, dusk } from "./strokes.ts";

// One White Coat (2026-12-24, asked for so): the end of the block, where the office is: tall doors under a half-round window, and
// behind them it is as bright as day. Both chairs are pushed back from the desk in there, and files lie in a trail from it
// out through the doors, which have not stopped swinging. Over the files go the prints of two pairs of small paws, in ink.

const { deep, light, signal } = ROOM_INKS.swing_doors;

/** The way through, and the half-round window over it: its middle and how wide and tall it is. */
const WAY = { x: -780, w: 500, y: 286 } as const, MID = WAY.x + WAY.w / 2, FAN = { y: 262, rx: 276, ry: 226 } as const;
/** Where the office's floor meets its wall, and its desk's top. */
const BACK = 520, DESK = 446;
/** The desk's two places, by their middles. */
const PLACES = [-640, -410] as const;
/** What lies on the way from the desk to the sill, the farthest first: where, how large, how it is turned, and what it is. */
const TRAIL = [[-548, 536, 0.42, 0.3, "sheet"], [-506, 552, 0.5, -0.5, "file"], [-540, 578, 0.58, 0.9, "sheet"], [-488, 598, 0.66, 0.2, "sheet"], [-524, 630, 0.8, -0.35, "file"], [-462, 656, 0.86, 0.7, "sheet"], [-506, 688, 1, 0.15, "sheet"]] as const;

/** One leaf, flat, its hinges at its left. */
const LEAF = { w: WAY.w / 2, h: FLOOR - WAY.y } as const, OPEN = [1.16, 0.92] as const;
function leaf(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.swing_doors), { w, h } = LEAF;
  b.rect(0, 0, w, h, b.across(0, w, "#5a2b56", "#7d3f70", "#94507c"));
  b.rect(0, 0, w, 6, "#d996a8");
  b.rect(w - 8, 0, 8, h, "#ffd9cc");
  b.rect(24, 34, w - 56, 150, "#4a2148");
  b.rect(32, 42, w - 72, 134, b.across(32, w - 40, "#ffc6b8", "#fff4ec"));
  for (const x of [32 + (w - 72) / 3, 32 + (2 * (w - 72)) / 3]) b.rect(x - 3, 42, 6, 134, "#4a2148");
  b.round(w - 48, 212, 20, 74, 8, b.across(w - 48, w - 28, "#fff0c8", "#c98f4a"));
  // The plate for trolleys, and what trolleys have done to it.
  b.rect(8, h - 108, w - 22, 92, b.shade(h - 108, h - 16, "#ffe4b8", "#c08a54", "#74492f"));
  for (const [x, y, r] of [[52, h - 74, 46], [110, h - 50, 62], [30, h - 38, 70]] as const) b.stroke("#6b3f2c90", 3, [x, y], [x + r, y - 5]);
}

/** The office, as much of it as one sees from the block. */
function office(b: Brush, pen: Pen): void {
  const { x, w, y } = WAY;
  b.rect(x, y, w, FLOOR - y, b.shade(y, BACK, "#fffdf8", "#ffe9df", "#ffd3c6"));
  // Its floor, as polished as nothing else down here.
  b.rect(x, BACK, w, FLOOR - BACK, b.shade(BACK, FLOOR, "#e9a99f", "#ffd9cb", "#fff0e6"));
  // Pigeonholes over the desk, a shelf of files.
  for (let k = 0; k < 12; k++) { const at = x + 30 + k * 38; b.rect(at, y + 14, 31, 56, "#e8a79c"); b.rect(at + 4, y + 30 + ((k * 7) % 12), 23, 40 - ((k * 7) % 12), k % 3 === 0 ? "#fff8ee" : "#ffdccb"); }
  // The desk: a lamp, two mugs, two lots of work left as it was, and two dark places for knees with nothing in them.
  b.rect(x + 16, DESK + 14, w - 32, BACK - DESK + 6, "#b5615f");
  for (const at of PLACES) b.rect(at - 58, DESK + 14, 116, BACK - DESK + 6, "#6f2f48");
  b.rect(x + 8, DESK, w - 16, 18, b.shade(DESK, DESK + 18, "#c97a6a", "#7d3a46"));
  const [one, two] = PLACES;
  b.stroke("#7d3a56", 6, [one - 66, DESK], [one - 74, DESK - 46], [one - 34, DESK - 78]);
  b.form("#7d3a56", "M-34 12C-30 -14 -12 -26 0 -26C12 -26 30 -14 34 12Z", one - 24, DESK - 72, 1);
  b.round(one + 42, DESK - 27, 22, 27, 4, "#a34a5c");
  for (let k = 0; k < 7; k++) b.rect(two + 24 - (k % 3) * 5, DESK - 13 - k * 12, 74, 10, k % 2 === 0 ? "#c97a7a" : "#a34a5c");
  b.round(two - 66, DESK - 22, 22, 22, 4, "#7d3a56");
  for (const at of PLACES) b.shape("#fffdf8", [at - 34, DESK], [at + 30, DESK], [at + 38, DESK - 8], [at - 26, DESK - 8]);
  for (const [at, y, size, a, what] of TRAIL) paper(b, pen, at, y, size, a, what);
  paws(b);
  chair(b, pen, one + 14, 618, -0.05, 1);
  chair(b, pen, two + 22, 640, 0.07, -1);
}

/** A sheet of paper or an open file on a floor, seen aslant. */
function paper(b: Brush, pen: Pen, x: number, y: number, size: number, a: number, what: "sheet" | "file"): void {
  pen.save();
  pen.translate(x, y);
  pen.scale(size, size * 0.42);
  pen.rotate(a);
  if (what === "file") { b.rect(-68, -36, 136, 84, "#8a3f4a70"); b.rect(-66, -44, 132, 84, "#e0a050"); b.rect(20, -52, 40, 12, "#e0a050"); b.rect(-56, -36, 54, 70, "#fffdf8"); b.rect(4, -36, 54, 70, "#fff4ea"); b.rect(-3, -44, 4, 84, "#a86a38"); }
  else { b.rect(-28, -34, 62, 80, "#8a3f4a70"); b.rect(-32, -42, 62, 80, "#fffdf8"); }
  for (const [x0, w] of what === "file" ? [[-50, 40], [10, 40]] as const : [[-24, 46]] as const) for (let k = 0; k < 5; k++) b.rect(x0, -28 + k * 13, w - (k % 2) * 12, 5, "#c98a8a");
  pen.restore();
}

/** Two pairs of paws side by side, out of the office: a round pad each and four toes, smaller the further in. */
function paws(b: Brush): void {
  const ink = "#4a1c4a";
  for (const [from, to, late] of [[-560, -590, 0], [-512, -430, 0.5]] as const) for (let k = 0; k < 7; k++) {
    const u = (k + late) / 7, y = 540 + 156 * u ** 1.25, size = 0.34 + 0.6 * u, x = from + (to - from) * u + (k % 2 === 0 ? -13 : 13) * size;
    b.oval(x, y, 11 * size, 6 * size, ink);
    for (const [dx, dy] of [[-12, 5], [-5, 9], [4, 9.5], [11, 6]] as const) b.oval(x + dx * size, y + dy * size, 4.2 * size, 2.8 * size, ink);
  }
}

/** A chair on five castors, its back to the desk's side of the room and turned a little away, by its foot. */
function chair(b: Brush, pen: Pen, x: number, y: number, lean: number, to: 1 | -1): void {
  pen.save();
  pen.translate(x, y);
  b.oval(0, 4, 66, 10, "#8a3f4a80");
  for (const [u, v] of [[-56, -2], [-30, 8], [6, 11], [40, 6], [58, -5]] as const) { b.stroke("#3d1c3e", 8, [0, -24], [u, v - 9]); b.oval(u, v - 3, 7, 7, "#2a1430"); }
  b.rect(-6, -64, 12, 44, "#7a4a70");
  pen.rotate(lean);
  // The back first, then the seat: it stands with its side to us.
  b.form(b.across(-46, 46, "#5a2b56", "#8a4a78", "#54284f"), `M${-to * 52} -176C${-to * 56} -192 ${to * 26} -196 ${to * 32} -180L${to * 26} -104C${to * 24} -94 ${-to * 42} -90 ${-to * 46} -100Z`, 0, 0, 1);
  b.stroke("#3d1c3e", 10, [-to * 20, -100], [-to * 26, -74]);
  b.form(b.shade(-88, -58, "#a35f8c", "#5a2b56"), "M-58 -80C-54 -92 54 -92 60 -78L54 -62C30 -54 -30 -54 -54 -62Z", 0, 0, 1);
  b.stroke("#d996a8", 3, [-to * 46, -180], [-to * 6, -187], [to * 24, -181]);
  pen.restore();
}

/** The half-round window: panes like a fan's ribs. */
function fan(b: Brush, pen: Pen): void {
  const half = (grow: number): void => { pen.beginPath(); pen.ellipse(MID, FAN.y, FAN.rx + grow, FAN.ry + grow, 0, Math.PI, TAU); pen.closePath(); };
  half(34);
  pen.fillStyle = b.shade(FAN.y - FAN.ry - 34, FAN.y, "#c08aa6", "#7d4a74");
  pen.fill();
  half(12);
  pen.fillStyle = "#3d1c3e";
  pen.fill();
  half(0);
  const sky = pen.createRadialGradient(MID, FAN.y, 20, MID, FAN.y, FAN.rx);
  for (const [at, c] of [[0, "#ffffff"], [0.55, "#fff0e6"], [1, "#ffc4b6"]] as const) sky.addColorStop(at, c);
  pen.fillStyle = sky;
  pen.fill();
  pen.strokeStyle = "#54284f";
  pen.lineWidth = 11;
  pen.beginPath();
  for (let k = 1; k < 7; k++) { const a = Math.PI + (k / 7) * Math.PI; pen.moveTo(MID + Math.cos(a) * 78, FAN.y + Math.sin(a) * 66); pen.lineTo(MID + Math.cos(a) * FAN.rx, FAN.y + Math.sin(a) * FAN.ry); }
  pen.moveTo(MID - 78, FAN.y);
  pen.ellipse(MID, FAN.y, 78, 66, 0, Math.PI, TAU);
  pen.stroke();
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.swing_doors), random = randomSource(29);
  // Plaster painted plum over panels, a rail at the height of a chair's back all the way along, rubbed bare by chairs.
  b.rect(-1920, 0, 3840, 1080, b.shade(0, FLOOR, "#7b4a76", "#6a3c68", "#43203f"));
  b.rect(-1920, 0, 3840, 46, b.shade(0, 46, "#3a1b3a", "#8d5b86"));
  for (let x = MID - 1590; x < 1920; x += 318) {
    if (Math.abs(x + 159 - MID) < 320) continue;
    b.rect(x + 20, 86, 278, 366, "#40203f70");
    b.rect(x + 26, 92, 272, 360, b.shade(92, 452, "#6f4169", "#7f4d78"));
    b.rect(x + 26, 446, 272, 6, "#c08aa666");
    b.rect(x + 20, 528, 278, 160, "#40203f70");
    b.rect(x + 26, 534, 272, 154, "#5f3459");
  }
  b.rect(-1920, 478, 3840, 30, b.shade(478, 508, "#d8a6b4", "#8a5470", "#4a2446"));
  pen.fillStyle = "#e9c4c066";
  for (let k = 0; k < 60; k++) pen.fillRect(-1920 + random() * 3840, 484 + random() * 16, 40 + random() * 130, 3);
  dusk(pen, "27 13 34", { x: MID, y: 320, w: 470, h: 400 }, { top: 0.34, low: 0.44, side: 0.26, most: 0.86 });
  b.glow(MID, 300, 760, 520, `${signal}58`);
  b.rect(-1920, 610, 3840, 110, b.shade(610, FLOOR, `${deep}00`, `${deep}90`));
  // The door's surround, the office in it, the window over it.
  b.rect(WAY.x - 40, FAN.y, WAY.w + 80, FLOOR - FAN.y, b.across(WAY.x - 40, WAY.x + WAY.w + 40, "#c490a8", "#7d4a74", "#c490a8"));
  b.rect(WAY.x - 14, FAN.y + 10, WAY.w + 28, FLOOR - FAN.y, "#3d1c3e");
  office(b, pen);
  fan(b, pen);
  b.rect(WAY.x - 48, FAN.y - 6, WAY.w + 96, 32, b.shade(FAN.y - 6, FAN.y + 26, "#f0c4c4", "#9a6486", "#54284f"));
  b.glow(MID, 230, 420, 330, `${light}30`);
}

/** The files before the doors, out of the office and away: across, toward us, how turned. */
const FELL = [[-4.75, -5.45, 0.4], [-3.9, -5.0, -0.5], [-2.7, -5.2, 0.9], [-1.3, -4.8, 0.2], [0.4, -5.05, -0.8]] as const;

export const swing_doors: Room = {
  wall,
  tints: { tile: "#7a4f78", joint: "#1c0f24", lamp: "#ffd6c8", sheet: "#fff4ea" },
  // Long boards of lino. The door's light lies out over it as wide as the doors let it, and the trail goes on in it and off
  // to the right.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec3 color = tile * (.06 + .13*near);
    color *= .9 + .12*sin(pos.x*2.1+sin(pos.y*1.7))*sin(pos.y*1.3);
    color = mix(color, joint*.3, .7*line(fract(pos.x/2.4+.2)-.5,.004));
    float down = pos.y + 6., across = (pos.x + ${(-MID / 100).toFixed(2)}) / (2.5 + .62*down);
    float swing = .06*sin(clock*1.366);
    float way = (1. - smoothstep(.84 + swing, 1.02 + swing, abs(across))) * exp(-.24*down);
    float fold = 1. - .35*smoothstep(.02,.0,abs(abs(across)-.5));
    float paper = 0.;
    vec3 fell[${FELL.length}];
    ${FELL.map(([x, y, a], k) => `fell[${k}] = vec3(${x.toFixed(2)},${y.toFixed(2)},${a.toFixed(2)});`).join(" ")}
    for (int k = 0; k < ${FELL.length}; k++) { vec2 off = pos - fell[k].xy, t = abs(vec2(off.x*cos(fell[k].z)+off.y*sin(fell[k].z), off.y*cos(fell[k].z)-off.x*sin(fell[k].z))); vec2 e = fwidth(off) + .004; paper = max(paper, (1.-smoothstep(.3-e.x,.3,t.x)) * (1.-smoothstep(.4-e.y,.4,t.y))); }
    color += lamp * way * .34 * fold;
    color = mix(color, sheet*(.1 + .34*way), paper);
    color += shine(pos, vec2(.006,.035)) * (.12 + .16*near);
    return color * (.94+.12*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  moves: [
    // Thrown open toward us, past the way itself so that one sees in; each swings at its own pace and never quite stops. The right one less far: seen from where one stands it would be a line.
    { w: LEAF.w, h: LEAF.h, at: [WAY.x, WAY.y], hold: [LEAF.w, 0], does: door({ open: OPEN[0], by: 0.1, every: 4.6 }), paint(pen) { pen.translate(LEAF.w, 0); pen.scale(-1, 1); leaf(pen); } },
    { w: LEAF.w, h: LEAF.h, at: [WAY.x + WAY.w, WAY.y], hold: [0, 0], does: door({ open: OPEN[1], by: 0.1, every: 5.3, late: 0.14 }), paint: leaf },
    { w: 1120, h: 860, at: [MID, 300], color: signal, lit: true, does: shines({ seen: 0.13, by: 0.015, every: 4.6 }) },
  ],
};
