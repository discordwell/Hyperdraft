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
}

export const FLY_CUTS: Readonly<Record<string, FlyCut>> = {
  daisy: {"whole": [0, 0, 352, 165], "bits": [], "reach": 260, "front": 180, "hits": [-123.0, 4.4], "pivot": null},
  ram_head: {"whole": [0, 0, 312, 230], "bits": [], "reach": 170, "front": 180, "hits": [-145.7, 22.3], "pivot": null},
  branding_iron: {"whole": [0, 0, 322, 229], "bits": [], "reach": 185, "front": 180, "hits": [-72.4, -0.5], "pivot": null},
  horns: {"whole": [0, 0, 342, 108], "bits": [], "reach": 245, "front": 270, "hits": [-1.3, -2.0], "pivot": null},
  prod: {"whole": [0, 0, 342, 154], "bits": [], "reach": 190, "front": 180, "hits": [-108.3, 12.7], "pivot": null},
  chip: {"whole": [0, 0, 202, 49], "bits": [], "reach": 92, "front": null, "hits": [0, 0], "pivot": null},
  pie: {"whole": [0, 0, 322, 144], "bits": [], "reach": 185, "front": 270, "hits": [4.0, -36.7], "pivot": null},
  flower: {"whole": [0, 0, 122, 88], "bits": [], "reach": 44, "front": null, "hits": [0, 0], "pivot": null},
  crate: {"whole": [0, 0, 262, 104], "bits": [{"at": [0, 106, 134, 75], "off": [-64.0, 14.5]}, {"at": [136, 106, 138, 62], "off": [-58.0, -19.0]}, {"at": [276, 106, 132, 72], "off": [64.0, -16.0]}, {"at": [410, 106, 152, 59], "off": [55.0, 21.5]}], "reach": 150, "front": 90, "hits": [0, 0], "pivot": null},
  barrel: {"whole": [0, 0, 232, 109], "bits": [{"at": [0, 111, 113, 100], "off": [59.5, 4.5]}, {"at": [115, 111, 108, 70], "off": [-34.0, 19.5]}, {"at": [225, 111, 106, 95], "off": [-63.0, 2.0]}, {"at": [333, 111, 113, 68], "off": [30.5, -20.5]}], "reach": 130, "front": null, "hits": [0, 0], "pivot": null},
  hind_legs: {"whole": [0, 0, 312, 148], "bits": [], "reach": 190, "front": 0, "hits": [142.2, 26.1], "pivot": null},
  iron_legs: {"whole": [0, 0, 342, 175], "bits": [], "reach": 200, "front": 0, "hits": [158.9, -1.8], "pivot": null},
  foreleg: {"whole": [0, 0, 186, 242], "bits": [], "reach": 150, "front": 90, "hits": [-31.4, 115.0], "pivot": null},
  can: {"whole": [0, 0, 262, 233], "bits": [], "reach": 135, "front": null, "hits": [0, 0], "pivot": null},
  door: {"whole": [0, 0, 262, 237], "bits": [], "reach": 120, "front": 0, "hits": [0, 0], "pivot": [-125.0, -4.0]},
  sack: {"whole": [0, 0, 201, 242], "bits": [], "reach": 110, "front": null, "hits": [0, 0], "pivot": null},
  powder: {"whole": [0, 0, 262, 189], "bits": [{"at": [0, 191, 125, 110], "off": [-47.5, 39.5]}, {"at": [127, 191, 116, 138], "off": [-73.0, 0.5]}, {"at": [245, 191, 114, 105], "off": [-15.0, -42.0]}, {"at": [361, 191, 105, 79], "off": [78.5, -21.0]}], "reach": 155, "front": null, "hits": [-49.2, 19.0], "pivot": [-49.2, 19.0]},
  saw: {"whole": [0, 0, 281, 282], "bits": [], "reach": 140, "front": null, "hits": [0, 0], "pivot": null},
  rivet: {"whole": [0, 0, 80, 88], "bits": [], "reach": 40, "front": 270, "hits": [-3.2, -34.8], "pivot": null},
  slag: {"whole": [0, 0, 252, 231], "bits": [{"at": [0, 233, 169, 131], "off": [-41.5, 50.0]}, {"at": [171, 233, 180, 130], "off": [-30.0, -50.5]}, {"at": [353, 233, 135, 192], "off": [58.5, 8.5]}], "reach": 120, "front": 90, "hits": [0, 0], "pivot": null},
  lump: {"whole": [0, 0, 112, 93], "bits": [], "reach": 54, "front": null, "hits": [0, 0], "pivot": null},
  steam_hammer: {"whole": [0, 0, 225, 312], "bits": [], "reach": 185, "front": 90, "hits": [-0.9, 151.9], "pivot": [-0.9, -151.9]},
  trip_hammer: {"whole": [0, 0, 332, 126], "bits": [], "reach": 210, "front": 90, "hits": [-112.4, 60.0], "pivot": [159.0, 0.0]},
  flame: {"whole": [0, 0, 332, 155], "bits": [], "reach": 185, "front": 180, "hits": [-117.5, -7.9], "pivot": null},
  hot_boot: {"whole": [0, 0, 162, 113], "bits": [], "reach": 66, "front": null, "hits": [0, 0], "pivot": null},
  rake: {"whole": [0, 0, 322, 132], "bits": [], "reach": 200, "front": 90, "hits": [-69.2, 58.1], "pivot": [154.1, -43.8]},
  clinker: {"whole": [0, 0, 242, 139], "bits": [{"at": [0, 141, 145, 109], "off": [-48.5, 15.0]}, {"at": [147, 141, 149, 86], "off": [-19.5, -26.5]}, {"at": [298, 141, 126, 87], "off": [58.0, 10.0]}], "reach": 135, "front": 180, "hits": [-94.9, 8.7], "pivot": null},
  log: {"whole": [0, 0, 322, 240], "bits": [{"at": [0, 242, 320, 154], "off": [1.0, -43.0]}, {"at": [322, 242, 291, 137], "off": [-14.5, 51.5]}], "reach": 165, "front": null, "hits": [0, 0], "pivot": null},
  pot: {"whole": [0, 0, 252, 165], "bits": [], "reach": 125, "front": null, "hits": [0, 0], "pivot": null},
  barb: {"whole": [0, 0, 122, 103], "bits": [], "reach": 46, "front": null, "hits": [0, 0], "pivot": null},
  buffalo: {"whole": [0, 0, 260, 262], "bits": [], "reach": 155, "front": 180, "hits": [0, 0], "pivot": null},
  feather: {"whole": [0, 0, 182, 82], "bits": [], "reach": 66, "front": 20, "hits": [95.7, 36.8], "pivot": null},
  blue_cow: {"whole": [0, 0, 342, 177], "bits": [], "reach": 190, "front": null, "hits": [-135.1, -13.0], "pivot": null},
  spikes: {"whole": [0, 0, 302, 271], "bits": [], "reach": 130, "front": 180, "hits": [-134.1, 15.0], "pivot": null},
  rod_head: {"whole": [0, 0, 312, 103], "bits": [], "reach": 205, "front": 180, "hits": [-144.3, -1.1], "pivot": null},
  flywheel: {"whole": [0, 0, 272, 272], "bits": [], "reach": 130, "front": null, "hits": [0, 0], "pivot": null},
  grindstone: {"whole": [0, 0, 262, 262], "bits": [], "reach": 118, "front": null, "hits": [0, 0], "pivot": null},
  pan: {"whole": [0, 0, 322, 262], "bits": [], "reach": 190, "front": null, "hits": [-47.0, 18.2], "pivot": [146.9, -115.1]},
  sling_cow: {"whole": [0, 0, 352, 195], "bits": [], "reach": 215, "front": 180, "hits": [-161.1, -22.0], "pivot": null},
  axle: {"whole": [0, 0, 342, 206], "bits": [], "reach": 190, "front": null, "hits": [0, 0], "pivot": null},
  hoof_a: {"whole": [0, 0, 136, 222], "bits": [], "reach": 110, "front": 90, "hits": [-2.7, 96.8], "pivot": null},
  hoof_b: {"whole": [0, 0, 120, 202], "bits": [], "reach": 100, "front": 90, "hits": [-2.7, 89.7], "pivot": null},
  punch_up: {"whole": [0, 0, 282, 139], "bits": [], "reach": 170, "front": 180, "hits": [-97.6, 14.3], "pivot": [73.9, 3.4]},
  punch_down: {"whole": [0, 0, 172, 74], "bits": [], "reach": 101, "front": 180, "hits": [-40.5, -6.2], "pivot": [140.3, -48.8]},
  safe: {"whole": [0, 0, 292, 225], "bits": [], "reach": 140, "front": 90, "hits": [-2.3, 99.4], "pivot": null},
  safe_open: {"whole": [0, 0, 342, 139], "bits": [], "reach": 165, "front": 90, "hits": [72.4, 64.7], "pivot": null},
  hat: {"whole": [0, 0, 232, 109], "bits": [], "reach": 100, "front": null, "hits": [0, 0], "pivot": null},
  note: {"whole": [0, 0, 102, 76], "bits": [], "reach": 34, "front": null, "hits": [0, 0], "pivot": null},
  blast: {"whole": [0, 0, 342, 112], "bits": [], "reach": 330, "front": 180, "hits": [-161.3, 9.3], "pivot": [165.9, -8.3]},
  stove_flame: {"whole": [0, 0, 181, 182], "bits": [], "reach": 70, "front": 90, "hits": [0, 0], "pivot": null},
  crane_arm: {"whole": [0, 0, 342, 182], "bits": [], "reach": 250, "front": 90, "hits": [-135.6, 44.1], "pivot": [130.0, 49.7]},
  stone_head: {"whole": [0, 0, 292, 209], "bits": [{"at": [0, 211, 165, 115], "off": [63.5, 47.0]}, {"at": [167, 211, 157, 111], "off": [-67.5, 49.0]}, {"at": [326, 211, 161, 124], "off": [-62.5, -36.5]}, {"at": [489, 211, 155, 122], "off": [62.5, -43.5]}], "reach": 185, "front": 90, "hits": [37.7, 100.5], "pivot": null},
  ghost: {"whole": [0, 0, 352, 129], "bits": [], "reach": 230, "front": 180, "hits": [0, 0], "pivot": null},
  calf: {"whole": [0, 0, 302, 173], "bits": [{"at": [0, 175, 158, 109], "off": [-11.0, -32.0]}, {"at": [160, 175, 136, 149], "off": [83.0, 11.0]}, {"at": [298, 175, 102, 105], "off": [-9.0, 34.0]}, {"at": [402, 175, 132, 165], "off": [-85.0, -4.0]}], "reach": 185, "front": null, "hits": [-3.9, 30.5], "pivot": null},
  coin: {"whole": [0, 0, 102, 70], "bits": [], "reach": 46, "front": null, "hits": [0, 0], "pivot": null},
  mad_barrel: {"whole": [0, 0, 332, 131], "bits": [], "reach": 180, "front": 180, "hits": [-153.9, -15.9], "pivot": null},
  front_plate: {"whole": [0, 0, 332, 179], "bits": [], "reach": 185, "front": null, "hits": [0, 0], "pivot": null},
  ram_block: {"whole": [0, 0, 332, 190], "bits": [], "reach": 190, "front": 180, "hits": [-158.3, -0.8], "pivot": null},
  bucket: {"whole": [0, 0, 194, 202], "bits": [], "reach": 120, "front": null, "hits": [0, 0], "pivot": null},
  stool: {"whole": [0, 0, 242, 207], "bits": [], "reach": 135, "front": null, "hits": [0, 0], "pivot": null},
  shovel: {"whole": [0, 0, 144, 322], "bits": [], "reach": 205, "front": 270, "hits": [-0.7, -86.9], "pivot": [0.7, 152.1]},
  fire_door: {"whole": [0, 0, 242, 204], "bits": [], "reach": 120, "front": null, "hits": [0, 0], "pivot": null},
};
