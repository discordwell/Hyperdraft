import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { light as shines, steam, type Part } from "../moves.ts";
import { FLOOR, type Room } from "../room.ts";
import { TAU, disc, dusk, small } from "./strokes.ts";

// Have We Met? (2026-12-24, asked for so): a corridor of lemon tiles with a flower on every one, and a trolley with one large pale
// blue bottle, lit. Out of it a mist creeps along the wall, and where it has been the tiles have no pattern left.

const { deep, light, signal } = ROOM_INKS.mist;

const TILE = 74;
/** The bottle, right of the cage and short of the first figure: its middle, its foot on the trolley, how tall. */
const BOTTLE = { x: -330, foot: 560, tall: 292 } as const;
/** How far up the wall the mist has been, over a place along it. */
const been = (x: number): number => { const off = (x - BOTTLE.x) / 100; return FLOOR - 470 * Math.exp(-((off / 4.6) ** 2)) - 90 * Math.exp(-(((off - 8) / 9) ** 2)) - 26 * Math.sin(x / 130) - 14 * Math.sin(x / 47); };

/** The flower on a tile: five blue petals, a yellow eye, a leaf at each corner. */
function flower(pen: Pen): void {
  const m = TILE / 2;
  for (let k = 0; k < 4; k++) { pen.save(); pen.translate(m, m); pen.rotate((k * TAU) / 4 + TAU / 8); pen.fillStyle = "#5c9a62"; pen.beginPath(); pen.ellipse(34, 0, 11, 5, 0, 0, TAU); pen.fill(); pen.restore(); }
  for (let k = 0; k < 5; k++) { const a = (k * TAU) / 5 - TAU / 4; disc(pen, m + Math.cos(a) * 12.5, m + Math.sin(a) * 12.5, 9.5, "#3f6fc0"); disc(pen, m + Math.cos(a) * 12, m + Math.sin(a) * 12, 6.5, "#6fa0ea"); }
  disc(pen, m, m, 6, "#f6c83c");
}

function corridor(b: Brush, pen: Pen, random: () => number): void {
  b.rect(-1920, 0, 3840, 1080, b.shade(0, FLOOR, "#dcd48c", "#e8e09c", "#b0a860"));
  for (let k = 0; k < 40; k++) b.rect(-1917 + Math.floor(random() * 52) * TILE, Math.floor(random() * 9) * TILE + 3, 71, 71, random() > 0.4 ? "#fffbd038" : "#5c542030");
  const one = small(TILE, TILE, flower);
  for (let y = 0; y < FLOOR; y += TILE) for (let x = -1920; x < 1920; x += TILE) {
    // Whole over the mist's line, paler in the next row down, and then none.
    const left = (been(x + TILE / 2) - (y + TILE / 2)) / 80;
    if (left <= 0) { b.rect(x + 3, y + 3, 71, 71, "#f4fbff38"); continue; }
    pen.globalAlpha = Math.min(1, left);
    pen.drawImage(one, x + 1, y + 1, TILE, TILE);
    pen.globalAlpha = 1;
  }
  pen.fillStyle = "#7c743870"; pen.beginPath();
  for (let y = 0; y < FLOOR; y += TILE) { pen.rect(-1920, y, 3840, 3); for (let x = -1920; x < 1920; x += TILE) pen.rect(x, y, 3, TILE); }
  pen.fill();
  b.rect(-1920, 664, 3840, 44, "#2c2a18"); b.rect(-1920, 668, 3840, 40, "#3c7c60");
}

/** The trolley: two shelves, a handle to push it by, four small wheels, a stack of paper cups on the lower one. */
function trolley(b: Brush, pen: Pen): void {
  const { x, foot } = BOTTLE, ink = "#1c2420", l = x - 168, r = x + 168, bar = (points: readonly (readonly [number, number])[], w: number): void => { b.stroke(ink, w + 7, ...points); b.stroke("#aab8bc", w, ...points); b.stroke("#f0f8fa", w * 0.3, ...points.map(([px, py]) => [px - w * 0.2, py - w * 0.2] as const)); };
  b.oval(x, FLOOR - 2, 200, 9, "#0c100c90");
  bar([[l, foot - 66], [l, 684]], 10); bar([[r, foot - 30], [r, 684]], 10); bar([[l, foot - 62], [l - 44, foot - 84]], 10);
  for (const [y, h] of [[foot, 20], [648, 16]] as const) { b.round(l - 10, y, 2 * 168 + 20, h, 5, ink); b.round(l - 6, y + 4, 2 * 168 + 12, h - 8, 3, b.shade(y, y + h, "#f0f8fa", "#94a4a8")); }
  for (const wx of [l, r]) { disc(pen, wx, 694, 15, ink); disc(pen, wx, 694, 9, "#7c8c90"); disc(pen, wx, 694, 3, ink); }
  for (const [dx, n] of [[-104, 5], [-52, 3]] as const) for (let k = 0; k < n; k++) b.shape(k % 2 === 0 ? "#fffdf2" : "#dfe6e4", [x + dx - 17, 634 - k * 9 + 14], [x + dx - 20, 634 - k * 9 - 6], [x + dx + 20, 634 - k * 9 - 6], [x + dx + 17, 634 - k * 9 + 14]);
}
/** The bottle, about its foot's middle: the pale blue stuff in it is what lights it. Its label says nothing any more. */
function bottle(b: Brush, pen: Pen): void {
  const glass = "M-24 -286H24V-238C24 -218 92 -206 104 -150V-18C104 -4 96 0 84 0H-84C-96 0 -104 -4 -104 -18V-150C-92 -206 -24 -218 -24 -238Z", ink = "#16303c";
  b.form("#bfe4f470", glass, 0, 0, 1, [ink, 9]);
  b.within(new Path2D(glass), () => {
    b.rect(-110, -176, 220, 180, b.shade(-176, 0, "#4fb0ea", "#74c8f6", "#a8e2ff"));
    b.oval(0, -176, 102, 10, "#c4ecff");
    for (const [dx, dy, r] of [[-52, -44, 6], [-30, -96, 4], [40, -70, 5], [62, -128, 4], [10, -30, 4], [-70, -140, 5]] as const) { disc(pen, dx, dy, r, "#ffffffc0"); disc(pen, dx + 1, dy + 1, r * 0.55, "#9fe0ff"); }
    b.form("#ffffffb0", "M-90 -140C-86 -166 -70 -182 -52 -192L-44 -184C-62 -172 -74 -156 -76 -136V-24H-90Z", 0, 0, 1);
    b.form("#1c6ca060", "M92 -150V0H72C84 -40 84 -110 78 -160Z", 0, 0, 1);
  });
  b.round(-30, -296, 60, 18, 7, ink); b.round(-26, -293, 52, 11, 5, "#e8faff");
  b.shape(ink, [-52, -124], [66, -128], [68, -46], [-50, -42]); b.shape("#fffdf2", [-48, -120], [62, -124], [64, -50], [-46, -46]);
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.mist), random = randomSource(229), { x, foot } = BOTTLE;
  corridor(b, pen, random);
  dusk(pen, "18 22 20", { x, y: 440, w: 430, h: 380 }, { top: 0.42, low: 0.42, side: 0.22, most: 0.86 });
  b.glow(x, 420, 440, 360, `${signal}2c`);
  trolley(b, pen);
  pen.save(); pen.translate(x, foot + 2); bottle(b, pen); pen.restore();
  // What has come out of it so far, along the foot of the wall.
  for (const [dx, y, w, h, c] of [[330, 672, 460, 40, "30"], [-300, 676, 380, 38, "30"], [860, 688, 420, 26, "20"]] as const) b.glow(x + dx, y, w, h, `${light}${c}`);
  b.rect(-1920, 650, 3840, 70, b.shade(650, FLOOR, `${deep}00`, `${deep}60`));
}

export const mist: Room = {
  wall,
  tints: { lino: "#8a8a5c", other: "#5c7a60", gap: "#14140a", lamp: signal },
  // Linoleum in squares, two greens; before the trolley the mist lies on it and the squares are gone.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec2 at = pos / vec2(1.5,1.05), cell = fract(at)-.5; float odd = mod(floor(at.x)+floor(at.y),2.), own = fract(sin(dot(floor(at),vec2(12.99,78.2)))*437.5);
    float down = pos.y + 6., from = pos.x + ${(-BOTTLE.x / 100).toFixed(2)};
    float lies = exp(-pow((from - 1.2)*.26 + .12*sin(pos.y*2.+clock*.2),2.)) * exp(-pow(down*.62,2.)) * (.8 + .2*sin(pos.x*1.7 - clock*.35 + sin(pos.y*3.)));
    vec3 color = mix(mix(lino, other, .7*odd*(1.-lies))*(.86+.2*own*(1.-lies)), gap, .6*(1.-lies)*min(line(cell.x,.005)+line(cell.y,.01),1.)) * (.07 + .13*near);
    color += shine(pos, vec2(.012,.04)) * .16 * (1.-lies);
    color += lamp * (.26*lies + .1*exp(-from*from*.1)*exp(-down*.5));
    return color * (.95+.1*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  moves: [
    // It comes over the bottle's lip and down its side, and goes along the wall's foot to both sides, slowly.
    ...[0, 0.5].map((late): Part => ({ w: 170, h: 110, at: [BOTTLE.x + 30, BOTTLE.foot - BOTTLE.tall + 4], color: light, does: steam({ up: -300, right: 150, sways: 12, every: 10, late, seen: 0.6, grows: 1 }) })),
    ...([[170, 646, 700, 0], [170, 664, 760, 0.25], [170, 652, 720, 0.5], [170, 662, 740, 0.75], [-170, 660, -420, 0.2], [-170, 650, -400, 0.7]] as const).map(([dx, y, right, late]): Part => ({ w: 460, h: 150, at: [BOTTLE.x + dx, y], color: light, does: steam({ up: -14, right, sways: 16, every: 24, late, seen: 0.55, grows: 0.5 }) })),
    { w: 620, h: 560, at: [BOTTLE.x, 430], color: signal, lit: true, does: shines({ seen: 0.13, by: 0.03, every: 5.2 }) },
  ],
};
