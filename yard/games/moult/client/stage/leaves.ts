// Made by tools/figures.mjs --book from the painter's pictures; mended by hand in tools/mend.json. Do not edit.

import type { Pic } from "./pictures.ts";

/** The bestiary's figures, by the names the painted ones have (pictures.ts). */
export const LEAVES: Readonly<Record<string, Pic>> = {
  "cast/fallen": { url: new URL("../pictures/book/cast/fallen.webp", import.meta.url).href, w: 826, h: 737, foot: [0.785, 0.999], tall: 0.857 },
  "cast/stand": { url: new URL("../pictures/book/cast/stand.webp", import.meta.url).href, w: 750, h: 767, foot: [0.5, 0.999], tall: 0.891 },
  "foe/sexton/rest": { url: new URL("../pictures/book/foe/sexton/rest.webp", import.meta.url).href, w: 1233, h: 619, foot: [0.55, 0.999], tall: 1 },
  "foe/stag/rest": { url: new URL("../pictures/book/foe/stag/rest.webp", import.meta.url).href, w: 1287, h: 1009, foot: [0.556, 0.999], tall: 1 },
  "hero/idle": { url: new URL("../pictures/book/hero/idle.webp", import.meta.url).href, w: 750, h: 860, foot: [0.5, 0.999], tall: 1, order: new URL("../pictures/book/hero/idle.order.webp", import.meta.url).href, pen: new URL("../pictures/book/hero/idle.pen.webp", import.meta.url).href, arm: [{ url: new URL("../pictures/book/hero/idle.arm.webp", import.meta.url).href, pin: [0.281, 0.257], tip: [0.482, 0.669], share: 1 }, { url: new URL("../pictures/book/hero/idle.cap.webp", import.meta.url).href, pin: [0.295, 0.227], share: 0.18 }] },
  "hero/soft": { url: new URL("../pictures/book/hero/soft.webp", import.meta.url).href, w: 371, h: 564, foot: [0.6, 0.999], tall: 0.971, pen: new URL("../pictures/book/hero/soft.pen.webp", import.meta.url).href },
};
