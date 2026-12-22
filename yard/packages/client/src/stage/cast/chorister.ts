import { pleats, type Person } from "./kit.ts";

const white = 0xe7dcc2, green = 0x6b9677, plum = 0x653b52, gold = 0xc99545;
const skin = 0xc88486, hair = 0x633b3e, cuff = 0x6f9b7d;

export const chorister: Person = {
  frame: { anchor: 299, baseline: 829, top: 39, canvas: [618, 833] },
  build(b) {
    // The rib cage, neck, and head carry the cloth while the hips carry the long cassock.
    b.bone("hips", null, [300, 555, 0]);
    b.bone("chest", "hips", [302, 285, 0]);
    b.bone("neck", "chest", [304, 191, 22]);
    b.bone("head", "neck", [304, 122, 32]);
    b.bone("book", "chest", [210, 232, 118], { free: true });
    b.bone("skirtL", "hips", [220, 610, -2], { loose: true });
    b.bone("skirtR", "hips", [380, 610, -2], { loose: true });
    b.bone("hemL", "skirtL", [175, 700, 0], { loose: true });
    b.bone("hemR", "skirtR", [425, 700, 0], { loose: true });
    b.bone("idleSleeveL", "chest", [260, 220, 31]);
    b.bone("idleSleeveR", "chest", [348, 220, 32]);
    b.bone("atkSleeveL", null, [0, 0, 0]); b.bone("atkSleeveR", null, [0, 0, 0]);
    b.bone("contactSleeveL", null, [0, 0, 0]); b.bone("contactSleeveR", null, [0, 0, 0]);
    b.bone("hitSleeveL", null, [0, 0, 0]); b.bone("hitSleeveR", null, [0, 0, 0]);

    // Arms are deliberately bent in the idle frame so the book and cuffs have a solid rest pose.
    b.limb(["armL", "foreL", "handL"], "chest", [[260, 220, 34], [177, 314, 66], [176, 246, 116]], { follow: "chest" });
    b.limb(["armR", "foreR", "handR"], "chest", [[348, 220, 35], [390, 306, 68], [278, 239, 124]], { follow: "chest" });

    // Green cassock, visible below the surplice.
    const cloth = (x: number, y: number): readonly [string, number][] => y > 520 ? [[x < 299 ? "skirtL" : "skirtR", 0.72], ["hips", 0.28]] : y > 330 ? [["hips", 0.42], ["chest", 0.58]] : [["chest", 1]];
    b.loft({ color: green, near: 9, grain: 1 }, cloth, [
      { at: [300, 486, -4], rx: 72, rz: 52, square: 2.5 },
      { at: [299, 590, -2], rx: 103, rz: 66, square: 2.2 },
      { at: [300, 720, -1], rx: 128, rz: 72, square: 2 },
      { at: [300, 822, 0], rx: 132, rz: 70, square: 2 },
    ], { around: 16, steps: 2, fold: pleats(8, 0.075, 0.08, 1, 1.35, 0.3) });

    // The surplice is one deep pleated loft. A second, slightly forward hem gives the cloth weight.
    b.loft({ color: white, near: 9, grain: 1 }, cloth, [
      { at: [304, 187, 24], rx: 47, rz: 42, square: 2.2 },
      { at: [303, 232, 25], rx: 75, rz: 55, square: 2.1 },
      { at: [300, 350, 24], rx: 81, rz: 62, square: 2.1 },
      { at: [299, 515, 21], rx: 102, rz: 71, square: 2 },
      { at: [298, 680, 18], rx: 142, rz: 72, square: 2 },
    ], { around: 16, steps: 2, fold: pleats(9, 0.10, 0.05, 1, 1.55, 0.2), thick: 4 });
    b.loft({ color: white, near: 9, grain: 1 }, cloth, [
      { at: [299, 645, 28], rx: 124, rz: 62 },
      { at: [298, 690, 26], rx: 146, rz: 64 },
    ], { around: 14, steps: 1, fold: pleats(8, 0.08, 0, 1, 1.5, 0.5), thick: 3 });

    // Green collar and cuffs peek from the white cloth.
    b.loft({ color: cuff, near: 0.38 }, "neck", [
      { at: [304, 174, 42], rx: 28, rz: 23 }, { at: [304, 201, 37], rx: 30, rz: 23 },
    ], { around: 8, steps: 1 });
    b.limbShape({ color: cuff, near: 0.38 }, { chain: ["armL", "foreL", "handL"] }, [[177, 314, 73, 21], [176, 264, 86, 19], [176, 246, 110, 16]], { around: 10, steps: 1 });
    b.limbShape({ color: cuff, near: 0.38 }, { chain: ["armR", "foreR", "handR"] }, [[389, 306, 75, 22], [350, 260, 89, 19], [278, 239, 114, 16]], { around: 10, steps: 1 });

    // Bell sleeves hang from the shoulders and are loose so they lag on the attack and hit.
    b.limbShape({ color: white, near: 0.48, grain: 1 }, "idleSleeveL", [
      [260, 220, 31, 43, 1], [214, 252, 38, 47, 1], [177, 314, 51, 43, 0.95], [169, 393, 45, 37, 0.9], [176, 447, 34, 28, 0.9],
    ], { around: 14, steps: 2, fold: pleats(5, 0.08, 0, 1, 1.3, 0.3), thick: 3 });
    b.limbShape({ color: white, near: 0.48, grain: 1 }, "idleSleeveR", [
      [348, 220, 32, 44, 1], [374, 255, 39, 49, 1], [390, 306, 52, 43, 0.95], [378, 366, 47, 38, 0.9], [334, 420, 34, 28, 0.9],
    ], { around: 14, steps: 2, fold: pleats(5, 0.08, 0, 1, 1.3, 1.1), thick: 3 });

    // Alternate sleeve cones are hidden at rest and take over for the three painted gestures.
    const sleeve = (bone: string, way: readonly (readonly [number, number, number, number, number?])[]): void =>
      b.limbShape({ color: white, near: 0.48, grain: 1 }, bone, way, { around: 10, steps: 1, fold: pleats(4, 0.06) });
    sleeve("atkSleeveL", [[274, 218, 31, 41], [236, 258, 38, 49], [248, 319, 42, 45], [315, 348, 39, 34], [368, 220, 34, 23]]);
    sleeve("atkSleeveR", [[348, 219, 32, 42], [393, 236, 39, 48], [447, 258, 44, 42], [471, 224, 39, 32], [466, 155, 29, 21]]);
    sleeve("contactSleeveL", [[286, 225, 31, 42], [242, 254, 39, 49], [187, 295, 46, 43], [171, 375, 42, 34], [189, 439, 30, 24]]);
    sleeve("contactSleeveR", [[350, 226, 34, 43], [304, 253, 42, 47], [252, 288, 43, 42], [205, 316, 37, 32], [185, 350, 27, 22]]);
    sleeve("hitSleeveL", [[260, 223, 31, 42], [218, 267, 40, 49], [180, 330, 45, 41], [174, 399, 38, 31], [190, 450, 27, 21]]);
    sleeve("hitSleeveR", [[350, 225, 34, 44], [405, 252, 45, 50], [468, 292, 52, 47], [512, 295, 27, 21]]);
    b.sheet({ color: white, near: 9, grain: 1 }, "hitSleeveR", (u, v) => {
      const y = 230 + v * 205, cx = 384 + v * 62 + Math.sin(v * Math.PI) * 18, w = 72 - v * 24;
      return [cx + (u - 0.5) * w * 2, y, 39 + Math.sin(u * Math.PI) * 5];
    }, 7, 5, 2);

    // A gaunt, lifted face. The broad clay is plain-sculpted, while near=9 lets the painted expression through.
    b.limbShape({ color: skin, near: 0.65 }, "neck", [[304, 150, 38, 18], [304, 181, 35, 19], [304, 198, 36, 20]], { around: 10, steps: 1 });
    b.clay({ color: skin, near: 9, grain: 0.8 }, "head", [
      { at: [307, 88, 56], r: [37, 46, 34] }, { at: [296, 124, 69], r: [30, 38, 30] },
      { at: [278, 112, 80], to: [268, 116, 83], r: 10, r2: 5 }, { at: [290, 145, 73], r: [22, 19, 25] },
    ], { cell: 3.5, soft: 5 });
    b.clay({ color: hair, near: 0.24, grain: 0.5 }, "head", [
      { at: [318, 73, 47], r: [31, 22, 29] }, { at: [343, 91, 45], r: [19, 38, 24] },
      { at: [292, 66, 51], r: [22, 12, 18] },
    ], { cell: 3.5, soft: 4 });
    b.limbShape({ color: hair, near: 0.24 }, "head", [[286, 69, 54, 8], [307, 53, 49, 7], [337, 67, 46, 8]], { around: 6, steps: 1 });

    // Hands sit over the book in the idle image and follow their articulated wrists in every pose.
    b.clay({ color: skin, near: 9 }, "handL", [
      { at: [176, 246, 124], r: [18, 14, 9] }, { at: [188, 239, 130], to: [205, 220, 132], r: 6, r2: 4 },
      { at: [184, 243, 132], to: [200, 227, 134], r: 5, r2: 3 }, { at: [181, 248, 134], to: [195, 235, 135], r: 5, r2: 3 },
      { at: [174, 251, 132], to: [185, 241, 134], r: 5, r2: 3 }, { at: [177, 247, 136], to: [165, 233, 139], r: 5, r2: 3 },
    ], { cell: 3.5, soft: 3 });
    b.clay({ color: skin, near: 9 }, "handR", [
      { at: [278, 239, 130], r: [19, 14, 9] }, { at: [267, 232, 136], to: [250, 214, 139], r: 6, r2: 4 },
      { at: [270, 238, 138], to: [252, 221, 140], r: 5, r2: 3 }, { at: [273, 243, 139], to: [258, 230, 141], r: 5, r2: 3 },
      { at: [279, 245, 138], to: [267, 237, 140], r: 5, r2: 3 }, { at: [274, 235, 141], to: [287, 220, 143], r: 5, r2: 3 },
    ], { cell: 3.5, soft: 3 });

    // The hymnal is its own free object. The raised open form and the forward closed form swap cleanly.
    b.stand({ open: { size: 1 }, closed: { size: 0.01 }, atkSleeveL: { size: 0.01 }, atkSleeveR: { size: 0.01 }, contactSleeveL: { size: 0.01 }, contactSleeveR: { size: 0.01 }, hitSleeveL: { size: 0.01 }, hitSleeveR: { size: 0.01 } });
    b.bone("open", "book", [210, 232, 118]);
    b.bone("closed", "book", [210, 232, 118]);
    b.box({ color: plum, near: 0.34, gloss: 0.16 }, "open", [171, 231, 127], [58, 91, 16], [0, 0, -9], 5);
    b.box({ color: plum, near: 0.34, gloss: 0.16 }, "open", [242, 222, 128], [83, 103, 16], [0, 0, 12], 5);
    b.box({ color: gold, near: 0.35, gloss: 0.1 }, "open", [176, 185, 135], [50, 10, 7], [0, 0, -9], 2);
    b.box({ color: gold, near: 0.35, gloss: 0.1 }, "open", [245, 176, 136], [67, 10, 7], [0, 0, 12], 2);
    b.box({ color: plum, near: 0.34, gloss: 0.16 }, "closed", [208, 231, 130], [105, 124, 20], [0, 0, 4], 5);

    // The raised heave, the forward strike, and the recoil each have their painted joints.
    b.attack(
      [.65, {
        book: { to: [405, 106, 145], turn: [-8, 0, 25] },
        open: { size: 1 }, closed: { size: 0.01 },
        idleSleeveL: { size: 0.01 }, idleSleeveR: { size: 0.01 }, atkSleeveL: { size: 1 }, atkSleeveR: { size: 1 },
        contactSleeveL: { size: 0.01 }, contactSleeveR: { size: 0.01 }, hitSleeveL: { size: 0.01 }, hitSleeveR: { size: 0.01 },
        head: { to: [278, 165, 34] }, skirtL: { to: [180, 605, -2] }, skirtR: { to: [420, 605, -2] }, hemL: { to: [80, 690, 18] }, hemR: { to: [510, 690, 18] },
        handL: { to: [392, 117, 157], elbow: [345, 170, 90] },
        handR: { to: [433, 94, 157], elbow: [395, 165, 90] },
        chest: { turn: [0, -16, -10] },
      }, "attack"],
      [1, {
        book: { to: [116, 286, 154], turn: [0, 0, -18] },
        open: { size: 0.01 }, closed: { size: 1 },
        idleSleeveL: { size: 0.01 }, idleSleeveR: { size: 0.01 }, atkSleeveL: { size: 0.01 }, atkSleeveR: { size: 0.01 },
        contactSleeveL: { size: 1 }, contactSleeveR: { size: 1 }, hitSleeveL: { size: 0.01 }, hitSleeveR: { size: 0.01 },
        head: { to: [270, 185, 34] }, skirtL: { to: [178, 610, -2] }, skirtR: { to: [430, 610, -2] }, hemL: { to: [105, 695, 18] }, hemR: { to: [500, 695, 18] },
        handL: { to: [130, 287, 173], elbow: [236, 235, 92] },
        handR: { to: [131, 303, 175], elbow: [307, 250, 98] },
        chest: { turn: [4, -25, -15] },
      }, "contact"],
    );
    b.hit({
      book: { to: [245, 217, 139], turn: [10, 0, 14] }, closed: { size: 1 }, open: { size: 0.01 },
      idleSleeveL: { size: 0.01 }, idleSleeveR: { size: 0.01 }, atkSleeveL: { size: 0.01 }, atkSleeveR: { size: 0.01 },
      contactSleeveL: { size: 0.01 }, contactSleeveR: { size: 0.01 }, hitSleeveL: { size: 1 }, hitSleeveR: { size: 1 },
      head: { to: [445, 165, 34] }, skirtL: { to: [185, 610, -2] }, skirtR: { to: [430, 610, -2] }, hemL: { to: [130, 690, 18] }, hemR: { to: [490, 700, 18] },
      handL: { to: [395, 305, 145], elbow: [418, 210, 80] },
      handR: { to: [244, 216, 153], elbow: [340, 201, 93] },
      chest: { turn: [-8, 18, 19] }, hips: { turn: [0, 0, 10] },
    }, "hit");

    // A small breath and lifted chin make the standing singer recognisable before any attack begins.
    b.idle((time) => {
      const slow = Math.sin(time * 1.7) * 0.5 + Math.sin(time * 0.83) * 0.18;
      return { chest: { move: [0, slow * 2.2, 0], turn: [slow * 0.7, 0, 0] }, head: { move: [0, -slow * 1.8, 0], turn: [slow * 1.5, 0, 0] }, book: { move: [0, slow * 2.5, 0] } };
    });
  },
};
