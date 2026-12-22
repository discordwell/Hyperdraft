import { pleats } from "./kit.ts";
import type { Lump, Person } from "./kit.ts";

const wool = (color: number, grain = 1) => ({ color, grain, gloss: 0.08, paint: 1 });

export const ragman: Person = {
  frame: { anchor: 467, baseline: 794, top: 4, canvas: [943, 798] },
  build(b) {
    // Low bones make the bell follow his crouches instead of a generic boxer stance.
    b.bone("hips", null, [467, 430, 0]);
    b.bone("chest", "hips", [467, 300, 12]);
    b.bone("head", "chest", [462, 155, 54]);
    for (const [n, x, y, z] of [["coatL", 345, 355, 24], ["coatLC", 285, 475, 18], ["coatR", 590, 350, 28], ["coatRC", 675, 470, 20], ["coatF", 467, 390, 76], ["coatB", 467, 390, -35], ["hemL", 345, 575, 30], ["hemR", 590, 575, 28]] as const)
      b.bone(n, "hips", [x, y, z], { loose: true });

    b.limb(["thighL", "shinL", "footL"], "hips", [[430, 470, -5], [395, 610, -4], [385, 748, 18]]);
    b.limb(["thighR", "shinR", "footR"], "hips", [[510, 470, 0], [548, 610, -2], [558, 748, 20]]);
    b.limb(["upperL", "foreL", "handL"], "chest", [[405, 250, 42], [335, 300, 55], [302, 238, 92]], { follow: "chest" });
    b.limb(["upperR", "foreR", "handR"], "chest", [[520, 270, 62], [535, 332, 86], [480, 355, 132]], { follow: "chest" });
    b.bone("openHand", "handR", [480, 355, 132]);

    b.loft({ color: 0x39243b, grain: 0.8, paint: 0.75, near: 0.28 }, { chain: ["hips", "chest"] }, [
      { at: [462, 165, -100], rx: 90, rz: 50 }, { at: [465, 245, -96], rx: 180, rz: 88 },
      { at: [467, 385, -92], rx: 280, rz: 125 }, { at: [467, 535, -90], rx: 340, rz: 145 },
      { at: [467, 645, -88], rx: 280, rz: 112 },
    ], { around: 6, steps: 2, fold: pleats(7, 0.05), thick: 4 });

    // Separate flared coat flaps are layered in depth like roof tiles.
    const coat = (skin: string, color: number, x: number, top: number, bottom: number, width: number, z: number, lean = 0): void => {
      const c = { ...wool(color), near: 9 };
      b.loft(c, skin, [
        { at: [x, top, z], rx: width * 0.52, rz: 10 },
        { at: [x + lean * 0.35, (top + bottom) * 0.52, z + 2], rx: width * 0.64, rz: 14 },
        { at: [x + lean, bottom, z + 1], rx: width * 0.76, rz: 18 },
      ], { around: 4, steps: 1, arc: [18, 162], thick: 7, fold: pleats(4, 0.14, 0.12, 1, 1.25), warp: (p, angle, v) => {
        if (v > .62) { const k = (v - .62) / .38; p[0] += Math.sin(angle * 3 + v * 5) * 5 * k; p[1] += Math.sin(angle * 2.2 + v * 4) * 7 * k; }
      } });
    };
    const blue = 0x245a87, green = 0x28634d, mustard = 0xc18d16, purple = 0x70456f;
    const cream = 0xd2c09d, crimson = 0x9b3133, slate = 0x526474, plum = 0x70405e;
    coat("coatB", crimson, 355, 205, 600, 76, 18, -18);
    coat("coatB", slate, 420, 180, 640, 70, 12, -12);
    coat("coatB", green, 505, 175, 635, 74, 10, 18);
    coat("coatB", purple, 570, 188, 625, 78, 12, 35);
    coat("coatL", blue, 350, 190, 545, 72, 38, -22);
    coat("coatL", cream, 320, 255, 575, 70, 48, -30);
    coat("coatL", purple, 405, 225, 560, 74, 57, -18);
    coat("coatL", mustard, 445, 210, 570, 68, 66, -8);
    coat("coatR", blue, 550, 180, 460, 80, 46, 22);
    coat("coatR", green, 620, 220, 525, 82, 55, 28);
    coat("coatR", cream, 670, 255, 570, 82, 62, 40);
    coat("coatR", crimson, 600, 225, 590, 75, 72, 30);
    coat("coatR", purple, 650, 275, 620, 82, 76, 42);
    coat("coatLC", crimson, 285, 390, 650, 68, 34, -8);
    coat("coatLC", blue, 330, 380, 670, 75, 44, -18);
    coat("coatLC", cream, 375, 370, 650, 72, 54, -7);
    coat("coatF", mustard, 425, 300, 625, 70, 88, -10);
    coat("coatF", purple, 470, 285, 665, 80, 98, 4);
    coat("coatF", green, 515, 315, 675, 78, 106, 14);
    coat("coatRC", crimson, 625, 390, 675, 72, 44, 16);
    coat("coatRC", slate, 740, 385, 675, 76, 52, 27);
    coat("coatRC", green, 790, 410, 650, 68, 62, 30);
    coat("hemL", plum, 300, 500, 705, 72, 34, -12);
    coat("hemL", crimson, 360, 535, 720, 68, 44, -8);
    coat("hemL", blue, 420, 540, 710, 70, 56, -2);
    coat("hemR", mustard, 550, 535, 710, 72, 60, 7);
    coat("hemR", purple, 620, 525, 705, 76, 52, 15);
    coat("hemR", crimson, 680, 500, 685, 70, 42, 22);

    b.limbShape({ color: 0x8b8b83, grain: 0.8, near: 0.25 }, { chain: ["thighL", "shinL", "footL"], soft: 30 }, [[430, 465, 180, 48, .9], [400, 590, 180, 42, .9], [385, 748, 190, 34, .8]], { around: 6, steps: 2, fold: pleats(2, .08), thick: 3 });
    b.limbShape({ color: 0x8b8b83, grain: 0.8, near: 0.25 }, { chain: ["thighR", "shinR", "footR"], soft: 30 }, [[510, 465, 181, 48, .9], [548, 590, 181, 42, .9], [558, 748, 191, 34, .8]], { around: 6, steps: 2, fold: pleats(2, .08), thick: 3 });
    b.ball({ color: 0x17191d, gloss: .28, near: .3 }, "footL", [380, 754, 200], [48, 24, 40]);
    b.ball({ color: 0x17191d, gloss: .28, near: .3 }, "footL", [350, 775, 206], [45, 20, 36]);
    b.ball({ color: 0x17191d, gloss: .28, near: .3 }, "footR", [558, 754, 202], [48, 24, 40]);
    b.ball({ color: 0x17191d, gloss: .28, near: .3 }, "footR", [585, 775, 208], [45, 20, 36]);

    b.clay({ color: 0xc37d5b, near: 9, grain: 0.4 }, "head", [
      { at: [462, 145, 82], r: [45, 53, 42] }, { at: [430, 151, 123], to: [414, 156, 130], r: 16, r2: 8 },
      { at: [462, 180, 82], r: [38, 26, 36] }, { at: [500, 150, 76], r: 13 },
    ], { cell: 6, soft: 7 });
    b.loft({ color: 0x6d5847, grain: .6, near: 9 }, "head", [
      { at: [425, 102, 78], rx: 48, rz: 34 }, { at: [458, 78, 76], rx: 53, rz: 33 }, { at: [495, 92, 74], rx: 42, rz: 28 },
    ], { around: 8, steps: 1, arc: [15, 165], thick: 5, fold: pleats(2, .05) });
    b.cut({ color: 0x594536, near: 9 }, "head", [[390, 102, 112], [450, 94, 116], [530, 105, 112], [485, 120, 112], [420, 116, 112]], 4);
    b.cut({ color: 0x3b654f, near: .25 }, "chest", [[412, 190, 95], [450, 205, 110], [470, 172, 105], [455, 155, 98], [425, 170, 92]], 5);
    b.cut({ color: 0x355b84, near: .25 }, "chest", [[475, 158, 100], [515, 174, 102], [530, 205, 82], [480, 193, 90]], 5);

    b.limbShape({ color: 0x8f3038, grain: .9, near: .25 }, { chain: ["upperL", "foreL", "handL"], soft: 26 }, [[405, 250, 45, 38, .9], [335, 300, 55, 34, .88], [302, 238, 92, 20, .8]], { around: 6, steps: 2, fold: pleats(2, .07), thick: 4 });
    b.limbShape({ color: 0x556272, grain: .9, near: .25 }, { chain: ["upperR", "foreR", "handR"], soft: 26 }, [[520, 270, 65, 42, .9], [535, 332, 86, 34, .9], [480, 355, 132, 20, .8]], { around: 6, steps: 2, fold: pleats(2, .07), thick: 4 });
    // Low-cell clay keeps the hands sculptural while keeping the cast quick to bake.
    const hand = (skin: string, x: number, y: number, z: number, size: number, open: boolean): void => {
      const lumps: Lump[] = [{ at: [x, y, z], r: [size * .43, size * .34, size * .27] }];
      for (let i = 0; i < (open ? 4 : 3); i++) {
        const sy = y + (i - 1.5) * size * .16, ex = x + size * (open ? .62 : .38), ey = sy + (open ? (i - 1.5) * 5 : size * .10);
        lumps.push({ at: [x + size * .2, sy, z + 4] as const, to: [ex, ey, z + 5] as const, r: [size * .105, size * .105, size * .105] as const, r2: size * .075 });
      }
      lumps.push({ at: [x - size * .16, y + size * .12, z + 3] as const, to: [x + size * (open ? .18 : -.05), y + size * .34, z + 5] as const, r: [size * .12, size * .12, size * .12] as const, r2: size * .07 });
      b.clay({ color: 0xc37d5b, near: 9, grain: .4 }, skin, lumps, { cell: 7, soft: 5 });
    };
    hand("handL", 302, 238, 105, 58, false);
    hand("handR", 480, 355, 145, 67, false);
    hand("openHand", 480, 355, 145, 82, true);
    b.stand({ openHand: { size: .01 }, coatRC: { size: [1.15, 1, 1] }, hemR: { size: [1.08, 1, 1] } });

    b.bone("staff", "handL", [302, 238, 112], { free: true });
    b.limbShape({ color: 0x9a5a2e, gloss: .12, near: .22, paint: 0 }, "staff", [[302, 760, 110, 9], [301, 500, 110, 10], [302, 238, 110, 9]], { around: 6, steps: 1, thick: 1 });
    b.cord({ color: 0xb0b4b5, gloss: .88, near: 9, paint: 0 }, "staff", 18, [302, 238, 112], [300, 170, 112], [300, 78, 112], [280, 30, 112], [250, 20, 112], [235, 45, 112], [245, 72, 112]);
    b.hoop({ color: 0xb1b3ae, gloss: .8, paint: 0 }, "staff", [302, 236, 114], 15, 4, [0, 90, 0]);

    b.bone("chain1", "handR", [475, 390, 150]);
    b.bone("chain2", "chain1", [450, 430, 148]);
    b.bone("chain3", "chain2", [470, 465, 145]);
    b.bone("book", "chain3", [485, 380, 140], { free: true });
    const iron = { color: 0x9da1a0, gloss: .75, near: .3 };
    b.links(iron, "chain1", 3, 9, 3, [475, 390, 154], [460, 420, 154]);
    b.links(iron, "chain2", 3, 9, 3, [460, 420, 154], [450, 450, 152]);
    b.links(iron, "chain3", 3, 9, 3, [450, 450, 152], [485, 380, 148]);
    b.box({ color: 0x7c2525, grain: .5, near: 9, gloss: .18 }, "book", [485, 380, 142], [92, 145, 24], [0, 0, -5], 8);
    b.box({ color: 0xd3b98c, grain: .4, near: 9 }, "book", [485, 380, 128], [78, 132, 8], [0, 0, -5], 4);
    b.cut({ color: 0xa64a38, near: 9 }, "book", [[442, 310, 156], [526, 300, 156], [530, 448, 156], [442, 458, 156]], 4);

    const reach = {
      hips: { to: [468, 470, 0] as const }, chest: { to: [500, 350, 12] as const }, head: { to: [535, 263, 54] as const },
      footL: { to: [250, 778, 18] as const, elbow: [240, 620, 0] as const }, footR: { to: [800, 778, 20] as const, elbow: [670, 620, 0] as const },
      handL: { to: [272, 382, 92] as const, elbow: [350, 340, 70] as const }, handR: { to: [490, 355, 132] as const, elbow: [570, 350, 82] as const },
      coatL: { move: [0, 12, 0] as const, size: [.9, 1, 1] as const }, coatR: { move: [30, 14, 0] as const }, coatLC: { move: [-5, 18, 0] as const }, coatRC: { move: [160, 20, 0] as const },
      chain1: { to: [470, 400, 150] as const }, chain2: { to: [470, 430, 150] as const }, chain3: { to: [480, 455, 145] as const },
      staff: { turn: [0, 0, 55] as const }, book: { to: [485, 380, 142] as const, turn: [0, 0, -4] as const },
    };
    const fling = {
      hips: { to: [470, 470, 0] as const }, chest: { to: [500, 355, 12] as const }, head: { to: [500, 270, 54] as const },
      footL: { to: [180, 778, 18] as const, elbow: [300, 625, 0] as const }, footR: { to: [700, 778, 20] as const, elbow: [620, 620, 0] as const },
      handL: { to: [300, 355, 92] as const, elbow: [345, 300, 70] as const }, handR: { to: [455, 438, 132] as const, elbow: [520, 370, 82] as const },
      book: { to: [55, 555, 142] as const, turn: [0, 0, -18] as const }, chain1: { to: [370, 430, 150] as const }, chain2: { to: [275, 470, 150] as const }, chain3: { to: [160, 520, 145] as const },
      coatL: { move: [-85, 18, 0] as const }, coatR: { move: [70, 10, 0] as const }, coatLC: { move: [-110, 20, 0] as const }, coatRC: { move: [110, 18, 0] as const },
      staff: { turn: [0, 0, 30] as const },
    };
    b.attack([1, reach, "attack1"]);
    b.attack([1, fling, "attack2"]);
    b.hit({
      hips: { to: [470, 445, 0] }, chest: { to: [500, 325, 15], turn: [-8, 0, -10] }, head: { to: [520, 205, 65], turn: [-18, 0, -8] },
      footL: { to: [110, 690, 20], elbow: [180, 610, 0] }, footR: { to: [535, 780, 20], elbow: [545, 620, 0] },
      handL: { to: [220, 340, 100], elbow: [300, 300, 75] }, handR: { to: [700, 395, 140], elbow: [615, 350, 90] }, openHand: { size: 1 },
      chain1: { to: [625, 405, 150] }, chain2: { to: [580, 430, 150] }, chain3: { to: [545, 435, 145] },
      coatL: { move: [-75, 4, 0] }, coatR: { move: [35, 5, 0] }, coatLC: { move: [-145, 8, 0], size: [1.08, 1, 1] }, coatRC: { move: [300, 8, 0] }, staff: { turn: [0, 0, 35] }, book: { to: [525, 410, 142], turn: [0, 0, -8] },
    });
    b.idle((time) => ({
      chest: { move: [Math.sin(time * 1.1) * 3, Math.sin(time * .8) * 2, 0] }, head: { move: [Math.sin(time * 1.7) * 3, Math.sin(time * 1.1) * 2, 0] },
      coatL: { turn: [0, 0, Math.sin(time * 1.1 - .5) * 2] }, coatR: { turn: [0, 0, Math.sin(time * 1.1 - .7) * 2] },
      hemL: { turn: [0, 0, Math.sin(time * .9 - 1) * 3] }, hemR: { turn: [0, 0, Math.sin(time * .9 - 1.2) * 3] },
    }));
  },
};
