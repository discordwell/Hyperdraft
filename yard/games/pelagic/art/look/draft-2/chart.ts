export const kinds = ["Fight", "Hard fight", "Unknown", "Treasure", "Shop", "Rest", "Boss"] as const;
export type Kind = typeof kinds[number];
type Site = [number, Kind, number[], number?];
// Each row is a seam of the cliff. Exits are indices in the row below it.
const seams: Site[][] = [
  [[376, "Fight", [0], 0], [644, "Fight", [1], 1], [929, "Fight", [2], 2]],
  [[398, "Treasure", [0]], [722, "Fight", [1], 2], [1039, "Unknown", [2]]],
  [[513, "Fight", [0], 1], [662, "Shop", [1]], [980, "Fight", [2], 0]],
  [[542, "Rest", [0]], [777, "Fight", [0, 1, 2], 0], [1067, "Hard fight", [2], 2]],
  [[631, "Treasure", [0]], [788, "Fight", [1], 1], [959, "Unknown", [2]]],
  [[533, "Fight", [0, 1], 2], [754, "Rest", [1]], [1061, "Shop", [2]]],
  [[486, "Hard fight", [0], 0], [655, "Treasure", [0, 1]], [1134, "Fight", [2], 1]],
  [[582, "Fight", [0], 1], [814, "Shop", [1]], [1220, "Unknown", [1, 2]]],
  [[707, "Rest", [0]], [967, "Hard fight", [1], 2], [1102, "Treasure", [2]]],
  [[840, "Fight", [0], 0], [1013, "Fight", [1], 2], [1241, "Hard fight", [1, 2], 1]],
  [[943, "Rest", [0]], [1096, "Rest", [0]], [1244, "Rest", [0]]],
  [[1104, "Boss", []]],
];
export const chart = seams.map((row, j) =>
  row.map(([x, kind, exits, family = 0], i) => ({
    x,
    y: j === 11 ? 903 : 105 + j * 65 + (j >= 4 ? 42 : 0) + Math.round(4 * Math.sin(x * .071)),
    kind,
    exits,
    family,
    taken: j <= 3 && i === 1,
    here: j === 3 && i === 1,
    shut: j <= 3 && i !== 1,
    choice: j === 4,
  }))
);
export type Stop = typeof chart[number][number];
