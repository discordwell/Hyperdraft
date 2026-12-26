// Where somebody's face is in the picture of all of them (`art/whole`): its middle from the left and from the top, and how
// wide a round window over it is; all three in widths of the picture. Read off by eye, once for each picture. Whoever is
// painted only down to the waist is marked so (`art/bring.mjs` says who): they stand behind the window of their pod, whose
// lower edge hides where the picture ends. Whoever is painted from head to foot floats free.

export const HEADS: Readonly<Record<string, readonly [x: number, y: number, wide: number, cut?: "waist"]>> = {
  abernathys: [0.5, 0.21, 0.7], agnieszka: [0.434, 0.214, 0.5], bashir: [0.467, 0.25, 0.54], doreen: [0.53, 0.25, 0.5],
  esperanza: [0.49, 0.12, 0.27], fatoumata: [0.42, 0.2, 0.46], ifeoma: [0.395, 0.25, 0.54], junho: [0.57, 0.25, 0.56],
  lucian: [0.5, 0.3, 0.54], luis: [0.456, 0.144, 0.32], lunt: [0.41, 0.24, 0.64], maud: [0.453, 0.215, 0.44],
  nasrin: [0.353, 0.214, 0.4], ngaire: [0.467, 0.118, 0.26], obuya: [0.5, 0.3, 0.56], petty: [0.475, 0.258, 0.54],
  pim: [0.43, 0.64, 0.42], sunny: [0.41, 0.436, 0.62], szabo: [0.44, 0.207, 0.46], tam: [0.49, 0.125, 0.34],
  wiebke: [0.528, 0.167, 0.36], wilf: [0.378, 0.25, 0.54], colin: [0.415, 0.137, 0.32],
  keepDry: [0.52, 0.112, 0.3], sixtieth: [0.5, 0.19, 0.52], usher: [0.5, 0.165, 0.42], claire: [0.67, 0.125, 0.3],
  bernadette: [0.51, 0.2, 0.34], norm: [0.497, 0.2, 0.32], ulla: [0.53, 0.123, 0.26], warden: [0.495, 0.2, 0.28],
};
