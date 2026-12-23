import * as THREE from "three";
import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";
import { dusk } from "./strokes.ts";

// The Radio Room (2026-12-23): the gatehouse's upper floor, all window on the side of the town. The town was asleep; now one
// house after another puts its lights on, for they want to know what the noise is. The set at the window is on, and its
// needle goes as somebody down there talks.

const { deep, light, signal } = ROOM_INKS.radio;

/** The window: from the set to the far corner, its top, and its sill, which is a desk; and its posts. */
const PANE = { x0: -236, x1: 1700, top: 62, sill: 438 } as const, POSTS = [-236, 262, 746, 1240, 1700] as const;
/** The set, by the middle of its foot. */
const SET = -540;

type House = { readonly x: number; readonly w: number; readonly foot: number; readonly h: number; readonly roof: number; readonly row: number };
type Lit = { readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly row: number };
/** The town below, row behind row, and every window in it, in the order they wake: first those nearest to the gate. */
function town(): { readonly houses: readonly House[]; readonly windows: readonly (readonly Lit[])[] } {
  const random = randomSource(83), houses: House[] = [], windows: Lit[][] = [[], [], [], [], []];
  for (const [row, [foot, size]] of ([[296, 0.42], [334, 0.6], [378, 0.84], [436, 1.18]] as const).entries())
    for (let x = PANE.x0 - 60 - row * 20; x < PANE.x1 + 60;) {
      const w = (62 + random() * 46) * size, h = (40 + random() * 34) * size, roof = (26 + random() * 22) * size, wake = Math.min(4, Math.floor(((Math.abs(x - 700) / 1000) * 2.2 + (3 - row) * 0.5 + random() * 1.9)));
      // Now and then a street goes between them.
      if (random() > 0.12) {
        houses.push({ x, w, foot, h, roof, row });
        const pw = 11 * size + 3, ph = 13 * size + 3;
        const lit: Lit[] = [];
        for (let at = x + w * 0.2; at < x + w * 0.8 - pw * 0.5; at += pw * 1.9) if (random() > 0.14) lit.push({ x: at, y: foot - h + 5 * size, w: pw, h: ph, row });
        // Never two: a house with two is a face.
        windows[wake]!.push(...(lit.length === 2 ? lit.slice(row % 2, row % 2 + 1) : lit));
      }
      x += w + (random() > 0.8 ? 34 : 5) * size;
    }
  // Only what no nearer house and no post hides.
  const seen = ({ x, y, w, h, row }: Lit) => x > PANE.x0 + (y > 370 ? 110 : 22) && POSTS.every((post) => x > post + 22 || x + w < post - 22)
    && !houses.some((near) => near.row > row && x + w > near.x - near.w * 0.07 && x < near.x + near.w * 1.07 && y + h > near.foot - near.h - near.roof * 0.7);
  return { houses, windows: windows.map((round) => round.filter(seen)) };
}
const TOWN = town();

function view(b: Brush, pen: Pen): void {
  const { x0, x1, top, sill } = PANE, random = randomSource(89);
  pen.save();
  pen.beginPath(); pen.rect(x0, top, x1 - x0, sill - top); pen.clip();
  b.rect(x0, top, x1 - x0, sill - top, b.shade(top, 300, "#0c1638", "#1c3468", "#37588e"));
  pen.fillStyle = "#d8e6ffb0";
  pen.beginPath();
  for (let k = 0; k < 130; k++) { const r = random() > 0.85 ? 3.2 : 1.9; pen.rect(x0 + random() * (x1 - x0), top + random() * 150, r, r); }
  pen.fill();
  // Hills behind it; then its rows, each nearer one darker, their roofs with what light the sky has.
  b.form("#1a2f5e", `M${x0} 262C${x0 + 300} 206 ${x0 + 520} 250 ${x0 + 820} 226C${x0 + 1160} 196 ${x0 + 1400} 252 ${x1} 214V${sill}H${x0}Z`, 0, 0, 1);
  for (const [row, [wall, roof, ground]] of ([["#203a6a", "#3a5c94", "#1b3160"], ["#1a305c", "#335288", "#172a54"], ["#152648", "#2b4778", "#122244"], ["#0f1b36", "#243c68", "#0d1830"]] as const).entries()) {
    const mine = TOWN.houses.filter((h) => h.row === row);
    b.rect(x0, mine[0]!.foot - 12, x1 - x0, sill - mine[0]!.foot + 12, ground);
    pen.fillStyle = wall;
    pen.beginPath();
    for (const { x, w, foot, h } of mine) pen.rect(x, foot - h, w, h);
    pen.fill();
    pen.fillStyle = roof;
    pen.beginPath();
    for (const { x, w, foot, h, roof: up } of mine) { pen.moveTo(x - w * 0.07, foot - h); pen.lineTo(x + w * 0.18, foot - h - up); pen.lineTo(x + w * 0.82, foot - h - up); pen.lineTo(x + w * 1.07, foot - h); pen.closePath(); }
    pen.fill();
  }
  // Those nearest to the gate are up already: a page that keeps still shows a town that wakes, too.
  for (const round of TOWN.windows.slice(0, 2)) lights(pen, round, 0, 0);
  pen.restore();
}
/** A round of windows, lit. */
function lights(pen: Pen, windows: readonly Lit[], dx: number, dy: number): void {
  for (const [grow, color] of [[3, "#ffb84a50"], [0, "#ffe08a"]] as const) {
    pen.fillStyle = color;
    pen.beginPath();
    for (const { x, y, w, h } of windows) pen.rect(x - dx - grow, y - dy - grow, w + grow * 2, h + grow * 2);
    pen.fill();
  }
}

/** The set: a wooden case, its long dial, cloth over what speaks, one big knob; a microphone before it. */
function radio(b: Brush, pen: Pen): void {
  const x = SET, y = PANE.sill;
  b.oval(x, y + 2, 230, 9, "#160c0c90");
  b.round(x - 206, y - 236, 412, 236, 26, "#2a140e");
  b.round(x - 200, y - 230, 400, 226, 22, b.shade(y - 230, y, "#d98a4c", "#a85c34", "#6a3422"));
  b.round(x - 180, y - 212, 360, 74, 12, "#2a140e");
  b.round(x - 172, y - 204, 344, 58, 8, b.across(x - 172, x + 172, "#ffb84a", "#fff0b0", "#ffb84a"));
  for (let k = 0; k <= 20; k++) b.rect(x - 156 + k * 15.6 - 1, y - 198, 3, k % 5 === 0 ? 26 : 14, "#7a3a1c");
  b.round(x - 180, y - 122, 240, 102, 10, "#4a2418");
  for (let k = 0; k < 12; k++) b.rect(x - 172 + k * 19.6, y - 114, 9, 86, "#c9905c");
  b.oval(x + 124, y - 70, 44, 44, "#2a140e");
  b.oval(x + 124, y - 73, 39, 39, b.shade(y - 112, y - 34, "#f4d8a8", "#a8703c"));
  b.stroke("#4a2418", 7, [x + 124, y - 76], [x + 146, y - 98]);
  // The microphone has been put down on its side, its lead over the desk's edge.
  pen.strokeStyle = "#1c1014"; pen.lineWidth = 7; pen.lineCap = "round";
  pen.beginPath(); pen.moveTo(x + 262, y - 8); pen.bezierCurveTo(x + 220, y + 6, x + 236, y + 60, x + 200, y + 90); pen.stroke();
  b.round(x + 256, y - 28, 74, 24, 10, "#5a6276");
  b.round(x + 318, y - 36, 48, 38, 16, "#aab6cc");
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.radio), random = randomSource(97);
  // Boards, lying, brown with varnish.
  b.rect(-1920, 0, 3840, 1080, b.shade(0, FLOOR, "#8a5038", "#96583c", "#54301f"));
  for (let y = 0; y < FLOOR; y += 46) { b.rect(-1920, y, 3840, 4, "#3a1c14a0"); b.rect(-1920, y + 4, 3840, 3, "#d9905c50"); }
  for (let k = 0; k < 60; k++) { const x = -1920 + random() * 3800, y = Math.floor(random() * 15) * 46 + 14 + random() * 18; b.rect(x, y, 60 + random() * 200, 2, "#3a1c1440"); }
  for (let x = -1860; x < 1920; x += 620) b.rect(x, 482, 6, FLOOR - 482, "#3a1c14b0");
  view(b, pen);
  // What the glass has of the room, slanting; the posts and the lintel; the sill, that is a desk.
  for (const [k, x] of POSTS.entries()) if (k < 4) b.shape("#cfe0ff12", [x + 90, PANE.top], [x + 210, PANE.top], [x + 90, PANE.sill], [x + 10, PANE.sill]);
  for (const x of POSTS) { b.shape("#24110c", [x - 20, PANE.top], [x + 20, PANE.top], [x + 20, PANE.sill], [x - 20, PANE.sill]); b.rect(x - 14, PANE.top, 26, PANE.sill - PANE.top, b.across(x - 14, x + 12, "#a8643e", "#6a3824")); }
  b.rect(PANE.x0 - 20, PANE.top - 26, PANE.x1 - PANE.x0 + 40, 30, b.shade(PANE.top - 26, PANE.top + 4, "#b8744a", "#5a2e1e"));
  b.rect(-1920, PANE.sill + 24, 3840, 40, "#1c0e0a80");
  b.rect(-1920, PANE.sill, 3840, 26, b.shade(PANE.sill, PANE.sill + 26, "#e0a06a", "#8a5030", "#4a2618"));
  dusk(pen, "22 13 20", [{ x: 700, y: 270, w: 1050, h: 210 }, { x: SET, y: 320, w: 270, h: 190, full: 0.62 }], { top: 0.5, low: 0.4, side: 0.2, most: 0.88 });
  radio(b, pen);
  b.form(b.shade(PANE.sill - 240, PANE.sill, "#160d1430", "#160d1470"), `M${SET - 206} ${PANE.sill - 236}H${SET + 206}V${PANE.sill}H${SET - 206}Z`, 0, 0, 1);
  b.round(SET - 172, PANE.sill - 204, 344, 58, 8, `${signal}b0`);
  for (let k = 0; k <= 20; k++) b.rect(SET - 156 + k * 15.6 - 1, PANE.sill - 198, 3, k % 5 === 0 ? 26 : 14, "#7a3a1c");
  b.glow(SET, PANE.sill - 176, 330, 190, `${signal}48`);
  b.rect(-1920, 610, 3840, 98, b.shade(610, FLOOR, `${deep}00`, `${deep}80`));
}

export const radio_room: Room = {
  wall,
  tints: { board: "#8a5a3c", gap: "#1a0e0c", night: "#7fa8f0", lamp: "#ffc060" },
  // Boards; the night comes in by the window and lies on them in as many pieces as it has panes.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    float lane = floor(pos.y*1.7), at = pos.x*.19 + fract(lane*.37)*3.;
    float seam = min(line(fract(pos.y*1.7)-.5,.02) + line(fract(at)-.5,.0035), 1.), own = fract(sin(dot(vec2(floor(at+.5),lane),vec2(12.99,78.2)))*437.5);
    vec3 color = mix(board*(.74+.46*own), gap, .8*seam) * (.07 + .13*near);
    float down = pos.y + 6., slant = pos.x + .55*down, inside = smoothstep(-2.6,-2.2,slant) * (1.-smoothstep(16.6,17.,slant));
    float bar = 0.;
    ${POSTS.slice(1, 4).map((x) => `bar = max(bar, 1.-smoothstep(.16,.3,abs(slant - ${(x / 100).toFixed(2)})));`).join(" ")}
    color += night * .075 * inside * (1.-bar) * smoothstep(.5,.9,down) * (1.-smoothstep(2.6,3.4,down));
    color += lamp * .07 * exp(-pow((pos.x - ${(SET / 100).toFixed(2)})*.4,2.)) * exp(-.6*down);
    color += shine(pos, vec2(.02,.07)) * .08;
    return color * (.94+.12*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  lives({ patch, picture, soft }) {
    // The town, waking: three rounds of windows, one after another, and then it stays awake.
    const w = PANE.x1 - PANE.x0, h = PANE.sill - 200;
    const rounds = TOWN.windows.slice(2).map((windows, k) => ({ at: 1.2 + k * 2.1, mesh: patch({ x: PANE.x0, y: 200, w, h }, 1 + k * 0.1, new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, map: picture(w / 2, h / 2, (pen) => {
      pen.scale(0.5, 0.5);
      lights(pen, windows, PANE.x0, 200);
    }) })) }));
    const glow = patch({ x: 200, y: 180, w: 1000, h: 420 }, 2, new THREE.MeshBasicMaterial({ map: soft, color: signal, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    // The set's needle, and its light, go with a voice.
    const needle = patch({ x: SET, y: PANE.sill - 202, w: 7, h: 54 }, 3, new THREE.MeshBasicMaterial({ color: "#d8301c", transparent: true, depthWrite: false }));
    const dial = patch({ x: SET - 260, y: PANE.sill - 300, w: 520, h: 250 }, 2.5, new THREE.MeshBasicMaterial({ map: soft, color: light, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    return (time) => {
      let awake = 0;
      for (const { at, mesh } of rounds) { const on = Math.min(1, Math.max(0, (time - at) * 9)); mesh.material.opacity = on; awake += on / 3; }
      glow.material.opacity = 0.05 + 0.07 * awake;
      const says = Math.max(0, Math.sin(time * 0.9)) * (0.6 * Math.abs(Math.sin(time * 6.1)) + 0.4 * Math.abs(Math.sin(time * 9.7 + 1)));
      needle.position.x = (SET - 90 + 190 * says) / 100;
      dial.material.opacity = 0.1 + 0.1 * says;
    };
  },
};
