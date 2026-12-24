// Loy was gone from the leaf for the first blow of the fight, while the picture of it was unpacked (2026-12-24).
import { describe, expect, it } from "vitest";
import type { Look } from "../stage/company.ts";
import { keepsUp } from "../stage/keeps.ts";

const look = (who: string, pic: string): Look => ({ who, pic }) as unknown as Look;

describe("a pose whose picture is not here yet", () => {
  it("leaves who stands there in the picture before it, till it is", () => {
    const here = new Set(["foe/loy-you/rest"]), keeps = keepsUp((pic) => here.has(pic));
    const drawn = (pic: string): string => keeps([look("e1", pic)])[0]!.pic;
    expect(drawn("foe/loy-you/rest")).toBe("foe/loy-you/rest");
    expect(drawn("foe/loy-you/cut")).toBe("foe/loy-you/rest");
    here.add("foe/loy-you/cut");
    expect(drawn("foe/loy-you/cut")).toBe("foe/loy-you/cut");
  });
  it("puts nobody there who has not been drawn", () => {
    expect(keepsUp((pic) => pic === "foe/ked/rest")([look("e1", "foe/ked/rest"), look("e2", "foe/widow/rest")]).map((l) => l.pic)).toEqual(["foe/ked/rest", "foe/widow/rest"]);
  });
});
