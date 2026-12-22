import type { Person } from "./kit.ts";

export const ragman: Person = {
  frame: { anchor: 467, baseline: 794, top: 4, canvas: [943, 798] },
  build(b) {
    b.bone("hips", null, [467, 399, 0]);
    b.ball({ color: 0x888888 }, "hips", [467, 399, 0], [80, 395, 60]);
  },
};
