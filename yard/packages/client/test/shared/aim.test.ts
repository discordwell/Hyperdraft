// A press spends only what he saw under it (shared/ui/aim.ts). Regression (a player of the whole run, 2026-12-22): he was
// clicking on through the pictures between the acts, the office came up with somebody's three answers, and the click
// took the middle one. And (a player's first half hour, 2026-12-23): clicking the opening's pictures on at about one a
// second, his first turn was over before he had seen the room, the question END TURN asks answered too.

import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { Aim, LIES_MS, SETTLE_MS, STAND_MS, STILL_PX } from "../../src/shared/ui/aim.ts";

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
    return selector.replace(/^button:enabled:is\((.*)\)$/, "$1").split(", ").some((s) => {
      if (s === "button") return "button" in this.attrs;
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
  querySelectorAll(): El[] {
    return [];
  }
  contains(other: El): boolean {
    return other === this || (other.parentElement !== null && this.contains(other.parentElement));
  }
  isConnected = true;
  /** Something offered that is turned over, whether it lies face down still, and how often it has been taken. */
  offered = false;
  down = false;
  clicks = 0;
  click(): void {
    this.clicks++;
  }
  querySelector(selector: string): { getAnimations: () => object[] } | null {
    return selector === ".turn-face" && this.offered ? { getAnimations: () => (this.down ? [{ animationName: "turns-up", playState: "running" }] : []) } : null;
  }
  /** How often it has begun to come to its light: from the dark, each time. */
  dark = 0;
  animate(): object {
    this.dark++;
    const from = (): void => void this.dark++;
    return { set currentTime(_: number) { from(); }, get currentTime() { return 0; }, playState: "running", effect: { getTiming: () => ({ duration: 1 }) }, finish: () => {}, updatePlaybackRate: () => {}, play: () => {}, pause: () => {} };
  }
}
const at = (el: El): EventTarget => el as unknown as EventTarget;

const HERE = { x: 1050, y: 470 };
const picture = new El({ "data-region": "cutscene", "data-panel": "2" });

describe("END TURN, come up under a hand that turned the pictures before it", () => {
  const CORNER = { x: 1688, y: 892 };
  const END: Box = { left: 1505, top: 845, right: 1710, bottom: 925 };
  let aim: Aim;
  let fight: El;
  let corner: El;
  let end: El;
  beforeAll(() => {
    vi.stubGlobal("Element", El);
    vi.stubGlobal("requestAnimationFrame", () => 0);
  });
  afterAll(() => void vi.unstubAllGlobals());
  /** The fight comes at `ms`, and is drawn there. */
  const comes = (ms: number) => {
    aim.turned(at(new El({})) as unknown as Element);
    aim.came(fight, ms, ms);
  };
  beforeEach(() => {
    aim = new Aim();
    fight = new El({ "data-region": "encounter" });
    corner = new El({ "data-region": "end-turn" }, fight, END);
    end = new El({ "data-action-key": "end", "data-move-on": "end-turn" }, corner, END);
  });

  it("takes none of the clicks that go on at one a second, and takes the one he comes back to it for", () => {
    aim.moved(CORNER);
    expect(aim.press(at(picture), 1000, CORNER)).toBe(true);
    comes(1040);
    for (const ms of [2000, 3000, 4000, 9000, 60_000]) expect(aim.press(at(end), ms, { x: CORNER.x + 3, y: CORNER.y - 2 }), `at ${ms}`).toBe(false);
    aim.moved({ x: 900, y: 700 });
    aim.moved(CORNER);
    expect(aim.press(at(end), 60_400, CORNER)).toBe(true);
    // The question it asks stands in its place, and is his to answer there.
    const anyway = new El({ "data-action-key": "end", "data-move-on": "end-turn" }, corner, END);
    aim.came(anyway, 60_410, 60_410);
    expect(aim.press(at(anyway), 60_600, CORNER)).toBe(false);
    expect(aim.press(at(anyway), 60_410 + SETTLE_MS, CORNER)).toBe(true);
  });

  it("nor while the hand is dealt", () => {
    comes(1040);
    corner.attrs = { ...corner.attrs, "data-dealing": "true" };
    expect(aim.press(at(end), 2000, CORNER)).toBe(false);
    corner.attrs = { "data-region": "end-turn" };
    expect(aim.press(at(end), 2100, CORNER)).toBe(true);
  });
});

describe("a press on a page that has just followed another", () => {
  let aim: Aim;
  let office: El;
  let middle: El;
  beforeAll(() => {
    vi.stubGlobal("Element", El);
    vi.stubGlobal("requestAnimationFrame", () => 0);
  });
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

  it("takes no second press of a double click on the page the first one opened, and lets his hand go on from elsewhere", () => {
    const app = new El({ "data-region": "app" });
    const card = new El({ "data-select": "1" }, new El({ "data-region": "encounter" }, app));
    aim = new Aim();
    const opens = () => {
      expect(aim.press(at(new El({ "data-control": "tutorial" }, app)), 1000, HERE)).toBe(true);
      aim.turned(at(app) as unknown as Element);
      aim.came(app, 1040, 1010);
    };
    opens();
    expect(aim.press(at(card), 1180, { x: HERE.x + 2, y: HERE.y })).toBe(false);
    expect(aim.press(at(card), 1200, { x: HERE.x + 300, y: HERE.y }), "a card he goes to").toBe(true);
    aim = new Aim();
    opens();
    expect(aim.press(at(card), 1040 + SETTLE_MS, HERE)).toBe(true);
  });

  // Regression (somebody who tried to break UNDO, 2026-12-24): six quick clicks on it took one step back, for each brings a page.
  it("takes every press on UNDO after UNDO, however quick, and none on an UNDO that came up under a double click", () => {
    const app = new El({ "data-region": "app" });
    const undo = new El({ "data-control": "undo" }, app);
    const quickly = (first: El): boolean[] => {
      aim = new Aim();
      return [first, undo, undo].map((el, i) => {
        const goes = aim.press(at(el), 1000 + 100 * i, HERE);
        if (goes) {
          aim.turned(at(app) as unknown as Element);
          aim.came(app, 1040 + 100 * i, 1010 + 100 * i);
        }
        return goes;
      });
    };
    expect(quickly(undo)).toEqual([true, true, true]);
    expect(quickly(new El({ "data-control": "settings" }, app))).toEqual([true, false, false]);
  });

  // Regression (a day off on a phone, 2026-12-25): the second of two taps on the lamp picked up the card that lay under it on the page the first had opened.
  it("nor picks up with it what lies there on the page that the first one opened, whichever of the two the page heard late", () => {
    const door = new El({ button: "", "data-ask-off": "study" });
    const card = new El({ button: "", "data-pick-up": "upgrade:1" }, new El({ "data-region": "dayoff-look" }));
    const opens = () => {
      aim = new Aim();
      expect(aim.press(at(door), 1000, HERE, true)).toBe(true);
    };
    const drawn = () => aim.came(card.parentElement!, 1240, 1210);
    opens();
    drawn();
    expect(aim.press(at(card), 1300, HERE, true)).toBe(false);
    expect(aim.press(at(card), 1310, { x: HERE.x + 300, y: HERE.y }, true), "a card he goes to").toBe(true);
    opens();
    drawn();
    expect(aim.press(at(card), 1240 + SETTLE_MS, HERE, true), "once it has stood there").toBe(true);
    expect(aim.click(at(card), 1240 + SETTLE_MS + 60)).toBe(true);
    // Both came down on the door, and its page came before the second was let go.
    opens();
    expect(aim.press(at(door), 1150, HERE, true)).toBe(true);
    drawn();
    expect(aim.click(at(card), 1250)).toBe(false);
  });
});

// Regression (a run on film, 2026-12-24): a card of the folder pressed in its first half second did nothing and said nothing.
describe("a press on an offer that lies face down still", () => {
  const THERE = { x: 700, y: 470 };
  let aim: Aim;
  let offer: El;
  let frames: ((at: number) => void)[];
  /** The page's frames up to `at`. */
  const goesOn = (at: number) => { for (const f of frames.splice(0)) f(at); };
  beforeAll(() => {
    vi.stubGlobal("Element", El);
    vi.stubGlobal("requestAnimationFrame", (f: (at: number) => void) => frames.push(f));
  });
  afterAll(() => void vi.unstubAllGlobals());
  /** The killing card is let go where his hand is at 1000; the folder is drawn at 1040, and the offer stands in it from 1240 and has turned at 1600. */
  beforeEach(() => {
    frames = [];
    aim = new Aim();
    aim.moved(HERE);
    aim.press(at(new El({ "data-select": "7" }, new El({ "data-region": "encounter" }))), 1000, HERE);
    const reward = new El({ "data-region": "reward" });
    offer = new El({ "data-action-key": "take:1" }, reward, { left: 600, top: 200, right: 1100, bottom: 700 });
    offer.offered = offer.down = true;
    aim.turned(at(reward) as unknown as Element);
    frames = [];
    aim.came(reward, 1040, 1010);
    aim.drawn(offer as unknown as Element, 1240);
  });
  const pressed = (ms: number, p = THERE): boolean => aim.press(at(offer), ms, p) && aim.click(at(offer), ms + 60);

  it("is kept, and takes it when it has turned over, once", () => {
    aim.moved(THERE);
    expect(aim.press(at(offer), 1240 + LIES_MS, THERE), "the page hears it").toBe(true);
    expect(aim.click(at(offer), 1400), "and it is not taken unseen").toBe(false);
    for (const ms of [1420, 1500, 1580]) goesOn(ms);
    expect(offer.clicks).toBe(0);
    offer.down = false;
    for (const ms of [1600, 1620, 1640]) goesOn(ms);
    expect(offer.clicks).toBe(1);
  });

  it("is dropped where he presses something else before it is taken", () => {
    aim.moved(THERE);
    expect(pressed(1400)).toBe(false);
    aim.press(at(new El({})), 1450, HERE);
    offer.down = false;
    for (const ms of [1600, 1620, 2000]) goesOn(ms);
    expect(offer.clicks).toBe(0);
  });
});
