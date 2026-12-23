// A press spends only what he saw under it (shared/ui/aim.ts). Regression (a player of the whole run, 2026-12-22): he was
// clicking on through the pictures between the acts, the office came up with somebody's three answers, and the click
// took the middle one.

import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { Aim, SETTLE_MS, STAND_MS, STILL_MS, STILL_PX } from "../../src/shared/ui/aim.ts";

type Box = { readonly left: number; readonly top: number; readonly right: number; readonly bottom: number };
const ALL: Box = { left: 0, top: 0, right: 1728, bottom: 934 };

/** An element of the page as the rule reads one: its attributes, what it stands in, and where. */
class El {
  attrs: Readonly<Record<string, string>>;
  readonly parentElement: El | null;
  box: Box;
  constructor(attrs: Readonly<Record<string, string>>, parentElement: El | null = null, box: Box = ALL) {
    this.attrs = attrs;
    this.parentElement = parentElement;
    this.box = box;
  }
  matches(selector: string): boolean {
    return selector.split(", ").some((s) => {
      const [, name, value] = /^\[([\w-]+)(?:="?([^"\]]*)"?)?\]$/.exec(s)!;
      return name! in this.attrs && (value === undefined || this.attrs[name!] === value);
    });
  }
  closest(selector: string): El | null {
    return this.matches(selector) ? this : (this.parentElement?.closest(selector) ?? null);
  }
  getAttribute(name: string): string | null {
    return this.attrs[name] ?? null;
  }
  hasAttribute(name: string): boolean {
    return name in this.attrs;
  }
  getBoundingClientRect(): Box {
    return this.box;
  }
}
const at = (el: El): EventTarget => el as unknown as EventTarget;

const HERE = { x: 1050, y: 470 };
const picture = new El({ "data-region": "cutscene", "data-panel": "2" });

describe("a press on a page that has just followed another", () => {
  let aim: Aim;
  let office: El;
  let middle: El;
  beforeAll(() => void vi.stubGlobal("Element", El));
  afterAll(() => void vi.unstubAllGlobals());
  beforeEach(() => {
    aim = new Aim();
    office = new El({ "data-region": "caller" });
    middle = new El({ "data-action-key": "answer:2" }, office, { left: 788, top: 436, right: 1322, bottom: 516 });
    // The last picture clicked on at 1000; the office drawn at 1040.
    expect(aim.press(at(picture), 1000, HERE)).toBe(true);
    aim.came(office, 1040, 1010);
  });

  it("does not take the answer that came up under his hand till it has stood there", () => {
    for (const ms of [120, 400, 700, 1000, 1300, 1600]) expect(aim.press(at(middle), 1040 + ms, HERE), `${ms} ms after it came`).toBe(false);
  });

  // Regression (a player, 2026-12-23): each press in vain began the wait again, so a hand clicking on every 1.2 s got
  // nothing from an answer standing lit, 12 times over.
  it("and then takes the next press that begins on it, however many went before", () => {
    const took = [1200, 2400, 3600].map((ms) => aim.press(at(middle), 1040 + ms, HERE));
    expect(took).toEqual([1200, 2400, 3600].map((ms) => ms >= STILL_MS));
    expect(aim.click(at(middle), 1040 + 3680)).toBe(true);
  });

  it("takes it sooner once his hand has moved, and not before the page has stood a moment", () => {
    aim.moved({ x: HERE.x + STILL_PX + 10, y: HERE.y });
    aim.moved(HERE);
    expect(aim.press(at(middle), 1040 + SETTLE_MS - 10, HERE)).toBe(false);
    expect(aim.press(at(middle), 1040 + SETTLE_MS, HERE)).toBe(true);
  });

  it("takes one he goes to elsewhere at once: he saw it come", () => {
    const first = new El({ "data-action-key": "answer:1" }, office, { left: 788, top: 200, right: 1322, bottom: 280 });
    expect(aim.press(at(first), 1200, { x: 1000, y: 240 })).toBe(true);
  });

  // Regression (a player, 2026-12-23): the page still moved, and the answer that slid under his hand was taken.
  it("takes no answer until it stands where it is drawn, wherever his hand comes from", () => {
    const [marks, coat] = [{ left: 788, top: 540, right: 1322, bottom: 640 }, { left: 788, top: 436, right: 1322, bottom: 536 }];
    const answer = new El({ "data-action-key": "answer:coat" }, office, coat);
    const there = { x: 1000, y: 580 };
    aim.drawn(answer as unknown as Element, 2000);
    expect(aim.press(at(answer), 2000 + STAND_MS, { x: 1000, y: 480 })).toBe(true);
    answer.box = marks;
    expect(aim.press(at(answer), 2500, there), "it slides, and nobody has noted where to").toBe(false);
    aim.drawn(answer as unknown as Element, 2520);
    expect(aim.press(at(answer), 2520 + STAND_MS - 20, there)).toBe(false);
    expect(aim.press(at(answer), 2520 + STAND_MS, there)).toBe(true);
  });

  it("nor a click whose press came down on something else, or on the answer that stood there before", () => {
    const late = 1040 + STILL_MS + SETTLE_MS;
    aim.press(at(new El({})), late, HERE);
    expect(aim.click(at(middle), late + 80)).toBe(false);
    expect(aim.press(at(middle), late + STILL_MS, HERE)).toBe(true);
    middle.attrs = { "data-action-key": "answer:3" };
    expect(aim.click(at(middle), late + STILL_MS + 80)).toBe(false);
  });

  it("nor does a click go to what came up between its press and its lift", () => {
    expect(aim.click(at(middle), 1100)).toBe(false);
    aim.press(at(middle), 1040 + STILL_MS, HERE);
    expect(aim.click(at(middle), 1040 + STILL_MS + 80)).toBe(true);
  });

  it("nor does the second of two quick clicks turn the next picture", () => {
    aim.came(picture, 3000, 2990);
    aim.press(at(new El({})), 2980, HERE);
    expect(aim.press(at(picture), 3200, HERE)).toBe(false);
    expect(aim.press(at(picture), 3000 + SETTLE_MS, HERE)).toBe(true);
  });

  it("leaves a fight's cards and men as quick as he is", () => {
    const fight = new El({ "data-region": "encounter" });
    const man = new El({ "data-action-key": "play:1:2" }, fight);
    aim.came(fight, 5000);
    expect(aim.press(at(man), 5050, HERE)).toBe(true);
    const end = new El({ "data-action-key": "end", "data-move-on": "end-turn" }, fight);
    expect(aim.press(at(end), 5100, HERE), "but END TURN, come up where he pressed, waits a moment").toBe(false);
  });
});
