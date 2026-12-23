// What a figure is drawn with, for a screen that cannot show the bodies: strokes and fills on a square of 256, y down.

import { gold, ink, ivory, palettes, pigments, shine } from "../../skin-sprites.ts";

/** One foe drawn, facing left: striking, hurt, or neither. */
export type Drawing = (strike: boolean, hurt: boolean) => string;

export const shell = "url(#shell)", deep = "url(#deep)", brass = "url(#brass)", silk = "url(#silk)", lamp = "url(#lamp)", wing = "url(#wing)", hem = pigments.hem;
export const bone = "url(#bone)", blue = "url(#blue)", iron = "url(#iron)", silver = "url(#silver)", red = "url(#red)", dusk = "url(#dusk)", weed = "url(#weed)";
export const repeat = (count: number, draw: (index: number) => string) => Array.from({ length: count }, (_, index) => draw(index)).join("");
export const group = (transform: string, body: string) => `<g transform="${transform}">${body}</g>`;
export const turned = (angle: number, x: number, y: number, body: string) => group(`rotate(${angle} ${x} ${y})`, body);
export const pair = (body: string, about = 128) => body + group(`translate(${2 * about} 0) scale(-1 1)`, body);
export const path = (outline: string, fill = shell, width = 3, stroke = ink) => `<path d="${outline}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
export const line = (outline: string, stroke = ink, width = 3) => path(outline, "none", width, stroke);
/** A limb: a stroke with an edge of ink. */
export const limb = (outline: string, paint: string, width: number) => line(outline, ink, width + 5) + line(outline, paint, width);
export const oval = (left: number, top: number, radius: number, fill: string, height = radius, width = 0) =>
  `<ellipse cx="${left}" cy="${top}" rx="${radius}" ry="${height}" fill="${fill}" stroke="${ink}" stroke-width="${width}"/>`;
export const star = (left: number, top: number, size: number, fill = shine) => group(`translate(${left} ${top}) scale(${size / 10})`, path("M0 -12Q1 -1 9 0Q1 1 0 12Q-1 1 -9 0Q-1 -1 0 -12", fill, 0));

/** The light in the eyes of each act's foes, and the moon's in a few of the last. */
export const LIT = ["#ffe9a0", "#4affdf", "#78eeff", "#ff8cc8"] as const;
export const moonlit = "#eef3ff";

/** One slit eye on ink. Hurt, it is screwed shut. */
export const eye = (x: number, y: number, size: number, light: string, hurt: boolean, tilt = 0) => turned(tilt, x, y,
  oval(x, y, size * 1.4, ink, size * 1.05)
  + (hurt ? line(`M${x - size} ${y - size * 0.5}L${x + size * 0.7} ${y}L${x - size} ${y + size * 0.5}`, light, Math.max(2, size * 0.28)) : oval(x, y, size, light, size * 0.72) + oval(x - size * 0.26, y, size * 0.2, ink, size * 0.62) + oval(x - size * 0.4, y - size * 0.34, size * 0.15, "#fff")));
/** Two of them, either side of `x`, drawn down in anger or lifted in fear. */
export const eyes = (x: number, y: number, gap: number, size: number, light: string, hurt: boolean, anger = 20) => eye(x - gap, y, size, light, hurt, anger) + group(`translate(${2 * x} 0) scale(-1 1)`, eye(x - gap, y, size, light, hurt, anger).replace(new RegExp(`cx="${(x - gap - size * 0.26).toString().replace(".", "\\.")}"`), `cx="${x - gap + size * 0.26}"`));

export function gradient(name: string, colors: readonly string[]) {
  return `<linearGradient id="${name}" x1="25%" x2="65%" y2="100%">${colors.map((color, index) => `<stop offset="${index / (colors.length - 1)}" stop-color="${color}"/>`).join("")}</linearGradient>`;
}
export function paints(act: number) {
  return `<defs>${gradient("shell", palettes[act]!)}${gradient("deep", pigments.deep)}${gradient("silk", pigments.silk)}${gradient("wing", pigments.wing)}${gradient("brass", pigments.brass)}
    ${gradient("bone", ["#fffaf0", "#e9dcc8", "#8f86a6"])}${gradient("blue", ["#6db4f2", "#2b5cb4", "#141d55"])}${gradient("iron", ["#8d8cb8", "#3d3a5e", "#14122a"])}
    ${gradient("silver", ["#ffffff", "#b9c8ea", "#5d62a0"])}${gradient("red", ["#ff9c7e", "#d9483f", "#6a1734"])}${gradient("dusk", ["#8d5cd6", "#432a86", "#150e33"])}${gradient("soft", ["#fbeaff", "#d9b4ea", "#8a5fb8"])}${gradient("green", ["#c8ffc4", "#3fae6a", "#114a44"])}${gradient("weed", ["#6fd0b4", "#237c74", "#0d3a47"])}
    <linearGradient id="beam"><stop stop-color="#fff6cf" stop-opacity="0"/><stop offset="1" stop-color="#fff6cf" stop-opacity=".9"/></linearGradient>
    <radialGradient id="lamp"><stop stop-color="white"/><stop offset=".48" stop-color="${pigments.flame}"/><stop offset="1" stop-color="${pigments.ember}"/></radialGradient></defs>`;
}
export { gold, ink, ivory };
