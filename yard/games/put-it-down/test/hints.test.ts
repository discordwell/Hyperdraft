// A hint that is not true is worse than none.

import { expect, test } from "vitest";
import { ARTIFACTS } from "../content/artifacts.ts";
import { book } from "../content/index.ts";
import { CARDS } from "../fight/cards.ts";
import { KINDS } from "../fight/foes.ts";
import { hints } from "../wiki/hints.ts";
import { act, landing, wants } from "./landing.ts";

test("name keys and things there are, and say one line of everybody who can be met", () => {
  for (const way of hints.ways) {
    for (const id of way.cards!) expect(CARDS[id], id).toBeDefined();
    for (const id of way.relics!) expect(ARTIFACTS, id).toHaveProperty(id);
  }
  expect(Object.keys(hints.helps).sort()).toEqual(Object.keys(KINDS).filter((id) => KINDS[id]!.thing !== true).sort());
  expect(new Set(hints.ways.flatMap((way) => way.cards!.filter((id) => book.starter.includes(id))))).toEqual(new Set(["geton", "middle"]));
});
test("say from which slope the widow and the man off the night shift slide", () => {
  expect([KINDS["widow"]!.grip, KINDS["night"]!.grip, KINDS["boy"]!.grip]).toEqual([3, 4, 1]);
});
test("a crate rolls through those on the lid only from the end that is not pulled down", () => {
  const hit = (crate: number): number => 90 - wants(act(landing([7, 7], [["night", 4, 90], ["crate", crate]]), "lift:1=5"))["night"]!;
  expect([hit(0) > 0, hit(8)]).toEqual([true, 0]);
});
