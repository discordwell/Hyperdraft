// Which card of her hand is looked at while the keys and a resting pointer take turns (hand-on.ts).

import type { PointerEvent } from "react";
import { act, useState } from "react";
import { expect, it } from "vitest";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import type { HandLies } from "../hand-on.ts";
import { useHandOn } from "../hand-on.ts";
import { HAND_ROW } from "../table.tsx";

const ROOM = 1300;
/** The hand's element, as wide as its row and at the page's left edge. */
const ZONE = { offsetWidth: ROOM, getBoundingClientRect: () => ({ left: 0, width: ROOM }) } as HTMLDivElement;

// Regression (played by hand, 2026-12-23): the neighbour of the card pointed at was played by its number, and the card under
// the pointer lay flat from then on, however the pointer moved on it.
it("the card the pointer rests on is up again once another was played by its number", async () => {
  let on!: ReturnType<typeof useHandOn>, lies!: HandLies, holds!: (cards: readonly number[]) => void;
  const Hand = () => {
    const [cards, setCards] = useState<readonly number[]>([1, 2, 3, 4, 5]);
    holds = setCards;
    on = useHandOn();
    on.zone.ref.current = ZONE;
    lies = on.lay(cards, ROOM, HAND_ROW, null, false);
    return null;
  };
  const up = () => (lies.at < 0 ? null : lies.row.uids[lies.at]);
  await mounted(<Hand />);
  const third = lies.row.spots[2]!;
  await act(async () => on.zone.onPointerMove({ pointerType: "mouse", clientX: third.x + third.w / 2, target: null } as unknown as PointerEvent));
  expect(up()).toBe(3);
  await act(async () => on.focused(4));
  expect(up()).toBe(4);
  await act(async () => holds([1, 2, 3, 5, 6]));
  expect(up()).toBe(3);
  await act(async () => on.zone.onPointerLeave({ pointerType: "mouse" } as unknown as PointerEvent));
  expect(up()).toBeNull();
});
