// Regression (2026-12-24, somebody's whole evening): It's All a Ledge and Organ Trucks promised a circle, and as it ended
// after one round nothing on the page said why. The Style that does not answer itself is struck through as it stops.

import { expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import type { CardFace } from "../../../../packages/shell/src/game.ts";
import { LINE, LINE_EV } from "../../mechanics/types.ts";
import { firedAt } from "../slice.tsx";
import { Stopped } from "../stopped.tsx";

const cue = (ev: string, card: number) => ({ cue: { t: "event", event: { e: "mech", by: LINE, ev, n: 1, about: { card } } } }) as unknown as Parameters<typeof firedAt>[0];
/** Two copies of one Style and another: the copies are one plaque, by the first of them. */
const faces = [{ uid: 7, id: "a", name: "A", tier: 0 }, { uid: 9, id: "a", name: "A", tier: 0 }, { uid: 8, id: "b", name: "B", tier: 0 }] as unknown as readonly CardFace[];

it("a Style that did its part and stops is lit and struck through, and one that goes on is lit alone", () => {
  const lit = firedAt(cue(LINE_EV.fired, 9), null), stopped = firedAt(cue(LINE_EV.stopped, 9), lit);
  expect([lit, stopped]).toEqual([{ uid: 9, n: 1 }, { uid: 9, n: 2, stops: true }]);
  expect(renderToStaticMarkup(<Stopped fired={lit} faces={faces} />)).toBe("");
  expect(renderToStaticMarkup(<Stopped fired={stopped} faces={faces} />)).toContain('[data-in-play][data-card-uid="7"] > span::after');
});
