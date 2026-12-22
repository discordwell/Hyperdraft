// Where a key goes (app/keys.ts). Regression (ask T7-intro-keys, the second game's slice, 2026-12-09): with the run's
// introduction drawn over the fight, W worked the first turn the player had not seen (70 to 54 health) and Ctrl+Z took
// a play back behind it; under a drawer Ctrl+Z took one back too. Nothing reaches the game, and nothing is undone, while
// a layer takes the page: the introduction, a drawer, a panel over the page.
// Then undo's own keys on every machine.

import { describe, expect, it } from "vitest";
import type { KeyPress } from "../src/app/keys.ts";
import { pageTakenBy, routeKey } from "../src/app/keys.ts";
import { undoKey } from "../src/app/machine.ts";
import { drags } from "../src/ui/drag.ts";
import { tiny } from "./fixture/game.tsx";
import { testStore } from "./helpers.ts";

const withIntro = { ...tiny, words: { ...tiny.words, intro: { lines: ["You are the courier."], who: "the courier", doing: "carrying the letter" } } };

/** A key press as the router reads it; `prevented` says whether the page took its default. */
function press(key: string, o: { readonly ctrl?: boolean; readonly meta?: boolean; readonly shift?: boolean; readonly alt?: boolean } = {}): KeyPress & { prevented: boolean } {
  const e = { key, repeat: false, metaKey: o.meta === true, altKey: o.alt === true, ctrlKey: o.ctrl === true, shiftKey: o.shift === true, target: null, prevented: false, preventDefault: () => void (e.prevented = true) };
  return e;
}

/** A run of the fixture with one play taken, so there is something to undo. */
function played(game = withIntro) {
  const t = testStore({ game });
  t.store.newRun("regular", { seed: 1, mode: "fixture" });
  const play = t.store.getSnapshot().legal.find((l) => l.key.startsWith("play:"));
  expect(play).toBeDefined();
  expect(t.store.press(play!.key)).toBeNull();
  return t;
}

const rev = (t: ReturnType<typeof played>) => t.store.currentSession()!.revision;

describe("a key under a layer that takes the page", () => {
  it("reaches the game, and undoes, with nothing over the page", () => {
    const t = played();
    const r = rev(t);
    expect(routeKey(t.store, press("z", { ctrl: true }))).toBe(true);
    expect(rev(t)).toBe(r + 1);
    expect(routeKey(t.store, press("e"))).toBe(true);
    expect(rev(t)).toBe(r + 2);
  });

  it("undoes by Cmd+Z too, a Mac's, and leaves every other Cmd key to the browser", () => {
    // Regression (Pelagic's undo check, 2026-12-21): Cmd+Z did nothing, on the Mac the owner plays on.
    const t = played();
    const r = rev(t);
    const reload = press("r", { meta: true });
    expect(routeKey(t.store, reload)).toBe(false);
    expect(reload.prevented).toBe(false);
    expect(rev(t)).toBe(r);
    expect(routeKey(t.store, press("z", { meta: true }))).toBe(true);
    expect(rev(t)).toBe(r + 1);
  });

  it("changes nothing under the run's introduction: no game key, no undo", () => {
    const t = played();
    t.store.openIntro();
    expect(pageTakenBy(t.store)).toBe("intro");
    const r = rev(t);
    const obs = t.store.getSnapshot().obs;
    for (const k of ["e", "w", "1", "Enter"]) expect(routeKey(t.store, press(k))).toBe(false);
    expect(routeKey(t.store, press("z", { ctrl: true }))).toBe(false);
    expect(rev(t)).toBe(r);
    expect(t.store.getSnapshot().obs).toBe(obs);
    // Pressed on, the introduction goes and the keys are the game's again.
    t.store.closeIntro();
    expect(routeKey(t.store, press("e"))).toBe(true);
    expect(rev(t)).toBe(r + 1);
  });

  // Regression (a player's look, 2026-12-22): E ended the turn while a card was held over a foe, which then went back to
  // the hand of the next turn.
  it("changes nothing while a card is in the air, and Escape still goes through", () => {
    const t = played();
    const r = rev(t);
    drags.set({ uid: 1, from: "hand", x: 0, y: 0, grab: { x: 0, y: 0 }, w: 100, h: 140, over: null });
    for (const k of [press("e"), press("1"), press("Enter"), press("z", { ctrl: true })]) expect(routeKey(t.store, k)).toBe(false);
    expect(rev(t)).toBe(r);
    expect(routeKey(t.store, press("Escape"))).toBe(true);
    drags.set(null);
    expect(routeKey(t.store, press("e"))).toBe(true);
    expect(rev(t)).toBe(r + 1);
  });

  it("changes nothing under a drawer, and Escape still closes it", () => {
    const t = played();
    t.store.openDrawer("deck");
    const r = rev(t);
    expect(routeKey(t.store, press("e"))).toBe(false);
    expect(routeKey(t.store, press("z", { ctrl: true }))).toBe(false);
    expect(rev(t)).toBe(r);
    routeKey(t.store, press("Escape"));
    expect(t.store.getSnapshot().shell.drawer).toBeNull();
    expect(routeKey(t.store, press("z", { ctrl: true }))).toBe(true);
    expect(rev(t)).toBe(r + 1);
  });

  it("changes nothing under a panel over the page", () => {
    const panel = { ...withIntro, views: { ...withIntro.views, over: () => ({ name: "act-card", view: () => null }) } };
    const t = played(panel);
    expect(pageTakenBy(t.store)).toBe("act-card");
    const r = rev(t);
    expect(routeKey(t.store, press("e"))).toBe(false);
    expect(routeKey(t.store, press("z", { ctrl: true }))).toBe(false);
    expect(rev(t)).toBe(r);
  });
});

describe("undo's keys", () => {
  // Regression (BRIEF 5.95's list, R14 item 6): a press with Command held reached nothing, so a Mac's own undo did nothing.
  it("are Ctrl+Z and Command+Z, with Caps Lock on too", () => {
    for (const p of [press("z", { ctrl: true }), press("z", { meta: true }), press("Z", { meta: true })]) {
      const t = played();
      const r = rev(t);
      expect(routeKey(t.store, p)).toBe(true);
      expect(p.prevented).toBe(true);
      expect(rev(t)).toBe(r + 1);
      expect(t.store.getSnapshot().shell.undoDepth).toBe(0);
    }
  });

  it("do nothing with Shift, with Alt or with both held, and Z alone does nothing", () => {
    const t = played();
    const r = rev(t);
    const all = [press("Z", { ctrl: true, shift: true }), press("z", { meta: true, shift: true }), press("z", { ctrl: true, alt: true }), press("z", { ctrl: true, meta: true }), press("z")];
    for (const p of all) expect(routeKey(t.store, p)).toBe(false);
    expect(all.some((p) => p.prevented)).toBe(false);
    expect(rev(t)).toBe(r);
  });

  it("leave every other key with Command held to the browser", () => {
    const t = played();
    const r = rev(t);
    for (const k of ["e", "r", "1", " ", "Escape"]) expect(routeKey(t.store, press(k, { meta: true }))).toBe(false);
    expect(rev(t)).toBe(r);
  });

  it("are said as the machine has them", () => {
    expect(undoKey({ platform: "MacIntel" })).toBe("\u2318Z");
    expect(undoKey({ platform: "iPad" })).toBe("\u2318Z");
    expect(undoKey({ platform: "Win32" })).toBe("Ctrl+Z");
    expect(undoKey({ platform: "Linux x86_64" })).toBe("Ctrl+Z");
  });
});
