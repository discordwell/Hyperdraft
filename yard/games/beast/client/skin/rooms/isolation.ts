import * as THREE from "three";
import { ROOM_INKS, brush, randomSource, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";
import { ball, disc, dusk, placed } from "./strokes.ts";

// The isolation room (2026-12-23): one great pane with the watchers' room lit behind it, their chair turned away and the tea
// still hot, and nobody there. Somebody's breath comes and goes on the glass, on the far side.

const { deep, light } = ROOM_INKS.isolation;

/** The pane, and where on it somebody breathes. */
const PANE = { x: -880, y: 96, w: 760, h: 330 } as const;
const BREATH = { x: -262, y: 226, r: 104 } as const;

/** What stands behind the pane: a wall of drawers, a long desk, a lamp on it, a microphone, a mug, and the chair. */
function behind(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.isolation), { x, y, w, h } = PANE, foot = y + h;
  b.rect(x, y, w, h, "#2a3014");
  for (let k = 0; k < 9; k++) for (let row = 0; row < 3; row++) {
    const dx = x + 14 + k * 84, dy = y + 12 + row * 62;
    b.round(dx, dy, 78, 56, 5, b.shade(dy, dy + 56, "#66722f", "#4c5723"));
    b.round(dx + 26, dy + 24, 26, 7, 3, "#363e18");
  }
  b.rect(-560, y, 440, h, b.across(-560, -120, "#14180a00", "#14180ab0"));
  b.glow(-690, 270, 330, 230, "#f4ee7a78");
  // The lamp on its arm, and what it lights.
  b.stroke("#222810", 9, [-716, 392], [-748, 300], [-676, 226]);
  b.form("#1c210d", "M-40 34C-34 -6 34 -6 40 34Z", -662, 212, 1.1);
  b.oval(-662, 250, 42, 8, "#fffbd0");
  b.shape("#fff9b033", [-702, 252], [-622, 252], [-520, 390], [-804, 390]);
  b.round(x, 384, w, 60, 0, b.shade(384, 426, "#3f4720", "#20260f"));
  b.rect(x, 384, w, 6, "#c5d272");
  // A microphone, its neck bent; a mug; a sheet with a pen laid across it.
  b.round(-560, 372, 56, 14, 6, "#1a1f0c");
  b.stroke("#1a1f0c", 6, [-532, 374], [-528, 320], [-556, 288]);
  b.oval(-562, 282, 15, 19, "#11150a");
  b.round(-470, 340, 40, 46, 7, b.across(-470, -430, "#fdf6d8", "#d8cf9c", "#8f8a55"));
  b.stroke("#d8cf9c", 7, [-430, 352], [-414, 356], [-416, 372], [-430, 374]);
  b.shape("#fbf9dd", [-650, 378], [-590, 378], [-582, 386], [-662, 386]);
  // The chair, turned away; whoever sat in it got up.
  placed(pen, -402, 0, 0.05, 1, () => {
    b.round(-58, 214, 116, 128, 26, b.across(-58, 58, "#3b431c", "#1a1f0c"));
    b.round(-50, 220, 40, 108, 18, "#ffffff10");
    b.rect(-9, 330, 18, 70, "#14180a");
  });
}

/** Somebody's breath on the pane, on its far side: mist, thick in its middle, uneven at its edge. */
function breath(pen: Pen, x: number, y: number, r: number): void {
  const random = randomSource(19);
  for (let k = 0; k < 26; k++) {
    const a = random() * 7, far = r * 0.62 * Math.sqrt(random()), size = r * (0.3 + 0.3 * random()), px = x + 1.15 * far * Math.cos(a), py = y + 0.85 * far * Math.sin(a);
    const g = pen.createRadialGradient(px, py, 0, px, py, size);
    g.addColorStop(0, "rgb(222 230 206 / 0.24)");
    g.addColorStop(0.6, "rgb(222 230 206 / 0.15)");
    g.addColorStop(1, "rgb(222 230 206 / 0)");
    disc(pen, px, py, size, g);
  }
}

/** What the glass gives back of the room before it. */
function shines(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.isolation), { x, y, w, h } = PANE;
  b.within(new Path2D(`M${x} ${y}H${x + w}V${y + h}H${x}Z`), () => {
    for (const [at, wide, a] of [[90, 90, "20"], [214, 26, "1a"], [560, 130, "16"]] as const) b.shape(`#ffffff${a}`, [x + at + 120, y], [x + at + 120 + wide, y], [x + at + wide - 40, y + h], [x + at - 40, y + h]);
    b.rect(x, y, w, 16, "#0c0b1680");
    b.rect(x, y, 14, h, "#0c0b1660");
  });
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.isolation), random = randomSource(5), { x, y, w, h } = PANE;
  // Smooth panels, each with its four screws: nothing in here to hold on to.
  b.rect(-1920, 0, 3840, 1080, "#8f87ad");
  for (let k = -8; k < 8; k++) for (let row = 0; row < 2; row++) {
    const px = k * 262 - 96, py = row * 442 - 176, v = random();
    b.round(px + 3, py + 3, 256, 436, 9, b.shade(py, py + 436, v > 0.5 ? "#c1b9da" : "#b8b0d3", v > 0.5 ? "#a199c0" : "#9a92ba"));
    b.rect(px + 8, py + 6, 244, 4, "#ffffff66");
    b.rect(px + 254, py + 8, 4, 426, "#5b547a66");
    for (const [sx, sy] of [[24, 26], [236, 26], [24, 414], [236, 414]] as const) { disc(pen, px + sx, py + sy, 8, "#6c658c"); disc(pen, px + sx - 1, py + sy - 2, 6, "#d7d0ec"); }
  }
  // A grille over his ear, and a hatch at the wall's foot that a tray goes through.
  b.round(330, 150, 190, 120, 14, "#4a4468");
  for (let row = 0; row < 5; row++) for (let k = 0; k < 8; k++) disc(pen, 356 + k * 20, 172 + row * 19, 6, "#1b1830");
  b.round(860, 300, 330, 150, 12, "#5a5378");
  b.round(872, 312, 306, 126, 8, b.shade(312, 438, "#a29ac2", "#7d769c"));
  b.round(980, 336, 90, 18, 8, "#383255");
  // The pane, sunk in a steel frame.
  b.round(x - 46, y - 40, w + 92, h + 92, 26, "#2b264688");
  b.round(x - 40, y - 40, w + 80, h + 80, 24, b.shade(y - 40, y + h + 40, "#e9e4f7", "#a59dc2", "#5d567c"));
  b.round(x - 14, y - 14, w + 28, h + 28, 10, b.shade(y - 14, y + h + 14, "#3b3558", "#7e779e"));
  for (let k = 0; k < 9; k++) for (const sy of [y - 27, y + h + 27]) { const sx = x - 20 + k * (w + 40) / 8; disc(pen, sx, sy, 8, "#4a4468"); disc(pen, sx - 1, sy - 2, 6, "#efeafb"); }
  dusk(pen, "20 16 38", { x: -500, y: 210, w: 560, h: 330 }, { top: 0.42, low: 0.42, side: 0.26, most: 0.86 });
  b.within(new Path2D(`M${x} ${y}H${x + w}V${y + h}H${x}Z`), () => { behind(pen); });
  breath(pen, BREATH.x, BREATH.y, BREATH.r);
  shines(pen);
  b.glow(-560, 262, 760, 420, `${light}1c`);
  b.rect(-1920, 600, 3840, 120, b.shade(600, FLOOR, `${deep}00`, `${deep}90`));
}

export const isolation: Room = {
  wall,
  tints: { lino: "#6d6590", seam: "#1b1830", lamp: "#dcf07a" },
  // One sheet of lino that goes up the wall a hand's breadth; the pane lies in it, long.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec3 color = lino * (.09 + .15*near);
    vec2 at = pos / vec2(3.4,2.6);
    vec2 joint = abs(fract(at) - .5) / fwidth(at);
    color = mix(seam*.5, color, .5 + .5*smoothstep(.4,1.6,min(joint.x,joint.y)));
    color += shine(pos, vec2(.006,.05)) * (.16 + .2*near);
    float down = pos.y + 6.6, across = (pos.x + 5.) / (3.2 + .35*down);
    float pane = (1. - smoothstep(.7,1.15,abs(across))) * smoothstep(.2,1.1,down) * exp(-.42*down);
    color += lamp * pane * .3;
    return color * (.94+.12*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  lives({ patch, picture, soft }) {
    // A second breath over the painted one: it comes, spreads, and thins.
    const { x, y, r } = BREATH, box = { x: x - 1.3 * r, y: y - 1.1 * r, w: 2.6 * r, h: 2.2 * r };
    const fog = patch(box, 1, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: picture(Math.round(box.w), Math.round(box.h), (pen) => { pen.translate(-box.x, -box.y); breath(pen, x, y, r); }) }));
    const steam = patch({ x: -490, y: 250, w: 80, h: 90 }, 2, new THREE.MeshBasicMaterial({ map: soft, color: "#fbffdf", transparent: true, depthWrite: false }));
    return (time) => {
      const t = time % 5.2, out = t < 1.1 ? Math.sin((t / 1.1) * Math.PI / 2) : Math.exp(-(t - 1.1) * 0.9);
      fog.material.opacity = 0.75 * out;
      fog.scale.set((box.w / 100) * (0.82 + 0.24 * Math.min(1, t / 1.6)), (box.h / 100) * (0.82 + 0.24 * Math.min(1, t / 1.6)), 1);
      const u = (time / 4 + 0.3) % 1;
      steam.material.opacity = 0.34 * Math.sin(Math.PI * u);
      steam.scale.set(0.3 + 0.35 * u, 0.5 + 0.4 * u, 1);
      steam.position.set((-450 + 12 * Math.sin(u * 6)) / 100, (540 - 330 + 70 * u) / 100, steam.position.z);
    };
  },
};
