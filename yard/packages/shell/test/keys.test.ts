// Where a key goes (app/keys.ts). Regression (ask T7-intro-keys, the second game's slice, 2026-12-09): with the run's
// introduction drawn over the fight, W worked the first turn the player had not seen (70 to 54 health) and Ctrl+Z took
// a play back behind it; under a drawer Ctrl+Z took one back too. Nothing reaches the game, and nothing is undone, while
// a layer takes the page: the introduction, a drawer, a panel over the page.

import { describe, expect, it } from "vitest";
import type { KeyPress } from "../src/app/keys.ts";
import { pageTakenBy, routeKey } from "../src/app/keys.ts";
import { tiny } from "./fixture/game.tsx";
import { testStore } from "./helpers.ts";

const withIntro = { ...tiny, words: { ...tiny.words, intro: { lines: ["You are the courier."], who: "the courier", doing: "carrying the letter" } } };

/** A key press as the router reads it; `prevented` says whether the page took its default. */
function press(key: string, o: { readonly ctrl?: boolean; readonly meta?: boolean } = {}): KeyPress & { prevented: boolean } {
  const e = { key, repeat: false, metaKey: o.meta === true, altKey: false, ctrlKey: o.ctrl === true, target: null, prevented: false, preventDefault: () => void (e.prevented = true) };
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
