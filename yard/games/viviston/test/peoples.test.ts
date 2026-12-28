import { expect, test } from "vitest";
import { peopleOf } from "../client/peoples.ts";
import { KINDS } from "../content/foes.ts";
import { book } from "../content/index.ts";
import { GROUPS } from "../content/groups.ts";
import { ACTS, GROWN, TAKEN } from "../story/names.ts";
import { BOSSES_TOLD, HARD_TOLD, SHIPS_TOLD } from "../story/ships-told.ts";

test("every ship there is belongs to one of the three peoples", () => {
  expect(Object.keys(KINDS).filter((id) => peopleOf(id) === null)).toEqual([]);
  expect(Object.values(GROUPS).flatMap((g) => g.foes).filter((id) => peopleOf(id) === null)).toEqual([]);
});

// "Shields don't actually change gameplay they just explain why TF spaceships are fighting with hands" (the owner, 2026-12-23).
test("nothing in what a part, a person or a ship does names a shield", () => {
  const says = [KINDS, book.cards, book.people, ...[SHIPS_TOLD, HARD_TOLD, BOSSES_TOLD].map((all) => Object.values(all).map((s) => ({ does: s.does, half: "half" in s ? s.half : "" }))), GROWN, TAKEN, ACTS].map((x) => JSON.stringify(x, (key, v: unknown) => (key === "job" || key === "looks" || key === "pic" ? undefined : v)));
  for (const all of says) expect(all.match(/[^"]*shield[^"]*/gi) ?? []).toEqual([]);
});
