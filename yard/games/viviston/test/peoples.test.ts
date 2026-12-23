import { expect, test } from "vitest";
import { peopleOf } from "../client/peoples.ts";
import { whose } from "../client/whose.ts";
import { KINDS } from "../content/foes.ts";

test("every ship there is belongs to one of the three peoples", () => {
  expect(Object.keys(KINDS).filter((id) => peopleOf(id) === null)).toEqual([]);
});
test("a part says whose it was, but in a wreck, which may have it off anybody, only that it is taken", () => {
  expect([whose("kettleLid"), whose("kettleLid", true), whose("palm"), whose("palm", true)]).toEqual(["off the Court", "taken", "ours", "ours"]);
});
