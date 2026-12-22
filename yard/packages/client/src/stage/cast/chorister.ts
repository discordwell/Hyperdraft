import type { Person } from "./kit.ts";

export const chorister: Person = {
  frame: { anchor: 299, baseline: 829, top: 39, canvas: [618, 833] },
  build(b) {
    b.bone("hips", null, [299, 434, 0]);
    b.ball({ color: 0x888888 }, "hips", [299, 434, 0], [80, 395, 60]);
  },
};
