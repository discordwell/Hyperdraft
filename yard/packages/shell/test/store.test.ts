// The press path (SPEC §3.4, §6.3, §6.10; game.ts `Input`): a press during a replay the player did not start skips (4
// times speed, then the end) and never reaches a control; controls that commit ignore presses for 300 ms after such a
// replay; a press during the player's own replay ends it and is taken; Escape closes a drawer, then lets go of what a
// view holds, then ends a replay; a finished run's profile carries into the next; the new-run page's variant.

import { describe, expect, it } from "vitest";
import { INERT_MS } from "../src/app/store.ts";
import { memoryStore } from "../src/session/save.ts";
import { storageKey } from "../src/game.ts";
import { tiny } from "./fixture/game.tsx";
import { choose, render, tagsWith, testStore } from "./helpers.ts";

const key = (s: string) => s as never;

describe("the store", () => {
  it("opens on the title, starts a run on the fight, and routes by the game's model", () => {
    const { store } = testStore();
    expect(store.getSnapshot().shell.screen).toBe("title");
    store.send({ kind: "newRunPage" });
    expect(store.getSnapshot().shell.screen).toBe("newRun");
    store.send({ kind: "newRun", difficulty: "regular", variant: null });
    const s = store.getSnapshot();
    expect(s.shell.screen).toBe("game");
    expect(s.obs?.page).toBe("fight");
    expect(s.model.obs).toBe(s.obs);
    expect(store.game.views.route(s.model, s.shell)).toEqual({ view: "fight" });
  });

  it("turns a press during a replay the player did not start into a skip, then holds commit buttons for 300 ms", () => {
    const { store, clock } = testStore({ speed: "normal" });
    store.newRun("regular", { seed: 1, mode: "fixture" });
    expect(store.press("end")).toBeNull();
    expect(store.getSnapshot().shell.busy).toBe(true);
    expect(store.getSnapshot().shell.replayKind).toBe("other");
    const next = store.getSnapshot().legal[0]!.key;
    expect(store.press(next)).toBe("skipped");
    expect(store.getSnapshot().shell.busy).toBe(true);
    expect(store.press(next)).toBe("skipped");
    expect(store.getSnapshot().shell.busy).toBe(false);
    expect(store.getSnapshot().shell.inert).toBe(true);
    expect(store.press(next)).toBe("inert");
    clock.advance(INERT_MS + 1);
    expect(store.press(next)).toBeNull();
  });

  it("says the page is still again once the still moment lapses on a held clock, whatever the timer did", () => {
    // Regression (HX-7's contract spec, 2026-12-14): on a frozen page the still moment's timer fired before the held
    // clock had passed it, so the page said inert for ever and `idle()` never came back.
    const { store, clock } = testStore({ speed: "normal" });
    store.newRun("regular", { seed: 1, mode: "fixture" });
    expect(store.press("end")).toBeNull();
    const next = store.getSnapshot().legal[0]!.key;
    store.press(next);
    store.press(next);
    expect(store.getSnapshot().shell.inert).toBe(true);
    clock.advance(INERT_MS + 1);
    expect(store.getSnapshot().shell.inert).toBe(true);
    store.lapse();
    expect(store.getSnapshot().shell.inert).toBe(false);
  });

  it("ends the player's own replay at a new press, which is taken", () => {
    const { store } = testStore({ speed: "normal" });
    store.newRun("regular", { seed: 1, mode: "fixture" });
    const plays = store.getSnapshot().legal.filter((l) => l.action.t === "play");
    expect(store.press(plays[0]!.key)).toBeNull();
    expect(store.getSnapshot().shell.replayKind).toBe("own");
    expect(store.press(plays[1]!.key)).toBeNull();
    expect(store.getSnapshot().obs?.hand.map((h) => h.uid)).not.toContain(plays[1]!.action.t === "play" ? plays[1]!.action.uid : -1);
  });

  it("says why a key is refused, and never sends one with no run", () => {
    const { store } = testStore();
    expect(store.press("end")).toBe("That is no longer possible.");
    store.newRun("regular", { seed: 1, mode: "fixture" });
    expect(store.send({ kind: "act", key: key("take:hit") })).toBe("That is no longer possible.");
    expect(store.getSnapshot().shell.status).toBe("That is no longer possible.");
  });

  it("Escape closes a drawer first, then lets go of a picked card, then ends a replay", () => {
    const { store } = testStore({ speed: "normal" });
    store.newRun("regular", { seed: 1, mode: "fixture" });
    const uid = store.getSnapshot().obs!.hand[0]!.uid;
    store.send({ kind: "local", msg: { t: "pick", uid } });
    store.send({ kind: "drawer", open: "deck" });
    expect(store.getSnapshot().shell.drawer).toBe("deck");
    store.send({ kind: "cancel" });
    expect(store.getSnapshot().shell.drawer).toBeNull();
    expect(store.getSnapshot().model.picked).toBe(uid);
    store.send({ kind: "cancel" });
    expect(store.getSnapshot().model.picked).toBeNull();
    store.press("end");
    expect(store.getSnapshot().shell.busy).toBe(true);
    store.send({ kind: "cancel" });
    expect(store.getSnapshot().shell.busy).toBe(false);
  });

  it("clears a pick the step used (Slice.onStep), and undoes a play", () => {
    const { store } = testStore();
    store.newRun("regular", { seed: 1, mode: "fixture" });
    const before = store.getSnapshot().obs;
    const play = store.getSnapshot().legal.find((l) => l.action.t === "play")!;
    store.send({ kind: "local", msg: { t: "pick", uid: 1 } });
    expect(store.press(play.key)).toBeNull();
    expect(store.getSnapshot().model.picked).toBeNull();
    expect(store.getSnapshot().shell.undoDepth).toBe(1);
    expect(store.send({ kind: "undo" })).toBeNull();
    expect(store.getSnapshot().obs).toEqual(before);
    expect(store.getSnapshot().shell.undoDepth).toBe(0);
    expect(store.send({ kind: "undo" })).toBe("nothing to undo");
  });

  // Regression (2026-12-19): an undo brought back the engine's state and kept the slice the undone step left. A game
  // that counts a scene's pictures gone through in its slice, where a step counts none of the next, drew a fight's
  // opening scene over the page again when its first play was undone: the core keeps a scene until the next action.
  it("undoes a step back to the page as it stood before it: the slice's state from then, step by step", () => {
    // The fixture's one piece of state, kept as a scene's count is: nothing Escape lets go of.
    const { cancel: _, ...slice } = tiny.slice;
    const { store } = testStore({ game: { ...tiny, slice } });
    // A run whose first hand holds a Guard, so two plays stand to be undone (a second Hit fells the first foe).
    const seed = Array.from({ length: 50 }, (_, i) => i + 1).find((n) => {
      store.newRun("regular", { seed: n, mode: "fixture" });
      return store.getSnapshot().obs!.hand.some((h) => h.card === "guard");
    })!;
    store.newRun("regular", { seed, mode: "fixture" });
    const play = (card: "hit" | "guard") => `play:${store.getSnapshot().obs!.hand.find((h) => h.card === card)!.uid}`;
    store.send({ kind: "local", msg: { t: "pick", uid: 1 } });
    expect(store.press(play("guard"))).toBeNull();
    store.send({ kind: "local", msg: { t: "pick", uid: 2 } });
    expect(store.press(play("hit"))).toBeNull();
    expect(store.getSnapshot().model.picked).toBeNull();
    expect(store.getSnapshot().shell.undoDepth).toBe(2);
    expect(store.send({ kind: "undo" })).toBeNull();
    expect(store.getSnapshot().model.picked).toBe(2);
    expect(store.send({ kind: "undo" })).toBeNull();
    expect(store.getSnapshot().model.picked).toBe(1);
    // A new session keeps nothing of the last one's.
    store.newRun("regular", { seed: 1, mode: "fixture" });
    expect(store.getSnapshot().model.picked).toBeNull();
  });

  // Regression (a player's look, 2026-12-22): a card played by a click and taken back stood picked up, with its places lit,
  // and the next click on the table played it again.
  it("undoes a play with its card back in the hand and not picked up", () => {
    const { store } = testStore();
    store.newRun("regular", { seed: 1, mode: "fixture" });
    const play = store.getSnapshot().legal.find((l) => l.action.t === "play")!;
    store.send({ kind: "local", msg: { t: "pick", uid: 1 } });
    expect(store.press(play.key)).toBeNull();
    expect(store.send({ kind: "undo" })).toBeNull();
    expect(store.getSnapshot().model.picked).toBeNull();
    expect(store.getSnapshot().legal.some((l) => l.key === play.key)).toBe(true);
  });

  it("carries a finished run's profile into the next, and offers CONTINUE only for this game's save", () => {
    const storage = memoryStore();
    const { store, clock } = testStore({ storage });
    store.send({ kind: "newRun", difficulty: "regular", variant: null });
    // Ending every turn loses the run; each foe's turn holds the controls a moment after it, at Instant too.
    for (let i = 0; i < 100 && store.getSnapshot().obs?.page !== "over"; i++) {
      expect(store.press("end")).toBeNull();
      clock.advance(INERT_MS + 1);
    }
    expect(store.getSnapshot().obs?.result).toBe("lost");
    expect(store.seedIfOver()).toBe(1);
    store.send({ kind: "newRun", difficulty: "regular", variant: null });
    expect(store.currentSession()?.profile).toEqual({ runs: 2, wins: 0 });
    store.send({ kind: "title" });
    expect(store.getSnapshot().shell.save).toEqual({ kind: "ok", variant: "base" });
    // Another game's save in this game's slot is refused.
    const raw = JSON.parse(storage.getItem(storageKey(store.game.ns, "save"))!) as Record<string, unknown>;
    storage.setItem(storageKey(store.game.ns, "save"), JSON.stringify({ ...raw, game: "other" }));
    store.send({ kind: "title" });
    expect(store.getSnapshot().shell.save.kind).toBe("stale");
    expect(store.send({ kind: "continue" })).toBe("no save to continue");
  });

  // Ask T7-title-pages (the second game's slice, 2026-12-09): after a lost run, the title offered CONTINUE, which opened
  // the loss page again, whose only control went back to the title. A run that has ended is not offered; its profile is.
  it("offers no CONTINUE for a run that has ended, and keeps its profile for the next", () => {
    const storage = memoryStore();
    const { store, clock } = testStore({ storage });
    store.send({ kind: "newRun", difficulty: "regular", variant: null });
    for (let i = 0; i < 100 && store.getSnapshot().obs?.page !== "over"; i++) {
      expect(store.press("end")).toBeNull();
      clock.advance(INERT_MS + 1);
    }
    expect(store.getSnapshot().obs?.result).toBe("lost");
    store.send({ kind: "title" });
    expect(store.getSnapshot().shell.save).toEqual({ kind: "none" });
    expect(store.send({ kind: "continue" })).toBe("no save to continue");
    // The lost run counts in the next run's profile, as a fresh one's would not ({ runs: 1 }).
    store.send({ kind: "newRun", difficulty: "regular", variant: null });
    expect(store.currentSession()?.profile).toEqual({ runs: 2, wins: 0 });
  });

  it("says on the new-run page that a new run gives up the saved one, and words each difficulty in a tooltip", () => {
    const { store } = testStore({ storage: memoryStore() });
    store.send({ kind: "newRunPage" });
    expect(render(store)).not.toContain('data-region="replaces-save"');
    expect(tagsWith(render(store), { "data-setting": "difficulty-regular", "data-tip": "Regular" })).toHaveLength(1);
    expect(tagsWith(render(store), { "data-setting": "difficulty-hard", "data-tip": "Hard" })).toHaveLength(1);
    store.send({ kind: "newRun", difficulty: "regular", variant: null });
    store.send({ kind: "title" });
    store.send({ kind: "newRunPage" });
    expect(render(store)).toContain('data-region="replaces-save"');
  });

  it("starts a run under the new-run page's variant, and moves the page's address when it names another", () => {
    const moved: string[] = [];
    const { store } = testStore({ variant: "base", onVariant: (n) => moved.push(n) });
    store.send({ kind: "newRunPage" });
    expect(store.getSnapshot().shell.variant).toBe("base");
    store.send({ kind: "newRun", difficulty: "hard", variant: "sharp" });
    expect(store.currentSession()?.variant()).toBe("sharp");
    expect(moved).toEqual(["sharp"]);
    // A name the game does not have falls back to the page's choice.
    store.send({ kind: "newRun", difficulty: "regular", variant: "nonesuch" });
    expect(store.currentSession()?.variant()).toBe("sharp");
  });

  it("keeps settings per game and writes them under the game's namespace", () => {
    const storage = memoryStore();
    const { store } = testStore({ storage });
    store.send({ kind: "settings", patch: { speed: "fast", labels: true } });
    expect(JSON.parse(storage.getItem("yard.tiny.settings")!)).toMatchObject({ speed: "fast", labels: true });
    const again = testStore({ storage });
    expect(again.store.getSnapshot().shell.settings.labels).toBe(true);
  });

  // Regression (a player's film, 2026-12-23): a card taken, the reward's Skip read "Go to the Fight" for the 150 ms until
  // the page cut, and a Stash opened drew the thirteen "Fix" buttons of the page after it on itself.
  it("leaves the page a step is taken on its own controls, by their own names, until the page changes", () => {
    // The page holds while what was taken goes where it goes, and then cuts.
    const beats: typeof tiny.cues.beats = (c, at) => (c.t !== "event" ? tiny.cues.beats(c, at) : c.event.e === "page" ? [{ beat: "hold", ms: 300 }] : c.event.e === "arrive" ? [{ beat: "cut" }] : tiny.cues.beats(c, at));
    const { store, clock } = testStore({ speed: "normal", game: { ...tiny, cues: { ...tiny.cues, beats } } });
    store.newRun("regular", { seed: 1, mode: "fixture" });
    for (let n = 0; n < 200 && store.getSnapshot().obs?.page === "fight"; n++) {
      store.press(choose("greedy", store.getSnapshot().legal, () => 0));
      clock.advance(60_000);
    }
    const rewards = store.getSnapshot().legal.map((l) => l.key as string);
    expect(rewards).toContain("take:hit");
    const names = rewards.map((k) => store.nameOf(k));
    expect(store.press("take:hit")).toBeNull();
    const during = store.getSnapshot();
    expect(during.shell.busy && during.shown?.page).toBe("reward");
    expect([during.offers, during.model.legal].map((x) => x.map((l) => l.key))).toEqual([rewards, rewards]);
    expect(rewards.map((k) => store.nameOf(k))).toEqual(names);
    // What the step took away takes no second press, and says nothing of it.
    const revision = during.shell.revision;
    expect(store.press("take:hit")).toBe("skipped");
    expect(store.getSnapshot().shell).toMatchObject({ busy: true, revision, status: null });
    clock.advance(60_000);
    const after = store.getSnapshot();
    expect([after.obs?.page, after.offers]).toEqual(["fight", after.legal]);
    expect(after.offers.map((l) => l.key)).not.toContain("take:hit");
  });

  it("offers what is legal now while a fight plays on, so the next card can be played", () => {
    const { store } = testStore({ speed: "normal" });
    store.newRun("regular", { seed: 1, mode: "fixture" });
    const [first] = store.getSnapshot().legal.filter((l) => l.action.t === "play");
    expect(store.press(first!.key)).toBeNull();
    const s = store.getSnapshot();
    expect(s.shell.busy).toBe(true);
    expect(s.offers).toEqual(s.legal);
    expect(s.offers.map((l) => l.key)).not.toContain(first!.key);
  });
});
