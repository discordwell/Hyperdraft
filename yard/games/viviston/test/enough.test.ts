// Which of her free hands catch a ship together (asked for so, 2026-12-24): the fewest, and none where all of them do not.

import { expect, test } from "vitest";
import { enough } from "../client/fight/enough.ts";
import { rules } from "../client/fight/rules.ts";
import type { Fight } from "../client/fight/seam.ts";
import { board } from "./board.ts";

const seen = (o: Parameters<typeof board>[0]): Fight => board(o) as unknown as Fight;

test("as few hands as catch it, of those the weakest, and with one held over it only what is still missing", () => {
  const v = seen({ hand: ["greatArm", "seam", "palm", "palm"], foes: [{ kind: "picket", hull: 40 }] }), f = v.foes[0]!, pull = rules.pull(v, f)!, hands = enough(rules, v, f.id);
  const after = (s: Fight, ids: readonly string[]): Fight => ids.reduce((q, id) => rules.tries(q, `grab:${id}:${f.id}`).state, s), caught = (s: Fight): boolean => rules.caught(s, s.foes[0]!);
  expect([pull > 3, caught(after(v, hands))]).toEqual([true, true]);
  // No one hand less does it.
  for (const id of hands) expect(caught(after(v, hands.filter((q) => q !== id)))).toBe(false);
  const held = after(v, [hands[0]!]);
  expect(enough(rules, held, f.id).length).toBe(hands.length - 1);
  expect(enough(rules, after(v, hands), f.id)).toEqual([]);
});

test("where all her free hands do not catch it there is none", () => {
  const v = seen({ hand: ["palm"], foes: [{ kind: "picket", hull: 40 }] });
  expect(enough(rules, v, v.foes[0]!.id)).toEqual([]);
});
