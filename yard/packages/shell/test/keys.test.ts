// Where a key goes (app/keys.ts). Regression (ask T7-intro-keys, the second game's slice, 2026-12-09): with the run's
// introduction drawn over the fight, W worked the first turn the player had not seen (70 to 54 health) and Ctrl+Z took
// a play back behind it; under a drawer Ctrl+Z took one back too. Nothing reaches the game, and nothing is undone, while
// a layer takes the page: the introduction, a drawer, a panel over the page.
// Then undo's own keys on every machine.

import { describe, expect, it, vi } from "vitest";
import type { KeyPress } from "../src/app/keys.ts";
import { trackInput } from "../src/app/input.ts";
import { pageTakenBy, pressesAgain, routeKey, spendsOnSpace } from "../src/app/keys.ts";
import { undoKey } from "../src/app/machine.ts";
import { createReplayer } from "../src/stage/timeline.ts";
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

  // Regression (the map called up over a shop's deck, 2026-12-24): the Escape that shut the map also gave up the card that was to go.
  it("the Escape that shuts a drawer is spent on it, and the next one is the page's", () => {
    const t = played();
    t.store.openDrawer("deck");
    const [shuts, next] = [press("Escape"), press("Escape")];
    routeKey(t.store, shuts);
    expect([t.store.getSnapshot().shell.drawer, shuts.prevented]).toEqual([null, true]);
    routeKey(t.store, next);
    expect(next.prevented).toBe(false);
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

describe("the corner's two keys, in a game that draws its signs itself", () => {
  const Deck = tiny.views.drawers["deck"]!;
  const mapped = { ...withIntro, views: { ...withIntro.views, drawers: { deck: Deck, map: Deck }, ownCorner: true as const } };
  const drawer = (t: ReturnType<typeof played>) => t.store.getSnapshot().shell.drawer;

  it("open the map and the deck over the page, each puts its own away, and one opens in the other's place", () => {
    const t = played(mapped), r = rev(t), seen: (string | null)[] = [];
    for (const k of ["m", "m", "D", "m", "d", "d"]) {
      const e = press(k);
      expect([routeKey(t.store, e), e.prevented], k).toEqual([true, true]);
      seen.push(drawer(t));
    }
    expect(seen).toEqual(["map", null, "deck", "map", "deck", null]);
    expect(rev(t), "they change nothing").toBe(r);
  });

  it("do nothing under what takes the page, with Ctrl or Cmd, for a drawer the game has not, and for the map on its own page", () => {
    const quiet = (t: ReturnType<typeof played>, ks: readonly KeyPress[]) => {
      const was = drawer(t);
      for (const k of ks) expect(routeKey(t.store, k), k.key).toBe(false);
      expect(drawer(t)).toBe(was);
    };
    const t = played(mapped);
    quiet(t, [press("d", { ctrl: true }), press("m", { meta: true })]);
    t.store.openIntro();
    quiet(t, [press("m"), press("d")]);
    quiet(played({ ...mapped, views: { ...mapped.views, over: () => ({ name: "act-card", view: () => null }) } }), [press("m"), press("d")]);
    quiet(played(), [press("m")]);
    const onMap = played({ ...mapped, views: { ...mapped.views, route: () => ({ view: "run" as const }) } });
    quiet(onMap, [press("m")]);
    expect(routeKey(onMap.store, press("d"))).toBe(true);
    expect(drawer(onMap)).toBe("deck");
  });
});

describe("a key while a replay plays that the player did not start", () => {
  // Regression (2026-12-23): Space and Escape hurried the foes' turn, and a letter or a number did nothing at all.
  it("hurries it as a press does, and does nothing else", () => {
    /** How long the turn's end plays, 100 ms into it these keys pressed; what the run has taken is the one step. */
    const ends = (keys: readonly KeyPress[]): number => {
      const { store, clock } = testStore({ speed: "normal", replayer: createReplayer });
      store.newRun("hard", { seed: 1, mode: "fixture" });
      while (store.getSnapshot().shell.busy) clock.advance(10);
      clock.advance(1000);
      expect(store.press("end")).toBeNull();
      expect(store.interceptsInput()).toBe(true);
      const taken = store.currentSession()!.revision;
      clock.advance(100);
      const went = keys.map((k) => routeKey(store, k));
      let ms = 0;
      for (; store.getSnapshot().shell.busy; ms += 10) clock.advance(10);
      expect(store.currentSession()!.revision).toBe(taken);
      expect(went).toEqual(keys.map((k) => !k.ctrlKey && k.key !== "Shift"));
      return ms;
    };
    const whole = ends([]);
    for (const key of ["e", "1", "Enter", " "]) expect(ends([press(key)]), key).toBeLessThan(whole / 2);
    expect(ends([press("Shift"), press("z", { ctrl: true })])).toBe(whole);
  });

  it("takes the turn back at once on Regular, where it is undo's", () => {
    const { store, clock } = testStore({ speed: "normal", replayer: createReplayer });
    store.newRun("regular", { seed: 1, mode: "fixture" });
    while (store.getSnapshot().shell.busy) clock.advance(10);
    clock.advance(1000);
    const was = JSON.stringify(store.getSnapshot().obs);
    expect(store.press("end")).toBeNull();
    clock.advance(100);
    expect(store.interceptsInput()).toBe(true);
    expect(routeKey(store, press("z", { ctrl: true }))).toBe(true);
    expect(store.getSnapshot().shell.busy).toBe(false);
    expect(JSON.stringify(store.getSnapshot().obs)).toBe(was);
  });
});

describe("Space on a card of the hand", () => {
  /** As much of an element as the router asks: the selectors it, or what stands round it, answers to, and those of what it holds. */
  class El {
    readonly is: string;
    readonly around: El | null;
    readonly holds: readonly string[];
    constructor(is: string, around: El | null = null, holds: readonly string[] = []) {
      this.is = is;
      this.around = around;
      this.holds = holds;
    }
    closest(q: string): El | null {
      return this.is === q ? this : (this.around?.closest(q) ?? null);
    }
    querySelector(q: string): object | null {
      return this.holds.includes(q) ? {} : null;
    }
  }
  const [PLAYS, CARD] = ["button[data-action-key]", '[data-card-zone="hand"]'];
  const at = (key: string, target: El) => Object.assign(press(key), { target: target as unknown as EventTarget });

  // Regression (2026-12-23): in three games that draw their own hand, a card pressed by the mouse and put back was played by
  // the Space that skips an animation, for the press had left the keys on its button.
  it("plays none, whichever of the button and the card holds the other", () => {
    vi.stubGlobal("Element", El);
    try {
      for (const target of [new El(PLAYS, null, [CARD]), new El("span", new El(PLAYS, new El(CARD))), new El(CARD, new El(PLAYS, null, [CARD]))]) {
        const [down, enter] = [at(" ", target), at("Enter", target)];
        expect([routeKey(played().store, down), down.prevented, spendsOnSpace(down)]).toEqual([true, true, true]);
        expect(spendsOnSpace(enter)).toBe(false);
      }
      // Any other button is its own: END TURN, a card that is only picked up, one of a page of rewards.
      for (const target of [new El(PLAYS), new El("button", null, [CARD]), new El(PLAYS, null, ['[data-card-zone="reward"]'])]) {
        const down = at(" ", target);
        expect([routeKey(played().store, down), down.prevented, spendsOnSpace(down)]).toEqual([false, false, false]);
      }
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

describe("Enter on a button the mouse pressed", () => {
  class El {
    readonly is: string;
    readonly holds: readonly string[];
    constructor(is: string, holds: readonly string[] = []) {
      this.is = is;
      this.holds = holds;
    }
    closest(q: string): El | null {
      return q === this.is || (q === "button" && this.is.startsWith("button")) ? this : null;
    }
    querySelector(q: string): object | null {
      return this.holds.includes(q) ? {} : null;
    }
  }
  const STEP = "button[data-action-key]";
  const enter = (target: El, repeat = false) => Object.assign(press("Enter"), { target: target as unknown as EventTarget, repeat });
  /** The page's own listeners, and a press of the mouse or a key on it. */
  function listened() {
    const on = new Map<string, (e: unknown) => void>();
    const stop = trackInput({ documentElement: { getAttribute: () => null, setAttribute: () => {} }, addEventListener: (t: string, f: (e: unknown) => void) => void on.set(t, f), removeEventListener: () => {} } as unknown as Document);
    return { mouse: (target: El) => on.get("pointerdown")!({ target, pointerType: "mouse" }), key: (key: string) => on.get("keydown")!({ key }), stop };
  }

  // Regression (a player's film, 2026-12-23): RIDE ON was pressed by the mouse, which left the focus on it, and Enter, meant
  // for a card, rode on a second time: 13 health gone.
  it("does not press it again, until the keys have gone on from it", () => {
    vi.stubGlobal("Element", El);
    const page = listened();
    try {
      const [ride, other] = [new El(STEP), new El(STEP)];
      page.mouse(ride);
      const [again, elsewhere] = [enter(ride), enter(other)];
      routeKey(played().store, again);
      routeKey(played().store, elsewhere);
      expect([again.prevented, elsewhere.prevented]).toEqual([true, false]);
      page.key("Tab");
      expect(pressesAgain(enter(ride))).toBe(false);
      // A card of the hand was picked up by the press, and Enter plays it; a button that takes no step is its own.
      const card = new El(STEP, ['[data-card-zone="hand"]']);
      const plain = new El("button");
      for (const b of [card, plain]) {
        page.mouse(b);
        expect(pressesAgain(enter(b))).toBe(false);
      }
    } finally {
      page.stop();
      vi.unstubAllGlobals();
    }
  });

  it("held down takes a step once", () => {
    vi.stubGlobal("Element", El);
    try {
      const held = enter(new El(STEP), true);
      expect(routeKey(played().store, held)).toBe(false);
      expect(held.prevented).toBe(true);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

describe("undo's keys", () => {
  // Regression (BRIEF 5.95's list, R14 item 6): a press with Command held reached nothing, so a Mac's own undo did nothing.
  it("are Z, Ctrl+Z and Command+Z, with Caps Lock on too", () => {
    for (const p of [press("z"), press("Z"), press("z", { ctrl: true }), press("z", { meta: true }), press("Z", { meta: true })]) {
      const t = played();
      const r = rev(t);
      expect(routeKey(t.store, p)).toBe(true);
      expect(p.prevented).toBe(true);
      expect(rev(t)).toBe(r + 1);
      expect(t.store.getSnapshot().shell.undoDepth).toBe(0);
    }
  });

  it("go forward again with Shift, and as Ctrl+Y", () => {
    for (const p of [press("Z", { ctrl: true, shift: true }), press("z", { meta: true, shift: true }), press("y", { ctrl: true })]) {
      const t = played();
      const was = JSON.stringify(t.store.getSnapshot().obs);
      expect(routeKey(t.store, press("z", { ctrl: true }))).toBe(true);
      expect(JSON.stringify(t.store.getSnapshot().obs)).not.toBe(was);
      expect(routeKey(t.store, p)).toBe(true);
      expect(p.prevented).toBe(true);
      expect(JSON.stringify(t.store.getSnapshot().obs)).toBe(was);
    }
  });

  it("take back a step while it is still told, where it can be taken back", () => {
    // One the engine counts as not the player's own, as a thing bought is: any other key only skips it.
    const t = testStore({ speed: "normal", game: { ...tiny, engine: { ...tiny.engine, own: () => false } } });
    t.store.newRun("regular", { seed: 1, mode: "fixture" });
    expect(t.store.press(t.store.getSnapshot().legal.find((l) => l.key.startsWith("play:"))!.key)).toBeNull();
    expect(t.store.interceptsInput()).toBe(true);
    expect(routeKey(t.store, press("z"))).toBe(true);
    expect(t.store.getSnapshot().shell).toMatchObject({ undoDepth: 0, busy: false });
  });

  it("held down take back one step, not a whole row of them", () => {
    const t = played();
    t.store.press(t.store.getSnapshot().legal.find((l) => l.key.startsWith("play:"))!.key);
    const depth = t.store.getSnapshot().shell.undoDepth;
    expect(routeKey(t.store, { ...press("z"), repeat: true })).toBe(false);
    expect(t.store.getSnapshot().shell.undoDepth).toBe(depth);
  });

  it("do nothing with Alt or with both held, nor Z alone with Shift", () => {
    const t = played();
    const r = rev(t);
    const all = [press("z", { ctrl: true, alt: true }), press("z", { ctrl: true, meta: true }), press("z", { alt: true }), press("Z", { shift: true }), press("y"), press("y", { meta: true })];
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
