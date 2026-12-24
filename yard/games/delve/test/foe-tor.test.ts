// The Great Tor's answer to a row that stands (2026-12-23, as asked: "his Hail falls past walls ... Guard must still meet it").

import { describe, expect, it } from "vitest";
import { game } from "../content/index.ts";
import { courseIn } from "./helpers/course-fixture.ts";
import type { Row } from "./helpers/foe-fight.ts";
import { asShown, foeFight } from "./helpers/foe-fight.ts";

const WALL = { stands: { kind: "wall", health: 90 } } as const;
const turn = (move: string, row: Row) => {
  const t = asShown(foeFight([{ key: "tor", move }], row, { hard: true, meadow: true }));
  return { lost: t.lost, wall: courseIn(t.next, game).built[0]?.health };
};

describe("the Great Tor", () => {
  it("hails past her walls, twice for 11, and only her Guard meets it", () => {
    const bare = turn("Hail", [WALL]), braced = turn("Hail", [WALL, "brace"]);
    expect([bare.lost, bare.wall]).toEqual([22, turn("Gather", [WALL]).wall]);
    // The wall is of no use to her: with the same Guard she loses the same without it.
    expect(braced.lost).toBeLessThan(22);
    expect(braced.lost).toBe(turn("Hail", [null, "brace"]).lost);
  });

  it("strikes her walls with all else he does", () => {
    expect([turn("Slam", [WALL]).lost, turn("Batter", [WALL]).lost]).toEqual([0, 0]);
  });
});
