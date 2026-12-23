// Made by tools/figures.mjs --book from the painter's pictures; mended by hand in tools/mend.json. Do not edit.

import type { Pic } from "./pictures.ts";

/** The bestiary's figures, by the names the painted ones have (pictures.ts). */
export const LEAVES: Readonly<Record<string, Pic>> = {
  "cast/fallen": { url: new URL("../pictures/book/cast/fallen.webp", import.meta.url).href, w: 1019, h: 658, foot: [0.5, 0.985], tall: 0.74 },
  "cast/front": { url: new URL("../pictures/book/cast/front.webp", import.meta.url).href, w: 782, h: 792, foot: [0.5, 0.999], tall: 0.921 },
  "cast/stand": { url: new URL("../pictures/book/cast/stand.webp", import.meta.url).href, w: 712, h: 866, foot: [0.42, 0.985], tall: 0.921 },
  "foe/annis/rest": { url: new URL("../pictures/book/foe/annis/rest.webp", import.meta.url).href, w: 576, h: 989, foot: [0.494, 0.999], tall: 1 },
  "foe/antlion/rest": { url: new URL("../pictures/book/foe/antlion/rest.webp", import.meta.url).href, w: 1342, h: 903, foot: [0.508, 0.999], tall: 1 },
  "foe/bombardier/rest": { url: new URL("../pictures/book/foe/bombardier/rest.webp", import.meta.url).href, w: 1238, h: 602, foot: [0.565, 0.999], tall: 1 },
  "foe/corpse-carrier/rest": { url: new URL("../pictures/book/foe/corpse-carrier/rest.webp", import.meta.url).href, w: 1223, h: 817, foot: [0.489, 0.999], tall: 1 },
  "foe/grub/rest": { url: new URL("../pictures/book/foe/grub/rest.webp", import.meta.url).href, w: 427, h: 301, foot: [0.669, 0.999], tall: 1 },
  "foe/hornet/rest": { url: new URL("../pictures/book/foe/hornet/rest.webp", import.meta.url).href, w: 1436, h: 970, foot: [0.591, 0.999], tall: 1 },
  "foe/ked/rest": { url: new URL("../pictures/book/foe/ked/rest.webp", import.meta.url).href, w: 722, h: 310, foot: [0.453, 0.999], tall: 1 },
  "foe/pismire/rest": { url: new URL("../pictures/book/foe/pismire/rest.webp", import.meta.url).href, w: 755, h: 387, foot: [0.613, 0.999], tall: 1 },
  "foe/sexton-hen/rest": { url: new URL("../pictures/book/foe/sexton-hen/rest.webp", import.meta.url).href, w: 1282, h: 533, foot: [0.416, 0.999], tall: 1 },
  "foe/sexton/rest": { url: new URL("../pictures/book/foe/sexton/rest.webp", import.meta.url).href, w: 1228, h: 619, foot: [0.548, 0.999], tall: 1 },
  "foe/slater/rest": { url: new URL("../pictures/book/foe/slater/rest.webp", import.meta.url).href, w: 2078, h: 686, foot: [0.468, 0.999], tall: 1 },
  "foe/snail-hunter/rest": { url: new URL("../pictures/book/foe/snail-hunter/rest.webp", import.meta.url).href, w: 1573, h: 602, foot: [0.56, 0.999], tall: 1 },
  "foe/squire/rest": { url: new URL("../pictures/book/foe/squire/rest.webp", import.meta.url).href, w: 729, h: 843, foot: [0.633, 0.999], tall: 1 },
  "foe/stag/rest": { url: new URL("../pictures/book/foe/stag/rest.webp", import.meta.url).href, w: 1266, h: 991, foot: [0.548, 0.999], tall: 1 },
  "foe/trapjaw/rest": { url: new URL("../pictures/book/foe/trapjaw/rest.webp", import.meta.url).href, w: 1385, h: 688, foot: [0.564, 0.999], tall: 1 },
  "foe/wallfish/rest": { url: new URL("../pictures/book/foe/wallfish/rest.webp", import.meta.url).href, w: 1607, h: 828, foot: [0.58, 0.999], tall: 1 },
  "foe/watchman/rest": { url: new URL("../pictures/book/foe/watchman/rest.webp", import.meta.url).href, w: 1235, h: 817, foot: [0.515, 0.999], tall: 1 },
  "hero/crush": { url: new URL("../pictures/book/hero/crush.webp", import.meta.url).href, w: 1015, h: 683, foot: [0.5, 0.975], tall: 0.826, order: new URL("../pictures/book/hero/crush.order.webp", import.meta.url).href, pen: new URL("../pictures/book/hero/crush.pen.webp", import.meta.url).href },
  "hero/guard": { url: new URL("../pictures/book/hero/guard.webp", import.meta.url).href, w: 734, h: 861, foot: [0.5, 0.985], tall: 0.972, order: new URL("../pictures/book/hero/guard.order.webp", import.meta.url).href, pen: new URL("../pictures/book/hero/guard.pen.webp", import.meta.url).href },
  "hero/hurt": { url: new URL("../pictures/book/hero/hurt.webp", import.meta.url).href, w: 820, h: 884, foot: [0.5, 0.985], tall: 1.028, order: new URL("../pictures/book/hero/hurt.order.webp", import.meta.url).href, pen: new URL("../pictures/book/hero/hurt.pen.webp", import.meta.url).href },
  "hero/idle": { url: new URL("../pictures/book/hero/idle.webp", import.meta.url).href, w: 782, h: 860, foot: [0.5, 0.985], tall: 1, order: new URL("../pictures/book/hero/idle.order.webp", import.meta.url).href, pen: new URL("../pictures/book/hero/idle.pen.webp", import.meta.url).href, arm: [{ url: new URL("../pictures/book/hero/idle.arm.webp", import.meta.url).href, pin: [0.271, 0.209], tip: [0.477, 0.693], share: 1 }, { url: new URL("../pictures/book/hero/idle.cap.webp", import.meta.url).href, pin: [0.298, 0.205], share: 0.18 }] },
  "hero/jab": { url: new URL("../pictures/book/hero/jab.webp", import.meta.url).href, w: 794, h: 878, foot: [0.41, 0.985], tall: 1.021, order: new URL("../pictures/book/hero/jab.order.webp", import.meta.url).href, pen: new URL("../pictures/book/hero/jab.pen.webp", import.meta.url).href },
  "hero/soft": { url: new URL("../pictures/book/hero/soft.webp", import.meta.url).href, w: 610, h: 881, foot: [0.53, 0.985], tall: 0.88, pen: new URL("../pictures/book/hero/soft.pen.webp", import.meta.url).href },
};
