// Written by comic.py out of her painted body and the model's numbers: nobody changes one here by hand.
import type { Painted } from '../bays.ts';

export const BODY: Omit<Painted, 'armour' | 'doors' | 'closed'> = {
  picture: 'bays-comic',
  bare: 'bays-comic',
  w: 1736,
  h: 477,
  back: [[340.7, 143], [388.7, 137], [412.7, 124], [436.7, 129], [484.7, 123], [508.7, 124], [544.7, 120], [568.7, 110], [592.7, 116], [640.7, 110], [688.7, 111], [712.7, 109], [736.7, 99], [760.7, 107], [808.7, 103], [868.7, 104], [904.7, 95], [940.7, 103], [988.7, 99], [1048.7, 102], [1084.7, 93], [1108.7, 101], [1156.7, 100], [1228.7, 105], [1252.7, 101], [1276.7, 108], [1408.7, 116], [1432.7, 123], [1540.7, 123]],
  columns: [{ high: { x: 1205.1, y: 189.6, wide: 165, high: 78 }, low: { x: 1210.9, y: 396.9, wide: 170, high: 78 }, wound: { x: 1145.2, y: 298.3, wide: 49, high: 66 }, belly: 463 }, { high: { x: 1036.7, y: 208.3, wide: 170, high: 78 }, low: { x: 1039.9, y: 386.9, wide: 170, high: 78 }, wound: { x: 971.1, y: 298.3, wide: 49, high: 66 }, belly: 468 }, { high: { x: 863.6, y: 211.2, wide: 171, high: 78 }, low: { x: 866.8, y: 384.2, wide: 171, high: 78 }, wound: { x: 797.2, y: 298.3, wide: 49, high: 66 }, belly: 465 }, { high: { x: 689.4, y: 210.6, wide: 171, high: 78 }, low: { x: 694.4, y: 378.9, wide: 169, high: 78 }, wound: { x: 623.2, y: 298.3, wide: 49, high: 66 }, belly: 452 }, { high: { x: 517.9, y: 202.1, wide: 168, high: 78 }, low: { x: 521.5, y: 347.5, wide: 171, high: 78 }, wound: { x: 442.5, y: 286.7, wide: 49, high: 66 }, belly: 422 }],
  cubicles: [[{ x: 475.8, y: 197.2, wide: 84, high: 78 }, { x: 560, y: 207.1, wide: 84, high: 78 }, { x: 477.9, y: 334.6, wide: 84, high: 78 }, { x: 565, y: 360.4, wide: 84, high: 78 }], [{ x: 645.8, y: 209.9, wide: 84, high: 78 }, { x: 733, y: 211.2, wide: 84, high: 78 }, { x: 651.8, y: 375.8, wide: 84, high: 78 }, { x: 737, y: 382, wide: 84, high: 78 }], [{ x: 820.2, y: 211.6, wide: 84, high: 78 }, { x: 907, y: 210.9, wide: 84, high: 78 }, { x: 823.5, y: 383.6, wide: 84, high: 78 }, { x: 910.1, y: 384.8, wide: 84, high: 78 }], [{ x: 993.5, y: 209.5, wide: 84, high: 78 }, { x: 1079.8, y: 207.2, wide: 84, high: 78 }, { x: 996.7, y: 385.9, wide: 84, high: 78 }, { x: 1083.1, y: 387.9, wide: 84, high: 78 }], [{ x: 1164.5, y: 199.4, wide: 84, high: 78 }, { x: 1245.7, y: 179.7, wide: 84, high: 78 }, { x: 1168.1, y: 394.4, wide: 84, high: 78 }, { x: 1253.7, y: 399.4, wide: 84, high: 78 }]],
  roots: { above: [{ x: 430.7, y: 144.7, wide: 68 }, { x: 583.4, y: 131.2, wide: 68 }, { x: 750.5, y: 118.1, wide: 68 }, { x: 922.4, y: 111.4, wide: 68 }, { x: 1096, y: 110, wide: 68 }], below: [{ x: 393.8, y: 361.2, wide: 64 }, { x: 586.7, y: 421.1, wide: 64 }, { x: 763.6, y: 443.1, wide: 64 }, { x: 937.6, y: 455, wide: 64 }, { x: 1111.5, y: 456.4, wide: 64 }] },
  crate: { wide: 79, high: 73 },
  neck: 1319.1,
  stem: [{ x: 383.4, y: 257.4, wide: 46, high: 51 }, { x: 331.1, y: 244.9, wide: 46, high: 47 }, { x: 282.5, y: 231, wide: 46, high: 43 }, { x: 237.5, y: 215.8, wide: 46, high: 40 }],
  hatch: { x: 1404.8, y: 295.2, wide: 72, high: 60 },
  eyes: { side: [], watch: [] },
  tones: { dark: [0.58, 0.58, 0.63], pale: [0.58, 0.58, 0.63], strip: [0.58, 0.58, 0.63] },
};
