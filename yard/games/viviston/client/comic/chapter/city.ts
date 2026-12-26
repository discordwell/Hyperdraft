// Viviston as this run has left it: one painting of it with every window lit, the same with every window dark, and the
// same with every quarter taken. Out of these each of the forty is cut (`quarters.json`, traced by city.py) as it stands.

import type { Art } from "../draw.ts";
import SHAPES from "./quarters.json" with { type: "json" };

/** The three, the lowest first. */
export const CITY = ["city-dark", "city-lit", "city-taken"] as const;
/** The order in which quarters go dark, over the whole city and not from one end. */
export const turnOf = (q: number): number => (q * 17) % 40;
/** So many lit; less than 0: so many taken, and the rest dark. */
export function cityOf(lights: number, [dark, lit, taken]: readonly string[]): Art {
  const { w, h, quarters } = SHAPES, cut = (is: string, src: string, on: (turn: number) => boolean): string => {
    const all = quarters.filter((_, q) => on(turnOf(q))).join("");
    return all === "" ? "" : `<clipPath id="hf-city-${is}${lights}"><path d="${all}"/></clipPath><g clip-path="url(#hf-city-${is}${lights})"><image href="${src}" width="${w}" height="${h}"/></g>`;
  };
  return { w, h, svg: `<image href="${dark}" width="${w}" height="${h}"/>${cut("lit", lit!, (turn) => turn < lights)}${cut("taken", taken!, (turn) => turn >= 40 + lights)}` };
}
