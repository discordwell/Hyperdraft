// Dragging a card (SPEC §6.1 item 3, §6.3; ui/drag.ts): a drop lands on the target it is inside (the last drawn on
// top), else the nearest within the slop, else nowhere; the view says what a drop means, and one nothing takes
// springs back.

import { describe, expect, it } from "vitest";
import type { DropTarget } from "../src/ui/drag.ts";
import { DragStore, SLOP, dropUnder } from "../src/ui/drag.ts";

const T: readonly DropTarget[] = [
  { name: "bench:0", rect: { x: 100, y: 500, w: 120, h: 160 } },
  { name: "bench:1", rect: { x: 240, y: 500, w: 120, h: 160 } },
  { name: "foe", rect: { x: 700, y: 200, w: 200, h: 260 } },
  // Drawn last, over the first slot.
  { name: "discard", rect: { x: 180, y: 600, w: 60, h: 80 } },
];

describe("a drop", () => {
  it("lands on the target it is inside, the last drawn when two overlap", () => {
    expect(dropUnder(T, 150, 550)).toBe("bench:0");
    expect(dropUnder(T, 200, 650)).toBe("discard");
    expect(dropUnder(T, 800, 300)).toBe("foe");
  });

  it("lands on the nearest within the slop, and nowhere past it", () => {
    expect(dropUnder(T, 230, 520)).toBe("bench:0");
    expect(dropUnder(T, 235, 520)).toBe("bench:1");
    expect(dropUnder(T, 700 - SLOP + 1, 300)).toBe("foe");
    expect(dropUnder(T, 700 - SLOP - 1, 300)).toBeNull();
    expect(dropUnder([], 0, 0)).toBeNull();
  });

  it("springs a card back from where it was let go, and is gone once it lands", async () => {
    const d = new DragStore();
    d.springBack({ uid: 3, from: "hand", x: 400, y: 300, grab: { x: 20, y: 30 }, over: null });
    expect(d.getBack()).toMatchObject({ uid: 3, from: "hand", x: 380, y: 270 });
    await new Promise((r) => setTimeout(r, 260));
    expect(d.getBack()).toBeNull();
  });
});
