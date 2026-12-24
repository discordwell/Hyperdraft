// A push at one who has somebody right before him sends that one: who hands it on, and who goes, are both marked while the key is held over him.

import { expect, test } from "vitest";
import { tried } from "../../fight/board.tsx";
import { landing } from "../../test/landing.ts";
import { FightPage } from "../fight.tsx";
import { RUN, drawn } from "./drawn.tsx";

test("who hands it on, whom he sends, and whom that one runs into, with what each loses", () => {
  // SHOVE held over the man at the end took it off the aunt before him, and no sign said why (a stranger, 12-24).
  const f = landing([7, 7], [["sitter", 1, 100], ["aunt", 2, 100], ["widow", 4, 100]], ["shove"]), [man, aunt, widow] = f.who.map((w) => w.uid) as [string, string, string];
  const then = tried(f, `play:c1@${man}`);
  expect(then.hands).toEqual({ from: man, to: aunt, dir: 1 });
  expect([then.left[man], then.left[aunt], then.left[widow]]).toEqual([100, 96, 96]);
  expect([then.how[aunt]!.way, then.how[widow]!.hit, then.how[widow]!.by]).toEqual(["1 \u00d7 4", 4, [aunt]]);
  expect(tried(f, `play:c1@${widow}`).hands).toBeNull();
  expect(tried(f, "lift:1=5").hands).toBeNull();
});
test("nothing is marked while no key is held", () => {
  expect(drawn({ w: 1440, h: 800 }, "desk", (props) => <FightPage {...props} />, {}, RUN.fight())).not.toContain("data-hands");
});
