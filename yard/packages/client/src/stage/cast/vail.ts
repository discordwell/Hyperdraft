import { pleats, type Person } from "./kit.ts";

const gown = 0xb0a3b5, satin = 0xa99caf, skin = 0xd3a7a7, hair = 0x392635;
const tint = (x: number, y: number, _z: number, u: number, v: number): number | undefined => {
  const wave = Math.sin((x * .041 + y * .013) + u * 8) * .5 + .5;
  if (v > .25 && wave > .73) return 0xc9d2bd;
  if (v > .42 && wave < .2) return 0x7d5f7e;
  return undefined;
};

export const vail: Person = {
  frame: { anchor: 310, baseline: 873, top: 4, canvas: [610, 877] },
  build(b) {
    // The spine and four skirt controls keep one continuous satin silhouette.
    b.bone("hips", null, [307, 420, 0]);
    b.bone("chest", "hips", [296, 292, 0]);
    b.bone("waist", "hips", [304, 360, 0]);
    b.bone("neck", "chest", [275, 195, 8]);
    b.bone("head", "neck", [266, 154, 16]);
    b.bone("skirt", "hips", [307, 575, -4]);
    b.bone("hemL", "skirt", [224, 838, -2], { loose: true });
    b.bone("hemR", "skirt", [400, 848, -2], { loose: true });

    // Baton arm on the right in the idle and hit paintings.
    b.limb(["armR", "foreR", "handR"], "chest", [[342, 220, 42], [402, 159, 46], [454, 101, 62]], { follow: "chest" });
    // The other arm rests across the breast and opens in the hit.
    b.limb(["armL", "foreL", "handL"], "chest", [[238, 220, 34], [187, 320, 40], [276, 271, 76]], { follow: "chest" });

    const cloth = { color: gown, gloss: .35, grain: .75, tint };
    // Shifted ridges make the satin folds run diagonally instead of standing as a board.
    const folds = (a: number, v: number): number => {
      const q = Math.cos(a * 7 + v * 3.2 + Math.sin(a * 2.3) * .7);
      return .14 * Math.min(1, v * 1.25) * (Math.pow((q + 1) / 2, 1.45) * 2 - 1);
    };
    const gownSkin = (x: number, y: number): readonly [string, number][] => {
      if (y < 235) return [["neck", 1]];
      if (y < 350) return [["chest", 1]];
      if (y < 455) return [["waist", 1]];
      const t = Math.min(1, (y - 465) / 390);
      if (x < 290) return [["skirt", 1 - t], ["hemL", t]];
      if (x > 325) return [["skirt", 1 - t], ["hemR", t]];
      return [["skirt", 1]];
    };
    b.loft(cloth, gownSkin, [
      { at: [275, 190, 0], rx: 32, rz: 40, square: 2.5 },
      { at: [285, 220, 0], rx: 54, rz: 40 },
      { at: [294, 285, 0], rx: 84, rz: 48 },
      { at: [304, 360, 0], rx: 78, rz: 46 },
      { at: [309, 420, 0], rx: 88, rz: 52 },
      { at: [307, 500, -2], rx: 96, rz: 62 },
      { at: [304, 560, -2], rx: 120, rz: 68 },
      { at: [300, 640, -2], rx: 155, rz: 78 },
      { at: [300, 700, -2], rx: 175, rz: 84 },
      { at: [302, 790, -1], rx: 192, rz: 88 },
      { at: [310, 857, -1], rx: 208, rz: 94 },
      { at: [310, 871, -1], rx: 208, rz: 94 },
      { at: [310, 877, -1], rx: 208, rz: 94 },
    ], { around: 14, steps: 1, fold: folds });

    // High collar closes the neck into the gown.
    b.loft({ color: 0xbdb7be, gloss: .3, grain: .55 }, "neck", [
      { at: [274, 186, 12], rx: 22, rz: 25 }, { at: [276, 211, 10], rx: 25, rz: 28 },
    ], { around: 12, steps: 1, cap: "both" });

    // Tight sleeves run over both articulated arm chains.
    const sleeve = { color: 0xbab3bc, gloss: .3, grain: .7 };
    b.limbShape(sleeve, { chain: ["armR", "foreR", "handR"], soft: 20 }, [
      [342, 220, 42, 19, .8], [402, 159, 46, 14, .8], [454, 101, 62, 9, .72],
    ], { around: 10, steps: 1, fold: pleats(3, .04, .05, .95, 1.7) });
    b.limbShape(sleeve, { chain: ["armL", "foreL", "handL"], soft: 20 }, [
      [238, 220, 34, 18, .8], [187, 320, 40, 13, .8], [276, 271, 76, 9, .72],
    ], { around: 10, steps: 1, fold: pleats(3, .04, .05, .95, 1.7, 2) });

    // A full clay head leaves a real brow, nose, lips and jaw at three-quarter view.
    b.clay({ color: skin, gloss: .12, grain: .3 }, "head", [
      { at: [258, 148, 24], r: [32, 43, 30], soft: 6 },
      { at: [268, 169, 35], r: [25, 24, 27], soft: 5 },
      { at: [280, 150, 34], to: [294, 153, 36], r: 4, r2: 2, soft: 2 },
      { at: [279, 137, 34], to: [293, 138, 36], r: 3.5, r2: 2, soft: 2 },
      { at: [284, 163, 34], to: [295, 164, 36], r: 3, r2: 2, soft: 2, color: 0x824d5c },
      { at: [284, 168, 35], to: [294, 168, 37], r: 2.5, r2: 1.8, soft: 1.5, color: 0x824d5c },
      { at: [276, 178, 37], r: [10, 8, 12], soft: 3 },
    ], { cell: 6, soft: 5 });
    // Dark hair and the low bun sit behind the face.
    b.clay({ color: hair, gloss: .08, grain: .5 }, "head", [
      { at: [246, 139, 5], r: [43, 39, 25], soft: 7 },
      { at: [221, 166, 3], r: [30, 29, 24], soft: 7 },
      { at: [223, 191, 5], r: [25, 20, 20], soft: 6 },
    ], { cell: 6, soft: 5 });
    // Raised diagonal swag folds catch the stage light without relying on the paint.
    b.ball({ color: hair, gloss: .08 }, "head", [250, 124, 13], [42, 25, 29]);
    b.cord({ color: hair, gloss: .05 }, "head", 1.4, [278, 139, 55], [292, 139, 56]);
    b.cord({ color: skin, gloss: .1 }, "head", 1.5, [287, 149, 55], [298, 153, 56]);
    b.cord({ color: 0x824d5c, gloss: .05 }, "head", 1.2, [285, 164, 56], [297, 165, 56]);

    // Hands are kept as clay so fingers remain visible when the paint moves off them.
    b.hand({ color: skin, gloss: .1 }, "handR", { at: [454, 101, 70], toward: [463, 78, 70], palm: [0, 0, -1], thumb: [0, -1, .1], size: 34, curl: .35, spread: 2, stout: .72 });
    b.hand({ color: skin, gloss: .1 }, "handL", { at: [276, 271, 84], toward: [311, 250, 88], palm: [0, 0, -1], thumb: [-.2, -1, .1], size: 52, curl: .08, spread: 5, stout: .72 });

    // The conductor's baton is a separate thin solid following the baton hand.
    b.cord({ color: 0x211b27, gloss: .45, grain: .15 }, "handR", 3.5,
      [454, 101, 62], [463, 62, 62], [478, 4, 62]);

    // Attack turns her leftward and swaps which hand is extended.
    b.attack([1, {
      hips: { to: [304, 430, 0] }, chest: { to: [285, 292, 0] }, waist: { to: [292, 360, 0] }, neck: { to: [278, 194, 8] }, head: { to: [258, 146, 16] },
      handR: { to: [128, 438, 72], elbow: [150, 260, 70] },
      handL: { to: [370, 270, 84], elbow: [350, 320, 70] },
      skirt: { to: [305, 575, -4] }, hemL: { to: [180, 846, -2] }, hemR: { to: [425, 850, -2] },
    }, "attack"]);
    // The impact arches the torso back, throws the skirt left, and opens the free hand.
    b.hit({
      hips: { to: [350, 430, 0] }, chest: { to: [338, 300, 0], turn: [-8, 0, -12] }, neck: { to: [300, 214, 8] }, head: { to: [265, 185, 18] },
      handR: { to: [565, 175, 78], elbow: [465, 225, 72] },
      handL: { to: [182, 350, 92], elbow: [140, 300, 76] },
      waist: { to: [350, 355, 0] }, skirt: { to: [440, 560, -4] }, hemL: { to: [60, 800, -2] }, hemR: { to: [530, 850, -2] },
    }, "hit");

    // Small conducting figures and a long-note lean keep the idle pose restrained.
    b.idle((time) => {
      const q = Math.sin(time * .75), r = Math.sin(time * .37);
      return { chest: { turn: [0, q * 1.2, r * .8] }, handR: { move: [q * 4, r * 3, 0], turn: [0, q * 5, r * 3] }, skirt: { move: [q * 1.5, 0, 0] } };
    });
  },
};
