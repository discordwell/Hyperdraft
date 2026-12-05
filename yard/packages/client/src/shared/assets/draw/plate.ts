// A story panel drawn in code until the panel is drawn. Stage plates are in
// src/assets/plates.ts.

import { skin } from "../../theme/skin.ts";

/** A typeset card with the panel's caption, until the panel is drawn. */
export function panelSvg(id: string): string {
  const ink = skin.color.ink;
  const paper = skin.color.paper;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360">`,
    `<rect width="640" height="360" fill="${ink}"/>`,
    `<rect x="24" y="24" width="592" height="312" fill="none" stroke="${paper}" stroke-width="3"/>`,
    `<path d="M320 40 v 70 M290 130 a 30 18 0 0 1 60 0 z" stroke="${paper}" stroke-width="3" fill="${paper}"/>`,
    `<text x="320" y="250" fill="${paper}" font-family="serif" font-size="28" text-anchor="middle">${id.toUpperCase()}</text>`,
    `</svg>`,
  ].join("");
}

/**
 * An off-duty tile's mark drawn in code until its art exists (`duty/<id>`): Study's open book under a lamp, in the ink
 * colour on a clear ground, as the board drew it before art top-up 3 painted `duty/study`.
 */
export function dutySvg(id: string): string | null {
  if (id !== "study") return null;
  const ink = skin.color.ink;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="-24 -24 96 96">`,
    `<path d="M24 4 v6 M14 16 a10 6 0 0 1 20 0 z" stroke="${ink}" stroke-width="2" fill="${ink}"/>`,
    `<path d="M23 26 C 18 22, 10 21, 4 22 V 42 C 10 41, 18 42, 23 45 Z M25 26 C 30 22, 38 21, 44 22 V 42 C 38 41, 30 42, 25 45 Z" fill="${ink}"/>`,
    `</svg>`,
  ].join("");
}
