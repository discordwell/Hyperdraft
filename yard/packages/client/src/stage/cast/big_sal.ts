import type { Person } from "./kit.ts";

const skin = { color: 0xc87955, near: 9, grain: .45 };
const suit = { color: 0x731426, grain: .7 };
const darkSuit = { color: 0x55101c, grain: .7 };
const coat = { color: 0xc19c68, grain: .8, near: .3 };
const hat = { color: 0x858182, grain: .7, near: 9 };
const shoe = { color: 0x57131b, gloss: .48, grain: .35 };
const gold = { color: 0xd09c19, gloss: .78, grain: .15 };

export const bigSal: Person = {
  frame: { anchor: 408, baseline: 953, top: 4, canvas: [884, 957] },
  build(b) {
    // The skeleton follows the idle painting's neck, belly, hips and planted feet.
    b.bone("hips", null, [408, 520, 0]);
    b.bone("chest", "hips", [408, 315, 0]);
    b.bone("head", "chest", [408, 160, 40]);
    b.limb(["legL", "shinL", "footL"], "hips", [[350, 500, 10], [315, 690, 15], [305, 890, 35]], { free: true });
    b.limb(["legR", "shinR", "footR"], "hips", [[455, 500, 10], [490, 690, 15], [500, 890, 35]], { free: true });
    b.limb(["armL", "foreL", "handL"], "chest", [[315, 215, 35], [260, 315, 55], [272, 292, 135]], { follow: "chest" });
    b.limb(["armR", "foreR", "handR"], "chest", [[500, 215, 35], [470, 315, 55], [430, 292, 135]], { follow: "chest" });

    // Coat panels have their own shoulders and loose hems, leaving the sleeves empty.
    b.bone("coatL", "chest", [300, 205, -5]);
    b.bone("coatL2", "coatL", [215, 430, -5]);
    b.bone("hemL", "coatL2", [190, 670, -5]);
    b.bone("coatR", "chest", [515, 205, -5]);
    b.bone("coatR2", "coatR", [605, 430, -5]);
    b.bone("hemR", "coatR2", [630, 670, -5]);
    b.bone("tailL", "coatL", [220, 430, -8]); b.bone("tailR", "coatR", [590, 430, -8]);

    // Alternate hand shapes let the idle lapel grips become the open claw in attack and hit.
    b.bone("fistL", "handL", [272, 292, 135]); b.bone("openL", "handL", [272, 292, 135]);
    b.bone("fistR", "handR", [430, 292, 135]); b.bone("openR", "handR", [430, 292, 135]);
    b.stand({ openL: { size: .01 }, openR: { size: .01 } });

    // Trouser legs and shoes, with enough roundness to remain solid in the turn view.
    b.limbShape(darkSuit, { chain: ["legL", "shinL", "footL"], soft: 35 }, [[350, 500, 8, 108, .72], [315, 690, 15, 88, .72], [305, 875, 25, 66, .62]], { around: 9, steps: 1, fold: (a, v) => .055 * Math.cos(a * 5 + v * 2) });
    b.limbShape(darkSuit, { chain: ["legR", "shinR", "footR"], soft: 35 }, [[455, 500, 8, 108, .72], [490, 690, 15, 88, .72], [500, 875, 25, 66, .62]], { around: 9, steps: 1, fold: (a, v) => .055 * Math.cos(a * 5 + v * 2 + 1) });
    b.limbShape(shoe, "footL", [[305, 875, 38, 34, .8], [280, 912, 75, 32, .72], [245, 920, 88, 27, .66]], { around: 8, steps: 1 });
    b.limbShape(shoe, "footR", [[500, 875, 38, 34, .8], [505, 912, 75, 32, .72], [470, 920, 88, 27, .66]], { around: 8, steps: 1 });

    // The suit is deliberately a barrel, widest below the chest and carried into the trousers.
    b.loft(suit, { chain: ["hips", "chest"], soft: 45 }, [
      { at: [408, 185, 45], rx: 66, rz: 58, square: 2.3 },
      { at: [408, 265, 55], rx: 101, rz: 84, square: 2.2 },
      { at: [408, 375, 60], rx: 137, rz: 110, square: 2.0 },
      { at: [405, 485, 48], rx: 150, rz: 120, square: 2.0 },
      { at: [405, 555, 25], rx: 128, rz: 98, square: 2.2 },
    ], { around: 11, steps: 1, fold: (a, v) => .045 * Math.cos(a * 5 + v * 8) });

    // Burgundy sleeves stop at the wrists, while the camel coat hangs behind them.
    b.limbShape(suit, { chain: ["armL", "foreL", "handL"], soft: 28 }, [[315, 215, 42, 47, .8], [260, 315, 62, 43, .78], [272, 292, 130, 27, .72]], { around: 9, steps: 1, fold: (a, v) => .06 * Math.cos(a * 4 + v * 5) });
    b.limbShape(suit, { chain: ["armR", "foreR", "handR"], soft: 28 }, [[500, 215, 42, 47, .8], [470, 315, 62, 43, .78], [430, 292, 130, 27, .72]], { around: 9, steps: 1, fold: (a, v) => .06 * Math.cos(a * 4 + v * 5 + 1) });

    const panel = (left: boolean): void => {
      const x = (u: number, v: number): number => {
        const z = Math.min(v / (left ? .58 : .62), 1) * Math.PI / 2;
        const outer = left ? 312 - 145 * Math.sin(z) + Math.max(0, v - .58) * 80 + 34 * (1 - Math.min(v / .5, 1)) : 498 + 145 * Math.sin(z) - Math.max(0, v - .62) * 40 + 110 * (1 - Math.min(v / .7, 1));
        const inner = left ? 340 - 90 * v : 470 + 90 * v;
        return inner + (outer - inner) * u;
      };
      const y = (u: number, v: number): number => 175 + v * 560 + (u * (1 - u)) * 34;
      const z = (u: number, v: number): number => 8 + 10 * (1 - u) + 9 * Math.sin(v * Math.PI);
      b.sheet(coat, { chain: left ? ["coatL", "coatL2", "hemL"] : ["coatR", "coatR2", "hemR"], soft: 56 }, (u, v) => [x(u, v), y(u, v), z(u, v)], 8, 7, 8);
    };
    panel(true); panel(false);
    b.limbShape(coat, { chain: ["coatL2", "hemL"], soft: 42 }, [[220, 430, -2, 30, .8], [170, 560, -2, 34, .8], [190, 720, -2, 28, .75]], { around: 6, steps: 1 });
    b.limbShape(coat, { chain: ["coatR2", "hemR"], soft: 42 }, [[595, 430, -2, 30, .8], [650, 560, -2, 34, .8], [625, 720, -2, 28, .75]], { around: 6, steps: 1 });
    b.limbShape(coat, "tailL", [[215, 410, -4, 42, .8], [150, 560, -4, 52, .8], [180, 730, -4, 40, .75]], { around: 6, steps: 1 });
    b.limbShape(coat, "tailR", [[595, 410, -4, 42, .8], [660, 560, -4, 52, .8], [625, 730, -4, 40, .75]], { around: 6, steps: 1 });
    // A shallow back cape closes the shoulder-to-collar gap behind the jacket.
    b.loft(coat, "chest", [{ at: [408, 160, -8], rx: 130, rz: 30 }, { at: [408, 275, -8], rx: 170, rz: 36 }, { at: [408, 360, -8], rx: 150, rz: 32 }], { around: 12, steps: 1, arc: [180, 360], thick: 8 });

    // Face, fedora and the empty-sleeve shoulder cape.
    b.clay(skin, "head", [
      { at: [408, 94, 70], r: [67, 66, 57], soft: 8 },
      { at: [394, 136, 78], r: [60, 45, 51], soft: 9 },
      { at: [382, 151, 94], r: [22, 18, 22], soft: 5 },
      { at: [374, 112, 108], r: [10, 12, 12], soft: 4 },
      { at: [404, 157, 82], r: [50, 25, 44], soft: 6 },
    ], { cell: 8 });
    b.clay(skin, "chest", [{ at: [408, 174, 70], r: [28, 32, 28], soft: 6 }], { cell: 9 });
    b.loft(hat, "head", [{ at: [408, 4, 42], rx: 48, rz: 40 }, { at: [408, 58, 42], rx: 54, rz: 43 }, { at: [408, 84, 42], rx: 66, rz: 40 }], { around: 10, steps: 1, fold: (a) => .04 * Math.cos(a * 3) });
    b.cut(hat, "head", [[300, 70, 48], [350, 53, 54], [420, 51, 58], [530, 64, 48], [545, 80, 45], [455, 94, 48], [350, 94, 48]], 5);

    // Shirt, blue tie and turned camel lapels are shallow solids ahead of the jacket.
    b.cut({ color: 0xe5dfd0, near: .55 }, "chest", [[370, 145, 112], [405, 178, 118], [392, 226, 118], [360, 170, 112]], 5);
    b.cut({ color: 0xe5dfd0, near: .55 }, "chest", [[445, 145, 112], [410, 178, 118], [424, 226, 118], [458, 170, 112]], 5);
    b.cut({ color: 0x203c5f, near: .65 }, "chest", [[405, 165, 132], [425, 168, 132], [433, 278, 135], [409, 302, 135]], 5);

    // Lapel grips, plus their two pose-only open hands.
    const fist = (bone: string, x: number): void => b.clay(skin, bone, [
      { at: [x, 292, 145], r: [25, 32, 23], soft: 7 }, { at: [x - 5, 264, 155], to: [x - 7, 240, 160], r: 10, r2: 8, soft: 4 },
      { at: [x + 18, 275, 160], to: [x + 28, 258, 160], r: 9, r2: 7, soft: 4 },
    ], { cell: 7 });
    fist("fistL", 272); fist("fistR", 430);
    b.limbShape({ color: 0xe5dfd0, near: .55 }, { chain: ["foreL", "handL"], soft: 16 }, [[260, 315, 100, 26, .8], [272, 292, 155, 24, .72]], { around: 10, steps: 1 });
    b.limbShape({ color: 0xe5dfd0, near: .55 }, { chain: ["foreR", "handR"], soft: 16 }, [[470, 315, 100, 26, .8], [430, 292, 155, 24, .72]], { around: 10, steps: 1 });
    b.hand(skin, "openL", { at: [272, 292, 145], toward: [180, 240, 205], palm: [0, 0, -1], thumb: [0, -1, .2], size: 128, curl: 0, spread: 11, thumbOut: 1, stout: .93 });
    b.hand(skin, "openR", { at: [430, 292, 145], toward: [470, 320, 205], palm: [0, 0, -1], thumb: [0, -1, .2], size: 90, curl: 0, spread: 10, thumbOut: 1, stout: .95 });

    // The first pose throws the left hand far forward and fans the coat. The second recoils.
    b.attack([1, {
      hips: { move: [55, 45, 0], size: [1.14, 1.08, 1] }, chest: { move: [76, 48, 0], turn: [8, -7, -5], size: [1.1, 1.06, 1] }, head: { to: [500, 335, 52] },
      handL: { to: [190, 375, 220], elbow: [235, 350, 125] }, handR: { to: [620, 350, 150], elbow: [535, 330, 85] },
      openL: { size: [1.45, 1.35, 1] }, fistL: { size: .01 }, coatL: { turn: [0, 0, 0] }, coatL2: { turn: [0, 0, 0], move: [-85, 0, 0] }, hemL: { turn: [0, 0, 0], move: [-145, 0, 0] },
      coatR: { turn: [0, 0, 15] }, tailL: { move: [-55, 0, 0], size: [1.12, 1.08, 1] }, tailR: { move: [65, 0, 0], size: [1.12, 1.08, 1] }, coatR2: { turn: [0, 0, 26], move: [25, 0, 0] }, hemR: { turn: [0, 0, 34], move: [50, 0, 0] },
      legL: { to: [360, 560, 10], size: [1.18, 1.12, 1] }, shinL: { to: [300, 760, 15], elbow: [325, 680, 30], size: [1.12, 1.08, 1] }, footL: { to: [270, 915, 45] },
      legR: { to: [520, 570, 10], size: [1.18, 1.12, 1] }, shinR: { to: [600, 760, 15], elbow: [535, 680, 30], size: [1.12, 1.08, 1] }, footR: { to: [700, 895, 65] },
    }, "attack"]);
    b.hit({
      hips: { move: [20, 30, 0] }, chest: { move: [20, 10, 0], turn: [-12, 0, -12] }, head: { to: [490, 180, 55], turn: [-22, 0, -8] },
      handL: { to: [90, 300, 200], elbow: [185, 320, 110] }, handR: { to: [470, 340, 185], elbow: [410, 285, 90] },
      openL: { size: [1.45, 1.35, 1] }, openR: { size: [1.15, 1.2, 1] }, fistL: { size: .01 }, fistR: { size: .01 },
      coatL: { turn: [0, 0, 6] }, tailL: { move: [-50, 0, 0], size: [1.12, 1.08, 1] }, tailR: { move: [45, 0, 0], size: [1.12, 1.08, 1] }, coatL2: { turn: [0, 0, 12], move: [-25, 0, 0] }, hemL: { turn: [0, 0, 18], move: [-40, 0, 0] }, coatR: { turn: [0, 0, 0], move: [8, 0, 0] }, coatR2: { turn: [0, 0, 0], move: [22, 0, 0] }, hemR: { turn: [0, 0, 0], move: [38, 0, 0] },
      legL: { to: [300, 560, 0] }, shinL: { to: [190, 710, 15], elbow: [210, 680, 30] }, footL: { to: [115, 870, 65] },
      legR: { to: [380, 570, 0] }, shinR: { to: [410, 735, 15], elbow: [425, 680, 30] }, footR: { to: [430, 925, 60] },
    }, "hit");

    b.idle((time) => ({ chest: { move: [0, Math.sin(time * 1.2) * 2, 0] }, head: { turn: [Math.sin(time * .55) * 1.4, 0, 0] }, hemL: { turn: [0, 0, Math.sin(time * 1.2 - .7) * 2] }, hemR: { turn: [0, 0, Math.sin(time * 1.2 - 1.1) * -2] } }));
  },
};
