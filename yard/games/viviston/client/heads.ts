// Where somebody's face is in the picture of all of them (`art/whole`): its middle from the left and from the top, and how
// wide a round window over it is; all three in widths of the picture. Read off by eye, once for each picture.

export const HEADS: Readonly<Record<string, readonly [x: number, y: number, wide: number]>> = {
  abernathys: [0.239, 0.464, 0.17], agnieszka: [0.71, 0.444, 0.2],
  bashir: [0.24, 0.146, 0.24], bernadette: [0.503, 0.088, 0.145], colin: [0.407, 0.158, 0.155], esperanza: [0.603, 0.072, 0.14], keepDry: [0.44, 0.428, 0.147], lunt: [0.3, 0.324, 0.092],
  maud: [0.264, 0.436, 0.225], nasrin: [0.534, 0.082, 0.16], ngaire: [0.503, 0.142, 0.27], norm: [0.322, 0.338, 0.13], pim: [0.207, 0.142, 0.15], sixtieth: [0.365, 0.295, 0.21],
  petty: [0.476, 0.313, 0.165], szabo: [0.498, 0.082, 0.145], tam: [0.274, 0.274, 0.175], ulla: [0.484, 0.234, 0.26], usher: [0.4, 0.734, 0.28],
};

/** How many times as wide as anybody else's the place is in which somebody asks to come aboard: there are forty Abernathys, and all of them have to be seen. (Asked for by the lead, 2026-12-23.) */
export const breadth = (id: string): number => (id === "abernathys" ? 1.6 : 1);
