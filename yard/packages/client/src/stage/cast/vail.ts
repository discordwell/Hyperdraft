import type { Person } from "./kit.ts";

export const vail: Person = {
  frame: { anchor: 310, baseline: 873, top: 4, canvas: [610, 877] },
  build(b) {
    b.bone("hips", null, [310, 438, 0]);
    b.ball({ color: 0x888888 }, "hips", [310, 438, 0], [80, 434, 60]);
  },
};
