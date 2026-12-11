// Things the stage lays over a plate that its painting lacks, drawn in code until the art run paints them (BUILD-WORDS
// section 4, "Draw"): each a cut-out on a clear ground, its key the art run's (catalog.ts STAGE_PROPS).

import { STANDIN_INKS as P } from "../../theme/standin-inks.ts";

/**
 * Harlan Dunne's green hat on the water by Sluice Gate Nine's open wheel (act2.read.md screen 435: "Dunne's green hat
 * turning by the open valve wheel, and no Dunne"; Her Mark 4d, item 5): a soft felt hat of his suit's bottle green, a
 * black band, its brim afloat. The lower quarter is the part under the water: the stage sets the surface across it.
 */
function dunnesHat(): string {
  const W = 300;
  const H = 140;
  const parts = [
    // The brim, wide and a little tipped, its far edge raised.
    `<path d="M14 104 Q40 84 150 86 Q262 84 288 100 Q270 122 150 124 Q32 124 14 104 Z" fill="${P.dunneGreen}" stroke="${P.black}" stroke-width="4" stroke-linejoin="round"/>`,
    // The crown, pinched at the front, with its crease.
    `<path d="M78 96 Q74 40 108 26 Q150 14 196 26 Q228 40 222 96 Z" fill="${P.dunneGreen}" stroke="${P.black}" stroke-width="4" stroke-linejoin="round"/>`,
    `<path d="M150 22 Q144 46 152 70" fill="none" stroke="${P.black}" stroke-width="3" opacity="0.7"/>`,
    `<path d="M96 40 Q120 30 140 30" fill="none" stroke="${P.dunneGreenLight}" stroke-width="5" stroke-linecap="round"/>`,
    // The band.
    `<path d="M80 80 Q150 70 220 80 L222 96 Q150 88 78 96 Z" fill="${P.black}"/>`,
  ];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${parts.join("")}</svg>`;
}

/** A stage prop's stand-in, by its catalog id, or null for one with none (a way's overlay: painted, or nothing). */
export function stagePropSvg(id: string): string | null {
  return id === "dunnes_hat" ? dunnesHat() : null;
}
