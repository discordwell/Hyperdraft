import * as THREE from "three";
import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";
import { disc, dusk } from "./strokes.ts";

// The bay under the ramp where the wheelchairs are put away (2026-12-23). There are three places. Two are kept: a hook with a
// folded blanket over each. The third is under the lamp, and it has been filled with boxes; somebody comes back to it every
// night all the same, and the wall behind it is black from their wheels.

const { deep, light, signal } = ROOM_INKS.ramp;

/** The ramp's upper edge, from its landing at the left down to the floor at the right; how thick it is. */
const HIGH = { x: -1000, y: 34 } as const, LOW = { x: 1560, y: FLOOR } as const, THICK = 62;
const slope = (x: number): number => HIGH.y + ((x - HIGH.x) / (LOW.x - HIGH.x)) * (LOW.y - HIGH.y);
/** The third place: its middle, half its width; the other two stand to the right of it. */
const BAY = { x: -596, half: 236 } as const;
const LAMP = { x: -596, y: 250 } as const;

function brick(b: Brush, pen: Pen, random: () => number): void {
  b.rect(-1920, 0, 3840, 1080, b.shade(0, FLOOR, "#5f7a63", "#6d8a6d", "#4a5f50"));
  // Painted to the height of a hand, and tiled above.
  pen.fillStyle = "#2a3b3070";
  for (let y = 0, row = 0; y < 420; y += 42, row++) { pen.fillRect(-1920, y, 3840, 3); for (let x = -1920 + (row % 2) * 46; x < 1920; x += 92) pen.fillRect(x, y, 3, 42); }
  b.rect(-1920, 420, 3840, FLOOR - 420, b.shade(420, FLOOR, "#3f5a4c", "#2c4236"));
  b.rect(-1920, 412, 3840, 12, "#d8c56a");
  for (let k = 0; k < 14; k++) { const x = -1900 + random() * 3800; b.rect(x, 430 + random() * 180, 40 + random() * 110, 3, "#1d2d2580"); }
}

/** The ramp across the room: its slab, the two marks of every wheel that came down it, its rail. */
function slab(b: Brush): void {
  b.shape("#0a120e80", [HIGH.x, slope(HIGH.x) + THICK], [LOW.x, LOW.y], [LOW.x - 260, LOW.y], [HIGH.x, slope(HIGH.x) + THICK + 90]);
  b.rect(-1920, HIGH.y, HIGH.x + 1920, THICK, b.shade(HIGH.y, HIGH.y + THICK, "#dbe2cc", "#94a08c", "#58675a"));
  b.shape(b.shade(HIGH.y, FLOOR, "#aab49c", "#8b9782", "#5f6d5e"), [HIGH.x, HIGH.y], [LOW.x, LOW.y], [LOW.x - 230, LOW.y], [HIGH.x, HIGH.y + THICK]);
  b.stroke("#eef3dc", 8, [-1920, HIGH.y], [HIGH.x, HIGH.y], [LOW.x, LOW.y]);
  // Posts under it, and the rail over it.
  for (const x of [-1240, 300, 860]) { const y = x < HIGH.x ? HIGH.y : slope(x); b.rect(x - 17, y + THICK, 34, FLOOR - y - THICK, b.across(x - 17, x + 17, "#a7b298", "#4c5b4e")); b.rect(x - 38, FLOOR - 16, 76, 16, "#4c5b4e"); }
  for (const up of [70, 130]) b.stroke("#d8c56a", 10, [HIGH.x, HIGH.y - up], [LOW.x - 60, slope(LOW.x - 60) - up]);
  for (let x = HIGH.x + 200; x < LOW.x; x += 230) b.stroke("#d8c56a", 9, [x, slope(x) - 4], [x, slope(x) - 130]);
}

/** A place painted on the wall and the floor's edge: a frame, a hook. `kept` it has its blanket. */
function bay(b: Brush, x: number, kept: string | null): void {
  const w = kept === null ? BAY.half : 124, top = 372;
  b.stroke("#e8dfa4", 11, [x - w, FLOOR], [x - w, top], [x + w, top], [x + w, FLOOR]);
  b.stroke("#aeb79a", 10, [x, top + 26], [x, top + 58], [x + 16, top + 64], [x + 22, top + 48]);
  if (kept === null) return;
  b.form(kept, "M-74 0C-40 -14 44 -14 78 0L72 124C36 136 -34 136 -70 124Z", x + 6, top + 58, 1, ["#1b2a22", 6]);
  for (const y of [30, 66, 102]) b.stroke("#ffffff70", 7, [x - 62, top + 58 + y], [x + 76, top + 58 + y]);
}

/** What the third chair's wheels did to the wall behind its place, each time it backed in and found it full. */
function scuffs(pen: Pen): void {
  pen.lineCap = "round";
  for (const [dx, y, r, from, to, w, c] of [[-120, 566, 116, 2.7, 4.9, 15, "#141a16d0"], [-104, 574, 122, 3.0, 5.1, 9, "#141a1690"], [-134, 556, 108, 2.9, 4.4, 8, "#141a16a0"], [128, 566, 116, 4.5, 6.6, 15, "#141a16d0"], [112, 576, 124, 4.4, 6.2, 9, "#141a1690"], [142, 552, 104, 5.0, 6.5, 8, "#141a16a0"]] as const) {
    pen.strokeStyle = c;
    pen.lineWidth = w;
    pen.beginPath();
    pen.arc(BAY.x + dx, y, r, from, to);
    pen.stroke();
  }
}

/** What has been put there instead: boxes, a crutch, a pail, a thing under a sheet of paper. */
function boxes(b: Brush, pen: Pen): void {
  const box = (x: number, y: number, w: number, h: number, c: readonly [string, string, string], tilt = 0): void => { pen.save(); pen.translate(x, y); pen.rotate(tilt); b.rect(-w / 2, -h, w, h, b.shade(-h, 0, c[0], c[1])); b.shape(c[2], [-w / 2, -h], [w / 2, -h], [w / 2 - 14, -h - 20], [-w / 2 + 14, -h - 20]); b.rect(-15, -h - 20, 30, h * 0.45 + 20, "#f3dca8a0"); b.stroke("#3b2614", 4, [-w / 2, -h], [w / 2, -h], [w / 2, 0], [-w / 2, 0], [-w / 2, -h]); pen.restore(); };
  const tan = ["#eebf7e", "#b87d42", "#ffdca2"] as const, dark = ["#d79a58", "#94602f", "#f0c083"] as const;
  box(BAY.x - 112, FLOOR, 196, 150, tan);
  box(BAY.x + 104, FLOOR, 214, 118, dark);
  box(BAY.x + 88, FLOOR - 138, 150, 104, tan, 0.04);
  box(BAY.x - 122, FLOOR - 170, 146, 92, dark, -0.06);
  box(BAY.x - 96, FLOOR - 282, 104, 66, tan, 0.09);
  // A wet floor's cone on top of it, since it had to go somewhere, and a crutch.
  b.form(b.across(-40, 40, "#ff9a4a", "#ff7a2a", "#b8481a"), "M-14 -118H14L44 0H-44Z", BAY.x + 92, FLOOR - 262, 1, ["#4a1c0c", 5]);
  b.shape("#fff4e0", [BAY.x + 71, FLOOR - 320], [BAY.x + 113, FLOOR - 320], [BAY.x + 120, FLOOR - 296], [BAY.x + 64, FLOOR - 296]);
  b.round(BAY.x + 34, FLOOR - 268, 116, 14, 6, "#c8541e");
  b.stroke("#7a4a20", 15, [BAY.x + 206, FLOOR - 2], [BAY.x + 172, FLOOR - 330]);
  b.stroke("#e0a860", 8, [BAY.x + 206, FLOOR - 2], [BAY.x + 172, FLOOR - 330]);
  b.stroke("#e0a860", 13, [BAY.x + 140, FLOOR - 326], [BAY.x + 204, FLOOR - 334]);
  // Dust on all of it but a clean stripe where a wheel has pushed at the lowest one.
  b.stroke("#141a16b0", 12, [BAY.x - 206, FLOOR - 40], [BAY.x - 110, FLOOR - 46], [BAY.x - 20, FLOOR - 38]);
  b.stroke("#141a1680", 9, [BAY.x - 206, FLOOR - 66], [BAY.x - 128, FLOOR - 70]);
}

function bulb(b: Brush, pen: Pen): void {
  const y0 = slope(LAMP.x) + THICK;
  b.stroke("#1b221c", 6, [LAMP.x, y0 - 4], [LAMP.x, LAMP.y - 30]);
  b.round(LAMP.x - 13, LAMP.y - 38, 26, 30, 6, "#2f3a30");
  disc(pen, LAMP.x, LAMP.y + 8, 24, "#fffbe6");
}

export const ramp: Room = {
  wall(pen) {
    const b = brush(pen, ROOM_INKS.ramp), random = randomSource(3);
    brick(b, pen, random);
    bay(b, -146, "#c4545a");
    bay(b, 122, "#5578b8");
    slab(b);
    dusk(pen, "14 21 18", { x: BAY.x + 90, y: 440, w: 470, h: 340 }, { top: 0.42, low: 0.4, side: 0.26, most: 0.86 });
    b.glow(LAMP.x, 400, 560, 430, `${light}40`);
    bay(b, BAY.x, null);
    scuffs(pen);
    boxes(b, pen);
    bulb(b, pen);
    b.glow(LAMP.x, LAMP.y + 6, 230, 190, `${light}60`);
    b.rect(-1920, 640, 3840, 80, b.shade(640, FLOOR, `${deep}00`, `${deep}80`));
  },
  tints: { lino: "#6d8a72", gap: "#131c17", lamp: light, tread: signal },
  // Lino, and on it the two lines of every wheel that has come to the third place and gone away again.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec2 at = pos / vec2(1.5,1.1), f = fwidth(at) + .001;
    vec2 edge = min(fract(at), 1.-fract(at)) / (f + .006);
    float check = mod(floor(at.x)+floor(at.y),2.);
    vec3 color = mix(gap, lino*(.78+.3*check), smoothstep(.2,1.2,min(edge.x,edge.y))) * (.1 + .16*near);
    float deepin = pos.y + 6.;
    for (int k = 0; k < 3; k++) {
      float way = float(k), bend = -5.96 + (way-1.)*.5 + (.35+way*.42)*deepin*deepin*.22, worn = .55 - .12*way;
      for (int side = 0; side < 2; side++) { float off = abs(pos.x - bend - (float(side)-.5)*1.5); color *= 1. - worn*(1.-smoothstep(.03,.12,off)); }
    }
    float from = pos.x + 5.96; color += lamp * .2 * exp(-from*from*.1) * exp(-deepin*.55);
    color += shine(pos, vec2(.012,.05)) * .13;
    return color * (.92+.16*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  lives({ patch, soft }) {
    const glow = patch({ x: LAMP.x - 420, y: -40, w: 840, h: 760 }, 1, new THREE.MeshBasicMaterial({ map: soft, color: light, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    // The bulb burns: painted on the wall alone it was a white ball.
    patch({ x: LAMP.x - 80, y: LAMP.y - 72, w: 160, h: 160 }, 1.1, new THREE.MeshBasicMaterial({ map: soft, color: "#fff6c8", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    return (time) => { glow.material.opacity = 0.15 + 0.02 * Math.sin(time * 1.6); };
  },
};
