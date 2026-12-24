// Which card of her hand a press is on while another is up (hand-on.ts). Regression (played by a machine at 1024 by 768,
// 2026-12-23): the third of seven cards was up under the pointer the map had left there, the first stood aside for it past
// the row's own place, and a press on it picked nothing up; nor did one on the outer part of the first or last card come up
// large. And a press on one gone aside in the row picked up its neighbour, whose place that is while none is up.

import type { PointerEvent } from "react";
import { act, useState } from "react";
import { expect, it } from "vitest";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import type { HandLies } from "../hand-on.ts";
import { useHandOn } from "../hand-on.ts";
import type { HandRules } from "../hand-row.ts";
import { handRules, layoutOf } from "../table.tsx";
import { drawnBox } from "./hand-boxes.ts";

/** The focus as the keys bring it. */
const KEYS = { target: { matches: () => true } as unknown as HTMLElement };
let on: ReturnType<typeof useHandOn>, lies: HandLies, holds: (cards: readonly number[]) => void;
/** The hand's row in a fight in a window that large: its room and its rules. */
function rowIn(w: number, h: number): { readonly room: number; readonly rules: HandRules } {
  const b = boxFor({ w, h });
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  const l = layoutOf(b.box, [{ uid: 1, enemy: "trooper" }]);
  return { room: l.hand.w, rules: handRules(l) };
}
/** A hand of `n` in that row, its element at the page's left edge. */
async function hand(n: number, { room, rules }: ReturnType<typeof rowIn>) {
  const Hand = () => {
    const [cards, setCards] = useState<readonly number[]>(Array.from({ length: n }, (_, i) => i + 1));
    holds = setCards;
    on = useHandOn();
    on.zone.ref.current = { offsetWidth: room, getBoundingClientRect: () => ({ left: 0, width: room }) } as HTMLDivElement;
    lies = on.lay(cards, room, rules, null, false);
    return null;
  };
  await mounted(<Hand />);
}
const up = () => lies.row.uids[lies.at] ?? null;
/** The card seen at `x`: the large one lies over the others, and each over the one before it. */
const seen = (x: number): number | null => {
  const there = lies.row.uids.flatMap((uid, i) => (((b) => x >= b.x && x < b.x + b.w)(drawnBox(lies, i)) ? [{ uid, over: i === lies.at ? Infinity : i }] : []));
  return there.sort((a, b) => b.over - a.over)[0]?.uid ?? null;
};
const event = (x: number) => ({ pointerType: "mouse", clientX: x, target: null }) as unknown as PointerEvent;
const goes = (x: number) => act(async () => on.zone.onPointerMove(event(x)));
const middle = (i: number) => ((s) => s.x + s.inSight / 2)(lies.row.spots[i]!);

for (const [w, h] of [[1024, 768], [1440, 900], [1728, 934]] as const)
  it(`the card seen where the pointer comes is the one it is on, and a press picks that one up, at ${w} by ${h}`, async () => {
    const row = rowIn(w, h);
    for (const n of [1, 2, 5, 7, 10]) {
      await hand(n, row);
      for (let i = 0; i < n; i++)
        for (let x = 1; x < row.room; x += 7) {
          await act(async () => on.zone.onPointerLeave(event(x)));
          await goes(middle(i));
          const there = seen(x), what = `${x}, where card ${there} is seen while ${i + 1} of ${n} is up`;
          if (there === null) continue;
          if (there === i + 1) expect(lies.under(event(x), false), what).not.toBeNull();
          await goes(x);
          // On the card it has brought up the places say, so that its neighbours are never out of reach.
          if (there === i + 1) expect(up(), what).not.toBeNull();
          else expect(up(), what).toBe(there);
          expect(lies.under(event(x), false), what).toBe(up());
        }
    }
  });

it("a card pointed at past its place stays there while another is played", async () => {
  await hand(7, rowIn(1024, 768));
  await goes(middle(0));
  await goes(drawnBox(lies, 0).x + 8);
  expect(up()).toBe(1);
  const was = drawnBox(lies, 0);
  await act(async () => holds([1, 2, 3, 5, 6, 7]));
  expect(up()).toBe(1);
  expect(drawnBox(lies, 0)).toEqual(was);
});

// Regression (measured by a machine at 1728 by 934, 2026-12-23): in a row that overlaps, a card brought up by its number
// pushed the one under the resting pointer up to 117 px aside, and it came back once the other was played.
it("a card a key brings up leaves the one under the resting pointer where it is, and comes up in the row's room", async () => {
  for (const [w, h] of [[1024, 768], [1440, 900]] as const) {
    const row = rowIn(w, h);
    for (const n of [2, 5, 9, 10])
      for (let rest = 0; rest < n; rest++)
        for (let key = 0; key < n; key++) {
          if (key === rest) continue;
          await hand(n, row);
          const x = middle(rest);
          await goes(x);
          await act(async () => on.focused(key + 1, KEYS));
          const what = `${key + 1} of ${n} up while the pointer rests on ${rest + 1} at ${w} by ${h}`, large = drawnBox(lies, key);
          expect(up(), what).toBe(key + 1);
          expect(drawnBox(lies, rest).x, what).toBe(lies.row.spots[rest]!.x);
          expect(seen(x), what).toBe(rest + 1);
          expect(large.w, what).toBeGreaterThan(lies.row.spots[key]!.w);
          expect([large.x > -1, large.x + large.w < row.room + 1], what).toEqual([true, true]);
          // Nobody gives of its name, which stands in the middle of what is seen of it.
          for (const [i, p] of lies.row.spots.slice(0, -1).entries())
            if (i !== key) expect(Math.min(p.w, drawnBox(lies, i + 1).x - drawnBox(lies, i).x), `${what}: card ${i + 1}`).toBeGreaterThan(p.inSight * 0.92 - 1);
        }
  }
});
