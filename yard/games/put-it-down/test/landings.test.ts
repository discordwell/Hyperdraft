// The house changes as one climbs: which painted landing a fight stands before, and what stands in for one that is not painted yet.

import { expect, test } from "vitest";
import { TO_AN_ACT } from "../content/says.ts";
import { LANDINGS, landingOf } from "../fight/landings.ts";

const all = (): boolean => true;
const on = (floor: number, kind = "fight", painted: (key: string) => boolean = all): string => landingOf({ floor, kind }, painted);

test("low on the first four floors, the middle one to the eighth, high over it, and one of their own where they are all of one mind", () => {
  expect(Array.from({ length: 12 }, (_, i) => on(i + 1))).toEqual([...Array(4).fill("bg/fight/low"), ...Array(4).fill("bg/fight"), ...Array(4).fill("bg/fight/high")]);
  expect(on(5, "hard")).toBe("bg/fight/whole");
  expect(on(11, "hard")).toBe("bg/fight/whole");
  // A fight behind a question mark stands before the landing of its floor.
  expect(on(10, "unknown")).toBe("bg/fight/high");
});

test("the lift keeps the picture its cabin is cut from", () => {
  expect(on(TO_AN_ACT, "boss")).toBe(LANDINGS.middle.key);
});

test("while a picture is not painted the middle one stands there", () => {
  const only = (key: string): boolean => key === LANDINGS.middle.key;
  for (const [floor, kind] of [[1, "fight"], [6, "hard"], [12, "fight"], [13, "boss"]] as const) expect(on(floor, kind, only)).toBe("bg/fight");
});
