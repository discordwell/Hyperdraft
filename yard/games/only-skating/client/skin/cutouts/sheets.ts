// Written by art/painted/cut.py: do not edit. Each painted person's one picture, how many of its px are 1 in the game, and each pose on it:
// where it lies, how large it is, and where in that its foot is.

export type Cut = readonly [x: number, y: number, wide: number, high: number, footX: number, footY: number];
export type Sheet = { readonly wide: number; readonly high: number; readonly unit: number; readonly cuts: Readonly<Record<string, Cut>> };

export const SHEETS = {
  "guard": { wide: 1024, high: 1439, unit: 804, cuts: { "stands": [426, 6, 259, 806, 129.5, 806.0], "threatens": [6, 825, 637, 608, 480.0, 608.0], "draws": [6, 6, 408, 807, 200.0, 807.0] } },
  "lord": { wide: 1024, high: 1517, unit: 616, cuts: { "stands": [6, 6, 519, 831, 325.5, 831.0], "shoves": [6, 849, 979, 662, 685.0, 662.0] } },
  "scuff": { wide: 2048, high: 2005, unit: 345, cuts: { "rides": [376, 496, 393, 395, 168.0, 395.0], "crouches": [696, 1297, 305, 342, 166.5, 342.0], "pops": [291, 6, 338, 460, 115.5, 460.0], "tucks": [6, 1674, 365, 325, 197.5, 325.0], "pushes": [1321, 1297, 415, 329, 276.0, 329], "lands": [383, 1674, 364, 302, 157.5, 302.0], "brakes": [403, 914, 368, 370, 161.5, 370.0], "cheers": [6, 6, 273, 478, 140.0, 478.0], "sore": [1540, 496, 312, 387, 135.0, 387.0], "reaches": [6, 496, 358, 406, 138.5, 406.0], "nose": [641, 6, 360, 420, 129.4, 419.6], "tail": [1389, 6, 371, 410, 140.2, 409.8], "toe": [1167, 496, 361, 391, 97.5, 391.2], "heel": [781, 496, 374, 392, 171.6, 392.2], "back": [1013, 6, 364, 420, 127.3, 419.6], "both": [1013, 1297, 296, 332, 174.0, 332.4], "turns1": [6, 914, 385, 371, 146.6, 370.9], "turns2": [6, 1297, 297, 365, 146.2, 365.0], "turns3": [783, 914, 356, 370, 155.1, 370.1], "turns5": [315, 1297, 369, 365, 197.0, 365.0], "turns6": [1151, 914, 357, 366, 178.6, 365.8], "turns7": [1520, 914, 348, 366, 139.7, 365.8] } },
  "pool-sand": { wide: 2048, high: 353, unit: 400, cuts: { "tipped": [6, 6, 321, 341, 139.0, 341.0], "heap": [339, 6, 341, 341, 170.5, 341.0], "mound": [905, 6, 581, 141, 290.5, 141.0], "cart": [692, 6, 201, 201, 100.5, 201.0] } },
  "board": { wide: 1024, high: 63, unit: 394, cuts: { "round0": [6, 6, 291, 51, 145.5, 25.5] } },
} as const satisfies Readonly<Record<string, Sheet>>;
