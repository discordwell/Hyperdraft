import * as THREE from "three";
import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { FLOOR, type Room } from "../room.ts";
import { disc, dusk, placed } from "./strokes.ts";

// The Coat Rack (2026-12-23): the night guards' cloakroom, coats from one end to the other. Between them a stand has stood so
// long that the paper is clean where it was; it is gone now, the coats it held lie where it let them fall, and what it went
// away on had wheels.

const { deep, light, signal } = ROOM_INKS.cloakroom;

/** The bare piece of wall the stand was at, between the second figure and the third, and the stand's own middle. */
const BARE = { x0: 698, x1: 1222 } as const, MID = (BARE.x0 + BARE.x1) / 2;
/** The rail the coats hang on, and the shelf over it. */
const RAIL = 216, SHELF = 144;
const CLOTH = [["#8a4a34", "#5c2c24"], ["#a87838", "#6c4824"], ["#4a5a70", "#2c3648"], ["#6c6a40", "#40402a"], ["#7c4458", "#4a2838"], ["#8c7a68", "#56483e"], ["#3f5a54", "#263a38"], ["#a4584a", "#66302c"]] as const;

/** A coat on its hanger, seen from the side one hangs them, about the hanger's middle: `w` wide, `h` long. */
const cut = (w: number, h: number, k: number): string => `M0 -2C${-w * 0.2} 2 ${-w * 0.42} 14 ${-w * 0.5} 34C${-w * 0.56} ${h * 0.4} ${-w * (0.5 + 0.05 * Math.sin(k))} ${h * 0.7} ${-w * 0.56} ${h}C${-w * 0.2} ${h + 14} ${w * 0.2} ${h - 8} ${w * 0.56} ${h + 6 * Math.sin(k * 2)}C${w * 0.5} ${h * 0.7} ${w * 0.56} ${h * 0.4} ${w * 0.5} 34C${w * 0.42} 14 ${w * 0.2} 2 0 -2Z`;
function hanging(b: Brush, pen: Pen, x: number, k: number, random: () => number): void {
  const w = 104 + random() * 34, h = 330 + random() * 120, [cloth, dark] = CLOTH[Math.floor(random() * CLOTH.length)]!;
  b.stroke("#c9a878", 4, [x, RAIL + 2], [x, RAIL + 22]);
  b.form("#0e080890", cut(w, h, k), x + 12, RAIL + 32, 1);
  b.form(b.across(x - w / 2, x + w / 2, dark, cloth, cloth, dark), cut(w, h, k), x, RAIL + 24, 1);
  // Its lapel, its sleeve down its side, two folds.
  b.stroke(dark, 5, [x + 4, RAIL + 24], [x - w * 0.12, RAIL + 90], [x + 3, RAIL + 150], [x + 2, RAIL + h - 4]);
  b.stroke(dark, 4, [x + w * 0.34, RAIL + 62], [x + w * 0.37, RAIL + h * 0.66], [x + w * 0.24, RAIL + h * 0.7]);
  b.stroke("#ffd9a824", 5, [x - w * 0.36, RAIL + 52], [x - w * 0.42, RAIL + h * 0.8]);
  pen.fillStyle = "#e0b870a0";
  pen.beginPath();
  for (let n = 0; n < 3; n++) { const y = RAIL + 164 + n * 48; pen.moveTo(x + 14, y); pen.arc(x + 10, y, 4, 0, Math.PI * 2); }
  pen.fill();
}

/** A stand for coats, as its own clean shape: a turned pole, eight arms bent up in two rows, four feet. About its foot. */
function stand(pen: Pen, color: string, width: number): void {
  pen.strokeStyle = pen.fillStyle = color;
  pen.lineCap = pen.lineJoin = "round";
  pen.lineWidth = width;
  pen.beginPath();
  pen.moveTo(0, -18);
  pen.lineTo(0, -470);
  for (const s of [-1, 1]) {
    pen.moveTo(0, -396); pen.bezierCurveTo(s * 40, -396, s * 74, -410, s * 86, -452); pen.bezierCurveTo(s * 90, -470, s * 108, -474, s * 112, -456);
    pen.moveTo(0, -408); pen.bezierCurveTo(s * 22, -414, s * 40, -436, s * 44, -470); pen.bezierCurveTo(s * 46, -486, s * 60, -488, s * 64, -474);
    pen.moveTo(0, -320); pen.bezierCurveTo(s * 34, -320, s * 60, -330, s * 68, -358); pen.bezierCurveTo(s * 72, -372, s * 86, -374, s * 90, -360);
    pen.moveTo(0, -70); pen.bezierCurveTo(s * 24, -64, s * 72, -50, s * 96, -4);
    pen.moveTo(0, -70); pen.bezierCurveTo(s * 12, -54, s * 30, -30, s * 36, 2);
  }
  pen.stroke();
  disc(pen, 0, -484, width * 0.95, color);
}

/** What fell, over and under each other: each coat's outline about the heap's foot, its cloth, and its folds. */
const FELL_LIT: Readonly<Record<number, string>> = { 4: "#b87488", 7: "#e08a70", 6: "#86b4a6" };
const FELL = [
  ["M-250 0C-262 -22 -232 -34 -214 -30C-206 -62 -168 -58 -150 -84C-128 -92 -118 -70 -96 -78C-60 -90 -40 -52 -10 -60C10 -40 20 -20 30 0Z", 4, [[[-214, -28], [-176, -40], [-150, -14]], [[-150, -82], [-140, -46], [-164, -8]], [[-96, -76], [-104, -40], [-84, -6]], [[-52, -66], [-40, -34], [-50, -4]]]],
  ["M-30 0C-22 -34 10 -40 26 -66C52 -72 60 -98 94 -92C112 -108 146 -92 150 -70C178 -72 196 -48 214 -44C236 -36 262 -26 254 0Z", 7, [[[28, -62], [58, -36], [48, -2]], [[94, -90], [90, -50], [112, -4]], [[150, -68], [136, -40], [152, -4]], [[214, -42], [188, -30], [196, -2]]]],
  ["M-146 0C-160 -20 -138 -36 -132 -56C-116 -66 -112 -96 -84 -104C-66 -128 -30 -116 -22 -130C6 -146 28 -122 34 -106C62 -108 78 -84 80 -62C104 -54 118 -30 108 0Z", 6, [[[-84, -102], [-72, -62], [-98, -4]], [[-22, -128], [-8, -84], [-34, -40], [-24, -2]], [[34, -104], [22, -60], [44, -2]], [[80, -60], [62, -34], [74, -2]], [[-130, -54], [-104, -36], [-122, -4]]]],
] as const;
function heap(b: Brush, pen: Pen): void {
  const y = FLOOR - 4;
  b.oval(MID, y, 272, 14, "#0e0808b0");
  for (const [d, cloth, folds] of FELL) {
    const [bright, dark] = CLOTH[cloth];
    b.form("#0e080870", d, MID + 6, y - 7, 1);
    b.form(b.shade(-118, 0, FELL_LIT[cloth]!, bright, dark), d, MID, y, 1);
    for (const [[u0, v0], [u1, v1], [u2, v2]] of folds) for (const [color, width, off] of [[dark, 6, 0], ["#ffe0b838", 4, -6]] as const) {
      pen.strokeStyle = color;
      pen.lineWidth = width;
      pen.lineCap = "round";
      pen.beginPath();
      pen.moveTo(MID + u0 + off, y + v0 + 4);
      pen.quadraticCurveTo(MID + u1 + off, y + v1, MID + u2 + off, y + v2);
      pen.stroke();
    }
  }
  // A collar lying open at the top of it, a sleeve out over the boards.
  b.form("#263a38", "M-44 -118C-30 -96 -10 -92 4 -98C16 -104 22 -116 20 -128C4 -120 -24 -112 -44 -118Z", MID, y, 1);
  b.form(b.shade(-36, 14, "#8ea2be", "#3a475c"), "M-206 -34C-246 -30 -262 -8 -300 -10C-312 -2 -308 12 -294 14C-258 16 -230 6 -200 2Z", MID, y, 1);
  b.stroke("#2c3648", 5, [MID - 292, y - 8], [MID - 286, y + 12]);
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.cloakroom), random = randomSource(61);
  // Old paper in stripes, brown with years and pipes; a board along the foot.
  b.rect(-1920, 0, 3840, 1080, b.shade(0, FLOOR, "#7c5248", "#8a5c50", "#5c3a34"));
  pen.fillStyle = "#a8706440";
  pen.beginPath();
  for (let x = -1920; x < 1920; x += 68) pen.rect(x, 0, 34, FLOOR);
  pen.fill();
  b.rect(-1920, 640, 3840, 68, b.shade(640, FLOOR, "#7a4c3c", "#3c241e"));
  // The bare piece: the sun never got to it either, but for the stand's own shape it has gone as brown as smoke.
  b.rect(BARE.x0 - 40, SHELF + 20, BARE.x1 - BARE.x0 + 80, 520, "#5c342c50");
  // The shelf, hats and boxes on it, and the rail under it, from wall to wall.
  b.rect(-1920, SHELF, 3840, 18, b.shade(SHELF, SHELF + 18, "#d09a6a", "#6c4430"));
  b.rect(-1920, SHELF + 18, 3840, 30, "#1c0e0c70");
  for (let x = -1890; x < 1920; x += 92 + random() * 70) {
    const r = random();
    if (r < 0.62) { const c = CLOTH[Math.floor(random() * CLOTH.length)]!; b.oval(x + 34, SHELF - 4, 48, 8, c[1]); b.form(c[0], "M-30 0C-32 -34 -22 -46 0 -42C22 -46 32 -34 30 0Z", x + 34, SHELF - 4, 1); b.rect(x + 4, SHELF - 16, 60, 7, c[1]); }
    else if (r < 0.86) { b.rect(x, SHELF - 54, 84, 54, "#a07858"); b.rect(x - 4, SHELF - 58, 92, 16, "#c49a72"); }
  }
  for (let x = -1860; x < 1920; x += 330) b.shape("#5c3a2c", [x, SHELF + 18], [x + 16, SHELF + 18], [x + 16, RAIL + 8], [x, RAIL + 8]);
  b.rect(-1920, RAIL - 5, 3840, 11, b.shade(RAIL - 5, RAIL + 6, "#f0c890", "#7a5434"));
  // Coats; pushed close together on either side of where the stand was, for there was no room for them there.
  let k = 0;
  for (let x = BARE.x0 - 62; x > -1990; x -= 62 + random() * 26) hanging(b, pen, x, k++, random);
  for (let x = 1950; x > BARE.x1 + 58; x -= 64 + random() * 26) hanging(b, pen, x, k++, random);
  hanging(b, pen, BARE.x1 + 60, k++, random);
  dusk(pen, "28 16 16", { x: MID, y: 370, w: 370, h: 380 }, { top: 0.42, low: 0.42, side: 0.2, most: 0.88 });
  // The clean shape: paper as it was the day it was hung, with roses in it.
  b.glow(MID, 330, 460, 400, `${signal}38`);
  placed(pen, MID, 672, 0, 0.92, () => { stand(pen, "#5a302870", 30); stand(pen, "#e2a88c", 21); stand(pen, "#f3c6a8", 15); });
  heap(b, pen);
  // A little brass lamp on the shelf's edge, turned down on it.
  b.stroke("#e0b070", 6, [MID, SHELF + 6], [MID, SHELF + 26]);
  b.form(b.shade(SHELF + 20, SHELF + 56, "#ffe6b0", "#b07a40"), "M-88 34C-84 8 -70 0 0 0C70 0 84 8 88 34Z", MID, SHELF + 20, 1);
  b.oval(MID, SHELF + 54, 86, 7, "#fffbe8");
  b.shape(b.shade(SHELF + 54, 640, `${light}40`, `${light}00`), [MID - 86, SHELF + 54], [MID + 86, SHELF + 54], [MID + 250, 640], [MID - 250, 640]);
  b.rect(-1920, 630, 3840, 78, b.shade(630, FLOOR, `${deep}00`, `${deep}50`));
}

export const cloakroom: Room = {
  wall,
  tints: { board: "#8a5a40", gap: "#170c0a", lamp: "#ffd49a", worn: "#e0b088" },
  // Long boards. From the heap two pairs of small wheels have gone off through the dust, across the room.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    float lane = floor(pos.y*1.55), at = pos.x*.21 + fract(lane*.41)*3.;
    float seam = min(line(fract(pos.y*1.55)-.5,.02) + line(fract(at)-.5,.0035), 1.), own = fract(sin(dot(vec2(floor(at+.5),lane),vec2(12.99,78.2)))*437.5);
    vec3 color = mix(board*(.72+.5*own), gap, .8*seam) * (.07 + .13*near);
    color *= .93 + .1*sin(pos.x*7.+own*9.+sin(pos.y*3.)*2.);
    float over = length(vec2(pos.x + ${(-MID / 100).toFixed(2)}, (pos.y + 5.2)*1.35));
    color += lamp * .13 * exp(-over*over*.13) * (1.-.6*seam);
    float along = ${(MID / 100).toFixed(2)} - pos.x, path = -5.35 + .34*max(along,0.) - .012*along*along + .16*sin(along*1.5);
    float track = 0.;
    for (int k = 0; k < 2; k++) track += 1. - smoothstep(.03,.055+fwidth(pos.y),abs(pos.y - path - (float(k)-.5)*.34));
    color = mix(color, worn*(.1+.16*near), min(track,1.) * .75 * smoothstep(1.4,2.2,along) * (1.-smoothstep(9.,13.,along)));
    color += shine(pos, vec2(.02,.08)) * .06;
    return color * (.94+.12*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  lives({ patch, picture, soft }) {
    const glow = patch({ x: MID - 400, y: 40, w: 800, h: 640 }, 1, new THREE.MeshBasicMaterial({ map: soft, color: light, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    // One hanger is empty yet, and has not come to rest; and two moths that were in the coats.
    const hanger = patch({ x: BARE.x1 - 100, y: RAIL - 6, w: 120, h: 72 }, 3, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: picture(120, 72, (pen) => { const b = brush(pen, ROOM_INKS.cloakroom); b.stroke("#f0c890", 4, [54, 10], [60, 4], [66, 10], [60, 18], [60, 28]); b.stroke("#c98f56", 8, [60, 28], [12, 60], [108, 60], [60, 28]); }) }));
    const map = picture(48, 32, (pen) => { const b = brush(pen, ROOM_INKS.cloakroom); for (const s of [-1, 1]) b.form("#f6dcb0", `M0 0C${s * 4} -14 ${s * 20} -14 ${s * 21} -4C${s * 21} 4 ${s * 8} 6 ${s * 4} 4C${s * 12} 8 ${s * 8} 14 0 8Z`, 24, 16, 1); b.rect(23, 9, 2, 14, "#8a5a40"); });
    const moths = [[0.6, 1.5, 96, 74], [3.4, -1.2, 128, 110]].map(([from, speed, rx, ry]) => ({ from: from!, speed: speed!, rx: rx!, ry: ry!, mesh: patch({ x: 0, y: 0, w: 48, h: 32 }, 4, new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false })) }));
    const top = RAIL - 2;
    return (time) => {
      glow.material.opacity = 0.07 + 0.01 * Math.sin(time * 1.9);
      const a = 0.16 * Math.sin(time * 2.6) * (0.55 + 0.45 * Math.sin(time * 0.31));
      hanger.rotation.z = a;
      hanger.position.x = (BARE.x1 - 40 + Math.sin(a) * 32) / 100;
      hanger.position.y = (540 - top - Math.cos(a) * 32) / 100;
      for (const { from, speed, rx, ry, mesh } of moths) {
        const t = from + time * speed, x = MID - 20 + rx * Math.cos(t), y = 300 + ry * Math.sin(t * 1.3) + 10 * Math.sin(t * 5.1);
        mesh.position.set(x / 100, (540 - y) / 100, mesh.position.z);
        mesh.scale.x = 0.44 * (0.65 + 0.35 * Math.sin(time * 21 + from * 5));
        mesh.rotation.z = -0.5 * Math.cos(t) * Math.sign(speed);
      }
    };
  },
};
