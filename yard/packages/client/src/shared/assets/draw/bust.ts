// A bust drawn in code (SPEC §10): a hat and shoulders, seeded by the name.

import { skin } from "../../theme/skin-a.ts";
import { hashId, pick } from "./seed.ts";

export function bustSvg(name: string): string {
  const h = hashId(name);
  const ink = skin.color.ink;
  const paper = skin.color.paper;
  const headR = pick(h, 1, 15, 20);
  const brim = pick(h, 2, 22, 34);
  const cx = 50;
  const cy = 46;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100">`,
    `<rect width="100" height="100" fill="${paper}"/>`,
    `<path d="M10 100 Q ${cx} ${cy + pick(h, 3, 10, 24)} 90 100 Z" fill="${ink}"/>`,
    `<circle cx="${cx}" cy="${cy}" r="${headR}" fill="${ink}"/>`,
    `<path d="M${cx - brim} ${cy - headR * 0.4} h ${brim * 2}" stroke="${ink}" stroke-width="5"/>`,
    `<rect x="${cx - headR * 0.8}" y="${cy - headR * 1.4}" width="${headR * 1.6}" height="${headR}" fill="${ink}"/>`,
    `<path d="M${cx - 4} ${cy + headR + 4} l 4 ${pick(h, 4, 12, 22)} l 4 ${-pick(h, 5, 12, 22)}" stroke="${paper}" stroke-width="1.5" fill="none"/>`,
    `</svg>`,
  ].join("");
}
