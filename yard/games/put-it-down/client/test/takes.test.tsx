// What is picked up shows every place that takes it (docs/yard/BRIEF.md, 5.148): the strips of gold, the two halves of the landing, and the piano's front, which is its ends.

import { expect, test } from "vitest";
import { TABLE } from "../../../../packages/shell/src/ui/hand/plays.ts";
import { endsOf, goldAt, sendsHome } from "../../fight/board.tsx";
import { layIn } from "../../fight/moves.ts";
import { landing } from "../../test/landing.ts";
import { FightPage } from "../fight.tsx";
import { RUN, drawn } from "./drawn.tsx";

const board = { x: 16, y: 60, w: 1408, h: 450 };

test("gold lies under whoever takes the key, and along the lid, aslant as it is, for one that goes anywhere", () => {
  const f = landing([7, 3], [["sitter", 1, 100], ["keeper", 6, 100]]), l = layIn(board);
  const [his, hers] = f.who.map((w) => goldAt(f, board, `who-${w.uid}`, [])[0]!);
  expect(his!.x).toBeLessThan(hers!.x);
  expect(his!.y).toBeLessThan(hers!.y);
  const [lid] = goldAt(f, board, TABLE, []);
  expect(lid!.x).toBeCloseTo((l.x[0] + l.x[1]) / 2);
  expect(lid!.w).toBeGreaterThan(l.x[1] - l.x[0]);
  expect(lid!.turn).toBeCloseTo(his!.turn);
});

test("a key that asks which end goes to the half its middle is on, however high or low it is let go", () => {
  // On a phone the key lay over her end and went home, for the finger was over the box round it (12-24).
  const table = { x: 0, y: 48, w: 844, h: 160 }, [his, hers] = endsOf({ x: 16, y: 0, w: 1400, h: 450 }, 0.59, table);
  expect([his!.rect.y, his!.rect.h, hers!.rect.y, hers!.rect.h]).toEqual([48, 160, 48, 160]);
  expect(his!.rect.x + his!.rect.w).toBeCloseTo(hers!.rect.x);
  expect(his!.rect.w + hers!.rect.w).toBeCloseTo(844);
});

test("a rung where somebody goes home is another one than a rung where nobody does", () => {
  const f = landing([7, 7], [["sitter", 6, 10]]);
  expect([sendsHome(f, "lift:1=6"), sendsHome(f, "lift:1=2")]).toEqual([false, true]);
});

test("each half of the piano's front takes hold of its end, beside the grip", () => {
  const page = drawn({ w: 1440, h: 800 }, "desk", (props) => <FightPage {...props} />, {}, RUN.fight());
  expect(page.match(/data-front="[01]"/g)).toEqual(['data-front="0"', 'data-front="1"']);
});
