// He who goes by what the page shows (players/fights.ts) does not let the piano fall while he can keep it: he once thought that better than numbers of more
// than 1000 over all their heads together, and every count of newcomers was too low by it.

import { expect, test } from "vitest";
import { door } from "../fight/door.ts";
import { dice, newcomer } from "../players/fights.ts";
import { act, landing } from "./landing.ts";

test("a newcomer keeps the piano up, however much they still want", () => {
  const f = landing([7, 7], [["night", 1, 900], ["keeper", 7, 900], ["aunt", 2, 900]], [], [2, 2]);
  expect(door.forecast(act(f, "lift:1=1")).down).not.toBeNull();
  for (let seed = 1; seed <= 5; seed++) expect(door.forecast(newcomer(dice(seed))(f).reduce((g, a) => door.step(g, a).state, f)).down).toBeNull();
});
