import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { light as shines, steam, type Part } from "../moves.ts";
import { FLOOR, type Room } from "../room.ts";
import { ball, disc, dusk, placed } from "./strokes.ts";

// The showers (2026-12-24, asked for so): white tiles from wall to wall and one shower on, with nobody under it. By it, on a
// rail of hooks, hang two orange overalls.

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

/** The rail by the shower that is on, right of the cage and short of the first figure; its hooks, and the two that are taken. */
const RAIL = { x0: -440, x1: -92, y: 236 } as const, HOOKS = [-404, -350, -296, -242, -188, -128] as const;

const SEAM = "#a2431f", CUFF = "#7c321d", LOOP = "#ffe2b8";
const cuffs = (b: Brush, ...all: readonly (readonly [x: number, y: number, half: number, a: number])[]): void => { for (const [x, y, w, a] of all) b.form(CUFF, `M${-w} ${-6 - a * w}L${w} ${-6 + a * w}L${w} ${6 + a * w}L${-w} ${6 - a * w}Z`, x, y, 1); };
/** An overall that hangs by its collar's loop from the hook at 0,0, its collar fallen open: flat, with nobody in it. */
function byCollar(b: Brush): void {
  const body = "M-20 14C-34 26 -50 44 -56 70C-58 96 -44 110 -36 118C-34 140 -36 158 -38 176C-46 226 -46 280 -42 338L-8 342C-8 296 -4 250 2 214C6 254 6 300 2 350L38 346C46 290 46 226 38 174C36 156 34 138 36 116C48 106 58 94 52 68C46 44 32 26 20 14Z";
  b.form("#1c274455", body, 13, 10, 1);
  b.form(b.shade(60, 200, "#d9641f", "#a8481d"), "M40 48C58 64 64 90 62 116L60 196L34 194C34 160 32 130 30 104Z", 0, 0, 1);
  b.form(b.across(-58, 62, "#ffab5c", "#f58431", "#d9641f", "#a8481d"), body, 0, 0, 1);
  b.form(b.shade(56, 214, "#ffab5c", "#e8702a"), "M-42 46C-60 64 -68 92 -68 118L-72 208L-42 212C-38 176 -32 140 -30 108Z", 0, 0, 1);
  cuffs(b, [-57, 210, 15, 0.12], [47, 195, 13, 0.06], [-25, 341, 17, 0.1], [20, 349, 18, -0.1]);
  // Inside of it, down the front, and the collar's two ends.
  b.form("#5a2414", "M-19 13C-8 19 8 19 19 13C20 40 12 66 3 86C-8 64 -20 40 -19 13Z", 0, 0, 1);
  b.form("#ffb870", "M-20 11C-26 24 -28 38 -26 50L-6 44C-14 34 -16 22 -15 13ZM20 11C26 24 28 38 26 50L8 44C14 34 16 22 15 13Z", 0, 0, 1);
  b.stroke(SEAM, 3.5, [3, 86], [2, 212]);
  for (const y of [100, 146, 166, 186]) b.oval(9, y, 3.6, 3.6, LOOP);
  b.form(SEAM, "M18 78L38 80L37 88L18 86Z", 0, 0, 1);
  b.form(CUFF, "M-36 122C-14 132 14 132 36 121L36 131C14 142 -14 142 -36 132Z", 0, 0, 1);
  for (const way of [[[-24, 196], [-28, 262], [-26, 318]], [[22, 200], [26, 268], [22, 326]], [[-34, 62], [-26, 84], [-28, 104]]] as const) b.stroke(SEAM, 3, ...way);
  b.stroke(LOOP, 4, [-13, 14], [-3, 2], [3, 2], [13, 14]);
}
/** The other, thrown over its hook by the middle: its legs hang on this side, its body and its sleeves on the far one. */
function byMiddle(b: Brush): void {
  const legs = "M-4 -2C-20 4 -32 24 -36 50C-46 100 -50 150 -50 212L-14 216C-14 170 -8 120 0 84C4 124 6 180 2 236L38 234C42 170 40 100 32 46C28 22 18 2 4 -2Z";
  b.form("#1c274455", legs, 15, 12, 1);
  b.form(b.shade(0, 190, "#d9641f", "#9c421c"), "M4 0C34 12 54 40 60 78C66 108 66 136 62 160L70 262L44 264L36 176L-10 170L-30 150C-26 90 -14 30 4 0Z", 0, 0, 1);
  b.form("#5a2414", "M-6 166C10 160 32 162 48 168C38 180 8 182 -6 166Z", 0, 0, 1);
  b.form(b.across(-50, 42, "#ffab5c", "#f58431", "#c9581f"), legs, 0, 0, 1);
  cuffs(b, [-32, 215, 19, 0.1], [20, 235, 19, -0.06], [57, 264, 14, -0.06]);
  for (const way of [[[-6, 8], [-22, 50], [-32, 110]], [[6, 8], [16, 56], [22, 130]], [[-32, 140], [-34, 190]], [[0, 84], [0, 40]]] as const) b.stroke(SEAM, 3, ...way);
  b.shape("#fff0d8", [-34, 78], [-14, 82], [-18, 108], [-38, 104]);
}
/** The rail, a hook at a time, and what hangs from two of them. */
function hung(b: Brush, pen: Pen): void {
  const { x0, x1, y } = RAIL;
  b.round(x0 + 8, y - 6, x1 - x0, 34, 8, "#1c274455");
  b.round(x0, y - 16, x1 - x0, 34, 8, b.shade(y - 16, y + 18, "#e8b27a", "#b87c48", "#7c4c2a"));
  for (const x of HOOKS) { b.stroke("#2f3b58", 11, [x, y - 4], [x, y + 20], [x + 11, y + 28], [x + 18, y + 16]); b.stroke("#dfe8f6", 6, [x, y - 4], [x, y + 20], [x + 11, y + 28], [x + 18, y + 16]); }
  placed(pen, HOOKS[1] + 6, y + 18, 0, 0.98, () => byCollar(b));
  placed(pen, HOOKS[4] + 6, y + 18, 0, 0.98, () => byMiddle(b));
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
  dusk(pen, "17 22 48", { x: ON + 90, y: 250, w: 500, h: 360 }, { top: 0.44, low: 0.44, side: 0.26, most: 0.88 });
  b.glow(ON, 150, 360, 260, `${light}22`);
  hung(b, pen);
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
