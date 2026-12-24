// Written by art/flies.py, not by hand: each thing that is thrown at a foe, cut out of the finals (final/night-line/flies/).
// All px are of the written picture, and every point is from the middle of the whole thing.
export interface FlyCut {
  /** Where the whole thing lies in its picture: x, y, w, h; and the pieces it falls into, each with its middle. */
  readonly whole: readonly number[];
  readonly bits: readonly { readonly at: readonly number[]; readonly off: readonly number[] }[];
  /** Its longer side on the page at a blow of the middle size, at the stage's scale of one, px. */
  readonly reach: number;
  /** The way its front looks in the painting, degrees from the right round by the foot; null where it has no front. */
  readonly front: number | null;
  /** What of it meets the foe, and what it turns about. */
  readonly hits: readonly number[];
  readonly pivot: readonly number[] | null;
  /** Where it lies on its carriage: from the middle of its painting in widths, up from its foot in heights. Null where it is no carriage's. */
  readonly lies: readonly number[] | null;
}

export const FLY_CUTS: Readonly<Record<string, FlyCut>> = {
  daisy: {"whole": [0, 0, 352, 165], "bits": [], "reach": 215, "front": 180, "hits": [-123.0, 4.4], "pivot": null, "lies": null},
  ram_head: {"whole": [0, 0, 312, 230], "bits": [], "reach": 170, "front": 180, "hits": [-145.7, 22.3], "pivot": null, "lies": [-0.276, 0.748]},
  branding_iron: {"whole": [0, 0, 322, 197], "bits": [], "reach": 185, "front": 180, "hits": [-65.3, 3.9], "pivot": null, "lies": [-0.233, 0.734]},
  gates: {"whole": [0, 0, 322, 221], "bits": [], "reach": 165, "front": 180, "hits": [-114.4, -7.8], "pivot": null, "lies": [-0.276, 0.69]},
  prod: {"whole": [0, 0, 342, 154], "bits": [], "reach": 190, "front": 180, "hits": [-108.3, 12.7], "pivot": null, "lies": [-0.32, 0.803]},
  chip: {"whole": [0, 0, 202, 49], "bits": [], "reach": 78, "front": null, "hits": [0, 0], "pivot": null, "lies": [-0.305, 0.669]},
  fist: {"whole": [0, 0, 312, 227], "bits": [], "reach": 140, "front": 180, "hits": [-142.0, 12.6], "pivot": null, "lies": [-0.21, 0.742]},
  pie: {"whole": [0, 0, 312, 128], "bits": [], "reach": 140, "front": 270, "hits": [0.3, -21.3], "pivot": null, "lies": [-0.004, 0.579]},
  crate: {"whole": [0, 0, 262, 104], "bits": [{"at": [0, 106, 134, 75], "off": [-64.0, 14.5]}, {"at": [136, 106, 138, 62], "off": [-58.0, -19.0]}, {"at": [276, 106, 132, 72], "off": [64.0, -16.0]}, {"at": [410, 106, 152, 59], "off": [55.0, 21.5]}], "reach": 150, "front": 90, "hits": [0, 0], "pivot": null, "lies": [0.148, 0.499]},
  barrel: {"whole": [0, 0, 232, 109], "bits": [{"at": [0, 111, 113, 100], "off": [59.5, 4.5]}, {"at": [115, 111, 108, 70], "off": [-34.0, 19.5]}, {"at": [225, 111, 106, 95], "off": [-63.0, 2.0]}, {"at": [333, 111, 113, 68], "off": [30.5, -20.5]}], "reach": 130, "front": null, "hits": [0, 0], "pivot": null, "lies": [0.142, 0.693]},
  hind_legs: {"whole": [0, 0, 312, 148], "bits": [], "reach": 190, "front": 0, "hits": [142.2, 26.1], "pivot": null, "lies": null},
  iron_legs: {"whole": [0, 0, 342, 175], "bits": [], "reach": 200, "front": 0, "hits": [158.9, -1.8], "pivot": null, "lies": [0.158, 0.706]},
  foreleg: {"whole": [0, 0, 186, 242], "bits": [], "reach": 150, "front": 90, "hits": [-31.4, 115.0], "pivot": null, "lies": null},
  can: {"whole": [0, 0, 312, 153], "bits": [], "reach": 140, "front": 180, "hits": [-144.4, -22.6], "pivot": null, "lies": [-0.376, 0.843]},
  door: {"whole": [0, 0, 262, 237], "bits": [], "reach": 120, "front": 0, "hits": [0, 0], "pivot": [-125.0, -4.0], "lies": [0.001, 0.706]},
  sack: {"whole": [0, 0, 201, 242], "bits": [], "reach": 110, "front": null, "hits": [0, 0], "pivot": null, "lies": [-0.355, 0.681]},
  powder: {"whole": [0, 0, 242, 175], "bits": [{"at": [0, 177, 116, 102], "off": [-44.0, 36.5]}, {"at": [118, 177, 108, 128], "off": [-67.0, 0.5]}, {"at": [228, 177, 106, 98], "off": [-14.0, -38.5]}, {"at": [336, 177, 97, 74], "off": [71.5, -19.5]}], "reach": 130, "front": null, "hits": [-45.2, 17.4], "pivot": [-45.2, 17.4], "lies": [0.036, 0.586]},
  saw: {"whole": [0, 0, 262, 258], "bits": [], "reach": 125, "front": null, "hits": [0, 0], "pivot": null, "lies": null},
  teeth_up: {"whole": [0, 0, 312, 132], "bits": [], "reach": 165, "front": 180, "hits": [-42.9, 38.4], "pivot": [130.0, 39.7], "lies": [-0.034, 0.782]},
  teeth_down: {"whole": [0, 0, 312, 95], "bits": [], "reach": 165, "front": 180, "hits": [-31.8, -24.9], "pivot": [132.3, -23.6], "lies": [-0.048, 0.557]},
  rivet: {"whole": [0, 0, 80, 88], "bits": [], "reach": 30, "front": 270, "hits": [-3.2, -34.8], "pivot": null, "lies": [0.086, 0.929]},
  slag: {"whole": [0, 0, 252, 231], "bits": [{"at": [0, 233, 169, 131], "off": [-41.5, 50.0]}, {"at": [171, 233, 180, 130], "off": [-30.0, -50.5]}, {"at": [353, 233, 135, 192], "off": [58.5, 8.5]}], "reach": 120, "front": 90, "hits": [0, 0], "pivot": null, "lies": null},
  steam_hammer: {"whole": [0, 0, 225, 312], "bits": [], "reach": 185, "front": 90, "hits": [-0.9, 151.9], "pivot": [-0.9, -151.9], "lies": [0.122, 0.72]},
  trip_hammer: {"whole": [0, 0, 332, 126], "bits": [], "reach": 210, "front": 90, "hits": [-112.4, 60.0], "pivot": [159.0, 0.0], "lies": [-0.199, 0.723]},
  flame: {"whole": [0, 0, 322, 102], "bits": [], "reach": 170, "front": 180, "hits": [-135.8, 32.7], "pivot": null, "lies": [-0.087, 0.783]},
  rake: {"whole": [0, 0, 322, 128], "bits": [], "reach": 200, "front": 90, "hits": [-59.3, 56.1], "pivot": [152.2, -41.4], "lies": [-0.2, 0.602]},
  log: {"whole": [0, 0, 322, 240], "bits": [{"at": [0, 242, 320, 154], "off": [1.0, -43.0]}, {"at": [322, 242, 291, 137], "off": [-14.5, 51.5]}], "reach": 165, "front": null, "hits": [0, 0], "pivot": null, "lies": [0.251, 0.739]},
  pot: {"whole": [0, 0, 252, 165], "bits": [], "reach": 125, "front": null, "hits": [0, 0], "pivot": null, "lies": [0.295, 0.617]},
  barb: {"whole": [0, 0, 122, 100], "bits": [], "reach": 34, "front": null, "hits": [0, 0], "pivot": null, "lies": [0.004, 0.667]},
  buffalo: {"whole": [0, 0, 260, 262], "bits": [], "reach": 125, "front": 180, "hits": [0, 0], "pivot": null, "lies": null},
  feather: {"whole": [0, 0, 182, 82], "bits": [], "reach": 66, "front": 20, "hits": [95.7, 36.8], "pivot": null, "lies": [-0.451, 0.72]},
  cow_ball: {"whole": [0, 0, 262, 219], "bits": [], "reach": 130, "front": 90, "hits": [0, 0], "pivot": null, "lies": [-0.006, 0.729]},
  spikes: {"whole": [0, 0, 302, 271], "bits": [], "reach": 130, "front": 180, "hits": [-134.1, 15.0], "pivot": null, "lies": null},
  boot: {"whole": [0, 0, 292, 206], "bits": [], "reach": 145, "front": 180, "hits": [-138.9, 35.0], "pivot": [92.2, -87.2], "lies": [-0.289, 0.739]},
  flywheel: {"whole": [0, 0, 272, 266], "bits": [], "reach": 130, "front": null, "hits": [0, 0], "pivot": null, "lies": [-0.197, 0.664]},
  grindstone: {"whole": [0, 0, 259, 262], "bits": [], "reach": 118, "front": null, "hits": [0, 0], "pivot": null, "lies": [-0.05, 0.686]},
  pan: {"whole": [0, 0, 322, 262], "bits": [], "reach": 165, "front": null, "hits": [-47.0, 18.2], "pivot": [146.9, -115.1], "lies": [0.141, 0.692]},
  lifebuoy: {"whole": [0, 0, 210, 212], "bits": [], "reach": 105, "front": null, "hits": [0, 0], "pivot": null, "lies": [-0.342, 0.747]},
  axle: {"whole": [0, 0, 342, 240], "bits": [], "reach": 180, "front": null, "hits": [0, 0], "pivot": null, "lies": null},
  hoof_a: {"whole": [0, 0, 136, 222], "bits": [], "reach": 110, "front": 90, "hits": [-2.7, 96.8], "pivot": null, "lies": null},
  hoof_b: {"whole": [0, 0, 120, 202], "bits": [], "reach": 100, "front": 90, "hits": [-2.7, 89.7], "pivot": null, "lies": null},
  punch_up: {"whole": [0, 0, 282, 141], "bits": [], "reach": 170, "front": 180, "hits": [-97.7, 13.3], "pivot": [76.1, 5.4], "lies": [-0.125, 0.69]},
  punch_down: {"whole": [0, 0, 172, 68], "bits": [], "reach": 101, "front": 180, "hits": [-41.8, -6.0], "pivot": [136.4, -47.3], "lies": [-0.175, 0.564]},
  safe: {"whole": [0, 0, 292, 225], "bits": [], "reach": 140, "front": 90, "hits": [-2.3, 99.4], "pivot": null, "lies": [-0.001, 0.573]},
  safe_open: {"whole": [0, 0, 342, 139], "bits": [], "reach": 165, "front": 90, "hits": [72.4, 64.7], "pivot": null, "lies": [-0.134, 0.525]},
  hat: {"whole": [0, 0, 232, 109], "bits": [], "reach": 100, "front": null, "hits": [0, 0], "pivot": null, "lies": [-0.067, 0.841]},
  note: {"whole": [0, 0, 102, 76], "bits": [], "reach": 34, "front": null, "hits": [0, 0], "pivot": null, "lies": [0.206, 0.547]},
  ball: {"whole": [0, 0, 161, 242], "bits": [], "reach": 150, "front": 90, "hits": [-2.1, 41.2], "pivot": [-2.1, -113.6], "lies": [-0.295, 0.629]},
  stone_head: {"whole": [0, 0, 292, 209], "bits": [{"at": [0, 211, 165, 115], "off": [63.5, 47.0]}, {"at": [167, 211, 157, 111], "off": [-67.5, 49.0]}, {"at": [326, 211, 161, 124], "off": [-62.5, -36.5]}, {"at": [489, 211, 155, 122], "off": [62.5, -43.5]}], "reach": 150, "front": 90, "hits": [37.7, 100.5], "pivot": null, "lies": [-0.039, 0.735]},
  ghost: {"whole": [0, 0, 352, 129], "bits": [], "reach": 230, "front": 180, "hits": [0, 0], "pivot": null, "lies": [-0.003, 0.719]},
  calf: {"whole": [0, 0, 282, 155], "bits": [{"at": [0, 157, 137, 99], "off": [-6.5, -28.0]}, {"at": [139, 157, 128, 119], "off": [77.0, 17.0]}, {"at": [269, 157, 155, 95], "off": [6.5, 30.0]}, {"at": [426, 157, 121, 138], "off": [-80.5, 7.5]}], "reach": 145, "front": 90, "hits": [9.8, 67.3], "pivot": null, "lies": [-0.014, 0.635]},
  coin: {"whole": [0, 0, 112, 106], "bits": [], "reach": 30, "front": null, "hits": [0, 0], "pivot": null, "lies": [-0.255, 0.911]},
  mad_barrel: {"whole": [0, 0, 332, 131], "bits": [], "reach": 180, "front": 180, "hits": [-153.9, -15.9], "pivot": null, "lies": [-0.045, 0.601]},
  front_plate: {"whole": [0, 0, 332, 179], "bits": [], "reach": 185, "front": null, "hits": [0, 0], "pivot": null, "lies": null},
  bucket: {"whole": [0, 0, 194, 202], "bits": [], "reach": 88, "front": null, "hits": [0, 0], "pivot": null, "lies": [0.319, 0.783]},
  stool: {"whole": [0, 0, 242, 207], "bits": [], "reach": 105, "front": null, "hits": [0, 0], "pivot": null, "lies": [0.25, 0.584]},
  shovel: {"whole": [0, 0, 155, 322], "bits": [], "reach": 180, "front": 270, "hits": [-0.7, -81.2], "pivot": [-0.7, 149.1], "lies": [0.238, 0.675]},
  bomb: {"whole": [0, 0, 252, 240], "bits": [], "reach": 120, "front": null, "hits": [0, 0], "pivot": null, "lies": [-0.015, 0.74]},
};
