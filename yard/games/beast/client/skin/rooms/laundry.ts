import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { light as shines, shown, spell, steam, turn, type Part } from "../moves.ts";
import { FLOOR, type Room } from "../room.ts";
import { TAU, ball, disc, placed } from "./strokes.ts";

// The laundry (2026-12-24, asked for so): two rows of dryers from wall to wall, and one of them lit, an orange overall going
// round in it.

const { deep, steel, light, signal } = ROOM_INKS.laundry;

/** The dryers: how far apart, their two rows' middles, and how wide a door is from its middle. */
const EVERY = 364, ROWS = [246, 572] as const, DOOR = 138;
/** The one that is on: its door's middle. Nothing of the fight stands before it. */
const ON = { x: -455, y: ROWS[0] } as const;

/** A sock, a shirt's arm, a towel: something soft in a drum, `a` round from its top. */
function washing(pen: Pen, a: number, far: number, size: number, color: string, dark: string): void {
  pen.save();
  pen.rotate(a);
  pen.translate(0, far);
  pen.fillStyle = dark;
  pen.beginPath();
  pen.ellipse(3, 5, size, size * 0.62, 0.2, 0, TAU);
  pen.fill();
  pen.fillStyle = color;
  pen.beginPath();
  pen.moveTo(-size, 4);
  pen.bezierCurveTo(-size * 0.9, -size * 0.8, -size * 0.1, -size * 0.7, size * 0.2, -size * 0.42);
  pen.bezierCurveTo(size * 0.7, -size * 0.9, size * 1.25, -size * 0.1, size * 0.8, size * 0.28);
  pen.bezierCurveTo(size * 0.3, size * 0.75, -size * 0.6, size * 0.7, -size, 4);
  pen.fill();
  pen.restore();
}

/** An empty overall, about its middle, its arms and legs thrown out as the drum turns it. */
function overall(b: Brush, pen: Pen): void {
  const seam = "#a2431f", dark = "#5a2414", cloth = b.shade(-90, 96, "#ff9b45", "#f2772a", "#cf5a22");
  // Its shadow in the drum, then the far arm and leg, then the near ones and the body.
  b.form("#6b521f66", "M-40 -30L-92 -34L-70 8L-30 10L-52 92L-8 94L16 40L62 84L88 50L36 6L84 -58L52 -76L24 -34Z", 7, 9, 1);
  b.form(b.across(24, 88, "#dd651f", "#b94e1f"), "M22 -46C40 -58 50 -70 58 -88L86 -66C78 -42 60 -20 36 -10Z", 0, 0, 1);
  b.form(b.shade(20, 88, "#dd651f", "#b94e1f"), "M4 18C22 14 38 22 50 36C62 44 74 46 88 44L84 80C60 84 42 78 26 62C14 54 4 40 4 18Z", 0, 0, 1);
  b.form(cloth, "M-34 -52C-20 -60 20 -60 32 -48C40 -34 34 -12 30 6C32 20 28 32 18 38C6 54 -2 68 -6 92L-46 84C-44 60 -38 42 -30 26C-30 14 -28 4 -30 -10C-44 -8 -58 0 -68 14L-94 -12C-80 -32 -58 -46 -34 -52Z", 0, 0, 1);
  // Nobody in it: dark at the cuffs and in the collar.
  for (const [x, y, w, h, a] of [[-81, 1, 18, 7, 0.8], [72, -78, 18, 7, 0.65], [86, 62, 7, 18, 0.1], [-26, 88, 20, 7, 0.2]] as const) placed(pen, x, y, a, 1, () => b.oval(0, 0, w, h, dark));
  b.form(dark, "M-20 -57C-10 -44 10 -44 19 -56C8 -61 -8 -62 -20 -57Z", 0, 0, 1);
  b.form("#ffb870", "M-24 -58C-20 -46 -10 -40 -2 -42L-12 -26C-26 -32 -32 -46 -24 -58ZM22 -57C18 -46 8 -40 0 -42L10 -26C22 -32 30 -44 22 -57Z", 0, 0, 1);
  // Its belt, its buttons and a pocket.
  b.form(dark, "M-31 2C-12 9 12 10 31 4L30 13C10 19 -12 18 -30 11Z", 0, 0, 1);
  b.stroke(seam, 3, [-1, -34], [0, 4]);
  for (const y of [-26, -14, -3]) b.oval(5, y, 3, 3, "#ffe2b8");
  b.form(seam, "M12 -30L28 -28L27 -21L11 -23Z", 0, 0, 1);
  b.stroke(seam, 3, [-52, -34], [-40, -26], [-34, -14]);
  b.stroke(seam, 3, [-22, 30], [-30, 52], [-34, 70]);
}

/** What goes round in the one that is on, about its middle, `r` wide: the overall, and a sock. */
function drum(pen: Pen, r: number): void {
  const b = brush(pen, ROOM_INKS.laundry), lamp = pen.createRadialGradient(0, 0, r * 0.08, 0, 0, r);
  for (const [at, c] of [[0, "#fffbe0"], [0.5, "#fbe9a6"], [0.8, "#d9b45e"], [1, "#7d5c26"]] as const) lamp.addColorStop(at, c);
  disc(pen, 0, 0, r, lamp);
  pen.fillStyle = "#6b4a1caa";
  for (let k = 0; k < 24; k++) for (const far of [0.93, 0.83]) { const a = (k + (far < 0.9 ? 0.5 : 0)) * TAU / 24; pen.beginPath(); pen.arc(Math.cos(a) * r * far, Math.sin(a) * r * far, r * 0.026, 0, TAU); pen.fill(); }
  const k = r / 110;
  washing(pen, 1.45, 78 * k, 19 * k, "#ffffff", "#8a6a34");
  b.within(new Path2D(`M${-r} 0A${r} ${r} 0 1 1 ${r} 0A${r} ${r} 0 1 1 ${-r} 0Z`), () => placed(pen, 0, 0, 0, k * 0.96, () => overall(b, pen)));
}

/** One dryer about its door's middle. `on`: its light is on. */
function dryer(pen: Pen, x: number, y: number, on: boolean, tone: number): void {
  const b = brush(pen, ROOM_INKS.laundry), w = EVERY - 12, top = y - 168, h = 316;
  b.round(x - w / 2 - 3, top - 2, w + 6, h + 8, 20, "#0b211f");
  b.round(x - w / 2, top, w, h, 18, b.shade(top, top + h, "#c4e6cd", "#8fc3ab", "#5e9a87", "#3f7468"));
  b.round(x - w / 2 + 5, top + 4, w - 10, 7, 4, "#f3fff0b0");
  pen.fillStyle = `rgb(10 40 38 / ${tone})`;
  pen.beginPath();
  pen.roundRect(x - w / 2, top, w, h, 18);
  pen.fill();
  // Its strip of knobs: a lamp, a dial, the slot for a coin.
  disc(pen, x - 140, top + 34, 9, on ? signal : "#2f5a50");
  if (on) b.glow(x - 140, top + 34, 46, 46, `${signal}cc`);
  disc(pen, x + 138, top + 36, 17, "#24473f");
  disc(pen, x + 136, top + 33, 15, ball(pen, x + 136, top + 33, 15, "#fbfff4", "#b9cdbf", "#5c776c"));
  b.stroke("#24473f", 4, [x + 136, top + 33], [x + (on ? 145 : 136), top + (on ? 25 : 21)]);
  b.round(x - 118, top + 28, 34, 9, 4, "#24473f");
  // The door: its shadow, a chrome ring, the rubber, the glass.
  disc(pen, x + 7, y + 13, DOOR + 7, "#0f2f2a80");
  disc(pen, x, y, DOOR, ball(pen, x, y, DOOR, "#ffffff", "#dbe9e2", "#8ba59d", "#3c5a53"));
  disc(pen, x, y, DOOR - 15, "#dfeee6");
  disc(pen, x, y, DOOR - 18, ball(pen, x + 20, y + 40, DOOR, "#7f9c92", "#4e6b63", "#2a453f"));
  disc(pen, x, y, DOOR - 27, "#0a1b1b");
  b.round(x + DOOR - 24, y - 26, 30, 52, 10, b.across(x + DOOR - 24, x + DOOR + 6, "#f6fff8", "#7e988f"));
  if (on) return;
  const g = pen.createRadialGradient(x, y + 40, 10, x, y, DOOR - 27);
  g.addColorStop(0, "#29514d");
  g.addColorStop(1, "#0a1b1b");
  disc(pen, x, y, DOOR - 29, g);
}

/** The glass of a door before what is in it: a bright bow up on the left, a faint one down on the right. */
function glass(pen: Pen, x: number, y: number, r: number): void {
  pen.lineCap = "round";
  for (const [far, from, to, width, color] of [[0.82, 3.5, 4.5, 11, "#ffffff8c"], [0.82, 4.68, 4.84, 11, "#ffffff70"], [0.86, 0.5, 1.2, 6, "#d6fff02e"]] as const) {
    pen.beginPath();
    pen.arc(x, y, r * far, from, to);
    pen.strokeStyle = color;
    pen.lineWidth = width;
    pen.stroke();
  }
}

/** A sheet over the line from `left`, its foot in soft folds. */
function sheet(pen: Pen, left: number, top: number, w: number, h: number, warm: number): void {
  const b = brush(pen, ROOM_INKS.laundry), folds = Math.round(w / 74), step = w / folds;
  const foot = (x: number): number => top + h + 10 * Math.sin((x - left) / step * Math.PI + warm * 5);
  const cloth = new Path2D(`M${left} ${top}${Array.from({ length: folds * 2 + 1 }, (_, k) => { const x = left + k * step / 2; return `L${x} ${foot(x)}`; }).join("")}L${left + w} ${top - 4}Z`);
  pen.fillStyle = "#0a252166";
  pen.save();
  pen.translate(20, 16);
  pen.fill(cloth);
  pen.restore();
  b.within(cloth, () => {
    b.rect(left, top - 12, w, h + 40, b.shade(top, top + h, "#ffffff", "#eef4e4", "#c3d8cb"));
    for (let k = 0; k < folds; k++) {
      const x = left + k * step;
      b.rect(x, top - 12, step, h + 40, b.across(x, x + step, "#4e8a7d00", "#4e8a7d3d", "#ffffff40", "#4e8a7d1c"));
    }
    b.rect(left, top + h - 34, w, 5, "#7fb3a566");
  });
  for (const x of [left + 26, left + w / 2, left + w - 26]) b.round(x - 5, top - 20, 11, 38, 4, b.across(x - 5, x + 6, "#f0c68a", "#a66d35"));
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.laundry), random = randomSource(41);
  b.rect(-1920, 0, 3840, 1080, b.shade(0, FLOOR, "#1c423d", steel, deep));
  for (let k = -6; k <= 6; k++) for (const [row, y] of ROWS.entries()) {
    const x = ON.x + (k + 1) * EVERY - EVERY, on = x === ON.x && y === ON.y;
    dryer(pen, x, y, on, on ? 0 : 0.06 + 0.12 * random() + row * 0.2);
    if (on) continue;
    pen.save();
    pen.translate(x, y);
    pen.beginPath();
    pen.arc(0, 0, DOOR - 29, 0, TAU);
    pen.clip();
    for (let n = 0; n < 3; n++) washing(pen, (random() - 0.5) * 1.5, 62 + random() * 14, 34 + random() * 12, ["#7fa79b", "#58857c", "#8d9a7e", "#4c6f72"][Math.floor(random() * 4)]!, "#0d2624");
    pen.restore();
    glass(pen, x, y, DOOR - 27);
  }
  // The one that is on, and what its light does to those beside it.
  pen.save();
  pen.translate(ON.x, ON.y);
  drum(pen, DOOR - 31);
  pen.restore();
  glass(pen, ON.x, ON.y, DOOR - 27);
  b.glow(ON.x, ON.y, 560, 430, "#ff9a3c5c");
  b.glow(ON.x, ON.y, 230, 230, "#ffb95a66");
  // A fat pipe along the top takes the steam away, and the line with the sheets hangs under it.
  b.rect(-1920, 0, 3840, 60, b.shade(0, 60, "#0d2926", "#123530"));
  b.rect(-1920, 12, 3840, 42, b.shade(12, 54, "#e4f4ea", "#93b5a9", "#48695f", "#274840"));
  for (let x = -1900; x < 1920; x += 46) b.rect(x, 12, 5, 42, "#1b3a3466");
  pen.strokeStyle = "#e9e3c6";
  pen.lineWidth = 5;
  pen.beginPath();
  pen.moveTo(-1920, 74);
  pen.quadraticCurveTo(-1400, 120, -900, 70);
  pen.moveTo(330, 70);
  pen.quadraticCurveTo(1000, 124, 1920, 76);
  pen.stroke();
  sheet(pen, -1500, 100, 300, 250, 0.2);
  sheet(pen, 560, 92, 330, 262, 0.6);
  sheet(pen, 930, 102, 250, 208, 0.1);
  sheet(pen, 1420, 98, 330, 270, 0.8);
  // Lit from above; what stands before it stands before the dark.
  b.glow(-200, 40, 1700, 330, `${light}2e`);
  b.rect(-1920, 330, 3840, 390, b.shade(330, FLOOR, `${deep}00`, `${deep}a8`, `${deep}d8`));
  for (const side of [-1, 1]) b.rect(side < 0 ? -1920 : 1220, 0, 700, 1080, side < 0 ? b.across(-1920, -1220, `${deep}d0`, `${deep}00`) : b.across(1220, 1920, `${deep}00`, `${deep}d0`));
}

export const laundry: Room = {
  wall,
  tints: { dark: "#0c2723", pale: "#2f6157", lamp: "#ffa64a" },
  // Lino in squares, still wet: the row of doors stands in it upside down.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec2 at = vec2(pos.x, pos.y) / vec2(1.05,.86);
    vec2 f = fwidth(at) * 1.2 + .001, w = abs(fract(at * .5) * 2. - 1.) - .5;
    vec2 s = clamp(w / f, -1., 1.);
    vec3 color = mix(dark, pale, .5 + .5 * s.x * s.y) * (.42 + .5 * near);
    color += shine(pos, vec2(.003,.022)) * (.2 + .26 * near);
    float over = length(vec2(pos.x + 4.2, (pos.y + 4.4) * 1.5));
    color += lamp * .16 * exp(-over * over * .12);
    return color * (.93 + .14 * grit) * (1. - .55 * smoothstep(-.6,2.,pos.y));
  }`,
  moves: [
    { w: 222, h: 222, at: [ON.x, ON.y], fine: 1.16, does: spell({ every: 26, from: 0, to: 16 }, turn({ every: 8 })), paint(pen) { pen.translate(111, 111); pen.scale(111 / 128, 111 / 128); drum(pen, 126); } },
    { w: 222, h: 222, at: [ON.x, ON.y], fine: 1.16, paint(pen) { pen.translate(111, 111); pen.scale(111 / 128, 111 / 128); glass(pen, 0, 0, 126); } },
    { w: 860, h: 660, at: [ON.x, ON.y], color: signal, lit: true, does: shines({ seen: 0.16, by: 0.045, every: 4 }) },
    // When it stops to turn no more for a while, the room steams.
    ...[[-760, 0], [-60, 0.37], [250, 0.7]].map(([x, late]): Part => ({ w: 240, h: 160, at: [x!, 330], color: light, does: shown({ every: 26, from: 15.6, to: 26 }, steam({ up: 260, sways: 60, every: 9, late: late!, seen: 0.22, grows: 1.1 })) })),
  ],
};
