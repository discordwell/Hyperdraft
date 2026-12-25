import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { flame, light as shines, type Part } from "../moves.ts";
import { FLOOR, type Room } from "../room.ts";
import { TAU, ball, disc } from "./strokes.ts";

// The boiler room (2026-12-23): one great fire behind bars, and the bars lie across the floor in its light. Somebody has built a
// barricade before it (2026-12-24): toy blocks, a flag on a pin, and the whole of it no higher than an ankle. Asked for so (2026-12-23): nothing on a wall has a face, in any room, or
// somebody new tries to frighten it: one arched grate, the gauges at different heights along the pipes, a wheel on a pipe.

const { deep, light, signal } = ROOM_INKS.boiler;

/** The boiler's middle, across, where nothing of the fight stands before it; and its grate, with the box a patch lays over it. */
const AT = -560;
const GRATE = { x: AT - 230, y: 190, w: 460, h: 420 } as const;
const arch = (grow = 0): string => `M${AT - 200 - grow} ${586 + grow}V${410}A${200 + grow} ${200 + grow} 0 0 1 ${AT + 200 + grow} ${410}V${586 + grow}Z`;

/** Iron, and brass, from the lit side of a round thing to its dark one. */
const IRON = ["#8d5a47", "#5b3a36", "#33242a", "#1a1319"], COPPER = ["#ffcf94", "#c97a45", "#7c3b26", "#35160f"];

/** A pipe lying along the wall, or standing up on it, with a flange every so often. */
function pipe(b: Brush, x: number, y: number, long: number, thick: number, inks: readonly string[], up = false): void {
  if (up) {
    b.rect(x + 9, y, thick, long, "#12070799");
    b.rect(x, y, thick, long, b.across(x, x + thick, ...inks));
    for (let at = y + 40; at < y + long; at += 190) b.round(x - 9, at, thick + 18, 26, 6, b.across(x - 9, x + thick + 9, ...inks));
    return;
  }
  b.rect(x, y + 12, long, thick, "#12070799");
  b.rect(x, y, long, thick, b.shade(y, y + thick, inks[1]!, inks[0]!, inks[1]!, inks[2]!, inks[3]!));
  for (let at = x + 120; at < x + long; at += 330) b.round(at, y - 9, 28, thick + 18, 6, b.shade(y - 9, y + thick + 9, inks[1]!, inks[0]!, inks[2]!, inks[3]!));
}

/** A wheel that opens a pipe. */
function wheel(pen: Pen, x: number, y: number, r: number, ink = "#a8321f"): void {
  pen.lineCap = "round";
  for (const [off, color] of [[7, "#14080799"], [0, ink]] as const) {
    pen.strokeStyle = color;
    pen.lineWidth = r * 0.24;
    pen.beginPath();
    pen.arc(x + off, y + off, r, 0, TAU);
    pen.stroke();
    pen.lineWidth = r * 0.16;
    for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3 + 0.3; pen.beginPath(); pen.moveTo(x + off - Math.cos(a) * r, y + off - Math.sin(a) * r); pen.lineTo(x + off + Math.cos(a) * r, y + off + Math.sin(a) * r); pen.stroke(); }
  }
  pen.strokeStyle = "#ff8f5e90";
  pen.lineWidth = r * 0.07;
  pen.beginPath();
  pen.arc(x, y, r * 1.04, 2.2, 4.2);
  pen.stroke();
  disc(pen, x, y, r * 0.24, ball(pen, x, y, r * 0.24, "#ffc08a", "#8c2c1b"));
}

/** A gauge, its needle `turn` from straight up. */
function gauge(pen: Pen, x: number, y: number, r: number, turn: number): void {
  disc(pen, x + 6, y + 12, r * 1.18, "#0d060799");
  disc(pen, x, y, r * 1.16, ball(pen, x, y, r * 1.16, ...COPPER));
  disc(pen, x, y, r, "#3a1c12");
  disc(pen, x, y, r * 0.94, ball(pen, x, y, r * 0.94, "#fff6da", "#f4dca6", "#c99a5e"));
  for (let k = 0; k <= 10; k++) {
    const a = 2.35 + k * 0.458, near = k % 5 === 0 ? 0.62 : 0.72;
    pen.strokeStyle = k > 7 ? "#c23a1f" : "#41261a";
    pen.lineWidth = k % 5 === 0 ? 7 : 4;
    pen.beginPath();
    pen.moveTo(x + Math.cos(a) * r * near, y + Math.sin(a) * r * near);
    pen.lineTo(x + Math.cos(a) * r * 0.84, y + Math.sin(a) * r * 0.84);
    pen.stroke();
  }
  pen.save();
  pen.translate(x, y);
  pen.rotate(turn);
  pen.fillStyle = "#6b2416";
  pen.beginPath();
  pen.moveTo(-r * 0.07, r * 0.26);
  pen.lineTo(0, -r * 0.74);
  pen.lineTo(r * 0.07, r * 0.26);
  pen.fill();
  pen.restore();
  disc(pen, x, y, r * 0.11, "#b9773f");
}

/** The grate's bars and its lip, over the fire. */
function bars(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.boiler);
  b.within(new Path2D(arch()), () => {
    for (let x = AT - 171; x < AT + 200; x += 57) b.rect(x - 11, 200, 22, 400, b.across(x - 11, x + 11, "#120a0c", "#3a2422", "#120a0c"));
    for (const y of [404, 520]) b.rect(AT - 210, y, 420, 18, b.shade(y, y + 18, "#4a2a22", "#120a0c"));
  });
  pen.lineJoin = "round";
  for (const [width, color] of [[46, "#150c0f"], [34, "#4b2f2c"], [22, "#61403a"], [6, "#a8684a"]] as const) {
    pen.strokeStyle = color;
    pen.lineWidth = width;
    pen.stroke(new Path2D(arch(17)));
  }
}

function boiler(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.boiler), left = AT - 400, wide = 800;
  pipe(b, AT - 66, -40, 160, 132, IRON, true);
  b.round(left + 26, 52, wide, 690, 210, "#0d0607aa");
  b.round(left, 34, wide, 700, 210, b.across(left, left + wide, "#5a3a37", "#6d4640", "#4a3034", "#2c1f27", "#181218"));
  b.round(left + 26, 58, wide - 52, 650, 186, b.shade(58, FLOOR, "#7a5048", "#4d3134", "#33222a", "#221820"));
  // Rivets all along its edge, each with a bit of light.
  for (let k = 0; k < 44; k++) {
    const a = k * TAU / 44, x = AT + Math.sign(Math.cos(a)) * Math.min(1, Math.abs(Math.cos(a)) ** 0.62) * (wide / 2 - 13), y = 384 + Math.sign(Math.sin(a)) * Math.min(1, Math.abs(Math.sin(a)) ** 0.62) * 337;
    disc(pen, x, y, 9, "#1a1116");
    disc(pen, x - 1.5, y - 2, 6.5, ball(pen, x - 1.5, y - 2, 6.5, "#d99871", "#5b3a36"));
  }
  // A band round its shoulders, the hinges the grate hangs on and the latch that keeps it shut.
  b.rect(left + 22, 128, wide - 44, 34, b.shade(128, 162, "#8a5b4e", "#4d3134", "#2a1b20"));
  for (let x = left + 52; x < left + wide - 30; x += 63) { disc(pen, x, 145, 8, "#1a1116"); disc(pen, x - 1, 143, 6, ball(pen, x - 1, 143, 6, "#d99871", "#5b3a36")); }
  for (const y of [400, 520]) b.round(AT - 330, y, 128, 40, 10, b.shade(y, y + 40, "#93604f", "#5b3a36", "#241619"));
  b.round(AT + 206, 440, 92, 56, 12, b.shade(440, 496, "#93604f", "#5b3a36", "#241619"));
}

function fire(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.boiler), random = randomSource(7);
  b.within(new Path2D(arch()), () => {
    b.rect(AT - 220, 190, 440, 420, b.shade(230, 586, "#3d0d07", "#7a1a0a", "#d9481a", "#f58a2c", "#ffd074"));
    for (let k = 0; k < 11; k++) {
      const x = AT - 215 + k * 43, tall = 130 + random() * 150, w = 46 + random() * 26;
      b.form(k % 2 === 0 ? "#f9812a" : "#ffc658", `M${-w} 0C${-w} ${-tall * 0.5} ${-w * 0.1} ${-tall * 0.5} ${w * 0.1} ${-tall}C${w * 0.3} ${-tall * 0.6} ${w} ${-tall * 0.5} ${w} 0Z`, x, 592, 1);
    }
  });
}

/** The barricade: smooth wooden blocks like the soldiers' own, some painted, in three rows, a gap to shoot through in every other one, and its flag, the fire's light on its left. */
const WORKS = { x: 104, w: 372, high: 31 } as const;
function barricade(b: Brush): void {
  const { x, w, high } = WORKS, ink = "#2a0f0a", paints = ["#c4483c", "#d9a86c", "#4a7fb0", "#e0b478", "#5a9458", "#dcae3e"] as const, wide = 62;
  b.rect(x - 14, FLOOR - 5, w + 60, 7, "#140807b0");
  for (let row = 0; row < 3; row++) for (let k = 0; k < 6; k++) {
    if (row === 2 && k % 2 === 1) continue;
    const left = x + k * wide + (row % 2) * 9 - 4, top = FLOOR - (row + 1) * high, paint = paints[(k * 5 + row * 2) % 6]!, bare = paint === "#d9a86c" || paint === "#e0b478";
    b.round(left, top, wide - 2, high, 2, ink);
    b.round(left + 2.5, top + 2.5, wide - 7, high - 4, 1.5, paint);
    // The grain, plain on bare wood and a shade under the paint.
    for (const [dy, from, to] of [[11, 10, 46], [17, 16, 54], [22, 9, 34]] as const) b.stroke(bare ? "#a8743c90" : "#00000022", 1.6, [left + from, top + dy], [left + to, top + dy + (k % 2)]);
    b.rect(left + 4, top + 4, wide - 10, 4, "#ffffff58");
    b.rect(left + 3, top + 3, 5, high - 6, "#ffd89a90");
    b.rect(left + 3, top + high - 9, wide - 8, 6, "#00000030");
  }
  // A pin for a pole, a scrap of orange cloth, and a name for the place, in letters nobody can read from up here.
  const fx = x + 4 * wide + 27, foot = FLOOR - 3 * high + 2;
  b.stroke(ink, 8, [fx, foot], [fx, foot - 104]); b.stroke("#f4dcb0", 4, [fx, foot], [fx, foot - 104]);
  b.form("#f0702c", "M2 -100C22 -110 38 -90 72 -100L64 -80L74 -60C44 -50 26 -70 2 -60Z", fx, foot, 1, [ink, 5]);
  for (const [dy, long] of [[-88, 34], [-77, 42], [-66, 26]] as const) b.stroke("#fff0d0", 3, [fx + 14, foot + dy], [fx + 14 + long, foot + dy + 1]);
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.boiler), random = randomSource(23);
  // Brick, warm where the fire reaches it.
  b.rect(-1920, 0, 3840, 1080, "#2b120d");
  for (let row = 0; row < 20; row++) for (let k = -20; k < 20; k++) {
    const x = k * 104 + (row % 2) * 52, y = row * 37;
    const v = random();
    b.round(x + 3, y + 3, 98, 31, 4, v > 0.86 ? "#8b482e" : v > 0.5 ? "#7a3c27" : v > 0.18 ? "#6d3422" : "#592819");
    b.rect(x + 6, y + 4, 90, 3, "#e08a5a30");
  }
  b.rect(-1920, 0, 3840, 190, b.shade(0, 190, "#150807f2", "#15080700"));
  b.glow(AT, 440, 1250, 560, "#ff7a2c4a");
  // The pipes: a copper pair to the right, a fat iron one under the ceiling, one that comes down at each side.
  pipe(b, -1920, 34, 3840, 92, IRON);
  pipe(b, AT + 300, 206, 2200, 50, COPPER);
  pipe(b, AT + 300, 286, 840 - AT, 50, COPPER);
  pipe(b, 1090, 300, FLOOR - 300, 50, ["#c97a45", "#96502f", "#5e2c1d", "#2a120d"], true);
  pipe(b, -1920, 236, 1300, 58, COPPER);
  pipe(b, 1420, 110, FLOOR - 110, 96, IRON, true);
  pipe(b, -1240, 110, FLOOR - 110, 80, IRON, true);
  b.round(1086, 284, 60, 74, 22, b.across(1086, 1146, "#d98a50", "#96502f", "#4a2116"));
  wheel(pen, 640, 232, 56);
  b.rect(171, 150, 18, 60, b.across(171, 189, ...COPPER));
  gauge(pen, 180, 128, 44, -0.9);
  gauge(pen, 1000, 314, 34, 1.2);
  gauge(pen, -1430, 266, 40, 0.4);
  boiler(pen);
  fire(pen);
  bars(pen);
  b.glow(AT, 440, 470, 380, `${light}70`);
  b.glow(AT, 700, 900, 120, `${signal}40`);
  b.rect(-1920, 560, 3840, 160, b.shade(560, FLOOR, `${deep}00`, `${deep}8c`));
  for (const side of [-1, 1]) b.rect(side < 0 ? -1920 : 1000, 0, 920, 1080, side < 0 ? b.across(-1920, -1000, `${deep}e0`, `${deep}00`) : b.across(1000, 1920, `${deep}00`, `${deep}e0`));
  barricade(b);
  b.rect(-1920, 650, 3840, 58, b.shade(650, FLOOR, `${deep}00`, `${deep}50`));
}

/** One tongue of the fire, `h` high on the foot of its picture, `half` to each side. */
function tongue(pen: Pen, half: number, h: number): void {
  for (const [s, color] of [[1, "#f2480e"], [0.76, "#ff9420"], [0.48, "#ffd860"]] as const) {
    const w = half * s, y = h - h * s;
    pen.fillStyle = color;
    pen.beginPath();
    pen.moveTo(half, y);
    pen.bezierCurveTo(half + 0.2 * w, y + 0.34 * h * s, half + w, y + 0.5 * h * s, half + 0.9 * w, h - 0.12 * h * s);
    pen.quadraticCurveTo(half + 0.7 * w, h, half, h);
    pen.quadraticCurveTo(half - 0.7 * w, h, half - 0.9 * w, h - 0.12 * h * s);
    pen.bezierCurveTo(half - w, y + 0.5 * h * s, half - 0.2 * w, y + 0.34 * h * s, half, y);
    pen.fill();
  }
}
export const boiler_room: Room = {
  wall,
  tints: { iron: "#3a1c14", edge: "#120706", blaze: "#ff7a26" },
  // Iron plates; the fire lies across them in the shadow of the grate's bars.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec2 grid = pos / vec2(2.3,1.6);
    vec2 seam = abs(fract(grid + .5) - .5) / fwidth(grid);
    vec3 color = iron * (.34 + .5*near);
    vec2 stud = fract(pos*vec2(5.,5.) + vec2(floor(pos.y*5.)*.5,0.)) - .5;
    color *= 1. + .35 * (1. - smoothstep(.12,.3,length(stud*vec2(1.,1.7)))) * (.3+.7*near);
    color = mix(edge*.6, color, .35+.65*smoothstep(.4,1.8,min(seam.x,seam.y)));
    color += shine(pos, vec2(.004,.05)) * (.12+.16*near);
    float down = pos.y + 7.4, slope = (pos.x + ${-AT / 100}) / down;
    float reach = (1. - smoothstep(.85,1.6,abs(slope))) * exp(-.17*(down-1.4));
    float gap = .5 + .5*cos(slope*21.);
    color += blaze * reach * (.1 + .5*smoothstep(.12,.7,gap)) * (.9+.1*sin(clock*2.166));
    return color * (.92+.16*grit) * (1. - .6*smoothstep(-.4,2.,pos.y));
  }`,
  moves: [
    // The fire, each tongue of it at its own pace, and the bars before it.
    { w: GRATE.w, h: GRATE.h, at: [GRATE.x, GRATE.y], hold: [0, 0], fine: 0.5, paint(pen) { pen.translate(-GRATE.x, -GRATE.y); pen.clip(new Path2D(arch())); pen.fillStyle = brush(pen, ROOM_INKS.boiler).shade(GRATE.y, 600, "#3a0804", "#6a1006", "#e8500c", "#ffb030"); pen.fillRect(GRATE.x, GRATE.y, GRATE.w, GRATE.h); } },
    ...([[-128, 250, 2.9], [132, 230, 3.3], [-54, 300, 3.7], [62, 320, 2.6], [4, 250, 3.1], [-96, 170, 2.3], [100, 160, 2.7]] as const).map(([dx, h, every]): Part => ({ w: 150, h, at: [AT + dx, 588], hold: [75, h], does: flame({ leans: 0.09, every }), paint: (pen) => tongue(pen, 75, h) })),
    { w: GRATE.w, h: GRATE.h, at: [GRATE.x, GRATE.y], hold: [0, 0], paint(pen) { pen.translate(-GRATE.x, -GRATE.y); bars(pen); } },
    { w: 1520, h: 660, at: [AT, 480], color: light, lit: true, does: shines({ seen: 0.17, by: 0.03, every: 2.9 }) },
  ],
};
