// Where somebody's face is in the picture of all of them (`art/whole`): its middle from the left and from the top, and how
// wide a round window over it is; all three in widths of the picture. Read off by eye, once for each picture. Whoever is
// painted only down to the waist is marked so (`art/bring.mjs` says who): they stand behind the window of their pod, whose
// lower edge hides where the picture ends. Whoever is painted from head to foot floats free.

export const HEADS: Readonly<Record<string, readonly [x: number, y: number, wide: number, cut?: "waist"]>> = {
  abernathys: [0.47, 0.076, 0.34], agnieszka: [0.485, 0.243, 0.42], bashir: [0.58, 0.173, 0.34], doreen: [0.52, 0.251, 0.56],
  esperanza: [0.51, 0.348, 0.46], fatoumata: [0.41, 0.195, 0.52], ifeoma: [0.47, 0.17, 0.46], junho: [0.61, 0.199, 0.44],
  lucian: [0.71, 0.119, 0.36], luis: [0.63, 0.123, 0.34], lunt: [0.6, 0.165, 0.5], maud: [0.56, 0.134, 0.36],
  nasrin: [0.42, 0.179, 0.44], ngaire: [0.59, 0.253, 0.3], obuya: [0.62, 0.219, 0.42], petty: [0.61, 0.129, 0.36],
  pim: [0.42, 0.233, 0.3], sunny: [0.55, 0.424, 0.36], szabo: [0.53, 0.164, 0.36], tam: [0.495, 0.126, 0.4],
  wiebke: [0.47, 0.133, 0.34], wilf: [0.42, 0.275, 0.5], colin: [0.38, 0.031, 0.32],
  keepDry: [0.555, 0.093, 0.26], sixtieth: [0.57, 0.2, 0.5], usher: [0.67, 0.043, 0.34], claire: [0.67, 0.125, 0.3],
  bernadette: [0.54, 0.199, 0.36], norm: [0.53, 0.293, 0.28], ulla: [0.465, 0.24, 0.48], warden: [0.5, 0.163, 0.3],
  dot: [0.4, 0.148, 0.32],
  tariq: [0.535, 0.334, 0.36],
  oksana: [0.43, 0.178, 0.3],
  achille: [0.335, 0.108, 0.32],
  kostas: [0.4, 0.125, 0.46],
  haroldIris: [0.565, 0.157, 0.74],
  ambrose: [0.5, 0.24, 0.5],
  verity: [0.48, 0.109, 0.38],
  moira: [0.5, 0.094, 0.4],
  buzz: [0.2, 0.17, 0.46],
  breshka: [0.6, 0.19, 0.46],
  gwen: [0.5, 0.35, 0.5],
};
