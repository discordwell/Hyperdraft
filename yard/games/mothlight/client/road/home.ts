// Where things stand in the picture of a run won (skin/pictures/ends.ts), in its px, for the drawing and for what moves
// over it (ferry.tsx).

export const PICTURE = { w: 1728, h: 898 } as const;
/** Where the sea begins. */
export const SEA = 326;
/** Each beacon: where its foot stands, its height, and the rock under it. */
export const TOWERS = [[250, SEA - 14, 262, 230], [980, SEA - 8, 140, 130], [1330, SEA - 6, 88, 90]] as const;
/** A tower's lamp over its foot at `y`, by its height. */
export const lampOf = (y: number, h: number): number => y - h * 0.92;
/** The ferry once she is in, and the part of the picture she and her light take: from the left, from the top, wide, high. */
export const FERRY = { x: 610, y: SEA + 26 } as const, HERS = [FERRY.x - 360, FERRY.y - 260, 700, 540] as const;
/** The lamp someone holds up at her rail, and Pip's on the near rock. */
export const HER_LAMP = { x: FERRY.x + 158, y: FERRY.y - 98 } as const, PIPS_LAMP = { x: 1355, y: 360 } as const;

/** When a run won has its lights call, in ms at the plain speed, painted or on the sea (skin/scenes/end.ts), as its sound has it (audio/light.ts `run.won`, that begins a moment after the page): each beacon, then Pip's lamp, and when hers answers. */
export const CALLS = [250, 1450, 2650] as const, PIPS = 3300, HERS_AT = 3950;
