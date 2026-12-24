// What stands on a block, or beside the row, is drawn as what it does (2026-12-24, as asked): of all the cards on offer only the
// plain Cairn is three stones with a light on them, and in black alone no two things have one outline.

import { describe, expect, it } from "vitest";
import { game } from "../../content/index.ts";
import { cardData } from "../../mechanics/course/data.ts";
import { construction } from "../skin/equipment.ts";
import { STAND_LOOKS } from "../skin/stands.ts";
import { lookOfData } from "../table.tsx";

const offered = Object.values(game.content.cards).filter((c) => !(game.content.notOffered ?? []).includes(c.id));
const standing = offered.flatMap((c) => {
  const data = cardData(game, c.id);
  return data !== null && (data.kind === "stands" || data.kind === "spike") ? [{ name: c.name, look: lookOfData(data), wall: data.wall !== undefined }] : [];
});

/** Which cells of a picture `side` cells across its outline fills, stood on its foot as the page stands it. */
function outline(look: (typeof standing)[number]["look"], side: number): readonly boolean[] {
  const r = construction(look), k = Math.max(r.w, r.h) / side, left = (side - r.w / k) / 2;
  return Array.from({ length: side * side }, (_, i) => {
    const x = Math.floor(((i % side) - left + 0.5) * k), y = Math.floor(r.h - (side - Math.floor(i / side) - 0.5) * k);
    return x >= 0 && x < r.w && y >= 0 && y < r.h && r.pixels[y * r.w + x] !== "";
  });
}

describe("what stands is drawn as what it does", () => {
  it("only the plain Cairn is the three stones", () => {
    expect(standing.filter((x) => x.look === "stands").map((x) => x.name)).toEqual(["Cairn"]);
  });

  it("two cards share a drawing only where both are walls or both are lights", () => {
    const drawn = standing.filter((x) => !x.wall && x.look !== "lamp");
    expect([...new Set(drawn.map((x) => x.look))].map((look) => drawn.filter((x) => x.look === look).map((x) => x.name)).filter((names) => names.length > 1)).toEqual([]);
  });

  // On a phone at 844 by 390 the column beside the row shows a thing about 28 points wide.
  it("no two outlines are one at the size of the column beside the row on a phone", () => {
    const all = STAND_LOOKS.map((look) => ({ look, at: outline(look, 28) }));
    const near = all.flatMap((a, i) => all.slice(i + 1).flatMap((b) => {
      const both = a.at.filter((v, k) => v && b.at[k]).length, either = a.at.filter((v, k) => v || b.at[k]).length;
      return both / either > 0.88 ? [`${a.look} and ${b.look}: ${(both / either).toFixed(2)}`] : [];
    }));
    expect(near).toEqual([]);
  });
});
