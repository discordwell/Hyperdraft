// What the game sets into a piece: a ship, a part, somebody, a list, the city with as many quarters lit as there are. Ships
// and parts are the game's own pictures, and until they are painted in the comic's hand they are given flat colours and an
// ink line here.

import { tongue } from "../../../content/game.ts";
import { looseOf, partIn, pieceIn } from "../../../look/parts.ts";
import { url } from "../../../look/art.ts";
import { INK as FLEET } from "../../../look/ink-ships.ts";
import { smallShip } from "../../../look/ships.ts";
import { type Art, INK, shaken } from "../draw.ts";
import { CARGO, box, line, oval, path, soft } from "../stand/kit.ts";
import { somebody } from "../stand/pieces.ts";
import { painted } from "../../art.ts";
import { turnOf } from "./city.ts";
import { FIGURE, INHAND, fitted, isSomebody, shadow } from "./figures.ts";

const cut = (name: string): readonly [what: string, id: string] => { const i = name.indexOf(":"); return i < 0 ? [name, ""] : [name.slice(0, i), name.slice(i + 1)]; };
const partSrc = (id: string): string | null => looseOf(id) ?? partIn(id)?.src ?? pieceIn(id);

/** A ship that is painted in the comic's hand already: all of it in one picture. */
function shipInHand(kind: string): string | null {
  const made = FLEET[kind]?.made, name = made === undefined ? undefined : "page" in made && made.page !== undefined ? made.page : "rest" in made && typeof made.rest === "string" ? made.rest : undefined;
  return name === undefined ? null : url(name);
}
/** The pictures a thing is made of, the lowest first; none for one that is drawn. */
export function madeOf(name: string): readonly string[] {
  const [what, id] = cut(name);
  if (what === "paper") return madeOf(id);
  if (what === "person" || (what === "any" && isSomebody(id))) { const src = painted(`whole/${id}`); return src === null ? [] : [src]; }
  if (what === "ship") { const own = shipInHand(id); if (own !== null) return [own]; }
  if (what === "ship") return smallShip(id, 0, true)?.toReversed() ?? [];
  if (what === "part" || what === "any") { const src = partSrc(id); return src === null ? [] : [src]; }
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
    return { w: FIGURE.w, h: FIGURE.h, svg: `${what === "person" ? shadow(id, own.w, own.h) : ""}<image href="${src}" x="${f.x}" y="${f.y}" width="${f.w}" height="${f.h}"${INHAND.has(id) ? "" : ' filter="url(#hf-inked)"'}/>` };
  }
  if (what === "paper") { const it = thing(id, size); if (it === null || !("svg" in it)) return null; const k = Math.min(170 / it.w, 150 / it.h); return { w: 210, h: 230, svg: `${box(5, 5, 200, 220, "#fbf6ea")}<g transform="translate(105 96) scale(${k.toFixed(3)}) translate(${-it.w / 2} ${-it.h / 2})">${it.svg}</g>${label(tongue.name(cut(id)[1]), 105, 210, Math.min(25, 330 / tongue.name(cut(id)[1]).length))}` }; }
  if (what === "list") return { w: 210, h: 170, svg: `${box(5, 5, 200, 160, "#fbf6ea")}${times(5, (i) => line([[26, 34 + i * 26], [140 + ((i * 37) % 40), 34 + i * 26]], 0.8))}${times(Math.min(5, Number(id)), (i) => line([[172, 30 + i * 26], [178, 38 + i * 26], [192, 22 + i * 26]], 1.4, "#b5402f"))}` };
  if (what === "box") return { w: 110, h: 74, svg: `${box(3, 3, 104, 68, CARGO[Number(id) % 7]!)}${times(3, (i) => line([[28 + i * 27, 8], [28 + i * 27, 66]], 0.8))}` };
  if (what === "strokes") { const n = Math.max(1, Math.min(30, Number(id))), of = Math.ceil(n / 5); return { w: 20 + Math.min(3, of) * 62, h: 10 + Math.ceil(of / 3) * 56, svg: times(of, (k) => { const x = 14 + (k % 3) * 62, y = 8 + Math.floor(k / 3) * 56, many = Math.min(5, n - k * 5); return `${times(Math.min(4, many), (i) => line([[x + i * 11, y], [x + i * 11 - 3, y + 40]], 1.3, "#f4efe2"))}${many === 5 ? line([[x - 8, y + 32], [x + 42, y + 8]], 1.3, "#f4efe2") : ""}`; }) }; }
  if (what === "name") return { w: 120, h: 40, svg: label(tongue.name(id) || id, 60, 28, Math.min(24, 170 / (tongue.name(id) || id).length)) };
  if (what === "city" || what === "quarters") return { w: 1000, h: 400, svg: city(Number(id)) };
  if (what === "loot") return { w: 260, h: 130, svg: `${box(20, 60, 70, 60, "#b89468")}${soft([[96, 122], [100, 40], [128, 26], [150, 44], [150, 122]], "#6e6a78")}${oval(186, 92, 34, 30, "#f4efe2")}${line([[186, 92], [186, 70]], 1)}${line([[186, 92], [202, 96]], 1)}${path("M60 60L60 14L104 14L104 60Z", "#8d6aa8")}${oval(92, 38, 4, 4, "#e0b13e", 0.6)}` };
  const all = madeOf(name), first = all[0] === undefined ? null : size(all[0]);
  // A part that nobody has painted yet: a paper tag with its name, on a string.
  if (all.length === 0 && (what === "part" || what === "any")) { const says = tongue.name(id) || id; return { w: 260, h: 190, svg: `${line([[130, 34], [150, 12], [128, 2], [112, 14], [130, 34]], 1.2)}${path("M28 24L232 24L254 52L254 184L6 184L6 52Z", "#fbf6ea", 1.4)}${oval(130, 40, 7, 7, "#d9cdb4", 0.9)}${label(says, 130, 122, Math.min(40, 400 / says.length))}` }; }
  if (first === null) return null;
  return { ...first, svg: `<g${what === "ship" && shipInHand(id) !== null ? "" : ' filter="url(#hf-inked)"'}>${all.map((src) => `<image href="${src}" width="${first.w}" height="${first.h}"/>`).join("")}</g>` };
}
