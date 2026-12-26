// Stand-ins for paintings that are not there yet: plain shapes with one ink line and flat colour, so that the rhythm of a
// page can be judged before anything is painted. This file has the pen and the people; the pictures are beside it.

import { INK, shaken } from "../draw.ts";
import type { Point } from "../page.ts";

const n = (x: number): string => String(Math.round(x * 10) / 10);
/** How thick the pen is where it draws now: a figure that is drawn small keeps the line of the page. */
let pen = 2.6;

export const path = (d: string, fill = "none", w = 1, line: string = INK): string => `<path d="${d}" fill="${fill}"${w === 0 ? "" : ` stroke="${line}" stroke-width="${n(pen * w)}" stroke-linejoin="round" stroke-linecap="round"`}/>`;
export const line = (points: readonly Point[], w = 1, colour: string = INK): string => path(`M${points.map((p) => `${n(p[0])} ${n(p[1])}`).join("L")}`, "none", w, colour);
export const poly = (points: readonly Point[], fill = "none", w = 1): string => path(`M${points.map((p) => `${n(p[0])} ${n(p[1])}`).join("L")}Z`, fill, w);
/** Softly through the points; `open` for a line that does not close. */
export function soft(points: readonly Point[], fill = "none", w = 1, open = false, colour: string = INK): string {
  const m = points.length, at = (i: number): Point => (open ? points[Math.max(0, Math.min(m - 1, i))]! : points[(i + m) % m]!);
  let d = `M${n(at(0)[0])} ${n(at(0)[1])}`;
  for (let i = 0; i < (open ? m - 1 : m); i++) { const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; d += `C${n(b[0] + (c[0] - a[0]) / 6)} ${n(b[1] + (c[1] - a[1]) / 6)} ${n(c[0] - (e[0] - b[0]) / 6)} ${n(c[1] - (e[1] - b[1]) / 6)} ${n(c[0])} ${n(c[1])}`; }
  return path(open ? d : `${d}Z`, fill, w, colour);
}
export const oval = (x: number, y: number, rx: number, ry: number, fill = "none", w = 1): string => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}"${w === 0 ? "" : ` stroke="${INK}" stroke-width="${n(pen * w)}"`}/>`;
export const box = (x: number, y: number, w: number, h: number, fill = "none", s = 1): string => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], fill, s);
export const wash = (x: number, y: number, w: number, h: number, fill: string): string => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}"/>`;
/** Bands of flat colour from the top down. */
export const bands = (w: number, h: number, colours: readonly string[], from = 0): string => colours.map((c, i) => wash(0, from + ((h - from) * i) / colours.length, w, (h - from) / colours.length + 1, c)).join("");
/** Something drawn round 0, 0, put at a place, so large, turned, or the other way round. */
export function put(x: number, y: number, s: number, draw: () => string, { turn = 0, flip = false, up = 1 }: { readonly turn?: number; readonly flip?: boolean; readonly up?: number } = {}): string {
  const was = pen; pen = was / s;
  const it = draw(); pen = was;
  return `<g transform="translate(${n(x)} ${n(y)})${turn === 0 ? "" : ` rotate(${n(turn)})`} scale(${flip ? -s : s} ${s * up})">${it}</g>`;
}

export const HUE = {
  lilac: "#b9abc9", lilacDark: "#9a8cb0", slate: "#7f8799", slateDark: "#666f83", turquoise: "#8fcfc6", mint: "#bfe3cf", lemon: "#f3e7a6", sand: "#ecd9b0", sandDark: "#d8c093", violet: "#8f86b3", ivory: "#f3ead4", coral: "#e9a58d",
  her: "#c98f8b", herDark: "#a26d70", herLight: "#ddb0a5", bay: "#6d4553", white: "#f4efe2", sea: "#3f7f78", ochre: "#d3a53f", brick: "#a83d3c", hide: "#aab088", mane: "#6f6b7b", metal: "#565a67", sour: "#ecd96a", dark: "#6e1f24", city: "#fbf4e2", leaf: "#8fb581", rose: "#e6a9a4", peach: "#f8d6b4",
} as const;
export const CARGO = ["#c8452f", "#3f78a8", "#e0b13e", "#5d9166", "#8d6aa8", "#d98a4a", "#4f8f96"] as const;

// ---------------------------------------------------------------------------
// The Melk.

export type Melk = { readonly hide: string; readonly pelt: string; readonly coat: string; readonly wide?: number; readonly lens?: true; readonly disc?: true };
/** The four that the script needs (people/DESIGN.md). */
export const TALOK: Melk = { hide: HUE.hide, pelt: HUE.mane, coat: HUE.brick }, DHAN: Melk = { hide: "#74808f", pelt: "#33323d", coat: "#4d5563", disc: true }, VOKH: Melk = { hide: "#9c7f63", pelt: "#b9462f", coat: "#51443f", wide: 1.35 }, CHYSS: Melk = { hide: "#a89067", pelt: "#d2ad6c", coat: "#6b7752", wide: 0.86, lens: true };
export type Mood = "shut" | "grin" | "talk" | "bored" | "up";

/** A head from the side and a little from the front, looking right; about 100 high round its middle. */
export function melkHead(m: Melk, mood: Mood = "shut"): string {
  const lid = mood === "bored" ? 0.35 : mood === "up" ? 1 : 0.62, eye = (x: number, y: number, r: number): string => (m.disc === true && r > 10 ? oval(x, y, r, r, "#23242c") : `${oval(x, y, r, r * lid, "#f3ecd0")}${oval(x + r * 0.35, y, r * 0.3, r * 0.3 * Math.min(1, lid + 0.3), INK, 0)}`);
  return [
    soft([[-20, -50], [14, -56], [30, -46], [4, -34], [-16, -16], [-22, 14], [-44, 34], [-66, 24], [-60, -8], [-44, -36]], m.pelt),
    soft([[-20, -34], [10, -46], [42, -44], [58, -26], [54, -8], [48, 10], [46, 30], [30, 44], [6, 42], [-10, 26], [-20, 6]], m.hide),
    // The brow, heavy over both eyes.
    eye(16, -12, 13), eye(47, -15, 7), line([[0, -26], [18, -25], [34, -16], [44, -24], [58, -26]], 1.7),
    line([[36, -10], [42, 6], [36, 10]]), soft([[-22, -20], [-32, -34], [-30, -14], [-20, -4]], m.hide, 0.9),
    mood === "grin" ? `${soft([[2, 22], [24, 27], [47, 18], [40, 34], [22, 38], [8, 33]], "#fbf6e6")}${line([[12, 24], [13, 35]], 0.6)}${line([[24, 26], [24, 38]], 0.6)}${line([[35, 23], [34, 35]], 0.6)}` : mood === "talk" ? soft([[8, 24], [30, 22], [44, 22], [38, 34], [18, 36]], "#5b2430") : line([[6, 29], [24, 26], [44, 25]], 1.2),
    poly([[12, 30], [15, 18], [19, 29]], "#fbf6e6", 0.8), poly([[38, 26], [42, 15], [45, 25]], "#fbf6e6", 0.8),
    m.lens === true ? `${line([[-18, -42], [20, -40]], 2.4, "#4b3a2a")}${oval(24, -42, 12, 9, "#bfe0dd")}` : "",
    m.disc === true ? line([[20, -34], [10, 4], [14, 22]], 1.2, "#cfd6dc") : "",
  ].join("");
}
/** One forearm and hand, from the elbow at 0, 0 upwards; about 110 long. */
export const melkArm = (m: Melk, holds: "" | "gun" | "radio" = "", bare = m.hide): string => [
  soft([[-14, 4], [-16, -30], [-10, -70], [2, -84], [12, -70], [16, -30], [12, 6]], bare), ...[-18, -34, -50].map((y) => poly([[14, y], [24, y - 9], [14, y - 12]], "#574a4c", 0.7)),
  soft([[-10, -78], [-8, -94], [8, -98], [26, -92], [30, -78], [22, -60], [18, -62], [20, -78], [10, -80], [4, -74]], bare), line([[16, -92], [22, -72]], 0.7),
  holds === "gun" ? poly([[14, -100], [66, -104], [66, -84], [34, -84], [30, -66], [18, -68]], HUE.metal) : holds === "radio" ? `${box(4, -118, 20, 34, "#3b3d48")}${line([[20, -118], [24, -140]], 1.2)}` : "",
].join("");
/** Down to the waist, looking right: the head comes forward out of the shoulders. About 330 high, its shoulders at 0, 0. */
export function melkBust(m: Melk, mood: Mood, arms: "shut" | "open" | "radio" | "gun" = "shut"): string {
  const w = m.wide ?? 1;
  return [
    soft([[-112 * w, 210], [-128 * w, 80], [-104 * w, 0], [-60 * w, -44], [0, -46], [44, -20], [84 * w, 30], [98 * w, 110], [92 * w, 210]], m.coat),
    soft([[-126 * w, 66], [-112 * w, -4], [-66 * w, -54], [-8, -64], [16, -38], [-20, -10], [-58, 30], [-92 * w, 62]], m.pelt),
    soft([[-22, -34], [-6, -84], [36, -90], [54, -56], [50, -12], [20, 26], [-6, 8]], m.hide),
    path("M20 26L58 -26L74 6L34 74Z", m.coat), line([[34, 74], [26, 206]]), oval(26, 40, 13, 9, "#b8b4ae"),
    put(38, -98, 1.12, () => melkHead(m, mood)),
    arms === "open" ? put(116 * w, 150, 1.25, () => melkArm(m), { turn: 64 }) : arms === "radio" ? put(70, 104, 1.2, () => melkArm(m, "radio"), { turn: -2 }) : arms === "gun" ? `${put(66, 104, 1.2, () => melkArm(m, "radio"), { turn: 0 })}${put(-20, 176, 1.1, () => melkArm(m, "gun"), { turn: 176, flip: true })}` : `${put(54 * w, 150, 1.25, () => melkArm(m), { turn: -6 })}${put(80 * w, 158, 1.25, () => melkArm(m), { turn: 6 })}`,
  ].join("");
}
/** All of one, standing, looking right; the feet at 0, 0, about 210 high. */
export function melkStands(m: Melk, arms: "shut" | "gun" | "hang" = "shut"): string {
  const w = m.wide ?? 1;
  return [
    soft([[-22 * w, -86], [-30 * w, -40], [-24 * w, -6], [-34 * w, 0], [2, 0], [-6, -10], [-4, -60]], m.coat), soft([[4, -80], [8, -40], [12, -6], [6, 0], [44, 0], [30, -10], [26 * w, -50], [24 * w, -88]], m.coat),
    soft([[-46 * w, -70], [-54 * w, -120], [-40 * w, -160], [-6, -176], [22 * w, -160], [34 * w, -120], [34 * w, -70]], m.coat), soft([[-52 * w, -112], [-46 * w, -156], [-16, -184], [8, -172], [-14, -150], [-34 * w, -118]], m.pelt),
    soft([[-6, -170], [6, -194], [26, -190], [26, -166], [10, -152]], m.hide), put(22, -198, 0.62, () => melkHead(m, "shut")),
    arms === "gun" ? put(18 * w, -140, 0.72, () => melkArm(m, "gun"), { turn: 84 }) : arms === "hang" ? put(-6, -140, 0.8, () => melkArm(m), { turn: 176 }) : `${put(24 * w, -100, 0.72, () => melkArm(m), { turn: -4 })}${put(36 * w, -98, 0.72, () => melkArm(m), { turn: 4 })}`,
  ].join("");
}

// ---------------------------------------------------------------------------
// The four at the table.

export type Human = { readonly skin: string; readonly hair: string; readonly cut: "short" | "knot" | "bald" | "bob"; readonly wide: number; readonly bands: number; readonly beard?: true; readonly cape?: true; readonly moustache?: true };
/** Captain, first officer, second mate, third mate. */
export const CREW: readonly Human[] = [
  { skin: "#c08d62", hair: "#2b2528", cut: "bald", wide: 1.14, bands: 4, moustache: true, cape: true },
  { skin: "#8a5a40", hair: "#efe9dc", cut: "short", wide: 1.06, bands: 3, beard: true },
  { skin: "#eccfb6", hair: "#8f949c", cut: "knot", wide: 0.88, bands: 2 },
  { skin: "#e6bf97", hair: "#25222b", cut: "bob", wide: 0.86, bands: 1 },
];
/** A head from the front; `say`: its mouth is open on one round sound. About 110 high round its middle. */
export function humanFront(h: Human, say = false): string {
  const w = h.wide;
  return [
    h.cut === "bob" ? soft([[-46 * w, 26], [-50 * w, -20], [-30, -58], [30, -58], [50 * w, -20], [46 * w, 26], [30, 22], [-30, 22]], h.hair) : h.cut === "knot" ? oval(0, -66, 16, 13, h.hair) : "",
    oval(-39 * w, 2, 7, 11, h.skin), oval(39 * w, 2, 7, 11, h.skin),
    soft([[-36 * w, -30], [-20, -54], [20, -54], [36 * w, -30], [37 * w, 10], [22 * w, 42], [0, 52], [-22 * w, 42], [-37 * w, 10]], h.skin),
    h.cut === "short" ? soft([[-38 * w, -16], [-36 * w, -44], [-14, -62], [16, -62], [36 * w, -44], [38 * w, -16], [28 * w, -34], [0, -40], [-28 * w, -34]], h.hair) : h.cut === "knot" ? soft([[-38 * w, -12], [-34 * w, -44], [0, -60], [34 * w, -44], [38 * w, -12], [22 * w, -36], [0, -42], [-22 * w, -36]], h.hair) : h.cut === "bob" ? soft([[-37 * w, -10], [-34 * w, -44], [0, -56], [34 * w, -44], [37 * w, -10], [30 * w, -22], [0, -24], [-30 * w, -22]], h.hair) : "",
    h.beard === true ? soft([[-37 * w, 4], [-26 * w, 20], [-12, 17], [12, 17], [26 * w, 20], [37 * w, 4], [28 * w, 42], [0, 58], [-28 * w, 42]], h.hair) : "",
    line([[-24 * w, -14], [-8, -13]], 1.3), line([[8, -13], [24 * w, -14]], 1.3), oval(-15 * w, -4, 5.5, 4.6, "#fbf7ec", 0.7), oval(15 * w, -4, 5.5, 4.6, "#fbf7ec", 0.7), oval(-15 * w, -4, 2.6, 2.8, "#5f666d", 0.4), oval(15 * w, -4, 2.6, 2.8, "#5f666d", 0.4),
    line([[2, 0], [6, 13], [-3, 14]], 0.9), h.moustache === true ? soft([[-18, 22], [0, 16], [18, 22], [0, 23]], h.hair) : "", say ? oval(0, 31, 9, 11, "#5b2430") : line([[-11, 30], [11, 30]], 1.1),
  ].join("");
}
/** The same from the side, looking right. */
export function humanSide(h: Human, talks = false): string {
  return [
    h.cut === "knot" ? oval(-46, -18, 14, 12, h.hair) : "", h.cut === "bob" ? soft([[-40, 26], [-48, -16], [-26, -56], [22, -54], [30, -30], [4, -20], [-4, 26]], h.hair) : "",
    soft([[-34, -34], [-8, -54], [22, -50], [34, -30], [34, -12], [46, 6], [36, 12], [36, 24], [30, 42], [6, 48], [-10, 34], [-30, 20], [-38, -8]], h.skin),
    h.cut === "short" || h.cut === "knot" ? soft([[-38, 10], [-42, -30], [-16, -60], [20, -58], [32, -38], [2, -34], [-10, -12], [-22, 8]], h.hair) : h.cut === "bob" ? soft([[-38, 16], [-44, -24], [-18, -56], [20, -54], [32, -32], [6, -28], [-6, 16]], h.hair) : "",
    h.beard === true ? soft([[-16, 12], [8, 22], [28, 16], [36, 24], [32, 46], [8, 54], [-12, 38]], h.hair) : "", h.moustache === true ? soft([[14, 18], [36, 14], [36, 22], [16, 25]], h.hair) : "",
    oval(-14, -2, 6, 10, h.skin, 0.8), line([[14, -16], [30, -17]], 1.3), oval(22, -7, 4.4, 4, "#fbf7ec", 0.7), oval(24, -7, 2.2, 2.6, "#5f666d", 0.3), talks ? soft([[18, 25], [35, 23], [34, 34], [22, 34]], "#5b2430") : line([[20, 29], [35, 28]], 1),
  ].join("");
}
/** The dress uniform under a head from the front: shoulders at 0, 0, down to 230. */
export function uniform(h: Human): string {
  const w = h.wide;
  return [
    soft([[-110 * w, 240], [-112 * w, 70], [-86 * w, 14], [-30, -10], [30, -10], [86 * w, 14], [112 * w, 70], [110 * w, 240]], HUE.white),
    poly([[-88 * w, 8], [-40, -8], [-36, 4], [-92 * w, 24]], HUE.sea), poly([[88 * w, 8], [40, -8], [36, 4], [92 * w, 24]], HUE.sea), path("M-34 -8L-26 -40L26 -40L34 -8L0 12Z", HUE.sea), line([[34, -2], [-30, 236]], 1.1),
    h.cape === true ? soft([[34, -6], [92 * w, 10], [124 * w, 80], [120 * w, 190], [70, 176], [52, 60]], HUE.sea) : "", line([[-66 * w, 100], [-70 * w, 236]], 0.8), line([[66 * w, 100], [70 * w, 236]], 0.8),
  ].join("");
}
export const humanBust = (h: Human, say = false): string => `${uniform(h)}${put(0, -76, 1.12, () => humanFront(h, say))}`;
/** One of them on a chair from the side, looking right; the seat at 0, 0; about 150 high over it. */
export function humanSits(h: Human): string {
  const w = h.wide;
  return [
    path("M-34 -96L-26 -96L-22 0L46 0L46 8L-24 8L-34 78L-42 78L-32 0Z", "#8c7a92"), soft([[-22, 0], [-26 * w, -60], [-12, -98], [14, -98], [26 * w, -58], [22, 0]], HUE.white), path("M-20 0L56 0L58 72L78 78L42 78L36 20L-20 22Z", HUE.white), poly([[40, 70], [60, 70], [80, 79], [42, 79]], "#38323e"),
    h.cape === true ? soft([[-8, -96], [14, -94], [20, -40], [-14, -30], [-26, -50]], HUE.sea) : poly([[-10, -98], [12, -98], [10, -90], [-12, -88]], HUE.sea), soft([[2, -78], [14, -74], [34, -34], [66, -34], [66, -22], [26, -20], [4, -48]], HUE.white), oval(70, -28, 9, 7, HUE.white), put(2, -126, 0.56, () => humanSide(h)),
  ].join("");
}

// ---------------------------------------------------------------------------
// She.

/** An arm of hers from the root at 0, 0 up to the elbow and out to the wrist: thick as a trunk at the root. */
export const crane = (elbow: Point, wrist: Point, thick: number, fill: string = HUE.her): string => {
  const [ex, ey] = elbow, [wx, wy] = wrist, one = (a: Point, b: Point, p: number, q: number): string => { const [dx, dy] = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(dx, dy) || 1, [nx, ny] = [-dy / l, dx / l]; return soft([[a[0] + nx * p, a[1] + ny * p], [(a[0] + b[0]) / 2 + nx * (p + q) * 0.56, (a[1] + b[1]) / 2 + ny * (p + q) * 0.56], [b[0] + nx * q, b[1] + ny * q], [b[0] + (dx / l) * q, b[1] + (dy / l) * q], [b[0] - nx * q, b[1] - ny * q], [(a[0] + b[0]) / 2 - nx * (p + q) * 0.5, (a[1] + b[1]) / 2 - ny * (p + q) * 0.5], [a[0] - nx * p, a[1] - ny * p]], fill); };
  return `${one([0, 0], elbow, thick, thick * 0.66)}${one(elbow, wrist, thick * 0.72, thick * 0.42)}${oval(ex, ey, thick * 0.42, thick * 0.42, HUE.herLight, 0.8)}${line([[wx - thick * 0.3, wy], [wx + thick * 0.3, wy]], 0.8)}`;
};
/** Her hand from the side, the wrist at 0, 0, hanging down; about 90 long. `grips`: a container's colour, held by its edges. */
export const herHand = (grips: string | null = null, fill: string = HUE.her): string => [
  grips === null ? "" : `${soft([[-20, 20], [-52, 44], [-58, 78], [-46, 80], [-36, 52]], fill)}${box(-52, 56, 104, 46, grips)}${[-26, 0, 26].map((x) => line([[x, 58], [x, 100]], 0.7)).join("")}`,
  soft([[-20, -10], [20, -10], [36, 24], [28, 44], [-26, 44], [-36, 22]], fill),
  ...(grips === null ? [[-28, 98], [-10, 108], [10, 106], [27, 94]] : [[-16, 92], [6, 96], [30, 90]]).map(([x, y]) => soft([[x! - 9, 34], [x! - 10, 66], [x! - 5, y!], [x! + 5, y!], [x! + 9, 64], [x! + 9, 34]], fill)),
  grips === null ? soft([[30, 14], [50, 34], [54, 58], [44, 62], [32, 44]], fill) : soft([[28, 16], [54, 40], [62, 74], [50, 78], [36, 50]], fill),
].join("");
/** One of her arms as anybody takes it: a harbour crane, its pillar's foot at 0, 0; `load`: a box in something dark. */
export const harbour = (tall: number, out: number, load: string | null = null, thick = 1): string => `${path(`M${-7 * thick} 8L${-5 * thick} ${-tall}L${5 * thick} ${-tall}L${7 * thick} 8Z`, HUE.her)}${path(`M${-5 * thick} ${-tall - 2 * thick}L${out} ${-tall + 12 * thick}L${out} ${-tall + 19 * thick}L${-3 * thick} ${-tall + 9 * thick}Z`, HUE.her)}${line([[out - 2, -tall + 16 * thick], [out - 2, -tall + 32 * thick]], 1.6)}${load === null ? path(`M${out - 7 * thick} ${-tall + 31 * thick}h${10 * thick}l${2 * thick} ${9 * thick}h${-14 * thick}Z`, HUE.herDark) : `${path(`M${out - 9 * thick} ${-tall + 31 * thick}h${14 * thick}v${7 * thick}h${-14 * thick}Z`, "#4a3540")}${box(out - 18 * thick, -tall + 37 * thick, 32 * thick, 19 * thick, load)}`}`;
/** All of her from the side, her head to the right: 430 long, 130 high, round 0, 0. `arms`: how they stand. */
export function her({ cargo = CARGO, arms = "cranes", awake = false }: { readonly cargo?: readonly (string | null)[]; /** `cranes`: a pillar, a jib and what hangs from it, as anybody takes them for (no hand of hers is seen before 6.7: the owner, 2026-12-26); `hands`: what they are. */ readonly arms?: "cranes" | "hands" | "none"; /** Her eye is open; it is a long shut seam before 5.2. */ readonly awake?: boolean } = {}): string {
  const bays = 7, one = (i: number): string => { const x = -112 + i * 30, top = -30 - 8 * Math.sin((i / 6) * Math.PI), c = cargo[i] ?? null; return `${soft([[x, 34], [x, top + 8], [x + 11, top], [x + 23, top + 8], [x + 23, 34], [x + 11, 40]], HUE.bay)}${c === null ? "" : box(x + 2.5, -6, 18, 34, c, 0.8)}`; };
  const arm = (x: number, tall: number, way: number): string => put(x, -52, 1, () => (arms === "hands" ? `${crane([-26 * way, -tall], [34 * way, -tall + 16], 15)}${put(34 * way, -tall + 16, 0.42, () => herHand())}` : harbour(tall, 44 * way)));
  return [
    arms === "none" ? "" : arm(-72, 66, 1), arms === "none" ? "" : arm(-6, 78, 1),
    soft([[-196, -8], [-222, -30], [-236, -26], [-224, 0], [-238, 22], [-222, 26], [-196, 8]], HUE.herDark),
    soft([[-200, -8], [-140, -34], [-60, -58], [40, -66], [130, -66], [186, -52], [206, -16], [204, 22], [184, 46], [120, 56], [20, 60], [-80, 44], [-150, 20], [-200, 10]], HUE.her),
    soft([[-190, 6], [-100, 34], [20, 50], [130, 48], [196, 30], [184, 46], [120, 56], [20, 60], [-80, 44], [-150, 20]], HUE.herDark, 0), Array.from({ length: bays }, (_, i) => one(i)).join(""),
    soft([[104, 34], [140, 40], [180, 36], [203, 24]], "none", 1, true), ...(awake ? [oval(134, 12, 11, 10, HUE.herLight), oval(135, 12, 7, 7, "#f3e6b8", 0.8), oval(136, 12, 3.4, 5.4, INK, 0)] : [soft([[118, 14], [134, 17], [152, 13]], "none", 1.3, true)]),
    line([[112, -60], [106, -20], [110, 20]], 0.7), line([[150, -60], [148, -34]], 0.7), line([[178, -48], [176, -30]], 0.7), arms === "none" ? "" : arm(66, 72, 1),
  ].join("");
}
/** The same, shut: a long dark seam that one takes for a hatch. */
export const herSeam = (): string => `${soft([[-104, 4], [-50, 18], [0, 22], [52, 17], [104, 2]], "none", 2.6, true)}${soft([[-84, 24], [-30, 38], [30, 38], [84, 22]], "none", 0.7, true)}${soft([[-80, -10], [-20, -4], [40, -4], [86, -12]], "none", 0.7, true)}`;
/** Her eye and the skin round it, as seen from near: 200 across. */
export const herEye = (looks: Point = [0, 0]): string => [
  soft([[-100, 0], [-60, -52], [0, -70], [62, -52], [100, 0], [60, 48], [0, 62], [-60, 48]], HUE.herLight), soft([[-74, 2], [-40, -34], [0, -44], [42, -34], [74, 2], [40, 32], [0, 40], [-40, 32]], "#f6ebc4"),
  oval(looks[0] * 24, looks[1] * 12, 29, 32, "#c98a34"), oval(looks[0] * 24, looks[1] * 12, 11, 24, INK, 0), oval(looks[0] * 24 - 9, looks[1] * 12 - 12, 5, 6, "#fffdf6", 0), soft([[-84, -8], [-40, -48], [0, -58], [42, -48], [84, -8]], "none", 2, true), soft([[-88, 26], [-40, 58], [20, 66], [70, 44]], "none", 0.8, true),
].join("");

/** A slender ship of theirs, from the side: 100 long. */
export const birdship = (fill: string = HUE.ivory): string => `${soft([[-50, 0], [-20, -5], [20, -7], [52, -1], [20, 4], [-20, 5]], fill)}${path("M-14 -4L-34 -20L-4 -6Z", fill)}${line([[0, 4], [2, 12]], 0.8)}`;
/** A stack of crates, its foot at 0, 0. */
export const crates = (seed: string, across: number, high: number): string => { const r = shaken(seed); return Array.from({ length: across }, (_, i) => Array.from({ length: Math.max(1, Math.round(high - i * 0.6 + r())) }, (_, k) => put(i * 62 + 6 * r(), -k * 48, 1, () => `${box(0, -48, 58, 47, ["#b89468", "#8f8a72", "#a5714f", "#7f8f8a"][Math.floor((r() + 1) * 2)] ?? "#b89468")}${line([[6, -40], [52, -8]], 0.7)}${line([[52, -40], [6, -8]], 0.7)}`)).join("")).join(""); };
/** A shot as a flat star. */
export const star = (x: number, y: number, r: number, fill = "#fffdf6", seed = "s"): string => { const s = shaken(seed + x); return poly(Array.from({ length: 18 }, (_, i): Point => { const w = (i / 18) * Math.PI * 2, d = i % 2 === 0 ? r * (1 + 0.35 * s()) : r * 0.42; return [x + Math.cos(w) * d, y + Math.sin(w) * d]; }), fill); };
