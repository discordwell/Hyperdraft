import type { Drawn } from "../lines.ts";
import { box, ellipse, flat, poly, stroke, under } from "../lines.ts";
import { INK } from "./after_you.ts";
import { BAR, BAR_LIT, BAR_SHADE, DOOR, DOOR_SHADE, block, chalk, inked, line } from "./block.ts";

// The lost run's picture (2026-12-23): the Beast on the floor of his own cell, behind bars it never had, with a padlock
// on them as big as his head, and his camera on the floor outside. It is the page every lost run ends on.

/** Five of his strokes, the last across the four. */
const five = (x: number, y: number, k: number): string => `<g transform="translate(${x} ${y}) scale(${k})">${chalk("M0 2L-3 46M15 0L12 47M30 3L26 48M45 1L41 46", 6) + chalk("M-10 38L56 8", 6)}</g>`;

/** His broken camera on its side, its bracket snapped, about 0,0. */
const camera = (): string =>
  inked("M34 14L74 30L82 18L92 26L86 40L70 44L28 30Z", BAR_SHADE) + inked("M-62 -30L40 -46C54 -46 62 -34 62 -18C62 0 56 12 44 14L-54 34C-66 34 -72 18 -72 2C-72 -14 -68 -28 -62 -30Z", "#efe6d2", 6) + flat("M-70 12L60 -8C58 4 52 12 44 14L-54 34C-62 34 -68 26 -70 12Z", "#c9bea8") +
  inked(ellipse(-60, 2, 20, 31), "#33485e", 6) + flat(ellipse(-62, 2, 11, 18), "#6f8fb0") + flat(ellipse(-66, -6, 4, 6), "#e4ece8") + line("M-68 -14L-56 2L-64 8L-54 20", 3);

/** The padlock, its middle at 0,0. */
const padlock = (): string =>
  stroke("M-44 -52V-104C-44 -160 44 -160 44 -104V-52", INK, 40) + stroke("M-44 -52V-104C-44 -160 44 -160 44 -104V-52", BAR, 27) + stroke("M-50 -56V-104C-50 -140 -20 -150 0 -150", BAR_LIT, 6) +
  inked("M-78 -56H78C88 -56 92 -48 92 -40V62C92 78 82 88 66 88H-66C-82 88 -92 78 -92 62V-40C-92 -48 -88 -56 -78 -56Z", "#e8ad3f", 7) + flat("M58 -52H76C86 -52 88 -46 88 -40V62C88 76 80 84 66 84H40C54 78 60 66 60 50Z", "#b07a2c") + flat("M-80 -44H50V-32H-80Z", "#f8d97c") +
  flat(`${ellipse(0, 6, 17, 17)}M-9 12H9L15 52H-15Z`, INK);

/**
 * "The Beast is back in his cell. This time it has a lock." "Hey! Who locked this?"
 * Regression (the lookers, T7, 2026-12-11): the lost run's words once stood over his block with its door wide open and no Beast, and then
 * over one who grinned behind the padlock: he is in it, and sulks.
 */
export const lockedIn: Drawn = (_, _size, him) => {
  let out = block(700, [690]);
  for (const [y, xs] of [[150, [70, 160, 250, 340, 440, 540, 1130, 1230, 1330, 1430, 1530]], [226, [60, 158, 256, 350, 448, 1160, 1262, 1360, 1462, 1560]]] as const) xs.forEach((x, i) => (out += five(x, y + ((i * 7) % 9), 1.16)));
  // His bed, along the wall.
  out += inked("M1010 596C1100 586 1500 586 1560 598V650H1010Z", "#e6e1d0", 6) + inked("M1400 560C1440 540 1540 542 1560 566C1566 590 1556 606 1536 610L1412 612C1392 604 1388 576 1400 560Z", "#f4efe2", 6) + inked(box(1000, 646, 580, 30), DOOR, 6) + inked(box(1020, 676, 24, 110), DOOR_SHADE) + inked(box(1540, 676, 24, 110), DOOR_SHADE) + inked("M1580 700V560C1580 536 1610 536 1610 560V790H1582Z", DOOR, 6);
  out += under(800, 850, 330, "#3f6680") + him("defeat", 800, 850, 720);
  // The bars, the door in them, and what holds it.
  const bar = (x: number, w = 34): string => inked(box(x - w / 2, 70, w, 800), BAR, 6) + flat(box(x - w * 0.26, 74, w * 0.27, 792), BAR_LIT);
  const rail = (y: number): string => inked(box(-20, y, 1712, 40), BAR, 6) + flat(box(-20, y + 7, 1712, 9), BAR_LIT);
  let bars = [70, 218, 366, 514, 1122, 1270, 1418, 1566].map((x) => bar(x)).join("") + rail(40) + rail(846);
  bars += [666, 960].map((x) => bar(x, 26)).join("") + inked(box(566, 84, 494, 30), BAR_SHADE, 6) + inked(box(566, 812, 494, 30), BAR_SHADE, 6) + inked(box(548, 84, 40, 758), BAR_SHADE, 6) + inked(box(1036, 84, 40, 758), BAR_SHADE, 6);
  bars += [180, 690].map((y) => inked(box(530, y, 34, 74), DOOR_SHADE)).join("") + inked(poly([[1030, 452], [1150, 452], [1150, 520], [1030, 520]]), BAR_SHADE, 6);
  return out + `<g data-lock="">${bars}<g transform="translate(1100 600) rotate(4)">${padlock()}</g></g>` + under(300, 912, 90, "#3f6680") + `<g transform="translate(300 884) rotate(-8) scale(.92)">${camera()}</g>`;
};
