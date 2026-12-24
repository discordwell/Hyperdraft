import { existsSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { peopleOf, standIn } from "../client/peoples.ts";
import { whose } from "../client/whose.ts";
import { KINDS } from "../content/foes.ts";
import { book } from "../content/index.ts";
import { GROUPS } from "../content/groups.ts";
import { ACTS, GROWN, TAKEN } from "../story/names.ts";
import { BOSSES_TOLD, HARD_TOLD, SHIPS_TOLD } from "../story/ships-told.ts";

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
// "Shields don't actually change gameplay they just explain why TF spaceships are fighting with hands" (the owner, 2026-12-23).
test("nothing in what a part, a person or a ship does names a shield", () => {
  const says = [KINDS, book.cards, book.people, ...[SHIPS_TOLD, HARD_TOLD, BOSSES_TOLD].map((all) => Object.values(all).map((s) => ({ does: s.does, half: "half" in s ? s.half : "" }))), GROWN, TAKEN, ACTS].map((x) => JSON.stringify(x, (key, v: unknown) => (key === "job" || key === "looks" || key === "pic" ? undefined : v)));
  for (const all of says) expect(all.match(/[^"]*shield[^"]*/gi) ?? []).toEqual([]);
});
// A ship was a dark shape while its new picture was still to come (the owner, 2026-12-23: a hole and not a promise).
test("every ship there is has a painting, its own or that of one that stands for it", () => {
  for (const id of Object.keys(KINDS)) expect([id, existsSync(new URL(`../art/foe/${standIn(id)}.webp`, import.meta.url))]).toEqual([id, true]);
});
