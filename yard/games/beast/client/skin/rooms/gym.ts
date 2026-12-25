import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { bounces, seldom, swing, type Part } from "../moves.ts";
import { FLOOR, type Room } from "../room.ts";
import { ball, disc, dusk } from "./strokes.ts";

// The gym (2026-12-24, asked for so): bars up every wall, ropes from the ceiling, a floor with lines on it, and a hoop whose
// net hangs in strips. Under its lamp a ball bounces, with nobody there.

const { deep, light, signal } = ROOM_INKS.gym;

/** The hoop: its ring's middle, and its board. */
const RING = { x: -330, y: 300 } as const;
const BOARD = { x: RING.x - 165, y: 78, w: 330, h: 206 } as const;
/** The ropes that hang free, how long each is, and when in its swing each is. */
const ROPES = [{ x: 398, long: 330, late: 0 }, { x: 868, long: 372, late: 0.3 }] as const;
/** The ball: where it lies, right of the cage and short of the first figure on a desk and on a phone. */
const BALL = { x: -262, r: 40 } as const;
const WOOD = ["#f6cf8a", "#d9a254", "#a86f30", "#6b421b"] as const;

/** Bars up the wall between two posts. */
function bars(b: Brush, x: number, w: number): void {
  b.rect(x + 14, 44, w, FLOOR - 44, "#0c1a1450");
  for (let y = 70; y < 660; y += 52) {
    b.rect(x, y + 13, w, 9, "#0c1a1470");
    b.round(x, y, w, 17, 8, b.shade(y, y + 17, ...WOOD));
  }
  for (const px of [x - 14, x + w / 2 - 13, x + w - 12]) {
    b.rect(px + 26, 40, 9, FLOOR - 40, "#0c1a1470");
    b.rect(px, 40, 26, FLOOR - 40, b.across(px, px + 26, ...WOOD));
  }
}

/** A rope about where it hangs from, straight down, a knot at its end. */
function rope(pen: Pen, long: number): void {
  const b = brush(pen, ROOM_INKS.gym);
  b.rect(-10, 0, 20, long, b.across(-10, 10, "#fdeec2", "#d3b77c", "#8a6b38"));
  for (let y = 4; y < long - 10; y += 15) b.stroke("#7a5b2c90", 4, [-9, y + 9], [9, y]);
  b.round(-20, long - 8, 40, 46, 16, b.across(-20, 20, "#fdeec2", "#d3b77c", "#7a5b2c"));
  b.stroke("#7a5b2c90", 5, [-16, long + 14], [0, long + 4], [16, long + 16]);
  for (const dx of [-9, 0, 9]) b.stroke("#e2c88f", 6, [dx, long + 36], [dx * 1.5, long + 62]);
}

function hoop(b: Brush, pen: Pen): void {
  const { x, y, w, h } = BOARD;
  // What holds it off the bars, its board, and the box to aim at.
  for (const dx of [-90, 90]) b.rect(RING.x + dx - 9, 0, 18, y + 20, b.across(RING.x + dx - 9, RING.x + dx + 9, "#8fa69a", "#33453d"));
  b.round(x + 14, y + 18, w, h, 20, "#0c1a1470");
  b.round(x, y, w, h, 20, "#33453d");
  b.round(x + 7, y + 7, w - 14, h - 14, 15, b.shade(y, y + h, "#fffef6", "#dfe6d2"));
  pen.strokeStyle = signal;
  pen.lineWidth = 11;
  pen.strokeRect(RING.x - 56, y + 74, 112, 92);
  // The net: strips of its mesh, each cut off at its own length, apart from one another.
  const { x: cx, y: cy } = RING;
  for (const [u, long, off] of [[-0.82, 4, -26], [-0.42, 2, 8], [-0.04, 5, -12], [0.36, 1, 4], [0.76, 4, 22]] as const) {
    const at = (k: number, side: number): readonly [number, number] => [cx + u * (84 - k * 3) + off * (k / long) ** 2 + (k % 2 === 1 ? side * 15 : 0), cy + 8 + k * 21];
    for (const [ink, w] of [["#2b4638", 9], ["#fffdf2", 5]] as const) for (const side of [-1, 1]) b.stroke(ink, w, ...Array.from({ length: 2 * long + 1 + (side > 0 ? 1 : 0) }, (_, k) => at(k, side)));
  }
  pen.lineWidth = 13;
  for (const [ink, off] of [["#8c2412", 5], ["#ff6b35", 0]] as const) { pen.strokeStyle = ink; pen.beginPath(); pen.ellipse(cx, cy + off, 88, 17, 0, 0, 7); pen.stroke(); }
}

/** The ball, about its middle. */
function round(b: Brush, pen: Pen): void {
  const { r } = BALL;
  disc(pen, 0, 0, r, ball(pen, 0, 0, r, "#ffc27a", "#f07a2c", "#a8421a", "#5a2010"));
  b.within(new Path2D(`M${-r} 0A${r} ${r} 0 1 1 ${r} 0A${r} ${r} 0 1 1 ${-r} 0Z`), () => {
    for (const d of [`M${-r} 5Q0 17 ${r} 1`, `M-5 ${-r}Q8 0 -3 ${r}`, `M-30 ${-r}Q-2 4 -31 ${r}`, `M30 ${-r}Q10 0 33 ${r}`]) b.form("#0000", d, 0, 0, 1, ["#4a1c12", 4]);
  });
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.gym), random = randomSource(3);
  // Gloss paint: green to the shoulder, cream over it, and high windows with the night in them.
  b.rect(-1920, 0, 3840, 1080, "#2f7a55");
  b.rect(-1920, 0, 3840, 330, b.shade(0, 330, "#8fa67c", "#b4c08e"));
  b.rect(-1920, 330, 3840, 378, b.shade(330, FLOOR, "#3f9468", "#256446"));
  b.rect(-1920, 322, 3840, 14, "#f0c14a");
  for (let k = 0; k < 60; k++) { const y = 340 + random() * 340, x = -1900 + random() * 3800; b.stroke("#1f553c60", 4, [x, y], [x + 20 + random() * 50, y - 4 + random() * 8]); }
  for (const x of [-1900, -1430, -960, -60, 430, 900, 1370]) bars(b, x, 430);
  dusk(pen, "11 24 20", { x: RING.x, y: 250, w: 500, h: 340 }, { top: 0.4, low: 0.42, side: 0.26, most: 0.86 });
  hoop(b, pen);
  // A lamp in a cage over it.
  b.rect(RING.x - 70, 0, 140, 16, "#26332c");
  b.oval(RING.x, 20, 62, 12, "#fffbe0");
  b.glow(RING.x, 60, 560, 330, `${light}2a`);
  b.rect(-1920, 600, 3840, 120, b.shade(600, FLOOR, `${deep}00`, `${deep}90`));
  // Under the lamp it is light down to the boards, for the ball; its shadow stays.
  b.shape(b.shade(20, FLOOR, `${light}48`, `${light}20`), [RING.x - 62, 20], [RING.x + 62, 20], [RING.x + 250, FLOOR], [RING.x - 190, FLOOR]);
  b.oval(BALL.x, FLOOR - 4, 40, 6, "#0c1a14b0");
}

export const gym: Room = {
  wall,
  tints: { board: "#c98a3e", gap: "#3a2412", white: "#f2ecd2", blue: "#3d7fd0", lamp: "#ffe9a8" },
  // Sprung boards, varnished, with the lines of three games on them.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    float row = pos.y*2.6, lane = floor(row), along = pos.x*.3 + fract(lane*.43)*5.;
    float seam = smoothstep(0.,1.4,(.5-abs(fract(row)-.5))/fwidth(row));
    vec3 color = mix(gap, board*(.78+.44*fract(lane*.39+floor(along)*.31)), .4+.6*seam);
    vec2 key = vec2(pos.x + 3.3, pos.y + 6.);
    color = mix(color, white, .8*line(length(key*vec2(1.,1.3)) - 4.3, .06));
    color = mix(color, blue, .8*line(length(vec2(pos.x - 3.4, (pos.y + 2.6)*1.3)) - 2.2, .06));
    color = mix(color, white, .8*line(pos.y + 1.5, .045));
    float over = length(vec2(pos.x + 3., (pos.y + 4.4)*1.3));
    color *= .1 + .08*near + .24*exp(-over*over*.07);
    color += shine(pos, vec2(.004,.05)) * (.14 + .18*near);
    return color * (.95+.1*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  moves: [
    ...ROPES.map(({ x, long, late }): Part => ({ w: 80, h: long + 70, at: [x, 0], hold: [40, 0], color: "#b9bda6", does: swing({ by: 0.06, every: 6, late }), paint(pen) { pen.translate(40, 0); rope(pen, long); } })),
    { w: 2 * BALL.r, h: 2 * BALL.r, at: [BALL.x, FLOOR - 4], hold: [BALL.r, 2 * BALL.r], fine: 1.4, falls: true, does: seldom(20, bounces({ high: 170, times: 6 })), paint(pen) { pen.translate(BALL.r, BALL.r); round(brush(pen, ROOM_INKS.gym), pen); } },
  ],
};
