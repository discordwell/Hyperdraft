import * as THREE from "three";
import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";
import { TAU, dusk, placed } from "./strokes.ts";

// The Gatehouse (2026-12-23): old yellow stone, and the arch in it shut. Its one door is the way they come out by (content/act3:
// `GATEHOUSE_DOOR`), and they have put everything they had before it: a desk, a cupboard, two chairs, a bed. The light is on behind.

const { deep, light, signal } = ROOM_INKS.gatehouse;

/** The door they hold: its middle, half its width, its top. The arch: its middle, half its width, where it begins to be round. */
const DOOR = { x: 1236, half: 146, top: 206 } as const, ARCH = { x: 330, half: 330, spring: 330 } as const;

function stone(b: Brush, pen: Pen, random: () => number): void {
  b.rect(-1920, 0, 3840, 1080, "#6a542c");
  const h = 59;
  for (let row = 0; row * h < FLOOR; row++) for (let x = -1960 + (row % 2) * 60; x < 1920;) { const w = 92 + Math.floor(random() * 4) * 22, t = random(); b.round(x + 2, row * h + 2, w - 4, h - 4, 7, t > 0.75 ? "#d8b468" : t > 0.4 ? "#c8a258" : t > 0.12 ? "#b8924c" : "#a07c40"); b.rect(x + 8, row * h + 4, w - 18, 4, "#ffe8a838"); x += w; }
}
/** The arch: its ring of stones, and the gate in it, iron over oak, with a beam across. */
function arch(b: Brush, pen: Pen): void {
  const { x, half, spring } = ARCH, ry = 250, d = (g: number): string => `M${x - half - g} ${FLOOR}V${spring}A${half + g} ${ry + g} 0 0 1 ${x + half + g} ${spring}V${FLOOR}Z`;
  b.form("#3a2c18", d(66), 0, 0, 1); b.form("#d8b870", d(60), 0, 0, 1);
  pen.strokeStyle = "#5c4624"; pen.lineWidth = 5; pen.beginPath();
  for (let k = 0; k <= 14; k++) { const a = Math.PI * (k / 14), c = -Math.cos(a), s = -Math.sin(a); pen.moveTo(x + c * half, spring + s * ry); pen.lineTo(x + c * (half + 60), spring + s * (ry + 60)); }
  for (let y = spring + 60; y < FLOOR; y += 62) for (const s of [-1, 1]) { pen.moveTo(x + s * half, y); pen.lineTo(x + s * (half + 60), y); }
  pen.stroke();
  b.form("#1a120c", d(6), 0, 0, 1);
  b.within(new Path2D(d(0)), () => {
    for (let k = 0; k < 14; k++) b.rect(x - half + k * 47.2, 60, 44, FLOOR, k % 3 ? "#4c3826" : "#58412c");
    b.rect(x - 5, 60, 10, FLOOR, "#1a120c");
    for (const y of [270, 470, 640]) { b.rect(x - half, y, half * 2, 30, "#1a120c"); b.rect(x - half, y + 3, half * 2, 7, "#7c7464"); for (let k = 0; k < 14; k++) b.oval(x - half + 22 + k * 47.2, y + 15, 7, 7, "#a09880"); }
    b.rect(x - half, 540, half * 2, 48, "#1a120c"); b.rect(x - half, 545, half * 2, 38, b.shade(545, 583, "#a8804c", "#6a4c2c"));
  });
}
/** What is in the doorway, from the back of the pile to its front. */
function pile(b: Brush, pen: Pen): void {
  const x = DOOR.x, ink = "#1a100c";
  // The bed on its end, its springs to us.
  b.round(x - 132, 352, 124, 360, 10, ink); b.round(x - 124, 360, 108, 352, 6, "#50606c"); pen.strokeStyle = "#a8bcc4"; pen.lineWidth = 4; pen.beginPath(); for (let y = 384; y < FLOOR; y += 34) for (let k = 0; k < 3; k++) { pen.moveTo(x - 94 + k * 26 + 10, y); pen.arc(x - 94 + k * 26, y, 10, 0, TAU); } pen.stroke();
  // A filing cabinet; a chair on it, upside down.
  b.round(x + 4, 440, 128, 272, 6, ink); b.round(x + 11, 447, 114, 262, 3, b.across(x + 11, x + 125, "#6c8a80", "#3c544e")); for (const y of [458, 542, 626]) { b.rect(x + 20, y, 96, 72, "#28403a"); b.rect(x + 23, y + 3, 90, 66, "#5c7a70"); b.round(x + 50, y + 18, 36, 10, 4, "#e8e0c0"); }
  const chair = (c: string): void => { for (const [w, k] of [[15, ink], [7, c]] as const) { b.stroke(k, w, [-36, 0], [-42, 74]); b.stroke(k, w, [34, 0], [40, 74]); b.stroke(k, w, [-36, 0], [-44, -84]); b.stroke(k, w, [-42, -72], [-38, -30]); } b.round(-46, -10, 92, 21, 6, ink); b.round(-41, -6, 82, 12, 3, c); };
  placed(pen, x + 62, 428, Math.PI + 0.12, 0.86, () => chair("#e8784a"));
  // The desk on its side, before the lot; another chair pushed under its edge.
  b.shape(ink, [x - 170, 548], [x + 86, 530], [x + 98, FLOOR + 4], [x - 162, FLOOR + 4]); b.shape(b.shade(540, FLOOR, "#c08850", "#7c5230"), [x - 161, 557], [x + 78, 540], [x + 88, FLOOR], [x - 153, FLOOR]);
  for (const t of [0.28, 0.52, 0.76]) b.stroke("#6a4426", 3.5, [x - 158 + t * 6, 557 + t * 150], [x + 80 + t * 8, 541 + t * 162]);
  placed(pen, x + 150, FLOOR - 66, -0.24, 0.94, () => chair("#d8b050"));
  // A broom through it all; on the bed's end a helmet, for whoever is next.
  b.stroke(ink, 15, [x - 196, 470], [x + 176, 520]); b.stroke("#d8b888", 7, [x - 196, 470], [x + 176, 520]);
  placed(pen, x - 74, 344, -0.16, 1, () => { b.form("#5c7050", "M-46 4C-48 -34 -26 -54 2 -54C30 -54 46 -34 46 4L58 12H-54Z", 0, 0, 1, [ink, 9]); b.form("#e8e0c0", "M-45 -14C-20 -20 22 -20 45 -14L46 0C20 -7 -20 -7 -46 0Z", 0, 0, 1); });
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.gatehouse), random = randomSource(211), { x, half, top } = DOOR;
  stone(b, pen, random);
  arch(b, pen);
  // The wall's foot, stepped; a lantern over the arch that is out.
  b.rect(-1920, 664, 3840, 44, "#4c3a20"); b.rect(-1920, 664, 3840, 7, "#c8a868");
  dusk(pen, "24 16 14", { x, y: 420, w: 380, h: 330 }, { top: 0.5, low: 0.36, side: 0.1, most: 0.88 });
  b.glow(x, 400, 420, 370, `${signal}30`);
  b.rect(x - half - 44, top - 54, half * 2 + 88, 58, "#1a100c"); b.rect(x - half - 38, top - 48, half * 2 + 76, 46, b.shade(top - 48, top - 2, "#e8d090", "#a88448"));
  for (const s of [-1, 1]) { b.rect(x + s * (half + 18) - 24, top, 48, FLOOR - top, "#1a100c"); b.rect(x + s * (half + 18) - 18, top, 36, FLOOR - top, b.across(x + s * (half + 18) - 18, x + s * (half + 18) + 18, "#d8b870", "#a88448")); for (let y = top + 70; y < FLOOR; y += 78) b.rect(x + s * (half + 18) - 18, y, 36, 4, "#5c4624"); }
  b.rect(x - half, top, half * 2, FLOOR - top, b.shade(top, FLOOR, "#f4fff0", "#b8f0d8", "#5cb89c"));
  b.rect(x - half, top, half * 2, 16, "#4a8a78"); b.round(x - 70, top + 18, 140, 13, 6, "#ffffff");
  pile(b, pen);
  b.rect(-1920, 640, 3840, 68, b.shade(640, FLOOR, `${deep}00`, `${deep}70`));
}

export const gatehouse: Room = {
  wall,
  tints: { cobble: "#9a8250", gap: "#140e0a", lamp: light },
  // Cobbles, rounded, with ruts to the arch; what light gets past the pile lies in strips.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec2 at = pos / vec2(.44,.36); at.x += .5*mod(floor(at.y),2.); vec2 cell = fract(at)-.5;
    float own = fract(sin(dot(floor(at),vec2(12.99,78.2)))*437.5), crown = 1.-smoothstep(.3,.5,length(cell*vec2(1.,1.06)));
    vec3 color = mix(gap, cobble*(.66+.5*own), crown) * (.07 + .13*near);
    float down = pos.y + 6., rut = abs(abs(pos.x-${(ARCH.x / 100).toFixed(2)}) - 1.35 - .12*down); color *= 1. - .4*(1.-smoothstep(.16,.32,rut));
    float from = (pos.x - ${(DOOR.x / 100).toFixed(2)}) / (1.+.3*down);
    color += lamp * .16 * (.3+.7*crown) * (1.-smoothstep(1.2,1.9,abs(from))) * exp(-.42*down) * (.35 + .65*smoothstep(-.1,.3,sin(from*6.+1.)));
    color += shine(pos, vec2(.02,.06)) * .1 * crown;
    return color * (.93+.13*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  lives({ patch, soft }) {
    // Somebody goes to and fro behind it.
    const { x, half, top } = DOOR;
    const who = patch({ x: x - 60, y: top + 34, w: 120, h: 230 }, 1, new THREE.MeshBasicMaterial({ map: soft, color: "#0c3830", transparent: true, depthWrite: false }));
    const glow = patch({ x: x - 340, y: 60, w: 680, h: 640 }, 3, new THREE.MeshBasicMaterial({ map: soft, color: signal, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    return (time) => {
      const at = Math.sin(time * 0.8);
      who.position.x = (x + (half - 74) * at) / 100;
      who.material.opacity = 0.34;
      glow.material.opacity = 0.11 - 0.02 * Math.abs(at);
    };
  },
};
