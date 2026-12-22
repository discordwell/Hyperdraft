import { expect, test } from "vitest";
import type { Hull } from "../client/fight/hulls-types.ts";
import { inOrder } from "../ship-painted/hulls.ts";

test("the last ship stays behind its windows while a hand is held over it", () => {
  const hull = (id: string, kind: string): Hull => ({ id, kind, wreck: false }) as Hull, drawn = (...h: Hull[]): string => inOrder(h).map((x) => x.id).join(" ");
  expect(drawn(hull("f2", "station"), hull("f3", "station"), hull("f1", "everythingInItsPlace"))).toBe("f1 f2 f3");
  expect(drawn(hull("f1", "picket"), hull("f2", "greaser"))).toBe("f1 f2");
});
