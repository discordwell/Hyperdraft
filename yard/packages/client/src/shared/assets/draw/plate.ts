// A stage plate and a panel drawn in code. Packet A's staging rule: the
// heaviest black at the edges and top, and a lit middle band behind the
// combatants, so black figures read as shapes.

import { skin } from "../../theme/skin-a.ts";
import { hashId, pick } from "./seed.ts";

export function plateSvg(id: string, act: number): string {
  const h = hashId(id);
  const ink = skin.color.ink;
  const paper = skin.color.paper;
  const spot = skin.color.acts[act === 2 ? 2 : act === 3 ? 3 : 1].spot;
  const lamp = pick(h, 1, 300, 1100);
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="424" viewBox="0 0 1440 424" preserveAspectRatio="xMidYMid slice">`,
    `<rect width="1440" height="424" fill="${ink}"/>`,
    `<rect y="${pick(h, 2, 120, 150)}" width="1440" height="${pick(h, 3, 220, 250)}" fill="${spot}"/>`,
    `<path d="M0 360 L1440 ${pick(h, 4, 350, 370)} L1440 424 L0 424 Z" fill="${paper}"/>`,
    `<path d="M${lamp} 0 v 40 M${lamp - 30} 56 a 30 16 0 0 1 60 0 z" stroke="${paper}" stroke-width="4" fill="${paper}"/>`,
    `<rect x="${pick(h, 5, 0, 200)}" y="0" width="${pick(h, 6, 60, 140)}" height="424" fill="${ink}"/>`,
    `<rect x="${pick(h, 7, 1240, 1380)}" y="0" width="${pick(h, 8, 60, 140)}" height="424" fill="${ink}"/>`,
    `</svg>`,
  ].join("");
}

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
