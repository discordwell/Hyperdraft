// A press made while one page gives way to the next (src/ui/kept-press.ts): whose it is, on a window and two pages stood
// in by event targets. The browser's own page, picture and click are gfx/input/turn.touch.spec.ts.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Pages } from "../src/ui/kept-press.ts";
import { byHand, isKept, keepPresses } from "../src/ui/kept-press.ts";

/** A thing on a page: a control by its name, an action by its key, or bare ground. */
class Thing extends EventTarget {
  private readonly attrs: Readonly<Record<string, string>>;
  private readonly at: number;
  constructor(attrs: Readonly<Record<string, string>>, at = 400) {
    super();
    this.attrs = attrs;
    this.at = at;
  }
  getAttribute(name: string): string | null { return this.attrs[name] ?? null; }
  /** Every thing here stands at 380 to 420 each way, or where it is told. */
  getBoundingClientRect() { return { left: this.at - 20, top: 380, right: this.at + 20, bottom: 420 }; }
  contains(other: unknown): boolean { return other === this; }
  closest(sel: string): Thing | null { return Object.entries(this.attrs).some(([a, is]) => sel.includes(`[${a}]`) || sel.includes(`[${a}="${is}"]`) || (a === "data-control" && sel.includes("button"))) ? this : null; }
}
const control = (name: string, at?: number) => new Thing({ "data-control": name }, at);
const action = (key: string) => new Thing({ "data-action-key": key });
const ground = () => new Thing({});

beforeEach(() => {
  vi.stubGlobal("Element", Thing);
  vi.stubGlobal("window", undefined);
  vi.stubGlobal("MouseEvent", class extends Event { readonly detail: number; constructor(type: string, init: MouseEventInit) { super(type, init); this.detail = init.detail ?? 0; } });
});
afterEach(() => void vi.unstubAllGlobals());

/**
 * A page that turned by a press at 100, 100, with `goes` under the pointer at 400, 400 and `comes` there once it has turned.
 * `over`: a sign there that is a picture of its own meanwhile, so that the browser gives its presses to `comes`. `undo`: the
 * UNDO of either.
 */
function turning(goes: Thing, comes: Thing, more: Partial<{ -readonly [K in keyof Pages]: Pages[K] }> = {}, over: Thing | null = null, undo?: { readonly goes: Thing; readonly comes: Thing }) {
  const win = new EventTarget(), after: (() => void)[] = [], clicks: string[] = [];
  let seen = () => {}, now = 1000, early = false, stands = comes;
  const nowhere = ground();
  const store = { turning: "goes" as Pages["turning"], turnedBy: { x: 100, y: 100, at: 900 }, waits: false, interceptsInput: () => false, undoesNow: () => true, endsOpening: () => false, page: { follow: (fn: () => void) => ((seen = fn), () => {}) }, ...more };
  (over ?? comes).addEventListener("click", (e) => clicks.push(isKept(e) ? "kept" : "other"));
  undo?.comes.addEventListener("click", (e) => clicks.push(isKept(e) ? "undone" : "other"));
  keepPresses(store, win as unknown as Window, { under: () => (store.turning === "comes" ? nowhere : stands) as unknown as Element, sign: () => (store.turning === "goes" ? null : over) as unknown as Element | null, undo: () => ((store.turning === "goes" ? undo?.goes : undo?.comes) ?? null) as unknown as Element | null, next: (then) => void after.push(then), fell: (on) => on === nowhere });
  const tell = (type: string, x: number, y: number, id = 1) => {
    const e = Object.assign(new Event(type), { clientX: x, clientY: y, pointerId: id, button: 0, isPrimary: true });
    Object.defineProperty(e, "timeStamp", { value: (now += 40) });
    Object.defineProperty(e, "target", { value: store.turning === "goes" ? goes : store.turning === "comes" && !early ? nowhere : comes });
    win.dispatchEvent(e);
    for (const then of after.splice(0)) then();
  };
  /** The presses that what lies beneath heard. */
  let beneath = 0;
  win.addEventListener("pointerdown", () => void beneath++);
  return {
    clicks,
    beneath: () => beneath,
    down: (x = 400, y = 400) => tell("pointerdown", x, y),
    up: (x = 400, y = 400) => tell("pointerup", x, y),
    /** He waits so long before the next, ms. */
    rests: (ms: number) => void (now += ms),
    /** The page that comes is drawn and not on the glass; `takes`: the browser gives it its presses already. */
    drawn: (takes = false) => {
      store.turning = "comes";
      early = takes;
    },
    comes: () => {
      store.turning = "came";
      seen();
      while (after.length > 0) after.shift()!();
    },
    /** What was pressed turns the page again. */
    goes: () => void (store.turning = "goes"),
    /** Another thing stands under the pointer. */
    now: (thing: Thing) => void (stands = thing),
  };
}

describe("a press made while the page turns", () => {
  // Regression (a game's lead, 2026-12-23): it was lost.
  it("is the next page's once that stands there, made whole before it or let go after", () => {
    const whole = turning(ground(), control("start"));
    whole.down();
    whole.up();
    expect(whole.clicks, "the page is not there yet").toEqual([]);
    whole.comes();
    whole.comes();
    expect(whole.clicks).toEqual(["kept"]);
    const across = turning(ground(), action("play:1"));
    across.down();
    across.comes();
    expect(across.clicks, "still down").toEqual([]);
    across.up();
    expect(across.clicks).toEqual(["kept"]);
  });

  it("is one press for two quick ones, and gives way to one made on the page that came", () => {
    const twice = turning(ground(), control("start"));
    for (let i = 0; i < 2; i++) (twice.down(402, 400), twice.up(402, 400));
    twice.comes();
    expect(twice.clicks).toEqual(["kept"]);
    const again = turning(ground(), control("start"));
    again.down();
    again.up();
    again.down();
    again.comes();
    again.up();
    expect(again.clicks).toEqual(["kept"]);
  });

  it("is nobody's where it was not meant for that page", () => {
    const pressed = (goes: Thing, comes: Thing, more: Parameters<typeof turning>[2] = {}, [x, y, to]: readonly [number, number, number?] = [400, 400]) => {
      const p = turning(goes, comes, more);
      p.down(x, y);
      p.up(to ?? x, y);
      p.comes();
      return p.clicks;
    };
    expect(pressed(ground(), control("start"), {}, [110, 104]), "the second of the two that turned the page").toEqual([]);
    expect(pressed(ground(), control("start"), { turnedBy: null }), "the page turned by itself").toEqual([]);
    expect(pressed(ground(), control("start"), { waits: true }), "the page says that it waits").toEqual([]);
    expect(pressed(ground(), action("play:1"), { interceptsInput: () => true }), "a fight's opening").toEqual([]);
    expect(pressed(ground(), control("start"), {}, [400, 400, 440]), "a drag").toEqual([]);
    expect(pressed(ground(), ground()), "nothing there takes a press").toEqual([]);
    expect(pressed(control("settings"), control("start")), "he pressed what he saw").toEqual([]);
    expect(pressed(action("take:0"), action("take:0")), "an action of that page, by the same key on this one").toEqual([]);
    expect(pressed(control("deck"), control("deck")), "a control that stands on both").toEqual(["kept"]);
  });
});

// Regression (2026-12-24, walked): a press on the map's sign as a won fight turned into its three cards was lost for a third of a second.
it("as a page turns by itself, a press on a sign that opens something over any page is kept, and no other", () => {
  const map = () => new Thing({ "data-control": "map", "data-opens-over": "" });
  const pressed = (goes: Thing, comes: Thing, more = {}) => {
    const page = turning(goes, comes, { turnedBy: null, ...more });
    page.down();
    page.up();
    page.comes();
    return page.clicks;
  };
  expect(pressed(ground(), map()), "over the picture of the page that goes").toEqual(["kept"]);
  expect(pressed(map(), map())).toEqual(["kept"]);
  expect(pressed(ground(), map(), { interceptsInput: () => true }), "what plays there waits under the map").toEqual(["kept"]);
  expect(pressed(control("end-turn"), map()), "it was another control's").toEqual([]);
  expect(pressed(ground(), action("takeCard:1"))).toEqual([]);
  expect(pressed(ground(), control("skip"))).toEqual([]);
});

// Regression (`yard playable`, 2026-12-24): UNDO pressed half a second after a card was taken, as the page turned into the map,
// took nothing back: the browser shows a picture of the page that goes, so the press named no control, and the map began with a
// replay. UNDO takes every press, however fast it follows (app/App.tsx).
it("UNDO pressed while the page turns takes back, whatever turned it and whatever the next page begins with", () => {
  const both = () => ({ goes: control("undo"), comes: control("undo") });
  const pressed = (goes: Thing, more = {}, at: readonly [number, number] = [400, 400], comes: Thing = ground()) => {
    const page = turning(goes, comes, more, null, both());
    page.down(...at);
    page.up(...at);
    page.comes();
    page.comes();
    return page.clicks;
  };
  expect(pressed(ground()), "its place on the next page may be another").toEqual(["undone"]);
  expect(pressed(ground(), { interceptsInput: () => true }), "over a replay").toEqual(["undone"]);
  expect(pressed(ground(), { turnedBy: null }), "the page turned by itself").toEqual(["undone"]);
  expect(pressed(ground(), { turnedBy: { x: 400, y: 400, at: 900 } }), "the second of two quick ones on it").toEqual(["undone"]);
  expect(pressed(ground(), { interceptsInput: () => true, undoesNow: () => false }), "what plays cannot be taken back").toEqual([]);
  expect(pressed(ground(), { interceptsInput: () => true }, [300, 300]), "not on it").toEqual([]);
  expect(pressed(control("undo")), "the page that goes is no picture yet, and its UNDO has taken it").toEqual([]);
});

// Regression (two who took this in, 2026-12-24): of six quick presses on UNDO over one change of page five took a step back.
it("UNDO pressed over and over while the page turns takes a step back for each, on the page the one before led to", () => {
  const undo = control("undo"), page = turning(ground(), ground(), {}, null, { goes: undo, comes: undo });
  const press = (times: number) => {
    for (let i = 0; i < times; i++) (page.down(), page.up());
  };
  press(3);
  expect(page.clicks).toEqual([]);
  page.comes();
  expect(page.clicks, "steps within one page").toHaveLength(3);
  // Each step leads to another page from here on.
  undo.addEventListener("click", page.goes);
  page.goes();
  press(2);
  page.comes();
  expect(page.clicks).toHaveLength(4);
  press(1);
  for (let pages = 0; pages < 3; pages++) page.comes();
  expect(new Set(page.clicks)).toEqual(new Set(["undone"]));
  expect(page.clicks, "one of the two is left as he presses once more").toHaveLength(6);
});

// Regression (2026-12-24, in a browser): a reward has its UNDO on one side and the fight it leads back to on the other. Of six
// quick presses one took a step back, and the others fell on what the fight has there. (2026-12-25, a player's look by finger):
// pressed twice a third of a second apart, or slower, on a held card's sheet, it took one step back and opened the map.
it("UNDO pressed again where it stood is UNDO's, wherever the page it led to has its own", () => {
  const undo = control("undo"), page = turning(undo, action("play:1"), {}, null, { goes: undo, comes: control("undo", 800) });
  const press = () => (page.down(), page.up());
  press();
  expect([page.clicks, page.beneath()], "the page's own UNDO has taken the first").toEqual([[], 1]);
  page.drawn();
  press();
  page.comes();
  expect(page.clicks, "made on the picture of the page that goes").toEqual(["undone"]);
  press();
  press();
  expect([page.clicks, page.beneath()], "made on the page that came").toEqual([["undone", "undone", "undone"], 1]);
  page.rests(600);
  press();
  expect([page.clicks.length, page.beneath()], "slower than a double click").toEqual([4, 1]);
  page.rests(2000);
  press();
  expect([page.clicks.length, page.beneath()], "later it is a press on what stands there").toEqual([4, 2]);
});

// Regression (2026-12-24, in a browser): the page that comes is drawn for a while before it stands on the glass, and a press
// made or let go then fell on neither page.
it("a press made or let go before the page that is drawn stands on the glass is that page's, once", () => {
  const map = () => new Thing({ "data-control": "map", "data-opens-over": "" });
  const made = turning(ground(), map(), { turnedBy: null });
  made.drawn();
  made.down();
  made.up();
  expect(made.clicks, "it does not stand there yet").toEqual([]);
  made.comes();
  expect(made.clicks).toEqual(["kept"]);
  const letGo = turning(ground(), control("start"));
  letGo.down();
  letGo.drawn();
  letGo.up();
  letGo.comes();
  expect(letGo.clicks).toEqual(["kept"]);
  const took = turning(ground(), map());
  took.drawn(true);
  took.down();
  took.up();
  took.comes();
  expect(took.clicks, "the page took it itself").toEqual([]);
});

// Regression (2026-12-24, a map left for its Shop as soon as it was drawn): each page is made whole under the picture of the one before
// it, for two or three frames where all of it is here, and a press made in them went nowhere.
it("a press made while the next page is made whole is that page's just after the one that turned it, and later is on what is seen", () => {
  const pressed = (turnedBy: Pages["turnedBy"]) => {
    const page = turning(ground(), action("travel:shop"), { waits: true, turnedBy });
    page.drawn();
    page.down();
    page.up();
    expect(page.clicks).toEqual([]);
    page.comes();
    return page.clicks;
  };
  expect(pressed({ x: 100, y: 100, at: 900 })).toEqual(["kept"]);
  expect(pressed({ x: 100, y: 100, at: -900 })).toEqual([]);
  expect(pressed(null), "the page turned by itself").toEqual([]);
});

// Regression (2026-12-24, a map's Shop pressed as the page of a fight's pay turned into that map): the map began with what it
// was paid, and the press was dropped, where one made a moment later ended that and went to the Shop.
it("a press kept for a page that begins with something that plays ends it, and is on what stands there then", () => {
  const pressed = (comes: Thing, then: Thing = comes) => {
    let plays = true;
    const page = turning(ground(), comes, { interceptsInput: () => plays, endsOpening: () => { page.now(then); return !(plays = false); } });
    page.down();
    page.up();
    page.comes();
    return { clicks: page.clicks, plays };
  };
  expect(pressed(action("travel:shop"))).toEqual({ clicks: ["kept"], plays: false });
  expect(pressed(ground()), "on nothing it ends nothing").toEqual({ clicks: [], plays: true });
  expect(pressed(action("travel:shop"), action("travel:rest")), "another thing stands there then").toEqual({ clicks: [], plays: false });
});

// Regression (2026-12-24, in a browser): it stood in the corner through the whole turn, and a press on it was one on the
// page beneath: nothing opened, and in a fight it was the first press of play.
it("a press on a sign that is a picture of its own while the page turns is the sign's, and nothing beneath hears it", () => {
  const map = () => new Thing({ "data-control": "map", "data-opens-over": "" });
  const live = turning(ground(), action("play:1"), { turnedBy: null }, map());
  live.comes();
  live.down();
  live.up();
  expect([live.clicks, live.beneath()]).toEqual([["kept"], 0]);
  const early = turning(ground(), action("play:1"), {}, map());
  early.drawn();
  early.down();
  early.up();
  expect(early.clicks).toEqual([]);
  early.comes();
  expect(early.clicks).toEqual(["kept"]);
  const twice = turning(ground(), action("play:1"), { turnedBy: { x: 400, y: 400, at: 1000 } }, map());
  twice.comes();
  twice.down();
  twice.up();
  expect([twice.clicks, twice.beneath()], "the second of the two that turned the page").toEqual([[], 0]);
  const elsewhere = turning(ground(), action("play:1"));
  elsewhere.comes();
  elsewhere.down();
  elsewhere.up();
  expect([elsewhere.clicks, elsewhere.beneath()], "the page takes its own").toEqual([[], 1]);
});

it("a page turns by the last press where that was just now", () => {
  const press = { x: 1, y: 1, at: 1000 };
  expect([byHand(press, 1010), byHand(press, 1500), byHand(press, 1700), byHand(null, 10)]).toEqual([press, press, null, null]);
});
