import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { peopleOf } from "../client/peoples.ts";
import { whose } from "../client/whose.ts";
import { KINDS } from "../content/foes.ts";
import { GROUPS } from "../content/groups.ts";

test("every ship there is belongs to one of the three peoples", () => {
  expect(Object.keys(KINDS).filter((id) => peopleOf(id) === null)).toEqual([]);
  expect(Object.values(GROUPS).flatMap((g) => g.foes).filter((id) => peopleOf(id) === null)).toEqual([]);
});

/** The table of the ships in WORLD.md, by kind. */
const TABLE = readFileSync(new URL("../WORLD.md", import.meta.url), "utf8").split("\n").flatMap((l): [string, string][] => {
  const [, id = "", , who = ""] = l.split("|").map((x) => x.trim());
  if (!["Melk", "Bitaxi", "Court"].includes(who)) return [];
  const ids = id === "turretA to turretD" ? ["turretA", "turretB", "turretC", "turretD"] : [id];
  return ids.map((x) => [x, who.toLowerCase()]);
});
test("whose a ship is, is what the world's table says", () => {
  expect(TABLE.length).toBeGreaterThan(40);
  expect(TABLE.map(([id]) => [id, peopleOf(id)])).toEqual(TABLE);
});
test("a part says whose it was, but in a wreck, which may have it off anybody, only that it is taken", () => {
  expect([whose("kettleLid"), whose("kettleLid", true), whose("palm"), whose("palm", true)]).toEqual(["off the Court", "taken", "ours", "ours"]);
});
