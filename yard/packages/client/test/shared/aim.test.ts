// A press spends only what he saw under it (shared/ui/aim.ts). Regression (a player of the whole run, 2026-12-22): he was
// clicking on through the pictures between the acts, the office came up with somebody's three answers, and the click
// took the middle one. And (a player's first half hour, 2026-12-23): clicking the opening's pictures on at about one a
// second, his first turn was over before he had seen the room, the question END TURN asks answered too.

import { afterAll, beforeAll, beforeEach, expect, it, vi } from "vitest";
import { Aim, LIES_MS, SETTLE_MS, STAND_MS, STILL_PX } from "../../src/shared/ui/aim.ts";

type At = { readonly x: number; readonly y: number };
/** An element of the page as the rule reads one: its attributes, what it stands in, and where. */
class El {
  attrs: Readonly<Record<string, string>>;
  readonly parentElement: El | null;
  box: readonly [number, number, number, number];
  isConnected = true;
  /** Something offered that is turned over: whether it lies face down still, and how often it has been taken. */
  offered = false;
  down = false;
  clicks = 0;
  constructor(attrs: Readonly<Record<string, string>>, parent: El | null = null, box: El["box"] = [0, 0, 1728, 934]) {
    this.attrs = attrs;
    this.parentElement = parent;
    this.box = box;
  }
  matches(selector: string): boolean {
    return selector.replace(/^button:enabled:is\((.*)\)$/, "$1").split(", ").some((s) => {
      const [, name, value] = /^\[?([\w-]+)(?:="?([^"\]]*)"?)?\]?$/.exec(s)!;
      return name! in this.attrs && (value === undefined || this.attrs[name!] === value);
    });
  }
  closest(selector: string): El | null { return this.matches(selector) ? this : (this.parentElement?.closest(selector) ?? null); }
  getAttribute(name: string): string | null { return this.attrs[name] ?? null; }
  hasAttribute(name: string): boolean { return name in this.attrs; }
  getBoundingClientRect() { const [left, top, right, bottom] = this.box; return { left, top, right, bottom }; }
  querySelectorAll(): El[] { return []; }
  contains(other: El | null): boolean { return other !== null && (other === this || this.contains(other.parentElement)); }
  click(): void { this.clicks++; }
  querySelector(selector: string) { return selector === ".turn-face" && this.offered ? { getAnimations: () => (this.down ? [{ animationName: "turns-up", playState: "running" }] : []) } : null; }
  animate() { return { currentTime: 0, playState: "running", effect: { getTiming: () => ({ duration: 1 }) }, finish() {}, updatePlaybackRate() {}, play() {}, pause() {} }; }
}
let frames: ((at: number) => void)[] = [];
/** The page's frames up to these times. */
const goesOn = (...times: number[]) => { for (const at of times) for (const f of frames.splice(0)) f(at); };
beforeAll(() => {
  vi.stubGlobal("Element", El);
  vi.stubGlobal("requestAnimationFrame", (f: (at: number) => void) => frames.push(f));
});
afterAll(() => void vi.unstubAllGlobals());

let aim: Aim;
const press = (el: El, ms: number, at: At, finger = false) => aim.press(el as unknown as EventTarget, ms, at, finger);
const click = (el: El, ms: number) => aim.click(el as unknown as EventTarget, ms);
/** What stands there now is new, and it is drawn at `ms`. */
const comes = (page: El, ms: number) => { aim.turned(page as unknown as Element); aim.came(page as unknown as Element, ms, ms); };
const HERE = { x: 1050, y: 470 }, AWAY = { x: HERE.x + 300, y: HERE.y };
const picture = new El({ "data-region": "cutscene", "data-panel": "2" }), app = new El({ "data-region": "app" });
beforeEach(() => void ([aim, frames] = [new Aim(), []]));

it("END TURN come up under a hand that turned the pictures before it takes none of the clicks that go on, nor any while the hand is dealt, and takes the one he comes back for", () => {
  const CORNER = { x: 1688, y: 892 }, box = [1505, 845, 1710, 925] as const, fight = new El({ "data-region": "encounter" });
  const corner = new El({ "data-region": "end-turn" }, fight, box), button = () => new El({ "data-action-key": "end", "data-move-on": "end-turn" }, corner, box), end = button();
  aim.moved(CORNER);
  expect(press(picture, 1000, CORNER)).toBe(true);
  comes(fight, 1040);
  for (const ms of [2000, 3000, 9000, 60_000]) expect(press(end, ms, { x: CORNER.x + 3, y: CORNER.y - 2 }), `at ${ms}`).toBe(false);
  aim.moved({ x: 900, y: 700 });
  aim.moved(CORNER);
  corner.attrs = { ...corner.attrs, "data-dealing": "true" };
  expect(press(end, 60_300, CORNER)).toBe(false);
  corner.attrs = { "data-region": "end-turn" };
  expect(press(end, 60_400, CORNER)).toBe(true);
  // The question it asks stands in its place, and is his to answer there.
  const anyway = button();
  aim.came(anyway as unknown as Element, 60_410, 60_410);
  expect([press(anyway, 60_600, CORNER), press(anyway, 60_410 + SETTLE_MS, CORNER)]).toEqual([false, true]);
});

it("an answer that came up under his hand is taken once it has stood there and his hand has moved, and one he goes to at once", () => {
  const office = new El({ "data-region": "caller" }), answer = (n: number, top: number) => new El({ "data-action-key": `answer:${n}` }, office, [788, top, 1322, top + 80]), [first, middle] = [answer(1, 200), answer(2, 436)];
  press(picture, 1000, HERE);
  aim.came(office as unknown as Element, 1040, 1010);
  for (const ms of [120, 700, 1600]) expect(press(middle, 1040 + ms, HERE), `${ms} ms after it came`).toBe(false);
  expect(press(first, 1200, { x: 1000, y: 240 })).toBe(true);
  aim = new Aim();
  press(picture, 1000, HERE);
  aim.came(office as unknown as Element, 1040, 1010);
  aim.moved({ x: HERE.x + STILL_PX + 10, y: HERE.y });
  aim.moved(HERE);
  expect([press(middle, 1040 + SETTLE_MS - 10, HERE), press(middle, 1040 + SETTLE_MS, HERE)]).toEqual([false, true]);
  // Regression (a player, 2026-12-23): the page still moved, and the answer that slid under his hand was taken.
  const there = { x: 1000, y: 580 };
  aim.drawn(middle as unknown as Element, 2000);
  expect(press(middle, 2000 + STAND_MS, { x: 1000, y: 480 })).toBe(true);
  middle.box = [788, 540, 1322, 640];
  expect(press(middle, 2500, there), "it slides, and nobody has noted where to").toBe(false);
  aim.drawn(middle as unknown as Element, 2520);
  expect([press(middle, 2520 + STAND_MS - 20, there), press(middle, 2520 + STAND_MS, there)]).toEqual([false, true]);
});

// Regression (somebody who tried to break UNDO, 2026-12-24): six quick clicks on it took one step back, for each brings a page.
it("the second press of a double click is not the opened page's, but UNDO after UNDO, however quick, is", () => {
  const [card, undo, menu] = [{ "data-select": "1" }, { "data-control": "undo" }, { "data-control": "settings" }].map((a) => new El(a, app)) as [El, El, El];
  const quickly = (first: El, then: El, at: At = HERE): boolean[] => {
    aim = new Aim();
    return [first, then, then].map((el, i) => {
      const goes = press(el, 1000 + 100 * i, i === 0 ? HERE : at);
      if (goes) comes(app, 1040 + 100 * i);
      return goes;
    });
  };
  expect([quickly(menu, card), quickly(menu, undo), quickly(undo, undo)]).toEqual([[true, false, false], [true, false, false], [true, true, true]]);
  expect(quickly(menu, card, AWAY)[1], "a card he goes to").toBe(true);
});

// Regression (a day off on a phone, 2026-12-25): the second of two taps on the lamp picked up the card that lay under it on the page the first had opened.
it("nor does the second tap pick up what lies there on the page that the first one opened or shut, whichever of the two the page heard late", () => {
  const door = new El({ button: "", "data-ask-off": "study" }), look = new El({ "data-region": "dayoff-look" }), card = new El({ button: "", "data-pick-up": "upgrade:1" }, look);
  const opens = () => { aim = new Aim(); expect(press(door, 1000, HERE, true)).toBe(true); };
  const drawn = () => aim.came(look as unknown as Element, 1240, 1210);
  opens();
  drawn();
  expect([press(card, 1300, HERE, true), press(card, 1310, AWAY, true)]).toEqual([false, true]);
  opens();
  drawn();
  expect([press(card, 1240 + SETTLE_MS, HERE, true), click(card, 1300 + SETTLE_MS)], "once it has stood there").toEqual([true, true]);
  // Both came down on the door, and its page came before the second was let go.
  opens();
  expect(press(door, 1150, HERE, true)).toBe(true);
  drawn();
  expect(click(card, 1250)).toBe(false);
  // The other way round: what the first tap shut lay over the card.
  const over = new El({ "data-region": "picked-up" });
  aim = new Aim();
  press(new El({ button: "" }, over), 1000, HERE, true);
  aim.goes(over as unknown as Node, 1100);
  expect([press(card, 1200, HERE, true), press(card, 1100 + SETTLE_MS, HERE, true)]).toEqual([false, true]);
});

// Regression (a run on film, 2026-12-24): a card of the folder pressed in its first half second did nothing and said nothing.
it("a press on an offer that lies face down still is kept and takes it once it has turned over, but not after another press", () => {
  const THERE = { x: 700, y: 470 };
  for (const other of [false, true]) {
    const reward = new El({ "data-region": "reward" }), offer = new El({ "data-action-key": "take:1" }, reward, [600, 200, 1100, 700]);
    offer.offered = offer.down = true;
    aim = new Aim();
    aim.moved(HERE);
    press(new El({ "data-select": "7" }, new El({ "data-region": "encounter" })), 1000, HERE);
    comes(reward, 1040);
    aim.drawn(offer as unknown as Element, 1240);
    frames = [];
    aim.moved(THERE);
    expect(press(offer, 1240 + LIES_MS, THERE), "the page hears it").toBe(true);
    expect(click(offer, 1400), "and it is not taken unseen").toBe(false);
    goesOn(1420, 1500, 1580);
    expect(offer.clicks).toBe(0);
    if (other) press(new El({}), 1590, HERE);
    offer.down = false;
    goesOn(1600, 1620, 1640);
    expect(offer.clicks).toBe(other ? 0 : 1);
  }
});
