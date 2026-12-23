import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { met, people } from "../client/sound/whose.ts";
import { KINDS } from "../content/foes.ts";
import { GROUPS } from "../content/groups.ts";

/** The table of the ships in WORLD.md, by kind. */
const TABLE = readFileSync(new URL("../WORLD.md", import.meta.url), "utf8").split("\n").flatMap((l): [string, string][] => {
  const [, id = "", , who = ""] = l.split("|").map((x) => x.trim());
  if (!["Melk", "Bitaxi", "Court"].includes(who)) return [];
  const ids = id === "turretA to turretD" ? ["turretA", "turretB", "turretC", "turretD"] : [id];
  return ids.map((x) => [x, who.toLowerCase()]);
});

test("whose a ship is, is what the world's table says", () => {
  expect(TABLE.length).toBeGreaterThan(40);
  expect(TABLE.map(([id]) => [id, people(id)])).toEqual(TABLE);
});
test("every ship one can meet is somebody's, and so is every group", () => {
  expect(Object.keys(KINDS).filter((id) => people(id) === undefined)).toEqual([]);
  expect(Object.keys(GROUPS).filter((g) => !["melk", "bitaxi", "court"].includes(met(g)))).toEqual([]);
});
