// Written by make.py out of her painted frame and its numbers: nobody changes one here by hand.
import type { Painted } from '../bays.ts';

export const BODY: Painted = {
  w: 1736, h: 446, across: 1,
  back: [[144, 14], [176, 8], [208, 11], [356, 7], [1328, 9], [1344, 2], [1520, 1], [1572, 5], [1628, 17], [1668, 34], [1692, 50]],
  columns: [
    { high: { x: 1252, y: 68, wide: 152, high: 120 }, low: { x: 1252, y: 232, wide: 152, high: 120 }, wound: { x: 1252, y: 362, wide: 190, high: 100 }, belly: 444 },
    { high: { x: 1028, y: 68, wide: 172, high: 120 }, low: { x: 1028, y: 232, wide: 172, high: 120 }, wound: { x: 1028, y: 366, wide: 190, high: 100 }, belly: 424 },
    { high: { x: 796, y: 68, wide: 164, high: 120 }, low: { x: 796, y: 232, wide: 164, high: 120 }, wound: { x: 796, y: 366, wide: 190, high: 100 }, belly: 445 },
    { high: { x: 553, y: 68, wide: 186, high: 120 }, low: { x: 553, y: 232, wide: 186, high: 120 }, wound: { x: 553, y: 366, wide: 190, high: 100 }, belly: 425 },
    { high: { x: 299, y: 68, wide: 178, high: 120 }, low: { x: 299, y: 232, wide: 178, high: 120 }, wound: { x: 304, y: 360, wide: 190, high: 100 }, belly: 422 },
  ],
  roots: {
    above: [
      { x: 184, y: 8, wide: 60 },
      { x: 424, y: 6, wide: 138 },
      { x: 672, y: 6, wide: 138 },
      { x: 908, y: 6, wide: 136 },
      { x: 1146, y: 6, wide: 138 },
      { x: 1368, y: 1, wide: 80 },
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
};
