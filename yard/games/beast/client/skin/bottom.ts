import { ellipse, flat, stroke } from "../lines.ts";

// The Thing from the Bottom in the paintings' hand (2026-12-23), as the fight shows it now (old_things.ts): a hide like a
// tent, one side of it lifted, and four eyes in the dark under it. The style's painting of it, a heap with an eye in every
// fold, is another animal.

const INK = "#04332e", HIDE = "#a9b5aa", HIDE_LIT = "#c9d3c8", HIDE_SHADE = "#7f8f84", UNDER = "#0b2b2c", WHITE = "#f4f7f0", IRIS = "#35b9b5";

/** An eye of it, looking to screen-left. */
const eye = (x: number, y: number, r: number): string => flat(ellipse(x, y, r, r), WHITE) + stroke(ellipse(x, y, r, r), INK, 4) + flat(ellipse(x - r * 0.34, y, r * 0.58, r * 0.6), IRIS) + flat(ellipse(x - r * 0.42, y, r * 0.24, r * 0.28), INK);

/** It, its foot at 0,0, 340 wide and 236 tall, the lifted side to screen-left. */
export function fromTheBottom(): string {
  const dark = "M-134 0C-128 -46 -104 -92 -60 -116C-14 -138 38 -124 62 -84C78 -56 84 -26 86 0Z";
  const hide = "M-150 0C-160 -10 -166 -26 -160 -40C-154 -88 -132 -132 -98 -164C-92 -178 -78 -186 -66 -184C-56 -200 -38 -206 -24 -200C-10 -214 14 -216 28 -204C46 -214 66 -206 74 -192C92 -194 106 -182 108 -166C124 -160 134 -146 134 -130C148 -96 160 -48 170 0C158 8 144 2 136 -4C126 6 112 6 104 -2C98 4 90 4 86 0C84 -26 78 -56 62 -84C38 -124 -14 -138 -60 -116C-104 -92 -128 -46 -134 0C-138 6 -146 6 -150 0Z";
  let out = flat(dark, UNDER) + eye(-62, -52, 21) + eye(-14, -74, 13) + eye(24, -52, 13) + eye(-18, -28, 10);
  out += flat(hide, HIDE) + flat("M108 -166C124 -160 134 -146 134 -130C148 -96 160 -48 170 0C158 8 144 2 136 -4C126 6 112 6 104 -2C112 -60 112 -110 96 -150Z", HIDE_SHADE) + flat("M-134 0C-128 -46 -104 -92 -60 -116C-14 -138 38 -124 62 -84L72 -96C48 -140 -14 -156 -66 -132C-116 -104 -142 -54 -148 -4Z", HIDE_SHADE);
  out += flat("M-96 -156C-60 -186 -20 -194 16 -190C-24 -180 -64 -166 -100 -134C-120 -114 -134 -88 -144 -58C-140 -98 -122 -134 -96 -156Z", HIDE_LIT);
  out += stroke("M-66 -184C-70 -170 -78 -158 -88 -148M-24 -200C-26 -184 -30 -172 -36 -162M28 -204C32 -188 34 -174 34 -160M74 -192C82 -172 88 -150 92 -126M106 -20C108 -60 106 -100 96 -132M136 -8C136 -44 130 -84 120 -112", INK, 4);
  return out + stroke(hide, INK, 6);
}
