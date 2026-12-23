// Written by make.py out of her painted frame and its numbers: nobody changes one here by hand.
import type { Painted } from '../bays.ts';

export const BODY: Painted = {
  picture: 'bays-frame', w: 1736, h: 446, across: 1,
  back: [[146, 14], [178, 8], [210, 12], [358, 7], [1210, 7], [1326, 12], [1346, 2], [1482, 0], [1598, 9], [1654, 27], [1694, 51]],
  columns: [
    { high: { x: 1252, y: 68, wide: 152, high: 120 }, low: { x: 1252, y: 232, wide: 152, high: 120 }, wound: { x: 1252, y: 362, wide: 190, high: 100 }, belly: 444 },
    { high: { x: 1028, y: 68, wide: 172, high: 120 }, low: { x: 1028, y: 232, wide: 172, high: 120 }, wound: { x: 1028, y: 366, wide: 190, high: 100 }, belly: 424 },
    { high: { x: 796, y: 68, wide: 164, high: 120 }, low: { x: 796, y: 232, wide: 164, high: 120 }, wound: { x: 796, y: 366, wide: 190, high: 100 }, belly: 445 },
    { high: { x: 553, y: 68, wide: 186, high: 120 }, low: { x: 553, y: 232, wide: 186, high: 120 }, wound: { x: 553, y: 366, wide: 190, high: 100 }, belly: 425 },
    { high: { x: 299, y: 68, wide: 178, high: 120 }, low: { x: 299, y: 232, wide: 178, high: 120 }, wound: { x: 304, y: 360, wide: 190, high: 100 }, belly: 422 },
  ],
  roots: {
    above: [
      { x: 186, y: 9, wide: 104 },
      { x: 424, y: 7, wide: 139 },
      { x: 672, y: 7, wide: 138 },
      { x: 908, y: 7, wide: 137 },
      { x: 1146, y: 7, wide: 138 },
      { x: 1368, y: 1, wide: 100 },
    ],
    below: [
      { x: 424, y: 434, wide: 90 },
      { x: 672, y: 424, wide: 90 },
      { x: 908, y: 424, wide: 90 },
      { x: 1146, y: 424, wide: 90 },
      { x: 1330, y: 422, wide: 90 },
    ],
  },
  hatch: { x: 1436.5, y: 229, wide: 197, high: 198 },
  eyes: [
    { outline: [[1370, 71], [1389, 40], [1417, 31], [1445, 40], [1463, 71], [1445, 102], [1417, 110], [1389, 102]], sees: 'all' },
    { outline: [[1470, 70], [1489, 38], [1517, 30], [1545, 38], [1563, 70], [1545, 101], [1517, 109], [1489, 101]], sees: 'all' },
    { outline: [[1572, 76], [1590, 44], [1618, 36], [1646, 44], [1665, 76], [1646, 107], [1618, 115], [1590, 107]], sees: 'all' },
  ],
  tones: { dark: [0.24, 0.11, 0.22], pale: [0.91, 0.55, 0.56] },
};
