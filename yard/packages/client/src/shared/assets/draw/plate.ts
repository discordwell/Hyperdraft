// A story panel drawn in code until the panel is drawn. Stage plates are in
// src/assets/plates.ts.

import { skin } from "../../theme/skin-a.ts";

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
