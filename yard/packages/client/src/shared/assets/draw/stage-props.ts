// Things the stage lays over a plate that its painting lacks, drawn in code until the art run paints them (BUILD-WORDS
// section 4, "Draw"): each a cut-out on a clear ground, its key the art run's (catalog.ts STAGE_PROPS).

import { STANDIN_INKS as P } from "../../theme/standin-inks.ts";

/**
 * Harlan Dunne's green hat on the water by Sluice Gate Nine's open wheel (act2.read.md screen 435: "Dunne's green hat
 * turning by the open valve wheel, and no Dunne"; Her Mark 4d, item 5): a soft felt fedora of his suit's bottle green,
 * its crown lit where the lamp catches it, a black band, its brim afloat. The lower quarter is the part under the
 * water: the stage sets the surface across it. The 4d look: in the suit's own dark green, small, it read as a scrap.
 */
function dunnesHat(): string {
  const W = 300;
  const H = 140;
  const parts = [
    // The brim, wide and a little tipped, its far edge raised, its near edge caught by the light.
    `<path d="M14 104 Q40 84 150 86 Q262 84 288 100 Q270 122 150 124 Q32 124 14 104 Z" fill="${P.dunneGreen}" stroke="${P.black}" stroke-width="4" stroke-linejoin="round"/>`,
    `<path d="M30 108 Q90 118 150 118 Q220 118 270 104" fill="none" stroke="${P.dunneGreenLit}" stroke-width="5" stroke-linecap="round"/>`,
    // The crown, pinched at the front, with its crease, lit on the side toward the lamp.
    `<path d="M78 96 Q74 40 108 26 Q150 14 196 26 Q228 40 222 96 Z" fill="${P.dunneGreenLight}" stroke="${P.black}" stroke-width="4" stroke-linejoin="round"/>`,
    `<path d="M84 92 Q80 44 110 30 Q130 22 150 22 Q144 46 152 70 Q120 74 84 92 Z" fill="${P.dunneGreenLit}"/>`,
    `<path d="M150 22 Q144 46 152 70" fill="none" stroke="${P.black}" stroke-width="3" opacity="0.7"/>`,
    // The band.
    `<path d="M80 80 Q150 70 220 80 L222 96 Q150 88 78 96 Z" fill="${P.black}"/>`,
  ];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${parts.join("")}</svg>`;
}

/** A stage prop's stand-in, by its catalog id, or null for one with none (a way's overlay: painted, or nothing). */
export function stagePropSvg(id: string): string | null {
  return id === "dunnes_hat" ? dunnesHat() : null;
}
