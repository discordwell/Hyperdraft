import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { light as shines, steam, type Part } from "../moves.ts";
import { FLOOR, type Room } from "../room.ts";
import { ball, disc, dusk, placed } from "./strokes.ts";

// The showers (2026-12-23): white tiles from wall to wall and one shower on, and wet grey hands have gone up the tiles from
// the floor to its tap. The hands of this room come up through the plugholes; somebody turned that water on.

const { deep, steel, light } = ROOM_INKS.showers;

const TILE = 58;
/** How far apart the showers stand, and the one that is on: nothing of the fight stands before it. */
const EVERY = 470, ON = -600;
/** Where a shower's water leaves it, down the wall; and where its tap is. */
const ROSE = 148, TAP = { x: 128, y: 330 } as const;
/** The water of the one that is on, from its rose to the floor. */
const WATER = { x: ON - 190, y: ROSE - 4, w: 380, h: FLOOR - ROSE + 30 } as const;

const CHROME = ["#ffffff", "#c6d3e6", "#6f7f9e", "#2f3b58"];

function shower(b: Brush, pen: Pen, x: number, on: boolean): void {
  b.rect(x + 8, 40, 22, 78, "#1c274466");
  b.rect(x - 11, 30, 22, 84, b.across(x - 11, x + 11, "#8d9bb8", "#ffffff", "#8494b4", "#3d4a6a"));
  b.oval(x + 8, ROSE - 4, 84, 20, "#1c274455");
  b.form(b.shade(100, ROSE, "#f4f8ff", "#9aa8c6", "#5a6888"), `M-16 0C-20 22 -72 20 -78 40H78C72 20 20 22 16 0Z`, x, 104, 1);
  b.oval(x, ROSE - 3, 78, 11, b.across(x - 78, x + 78, "#cfdaec", "#ffffff", "#7887a8", "#3b4766"));
  b.oval(x, ROSE - 1, 66, 7, on ? "#ffffff" : "#35415f");
  // Its tap: a wheel of four arms on a round plate, and the pipe up to the rose.
  const tx = x + TAP.x, ty = TAP.y;
  b.rect(tx - 7, 54, 14, ty - 54, b.across(tx - 7, tx + 7, "#aab7d0", "#ffffff", "#7a89a8", "#3d4a6a"));
  disc(pen, tx + 7, ty + 9, 38, "#1c274455");
  disc(pen, tx, ty, 36, ball(pen, tx, ty, 36, ...CHROME));
  placed(pen, tx, ty, on ? 0.6 : 0, 1, () => {
    for (let k = 0; k < 4; k++) { pen.rotate(Math.PI / 2); b.round(-8, 8, 16, 42, 8, b.across(-8, 8, "#ffffff", "#a9b7d1", "#52607f")); }
  });
  disc(pen, tx, ty, 13, ball(pen, tx, ty, 13, "#ffffff", on ? "#58b9ff" : "#93a3c4", on ? "#1b5aa8" : "#46536f"));
}

/** A wet grey hand laid flat on the tiles, its fingers up: `side` 1 a right one, -1 a left. */
function print(pen: Pen, x: number, y: number, a: number, side: number, strong: number): void {
  const b = brush(pen, ROOM_INKS.showers);
  placed(pen, x, y, a, 0.92, () => {
    pen.scale(side, 1);
    pen.globalAlpha = strong;
    const ink = "#3b4967";
    b.form(ink, "M-26 -6C-30 14 -22 38 -4 40C16 42 28 24 27 2C26 -14 -22 -20 -26 -6Z", 0, 0, 1);
    for (const [fx, fy, turn, long] of [[-20, -30, -0.2, 21], [-6, -40, -0.05, 25], [9, -39, 0.08, 23], [23, -28, 0.24, 18], [-37, 6, -0.95, 17]] as const) placed(pen, fx, fy, turn, 1, () => {
      b.oval(0, 6, 7, long * 0.62, ink);
      b.oval(0, -long * 0.62, 7.4, 8.4, ink);
    });
    // What ran down from it.
    for (const [dx, long] of [[-10, 74], [13, 46]] as const) b.round(dx, 26, 5, long, 3, b.shade(26, 26 + long, `${ink}cc`, `${ink}00`));
  });
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.showers), random = randomSource(31);
  b.rect(-1920, 0, 3840, 1080, "#8797b6");
  for (let row = 0; row * TILE < FLOOR + TILE; row++) for (let k = -34; k < 34; k++) {
    const x = k * TILE, y = row * TILE - 20, blue = row === 7, v = random();
    b.round(x + 2, y + 2, TILE - 4, TILE - 4, 5, blue ? (v > 0.5 ? "#4a6bc0" : "#3f5fb2") : v > 0.93 ? "#c3cfe2" : v > 0.6 ? "#eef3fb" : v > 0.25 ? "#e6edf8" : "#dae4f2");
    b.round(x + 6, y + 6, TILE - 14, 5, 3, blue ? "#9db7ff66" : "#ffffffd0");
    b.rect(x + 4, y + TILE - 9, TILE - 8, 5, "#7f92b62e");
  }
  // One is broken, and one is gone.
  b.stroke("#6e7d9c", 3, [1024, 170], [1040, 186], [1036, 202], [1058, 216]);
  b.rect(14 * TILE + 2, 2 * TILE - 18, TILE - 4, TILE - 4, "#6b7793");
  b.rect(14 * TILE + 2, 2 * TILE - 18, TILE - 4, 9, "#3d4865");
  // The pipe they all hang from.
  b.rect(-1920, 34, 3840, 26, "#1c274440");
  b.rect(-1920, 16, 3840, 28, b.shade(16, 44, "#dfe8f6", "#ffffff", "#8d9bb8", "#46536f"));
  for (let k = -3; k <= 5; k++) shower(b, pen, ON + k * EVERY, k === 0);
  for (const [x, y, a, side, strong] of [[-150, 664, -0.5, 1, 0.82], [-276, 604, -0.6, -1, 0.78], [-196, 512, -0.4, 1, 0.72], [-328, 462, -0.5, -1, 0.66], [-262, 366, -0.55, 1, 0.6], [-384, 318, -0.75, -1, 0.56]] as const) print(pen, x, y, a, side, strong);
  dusk(pen, "17 22 48", { x: ON + 40, y: 250, w: 470, h: 360 }, { top: 0.44, low: 0.44, side: 0.26, most: 0.88 });
  b.glow(ON, 150, 360, 260, `${light}22`);
  b.rect(-1920, 600, 3840, 120, b.shade(600, FLOOR, `${deep}00`, `${deep}70`));
  b.rect(-1920, FLOOR - 10, 3840, 10, `${steel}50`);
}

/** Its streaks, wider apart the lower. */
function water(pen: Pen): void {
  const random = randomSource(31), { w, h } = WATER;
  for (let k = 0; k < 90; k++) {
    const lane = (random() * 2 - 1) * 0.97, y0 = k < 24 ? 0 : random() * h * 0.9, y1 = Math.min(h, y0 + 70 + random() * 170), at = (y: number): number => w / 2 + lane * w * (0.34 + 0.13 * (y / h));
    pen.strokeStyle = `rgb(238 245 255 / ${(0.3 + 0.5 * random()).toFixed(2)})`;
    pen.lineWidth = 3 + random() * 4;
    pen.lineCap = "round";
    pen.beginPath();
    pen.moveTo(at(y0), y0);
    pen.lineTo(at(y1), y1);
    pen.stroke();
  }
}
export const showers: Room = {
  wall,
  tints: { tile: "#8c9cc4", grout: "#232c4c", lamp: "#dbeaff" },
  // Small tiles under a film of water, that runs to a plughole below the one that is on.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec2 at = pos * 3.2, cell = abs(fract(at) - .5), f = fwidth(at);
    float joint = smoothstep(.5,.5-max(.07,1.2*max(f.x,f.y)),max(cell.x,cell.y));
    vec3 color = mix(grout, tile, joint * (1. - .6*smoothstep(.3,1.,max(f.x,f.y)))) * (.075 + .1*near);
    vec2 hole = vec2(pos.x + ${-ON / 100}., (pos.y + 4.7) * 1.9);
    float far = length(hole), ring = sin(far*9. - clock*5.) * exp(-far*.7);
    color += shine(pos + vec2(.05,.12)*ring, vec2(.003,.02)) * (.24 + .22*near);
    color += lamp * (.2*exp(-far*far*.35) + .07*max(0.,ring));
    float grate = step(.28, abs(fract(far*5.) - .5));
    color = mix(color, grout*.12*(1.+2.*grate), 1. - smoothstep(.42,.46,far));
    return color * (.94+.12*grit) * (1. - .6*smoothstep(-.7,2.,pos.y));
  }`,
  moves: [
    // The water, falling: the same streaks three times, one coming as another goes.
    { w: WATER.w, h: WATER.h, at: [ON, WATER.y], hold: [WATER.w / 2, 0], paint(pen) { pen.globalAlpha = 0.45; water(pen); } },
    ...[0, 1, 2].map((k): Part => ({ w: WATER.w, h: WATER.h, at: [ON, WATER.y], hold: [WATER.w / 2, 0], does: steam({ up: -230, sways: 0, every: 1.5, late: k / 3, seen: 0.75, grows: 0 }), paint: water })),
    { w: 520, h: 170, at: [ON, FLOOR - 20], color: light, does: shines({ seen: 0.42, by: 0.06, every: 3.1 }) },
    ...[[-820, 0], [-430, 0.45], [120, 0.75]].map(([x, late]): Part => ({ w: 300, h: 180, at: [x!, 380], color: light, does: steam({ up: 300, sways: 60, every: 14, late: late!, seen: 0.17, grows: 1 }) })),
  ],
};
