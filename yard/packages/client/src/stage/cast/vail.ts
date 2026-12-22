import { pleats, type Person } from "./kit.ts";

const gown = 0xc1b9bd, satin = 0xb7b0b9, skin = 0xd3a7a7, hair = 0x392635;
const tint = (x: number, y: number, _z: number, u: number, v: number): number | undefined => {
  const wave = Math.sin((x * .041 + y * .013) + u * 8) * .5 + .5;
  if (v > .25 && wave > .73) return 0xd2d6c0;
  if (v > .42 && wave < .2) return 0x987d9b;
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
    b.limb(["armR", "foreR", "handR"], "chest", [[342, 220, 42], [402, 159, 46], [454, 101, 62]], { follow: "chest", free: true });
    // The other arm rests across the breast and opens in the hit.
    b.limb(["armL", "foreL", "handL"], "chest", [[238, 220, 34], [187, 320, 40], [276, 271, 76]], { follow: "chest" });
    b.bone("batonIdle", "handR", [454, 101, 76], { free: true });

    const cloth = { color: gown, gloss: .35, grain: .75, near: .8, tint };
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
      { at: [285, 220, 0], rx: 58, rz: 52 },
      { at: [294, 285, 0], rx: 95, rz: 63 },
      { at: [304, 360, 0], rx: 100, rz: 61 },
      { at: [309, 420, 0], rx: 85, rz: 67 },
      { at: [307, 500, -2], rx: 92, rz: 80 },
      { at: [300, 640, -2], rx: 160, rz: 98 },
      { at: [302, 790, -1], rx: 195, rz: 112 },
      { at: [310, 857, -1], rx: 210, rz: 118 },
      { at: [310, 871, -1], rx: 210, rz: 118 },
      { at: [310, 877, -1], rx: 210, rz: 118 },
    ], { around: 14, steps: 1, fold: pleats(7, .075, .12, 1, 1.8, .4) });

    // High collar closes the neck into the gown.
    b.loft({ color: 0xbdb7be, gloss: .3, grain: .55 }, "neck", [
      { at: [274, 186, 12], rx: 22, rz: 25 }, { at: [276, 211, 10], rx: 25, rz: 28 },
    ], { around: 12, steps: 1, cap: "both" });

    // Tight sleeves run over both articulated arm chains.
    const sleeve = { color: 0xbab3bc, gloss: .3, grain: .7, near: .8 };
    b.limbShape(sleeve, { chain: ["armR", "foreR", "handR"], soft: 20 }, [
      [342, 220, 42, 58, .8], [402, 159, 46, 50, .8], [454, 101, 62, 31, .72],
    ], { around: 10, steps: 1, fold: pleats(3, .04, .05, .95, 1.7) });
    b.limbShape(sleeve, { chain: ["armL", "foreL", "handL"], soft: 20 }, [
      [238, 220, 34, 48, .8], [187, 320, 40, 39, .8], [276, 271, 76, 27, .72],
    ], { around: 10, steps: 1, fold: pleats(3, .04, .05, .95, 1.7, 2) });

    // A full clay head leaves a real brow, nose, lips and jaw at three-quarter view.
    b.clay({ color: skin, near: .8, gloss: .12, grain: .3 }, "head", [
      { at: [265, 151, 24], r: [39, 48, 36], soft: 8 },
      { at: [291, 146, 40], to: [309, 155, 43], r: 10, r2: 5, soft: 3 },
      { at: [289, 135, 39], to: [304, 137, 42], r: 7, r2: 4, soft: 3 },
      { at: [296, 163, 42], to: [305, 164, 44], r: 6, r2: 3, soft: 2 },
      { at: [282, 178, 37], r: [15, 10, 15], soft: 3 },
    ], { cell: 6, soft: 5 });
    // Dark hair and the low bun sit behind the face.
    b.clay({ color: hair, near: 1.4, gloss: .08, grain: .5 }, "head", [
      { at: [246, 139, 5], r: [43, 39, 25], soft: 7 },
      { at: [221, 166, 3], r: [30, 29, 24], soft: 7 },
      { at: [223, 191, 5], r: [25, 20, 20], soft: 6 },
    ], { cell: 6, soft: 5 });
    // Raised diagonal swag folds catch the stage light without relying on the paint.
    b.ball({ color: hair, gloss: .08, near: .8 }, "head", [250, 124, 13], [42, 25, 29]);

    // Hands are kept as clay so fingers remain visible when the paint moves off them.
    b.hand({ color: skin, near: .8, gloss: .1 }, "handR", { at: [454, 101, 70], toward: [463, 78, 70], palm: [0, 0, -1], thumb: [0, -1, .1], size: 32, curl: .7, stout: .85 });
    b.hand({ color: skin, near: .8, gloss: .1 }, "handL", { at: [276, 271, 84], toward: [311, 250, 88], palm: [0, 0, -1], thumb: [-.2, -1, .1], size: 55, curl: .15, spread: 3, stout: .8 });

    // The conductor's baton is a separate thin solid following the baton hand.
    b.cord({ color: 0x211b27, gloss: .45, near: .35, grain: .15 }, "batonIdle", 3.5,
      [454, 101, 75], [463, 62, 76], [478, 4, 76]);

    // Attack turns her leftward and swaps which hand is extended.
    b.attack([1, {
      hips: { to: [304, 430, 0] }, chest: { to: [285, 292, 0] }, waist: { to: [292, 360, 0] }, neck: { to: [278, 194, 8] }, head: { to: [258, 146, 16] }, batonIdle: { size: 1 },
      handR: { to: [128, 438, 72], elbow: [170, 360, 70] },
      handL: { to: [370, 270, 84], elbow: [405, 250, 70] },
      skirt: { to: [305, 575, -4] }, hemL: { to: [180, 846, -2] }, hemR: { to: [425, 850, -2] },
    }, "attack"]);
    // The impact arches the torso back, throws the skirt left, and opens the free hand.
    b.hit({
      hips: { to: [350, 430, 0] }, chest: { to: [338, 300, 0], turn: [-8, 0, -12] }, neck: { to: [300, 214, 8] }, head: { to: [265, 185, 18] },
      handR: { to: [565, 175, 78], elbow: [465, 225, 72] },
      handL: { to: [182, 350, 92], elbow: [214, 302, 76] },
      waist: { to: [350, 355, 0] }, skirt: { to: [440, 560, -4] }, hemL: { to: [60, 800, -2] }, hemR: { to: [530, 850, -2] },
    }, "hit");

    // Small conducting figures and a long-note lean keep the idle pose restrained.
    b.idle((time) => {
      const q = Math.sin(time * .75), r = Math.sin(time * .37);
      return { chest: { turn: [0, q * 1.2, r * .8] }, handR: { move: [q * 4, r * 3, 0], turn: [0, q * 5, r * 3] }, skirt: { move: [q * 1.5, 0, 0] } };
    });
  },
};
