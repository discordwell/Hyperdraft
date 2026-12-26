import { ROOM_INKS, brush, randomSource, type Brush, type Pen } from "../brush.ts";
import { light as shines } from "../moves.ts";
import { FLOOR, type Room } from "../room.ts";
import { dusk, placed } from "./strokes.ts";

// Have We Met? (2026-12-24): the corridor before Lab Two, lemon tiles and a rail for trolleys. A door's plate has been unscrewed and
// stood on the floor, where somebody very small can reach it. He has scratched his name in it, six times, and crossed it out again.

const { deep, light, signal } = ROOM_INKS.name_plate;

/** The plate: its middle, its size, how it leans; the lamp over it. */
const PLATE = { x: 560, w: 744, h: 372, leans: -0.022 } as const;
/** What he has been called, the last one today's (ours, and no name from the wiki). */
const NAMES = ["LORD TERROR THE NINTH", "THE UNSTOPPABLE BRIAN", "BARONESS KNEECAP", "LORD TERROR THE TENTH", "COUNT BACKWARDS", "BRIAN AGAIN", "GENERAL ALARM"] as const;
/** Letters as a pincer scratches them, straight from point to point: x of 4 and y of 6, a stroke between two bars. */
const LETTERS: Readonly<Record<string, string>> = {
  A: "06 20 46|14 34", B: "06 00 30 41 33 03|33 45 36 06", C: "41 30 10 01 05 16 36 45", D: "06 00 20 42 44 26 06", E: "40 00 06 46|03 33", G: "41 30 10 01 05 16 36 45 43 23", H: "00 06|40 46|03 43", I: "20 26", K: "00 06|40 03 46", L: "00 06 46",
  M: "06 00 23 40 46", N: "06 00 46 40", O: "10 30 41 45 36 16 05 01 10", P: "06 00 30 41 42 33 03", R: "06 00 30 41 42 33 03|23 46", S: "41 30 10 01 02 13 33 44 45 36 16 05", T: "00 40|20 26", U: "00 05 16 36 45 40", W: "00 16 22 36 40",
};

function corridor(b: Brush, pen: Pen, random: () => number): void {
  b.rect(-1920, 0, 3840, 1080, b.shade(0, FLOOR, "#d8d088", "#e4dc98", "#98904c"));
  pen.fillStyle = "#7c743860"; pen.beginPath();
  for (let y = 0; y < FLOOR; y += 74) { pen.rect(-1920, y, 3840, 3); for (let x = -1920; x < 1920; x += 74) pen.rect(x, y, 3, 74); }
  pen.fill();
  for (let k = 0; k < 40; k++) b.rect(-1917 + Math.floor(random() * 52) * 74, Math.floor(random() * 9) * 74 + 3, 71, 71, random() > 0.4 ? "#fffbd038" : "#5c542030");
  // The green band, the trolleys' rail, a cable's tray.
  b.rect(-1920, 299, 3840, 71, "#3c7c60"); b.rect(-1920, 299, 3840, 5, "#8cc8a0");
  b.rect(-1920, 40, 3840, 34, "#2c2a18"); b.rect(-1920, 44, 3840, 8, "#c8c49c"); for (const [y, c] of [[56, "#c84a3c"], [62, "#3c6ab0"]] as const) b.rect(-1920, y, 3840, 4, c);
  b.rect(-1920, 508, 3840, 34, "#2c2a18"); b.rect(-1920, 512, 3840, 26, b.shade(512, 538, "#f4f0d8", "#a8a47c")); for (let x = -1840; x < 1920; x += 296) b.round(x, 500, 26, 50, 6, "#5c5834");
  b.rect(-1920, 664, 3840, 44, "#2c2a18"); b.rect(-1920, 668, 3840, 40, "#3c7c60");
}
/** A scratch in brass: the groove, and the light on its lower edge. */
function scratch(b: Brush, wide: number, points: readonly (readonly [number, number])[]): void {
  b.stroke("#4a2f10", wide, ...points);
  b.stroke("#fff3c0", wide * 0.36, ...points.map(([x, y]) => [x + wide * 0.34, y + wide * 0.4] as const));
}
/** One name from its left end at x, its letters `size` px a step, none quite level with the last. */
function name(b: Brush, random: () => number, said: string, x: number, y: number, size: number, wide: number): number {
  let at = x;
  for (const c of said) {
    const up = (random() - 0.5) * size * 0.8;
    for (const stroke of (LETTERS[c] ?? "").split("|")) if (stroke !== "") scratch(b, wide, stroke.split(" ").map((p) => [at + Number(p[0]) * size + (random() - 0.5) * size * 0.3, y + up + Number(p[1]) * size + (random() - 0.5) * size * 0.3] as const));
    at += (c === " " ? 3.4 : 5.4) * size;
  }
  return at;
}
/** The plate, its foot's middle at 0,0: brass, a bevel, the four holes it hung by; the names, and what has become of all but one. */
function plate(b: Brush, pen: Pen, random: () => number): void {
  const { w, h } = PLATE, l = -w / 2;
  b.round(l - 8, -h - 8, w + 16, h + 14, 20, "#1c1206");
  b.round(l, -h, w, h, 14, b.across(l, -l, "#f0c860", "#d8a63c", "#a8741e"));
  b.shape("#fff0b038", [l + 90, -h], [l + 230, -h], [l + 80, 0], [l, 0], [l, -h + 210]);
  pen.strokeStyle = "#7c5414"; pen.lineWidth = 4; pen.strokeRect(l + 15, -h + 15, w - 30, h - 30);
  for (const x of [l + 34, -l - 34]) for (const y of [-h + 34, -34]) { b.oval(x, y, 10, 10, "#1c1206"); b.oval(x + 2, y + 3, 7, 6, "#5a3c10"); }
  for (const [k, said] of NAMES.entries()) {
    const last = k === NAMES.length - 1, y = -h + 34 + k * 45, x = l + 66 + (k % 3) * 9, end = name(b, random, said, x, y, 5, last ? 8 : 5.5);
    if (!last) for (const d of k % 3 === 1 ? [10, 20] : [15]) scratch(b, 5, [[x - 14, y + d + random() * 8], [(x + end) / 2, y + d - 4 + random() * 10], [end + 8, y + d - 2 + random() * 8]]);
  }
}

function wall(pen: Pen): void {
  const b = brush(pen, ROOM_INKS.name_plate), random = randomSource(229), { x, h } = PLATE;
  corridor(b, pen, random);
  // The door it was on, at the end of the row, and the four holes it left.
  b.rect(1250, 150, 330, 558, "#2c2a18"); b.rect(1262, 162, 306, 546, b.across(1262, 1568, "#5c9478", "#3c7c60", "#2c5c48")); b.oval(1536, 450, 15, 15, "#e8e0b8");
  b.rect(1322, 236, 186, 92, "#8cc8a0"); for (const dx of [1334, 1496]) for (const y of [248, 316]) b.oval(dx, y, 5, 5, "#141008");
  dusk(pen, "24 20 10", { x, y: 500, w: 520, h: 330 }, { top: 0.56, low: 0.3, side: 0.12, most: 0.87 });
  // The corridor's one lamp that is on, in the cable's tray over it.
  b.shape(b.shade(74, FLOOR, `${light}46`, `${light}08`), [x - 120, 74], [x + 120, 74], [x + 470, FLOOR], [x - 470, FLOOR]);
  b.round(x - 132, 58, 264, 22, 8, "#1c1206"); b.round(x - 124, 62, 248, 14, 6, "#fffbe0");
  b.glow(x, 74, 240, 90, `${light}70`);
  b.oval(x + 6, FLOOR, PLATE.w / 2 + 34, 12, "#0c0a0490");
  placed(pen, x, FLOOR + 2, PLATE.leans, 1, () => plate(b, pen, random));
  b.glow(x - 60, FLOOR - h * 0.6, 420, 240, `${signal}2c`);
  // The screws it came out with.
  for (const [dx, a] of [[-428, 0.4], [-452, 2.2], [410, 1.1], [446, -0.5]] as const) placed(pen, x + dx, FLOOR - 7, a, 1, () => { b.rect(-3, -4, 22, 8, "#1c1206"); b.oval(-5, 0, 8, 8, "#1c1206"); b.rect(-2, -2, 19, 4, "#d8a63c"); b.oval(-5, 0, 5, 5, "#f0c860"); });
}

export const name_plate: Room = {
  wall,
  tints: { lino: "#8a8a5c", other: "#5c7a60", gap: "#14140a", lamp: signal },
  // Linoleum in squares, two greens, and the lamp's light over it.
  floor: `vec3 ground(vec2 pos, float near, float grit){
    vec2 at = pos / vec2(1.5,1.05), cell = fract(at)-.5; float odd = mod(floor(at.x)+floor(at.y),2.), own = fract(sin(dot(floor(at),vec2(12.99,78.2)))*437.5);
    vec3 color = mix(mix(lino, other, .7*odd)*(.86+.2*own), gap, .6*min(line(cell.x,.005)+line(cell.y,.01),1.)) * (.07 + .13*near);
    float from = pos.x - ${(PLATE.x / 100).toFixed(2)};
    color += lamp * .2 * exp(-pow(from*.24,2.)) * exp(-.5*(pos.y+6.));
    color += shine(pos, vec2(.012,.04)) * .16;
    return color * (.95+.1*grit) * (1. - .6*smoothstep(-.6,2.,pos.y));
  }`,
  moves: [
    { w: 1040, h: 620, at: [PLATE.x, 420], color: signal, lit: true, does: shines({ seen: 0.12, by: 0.014, every: 4.7, dips: 9 }) },
  ],
};
