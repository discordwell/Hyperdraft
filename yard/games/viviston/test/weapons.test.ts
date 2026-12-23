import { expect, test } from "vitest";
import { UNARMED, takesOf, weaponOf } from "../client/weapons.ts";
import { KINDS } from "../content/foes.ts";

test("every ship has a weapon, or is one of those that never strike", () => {
  expect(Object.keys(KINDS).filter((id) => (weaponOf(id) === null) !== UNARMED.includes(id))).toEqual([]);
});
test("a ship may take things with one tool and strike with another", () => {
  expect([weaponOf("wrecker"), takesOf("wrecker")]).toEqual(["weight", "magnet"]);
  expect([weaponOf("bumboat"), takesOf("bumboat")]).toEqual([null, "net"]);
});
