// A press meant for one control never lands on another that has just come up in its place (ui/settle.ts, `settleMs`).
// Regression (the Beast's fresh player, 2026-12-22): the pick that closed a card's choice put END TURN back where he was
// pressing DONE, and the press ended his turn: 22 health.

import { afterEach, describe, expect, it, vi } from "vitest";
import { Settling, type Standing, pressSettled, watchKeys, watchSettling } from "../src/ui/settle.ts";

const MS = 500;
const inside = (parentElement: Standing | null): Standing => ({ parentElement });

describe("a control that has just come up", () => {
  it("takes no press until it has stood in the open for the game's time", () => {
    const s = new Settling(MS);
    const end = inside(null);
    s.came(end, 1000);
    expect(s.takes(end, null, 1120), "the second click of the pick").toBe(false);
    expect(s.takes(end, null, 1499)).toBe(false);
    expect(s.takes(end, null, 1500), "once it has stood there").toBe(true);
  });

  it("and says so to who asks first, without a press: a test's press waits for it", () => {
    const s = new Settling(MS);
    const page = inside(null);
    const take = inside(page);
    s.came(page, 1000);
    expect(s.settled(take, 1499), "the page has just come").toBe(false);
    expect(s.settled(take, 1500)).toBe(true);
    s.came(take, 2000);
    expect(s.settled(take, 2100), "asked").toBe(false);
    expect(s.takes(take, null, 2100), "and pressed").toBe(false);
  });

  it("nor while the page it stands on has just come out from under a panel", () => {
    const s = new Settling(MS);
    const page = inside(null);
    const end = inside(inside(page));
    expect(s.takes(end, null, 50), "a control the page opened with").toBe(true);
    s.came(page, 9000);
    expect(s.takes(end, null, 9100), "the panel over it closed").toBe(false);
    expect(s.takes(end, null, 9600)).toBe(true);
  });

  it("but a telling's own CONTINUE, drawn again for its next page, turns that one too", () => {
    const s = new Settling(MS);
    const first = inside(null);
    s.came(first, 0);
    expect(s.takes(first, "scene-continue", 700)).toBe(true);
    const second = inside(null);
    s.came(second, 720);
    expect(s.takes(second, "scene-continue", 900), "the same button, pressed on").toBe(true);
    const other = inside(null);
    s.came(other, 910);
    expect(s.takes(other, "take", 1000), "another button in its place").toBe(false);
    expect(s.takes(other, null, 1000), "nor one that sends an action").toBe(false);
  });

  // Regression (the Beast's own page, 2026-12-22): TAKE within half a second of the card that opened its sheet, and START
  // within half a second of NEW RUN, went nowhere.
  it("but takes one at once where he pressed elsewhere to bring it up, and never under that press", () => {
    const s = new Settling(MS);
    const take = inside(inside(null));
    s.pressed(1000, false);
    s.came(take.parentElement!, 1016);
    expect(s.settled(take, 1300, false), "TAKE, beside the card he pressed").toBe(true);
    expect(s.settled(take, 1300, true), "a second click where he pressed").toBe(false);
    s.came(take.parentElement!, Infinity, 1016);
    expect(s.settled(take, 1300, false), "not drawn yet").toBe(false);
    s.came(take.parentElement!, 1900, 1016);
    expect(s.settled(take, 2000, false), "drawn late on a busy page").toBe(true);
  });

  // Regression (2026-12-23): the trophies after a card reward came 533 ms after the press that took the card, and a press
  // on one was lost until 1194 ms after it.
  it("however late his press brings it up, while he has pressed nothing else since", () => {
    const s = new Settling(MS);
    const trophy = inside(inside(null));
    s.pressed(1000, false);
    s.came(trophy.parentElement!, 1580, 1573);
    expect(s.settled(trophy, 1600, false), "a trophy, beside the card he took").toBe(true);
    expect(s.settled(trophy, 1600, true), "one that lies under that press").toBe(false);
    s.pressed(1590, false);
    expect(s.settled(trophy, 1600, false), "he pressed something else after it came").toBe(false);
    expect(s.settled(trophy, 2080, false)).toBe(true);
  });

  // Regression (2026-12-24, the published Beast on a phone): GO ON, a page over the whole window that is only read, came up
  // under the press on CONTINUE before it, and every press in the half second after it was drawn was lost.
  it("but one that only puts away what is read takes any press once it is drawn, but for his last made twice", () => {
    const goOn = inside(inside(null));
    /** CONTINUE pressed at 1000, GO ON put there by it and drawn at `drawn`; whether a press at `at`, in the same place, goes to it. */
    const presses = (drawn: number, at: number, read = true) => {
      const s = new Settling(MS);
      s.pressed(1000, false);
      s.came(goOn.parentElement!, drawn, 1016);
      return s.takes(goOn, "go-on", at, true, read);
    };
    expect(presses(1050, 1350), "as soon as he can have read it").toBe(true);
    expect(presses(1050, 1350, false), "any other control").toBe(false);
    expect(presses(1050, 1200), "a double tap on CONTINUE").toBe(false);
    expect(presses(2300, 2310), "drawn late on a busy page").toBe(true);
    expect(presses(Infinity, 2200), "not drawn yet").toBe(false);
    const s = new Settling(MS);
    s.pressed(1000, false);
    s.came(goOn, 1050, 1016);
    expect(s.clicks(goOn, 1200), "the click of a press that came down on CONTINUE").toBe(false);
    expect([s.takes(goOn, "go-on", 1200, true, true), s.takes(goOn, "go-on", 1310, true, true)], "a press that went nowhere is no first of two").toEqual([false, true]);
  });

  it("and a key's press the same: Enter on CONTINUE made twice leaves the page that is only read, and the next puts it away", () => {
    const [s, on, goOn] = [new Settling(MS), inside(null), inside(null)];
    expect(s.keys(on, 1000, false)).toBe(true);
    s.came(goOn, Infinity, 1016);
    expect(s.keys(goOn, 1400, true), "not drawn yet").toBe(false);
    s.came(goOn, 1050, 1016);
    expect([s.keys(goOn, 1200, true), s.keys(goOn, 1310, true)]).toEqual([false, true]);
    s.pressed(2000, false);
    expect(s.keys(goOn, 2200, true), "nor right after a press by hand").toBe(false);
    expect(s.keys(on, 2210, false), "any other control the focus is on takes every one").toBe(true);
  });

  it("nor after a card of his hand, nor what was there before his press", () => {
    const s = new Settling(MS);
    const end = inside(null);
    s.pressed(1000, true);
    s.came(end, 1010);
    expect(s.settled(end, 1300, false), "END TURN where DONE stood, as the pick closed the choice").toBe(false);
    s.came(end, 2000);
    s.pressed(2100, false);
    expect(s.settled(end, 2300, false), "what had come by itself as he pressed elsewhere").toBe(false);
  });

  it("takes no click whose press came down on what stood there before", () => {
    const s = new Settling(MS);
    const back = inside(null);
    const end = inside(null);
    expect(s.takes(back, null, 1000)).toBe(true);
    expect(s.takes(back, null, 1150), "the second press, before the first has closed the page").toBe(true);
    expect(s.clicks(back, 1050), "the first press's click").toBe(true);
    s.came(end, Infinity);
    expect(s.clicks(end, 1200), "the second's, on what came up and is not drawn yet").toBe(false);
    s.came(end, 1900);
    expect(s.clicks(end, 2000)).toBe(false);
    expect(s.clicks(end, 2400)).toBe(true);
  });

  // Regression (by finger, 2026-12-24): a card laid on a carriage and held at once said nothing, however long the finger
  // stayed: the press that goes nowhere went to nobody. Held, it reads (ui/Tip.tsx `onlyReads`).
  it("tells of a press that goes nowhere, and of none that goes where it landed", () => {
    vi.stubGlobal("Element", class {});
    const s = new Settling(MS), heard = vi.fn(), stop = s.whenRefused(heard);
    const card = Object.assign(new (globalThis.Element as unknown as new () => object)(), { parentElement: null, hasAttribute: () => true, getAttribute: () => null, matches: () => false, getBoundingClientRect: () => ({ left: 0, top: 0, right: 100, bottom: 100 }) });
    Object.assign(card, { closest: (what: string) => (what.includes("data-action-key") ? card : null) });
    s.came(card, 1000);
    const presses = (when: number) => pressSettled(s, card as unknown as EventTarget, when, null);
    expect([presses(1200), heard.mock.calls.length]).toEqual([false, 1]);
    expect([presses(1000 + MS), heard.mock.calls.length]).toEqual([true, 1]);
    stop();
    s.came(card, 3000);
    expect([presses(3100), heard.mock.calls.length]).toEqual([false, 1]);
  });

  // Regression (2026-12-24, by mouse in a first fight): a card played, then the map opened and put away by its key, and a
  // click on the button that ends the turn did nothing for half a second.
  it("but takes one at once where a key put away what lay over the page, and not where a key did something else", async () => {
    const [on, s, end] = [new EventTarget(), new Settling(MS), inside(inside(null))];
    let over: string | null = "drawer";
    const stop = watchKeys(on, () => over, s);
    on.addEventListener("keydown", (e) => void ((e as Event & { key?: string }).key === "m" && (over = null)));
    /** The key goes down, and the page under comes up by it; how it stands a tenth of a second later. */
    const after = async (key: string) => {
      const e = Object.assign(new Event("keydown"), { key });
      s.pressed(e.timeStamp - 1000, true);
      on.dispatchEvent(e);
      s.came(end.parentElement!, e.timeStamp + 30, e.timeStamp + 5);
      await new Promise((r) => setTimeout(r, 1));
      return s.settled(end, e.timeStamp + 130);
    };
    expect(await after("1"), "a card picked by its number").toBe(false);
    expect(await after("m"), "the map put away").toBe(true);
    s.pressed(performance.now(), true);
    s.came(end, performance.now() + 1);
    expect(s.settled(end, performance.now() + 100), "a card of his hand pressed since").toBe(false);
    stop();
  });
});

afterEach(() => void vi.unstubAllGlobals());

// Regression (`yard playable`, 2026-12-24, by mouse): a card laid three seconds before took no press, for another laid beside
// it a moment ago: React puts what stands behind a new one in the list in again, and it counted as having just come.
it("what is only put elsewhere among its neighbours was there before, and one that comes in the same breath was not", () => {
  type Seen = { readonly type: "childList"; readonly addedNodes: readonly object[]; readonly removedNodes: readonly object[] };
  let see: (all: readonly Seen[]) => void = () => {};
  vi.stubGlobal("MutationObserver", class { constructor(fn: typeof see) { see = fn; } observe() {} disconnect() {} });
  const frames: (() => void)[] = [];
  vi.stubGlobal("requestAnimationFrame", (fn: () => void) => frames.push(fn));
  const s = new Settling(MS), [stood, comes, both] = [inside(null), inside(null), inside(null)], now = performance.now();
  watchSettling({} as Element, s);
  const put = (x: object): Seen => ({ type: "childList", addedNodes: [x], removedNodes: [] }), out = (x: object): Seen => ({ type: "childList", addedNodes: [], removedNodes: [x] });
  see([put(comes), out(stood), put(stood), put(both), out(both), put(both)]);
  while (frames.length > 0) frames.shift()!();
  expect([stood, comes, both].map((x) => s.settled(x, now + 100))).toEqual([true, false, false]);
});
