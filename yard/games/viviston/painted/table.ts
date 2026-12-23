// What a picture of her body decides, in plain numbers and nowhere else. Another picture gets its own numbers here, and no other line of code changes; `&marks=1` in the address draws them over her.
// x: along her, 0 the end of her tail, 1 her bow (the picture has it on the right). y: 0 her belly line there, 1 her back line. w: parts of her length. h: parts of her height there.
export type Table = {
  /** how high she is, as a part of her length: the page leaves her that much room */ tall: number;
  /** how long she is in her own units: all that is raised or sunk is measured in them */ long: number;
  /** where the five ribs stand that a blow can land on, how wide and how high they are, and how far their upper end leans (parts of her length) */ ribs: { readonly x: readonly [number, number, number, number, number]; readonly wide: number; readonly high: number; readonly lean: number };
  /** the holds beside them, from her stern on, as many as there are: x, y of the middle, w, h, and how deep they go (parts of her length) */ holds: readonly (readonly [number, number, number, number])[]; deep: number;
  /** how high on a rib a blow lands and her wound opens, and how high an arm comes out of her at its foot */ blow: number; foot: number;
};
export const TABLE: Table = {
  tall: 0.37, long: 12.4,
  ribs: { x: [0.214, 0.343, 0.472, 0.601, 0.730], wide: 0.0137, high: 0.0045, lean: -0.011 },
  holds: [[0.152, 0.55, 0.085, 0.47], [0.278, 0.55, 0.108, 0.50], [0.407, 0.55, 0.108, 0.52], [0.536, 0.55, 0.108, 0.52], [0.665, 0.55, 0.108, 0.50], [0.792, 0.55, 0.089, 0.48]], deep: 0.034,
  blow: 0.17, foot: 0.03,
};
