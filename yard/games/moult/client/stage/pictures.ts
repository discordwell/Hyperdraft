// Made by tools/figures.mjs from the painter's pictures; mended by hand in tools/mend.json. Do not edit.

/** A picture cut to its outline: its size in px, where it stands (shares of its width and height), and its height against its figure's at rest. */
export type Pic = { readonly url: string; readonly w: number; readonly h: number; readonly foot: readonly [number, number]; readonly tall: number };

export const PICTURES: Readonly<Record<string, Pic>> = {
  "cast/fallen": { url: new URL("../pictures/cast/fallen.webp", import.meta.url).href, w: 982, h: 616, foot: [0.592, 0.999], tall: 0.616 },
  "cast/stand": { url: new URL("../pictures/cast/stand.webp", import.meta.url).href, w: 685, h: 832, foot: [0.421, 0.999], tall: 0.861 },
  "foe/annis/rest": { url: new URL("../pictures/foe/annis/rest.webp", import.meta.url).href, w: 567, h: 989, foot: [0.478, 0.999], tall: 1 },
  "foe/antlion/rest": { url: new URL("../pictures/foe/antlion/rest.webp", import.meta.url).href, w: 1373, h: 903, foot: [0.499, 0.999], tall: 1 },
  "foe/bombardier/rest": { url: new URL("../pictures/foe/bombardier/rest.webp", import.meta.url).href, w: 1246, h: 602, foot: [0.564, 0.999], tall: 1 },
  "foe/corpse-carrier/rest": { url: new URL("../pictures/foe/corpse-carrier/rest.webp", import.meta.url).href, w: 1231, h: 817, foot: [0.497, 0.999], tall: 1 },
  "foe/grub/rest": { url: new URL("../pictures/foe/grub/rest.webp", import.meta.url).href, w: 437, h: 301, foot: [0.682, 0.999], tall: 1 },
  "foe/hornet/rest": { url: new URL("../pictures/foe/hornet/rest.webp", import.meta.url).href, w: 1511, h: 998, foot: [0.622, 0.999], tall: 1 },
  "foe/ked/rest": { url: new URL("../pictures/foe/ked/rest.webp", import.meta.url).href, w: 737, h: 310, foot: [0.453, 0.999], tall: 1 },
  "foe/pismire/rest": { url: new URL("../pictures/foe/pismire/rest.webp", import.meta.url).href, w: 772, h: 387, foot: [0.617, 0.999], tall: 1 },
  "foe/sexton-hen/rest": { url: new URL("../pictures/foe/sexton-hen/rest.webp", import.meta.url).href, w: 1296, h: 533, foot: [0.421, 0.999], tall: 1 },
  "foe/sexton/rest": { url: new URL("../pictures/foe/sexton/rest.webp", import.meta.url).href, w: 1249, h: 619, foot: [0.55, 0.999], tall: 1 },
  "foe/slater/rest": { url: new URL("../pictures/foe/slater/rest.webp", import.meta.url).href, w: 2137, h: 692, foot: [0.382, 0.999], tall: 1 },
  "foe/snail-hunter/rest": { url: new URL("../pictures/foe/snail-hunter/rest.webp", import.meta.url).href, w: 1582, h: 602, foot: [0.563, 0.999], tall: 1 },
  "foe/squire/rest": { url: new URL("../pictures/foe/squire/rest.webp", import.meta.url).href, w: 702, h: 843, foot: [0.636, 0.999], tall: 1 },
  "foe/stag/rest": { url: new URL("../pictures/foe/stag/rest.webp", import.meta.url).href, w: 1299, h: 1002, foot: [0.559, 0.999], tall: 1 },
  "foe/trapjaw/rest": { url: new URL("../pictures/foe/trapjaw/rest.webp", import.meta.url).href, w: 1368, h: 688, foot: [0.569, 0.999], tall: 1 },
  "foe/wallfish/rest": { url: new URL("../pictures/foe/wallfish/rest.webp", import.meta.url).href, w: 1715, h: 874, foot: [0.59, 0.999], tall: 1 },
  "foe/watchman/rest": { url: new URL("../pictures/foe/watchman/rest.webp", import.meta.url).href, w: 1236, h: 817, foot: [0.524, 0.999], tall: 1 },
  "ground/chalk-hole": { url: new URL("../pictures/ground/chalk-hole.webp", import.meta.url).href, w: 1536, h: 1024, foot: [0.5, 1], tall: 1 },
  "ground/fallen-oak": { url: new URL("../pictures/ground/fallen-oak.webp", import.meta.url).href, w: 1536, h: 1024, foot: [0.5, 1], tall: 1 },
  "ground/hanger-wood": { url: new URL("../pictures/ground/hanger-wood.webp", import.meta.url).href, w: 1536, h: 1024, foot: [0.5, 1], tall: 1 },
  "ground/hasp-front": { url: new URL("../pictures/ground/hasp-front.webp", import.meta.url).href, w: 1536, h: 1024, foot: [0.5, 1], tall: 1 },
  "ground/hasp-kitchen": { url: new URL("../pictures/ground/hasp-kitchen.webp", import.meta.url).href, w: 1536, h: 1024, foot: [0.5, 1], tall: 1 },
  "ground/hasp-stair": { url: new URL("../pictures/ground/hasp-stair.webp", import.meta.url).href, w: 1536, h: 1024, foot: [0.5, 1], tall: 1 },
  "ground/hasp-street": { url: new URL("../pictures/ground/hasp-street.webp", import.meta.url).href, w: 1536, h: 1024, foot: [0.5, 1], tall: 1 },
  "ground/hollow-beech": { url: new URL("../pictures/ground/hollow-beech.webp", import.meta.url).href, w: 1536, h: 1024, foot: [0.5, 1], tall: 1 },
  "ground/sand-pit": { url: new URL("../pictures/ground/sand-pit.webp", import.meta.url).href, w: 1536, h: 1024, foot: [0.5, 1], tall: 1 },
  "hero/beaten": { url: new URL("../pictures/hero/beaten.webp", import.meta.url).href, w: 1079, h: 551, foot: [0.506, 0.999], tall: 0.641 },
  "hero/crush": { url: new URL("../pictures/hero/crush.webp", import.meta.url).href, w: 1018, h: 669, foot: [0.484, 0.999], tall: 0.778 },
  "hero/free": { url: new URL("../pictures/hero/free.webp", import.meta.url).href, w: 988, h: 696, foot: [0.745, 0.968], tall: 0.993 },
  "hero/guard": { url: new URL("../pictures/hero/guard.webp", import.meta.url).href, w: 717, h: 828, foot: [0.5, 0.999], tall: 0.962 },
  "hero/hurt": { url: new URL("../pictures/hero/hurt.webp", import.meta.url).href, w: 791, h: 859, foot: [0.41, 0.999], tall: 0.998 },
  "hero/idle": { url: new URL("../pictures/hero/idle.webp", import.meta.url).href, w: 794, h: 860, foot: [0.5, 0.999], tall: 1 },
  "hero/jab": { url: new URL("../pictures/hero/jab.webp", import.meta.url).href, w: 783, h: 856, foot: [0.403, 0.999], tall: 0.995 },
  "hero/out": { url: new URL("../pictures/hero/out.webp", import.meta.url).href, w: 907, h: 670, foot: [0.69, 0.985], tall: 0.927 },
  "hero/rest": { url: new URL("../pictures/hero/rest.webp", import.meta.url).href, w: 786, h: 817, foot: [0.518, 0.999], tall: 0.95 },
  "hero/soft": { url: new URL("../pictures/hero/soft.webp", import.meta.url).href, w: 549, h: 834, foot: [0.681, 0.999], tall: 0.97 },
  "hero/soft-crush": { url: new URL("../pictures/hero/soft-crush.webp", import.meta.url).href, w: 1024, h: 673, foot: [0.311, 0.999], tall: 0.877 },
  "hero/soft-hurt": { url: new URL("../pictures/hero/soft-hurt.webp", import.meta.url).href, w: 770, h: 801, foot: [0.281, 0.999], tall: 0.885 },
  "hero/soft-jab": { url: new URL("../pictures/hero/soft-jab.webp", import.meta.url).href, w: 1019, h: 669, foot: [0.56, 0.999], tall: 0.808 },
  "hero/soft-slip": { url: new URL("../pictures/hero/soft-slip.webp", import.meta.url).href, w: 631, h: 782, foot: [0.55, 0.999], tall: 0.91 },
  "hero/soft-windup": { url: new URL("../pictures/hero/soft-windup.webp", import.meta.url).href, w: 848, h: 791, foot: [0.54, 0.999], tall: 0.901 },
  "hero/windup": { url: new URL("../pictures/hero/windup.webp", import.meta.url).href, w: 907, h: 711, foot: [0.527, 0.999], tall: 0.827 },
};

/** How high each stands against her, hers 1. */
export const TALL: Readonly<Record<string, number>> = {"hero":1,"cast":1,"watchman":0.95,"trapjaw":0.8,"corpse-carrier":0.95,"bombardier":0.7,"sexton":0.72,"sexton-hen":0.62,"grub":0.35,"ked":0.36,"pismire":0.45,"snail-hunter":0.7,"squire":0.98,"antlion":1.05,"slater":0.9,"annis":1.15,"stag":1.4,"wallfish":1.75,"hornet":1.25};
