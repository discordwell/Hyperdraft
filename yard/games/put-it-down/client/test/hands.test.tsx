// A push at one who has somebody right before him sends that one: who hands it on, and who goes, are both marked while the key is held over him.

import { expect, test } from "vitest";
import { Board, handAt, tried } from "../../fight/board.tsx";
import { layIn, spotOf } from "../../fight/moves.ts";
import { landing } from "../../test/landing.ts";
import { FightPage } from "../fight.tsx";
import { phoneFight } from "../phone.ts";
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
test("the signs stand under the feet of those they mark, on none of their numbers and not on each other", () => {
  // Both lay on "106 \u2192 102" and "112 \u2192 108" when three stood in a row (12-24).
  const f = landing([7, 7], [["sitter", 1, 100], ["aunt", 2, 106], ["widow", 4, 112]], ["shove"]), man = f.who[0]!.uid, off = (): undefined => undefined, on = phoneFight({ w: 844, h: 390 });
  const sizes = [
    [{ w: 1440, h: 800 }, "desk", { rect: { x: 16, y: 56, w: 1408, h: 430 } }, 1],
    [{ w: 844, h: 390 }, "phone", { rect: on.rect, phone: { fit: on.fit, page: on.page, bar: 40 / on.fit.k, free: [300, 900] as const, opens: off } }, on.fit.q],
  ] as const;
  for (const [size, form, how, q] of sizes) {
    const page = drawn(size, form, () => <Board shown={{ fight: f, ev: null, ms: 0 }} then={tried(f, `play:c1@${man}`)} picture="bg/fight" glides prefix="f:" look={off} press={off} {...how} />, {}, RUN.fight());
    const at = (mark: string): { x: number; y: number } => ((m) => ({ x: Number(m[1]), y: Number(m[2]) }))(new RegExp(`data-${mark}="[^>]*?left:([\\d.]+)px;top:([\\d.]+)px`).exec(page)!);
    const feet = spotOf(layIn(how.rect), f, f.who[1]!).y, [hands, blow] = [at("hands"), at("blow")];
    expect([form, hands.y - 20 * q >= feet - 26, blow.y - 20 * q >= feet - 26, blow.x - hands.x >= 74 * q]).toEqual([form, true, true, true]);
  }
  // The next one but one is hit right beside: the sign of whoever hands it on makes room towards the one who gives it.
  expect([handAt(400, 1, [470], 1.3), handAt(400, -1, [330], 1.3), handAt(400, 1, [600], 1.3)]).toEqual([470 - 74 * 1.3 - 4, 330 + 74 * 1.3 + 4, 400]);
});
