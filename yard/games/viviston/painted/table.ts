// What her picture decides, in plain numbers and nowhere else. A picture with other ribs, holds or arms gets its own table (a .json of the same shape beside it), and no line of code changes.
// x: along the picture of her body, 0 its left end, 1 its right end. y: 0 her belly line there, 1 her back line. w: parts of her length. h: parts of her height there.
export type Table = {
  /** how long she is in the scene, in units */ long: number;
  /** where the ribs stand that a blow can land on, how wide and how high they are, and how far their upper end leans (parts of her length) */ ribs: { x: number[]; wide: number; high: number; lean: number };
  /** the holds between them: x, y of the middle, w, h, and how deep they go (parts of her length) */ holds: [number, number, number, number][]; deep: number;
  /** how high on a rib a blow lands and her wound opens, and how high an arm comes out of her at its foot */ blow: number; foot: number;
  /** where an arm is joined to her (on a rib: over a hold its foot would hang in the air): the one point its shoulder turns about, and how large the arm is (a painted upper arm of 100 dots is so many parts of her length) */ arms: { x: number; y: number; k: number }[];
  /** a captured part in a hold: which hold, where in it (-0.5 to 0.5 across and up), how wide (parts of the hold), how far before (+) or behind (-) her skin, in units */ inside: [string, number, number, number, number, number][];
  /** a captured part outside: x, +1 along the back or -1 under the belly, how far its middle stands out (parts of its own height; under 0.5 it goes in under her), how wide (parts of her length) */ outside: [string, number, 1 | -1, number, number][];
  /** an open wound: which rib, y, how wide and how high */ wound: [number, number, number, number];
};
export const TABLE: Table = {
  long: 12.4,
  ribs: { x: [0.214, 0.343, 0.472, 0.601, 0.730], wide: 0.0137, high: 0.0045, lean: -0.011 },
  holds: [[0.152, 0.55, 0.085, 0.47], [0.278, 0.55, 0.108, 0.50], [0.407, 0.55, 0.108, 0.52], [0.536, 0.55, 0.108, 0.52], [0.665, 0.55, 0.108, 0.50], [0.792, 0.55, 0.089, 0.48]], deep: 0.034, blow: 0.17, foot: 0.03,
  arms: [{ x: 0.338, y: 0.90, k: 0.030 }, { x: 0.728, y: 0.90, k: 0.030 }],
  inside: [['saw', 0, -0.22, 0.20, 0.59, -0.10], ['bridge', 0, 0.19, -0.05, 0.67, -0.04], ['hull', 0, -0.12, -0.32, 0.69, -0.12], ['glass', 1, -0.04, 0.29, 0.91, -0.10], ['hammer1', 1, 0.02, -0.05, 0.91, 0.02], ['hull', 1, 0.22, -0.36, 0.63, -0.10], ['engine', 2, -0.30, 0.09, 0.45, -0.06], ['saw', 2, 0.13, 0.11, 0.58, 0.13], ['glass', 2, 0.02, -0.31, 0.93, -0.10], ['hammer2', 3, 0.02, 0.12, 0.98, 0.06], ['hull', 3, -0.26, -0.36, 0.57, -0.10], ['bridge', 3, 0.26, -0.34, 0.58, -0.04], ['glass', 4, 0, 0.27, 0.93, -0.10], ['engine', 4, -0.29, -0.17, 0.45, -0.06], ['hammer1', 4, 0.13, -0.15, 0.82, 0.03], ['saw', 5, -0.18, 0.02, 0.65, 0.02], ['hull', 5, 0.24, 0.08, 0.56, -0.10], ['bridge', 5, 0.07, -0.24, 0.60, -0.05]],
  outside: [['hull', 0.149, 1, 0.28, 0.077], ['saw', 0.246, 1, 0.22, 0.081], ['bridge', 0.464, 1, 0.32, 0.109], ['hammer1', 0.569, 1, 0.30, 0.125], ['engine', 0.665, 1, 0.22, 0.063], ['glass', 0.850, 1, 0.20, 0.090], ['saw', 0.905, 1, 0.12, 0.045], ['hull', 0.226, -1, 0.25, 0.093], ['glass', 0.347, -1, 0.30, 0.109], ['saw', 0.468, -1, 0.22, 0.081], ['hammer1', 0.585, -1, 0.30, 0.117], ['hull', 0.702, -1, 0.25, 0.085]],
  wound: [3, 0.13, 0.0081, 0.27],
};
