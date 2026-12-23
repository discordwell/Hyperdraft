import * as THREE from "three";
import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";
import { dusk, placed } from "./strokes.ts";
import { sky } from "./yard.ts";

// The Old Watchtower (2026-12-23): it stands by itself against the first of the morning, on four legs and none of them straight.
// Its searchlight is dark, since its plug hangs out of the window: whoever is on watch has needed the socket for the kettle.

const { deep, light, signal } = ROOM_INKS.watchtower;

/** The cabin, by its middle; its floor; the window in it. The searchlight, on its arm. */
const CABIN = { x: 665, half: 168, top: 214, foot: 404 } as const, PANE = { x: 665, half: 116, top: 252, foot: 352 } as const, DISH = { x: 412, y: 272 } as const;

/** Hills, then grass, black against what light there is. */
function land(b: Brush, pen: Pen, random: () => number): void {
  b.form("#3f7472", `M-1920 ${FLOOR}V520C-1600 430 -1300 500 -1000 470C-600 420 -300 520 100 500C500 470 900 540 1300 480C1600 440 1800 480 1920 460V${FLOOR}Z`, 0, 0, 1);
  b.form("#28504f", `M-1920 ${FLOOR}V600C-1500 540 -900 610 -400 590C200 560 700 620 1200 586C1500 566 1750 590 1920 570V${FLOOR}Z`, 0, 0, 1);
  // The fence goes over them, posts and three wires, and has not been mended.
  pen.strokeStyle = "#16302f"; pen.lineWidth = 4; pen.beginPath();
  for (const dy of [0, 34, 68]) for (let x = -1920; x <= 1920; x += 240) { const y = 508 + dy + 14 * Math.sin(x * 0.004); if (x === -1920) pen.moveTo(x, y); else pen.quadraticCurveTo(x - 120, y + 20, x, y); }
  pen.stroke();
  for (let x = -1920; x <= 1920; x += 240) placed(pen, x, 660, (random() - 0.5) * 0.2, 1, () => b.rect(-8, -166, 16, 200, "#16302f"));
  pen.fillStyle = "#16302f"; pen.beginPath();
  for (let x = -1920; x < 1920; x += 13) { const h = 18 + random() * 48, lean = (random() - 0.4) * 24; pen.moveTo(x - 5, FLOOR); pen.quadraticCurveTo(x, FLOOR - h * 0.6, x + lean, FLOOR - h); pen.quadraticCurveTo(x + 6, FLOOR - h * 0.5, x + 7, FLOOR); }
  pen.fill();
}
/** The tower: legs and crosses, a ladder with rungs gone, the cabin of old boards, its hat. */
function tower(b: Brush, pen: Pen): void {
  const { x, half, top, foot } = CABIN, ink = "#0c1a1c", wood = "#5c5a48";
  const leg = (s: number, y: number): number => x + s * (112 + ((y - foot) / (FLOOR - foot)) * 74);
  for (const [w, c] of [[17, ink], [8, wood]] as const) for (const [y0, y1] of [[foot + 10, 552], [552, 694]] as const) { b.stroke(c, w, [leg(-1, y0), y0], [leg(1, y1), y1]); b.stroke(c, w, [leg(1, y0), y0], [leg(-1, y1), y1]); b.stroke(c, w, [leg(-1, y1), y1], [leg(1, y1), y1 + 5]); }
  for (const s of [-1, 1]) { b.stroke(ink, 32, [leg(s, foot), foot], [leg(s, FLOOR), FLOOR]); b.stroke(s < 0 ? "#8a8468" : "#4a4a3e", 20, [leg(s, foot), foot], [leg(s, FLOOR), FLOOR]); }
  for (const dx of [-26, 26]) { b.stroke(ink, 14, [x + dx, foot], [x + dx * 1.1, FLOOR - 4]); b.stroke("#8a8468", 6, [x + dx, foot], [x + dx * 1.1, FLOOR - 4]); }
  for (const y of [430, 462, 494, 558, 590, 654, 686]) { b.stroke(ink, 13, [x - 28, y], [x + 28, y]); b.stroke("#a8a07c", 6, [x - 28, y], [x + 28, y]); } b.stroke(ink, 13, [x - 28, 526], [x + 10, 546]); b.stroke("#a8a07c", 6, [x - 28, 526], [x + 10, 546]);
  b.rect(x - half - 6, top, half * 2 + 12, foot - top + 6, ink);
  for (let k = 0; k < 12; k++) { const at = x - half + k * (half / 6); b.rect(at + 1.5, top, half / 6 - 3, foot - top, ["#7c7860", "#6c6852", "#88846a"][(k * 5) % 3]!); }
  b.rect(x - half - 40, foot - 4, half * 2 + 80, 26, ink); b.rect(x - half - 34, foot + 1, half * 2 + 68, 15, b.shade(foot, foot + 16, "#b0a880", "#5c5a48"));
  b.shape(ink, [x - half - 56, top + 14], [x - 40, 122], [x + 52, 116], [x + half + 52, top + 6]); b.shape("#3a4c48", [x - half - 38, top + 5], [x - 34, 132], [x + 48, 126], [x + half + 34, top - 2]);
  for (let k = 1; k < 9; k++) b.stroke("#22302e", 4, [x - 30 + k * 8, 134], [x - half - 38 + k * ((half * 2 + 72) / 9), top + 3]);
}
/** The window: warm, with steam in it, a kettle, two mugs, somebody's hat on its nail; and a plug out over the sill. */
function pane(b: Brush, pen: Pen): void {
  const { x, half, top, foot } = PANE, ink = "#0c1a1c";
  b.rect(x - half - 10, top - 10, half * 2 + 20, foot - top + 20, ink);
  b.rect(x - half, top, half * 2, foot - top, b.shade(top, foot, "#ffe08a", "#ffc058", "#f08a3c"));
  b.within(new Path2D(`M${x - half} ${top}H${x + half}V${foot}H${x - half}Z`), () => {
    b.glow(x - 20, top + 30, 120, 80, "#fff4c0a0");
    b.form("#5c2c18", "M-34 0H34V-6H18C18 -30 10 -34 0 -34C-10 -34 -18 -30 -18 -6H-34Z", x + 74, top + 42, 1);
    b.form("#4a2014", "M-34 0C-42 -30 -28 -56 0 -56C28 -56 42 -30 34 0ZM-8 -56H8V-66H-8ZM32 -20L58 -46L64 -40L38 -6Z", x - 34, foot, 1); pen.strokeStyle = "#4a2014"; pen.lineWidth = 7; pen.beginPath(); pen.arc(x - 34, foot - 48, 27, Math.PI, 0); pen.stroke();
    for (const dx of [54, 88]) { b.rect(x + dx - 11, foot - 25, 22, 25, "#4a2014"); pen.lineWidth = 5; pen.beginPath(); pen.arc(x + dx + 12, foot - 13, 8, -1.4, 1.4); pen.stroke(); }
  });
  b.rect(x - half - 22, foot + 2, half * 2 + 44, 13, ink); b.rect(x - half - 17, foot + 4, half * 2 + 34, 6, "#c8b88a");
}
/** The searchlight: its yoke on the end of the arm, its dish turned to the field, black; the cable from it goes nowhere. */
function searchlight(b: Brush, pen: Pen): void {
  const { x, y } = DISH, ink = "#0c1a1c";
  b.stroke(ink, 24, [CABIN.x - CABIN.half, 372], [x + 14, 372], [x + 14, y + 40]); b.stroke("#6c7a70", 12, [CABIN.x - CABIN.half, 372], [x + 14, 372], [x + 14, y + 40]);
  b.form(ink, "M-40 -74C-6 -84 66 -58 74 -26V26C66 58 -6 84 -40 74Z", x, y, 1); b.form(b.shade(-70, 70, "#a0b0a4", "#5c6c64", "#2c3a36"), "M-34 -66C-4 -74 60 -50 67 -23V23C60 50 -4 74 -34 66Z", x, y, 1);
  b.oval(x - 38, y, 25, 80, ink); b.oval(x - 40, y, 18, 70, "#1e3434"); b.stroke("#5c8480", 5, [x - 48, y - 34], [x - 44, y - 50]);
  for (const [w, c] of [[11, ink], [5, "#c8483a"]] as const) { pen.strokeStyle = c; pen.lineWidth = w; pen.lineCap = "round"; pen.beginPath(); pen.moveTo(x + 66, y + 6); pen.bezierCurveTo(x + 116, y + 90, x + 40, y + 190, x + 74, y + 232); pen.stroke(); }
}
/** The plug, its cable's end at 0,0. */
const plug = (b: Brush): void => { b.stroke("#0c1a1c", 11, [0, 0], [0, 18]); b.round(-19, 14, 38, 36, 9, "#0c1a1c"); b.round(-14, 18, 28, 27, 6, "#e8e0c8"); for (const dx of [-9, 4]) b.rect(dx, 48, 6, 17, "#f0c860"); };

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.watchtower), random = randomSource(199), { x } = PANE;
  sky(b, pen, random, 540, 120, "#153a44", "#2f7478", "#7ab49c", "#d8d890");
  for (const [cx, y, w] of [[-1300, 190, 420], [-420, 120, 300], [60, 250, 360], [1250, 170, 460], [-900, 330, 380]] as const) { b.oval(cx, y, w, 13, "#0f2c3440"); b.oval(cx + w * 0.3, y + 17, w * 0.6, 9, "#0f2c3440"); }
  land(b, pen, random);
  dusk(pen, "9 24 28", { x, y: 360, w: 420, h: 330 }, { top: 0.4, low: 0.34, side: 0.18, most: 0.84 });
  tower(b, pen);
  searchlight(b, pen);
  b.rect(CABIN.x - CABIN.half, CABIN.top, CABIN.half * 2, CABIN.foot - CABIN.top, "#0c1a1c70");
  b.glow(x, 300, 300, 190, `${signal}60`);
  pane(b, pen);
  b.rect(-1920, 640, 3840, 68, b.shade(640, FLOOR, `${deep}00`, `${deep}80`));
}

export const watchtower: Room = {
  wall,
  tints: { grass: "#5c8a72", dark: "#0a1a1a", lamp: signal, morning: light },
  // Long grass, wet, lying one way; a path trodden to the ladder.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    float down = pos.y + 6., slant = pos.x + .35*pos.y;
    float tuft = fract(sin(dot(floor(vec2(slant*24., pos.y*7. + 2.*sin(slant*2.3))),vec2(12.99,78.2)))*437.5);
    vec3 color = mix(dark, grass, .35+.6*tuft) * (.07 + .13*near);
    float way = abs(pos.x - ${(CABIN.x / 100).toFixed(2)} + .22*down*down*.4);
    color = mix(color, (dark*.5+grass*.4) * (.09+.11*near), .75*(1.-smoothstep(.5+.1*down,.9+.16*down,way)));
    color += morning * .035 * exp(-.35*down) * tuft + lamp * .06 * exp(-pow((pos.x-${(CABIN.x / 100).toFixed(2)})*.4,2.)) * exp(-.5*down);
    return color * (.88+.2*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  lives({ patch, picture, soft }) {
    const w = 60, h = 90, at = { x: DISH.x + 74, y: DISH.y + 226 }, loose = patch({ x: at.x - w / 2, y: at.y, w, h }, 2, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: picture(w * 2, h * 2, (pen) => placed(pen, w, 8, 0, 2, () => plug(brush(pen, ROOM_INKS.watchtower)))) }));
    const steam = [0, 1, 2].map((k) => ({ k, mesh: patch({ x: PANE.x, y: PANE.top, w: 60, h: 60 }, 2.2 + k * 0.1, new THREE.MeshBasicMaterial({ map: soft, color: "#fff4d8", transparent: true, depthWrite: false })) }));
    const glow = patch({ x: PANE.x - 300, y: PANE.top - 150, w: 600, h: 400 }, 3, new THREE.MeshBasicMaterial({ map: soft, color: signal, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    return (time) => {
      const a = 0.12 * Math.sin(time * 1.4) + 0.05;
      loose.rotation.z = a;
      loose.position.x = (at.x + Math.sin(a) * h / 2) / 100;
      loose.position.y = (540 - at.y - Math.cos(a) * h / 2) / 100;
      // Out of its spout, along under the lintel, and away by the window's top.
      for (const { k, mesh } of steam) { const t = (time * 0.24 + k / 3) % 1; mesh.position.x = (PANE.x + 28 + 24 * Math.sin(t * 5 + k)) / 100; mesh.position.y = (540 - (PANE.foot - 48 - 130 * t)) / 100; mesh.scale.set(0.36 + 0.9 * t, 0.36 + 0.8 * t, 1); mesh.material.opacity = 0.5 * Math.sin(t * Math.PI); }
      glow.material.opacity = 0.14 + 0.02 * Math.sin(time * 1.1);
    };
  },
};
