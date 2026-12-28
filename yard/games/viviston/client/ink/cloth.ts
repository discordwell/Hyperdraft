// The style sheets of the look before, turned into ink on paper by rule: what is written or drawn on a page is in one of the three
// inks, whatever lies under words is paper, and nothing glows, blurs or casts a shadow. So every sheet of the game wears the dress,
// whoever writes in it meanwhile; what is ruled, cut and laid out anew comes after them in `sheet.ts`.

import { styleA } from "../../look/dress.ts";
import { inked } from "../../look/dress.ts";
import { inkFor, mixed, parts } from "./inks.ts";
import { washed } from "./marks.ts";
import { lettered } from "./pen.ts";

const LIGHT = /var\(--game-(chalk|bone|linen|ash|flesh|skin|fog|white|lamp|rose|sheen)(,[^)]*)?\)/g;
const colours = (text: string, how: (rgb: readonly [number, number, number], alpha: number) => string): string => text.replace(/#[\da-fA-F]{3,8}\b|rgba?\([^()]*\)/g, (c) => { const is = parts(c); return is === null ? c : how(is.rgb, is.alpha); });
/** What lies behind words: paper, as much of it as there was of the other. */
const behind = (text: string): string => (/url\(/.test(text) ? text : /* a light that goes out into nothing */ /radial-gradient/.test(text) && /transparent/.test(text) ? "none" : colours(text, (rgb, alpha) => (alpha < 0.3 ? mixed(inkFor(rgb) === "paper" ? "black" : inkFor(rgb), alpha * 0.8) : mixed("paper", alpha > 0.5 ? 1 : alpha))).replace(LIGHT, "var(--game-panel)").replace(/var\(--game-(wine|plum|teal|steel|gun|blood)\)/g, "var(--game-panel)"));
const drawn = (text: string): string => colours(text, (rgb, alpha) => mixed(inkFor(rgb) === "paper" ? "black" : inkFor(rgb), alpha));
/** The parts of a list, whose commas in brackets part nothing. */
function listed(value: string): readonly string[] {
  const all = [""]; let deep = 0;
  for (const c of value) { if (c === "(") deep++; else if (c === ")") deep--; if (c === "," && deep === 0) all.push(""); else all[all.length - 1] += c; }
  return all;
}
export function clothed(css: string): string {
  return css.replace(/(^|[;{\s])([a-z-]+)(\s*:\s*)([^;{}]+)(?=[;}])/g, (all, before: string, name: string, colon: string, value: string) => {
    const now = (v: string): string => `${before}${name}${colon}${v}`;
    if (name === "font" || name === "font-family") return now(lettered(value));
    if (name === "background" || name === "background-color" || name === "background-image") return now(behind(value));
    if (name === "text-shadow" || name === "box-shadow") return now(name === "text-shadow" ? (value.trim() === "none" ? value : "var(--rim-of)") : drawn(listed(value).filter((q) => /0 0 0 /.test(q)).join() || "none"));
    if (name === "filter" || name === "backdrop-filter") return now(/blur|drop-shadow/.test(value) ? "none" : paler(value));
    // A sheet's own name for a colour.
    if (name.startsWith("--")) return now(/^--game-(panel|night|abyss|deep|raised)$/.test(name) ? behind(value) : drawn(value));
    if (/^(color|fill|stroke|border|outline|text-decoration|caret|column-rule)/.test(name) && !/style|width|radius|offset/.test(name)) return now(drawn(value));
    return all;
  });
}
/** What was darkened because it is not meant now is washed out towards the paper instead. */
const paler = (value: string): string => value.replace(/brightness\(calc\(1 - ([^()]*(?:\([^()]*\))?[^()]*)\)\)/g, styleA ? "opacity(calc(1 - .7 * $1))" : "contrast(calc(1 - $1)) brightness(calc(1 + $1))").replace(/brightness\((0?\.\d+)\)/g, (_, n: string) => washed(+n).trim() || "brightness(1)");
/** A finger points at nothing: what it touched last stayed blue as if it were pointed at, and blue says other things too (found by players on phones, 2026-12-26). It weighs no more than `:hover` alone. */
export const byMouse = (css: string): string => css.replaceAll(":hover", ':hover:where(:root:not([data-input="touch"]) *)');
/** A sheet as the game wears it. */
export const cloth = (css: string): string => byMouse(inked ? clothed(css) : css);
