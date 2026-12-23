import * as THREE from "three";
import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";
import { TAU, dusk, small } from "./strokes.ts";

// No Such Department (2026-12-23): an office for forty with everything out of it but one desk. Where the rest stood the lino is
// not so worn. All along the wall hang the years, a sheet for each, and in every one of them the same weeks are ringed in red.

const { deep, light, signal } = ROOM_INKS.no_department;

/** The desk: its middle, its top; the sheets of years: how wide, how high, how far apart, where they hang. */
const DESK = { x: 372, top: 548 } as const, YEAR = { w: 250, h: 330, every: 286, top: 122, first: -1802 } as const;
/** Which of them is this year's. */
const COLS = 7, ROWS = 8, NOW = 7;

/** A year: a row of squares for every so many weeks, each day struck through, each sixth week ringed. `now`: how far this one has got. */
function year(now: number): HTMLCanvasElement {
  return small(YEAR.w * 2, YEAR.h * 2, (pen) => {
    const b = brush(pen, ROOM_INKS.no_department); pen.scale(2, 2);
    b.rect(0, 0, YEAR.w, YEAR.h, "#3a3e4a"); b.rect(2, 2, YEAR.w - 4, YEAR.h - 4, "#c4c2be"); b.rect(2, 2, YEAR.w - 4, 30, "#8a90a0"); for (const x of [40, 125, 210]) b.oval(x, 11, 5, 5, "#3a3e4a");
    const w = (YEAR.w - 28) / COLS, h = (YEAR.h - 56) / ROWS;
    for (let k = 0; k < COLS * ROWS; k++) {
      const x = 14 + (k % COLS) * w, y = 44 + Math.floor(k / COLS) * h;
      b.rect(x + 2, y + 2, w - 4, h - 4, k > now ? "#d6d4ce" : "#b4b2ae");
      if (k < now) { pen.strokeStyle = "#8a90a0"; pen.lineWidth = 1.7; pen.beginPath(); for (let d = 0; d < 5; d++) { pen.moveTo(x + 5 + d * 5, y + h - 9); pen.lineTo(x + 9 + d * 5, y + 9); } pen.stroke(); }
      if (k % 6 === 5) { pen.strokeStyle = "#d8283c"; pen.lineWidth = 3.4; pen.beginPath(); pen.ellipse(x + w / 2, y + h / 2, w * 0.54, h * 0.5, -0.12, 0.2, TAU + 0.5); pen.stroke(); }
    }
  });
}
/** What is left: a desk of grey steel, its lamp, a red pencil, a cup; the chair pushed back; one hook in forty with a coat on it. */
function desk(b: Brush, pen: Pen): void {
  const { x, top } = DESK, ink = "#1a1c26";
  b.round(x - 214, top - 4, 428, 26, 6, ink); b.round(x - 209, top, 418, 16, 4, b.shade(top, top + 16, "#d8dce4", "#8a90a0"));
  b.rect(x - 200, top + 20, 128, FLOOR - top - 20, ink); b.rect(x - 194, top + 22, 116, FLOOR - top - 24, b.across(x - 194, x - 78, "#8a92a4", "#5c6478")); for (let k = 0; k < 3; k++) { b.rect(x - 186, top + 30 + k * 40, 100, 33, "#3c4254"); b.rect(x - 183, top + 33 + k * 40, 94, 27, "#767e92"); b.round(x - 152, top + 43 + k * 40, 32, 7, 3, "#d8dce4"); }
  b.rect(x + 176, top + 20, 22, FLOOR - top - 20, ink); b.rect(x + 181, top + 20, 12, FLOOR - top - 20, "#767e92");
  // The chair, turned to whoever comes in.
  b.round(x + 14, top - 60, 108, 88, 16, ink); b.round(x + 20, top - 54, 96, 76, 12, "#5c6478"); b.rect(x + 60, top + 28, 14, 74, ink); b.stroke(ink, 12, [x + 22, FLOOR - 6], [x + 67, top + 112], [x + 114, FLOOR - 6]);
  b.stroke(ink, 14, [x - 150, top], [x - 176, top - 92], [x - 92, top - 158]); b.stroke("#b8bcc8", 6, [x - 150, top], [x - 176, top - 92], [x - 92, top - 158]); b.round(x - 182, top - 12, 66, 14, 6, ink);
  pen.save(); pen.translate(x - 84, top - 160); pen.rotate(0.62); b.form(b.across(-36, 40, "#c83c44", "#8a2430"), "M-22 -22H20L48 26H-48Z", 0, 0, 1, [ink, 7]); b.oval(0, 27, 42, 8, light); pen.restore();
  b.round(x - 34, top - 32, 30, 32, 5, ink); b.round(x - 30, top - 28, 22, 26, 3, "#f4f2ea"); b.stroke(ink, 9, [x + 128, top - 7], [x + 186, top - 11]); b.stroke("#e83048", 5, [x + 130, top - 7], [x + 184, top - 11]);
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.no_department), random = randomSource(241), gone = year(99), this_ = year(38), to_come = year(-1), at = (k: number): number => YEAR.first + k * YEAR.every;
  // Paint of no colour, with a paler place wherever something was; a picture rail, a rail of hooks.
  b.rect(-1920, 0, 3840, 1080, b.shade(0, FLOOR, "#8c909e", "#9a9eaa", "#5c606e"));
  for (const [x, y, w, h] of [[-1900, 500, 210, 208], [-1500, 520, 260, 188], [-1060, 486, 180, 222], [-640, 520, 300, 188], [-160, 500, 240, 208], [980, 510, 280, 198], [1400, 492, 210, 216]] as const) { b.rect(x, y, w, h, "#b4b8c234"); b.rect(x, y, w, 3, "#5c606e50"); }
  b.rect(-1920, 70, 3840, 18, "#1a1c26"); b.rect(-1920, 73, 3840, 11, "#6c7282");
  for (let k = 0; k < 13; k++) {
    const x = at(k), y = YEAR.top + (random() - 0.5) * 8; b.rect(x + 7, y + 9, YEAR.w, YEAR.h, "#1a1c2650"); pen.drawImage(k === NOW ? this_ : k < NOW ? gone : to_come, x, y, YEAR.w, YEAR.h);
    b.stroke("#1a1c26", 3, [x + 40, y + 8], [x + 125, 82], [x + 210, y + 8]);
    // The older, the yellower, and the more of it is gone.
    if (k < NOW) b.rect(x, y, YEAR.w, YEAR.h, `rgb(138 122 96 / ${(0.06 * (NOW - k)).toFixed(2)})`); else if (k > NOW) b.rect(x, y, YEAR.w, YEAR.h, "#9a9eaa30");
  }
  dusk(pen, "20 21 30", { x: DESK.x - 10, y: 380, w: 360, h: 330 }, { top: 0.6, low: 0.3, side: 0.1, most: 0.88 });
  pen.save(); pen.globalCompositeOperation = "lighter"; b.shape(b.shade(150, DESK.top, `${light}18`, `${light}50`), [DESK.x - 104, DESK.top - 134], [DESK.x - 34, DESK.top - 176], [DESK.x + 200, DESK.top], [DESK.x - 110, DESK.top]); pen.restore();
  b.glow(DESK.x - 60, 400, 400, 280, `${signal}34`);
  desk(b, pen);
  b.rect(-1920, 650, 3840, 58, b.shade(650, FLOOR, `${deep}00`, `${deep}70`));
}

export const no_department: Room = {
  wall,
  tints: { lino: "#7a7e8c", pale: "#a8acb8", gap: "#14151e", lamp: light },
  // Lino, worn grey but for where the desks were, forty of them in rows.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec2 tile = fract(pos/vec2(1.24,.96))-.5; float own = fract(sin(dot(floor(pos/vec2(1.24,.96)),vec2(12.99,78.2)))*437.5), seam = min(line(tile.x,.005)+line(tile.y,.009),1.);
    vec2 desk_ = abs(fract(vec2(pos.x+.35*pos.y, pos.y)/vec2(4.4,2.6)+vec2(.2,.52))-.5)*vec2(4.4,2.6);
    float was = (1.-smoothstep(1.28,1.32,desk_.x))*(1.-smoothstep(.56,.6,desk_.y));
    vec3 color = mix(lino*(.8+.2*own), pale*1.15, .75*was) * (.07 + .13*near); color = mix(color, gap*.2, .7*seam);
    float from = pos.x - ${((DESK.x - 40) / 100).toFixed(2)}, down = pos.y + 6.;
    color += lamp * .1 * exp(-pow(from*.36,2.)) * exp(-.5*down) * (.8+.5*was);
    color += shine(pos, vec2(.02,.06)) * .1;
    return color * (.94+.12*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  lives({ patch, picture, soft }) {
    // This year's sheet stirs, as if somebody had just gone out by a door.
    const w = 90, h = 60, x = YEAR.first + NOW * YEAR.every + YEAR.w - 74, y = YEAR.top + YEAR.h - 42;
    const corner = patch({ x, y, w, h }, 2, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: picture(w * 2, h * 2, (pen) => { const b = brush(pen, ROOM_INKS.no_department); pen.scale(2, 2); b.shape("#3a3e4a", [4, 44], [76, 0], [58, 46]); b.shape("#b8b8b8", [10, 42], [72, 5], [56, 43]); }) }));
    const glow = patch({ x: DESK.x - 420, y: 90, w: 760, h: 620 }, 3, new THREE.MeshBasicMaterial({ map: soft, color: signal, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    return (time) => {
      const lift = 0.5 + 0.5 * Math.sin(time * 1.3) * Math.sin(time * 0.37 + 1);
      corner.scale.set((w / 100) * (0.75 + 0.35 * lift), (h / 100) * (0.6 + 0.55 * lift), 1);
      glow.material.opacity = 0.1 + 0.01 * Math.sin(time * 1.1);
    };
  },
};
