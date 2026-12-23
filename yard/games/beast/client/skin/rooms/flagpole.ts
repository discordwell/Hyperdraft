import * as THREE from "three";
import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";
import { dusk, placed } from "./strokes.ts";
import { sky, town } from "./yard.ts";

// The Flagpole (2026-12-23): the parade ground, its pole with a light at the foot of it. There has been no flag on it for years.
// Somebody with a hundred arms lives up there, and it is washing day: on every line, gloves.

const { deep, light, signal } = ROOM_INKS.flagpole;

const POLE = { x: 665, top: -20 } as const;
/** The lines, from the pole down to a peg in the ground: how far off that is, where on the pole they are tied, how far they sag. */
const LINES = [[-376, 30, 34], [-216, 130, 18], [216, 130, 18], [376, 30, 34]] as const;
const COLORS = ["#ff6a5a", "#ffc84a", "#7ad0a0", "#f4ecff", "#ff9ac0", "#8ab8ff"] as const;

/** A glove hung by its cuff, which is at 0,0: four fingers, a thumb. */
function glove(b: Brush, color: string, thumb: number): void {
  b.form(color, `M-13 0H13V18C17 26 18 34 17 44L15 62C14 68 8 68 7 62L6 50L5 68C4 74 -3 74 -4 68L-4 50L-7 66C-9 72 -15 70 -15 64L-14 46C-17 38 -16 28 -13 18Z`, 0, 0, 1, ["#0e1030", 6]);
  b.form(color, `M${thumb * 12} 24C${thumb * 26} 26 ${thumb * 30} 38 ${thumb * 26} 48C${thumb * 22} 54 ${thumb * 16} 50 ${thumb * 15} 44Z`, 0, 0, 1, ["#0e1030", 5]);
  b.form(color, "M-12 4H12V18C16 26 16 34 15 42H-13C-15 34 -14 26 -12 18Z", 0, 0, 1); b.rect(-15, -2, 30, 14, "#0e1030"); b.rect(-12, 1, 24, 8, "#ffffff90");
}
const along = ([to, from, sag]: (typeof LINES)[number], t: number): readonly [number, number] => [POLE.x + to * t, from + (FLOOR - 26 - from) * t + Math.sin(t * Math.PI) * sag];

function washing(b: Brush, pen: Pen, random: () => number): void {
  LINES.forEach((line, n) => {
    pen.strokeStyle = "#0e1030"; pen.lineWidth = 8; pen.beginPath(); for (let t = 0; t <= 1.001; t += 0.05) pen.lineTo(...along(line, t)); pen.stroke();
    pen.strokeStyle = "#e8e4ff"; pen.lineWidth = 3; pen.stroke();
    const outer = Math.abs(line[0]) > 300, count = outer ? 11 : 8;
    for (let k = 0; k < count; k++) { const [x, y] = along(line, (outer ? 0.13 : 0.16) + k * (outer ? 0.069 : 0.082)); placed(pen, x, y, (random() - 0.5) * 0.3, outer ? 0.86 : 0.74, () => glove(b, COLORS[(k * 5 + n * 2) % 6]!, k % 2 ? 1 : -1)); b.rect(x - 3, y - 11, 6, 16, "#ffe0a0"); }
    const [px, py] = along(line, 1); b.stroke("#0e1030", 13, [px - Math.sign(line[0]) * 8, py - 14], [px + Math.sign(line[0]) * 6, FLOOR]); b.stroke("#a8a0d0", 6, [px - Math.sign(line[0]) * 8, py - 14], [px + Math.sign(line[0]) * 6, FLOOR]);
  });
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.flagpole), random = randomSource(197), x = POLE.x;
  sky(b, pen, random, 560, 300, "#121440", "#282c78", "#5450a8");
  town(b, pen, random, 560, "#1e2058", "#ffb8a0");
  // The barracks across the parade ground, low and long, all its blinds down.
  b.rect(-1920, 470, 3840, 238, b.shade(470, FLOOR, "#4c4c98", "#34346e")); b.shape("#24265c", [-1920, 440], [1920, 440], [1920, 478], [-1920, 478]); b.rect(-1920, 478, 3840, 6, "#7a78c0");
  for (let at = -1880; at < 1920; at += 170) { b.rect(at, 520, 92, 104, "#1a1c48"); b.rect(at + 6, 526, 80, 92, "#5c5aa0"); for (let y = 536; y < 616; y += 12) b.rect(at + 6, y, 80, 3, "#2c2e68"); }
  dusk(pen, "13 14 40", { x, y: 330, w: 400, h: 420 }, { top: 0.4, low: 0.42, side: 0.14, most: 0.86 });
  // The light at its foot, straight up.
  pen.save(); pen.globalCompositeOperation = "lighter"; b.shape(b.shade(0, FLOOR, `${light}10`, `${light}30`), [x - 330, -10], [x + 330, -10], [x + 60, FLOOR], [x - 60, FLOOR]); pen.restore();
  b.glow(x, 650, 330, 180, `${signal}38`);
  b.rect(x - 15, -10, 30, FLOOR + 10, "#0e1030"); b.rect(x - 10, -10, 20, FLOOR + 10, b.across(x - 10, x + 10, "#a8a0d0", "#ffffff", "#8880b8"));
  // Worn bright where it holds on, all the way down.
  for (let y = 60; y < 620; y += 52) b.stroke("#6058a0", 5, [x - 9, y + 10], [x + 9, y]);
  washing(b, pen, random);
  b.shape("#0e1030", [x - 96, FLOOR], [x - 74, 652], [x + 74, 652], [x + 96, FLOOR]); b.shape(b.shade(656, FLOOR, "#fff4dc", "#8a80b8"), [x - 86, FLOOR], [x - 68, 658], [x + 68, 658], [x + 86, FLOOR]);
  b.round(x - 52, 636, 104, 22, 9, "#0e1030"); b.round(x - 46, 640, 92, 10, 5, "#ffffff");
  b.rect(-1920, 640, 3840, 68, b.shade(640, FLOOR, `${deep}00`, `${deep}60`));
}

export const flagpole: Room = {
  wall,
  tints: { flag: "#6c6aa8", gap: "#0e1030", lamp: light },
  // The parade ground: large flags laid on a slant, a white line for feet to stand on, the light in a ring about the pole.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec2 at = vec2(pos.x + pos.y*.5, pos.y) / vec2(1.9,1.2), cell = fract(at)-.5;
    float own = fract(sin(dot(floor(at),vec2(12.99,78.2)))*437.5), seam = min(line(cell.x,.006) + line(cell.y,.011), 1.);
    vec3 color = mix(flag*(.74+.32*own), gap, .75*seam) * (.07 + .13*near);
    vec2 to = vec2(pos.x - ${(POLE.x / 100).toFixed(2)}, (pos.y + 5.7)*1.6);
    color += lamp * .13 * exp(-.5*length(to)) + lamp * .05 * line(length(to)-2.9,.035);
    color += shine(pos, vec2(.02,.07)) * .1;
    return color * (.93+.13*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  lives({ patch, picture, soft }) {
    // One more on the pole's own rope, which waves; it has nothing in it.
    const own = patch({ x: POLE.x - 90, y: 60, w: 80, h: 100 }, 2, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: picture(160, 200, (pen) => placed(pen, 80, 20, 0, 2, () => glove(brush(pen, ROOM_INKS.flagpole), "#ff6a5a", 1))) }));
    const glow = patch({ x: POLE.x - 300, y: 380, w: 600, h: 420 }, 3, new THREE.MeshBasicMaterial({ map: soft, color: signal, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    return (time) => {
      const a = 0.22 + 0.16 * Math.sin(time * 2.2), up = 40;
      own.rotation.z = a;
      own.position.x = (POLE.x + 14 + Math.sin(a) * up) / 100;
      own.position.y = (540 - (470 + Math.cos(a) * up)) / 100;
      glow.material.opacity = 0.12 + 0.01 * Math.sin(time * 1.3);
    };
  },
};
