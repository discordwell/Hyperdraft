// The sweep as a client's unit test (harness/checks/page/sweep.tsx): every card kind of the pack drawn in its first place
// at the narrow size, and the page's claims held. The whole sweep, every place at every size, is the gate's: with 192
// cards it took 23 minutes of one core here, and no loop came to its end.

import { expect, it } from "vitest";
import { sweep } from "../../../../harness/checks/page/sweep.tsx";
import { game } from "../../content/index.ts";
import client from "../index.tsx";

it("the sweep reads every card kind in one place at one size, and its claims hold", () => {
  const unit = sweep(client, game);
  expect(unit.blind).toBeNull();
  expect(unit.places).toBe(1);
  expect(unit.kinds).toBeGreaterThan(0);
  expect(unit.claims.read).toBeGreaterThan(0);
  expect(unit.renders).toEqual([]);
  expect(unit.says).toEqual([]);
});
