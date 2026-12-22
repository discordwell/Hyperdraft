// Where somebody's face is in a picture of them: its middle from the left and from the top, and how wide a round window over
// it is; all three in widths of the picture. Read off by eye, once for each picture.

type Heads = Readonly<Record<string, readonly [x: number, y: number, wide: number]>> & { readonly anybody: readonly [x: number, y: number, wide: number] };

/** In `art/whole`: from head to foot, on nothing. */
export const IN_WHOLE: Heads = {
  anybody: [0.5, 0.12, 0.26],
  bashir: [0.24, 0.146, 0.24], bernadette: [0.503, 0.09, 0.185], colin: [0.407, 0.158, 0.155], keepDry: [0.44, 0.428, 0.147], lunt: [0.3, 0.324, 0.092], ngaire: [0.503, 0.142, 0.27],
  norm: [0.322, 0.338, 0.13], pim: [0.207, 0.142, 0.15], sixtieth: [0.365, 0.295, 0.21], tam: [0.274, 0.274, 0.175], ulla: [0.484, 0.234, 0.26],
};
/** In `art/face`: the old photographs. */
export const IN_PHOTO: Heads = {
  anybody: [0.5, 0.375, 0.66],
  abernathys: [0.6, 0.725, 0.8], agnieszka: [0.52, 0.4, 0.64], bashir: [0.5, 0.312, 0.62], colin: [0.57, 0.45, 0.66], esperanza: [0.49, 0.237, 0.46], fatoumata: [0.5, 0.512, 0.44],
  keepDry: [0.49, 0.25, 0.36], lucian: [0.52, 0.35, 0.6], luis: [0.505, 0.388, 0.62], lunt: [0.54, 0.463, 0.74], ngaire: [0.51, 0.25, 0.46], pim: [0.535, 0.181, 0.38],
  bernadette: [0.34, 0.163, 0.42], obuya: [0.43, 0.275, 0.52], usher: [0.48, 0.125, 0.34], wilf: [0.5, 0.25, 0.44], maud: [0.5, 0.175, 0.38], petty: [0.49, 0.338, 0.62], sunny: [0.49, 0.375, 0.7],
  junho: [0.5, 0.925, 0.44], wiebke: [0.485, 0.237, 0.5], norm: [0.48, 0.438, 0.8], adeyemi: [0.42, 0.288, 0.5], ifeoma: [0.47, 0.288, 0.54], provost: [0.49, 0.275, 0.52],
  doreen: [0.52, 0.35, 0.72], nasrin: [0.5, 0.188, 0.44],
  sixtieth: [0.5, 0.25, 0.5], szabo: [0.49, 0.225, 0.46], tam: [0.52, 0.488, 0.82], ulla: [0.5, 0.362, 0.6], warden: [0.48, 0.263, 0.5],
};
