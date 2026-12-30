// The encounters that belong to one city (content/local.ts), drawn plainly until a painting takes the place by its name: where they
// are, for those that are in no elevator and on no bus, and who is there with their things.

import { ALL, G } from "./cities.ts";
import { person } from "./drawn/index.js";
import { type Pen, lot } from "./pen.ts";

/** What of it is seen: what he has chosen, and whoever is drawn by lot. */
type Of = { readonly chosen: string | null; readonly with?: string | undefined; readonly then?: string | undefined };
type Draws = (p: Pen, t: number, of: Of) => void;

const W = ALL.x1 - ALL.x0, FOOT = 197, /** So far into sitting down somebody sits, and does not sleep yet. */ SITS = 1.6, /** Beside a bus everybody is drawn so much larger than in an elevator. */ NEAR = 1.5;
/** Somebody grey, turned to him. */
const put = (p: Pen, who: string, t: number, x: number, { pose = "stand", zoom = 1, yaw = -60, y = FOOT, grey = 1, nod = 0, chair = true } = {}): void => p.put(person(who, { ...(chair ? {} : { chair: false }), grey, pose, t: pose === "stand" ? 1 + ((t + x) % 6) : pose === "sit" ? SITS : t + x, yaw, zoom, nod }), x, y);

/** A street by day: houses, the walk they stand on, and in front of it the road. */
function street(p: Pen, seed: number, houses: string = G.wall, windows = true): void {
  p.rect(ALL.x0, -300, W, 900, G.sky);
  for (let i = 0; i < 12; i++) {
    const x = ALL.x0 + i * 88, high = 70 + Math.round(lot(seed, i) * 50);
    p.box(x, 150 - high, 80, high, i % 2 ? houses : G.stone, G.line);
    if (windows) for (let r = 0; r < Math.floor(high / 26); r++) for (let c = 0; c < 3; c++) p.box(x + 11 + c * 23, 158 - high + r * 26, 13, 15, lot(seed + i, r * 3 + c) > 0.75 ? G.lit : G.glass, G.line);
  }
  p.rect(ALL.x0, 150, W, 34, G.walk), p.rect(ALL.x0, 184, W, 1, G.line), p.rect(ALL.x0, 185, W, 400, G.road);
}
/** A car from the side. */
function car(p: Pen, x: number, y: number, ink: string): void {
  p.poly([[x + 12, y - 16], [x + 20, y - 30], [x + 48, y - 30], [x + 58, y - 16]], G.line), p.poly([[x + 15, y - 16], [x + 22, y - 28], [x + 46, y - 28], [x + 54, y - 16]], G.glass);
  p.box(x, y - 17, 70, 14, ink, G.line);
  for (const at of [15, 55]) (p.disc(x + at, y - 2, 6, G.line), p.disc(x + at, y - 2, 3, G.steel));
}
/** A kitchen chair. */
function chair(p: Pen, x: number, y: number): void {
  for (const at of [0, 18]) p.box(x + at, y - 22, 3, 22, G.wood, G.line);
  p.box(x, y - 48, 3, 30, G.wood, G.line), p.box(x, y - 48, 21, 5, G.wood, G.line), p.box(x, y - 36, 21, 3, G.wood, G.line), p.box(x - 2, y - 25, 25, 4, G.wood2, G.line);
}
const cup = (p: Pen, x: number, y: number): void => (p.poly([[x, y], [x + 13, y], [x + 11, y + 20], [x + 2, y + 20]], G.line), p.poly([[x + 1, y + 1], [x + 12, y + 1], [x + 10, y + 19], [x + 3, y + 19]], G.white), p.rect(x + 1, y + 1, 11, 4, G.snow), p.line(x + 7, y, x + 10, y - 9, G.line));

/** Where it is, in the place of the elevator or the bus. */
export const PLACES_OF: Readonly<Record<string, Draws>> = {
  parkedcar(p, _t, { chosen }) {
    street(p, 14, G.brick2);
    // One car, large, he in it unless somebody else is.
    p.poly([[176, 150], [196, 108], [286, 108], [310, 150]], G.line), p.poly([[182, 149], [199, 111], [240, 111], [240, 149]], G.glass), p.poly([[245, 149], [245, 111], [284, 111], [304, 149]], G.glass);
    p.box(150, 150, 190, 34, G.steel, G.line);
    for (const x of [184, 300]) (p.disc(x, 186, 13, G.line), p.disc(x, 186, 6, G.wall));
    if (chosen !== "sit") (p.disc(214, 128, 9, G.stone), p.rect(204, 137, 21, 12, G.near));
  },
  atwork(p, t, { chosen }) {
    p.rect(ALL.x0, -300, W, 900, G.wall);
    for (let y = -300; y < 90; y += 12) for (let x: number = ALL.x0 + ((y / 12) % 2) * 12; x < ALL.x1; x += 24) p.rect(x, y, 22, 10, G.white2);
    // The stairs go down to the right.
    for (let i = -8; i < 9; i++) p.box(150 + i * 34, 118 + i * 14, 400, 300, i % 2 ? G.stone : G.stone2, G.line);
    const k = chosen === "end" ? 3 : Math.floor(t / 2) % 3, x = 196 + k * 22, y = 126 + k * 14;
    p.poly([[x, y], [x + 40, y + 5], [x + 6, y + 14]], G.line), p.poly([[x + 3, y + 2], [x + 35, y + 5], [x + 7, y + 11]], "#c99a5a"), p.disc(x + 12, y + 6, 1, "#a2503c"), p.disc(x + 20, y + 5, 1, "#a2503c");
    p.disc(x + 46, y + 9, 5, G.dark, 0.8), p.disc(x + 54, y + 8, 3, G.dark), p.line(x + 41, y + 11, x + 30, y + 17, G.dark);
  },
  cemetery(p, _t, { chosen }) {
    p.rect(ALL.x0, -300, W, 900, G.sky), p.rect(ALL.x0, 110, W, 500, G.grass);
    for (let x: number = ALL.x0; x < ALL.x1; x += 16) p.box(x, 92, 3, 26, G.dark, G.dark);
    p.rect(ALL.x0, 98, W, 2, G.dark);
    // No two stones alike, and flowers at every one.
    for (let i = 0; i < 9; i++) ((x, y, w, h) => (p.box(x, y - h, w, h, i % 2 ? G.stone : G.white2, G.line), p.rect(x + 5, y - h + 9, w - 10, 1, G.near), p.rect(x + 5, y - h + 14, w - 14, 1, G.near), [0, 1, 2].forEach((n) => p.disc(x + 4 + n * 6, y - 2, 2, G.snow))))(170 + (i % 3) * 38 + Math.round(lot(6, i) * 10), 138 + Math.floor(i / 3) * 30, 20 + Math.round(lot(7, i) * 10), 22 + Math.round(lot(8, i) * 16));
    if (chosen === "bury") p.box(150, 172, 26, 30, G.white, G.line);
  },
  chairlift(p, t) {
    p.rect(ALL.x0, -300, W, 900, G.far);
    p.poly([[ALL.x0, 120], [-60, 30], [60, 96], [190, 14], [330, 92], [ALL.x1, 40], [ALL.x1, 600], [ALL.x0, 600]], G.snow);
    p.poly([[ALL.x0, 250], [ALL.x1, 130], [ALL.x1, 600], [ALL.x0, 600]], G.white);
    for (let i = 0; i < 14; i++) ((x, y) => (p.poly([[x, y - 26], [x + 8, y], [x - 8, y]], G.long), p.rect(x - 1, y, 2, 4, G.wood2)))(ALL.x0 + i * 72 + lot(9, i) * 30, 214 - i * 6 + lot(8, i) * 40);
    p.line(ALL.x0, 60, ALL.x1, -60, G.line), p.line(ALL.x0, 61, ALL.x1, -59, G.line);
    // The chair they hang in, and one behind it with somebody who works as well.
    p.line(186, 2, 186, 120, G.line), p.box(112, 158, 148, 7, G.steel, G.line), p.box(112, 118, 148, 4, G.steel, G.line);
    for (const x of [112, 258]) p.box(x, 118, 3, 44, G.steel, G.line);
    p.line(330, -14, 330, 40, G.line), p.box(306, 58, 48, 3, G.steel, G.line), put(p, "banker", t, 330, { pose: "sit", zoom: 0.45, y: 74 });
  },
  flag(p) {
    p.rect(ALL.x0, -300, W, 900, G.sky);
    p.poly([[ALL.x0, 130], [-120, 40], [10, 104], [120, 22], [230, 98], [340, 30], [470, 110], [ALL.x1, 50], [ALL.x1, 150], [ALL.x0, 150]], G.near);
    for (const [x, y] of [[120, 22], [340, 30], [-120, 40]] as const) p.poly([[x, y], [x + 26, y + 19], [x + 8, y + 15], [x - 8, y + 21], [x - 24, y + 17]], G.snow);
    p.rect(ALL.x0, 140, W, 14, G.walk), p.rect(ALL.x0, 154, W, 500, G.road);
    for (let i = 0; i < 9; i++) p.rect(60 + i * 26, 176, 15, 60, G.white2);
    car(p, 200, 170, G.wall), car(p, 282, 170, G.stone2), car(p, -30, 170, G.brick);
    // The holder with the others in it.
    p.box(244, 118, 3, 78, G.steel, G.line), p.box(238, 150, 15, 24, G.white2, G.line);
    for (const x of [240, 245, 250]) (p.line(x, 150, x + 1, 134, G.line), p.box(x + 1, 134, 9, 7, "#b8794a", G.line));
  },
  doughnuts(p, t) {
    street(p, 21, G.brick), p.box(ALL.x0, 34, W, 13, G.white, G.line), p.text("HALFWAY", 170, 38, G.dark);
    for (let i = 0; i < 5; i++) put(p, ["runclub", "stand-1", "triathlon", "stand-2", "intern"][i]!, t, 168 + i * 27, { zoom: 0.9, y: 172, nod: 16, yaw: i % 2 ? 40 : -30 });
    p.box(150, 150, 260, 5, G.white, G.line), p.rect(150, 156, 260, 26, G.white2);
    for (let i = 0; i < 9; i++) (p.box(156 + i * 27, 143, 22, 6, G.stone, G.line), p.disc(162 + i * 27, 142, 2, G.wood), p.disc(171 + i * 27, 142, 2, G.wood));
  },
  chair(p, _t, { chosen }) {
    street(p, 5, G.brick2);
    car(p, 40, 194, G.wall), car(p, 262, 194, G.stone2);
    // The bus that waits behind it.
    p.box(120, 92, 280, 74, G.steel, G.line), p.rect(120, 146, 280, 4, G.near);
    for (let i = 0; i < 7; i++) p.box(130 + i * 38, 102, 30, 28, G.glass, G.line);
    p.disc(160, 168, 9, G.line), p.disc(330, 168, 9, G.line);
    if (chosen !== "put") chair(p, chosen === "sit" ? 128 : 206, chosen === "sit" ? 196 : 202);
  },
  brisket(p, t) {
    p.rect(ALL.x0, -300, W, 900, G.far), p.rect(ALL.x0, 150, W, 500, G.walk2);
    p.box(196, 66, 300, 86, G.steel, G.line);
    for (let x = 200; x < 494; x += 7) p.rect(x, 67, 1, 84, G.near);
    p.box(186, 56, 320, 11, G.roof, G.line), p.box(300, 14, 12, 42, G.dark, G.line), p.box(216, 92, 30, 60, G.dark, G.line), p.box(262, 92, 60, 26, G.lit, G.line);
    for (let i = 0; i < 6; i++) p.disc(306 + i * 9, 6 - i * 13 + Math.round(Math.sin(t + i) * 2), 6 + i * 2, G.cloud);
    for (let i = 0; i < 6; i++) put(p, ["banker", "stand-2", "poster", "lawyer", "stand-1", "partner"][i]!, t, 178 + i * 25, { pose: i % 3 === 1 ? "sit" : "stand", zoom: 0.8, y: 170, yaw: 50 });
  },
  rowers(p, t) {
    p.rect(ALL.x0, -300, W, 900, G.cloud);
    for (let i = 0; i < 14; i++) ((high) => (p.box(ALL.x0 + i * 74, 96 - high, 70, high, i % 2 ? G.brick : G.brick2, G.near), Array.from({ length: 3 }, (_, c) => p.rect(ALL.x0 + i * 74 + 12 + c * 20, 106 - high, 9, 13, G.glass2))))(30 + Math.round(lot(3, i) * 30));
    p.rect(ALL.x0, 96, W, 5, G.long), p.rect(ALL.x0, 101, W, 600, G.water);
    for (let i = 0; i < 60; i++) p.rect(ALL.x0 + ((lot(4, i) * W + t * 9) % W), 106 + lot(5, i) * 200, 14, 1, G.water2);
    for (let i = 0; i < 4; i++) put(p, i % 2 ? "stand-1" : "runclub", t, 300 + i * 34, { pose: "sit", zoom: 1.1, y: 196, yaw: 40 });
    p.poly([[60, 176], [ALL.x1, 176], [ALL.x1, 200], [84, 200]], G.line), p.poly([[64, 178], [ALL.x1, 178], [ALL.x1, 198], [86, 198]], G.white);
    for (let i = 0; i < 4; i++) p.line(180 + i * 60, 184, 150 + i * 60 + Math.round(Math.sin(t * 2) * 8), 232, G.wood2);
  },
  strangers(p, t) {
    // Columns go by.
    p.rect(ALL.x0, -300, W, 900, G.sky), p.rect(ALL.x0, 40, W, 90, G.white2);
    for (let i = -1; i < 26; i++) p.box(ALL.x0 + i * 42 - ((Math.floor(t * 4) * 5) % 42) + 42, 48, 14, 84, G.white, G.near);
    p.rect(ALL.x0, -300, W, 336, G.dark), p.rect(ALL.x0, 130, W, 600, G.near), p.rect(ALL.x0, 130, W, 2, G.line);
    for (const x of [88, 280]) p.box(x, 36, 8, 96, G.dark, G.line);
    for (let i = 0; i < 4; i++) p.box(92 + i * 50, 126, 46, 100, G.dark, G.line);
  },
  pedals(p, t) {
    p.rect(ALL.x0, -300, W, 900, G.far2);
    for (let i = 0; i < 14; i++) p.box(ALL.x0 + i * 74 - ((Math.floor(t * 4) * 3) % 74), 60 + lot(2, i) * 30, 60, 100, G.near, G.line);
    p.rect(ALL.x0, 150, W, 500, G.road), p.box(ALL.x0, 14, W, 9, G.wood, G.line);
    for (const x of [100, 268]) p.box(x, 20, 4, 150, G.wood, G.line);
    for (let x = 90; x < 290; x += 13) p.disc(x, 28 + (x % 2), 2, G.lit);
    p.box(ALL.x0, 176, W, 10, G.wood2, G.line);
  },
};

/** Who is there, beside him, with their things: over a room of ours, and nothing over a painting but whoever is drawn by lot. */
export const BESIDE: Readonly<Record<string, Draws>> = {
  studio: (p, t) => (put(p, "consultant", t, 206, { pose: "point" }), ["stand-1", "banker"].forEach((who, i) => put(p, who, t, 234 + i * 22, { nod: -12 }))),
  // On The Frontier.
  open(p, t, { chosen }) {
    p.box(190, 66, 56, 34, G.white2, G.line), p.text("OPEN", 218 - 15, 74, chosen === "press" ? G.lit : G.dark, 2), p.disc(218, 92, 3, chosen === "press" ? G.lit : G.near);
    if (chosen === "press") p.box(176, 14, 86, 118, G.lit, G.line);
    [204, 230, 254].forEach((x, i) => put(p, "intern", t + i * 2, x, { zoom: 0.96 + i * 0.03, grey: chosen === "ask" ? 0 : 1 }));
  },
  tuesday: (p, t) => (put(p, "stand-2", t, 224), p.box(206, 132, 32, 22, G.stone, G.line), p.rect(206, 142, 32, 2, G.stone2), p.line(214, 132, 211, 118, G.long), p.line(214, 132, 218, 120, G.long), p.box(224, 124, 9, 8, G.white, G.line)),
  daysix: (p, t) => (p.box(196, 34, 50, 140, G.dark, G.line), p.box(200, 38, 20, 130, G.glass, G.line), p.box(223, 38, 20, 130, G.glass, G.line), ["stand-1", "poster"].forEach((who, i) => put(p, who, t, 200 + i * 48, { zoom: 1.35, pose: "thumb" }))),
  departments: (p, t, { chosen }) => (put(p, "stand-1", t, 204, { yaw: chosen === "meet" ? 60 : -60 }), put(p, "stand-2", t, 244, { yaw: chosen === "meet" ? -60 : 60 })),
  tennis: (p, t) => (put(p, "stand-2", t, 222, { zoom: NEAR }), p.box(188, 112, 22, 28, G.white, G.line), [0, 1, 2, 3].forEach((n) => p.rect(191, 117 + n * 5, 14 - (n % 2) * 4, 1, G.near)), p.disc(258, 190, 5, G.lit)),
  rules(p, t, { chosen }) {
    for (let i = 0; i < (chosen === "read" ? 6 : 5); i++) (p.box(196 + (i % 3) * 21, 30 + Math.floor(i / 3) * 32, 17, 27, G.white, G.line), Array.from({ length: 6 }, (_, n) => p.rect(199 + (i % 3) * 21, 34 + Math.floor(i / 3) * 32 + n * 4, 11 - ((n * 3) % 5), 1, G.near)));
    put(p, "hand", t, 228);
  },
  cubes(p) {
    p.box(196, 58, 58, 138, G.near, G.line), p.box(202, 64, 34, 82, G.glass, G.line), p.box(241, 74, 8, 14, G.lit, G.line), p.box(202, 156, 34, 16, G.dark, G.line);
    for (let i = 0; i < 9; i++) p.box(205 + (i % 3) * 10, 72 + Math.floor(i / 3) * 26, 8, 8, G.steel, G.line);
    p.box(172, 186, 11, 11, G.steel, G.line);
  },
  right: (p, t, { chosen, with: who = "stand-1" }) => put(p, who, t, 220, { zoom: NEAR, grey: chosen === "yours" ? 0 : 1, nod: 8 }),
  // In an elevator.
  chairlift: (p, t, { chosen }) => (put(p, "hustles", t, 226, { pose: "sit", y: 194 }), chosen !== "jump" && p.box(204, 146, 24, 3, G.dark, G.line)),
  soda: (p, t) => [["morning", 206], ["stand-1", 232], ["intern", 256]].forEach(([who, x], i) => (put(p, String(who), t, Number(x)), cup(p, Number(x) - 20, 134 + (i % 2) * 5))),
  committee: (p, t, { chosen }) => ["stand-2", "lawyer", "hand"].forEach((who, i) => (put(p, who, t, 204 + i * 26, { nod: chosen === "ask" ? -14 : 10 }), p.box(192 + i * 26, 138 + (i % 2) * 4, 12, 16, G.white, G.line))),
  incline: (p, t) => (p.poly([[ALL.x0, 132], [ALL.x0, 14], [ALL.x1, 14], [ALL.x1, 20]], G.sky), p.poly([[ALL.x0, 132], [ALL.x0, 122], [ALL.x1, 60], [ALL.x1, 132]], G.long), [120, 158, 210, 248].forEach((x, i) => p.box(x, 92 - i * 7, 15, 16, G.brick2, G.line)), p.rect(182, 14, 5, 118, G.steel), put(p, "growth", t, 226)),
  cookies(p) {
    for (let i = 0; i < 9; i++) for (let c = 0; c < 2; c++) (p.box(200 + c * 40, 186 - i * 15, 36, 11, G.steel, G.line), [0, 1, 2, 3].forEach((n) => p.disc(205 + c * 40 + n * 8, 185 - i * 15, 3, n % 2 ? G.wood : G.stone)));
  },
  microphones: (p, t, { with: who = "poster", chosen }) => (put(p, who, t, 226, { pose: chosen === "guest" ? "signed" : "stand", grey: chosen === "guest" ? 0 : 1 }), [178, 206].forEach((x) => (p.line(x, 197, x, 122, G.line), p.line(x + 1, 197, x + 1, 122, G.line), p.box(x - 3, 110, 8, 13, G.dark, G.line))), p.disc(192, 98, 3, chosen === "stop" ? G.dark : "#b8794a")),
  nearhere: (p, t, { with: who = "consultant" }) => put(p, who, t, 220),
  members: (p, t, { with: who = "chief" }) => (p.box(-30, 134, 435, 5, G.wood, G.line), [["stand-1", 196], ["philanthropist", 248], [who, 222]].forEach(([id, x]) => put(p, String(id), t, Number(x), { yaw: -40 }))),
  staffcards: (p, t) => (put(p, "hand", t, 220, { nod: 14 }), p.box(204, 138, 13, 17, G.white, G.line)),

  // On the way.
  engineers(p, t, { chosen }) {
    // The bridge stands in every window, and the roof has come down a little.
    p.rect(ALL.x0, 27, W, 90, G.brick2);
    for (let y = 30; y < 116; y += 9) for (let x: number = ALL.x0 + (y % 2) * 9; x < ALL.x1; x += 22) p.rect(x, y, 20, 7, G.brick);
    if (chosen !== "wave") p.poly([[120, -300], [270, -300], [256, 16], [206, 34], [146, 14]], G.dark);
    [["stand-1", 188], ["lawyer", 220], ["stand-2", 254]].forEach(([who, x], i) => (put(p, String(who), t, Number(x), { zoom: 1.3 + i * 0.05 }), p.box(Number(x) - 20, 122 + i * 6, 22, 15, G.white, G.line), p.line(Number(x) - 16, 132 + i * 6, Number(x) - 5, 126 + i * 6, G.near)));
  },
  barbecue(p, t, { chosen, with: who = "lawyer", then = "morning" }) {
    p.rect(182, 178, 4, 400, G.white);
    if (chosen !== "tomato") put(p, who, t, chosen === "vinegar" ? 196 : 206, { zoom: NEAR, pose: chosen === "vinegar" ? "signed" : "stand", grey: chosen === "vinegar" ? 0 : 1 });
    if (chosen !== "vinegar") put(p, then, t, chosen === "tomato" ? 196 : 250, { zoom: NEAR, pose: chosen === "tomato" ? "signed" : "stand", grey: chosen === "tomato" ? 0 : 1 });
  },
  rowers: (p, t, { chosen, with: who = "runclub" }) => (put(p, who, t, 226, { zoom: 1.1, y: 190, grey: chosen === "shout" ? 0 : 1 }), chosen !== "shout" && (p.poly([[190, 92], [206, 99], [206, 104], [190, 112]], G.line), p.poly([[191, 94], [205, 100], [205, 103], [191, 110]], G.white))),
  strangers: (p, t, { chosen, with: who = "hand" }) => (put(p, "stand-2", t, 262, { pose: "sit", zoom: NEAR, yaw: 0 }), put(p, who, t, 208, { pose: "sit", zoom: NEAR, yaw: chosen === "talk" ? -50 : 0, grey: chosen === "talk" ? 0 : 1 })),
  pedals: (p, t) => (["triathlon", "recovery"].forEach((who, i) => put(p, who, t, 204 + i * 46, { pose: "sit", zoom: 1.35, nod: 22 })), p.box(ALL.x0, 146, W, 6, G.wood, G.line), [160, 196, 240].forEach((x) => p.box(x, 134, 7, 11, G.snow, G.line))),
};
/** Over a painting, as large as he is in it: whoever is drawn by lot. All the others are painted. */
export const BY_LOT: Readonly<Record<string, Draws>> = {
  right: (p, t, { chosen, with: who = "stand-1" }) => put(p, who, t, 240, { zoom: NEAR, grey: chosen === "yours" ? 0 : 1, nod: 8 }),
  microphones: (p, t, { with: who = "poster", chosen }) => put(p, who, t, 226, { zoom: 1.6, pose: chosen === "guest" ? "signed" : "stand", grey: chosen === "guest" ? 0 : 1 }),
  nearhere: (p, t, { with: who = "consultant" }) => put(p, who, t, 224, { zoom: 1.6 }),
  // The line is painted; whoever he has sided with is there alone.
  barbecue: (p, t, { chosen, with: who = "lawyer", then = "morning" }) => ([[who, "vinegar", 198], [then, "tomato", 234]] as const).forEach(([id, side, x]) => (chosen === "vinegar" || chosen === "tomato") && chosen !== side ? undefined : put(p, id, t, chosen === side ? 206 : x, { zoom: NEAR, pose: chosen === side ? "signed" : "stand", grey: chosen === side ? 0 : 1 })),
  rowers: (p, t, { chosen, with: who = "runclub" }) => put(p, who, t, 222, { zoom: 1.35, y: 186, pose: chosen === "shout" ? "signed" : "stand", grey: chosen === "shout" ? 0 : 1 }),
  strangers: (p, t, { chosen, with: who = "hand" }) => put(p, who, t, 208, { pose: "sit", chair: false, zoom: NEAR, yaw: chosen === "talk" ? -50 : 0, grey: chosen === "talk" ? 0 : 1 }),
};
/** Where the painting has something for him to sit on. */
export const SEAT_THERE: ReadonlySet<string> = new Set(["chairlift", "rowers", "strangers", "pedals", "parkedcar"]);
/** How he is there, where he does not stand: he sits, or he lies. */
export const HE_THERE: Readonly<Record<string, "sit" | "lie" | "stand">> = { "studio lie": "lie", "parkedcar sit": "sit", "right lie": "lie", chairlift: "sit", "chairlift jump": "lie", rowers: "sit", "rowers lie": "lie", strangers: "sit", pedals: "sit", "pedals steer": "stand", "chair sit": "sit" };
