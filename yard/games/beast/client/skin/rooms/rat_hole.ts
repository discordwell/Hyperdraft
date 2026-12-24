import * as THREE from "three";
import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";
import { TAU, dusk } from "./strokes.ts";

// Lab Rats (2026-12-23): the corridor before Lab Two, lemon tiles and a rail for trolleys. They have gone through its wall, and
// it is a mousehole like any other, only that a man could go in. Theirs is the light in there, and the table is laid.

const { deep, light, signal } = ROOM_INKS.rat_hole;

/** The hole: its middle, half its width, its top. */
const HOLE = { x: 665, half: 172, top: 392 } as const;
const EDGE = [[-176, 0], [-168, -50], [-182, -84], [-160, -118], [-172, -160], [-148, -196], [-152, -226], [-120, -248], [-112, -280], [-78, -286], [-58, -312], [-26, -304], [4, -320], [34, -300], [66, -308], [88, -280], [120, -272], [130, -238], [158, -216], [152, -180], [174, -150], [162, -110], [180, -76], [168, -40], [176, 0]] as const;
const line = (grow: number): string => `M${EDGE.map(([x, y]) => `${(HOLE.x + x * (1 + grow / 172)).toFixed(1)} ${(FLOOR + y * (1 + grow / 310)).toFixed(1)}`).join("L")}Z`;

function corridor(b: Brush, pen: Pen, random: () => number): void {
  b.rect(-1920, 0, 3840, 1080, b.shade(0, FLOOR, "#d8d088", "#e4dc98", "#98904c"));
  pen.fillStyle = "#7c743860"; pen.beginPath();
  for (let y = 0; y < FLOOR; y += 74) { pen.rect(-1920, y, 3840, 3); for (let x = -1920; x < 1920; x += 74) pen.rect(x, y, 3, 74); }
  pen.fill();
  for (let k = 0; k < 40; k++) b.rect(-1917 + Math.floor(random() * 52) * 74, Math.floor(random() * 9) * 74 + 3, 71, 71, random() > 0.4 ? "#fffbd038" : "#5c542030");
  // The green band, the trolleys' rail, a cable's tray.
  b.rect(-1920, 299, 3840, 71, "#3c7c60"); b.rect(-1920, 299, 3840, 5, "#8cc8a0");
  b.rect(-1920, 40, 3840, 34, "#2c2a18"); b.rect(-1920, 44, 3840, 8, "#c8c49c"); for (const [y, c] of [[56, "#c84a3c"], [62, "#3c6ab0"]] as const) b.rect(-1920, y, 3840, 4, c);
  b.rect(-1920, 508, 3840, 34, "#2c2a18"); b.rect(-1920, 512, 3840, 26, b.shade(512, 538, "#f4f0d8", "#a8a47c")); for (let x = -1840; x < 1920; x += 296) b.round(x, 500, 26, 50, 6, "#5c5834");
  b.rect(-1920, 664, 3840, 44, "#2c2a18"); b.rect(-1920, 668, 3840, 40, "#3c7c60");
}
/** Small holes, where they first tried it. */
function tries(b: Brush): void {
  for (const [x, s] of [[-1560, 0.3], [-640, 0.2], [-560, 0.26], [150, 0.34], [1330, 0.22], [1500, 0.36]] as const) { b.form("#fff8d0", `M${EDGE.map(([ex, ey]) => `${ex * 1.14} ${ey * 1.08}`).join("L")}Z`, x, FLOOR, s); b.form("#141008", `M${EDGE.map(([ex, ey]) => `${ex} ${ey}`).join("L")}Z`, x, FLOOR, s); }
}
/** What is in it: earth and pipes, a cotton reel as big as a stool for a table, a cloth, cheese, a candle in a bottle; a bed in a tin. */
function home(b: Brush, pen: Pen): void {
  const { x, half } = HOLE, ink = "#24120a", back = 640;
  b.rect(x - 200, 380, 400, 330, b.shade(390, back, "#a8602c", "#e89a48", "#b8682c"));
  // Its walls: bricks at the edge, and somebody has papered the rest with a map of the building.
  for (let k = 0; k < 7; k++) for (const s of [-1, 1]) b.round(x + s * (half - 14) - 26 + (k % 2) * 8, 420 + k * 38, 52, 34, 4, k % 2 ? "#8a4428" : "#a05430");
  b.rect(x - 200, back, 400, 70, b.shade(back, FLOOR, "#6c3a1c", "#a86830"));
  b.rect(x - 96, 430, 104, 78, ink); b.rect(x - 91, 435, 94, 68, "#d8e4e0"); pen.strokeStyle = "#4c7a98"; pen.lineWidth = 3; pen.beginPath(); for (const d of [[-86, 448, -30, 448], [-30, 448, -30, 492], [-60, 448, -60, 480], [-60, 480, -6, 480], [-10, 440, -10, 470]] as const) { pen.moveTo(x + d[0], d[1]); pen.lineTo(x + d[2], d[3]); } pen.stroke(); b.stroke("#d83c30", 5, [x - 84, 496], [x - 60, 470], [x - 28, 474], [x - 8, 446]);
  // The bed: a sardine tin, its lid rolled back, a folded glove for a quilt.
  b.round(x + 34, 592, 134, 58, 12, ink); b.round(x + 40, 598, 122, 46, 8, b.across(x + 40, x + 162, "#b8c8c8", "#6c8088")); b.round(x + 48, 580, 100, 26, 11, ink); b.round(x + 52, 584, 92, 18, 8, "#d85a6c"); b.round(x + 112, 570, 40, 24, 9, ink); b.round(x + 116, 574, 32, 16, 6, "#fff4dc"); pen.strokeStyle = ink; pen.lineWidth = 10; pen.beginPath(); pen.arc(x + 40, 586, 15, 0, TAU); pen.stroke(); pen.strokeStyle = "#c8d8d8"; pen.lineWidth = 5; pen.stroke();
  // The table: a reel, its thread red still; the cloth; a wedge of cheese; a bottle with the candle.
  const t = x - 52;
  b.oval(t, 700, 82, 15, ink); b.oval(t, 697, 75, 11, "#d8a868"); b.rect(t - 52, 606, 104, 88, ink); b.rect(t - 47, 606, 94, 86, b.across(t - 47, t + 47, "#e85a48", "#a82c2c")); pen.strokeStyle = "#7c1c20"; pen.lineWidth = 2.5; pen.beginPath(); for (let y = 616; y < 690; y += 8) { pen.moveTo(t - 47, y); pen.lineTo(t + 47, y + 3); } pen.stroke();
  b.oval(t, 604, 84, 16, ink); b.oval(t, 601, 77, 12, "#fff0d0"); b.form("#fff8e4", "M-60 0L60 0L40 30L20 6L0 34L-22 6L-42 28Z", t, 602, 1);
  b.form("#ffd048", "M-34 0V-22L30 -38V0Z", t - 28, 600, 1, [ink, 6]); b.oval(t - 40, 588, 5, 5, "#c8881c"); b.oval(t - 16, 584, 6, 6, "#c8881c");
  b.form("#4c8a5c", "M-13 0V-28C-13 -36 -6 -38 -6 -46V-54H6V-46C6 -38 13 -36 13 -28V0Z", t + 42, 602, 1, [ink, 6]); b.rect(t + 37, 524, 10, 28, "#fff8e4");
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.rat_hole), random = randomSource(229), { x } = HOLE;
  corridor(b, pen, random);
  tries(b);
  dusk(pen, "24 20 10", { x, y: 520, w: 400, h: 330 }, { top: 0.56, low: 0.3, side: 0.12, most: 0.87 });
  b.glow(x, 540, 430, 330, `${signal}34`);
  // The wall is as thick as this: broken tile, then brick, then in.
  b.form("#24120a", line(34), 0, 0, 1); b.form("#fff4c8", line(27), 0, 0, 1); b.form("#8a4428", line(13), 0, 0, 1); b.form("#24120a", line(5), 0, 0, 1);
  b.within(new Path2D(line(0)), () => { home(b, pen); b.glow(x - 10, 530, 190, 170, "#ffd07060"); });
  // What came out of it lies before it still.
  for (const [dx, w, c] of [[-262, 40, "#e4dc98"], [-222, 26, "#a05430"], [214, 44, "#a05430"], [262, 24, "#e4dc98"], [300, 32, "#3c7c60"], [-310, 22, "#3c7c60"]] as const) { b.shape("#1a140a", [x + dx - w / 2 - 5, FLOOR + 2], [x + dx - w * 0.3, FLOOR - w * 0.62 - 5], [x + dx + w * 0.44, FLOOR - w * 0.5 - 4], [x + dx + w / 2 + 6, FLOOR + 2]); b.shape(c, [x + dx - w / 2, FLOOR], [x + dx - w * 0.28, FLOOR - w * 0.6], [x + dx + w * 0.4, FLOOR - w * 0.48], [x + dx + w / 2, FLOOR]); }
}

export const rat_hole: Room = {
  wall,
  tints: { lino: "#8a8a5c", other: "#5c7a60", gap: "#14140a", lamp: signal },
  // Linoleum in squares, two greens; and their road over it, from the hole to wherever there is something to eat.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec2 at = pos / vec2(1.5,1.05), cell = fract(at)-.5; float odd = mod(floor(at.x)+floor(at.y),2.), own = fract(sin(dot(floor(at),vec2(12.99,78.2)))*437.5);
    vec3 color = mix(mix(lino, other, .7*odd)*(.86+.2*own), gap, .6*min(line(cell.x,.005)+line(cell.y,.01),1.)) * (.07 + .13*near);
    float down = pos.y + 6., from = pos.x - ${(HOLE.x / 100).toFixed(2)};
    color += lamp * .2 * (1.-smoothstep(1.3+.35*down,2.1+.5*down,abs(from))) * exp(-.55*down);
    float way = from + .55*down*sin(down*.55+.4) + .3*down, foot_ = floor(down*3.2), side_ = .2*(mod(foot_,2.)*2.-1.);
    vec2 paw = vec2((way-side_)*1., (fract(down*3.2)-.5)/3.2*1.); color *= 1. - .5*(1.-smoothstep(.07,.1,length(paw)));
    color += shine(pos, vec2(.012,.04)) * .16;
    return color * (.95+.1*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  lives({ patch, picture, soft }) {
    const x = HOLE.x - 10, flame = patch({ x: x - 9, y: 492, w: 18, h: 34 }, 2, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: picture(72, 136, (pen) => { for (const [s, c] of [[1, "#ff9a30"], [0.7, "#ffe070"], [0.4, "#fffdf0"]] as const) { pen.fillStyle = c; pen.beginPath(); pen.moveTo(36, 132 - 128 * s); pen.bezierCurveTo(36 + 40 * s, 132 - 60 * s, 36 + 34 * s, 132, 36, 132); pen.bezierCurveTo(36 - 34 * s, 132, 36 - 40 * s, 132 - 60 * s, 36, 132 - 128 * s); pen.fill(); } }) }));
    const glow = patch({ x: HOLE.x - 330, y: 270, w: 660, h: 520 }, 3, new THREE.MeshBasicMaterial({ map: soft, color: signal, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    return (time) => {
      const flick = 0.12 * Math.sin(time * 8.3) * Math.sin(time * 2.9);
      flame.scale.set(0.18 * (1 - flick * 0.5), 0.34 * (1 + flick), 1);
      flame.position.y = (540 - (526 - 17 * (1 + flick))) / 100;
      glow.material.opacity = 0.13 + 0.14 * flick;
    };
  },
};
