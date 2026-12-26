// What the game sets into a piece: a ship, a part, somebody, a list, the city with as many quarters lit as there are. Ships
// and parts are the game's own pictures, and until they are painted in the comic's hand they are given flat colours and an
// ink line here.

import { tongue } from "../../../content/game.ts";
import { has, url } from "../../../look/art.ts";
import { inkedIn } from "../../../look/ink-hands.ts";
import { INK as FLEET } from "../../../look/ink-ships.ts";
import { smallShip } from "../../../look/ships.ts";
import { type Art, INK, shaken } from "../draw.ts";
import type { Point } from "../page.ts";
import { CARGO, box, line, oval, path, soft } from "../stand/kit.ts";
import { somebody } from "../stand/pieces.ts";
import { painted } from "../../art.ts";
import { turnOf } from "./city.ts";
import { FIGURE, fitted, isSomebody, shadow } from "./figures.ts";

/** The jagged line a thing is torn along, from the top down, in shares of its width and height. */
const TORN: readonly Point[] = [[0.52, -0.1], [0.47, 0.12], [0.55, 0.26], [0.46, 0.4], [0.54, 0.55], [0.45, 0.7], [0.53, 0.86], [0.48, 1.1]];
const cut = (name: string): readonly [what: string, id: string] => { const i = name.indexOf(":"); return i < 0 ? [name, ""] : [name.slice(0, i), name.slice(i + 1)]; };
/** A part that was taken, in the hand that has it, drawn in ink: its wrist lies at the left. */
const toolOf = (id: string): string | null => { const name = inkedIn(id); return name !== null && has(`grip-${name}`) ? url(`grip-${name}`) : null; };
/** The sign of a part, as it stands on her side, drawn in ink; for what she has grown herself, which has no hand of its own there. */
const signOf = (id: string): string | null => (has(`seat-${id}.ink`) ? url(`seat-${id}.ink`) : null);
const partSrc = (id: string): string | null => toolOf(id) ?? signOf(id);
/** Whether a picture is drawn in ink, by its file's name: it stands on a page as it is. */
const isInk = (src: string): boolean => /[.-]ink[.-]/.test(src);

/** A ship that is painted in the comic's hand already: all of it in one picture. */
function shipInHand(kind: string): string | null {
  const made = FLEET[kind]?.made, name = made === undefined ? undefined : "page" in made && made.page !== undefined ? made.page : "rest" in made && typeof made.rest === "string" ? made.rest : undefined;
  return name === undefined ? null : url(name);
}
/** The two halves of a broken ship as they were painted, each where it lies in the whole: `left` its bow, `right` its stern. */
function tornOf(half: string, kind: string): { readonly src: string; readonly at: readonly [number, number]; readonly size: readonly [number, number] | null } | null {
  const left = FLEET[kind]?.left;
  if (left === undefined || typeof left === "string") return null;
  if ("painted" in left && typeof left.painted === "object") { const cut_ = left.painted[half === "left" ? "bow" : "stern"]; return cut_ === undefined ? null : { src: url(cut_[0]), at: [cut_[1], cut_[2]], size: [cut_[3], cut_[4]] }; }
  if ("bowAt" in left) return half === "left" ? { src: url(left.bow), at: [left.bowAt[0], left.bowAt[1]], size: [left.size[0], left.size[1]] } : { src: url(left.hull), at: [left.hullAt[0], left.hullAt[1]], size: null };
  return null;
}
/** The pictures a thing is made of, the lowest first; none for one that is drawn. */
export function madeOf(name: string): readonly string[] {
  const [what, id] = cut(name);
  if (what === "paper") return madeOf(id);
  if (what === "person" || (what === "any" && isSomebody(id))) { const src = painted(`whole/${id}`); return src === null ? [] : [src]; }
  if (what === "half") { const [half, whole] = cut(id), it = tornOf(half, cut(whole)[1]); return it === null ? madeOf(whole) : [it.src]; }
  if (what === "ship") { const own = shipInHand(id); if (own !== null) return [own]; }
  if (what === "ship") return smallShip(id, 0, true)?.toReversed() ?? [];
  if (what === "part" || what === "any" || what === "lying") { const src = partSrc(id); return src === null ? [] : [src]; }
  return [];
}

const times = (n: number, one: (i: number) => string): string => Array.from({ length: n }, (_, i) => one(i)).join("");
/** The city in line, its forty quarters: so many lit, or, less than 0, so many in the enemy's hands, black with one small red band. The rest is dark. */
function city(lights: number): string {
  const r = shaken("quarters"), all = Array.from({ length: 40 }, (_, i) => { const row = i % 2, x = 40 + i * 23, up = Math.sin(((i + 0.5) / 40) * Math.PI); return { i, row, x, h: (row === 0 ? 150 : 96) * (0.45 + 0.7 * up) + 26 * r() }; });
  const black = Math.max(0, -lights);
  return all.sort((a, b) => a.row - b.row).map(({ i, x, h, row }) => { const y = 330 + row * 8, turn = turnOf(i), on = turn < lights, taken = turn >= 40 - black; return `${soft([[x - 17, y], [x - 15, y - h * 0.5], [x - 19, y - h * 0.84], [x, y - h], [x + 19, y - h * 0.84], [x + 15, y - h * 0.5], [x + 17, y]], on ? "#fbeec4" : taken ? "#17161d" : "#7d8199", 0.9)}${on ? times(Math.max(1, Math.floor(h / 40)), (k) => oval(x, y - 18 - k * 34, 6, 8, "#ffd564", 0.6)) : taken ? box(x - 15, y - h * 0.56, 30, 8, "#c8452f", 0.5) : ""}`; }).join("") + soft([[-10, 326], [300, 314], [700, 318], [1010, 326], [1000, 372], [500, 392], [0, 372]], lights > 0 ? "#e8cfae" : "#5d6078");
}
const label = (text: string, x: number, y: number, size: number): string => `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" fill="${INK}">${text.toUpperCase().replaceAll("&", "&amp;")}</text>`;

/** The thing itself; `size` gives a loaded picture's own measure, or null while it is not here. */
export function thing(name: string, size: (src: string) => { readonly w: number; readonly h: number } | null): Art | null {
  const [what, id] = cut(name);
  if (what === "person" || (what === "any" && isSomebody(id))) {
    const [src] = madeOf(name), own = src === undefined ? null : size(src);
    if (own === null || src === undefined) return { w: 150, h: 190, svg: somebody(id) };
    const f = fitted(id, own.w, own.h);
    return { w: FIGURE.w, h: FIGURE.h, svg: `${what === "person" ? shadow(id, own.w, own.h) : ""}<image href="${src}" x="${f.x}" y="${f.y}" width="${f.w}" height="${f.h}"/>` };
  }
  if (what === "paper") { const it = thing(id, size); if (it === null || !("svg" in it)) return null; const k = Math.min(170 / it.w, 150 / it.h); return { w: 210, h: 230, svg: `${box(5, 5, 200, 220, "#fbf6ea")}<g transform="translate(105 96) scale(${k.toFixed(3)}) translate(${-it.w / 2} ${-it.h / 2})">${it.svg}</g>${label(tongue.name(cut(id)[1]), 105, 210, Math.min(25, 330 / tongue.name(cut(id)[1]).length))}` }; }
  if (what === "list") return { w: 210, h: 170, svg: `${box(5, 5, 200, 160, "#fbf6ea")}${times(5, (i) => line([[26, 34 + i * 26], [140 + ((i * 37) % 40), 34 + i * 26]], 0.8))}${times(Math.min(5, Number(id)), (i) => line([[172, 30 + i * 26], [178, 38 + i * 26], [192, 22 + i * 26]], 1.4, "#b5402f"))}` };
  if (what === "box") return { w: 110, h: 74, svg: `${box(3, 3, 104, 68, CARGO[Number(id) % 7]!)}${times(3, (i) => line([[28 + i * 27, 8], [28 + i * 27, 66]], 0.8))}` };
  if (what === "strokes") { const n = Math.max(1, Math.min(30, Number(id))), of = Math.ceil(n / 5); return { w: 20 + Math.min(3, of) * 62, h: 10 + Math.ceil(of / 3) * 56, svg: times(of, (k) => { const x = 14 + (k % 3) * 62, y = 8 + Math.floor(k / 3) * 56, many = Math.min(5, n - k * 5); return `${times(Math.min(4, many), (i) => line([[x + i * 11, y], [x + i * 11 - 3, y + 40]], 1.3, "#f4efe2"))}${many === 5 ? line([[x - 8, y + 32], [x + 42, y + 8]], 1.3, "#f4efe2") : ""}`; }) }; }
  if (what === "name") return { w: 150, h: 46, svg: `${box(4, 4, 142, 38, "#dcb44e", 1.4)}${oval(12, 23, 2.6, 2.6, "#a9852f", 0.7)}${oval(138, 23, 2.6, 2.6, "#a9852f", 0.7)}${label(tongue.name(id) || id, 75, 31, Math.min(24, 200 / (tongue.name(id) || id).length))}` };
  if (what === "city" || what === "quarters") return { w: 1000, h: 400, svg: city(Number(id)) };
  if (what === "loot") return { w: 260, h: 130, svg: `${box(20, 60, 70, 60, "#b89468")}${soft([[96, 122], [100, 40], [128, 26], [150, 44], [150, 122]], "#6e6a78")}${oval(186, 92, 34, 30, "#f4efe2")}${line([[186, 92], [186, 70]], 1)}${line([[186, 92], [202, 96]], 1)}${path("M60 60L60 14L104 14L104 60Z", "#8d6aa8")}${oval(92, 38, 4, 4, "#e0b13e", 0.6)}` };
  const all = madeOf(name), first = all[0] === undefined ? null : size(all[0]);
  if (what === "half") {
    // A broken ship has halves that were painted as they broke; of all else one half is cut out, along a jagged line.
    const [half, whole] = cut(id), it = tornOf(half, cut(whole)[1]);
    if (it !== null) { const [w, h] = it.size ?? [first?.w ?? 0, first?.h ?? 0]; return first === null ? null : { w, h, svg: `<image href="${it.src}" width="${w}" height="${h}"/>` }; }
    const all_ = thing(whole, size), left = half === "left", key = `hf-half-${half}-${whole.replace(/\W/g, "_")}`;
    if (all_ === null || !("svg" in all_)) return null;
    const { w, h } = all_, off = left ? 0 : 0.44 * w, side = left ? -9 : w + 9;
    return { w: 0.56 * w, h, svg: `<g transform="translate(${-off} 0)"><clipPath id="${key}"><path d="M${side} -99L${TORN.map(([x, y]) => `${(x * w).toFixed(1)} ${(y * h).toFixed(1)}`).join("L")}L${side} ${h + 99}Z"/></clipPath><g clip-path="url(#${key})">${all_.svg}</g></g>` };
  }
  // A tool stands on its wrist, or lies; a sign stands, or lies on its side.
  if (first !== null && (what === "part" || what === "any" || what === "lying")) {
    const tool = toolOf(id) !== null, sign = !tool && signOf(id) !== null, turned = what === "lying" ? sign : tool, { w, h } = first, image = `<image href="${all[0]}" width="${w}" height="${h}"/>`;
    if (tool || sign) return turned ? { w: h, h: w, svg: `<g transform="${tool ? `translate(0 ${w}) rotate(-90)` : `translate(${h} 0) rotate(90)`}">${image}</g>` } : { w, h, svg: image };
  }
  // A part that is not drawn in ink yet: a paper tag with its name, on a string.
  if (all.length === 0 && (what === "part" || what === "any" || what === "lying")) { const says = tongue.name(id) || id; return { w: 260, h: 190, svg: `${line([[130, 34], [150, 12], [128, 2], [112, 14], [130, 34]], 1.2)}${path("M28 24L232 24L254 52L254 184L6 184L6 52Z", "#fbf6ea", 1.4)}${oval(130, 40, 7, 7, "#d9cdb4", 0.9)}${label(says, 130, 122, Math.min(40, 400 / says.length))}` }; }
  if (first === null) return null;
  return { ...first, svg: `<g${all.every(isInk) ? "" : ' filter="url(#hf-inked)"'}>${all.map((src) => `<image href="${src}" width="${first.w}" height="${first.h}"/>`).join("")}</g>` };
}
