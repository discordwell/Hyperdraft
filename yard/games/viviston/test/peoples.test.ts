import { expect, test } from "vitest";
import { peopleOf } from "../client/peoples.ts";
import { KINDS } from "../content/foes.ts";

test("every ship there is belongs to one of the three peoples", () => {
  expect(Object.keys(KINDS).filter((id) => peopleOf(id) === null)).toEqual([]);
});
