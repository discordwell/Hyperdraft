import type { Person } from "./kit.ts";

export const bigSal: Person = {
  frame: { anchor: 408, baseline: 953, top: 4, canvas: [884, 957] },
  build(b) {
    b.bone("hips", null, [400, 520, 0]);
    b.bone("chest", "hips", [390, 380, 0]);
    b.bone("head", "chest", [430, 140, 0]);
    b.limb(["armL", "foreL", "handL"], "chest", [[300, 230, 30], [230, 350, 40], [255, 315, 120]], { follow: "chest" });
    b.loft({ color: 0x7a1424 }, { chain: ["hips", "chest"] }, [
      { at: [420, 170, 0], rx: 70, rz: 60 }, { at: [400, 250, 0], rx: 130, rz: 100 }, { at: [390, 400, 10], rx: 150, rz: 140 }, { at: [390, 520, 0], rx: 140, rz: 120 }], { fold: undefined as never });
    b.clay({ color: 0xc98058 }, "head", [{ at: [415, 90, 0], r: [48, 58, 52] }, { at: [385, 95, 35], r: 14 }, { at: [405, 130, 10], r: [46, 28, 42] }]);
    b.hand({ color: 0xc98058 }, "handL", { at: [235, 340, 120], toward: [265, 290, 130], palm: [0.3, 0, -1], thumb: [0.2, -1, 0.2], size: 90, curl: 0.8 });
    b.limbShape({ color: 0x7a1424 }, { chain: ["armL", "foreL", "handL"] }, [[300, 230, 30, 50], [230, 350, 40, 45], [240, 335, 118, 30]]);
    b.attack([1, { handL: { to: [160, 300, 200], elbow: [220, 400, 100] }, chest: { turn: [10, -20, 10] } }, "attack"]);
    b.hit({ chest: { turn: [-10, 10, -20] } });
  },
};
