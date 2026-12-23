// Where somebody's face is in the picture of all of them (`art/whole`): its middle from the left and from the top, and how
// wide a round window over it is; all three in widths of the picture. Read off by eye, once for each picture. Whoever is
// painted only down to the waist is marked so (`art/bring.mjs` says who): they stand behind the window of their pod, whose
// lower edge hides where the picture ends. Whoever is painted from head to foot floats free.

export const HEADS: Readonly<Record<string, readonly [x: number, y: number, wide: number, cut?: "waist"]>> = {};
