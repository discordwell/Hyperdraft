// Where somebody's face is in the picture of all of them (`art/whole`): its middle from the left and from the top, and how
// wide a round window over it is; all three in widths of the picture. Read off by eye, once for each picture. Whoever is
// painted only down to the waist is marked so (`art/bring.mjs` says who): they stand behind the window of their pod, whose
// lower edge hides where the picture ends. Whoever is painted from head to foot floats free.

export const HEADS: Readonly<Record<string, readonly [x: number, y: number, wide: number, cut?: "waist"]>> = {
  abernathys: [0.47, 0.076, 0.34], agnieszka: [0.51, 0.174, 0.38], bashir: [0.467, 0.25, 0.54], doreen: [0.53, 0.25, 0.5],
  esperanza: [0.49, 0.12, 0.27], fatoumata: [0.42, 0.2, 0.46], ifeoma: [0.395, 0.25, 0.54], junho: [0.61, 0.199, 0.44],
  lucian: [0.71, 0.119, 0.36], luis: [0.63, 0.123, 0.34], lunt: [0.6, 0.165, 0.5], maud: [0.56, 0.134, 0.36],
  nasrin: [0.353, 0.214, 0.4], ngaire: [0.59, 0.253, 0.3], obuya: [0.5, 0.3, 0.56], petty: [0.61, 0.129, 0.36],
  pim: [0.43, 0.64, 0.42], sunny: [0.55, 0.424, 0.36], szabo: [0.53, 0.164, 0.36], tam: [0.495, 0.126, 0.4],
  wiebke: [0.47, 0.133, 0.34], wilf: [0.42, 0.275, 0.5], colin: [0.38, 0.031, 0.32],
  keepDry: [0.555, 0.093, 0.26], sixtieth: [0.5, 0.19, 0.52], usher: [0.5, 0.165, 0.42], claire: [0.67, 0.125, 0.3],
  bernadette: [0.53, 0.203, 0.34], norm: [0.53, 0.293, 0.28], ulla: [0.48, 0.149, 0.36], warden: [0.495, 0.2, 0.28],
};
