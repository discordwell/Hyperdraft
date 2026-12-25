import { expect, test } from "vitest";
import { NEW_LOOK, UNARMED, takesOf, weaponOf } from "../client/weapons.ts";
import { KINDS } from "../content/foes.ts";

test("every ship has a weapon, or is one of those that never strike", () => {
  expect(Object.keys(KINDS).filter((id) => (weaponOf(id) === null) !== UNARMED.includes(id))).toEqual([]);
});
test("a ship may take things with one tool and strike with another", () => {
  // In the new look it bites, and a file before this one in the same worker may have put a page there.
  expect([weaponOf("wrecker"), takesOf("wrecker")]).toEqual([NEW_LOOK ? "ram" : "weight", "magnet"]);
  expect([weaponOf("bumboat"), takesOf("bumboat")]).toEqual([null, "net"]);
});
