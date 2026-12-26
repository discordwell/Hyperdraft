// Written by ship.py out of her painted body and the model's numbers: nobody changes one here by hand.
import type { Painted } from '../bays.ts';

export const BODY: Omit<Painted, 'armour' | 'doors' | 'closed' | 'bare'> = {
  picture: 'ship-her',
  inside: 'ship-holds',
  moments: ['ship-doors-0', 'ship-doors-1', 'ship-doors-2', 'ship-doors-3'],
  w: 1736,
  h: 493,
  back: [[68.2, 198.8], [186.9, 169.1], [364.9, 153.2], [542.9, 139.8], [720.9, 129.5], [898.9, 122], [1077, 117.6], [1266.8, 97.9], [1477.5, 84.6], [1611, 102.4]],
  columns: [{ high: { x: 1165.9, y: 200.3, wide: 152, high: 76 }, low: { x: 1165.9, y: 377.5, wide: 152, high: 76 }, wound: { x: 1077, y: 280.4, wide: 50, high: 71 }, belly: 475 }, { high: { x: 988, y: 200.3, wide: 152, high: 76 }, low: { x: 988, y: 377.5, wide: 152, high: 76 }, wound: { x: 898.9, y: 280.4, wide: 50, high: 71 }, belly: 475 }, { high: { x: 810, y: 200.3, wide: 152, high: 76 }, low: { x: 810, y: 376, wide: 152, high: 76 }, wound: { x: 720.9, y: 280.4, wide: 50, high: 71 }, belly: 474 }, { high: { x: 632, y: 200.3, wide: 152, high: 76 }, low: { x: 632, y: 373.1, wide: 152, high: 76 }, wound: { x: 542.9, y: 280.4, wide: 50, high: 71 }, belly: 473 }, { high: { x: 454, y: 200.3, wide: 152, high: 76 }, low: { x: 454, y: 364.2, wide: 152, high: 76 }, wound: { x: 364.9, y: 280.4, wide: 50, high: 71 }, belly: 472 }],
  cubicles: [[{ x: 416.1, y: 200.3, wide: 76, high: 76 }, { x: 491.8, y: 200.3, wide: 76, high: 76 }, { x: 416.1, y: 364.2, wide: 76, high: 76 }, { x: 491.8, y: 364.2, wide: 76, high: 76 }], [{ x: 594.1, y: 200.3, wide: 76, high: 76 }, { x: 669.8, y: 200.3, wide: 76, high: 76 }, { x: 594.1, y: 373.1, wide: 76, high: 76 }, { x: 669.8, y: 373.1, wide: 76, high: 76 }], [{ x: 772.1, y: 200.3, wide: 76, high: 76 }, { x: 847.8, y: 200.3, wide: 76, high: 76 }, { x: 772.1, y: 376, wide: 76, high: 76 }, { x: 847.8, y: 376, wide: 76, high: 76 }], [{ x: 950.1, y: 200.3, wide: 76, high: 76 }, { x: 1025.8, y: 200.3, wide: 76, high: 76 }, { x: 950.1, y: 377.5, wide: 76, high: 76 }, { x: 1025.8, y: 377.5, wide: 76, high: 76 }], [{ x: 1128.1, y: 200.3, wide: 76, high: 76 }, { x: 1203.8, y: 200.3, wide: 76, high: 76 }, { x: 1128.1, y: 377.5, wide: 76, high: 76 }, { x: 1203.8, y: 377.5, wide: 76, high: 76 }]],
  roots: { above: [{ x: 364.9, y: 139.1, wide: 49 }, { x: 542.9, y: 125.8, wide: 49 }, { x: 720.9, y: 115.4, wide: 49 }, { x: 898.9, y: 108, wide: 49 }, { x: 1077, y: 103.5, wide: 49 }], below: [{ x: 364.9, y: 392.2, wide: 49 }, { x: 542.9, y: 411.5, wide: 49 }, { x: 720.9, y: 424.9, wide: 49 }, { x: 898.9, y: 432.3, wide: 49 }, { x: 1077, y: 435.3, wide: 49 }] },
  crate: { wide: 74, high: 74 },
  neck: 1255,
  stem: [{ x: 302.6, y: 275.9, wide: 45, high: 50 }, { x: 252.2, y: 275.9, wide: 45, high: 50 }, { x: 201.7, y: 275.9, wide: 45, high: 50 }, { x: 154.3, y: 275.9, wide: 45, high: 50 }],
  hatch: { x: 1305.4, y: 225.5, wide: 45, high: 50 },
  eyes: { side: [], watch: [] },
  tones: { dark: [0.45, 0.49, 0.51], pale: [0.45, 0.49, 0.51], strip: [0.45, 0.49, 0.51] },
};
/** The line under her, from the stern on. */
export const BELLY: readonly (readonly [number, number])[] = [[14, 342], [54, 342], [94, 337], [134, 357], [174, 376], [214, 390], [254, 399], [294, 405], [334, 407], [374, 465], [414, 471], [454, 472], [494, 471], [534, 439], [574, 472], [614, 473], [654, 473], [694, 472], [734, 467], [774, 473], [814, 474], [854, 473], [894, 439], [934, 473], [974, 475], [1014, 475], [1054, 473], [1094, 472], [1134, 474], [1174, 475], [1214, 474], [1254, 443], [1294, 461], [1334, 460], [1374, 458], [1414, 455], [1454, 450], [1494, 444], [1534, 435], [1574, 423], [1614, 404], [1654, 371], [1694, 327]];
