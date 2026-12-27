// A press made while one page gives way to the next (src/ui/kept-press.ts): whose it is, on a window and two pages stood
// in by event targets. The browser's own page, picture and click are gfx/input/turn.touch.spec.ts.

import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { Pages } from "../src/ui/kept-press.ts";
import { isKept } from "../src/ui/click.ts";
import { byHand, keepPresses } from "../src/ui/kept-press.ts";

/** A thing on a page: a control by its name, an action by its key, or bare ground; 40 px each way round `at`, 400. */
class Thing extends EventTarget {
  private readonly attrs: Readonly<Record<string, string>>;
  private readonly at: number;
  constructor(attrs: Readonly<Record<string, string>> = {}, at = 400) {
    super();
    this.attrs = attrs;
    this.at = at;
  }
  getAttribute(name: string): string | null { return this.attrs[name] ?? null; }
  getBoundingClientRect() { return { left: this.at - 20, top: 380, right: this.at + 20, bottom: 420 }; }
  contains(other: unknown): boolean { return other === this; }
  closest(sel: string): Thing | null { return Object.entries(this.attrs).some(([a, is]) => sel.includes(`[${a}]`) || sel.includes(`[${a}="${is}"]`) || (a === "data-control" && sel.includes("button"))) ? this : null; }
}
const control = (name: string, at?: number) => new Thing({ "data-control": name }, at), action = (key: string) => new Thing({ "data-action-key": key }), ground = () => new Thing();
/** A sign that opens something over any page. */
const map = () => new Thing({ "data-control": "map", "data-opens-over": "" });

beforeEach(() => {
  vi.stubGlobal("Element", Thing);
  vi.stubGlobal("window", undefined);
  vi.stubGlobal("MouseEvent", class extends Event { readonly detail: number; constructor(type: string, init: MouseEventInit) { super(type, init); this.detail = init.detail ?? 0; } });
});
afterEach(() => void vi.unstubAllGlobals());

/**
 * A page turned by a press at 100, 100, just before. Under the pointer at 400, 400 stands `goes`, and `comes` once it has turned. `over`: a sign there that is a
 * picture of its own meanwhile, so that the browser gives its presses to `comes`. `undo`: the UNDO of either. `then`: what stands there once the opening has ended. `leads`: UNDO turns the page again.
 */
type World = Partial<Pages> & { readonly goes?: Thing; readonly comes?: Thing; readonly over?: Thing; readonly undo?: readonly [goes: Thing, comes: Thing]; readonly then?: Thing; readonly leads?: true };
/** What he and the page do: the page that comes is drawn and not on the glass (`takes`: the browser gives it its presses already), or it stands there. */
type Step = "down" | "up" | "press" | "aside" | "twice" | "drag" | "drawn" | "takes" | "comes" | "rests";

/** Goes through the steps and tells what came of them, in order: each page that came, each click made for a kept press, and each press that what lies beneath heard. */
function told({ goes = ground(), comes = ground(), over, undo, then, leads, ...more }: World, steps: string): string {
  const win = new EventTarget(), after: (() => void)[] = [], out: string[] = [], nowhere = ground();
  let seen = () => {}, now = 1000, early = false, stands = comes, plays = more.interceptsInput?.() ?? false;
  const ends = more.endsOpening ?? (() => then !== undefined && ((stands = then), !(plays = false)));
  const store = { turning: "goes" as Pages["turning"], turnedBy: { x: 100, y: 100, at: 900 }, waits: false, undoesNow: () => true, page: { follow: (fn: () => void) => ((seen = fn), () => {}) }, ...more, interceptsInput: () => plays, endsOpening: ends };
  for (const [on, says] of [[over ?? then ?? comes, "kept"], [undo?.[1], "undone"]] as const) on?.addEventListener("click", (e) => out.push(isKept(e) ? says : "other"));
  if (leads) undo?.[1].addEventListener("click", () => void (store.turning = "goes"));
  keepPresses(store, win as unknown as Window, {
    under: () => (store.turning === "comes" ? nowhere : stands) as unknown as Element, sign: () => (store.turning === "goes" ? null : over ?? null) as unknown as Element | null,
    undo: () => (undo?.[store.turning === "goes" ? 0 : 1] ?? null) as unknown as Element | null, next: (next) => void after.push(next), fell: (on) => on === nowhere,
  });
  win.addEventListener("pointerdown", () => out.push("beneath"));
  const settle = () => { while (after.length > 0) after.shift()!(); };
  const tell = (type: string, x: number, y = 400) => {
    const e = Object.assign(new Event(type), { clientX: x, clientY: y, pointerId: 1, button: 0, isPrimary: true });
    Object.defineProperties(e, { timeStamp: { value: (now += 40) }, target: { value: store.turning === "goes" ? goes : store.turning === "comes" && !early ? nowhere : comes } });
    win.dispatchEvent(e);
    settle();
  };
  const press = (x: number, y?: number, to = x) => (tell("pointerdown", x, y), tell("pointerup", to, y));
  const does: Record<Step, () => void> = {
    down: () => tell("pointerdown", 400), up: () => tell("pointerup", 400), press: () => press(400), aside: () => press(300, 300), twice: () => press(110, 104), drag: () => press(400, 400, 440),
    drawn: () => void (store.turning = "comes"), takes: () => ((store.turning = "comes"), void (early = true)), comes: () => ((store.turning = "came"), out.push("|"), seen(), settle()), rests: () => void (now += 400),
  };
  for (const s of steps.split(" ") as Step[]) does[s]();
  return out.filter((o) => o !== "beneath" || steps.includes("rests") || over !== undefined).join(" ");
}
const cases = (rows: readonly (readonly [what: string, world: World, steps: string, told: string])[]) => { for (const [what, world, steps, says] of rows) expect(told(world, steps), what).toBe(says); };

// Regression (a game's lead, 2026-12-23): it was lost.
it("a press made while the page turns is the next page's, once that stands there", () => {
  cases([
    ["made whole before it", { comes: control("start") }, "press comes comes", "| kept |"],
    ["let go after it", { comes: action("play:1") }, "down comes up", "| kept"],
    ["two quick ones are one", { comes: control("start") }, "press press comes", "| kept"],
    ["a control that stands on both", { goes: control("deck"), comes: control("deck") }, "press comes", "| kept"],
    // Regression (2026-12-24, in a browser): a page is drawn for a while before it stands on the glass, and a press made or let go then fell on neither.
    ["made while it is drawn", { comes: map(), turnedBy: null }, "drawn press comes", "| kept"],
    ["let go while it is drawn", { comes: control("start") }, "down drawn up comes", "| kept"],
    // Regression (2026-12-24): each page is made whole under the picture of the one before it, and a press made in those two or three frames went nowhere.
    ["made while it is made whole", { comes: action("travel:shop"), waits: true }, "drawn press comes", "| kept"],
  ]);
});

it("it is nobody's where it was not meant for that page, or that page took it itself", () => {
  const start = control("start");
  cases([
    ["the second of the two that turned the page", { comes: start }, "twice comes", "|"],
    ["the page turned by itself", { comes: start, turnedBy: null }, "press comes", "|"],
    ["the page says that it waits", { comes: start, waits: true }, "press comes", "|"],
    ["it waits, long after the press that turned it", { comes: action("travel:shop"), waits: true, turnedBy: { x: 100, y: 100, at: -900 } }, "drawn press comes", "|"],
    ["a fight's opening", { comes: action("play:1"), interceptsInput: () => true }, "press comes", "|"],
    ["a drag", { comes: start }, "drag comes", "|"],
    ["nothing there takes a press", {}, "press comes", "|"],
    ["he pressed what he saw", { goes: control("settings"), comes: start }, "press comes", "|"],
    ["an action of that page, by the same key on this one", { goes: action("take:0"), comes: action("take:0") }, "press comes", "|"],
    ["the page took it", { comes: map() }, "takes press comes", "|"],
  ]);
  const press = { x: 1, y: 1, at: 1000 };
  expect([byHand(press, 1010), byHand(press, 1700), byHand(null, 10)]).toEqual([press, null, null]);
});

// Regressions (2026-12-24, walked, and in a browser): the map's sign did nothing for a third of a second as a won fight turned into its three cards, and one that is a
// picture of its own through the whole turn gave its press to the page beneath: in a fight, the first press of play.
it("a press on a sign that opens something over any page is the sign's, whatever turned the page, and nothing beneath hears it", () => {
  const by = { turnedBy: null }, over = { ...by, comes: action("play:1") };
  cases([
    ["over the picture of the page that goes", { ...by, comes: map() }, "press comes", "| kept"],
    // Regression (2026-12-27, in a browser): a line of UNDO's list, over the page that turns to show what he points at, did nothing.
    ["a line of UNDO's list", { ...by, comes: new Thing({ "data-way": "1", "data-control": "" }) }, "drawn press comes", "| kept"],
    ["what plays there waits under the map", { ...by, comes: map(), interceptsInput: () => true }, "press comes", "| kept"],
    ["it was another control's", { ...by, goes: control("end-turn"), comes: map() }, "press comes", "|"],
    ["no such sign", { ...by, comes: action("takeCard:1") }, "press comes", "|"],
    ["a picture of its own over the page that came", { ...over, over: map() }, "comes press", "| kept"],
    ["and over the one that is drawn", { comes: action("play:1"), over: map() }, "drawn press comes", "| kept"],
    ["the second of the two that turned the page", { ...over, over: map(), turnedBy: { x: 400, y: 400, at: 1000 } }, "comes press", "|"],
  ]);
});

// Regression (2026-12-24, a map's Shop pressed as the page of a fight's pay turned into that map): the map began with what it was paid, and the press was dropped.
it("a press kept for a page that begins with something that plays ends it, and is on what stands there then", () => {
  const shop = action("travel:shop"), plays = { interceptsInput: () => true };
  cases([["the same thing", { ...plays, comes: shop, then: shop }, "press comes", "| kept"], ["another thing", { ...plays, comes: shop, then: action("travel:rest") }, "press comes", "|"]]);
  const ends = vi.fn(() => true);
  told({ ...plays, comes: ground(), endsOpening: ends }, "press comes");
  expect(ends, "on nothing it ends nothing").not.toHaveBeenCalled();
});

// Regressions (`yard playable` and two who took a step back, 2026-12-24): pressed as the page turned it took nothing back; of six quick presses over one change of page
// five took a step back; and where the next page has its UNDO elsewhere, one did, and the others fell on what a fight has there.
// (2026-12-25, a player's look by finger): pressed twice a third of a second apart, it took one step back and opened the map.
it("UNDO pressed while the page turns takes a step back for each press, whatever turned the page and wherever the next one has it", () => {
  const undo = [control("undo"), control("undo")] as const, replay = { undo, interceptsInput: () => true };
  cases([
    ["once", { undo }, "press comes comes", "| undone |"],
    ["over a replay, of a page that turned by itself", { ...replay, turnedBy: null }, "press comes", "| undone"],
    ["the second of two quick ones on it", { undo, turnedBy: { x: 400, y: 400, at: 900 } }, "press comes", "| undone"],
    ["what plays cannot be taken back", { ...replay, undoesNow: () => false }, "press comes", "|"],
    ["not on it", replay, "aside comes", "|"],
    ["the page's own UNDO has taken it", { undo, goes: control("undo") }, "press comes", "|"],
    ["three steps within one page", { undo }, "press press press comes", "| undone undone undone"],
    ["each step leads to another page", { undo, leads: true }, "press press press comes comes comes comes", "| undone | undone | undone |"],
    ["pressed again where it stood, slower than a double click too, and later on what stands there", { goes: control("undo"), comes: action("play:1"), undo: [control("undo"), control("undo", 800)] }, "press drawn press comes press press rests press rests rests rests rests rests rests press", "beneath | undone undone undone undone beneath"],
  ]);
});
