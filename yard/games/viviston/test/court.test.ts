// The ships of the Court (look/court.ts): what a row says has to fit together, for nothing on the page says so when it does not.
import { expect, test } from "vitest";
import { COURT } from "../look/court.ts";
import { lasts, onWay, placeOf, type Stone } from "../look/stone.ts";

const all = Object.entries(COURT).map(([kind, s]) => [kind, s.made as Stone] as const);

test.each(all)("%s: every piece has a light, or none, for each of its places, and comes to them", (_kind, { pieces, lights }) => {
  for (const it of pieces) {
    expect(it.puts).toHaveLength(it.goes.length);
    for (const j of it.puts) if (j !== null) expect(lights[j]).toBeDefined();
    if (it.into !== undefined) for (const [i, [x]] of it.into.entries()) if (i > 0) expect(x).toBeGreaterThan(it.into[i - 1]![0]);
    for (const [k] of it.goes.entries()) {
      const way = { from: placeOf(it, 0), to: placeOf(it, k + 1), t: 5 };
      expect(onWay(way, 5).map((v) => v + 0)).toEqual([0, 0]);
      expect(onWay(way, 5.01 + lasts(way))).toEqual(it.goes[k]);
    }
  }
});

test.each(all)("%s: a piece that shuts a light covers all of it, and one that goes into a hollow is out of sight where the light is", (_kind, { pieces, lights }) => {
  for (const { cut: [x, y, w, h], goes, puts, into, wipes } of pieces) for (const [k, j] of puts.entries()) {
    if (j === null || wipes === true) continue; const [a, b, c, d] = lights[j]!, [dx, dy] = goes[k]!;
    if (into !== undefined) { expect(y + h + dy).toBeGreaterThan(b + d); continue; }
    expect([x + dx <= a + 4, y + dy <= b + 4, x + w + dx >= a + c - 4, y + h + dy >= b + d - 4]).toEqual([true, true, true, true]);
  }
});
