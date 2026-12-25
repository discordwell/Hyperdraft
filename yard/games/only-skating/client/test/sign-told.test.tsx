// A small sign under RIDE ON is said in words the first time it stands there, and once (sign-told.tsx).
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/sign-told.test.tsx

import { expect, it } from "vitest";
import type { BillPart } from "../bill.ts";
import { toTell, toldLine } from "../sign-told.tsx";

const FALLS: BillPart = { why: "falls", n: 4 }, CLOSES: BillPart = { why: "closes", n: 2 }, ENERGY: BillPart = { why: "energy", n: 2, usual: 3 };

it("tells of one sign at a time, the fall for want of Grip first, and of none twice", () => {
  const known: string[] = [], all = [CLOSES, FALLS, ENERGY], next = (parts: readonly BillPart[], noGrip = true) => toTell(parts, noGrip, (w) => known.includes(w));
  expect(next([])).toBeNull();
  expect(next(all)).toBe("falls");
  // Whoever has some, or is held, falls for another reason than having none.
  expect(next(all, false)).toBe("closes");
  known.push("falls");
  expect(next(all)).toBe("closes");
  known.push("closes");
  // The fall has told of the energy it takes; what else takes some is told of by itself.
  expect(next(all)).toBeNull();
  expect(next([ENERGY])).toBe("energy");
});

it("a fall says what it is for and all it costs, by the numbers of the bill", () => {
  expect(toldLine("falls", [CLOSES, FALLS, ENERGY])).toBe("With no Grip, a hit while you ride throws you off: 4 health and an energy. Hand tricks give Grip.");
  expect(toldLine("falls", [{ why: "falls", n: 0 }, { why: "energy", n: 1, usual: 3 }])).toBe("With no Grip, a hit while you ride throws you off: 2 energy. Hand tricks give Grip.");
});
