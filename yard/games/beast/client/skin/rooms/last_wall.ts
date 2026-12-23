import * as THREE from "three";
import { ROOM_INKS, brush, type Brush, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";
import { dusk } from "./strokes.ts";

// The end of the block, where the Grey Man is kept (2026-12-23). His cell stands open with the light on and the bed made.
// Before it are the chairs of the whole night shift: each was sent to watch him, sat down, forgot what for, and went home
// without his cap. The paint goes the same way: from the last door on it is wiped off the wall, and where he stands all is grey.

const { deep, light, signal } = ROOM_INKS.last_wall;

const CELL = { left: -800, right: -286, top: 96 } as const;
const DOOR = { half: 128, top: 262 } as const;
/** The lamps under the ceiling, where the lamps come back after a fight. */
const LAMPS = [-1270, -635, 0, 635, 1270] as const;

/** What a wall is painted with: above, the line, below, the posts; the door. */
type Paint = { readonly high: readonly [string, string, string]; readonly line: string; readonly low: readonly [string, string]; readonly post: readonly [string, string]; readonly leaf: readonly [string, string, string]; readonly pane: string };
const PAINTED: Paint = { high: ["#e8b04e", "#f2c062", "#d89c40"], line: "#fff0c4", low: ["#b04a34", "#843226"], post: ["#ffd280", "#c08434"], leaf: ["#c85a3c", "#e07850", "#b44e34"], pane: "#ffe6a0" };
const WIPED: Paint = { high: ["#8b9599", "#9ba5a7", "#858f92"], line: "#c3ccce", low: ["#6d7a7e", "#525e62"], post: ["#a9b3b5", "#7b8689"], leaf: ["#7f8d93", "#a1adb1", "#76848a"], pane: "#dfe7e6" };

function plaster(b: Brush, p: Paint): void {
  b.rect(-1920, 0, 3840, 1080, b.shade(0, 420, ...p.high));
  b.rect(-1920, 420, 3840, FLOOR - 420, b.shade(420, FLOOR, ...p.low));
  b.rect(-1920, 398, 3840, 26, p.line);
  b.rect(-1920, 424, 3840, 7, "#2b353a70");
  b.rect(-1920, FLOOR - 26, 3840, 26, "#39444a");
  for (const x of [-1480, 1060, 1600]) { b.rect(x, 0, 46, FLOOR, b.across(x, x + 46, ...p.post)); b.rect(x + 46, 0, 10, FLOOR, "#2b353a60"); }
  // The last door: one leaf of steel, a wired pane high in it, a bar to lean on.
  const { half, top } = DOOR;
  b.rect(-half - 26, top - 26, 2 * half + 52, FLOOR - top + 26, b.shade(top, FLOOR, "#48545b", "#323d43"));
  b.rect(-half, top, 2 * half, FLOOR - top, b.across(-half, half, ...p.leaf));
  b.round(-half + 34, top + 44, 62, 168, 8, "#39444a"); b.round(-half + 41, top + 51, 48, 154, 5, p.pane);
  for (let y = top + 72; y < top + 200; y += 22) b.rect(-half + 41, y, 48, 3, "#39444a80");
  for (const x of [-half + 56, -half + 72]) b.rect(x, top + 51, 3, 154, "#39444a80");
  b.round(-half + 20, top + 250, 2 * half - 40, 20, 9, "#39444a"); b.round(-half + 20, top + 246, 2 * half - 40, 14, 7, p.pane);
  b.rect(-half, FLOOR - 8, 2 * half, 8, "#f1f7f3");
}

/** How far to the left each pass of the cloth went, from the top down. */
const PASSES = [[-30, 96], [-196, 92], [-120, 88], [-226, 90], [40, 86], [-70, 92], [30, 90], [-52, 90]] as const;
/** Where the paint is gone: broad wet strokes one under another, all from the right. */
function wiped(): string {
  let y = -6, d = "";
  for (const [x, h] of PASSES) {
    const r = h / 2 + 5;
    d += `M1940 ${y}V${y + 2 * r}L${x + r} ${y + 2 * r + 14}A${r} ${r} 0 0 1 ${x + r} ${y + 14}Z`;
    y += h;
  }
  return d;
}

function lamps(b: Brush): void {
  for (const x of LAMPS) { b.rect(x - 3, 0, 6, 34, "#2b353a"); b.shape("#46525a", [x - 40, 58], [x - 16, 30], [x + 16, 30], [x + 40, 58]); b.rect(x - 36, 58, 72, 7, "#f6fbf8"); }
}

/** His cell: grey, tidy, and nobody in it. Its gate is slid back along the wall. */
function cell(b: Brush): void {
  const { left, right, top } = CELL, back = [left + 74, right - 74, top + 46, 604] as const, [bl, br, bt, bf] = back;
  b.rect(left - 22, top - 22, right - left + 44, FLOOR - top + 22, "#2b353a");
  b.rect(left, top, right - left, FLOOR - top, "#c9d1d0");
  b.shape(b.across(left, bl, "#8c979a", "#b9c2c2"), [left, top], [bl, bt], [bl, bf], [left, FLOOR]);
  b.shape(b.across(br, right, "#b9c2c2", "#8c979a"), [right, top], [br, bt], [br, bf], [right, FLOOR]);
  b.shape("#9aa5a7", [left, top], [right, top], [br, bt], [bl, bt]);
  b.rect(bl, bt, br - bl, bf - bt, b.shade(bt, bf, "#aab6b6", "#98a5a6", "#7f8c8f"));
  b.shape(b.shade(bf, FLOOR, "#a3adae", "#7d888b"), [bl, bf], [br, bf], [right, FLOOR], [left, FLOOR]);
  // A bed made so that a coin would jump on it, a shelf with one cup, a peg with nothing on it.
  b.rect(bl + 24, 470, br - bl - 48, 22, "#66747a");
  b.form(b.shade(430, 500, "#ffffff", "#dbe4e2"), `M${bl + 26} 474V446C${bl + 60} 434 ${br - 70} 434 ${br - 26} 446V474Z`, 0, 0, 1);
  b.rect(bl + 26, 474, br - bl - 52, 62, b.shade(474, 536, "#5f7078", "#46555d"));
  b.round(bl + 36, 420, 92, 32, 13, "#ffffff");
  for (const x of [bl + 34, br - 48]) b.rect(x, 536, 14, 66, "#56646a");
  b.rect(br - 150, 268, 116, 9, "#66747a"); b.round(br - 104, 238, 30, 30, 5, "#f4f8f5"); b.stroke("#f4f8f5", 6, [br - 74, 246], [br - 62, 250], [br - 74, 260]);
  b.stroke("#56646a", 10, [bl + 74, 236], [bl + 74, 254], [bl + 88, 254]);
  // The gate.
  for (let x = left - 236; x < left - 24; x += 30) b.rect(x, top + 6, 11, FLOOR - top - 6, b.across(x, x + 11, "#c3ccce", "#56646a"));
  for (const y of [top + 6, 390, FLOOR - 40]) b.rect(left - 244, y, 226, 16, b.shade(y, y + 16, "#c3ccce", "#56646a"));
}

/** A chair from behind, with a cap left on it. `kind` 0 a folding one, 1 a wooden one, 2 an armchair out of an office. */
function chair(b: Brush, pen: Pen, x: number, y: number, size: number, kind: 0 | 1 | 2, cap: string | null): void {
  pen.save();
  pen.translate(x, y);
  pen.scale(size, size);
  const dark = "#262f35", edge = "#e6eeec";
  if (kind === 0) {
    for (const s of [-1, 1]) { b.stroke(dark, 13, [s * 52, -250], [s * 58, -110], [s * 74, 0]); b.stroke(dark, 11, [s * 48, -110], [s * 40, 0]); }
    b.round(-62, -246, 124, 62, 12, dark); b.round(-66, -122, 132, 22, 9, dark); b.stroke(edge, 4, [-54, -246], [54, -246]);
  } else if (kind === 1) {
    for (const s of [-1, 1]) { b.stroke(dark, 15, [s * 60, -270], [s * 58, -112], [s * 64, 0]); }
    for (const dx of [-28, 0, 28]) b.rect(dx - 6, -258, 12, 144, dark);
    b.round(-72, -286, 144, 34, 13, dark); b.round(-74, -124, 148, 24, 8, dark); b.stroke(dark, 9, [-60, -52], [60, -52]); b.stroke(edge, 4, [-62, -286], [62, -286]);
  } else {
    b.round(-82, -276, 164, 172, 40, dark); b.stroke(dark, 20, [-92, -150], [-92, -92]); b.stroke(dark, 20, [92, -150], [92, -92]); b.round(-96, -112, 192, 34, 14, dark);
    b.rect(-8, -80, 16, 58, dark); b.stroke(dark, 13, [-66, -4], [0, -26], [66, -4]); b.stroke(edge, 4, [-52, -275], [52, -275]);
  }
  if (cap !== null) {
    // Hung on its corner: a crown, a band, a peak.
    pen.translate(kind === 2 ? 58 : 48, kind === 0 ? -248 : -280);
    pen.rotate(0.3);
    b.form(cap, "M-50 6C-62 -30 -34 -44 0 -44C34 -44 62 -30 50 6C20 14 -20 14 -50 6Z", 0, 0, 1, ["#141a1e", 6]);
    b.form("#141a1e", "M-48 4C-20 12 20 12 48 4L46 18C18 26 -18 26 -46 18Z", 0, 0, 1);
    b.form("#141a1e", "M-46 17C-18 26 14 25 30 20C24 36 -30 40 -52 30Z", 0, 0, 1);
    b.shape("#e8c45a", [-9, -22], [9, -22], [6, -4], [0, 1], [-6, -4]);
  }
  pen.restore();
}

export const last_wall: Room = {
  wall(pen) {
    const b = brush(pen, ROOM_INKS.last_wall);
    plaster(b, PAINTED);
    b.within(new Path2D(wiped()), () => {
      plaster(b, WIPED);
      // What the cloth left of it: thin lines of paint along each stroke, fewer the further it went.
      let y = -6;
      PASSES.forEach(([x, h], k) => {
        // Short from his palm's height down: there the card stands on it, and nothing bright is behind that.
        for (const [at, long] of [[0.24, 210], [0.5, 120], [0.78, 300]] as const) { const from = x + 34 + 14 * (k % 3), to = k < 3 ? x + 60 + long : Math.min(x + 60 + long, 150); if (to > from + 20) b.stroke(b.across(x + 20, to, "#f2c062a0", "#f2c06200"), 5, [from, y + 14 + h * at], [to, y + 8 + h * at]); }
        y += h;
      });
    });
    lamps(b);
    dusk(pen, "17 21 25", { x: -40, y: 300, w: 640, h: 520 }, { top: 0.3, low: 0.4, side: 0.4, most: 0.82 });
    cell(b);
    b.glow(-543, 230, 330, 230, `${light}38`);
    b.glow(-20, 300, 420, 400, `${light}2c`);
    for (const x of LAMPS) b.glow(x, 66, 170, 80, `${signal}2c`);
    // The later ones sat further back.
    chair(b, pen, -742, 640, 0.72, 1, null);
    chair(b, pen, -532, 638, 0.72, 0, "#3d5a86");
    chair(b, pen, -330, 640, 0.72, 1, null);
    chair(b, pen, -852, 708, 0.96, 0, "#4a6a98");
    chair(b, pen, -640, 712, 0.94, 2, "#4a6a98");
    chair(b, pen, -426, 706, 0.96, 1, "#4a6a98");
    chair(b, pen, -222, 710, 0.96, 0, "#6a7884");
    b.rect(-1920, 640, 3840, 80, b.shade(640, FLOOR, `${deep}00`, `${deep}70`));
  },
  tints: { lino: "#7f8b8f", paint: "#b8683a", gap: "#1a2024", lamp: light },
  // Lino with every lamp in it, its colour gone from the door on as the wall's is.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec2 at = pos / vec2(1.9,1.3), f = fwidth(at) + .001;
    vec2 edge = min(fract(at), 1.-fract(at)) / (f + .004);
    vec3 color = mix(gap, mix(paint, lino, smoothstep(-3.4,.6,pos.x + sin(pos.y*3.)*.5)), smoothstep(.2,1.2,min(edge.x,edge.y))) * (.1 + .17*near);
    float along = abs(fract(pos.x/7.14 + .5) - .5) * 7.14;
    color += lamp * .13 * exp(-along*along*.5) * exp(-(pos.y+6.)*.3);
    color += shine(pos, vec2(.006,.05)) * (.16 + .2*near);
    return color * (.95+.1*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  lives({ patch, soft }) {
    const glow = patch({ x: -543 - 380, y: -40, w: 760, h: 720 }, 1, new THREE.MeshBasicMaterial({ map: soft, color: light, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    return (time) => { glow.material.opacity = 0.1 + 0.015 * Math.sin(time * 1.4); };
  },
};
