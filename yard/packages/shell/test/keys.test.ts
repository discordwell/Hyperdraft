// Where a key goes (app/keys.ts): nothing reaches the game, and nothing is undone, while something else has the page.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { KeyPress } from "../src/app/keys.ts";
import { trackInput } from "../src/app/input.ts";
import { pressesAgain, routeKey, spendsOnSpace } from "../src/app/keys.ts";
import { createReplayer } from "../src/stage/timeline.ts";
import { drags } from "../src/ui/drag.ts";
import { tiny } from "./fixture/game.tsx";
import { testStore } from "./helpers.ts";

const game = { ...tiny, words: { ...tiny.words, intro: { lines: ["You are the courier."], who: "the courier", doing: "carrying the letter" } } };

/** As much of an element as the router asks: what it is, what stands round it, and what it holds. */
class El {
  readonly is: string; readonly around: El | null; readonly holds: readonly string[];
  constructor(is: string, around: El | null = null, holds: readonly string[] = []) { [this.is, this.around, this.holds] = [is, around, holds]; }
  closest(q: string): El | null { return this.is === q || (q === "button" && this.is.startsWith("button")) ? this : (this.around?.closest(q) ?? null); }
  querySelector(q: string): object | null { return this.holds.includes(q) ? {} : null; }
}
beforeEach(() => vi.stubGlobal("Element", El));
afterEach(() => vi.unstubAllGlobals());

/** A key press as the router reads it, written "Ctrl+Shift+z"; `prevented` says whether the page took its default. */
function press(chord: string, target: El | null = null, repeat = false): KeyPress & { prevented: boolean } {
  const parts = chord.split("+"), key = parts.pop()!, has = (m: string) => parts.includes(m);
  const e = { key, repeat, metaKey: has("Cmd"), altKey: has("Alt"), ctrlKey: has("Ctrl"), shiftKey: has("Shift"), target: target as unknown as EventTarget | null, prevented: false, preventDefault: () => void (e.prevented = true) };
  return e;
}

/** A run with one play taken, so there is something to undo. `goes`: whether a key pressed was the page's; `steps`: how far the run is. */
function played() {
  const { store } = testStore({ game });
  store.newRun("regular", { seed: 1, mode: "fixture" });
  expect(store.press(store.getSnapshot().legal.find((l) => l.key.startsWith("play:"))!.key)).toBeNull();
  return { store, goes: (e: KeyPress | string) => routeKey(store, typeof e === "string" ? press(e) : e), steps: () => store.currentSession()!.revision, obs: () => JSON.stringify(store.getSnapshot().obs) };
}

describe("a key while something else has the page", () => {
  // The run's introduction, 2026-12-09: W under it worked a turn the player had not seen, and Ctrl+Z took a play back.
  // A card in the air, 2026-12-22: E ended the turn, and the card went back to the hand of the next one.
  it.each<[string, (s: ReturnType<typeof played>["store"]) => void, (s: ReturnType<typeof played>["store"]) => void]>([
    ["the run's introduction", (s) => s.openIntro(), (s) => s.closeIntro()],
    ["a drawer", (s) => s.openDrawer("deck"), (s) => void routeKey(s, press("Escape"))],
    ["a card in the air", () => drags.set({ uid: 1, from: "hand", x: 0, y: 0, grab: { x: 0, y: 0 }, w: 100, h: 140, over: null }), () => drags.set(null)],
  ])("changes nothing under %s, and is the game's again after it", (_, comes, goes) => {
    const t = played(), was = t.steps();
    comes(t.store);
    for (const k of ["e", "1", "Enter", "Ctrl+z"]) expect(t.goes(k), k).toBe(false);
    expect(t.steps()).toBe(was);
    goes(t.store);
    expect([t.goes("e"), t.steps()]).toEqual([true, was + 1]);
  });

  // The map called up over a shop's deck, 2026-12-24: the Escape that shut the map also gave up the card that was to go.
  it("is spent on the drawer where it is the Escape that shuts it, and the next one is the page's", () => {
    const t = played(), [shuts, next] = [press("Escape"), press("Escape")];
    t.store.openDrawer("deck");
    t.goes(shuts);
    expect([t.store.getSnapshot().shell.drawer, shuts.prevented]).toEqual([null, true]);
    t.goes(next);
    expect(next.prevented).toBe(false);
  });

  // 2026-12-23: Space and Escape hurried the foes' turn, and a letter or a number did nothing at all.
  it("hurries a replay the player did not start, as a press does, and does nothing else", () => {
    /** How long the turn's end plays with these keys pressed 100 ms into it. */
    const ends = (keys: readonly string[]): number => {
      const { store, clock } = testStore({ speed: "normal", replayer: createReplayer });
      store.newRun("hard", { seed: 1, mode: "fixture" });
      while (store.getSnapshot().shell.busy) clock.advance(10);
      clock.advance(1000);
      expect(store.press("end")).toBeNull();
      const taken = store.currentSession()!.revision;
      clock.advance(100);
      for (const k of keys) routeKey(store, press(k));
      let ms = 0;
      for (; store.getSnapshot().shell.busy; ms += 10) clock.advance(10);
      expect(store.currentSession()!.revision).toBe(taken);
      return ms;
    };
    const whole = ends([]);
    for (const key of ["e", "1", "Enter", " "]) expect(ends([key]), key).toBeLessThan(whole / 2);
    expect(ends(["Shift", "Ctrl+z"])).toBe(whole);
  });
});

describe("a key on a button that has the keys", () => {
  const STEP = "button[data-action-key]", CARD = '[data-card-zone="hand"]';

  // 2026-12-23: in three games that draw their own hand, a card pressed by mouse and put back was played by the Space that
  // skips an animation. Any other button keeps its Space: END TURN, a card that is only picked up, one of a page of rewards.
  it("plays no card of the hand by Space, whichever of the button and the card holds the other", () => {
    const taken = (target: El) => { const down = press(" ", target); return [played().goes(down), down.prevented, spendsOnSpace(down)]; };
    for (const card of [new El(STEP, null, [CARD]), new El("span", new El(STEP, new El(CARD))), new El(CARD, new El(STEP, null, [CARD]))]) expect(taken(card)).toEqual([true, true, true]);
    for (const other of [new El(STEP), new El("button", null, [CARD]), new El(STEP, null, ['[data-card-zone="reward"]'])]) expect(taken(other)).toEqual([false, false, false]);
  });

  // A player's film, 2026-12-23: RIDE ON was pressed by mouse, and Enter, meant for a card, rode on a second time: 13 health gone.
  it("does not press by Enter what the mouse pressed, until the keys have gone on from it", () => {
    const on = new Map<string, (e: unknown) => void>();
    const stop = trackInput({ documentElement: { getAttribute: () => null, setAttribute: () => {} }, addEventListener: (t: string, f: (e: unknown) => void) => void on.set(t, f), removeEventListener: () => {} } as unknown as Document);
    const mouse = (target: El) => on.get("pointerdown")!({ target, pointerType: "mouse" });
    const ride = new El(STEP), [again, elsewhere] = [press("Enter", ride), press("Enter", new El(STEP))];
    mouse(ride);
    played().goes(again);
    played().goes(elsewhere);
    expect([again.prevented, elsewhere.prevented]).toEqual([true, false]);
    on.get("keydown")!({ key: "Tab" });
    expect(pressesAgain(press("Enter", ride))).toBe(false);
    // A card of the hand was only picked up by the press, and Enter plays it.
    const card = new El(STEP, null, [CARD]);
    mouse(card);
    expect(pressesAgain(press("Enter", card))).toBe(false);
    stop();
  });

  it("takes one step by an Enter held down, and puts away no page that came up under it", () => {
    const [step, read, came] = [press("Enter", new El(STEP), true), press("Enter", new El("[data-only-read]")), press("Enter", new El("[data-only-read]"), true)];
    for (const e of [step, read, came]) played().goes(e);
    expect([step.prevented, read.prevented, came.prevented]).toEqual([true, false, true]);
  });
});

describe("undo's keys", () => {
  // Pelagic's undo check, 2026-12-21: Cmd+Z did nothing, on the Mac the owner plays on.
  it("are Z, Ctrl+Z and Command+Z, with Caps Lock on too, and no other key with Command", () => {
    for (const k of ["z", "Z", "Ctrl+z", "Cmd+z", "Cmd+Z"]) {
      const t = played();
      expect([t.goes(k), t.store.getSnapshot().shell.undoDepth], k).toEqual([true, 0]);
    }
    const reload = press("Cmd+r");
    expect([played().goes(reload), reload.prevented]).toEqual([false, false]);
  });

  it("go forward again with Shift, and as Ctrl+Y", () => {
    for (const k of ["Ctrl+Shift+Z", "Cmd+Shift+z", "Ctrl+y"]) {
      const t = played(), was = t.obs();
      t.goes("Ctrl+z");
      expect(t.obs()).not.toBe(was);
      expect([t.goes(k), t.obs()], k).toEqual([true, was]);
    }
  });

  it("take back one step held down, not a whole row of them", () => {
    const t = played(), was = t.steps();
    expect([t.goes(press("z", null, true)), t.steps()]).toEqual([false, was]);
  });
});
