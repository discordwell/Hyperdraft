// A mouse brought to a beast while a turn still plays, and at rest there as the page settles, is answered: its tip stayed
// away until the mouse was moved again (a player, 2026-12-23). One that has lain still is not, nor one over the hand.

import { expect, it, vi } from "vitest";

class Told extends Event {
  readonly clientX: number;
  constructor(type: string, init: EventInit & { readonly clientX: number }) { super(type, init); this.clientX = init.clientX; }
}
const hears = new Map<string, (e: object) => void>();
let heard: string[] = [], inHand = false;
const beast = { isConnected: true, closest: () => (inHand ? {} : null), dispatchEvent: (e: Event) => void heard.push(e.type) };
vi.stubGlobal("PointerEvent", Told);
vi.stubGlobal("window", { addEventListener: (type: string, f: (e: object) => void) => hears.set(type, f) });
const page: { turnTo?: string } = {};
vi.stubGlobal("document", { elementFromPoint: () => beast, documentElement: { dataset: page } });
vi.useFakeTimers();
const { quiet } = await import("../stage/quiet.ts");

const moves = (clientX: number): void => hears.get("pointermove")!({ type: "pointermove", isTrusted: true, pointerType: "mouse", clientX, clientY: 100, stopImmediatePropagation: () => {} });
/** A turn that ends with a hand dealt, and what the mouse does meanwhile. */
function turn(meanwhile: () => void): readonly string[] {
  moves(10);
  heard = [];
  quiet.plays(true);
  quiet.falls(false);
  meanwhile();
  quiet.plays(false);
  vi.runAllTimers();
  return heard;
}

it("answers a mouse brought there while the turn played, and not one that has lain still, lies over the hand, or was moved only while the leaf still turned", () => {
  expect(turn(() => moves(300))).toContain("pointermove");
  expect(turn(() => {})).toEqual([]);
  expect(turn(() => { inHand = true; moves(300); })).toEqual([]);
  inHand = false;
  // A tip stood open over a foe as the fight began (23).
  expect(turn(() => { page.turnTo = "fight"; moves(300); delete page.turnTo; })).toEqual([]);
});
// The first pointing after a fight opened showed nothing, three times: the page is up some tenths of a second before its play begins (24).
it("answers a mouse brought there before the play of a page just opened has begun", () => {
  moves(10);
  heard = [];
  quiet.falls(true);
  moves(300);
  quiet.plays(true);
  quiet.plays(false);
  vi.runAllTimers();
  expect(heard).toContain("pointermove");
});
