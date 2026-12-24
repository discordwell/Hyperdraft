// The Glasshouse: its panes, played.

import { expect, test } from "vitest";
import { PANE, PANES, panes } from "../content/foes/glasshouse.ts";
import type { State } from "../fight/types.ts";
import { board, end, press } from "./board.ts";

const HANDS = ["palm", "palm", "palm", "palm", "palm"], DECK = Array.from({ length: 12 }, () => "palm");
const ship = (s: State) => s.foes[0] as State["foes"][number];
const gone = (s: State): number => panes(ship(s).hull).filter((x) => x === 0).length;
const cracked = (s: State): number => panes(ship(s).hull).filter((x) => x === 0.5).length;

test("a pane that is only cracked is whole again next turn; hit for enough in one turn it is gone, and one pane at the most", () => {
  const small = end(board({ hand: HANDS, deck: DECK, foes: ["glasshouse"], on: { a0: "f1", a1: "f1" } }));
  expect([gone(small), cracked(small), ship(small).hull]).toEqual([0, 0, PANE * PANES]);

  const two = board({ hand: HANDS, deck: DECK, foes: ["glasshouse"], things: [PANE - 5, 5 + 9].map((n, i) => ({ kind: "wreck", of: "picket", n, in: `a${i}` })) });
  const once = press(two, `throw:${two.things[0]?.id}:f1`), both = press(once, `throw:${two.things[1]?.id}:f1`);
  expect([gone(once), cracked(once), gone(both), cracked(both)]).toEqual([0, 1, 1, 0]);
  expect(gone(end(both))).toBe(1);
});

test("a missile of its own that is thrown back hits it for all it has", () => {
  const seen = end(board({ hand: HANDS, deck: DECK, foes: ["glasshouse"], blood: 70, hits: 1.56 })), stone = seen.things.find((x) => x.kind === "shell"), hand = seen.arms.find((a) => a.on === null)?.id;
  const held = press(seen, `grab:${hand}:${stone?.id}`), next = end(held), back = press(next, `throw:${stone?.id}:f1`);
  expect(next.arms.find((a) => a.id === hand)?.on).toBe(stone?.id);
  expect(ship(next).hull - ship(back).hull).toBe(Math.min(PANE, next.things.find((x) => x.id === stone?.id)?.n ?? 0));
});
