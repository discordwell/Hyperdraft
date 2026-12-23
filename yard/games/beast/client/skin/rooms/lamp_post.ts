import * as THREE from "three";
import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";
import { TAU, dusk, placed, small } from "./strokes.ts";
import { sky } from "./yard.ts";

// Loose Dogs (2026-12-23): the lane along the Director's hedge, with one street lamp. On the lamp sits a guard, as far up as one
// can: his head is out of the picture. One of his boots is not on him any more, nor is a piece of his trousers.

const { deep, light, signal } = ROOM_INKS.lamp_post;

/** The lamp: its pole, and the brim of its hood. */
const LAMP = { x: 370, y: 236, half: 150 } as const, HEDGE = 292;

/** A clipped hedge, leaf by leaf, from one small picture of leaves. */
function hedge(b: Brush, pen: Pen, random: () => number): void {
  const leaves = small(320, 220, (p) => { p.fillStyle = "#2f6a34"; p.fillRect(0, 0, 320, 220); for (const [n, c] of [[150, "#1b4526"], [190, "#4a8a3c"], [120, "#78b04a"], [40, "#a8d060"]] as const) { p.fillStyle = c; p.beginPath(); for (let k = 0; k < n; k++) { const x = random() * 320, y = random() * 220, a = random() * TAU, dx = Math.cos(a) * 11, dy = Math.sin(a) * 11; for (const ox of [0, x > 300 ? -320 : 320]) { p.moveTo(x + ox - dx, y - dy); p.quadraticCurveTo(x + ox - dy * 0.6, y + dx * 0.6, x + ox + dx, y + dy); p.quadraticCurveTo(x + ox + dy * 0.6, y - dx * 0.6, x + ox - dx, y - dy); } } p.fill(); } });
  const edge = new Path2D(`M-1920 ${FLOOR}V${HEDGE}${Array.from({ length: 48 }, (_, k) => `Q${-1880 + k * 80} ${HEDGE - 10 - ((k * 7) % 5) * 3} ${-1840 + k * 80} ${HEDGE}`).join("")}V${FLOOR}Z${[-1500, -780, 1010, 1700].map((x) => `M${x - 92} ${HEDGE - 84}A92 92 0 0 1 ${x + 92} ${HEDGE - 84}A92 92 0 0 1 ${x - 92} ${HEDGE - 84}M${x - 24} ${HEDGE + 10}V${HEDGE - 20}H${x + 24}V${HEDGE + 10}Z`).join("")}`);
  pen.strokeStyle = "#0c2014"; pen.lineWidth = 12; pen.stroke(edge);
  pen.save(); pen.clip(edge);
  for (let x = -1920; x < 1920; x += 320) for (let y = 88; y < FLOOR; y += 220) pen.drawImage(leaves, x, y);
  pen.restore();
  b.rect(-1920, HEDGE + 4, 3840, 60, b.shade(HEDGE + 4, HEDGE + 64, "#d0f08040", "#d0f08000"));
  b.rect(-1920, FLOOR - 90, 3840, 90, b.shade(FLOOR - 90, FLOOR, "#0c201400", "#0c2014c0"));
}
/** A boot, its ankle at 0,0, its toe to the right. */
const boot = (b: Brush): void => { b.form("#3a2a34", "M-22 -34H20V6C44 10 62 18 62 40V46H-24Z", 0, 0, 1, ["#120a12", 8]); b.rect(-25, 40, 88, 10, "#120a12"); b.stroke("#8a7080", 5, [-6, -18], [14, -18]); b.stroke("#8a7080", 5, [-4, -4], [16, -4]); };
/** The guard's lower half: he sits on the hood, holds on to it, and keeps his feet up. */
function guard(b: Brush, pen: Pen): void {
  const ink = "#120a12", { x, y } = LAMP, seat = y - 58;
  b.form("#4a6a9a", `M-74 -210H74L82 -40C84 0 60 14 0 14C-60 14 -84 0 -82 -40Z`, x, seat, 1, [ink, 9]);
  b.rect(x - 78, seat - 44, 156, 22, ink); b.rect(x - 74, seat - 40, 148, 14, "#6a4a3a"); b.round(x - 18, seat - 46, 36, 26, 5, "#f0c860");
  for (const dy of [-190, -140, -90]) b.oval(x, seat + dy, 7, 7, "#f0c860");
  // Arms, down to the brim behind him.
  for (const s of [-1, 1]) { b.stroke(ink, 50, [x + s * 88, -20], [x + s * 112, 70], [x + s * 116, y - 40]); b.stroke("#4a6a9a", 34, [x + s * 88, -20], [x + s * 112, 70], [x + s * 116, y - 40]); b.oval(x + s * 118, y - 26, 26, 21, ink); b.oval(x + s * 118, y - 26, 19, 14, "#f0c0a0"); }
  // Knees over the brim; his left side is torn, and shows what he wears under it.
  for (const s of [-1, 1]) { const line = [[x + s * 40, seat], [x + s * 62, y - 14], [x + s * 50, y + 92]] as const; b.stroke(ink, 68, ...line); b.stroke("#33496e", 51, ...line); }
  b.form("#fff4ea", "M-26 -30L-10 -38L2 -26L18 -34L28 -14L20 4L28 22L8 30L-6 22L-22 32L-30 8Z", x + 60, y - 4, 1, [ink, 5]); for (const [dx, dy] of [[-10, -12], [12, -8], [2, 14]] as const) b.oval(x + 60 + dx, y - 4 + dy, 5.5, 5.5, "#e84a5a");
  pen.save(); pen.translate(x - 52, y + 116); pen.scale(-1, 1); pen.rotate(-0.12); boot(b); pen.restore();
  // The other foot has its sock left, and that has a hole.
  b.form("#e8e0f0", "M-19 -34H19V4C40 8 54 18 54 32C54 42 46 44 36 44H-10C-22 44 -22 30 -20 14Z", x + 52, y + 112, 1, [ink, 8]);
  for (const dy of [-24, -10]) b.rect(x + 34, y + 112 + dy, 36, 6, "#e84a5a"); b.oval(x + 98, y + 144, 9, 9, "#f0c0a0");
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.lamp_post), random = randomSource(181), { x, y, half } = LAMP;
  sky(b, pen, random, HEDGE + 40, 220, "#141c1c", "#24403a", "#4c7a5c");
  hedge(b, pen, random);
  dusk(pen, "8 18 16", { x, y: 390, w: 370, h: 330 }, { top: 0.4, low: 0.44, side: 0.12, most: 0.86 });
  // The pole, and its light: a tent of it down to the lane.
  b.rect(x - 17, y, 34, FLOOR - y, "#0a1010"); b.rect(x - 11, y, 22, FLOOR - y, b.across(x - 11, x + 11, "#5c7a70", "#c8e0b8", "#3a544e"));
  b.shape("#0a1010", [x - 46, FLOOR], [x - 26, FLOOR - 92], [x + 26, FLOOR - 92], [x + 46, FLOOR]); b.shape(b.across(x - 38, x + 38, "#5c7a70", "#a8c49c", "#3a544e"), [x - 38, FLOOR], [x - 20, FLOOR - 86], [x + 20, FLOOR - 86], [x + 38, FLOOR]);
  pen.save(); pen.globalCompositeOperation = "lighter"; b.shape(b.shade(y, FLOOR, `${light}70`, `${signal}10`), [x - half + 20, y + 14], [x + half - 20, y + 14], [x + 390, FLOOR], [x - 390, FLOOR]); pen.restore();
  b.glow(x, y + 40, 330, 210, `${signal}60`);
  // The hood he sits on.
  b.form(b.across(-half, half, "#3a5a52", "#8ab09c", "#2c443e"), `M${-half} 6C${-half + 14} -34 -70 -62 0 -62C70 -62 ${half - 14} -34 ${half} 6Z`, x, y, 1, ["#0a1010", 9]);
  b.oval(x, y + 8, half - 8, 15, light);
  guard(b, pen);
  // The boot he has not got, chewed.
  placed(pen, x + 128, FLOOR - 34, 0.5, 0.92, () => { boot(b); b.shape("#1a2c20", [-30, -46], [24, -46], [18, -26], [6, -36], [-4, -20], [-14, -34], [-26, -18]); });
  b.rect(-1920, 640, 3840, 68, b.shade(640, FLOOR, `${deep}00`, `${deep}70`));
}

export const lamp_post: Room = {
  wall,
  tints: { gravel: "#7a8468", gap: "#0c1812", lamp: light },
  // A gravel lane; the lamp's round of light lies on it, and paws have been round and round in it.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec2 bit = floor(pos*vec2(19.,26.)); float own = fract(sin(dot(bit,vec2(12.99,78.2)))*437.5);
    vec3 color = mix(gap, gravel, .5+.5*own) * (.075 + .13*near);
    vec2 to = vec2(pos.x - ${(LAMP.x / 100).toFixed(2)}, (pos.y + 4.9)*1.5); float far = length(to), turn = atan(to.y,to.x);
    color += lamp * .15 * (1.-smoothstep(2.7,3.5,far)) * (.6+.5*own);
    vec2 step_ = vec2(fract(turn*3.5)-.5, far - 2.35 - .22*sign(fract(turn*1.75)-.5));
    float pad = 1.-smoothstep(.1,.13,length(step_*vec2(.62,1.)));
    color *= 1. - .6*pad;
    return color * (.86+.24*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  lives({ patch, soft }) {
    const flies = Array.from({ length: 6 }, (_, k) => ({ k, mesh: patch({ x: LAMP.x, y: LAMP.y + 60, w: 11, h: 11 }, 2 + k * 0.05, new THREE.MeshBasicMaterial({ map: soft, color: "#fffbe0", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })) }));
    const glow = patch({ x: LAMP.x - 330, y: LAMP.y - 130, w: 660, h: 420 }, 3, new THREE.MeshBasicMaterial({ map: soft, color: signal, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    return (time) => {
      for (const { k, mesh } of flies) { mesh.position.x = (LAMP.x + (70 + k * 17) * Math.sin(time * (1.3 + k * 0.21) + k * 2)) / 100; mesh.position.y = (540 - (LAMP.y + 70 + 34 * Math.sin(time * (2.1 + k * 0.3) + k))) / 100; }
      glow.material.opacity = Math.sin(time * 13) * Math.sin(time * 1.9) > 0.93 ? 0.07 : 0.15;
    };
  },
};
