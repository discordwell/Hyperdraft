// Victor the bear stood in his fight as a drawn bear in a coat though his own body was in the game (12-22): a beast nobody
// painted is like keeps a shape of the cast's only until he has a body himself.
import { describe, expect, it, vi } from "vitest";

vi.hoisted(() => Object.assign(globalThis, { __BODIES__: ["char.sewer_rat.idle", "char.victor.idle"] }));
import { keepsShape } from "../../src/stage/noir-cast.ts";

describe("a beast among the cast", () => {
  it("stands in his own body once there is one, and keeps his shape till then", () => {
    expect(keepsShape("victor")).toBe(false);
    expect(keepsShape("duchess")).toBe(true);
  });
});
