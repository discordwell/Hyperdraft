// The art table (game.ts `ArtTable`; art/resolve.ts): a key with a picture draws it; a key with none draws its stand-in,
// the same drawing for a key every time and another for another key, so nothing is ever blank.

import { describe, expect, it } from "vitest";
import type { ArtTable } from "../src/game.ts";
import { resolveArt } from "../src/art/resolve.ts";

const table: ArtTable = {
  picture: (key) => (key === "card/real" ? "art/card-real.png" : null),
  figure: () => null,
  standIn: (key) => (size) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size.w}" height="${size.h}"><text>${key}</text></svg>`,
};

describe("the art table", () => {
  it("draws a key's own picture when it has one", () => {
    expect(resolveArt(table, "card/real", { w: 100, h: 50 })).toEqual({ key: "card/real", status: "real", url: "art/card-real.png" });
  });

  it("draws a stand-in for a key with none, the same every time, another for another key", () => {
    const a = resolveArt(table, "card/a", { w: 100, h: 50 });
    expect(a.status).toBe("drawn");
    expect(a.url.startsWith("data:image/svg+xml")).toBe(true);
    expect(resolveArt(table, "card/a", { w: 100, h: 50 }).url).toBe(a.url);
    expect(resolveArt(table, "card/b", { w: 100, h: 50 }).url).not.toBe(a.url);
  });
});
