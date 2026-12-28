// The days after Christmas: when the offer ends, and the present that is good for one fight.

import { expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { ENDS } from "../content/after.ts";
import { nightOf } from "../content/night.ts";
import { OPEN, after, enc, into, play } from "./fight.ts";

// (the owner, 2026-12-27) "available through January 3rd, 4pm PT"
it("the offer ends on 3 January at 4 pm in California", () => {
  expect(new Intl.DateTimeFormat("en-US", { timeZone: "America/Los_Angeles", dateStyle: "long", timeStyle: "short" }).format(ENDS)).toBe("January 3, 2027 at 4:00 PM");
});

// What "A Reset That Expires" promises: it is opened before his own, and one that was not opened takes none of his with it and leaves none.
it.each([[0, 0], [1, 0], [2, 1], [3, 2]])("a reset that expires, with %i presents opened, costs him %i of his own", (opened, own) => {
  let s: GameState = into("clock", Array.from({ length: 30 }, () => "fix"), ["tonight"]);
  const had = nightOf(s.run)!.sack;
  for (let i = 0; i < opened; i++) s = after(s, OPEN);
  enc(s).enemies[0]!.hp = 1;
  s = play(s, "fix");
  expect(nightOf(s.run)!.sack).toBe(had - own);
  expect(s.run.relics).not.toContain("tonight");
});
