// The press path (SPEC §3.4, §6.3, §6.10; game.ts `Input`): a press during a replay the player did not start skips (4
// times speed, then the end) and never reaches a control; controls that commit ignore presses for 300 ms after such a
// replay; a press during the player's own replay ends it and is taken; Escape closes a drawer, then lets go of what a
// view holds, then ends a replay; a finished run's profile carries into the next; the new-run page's variant.

import { describe, expect, it } from "vitest";
import { INERT_MS } from "../src/app/store.ts";
import { memoryStore } from "../src/session/save.ts";
import { storageKey } from "../src/game.ts";
import { newRun } from "./fixture/engine.ts";
import { driveTo, tiny } from "./fixture/game.tsx";
import { render, tagsWith, testStore } from "./helpers.ts";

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

  // Regression (a game's lead, 2026-12-23): a press 0.3 to 0.6 s after a page had come did nothing, and one before that or
  // after it was taken.
  it("counts that moment from when the page a step led to came, or from the press that last hurried it", () => {
    const { store, clock } = testStore();
    store.loadFixture(driveTo(newRun({ seed: 1, difficulty: "regular", variant: null }), "reward"));
    store.setSettings({ speed: "normal" });
    const page = () => store.getSnapshot().model.shown?.page;
    const take = () => store.press("take:hit");
    expect([page(), take()]).toEqual(["reward", null]);
    while (page() === "reward") clock.advance(10);
    const came = clock.now();
    while (store.getSnapshot().shell.busy) clock.advance(10);
    expect(clock.now() - came).toBeLessThan(INERT_MS);
    expect(store.isInert()).toBe(true);
    clock.advance(came + INERT_MS - clock.now());
    expect(store.isInert()).toBe(false);
    expect(store.press("end")).toBeNull();

    store.loadFixture(driveTo(newRun({ seed: 1, difficulty: "regular", variant: null }), "reward"));
    expect(take()).toBeNull();
    while (page() === "reward") clock.advance(10);
    clock.advance(60);
    const pushed = clock.now();
    expect(store.press("end")).toBe("skipped");
    while (store.getSnapshot().shell.busy) clock.advance(10);
    clock.advance(pushed + INERT_MS - 1 - clock.now());
    expect(store.press("end")).toBe("inert");
    clock.advance(1);
    expect(store.press("end")).toBeNull();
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

  // Regression (a player's films of ten games, 2026-12-23): START came back up at once and stood there until the run came
  // (ui/pressed.ts holds it down for as long as this says).
  it("is at work from the press that begins a run until the run is there, or is taken back", () => {
    let here = (): void => {}, stopped = 0;
    const { store } = testStore({ newest: (_, then) => ((here = then), () => void stopped++) });
    const start = () => store.send({ kind: "newRun", difficulty: "regular", variant: null });
    store.openNewRun();
    expect(store.atWork()).toBe(false);
    start();
    expect(store.atWork()).toBe(true);
    here();
    expect([store.getSnapshot().shell.screen, store.atWork()]).toEqual(["game", false]);
    store.openNewRun();
    start();
    store.toTitle();
    expect([store.atWork(), stopped]).toEqual([false, 1]);
  });

  // Regression (a player's film and four games' leads, 2026-12-23): for 70 to 480 ms a page that was being left drew the next
  // page's moves as plain buttons, the reward's Skip as "Go to the Fight"; and with those kept off it, its own went pale.
  it("leaves the page a step is taken on its own controls, by their own names, until the picture changes", () => {
    const { legal, name, step } = tiny.engine;
    // Two moves told by their place: a way out that is the same on every page, and the first thing of each.
    const more = ["leave", "first"].map((k) => ({ key: key(k), action: { t: "take", card: null } as const }));
    const game: typeof tiny = { ...tiny, engine: { ...tiny.engine, legal: (o) => [...legal(o), ...more], name: (o, k) => ((k as string) === "leave" ? "Leave" : (k as string) === "first" ? `The first of the ${o.page}` : name(o, k)),
      undoable: () => true, own: () => true,
      // What is taken off the reward is seen to go before the page changes.
      step: (state, k) => {
        if ((k as string) === "leave") return { ok: false, reason: "The way out is shut." };
        const r = step(state, k);
        return r.ok && r.action.t === "take" ? { ...r, log: [{ e: "guard", who: "hero", amount: 0, block: 0 }, ...r.log] } : r;
      } } };
    const { store, clock } = testStore({ speed: "normal", game });
    const keys = (of: readonly { readonly key: unknown }[]) => of.map((l) => l.key as string);
    store.newRun("regular", { seed: 1, mode: "fixture" });
    let had: readonly string[] = [];
    const press = (starts: string) => {
      had = keys(store.getSnapshot().legal);
      return store.press(had.find((k) => k.startsWith(starts))!);
    };
    for (let i = 0; i < 40 && store.getSnapshot().obs!.page === "fight"; i++) {
      const o = store.getSnapshot().obs!, hit = o.hand.find((h) => h.card === "hit");
      press(hit !== undefined ? `play:${hit.uid}` : o.pile > 0 ? "draw" : "end");
      const s = store.getSnapshot();
      if (s.obs!.page !== "fight") break;
      // In a fight that goes on, the next card can be played at once.
      expect(s.shell.busy).toBe(true);
      expect(keys(s.offered)).toEqual(keys(s.legal));
      store.settleNow();
    }
    // The last blow falls: the fight still stands there with what it had, and the reward's moves are not on it.
    const falls = store.getSnapshot();
    expect(falls.shown!.page).toBe("fight");
    expect(keys(falls.legal)).toContain("take:hit");
    expect(had).not.toContain("take:hit");
    expect(keys(falls.offered)).toEqual(had);
    expect(store.atWork()).toBe(true);
    expect(keys(falls.model.legal)).toEqual(had);
    expect(store.nameOf("first")).toBe("The first of the fight");
    // The first of the fight is another's on the next page: a press on it is taken for neither. The way out is the same there,
    // and a press on it is one on the next page.
    expect(store.press("first")).toBe("skipped");
    expect(store.getSnapshot().shown!.page).toBe("fight");
    expect(store.press("leave")).toBe("That is no longer possible.");
    expect(store.getSnapshot().shown!.page).toBe("reward");
    expect(keys(store.getSnapshot().offered), "once the picture has changed").toEqual(keys(store.getSnapshot().legal));
    expect(store.nameOf("first")).toBe("The first of the reward");
    store.settleNow();
    // The reward is left for the next fight. A second press on what was taken is that step's, and hurries nothing.
    expect(press("take:hit")).toBeNull();
    const leaves = store.getSnapshot();
    expect(leaves.shown!.page).toBe("reward");
    expect(keys(leaves.offered)).toEqual(had);
    expect(store.press("take:hit")).toBe("skipped");
    expect(store.getSnapshot().shell).toMatchObject({ busy: true, revision: leaves.shell.revision, status: null });
    expect(store.replayer.progress()!.rate ?? 1).toBe(1);
    expect(store.press("first")).toBe("skipped");
    expect(store.replayer.progress()!.rate).toBeGreaterThan(1);
    // Taken back, the page has all its own again.
    expect(store.undo()).toBe(true);
    expect(keys(store.getSnapshot().offered)).toEqual(keys(store.getSnapshot().legal));
    expect(keys(store.getSnapshot().offered)).toContain("first");
  });

  // Regression (a game's reward, 2026-12-23): it comes as the last foe falls, and its cards took no press until the cut.
  it("offers all of a page that the game has turned to before the picture's cut", () => {
    let turned = false;
    const { store } = testStore({ speed: "normal", game: { ...tiny, slice: { ...tiny.slice, turned: () => turned } } });
    const keys = (of: readonly { readonly key: unknown }[]) => of.map((l) => l.key);
    store.newRun("regular", { seed: 1, mode: "fixture" });
    for (let i = 0; i < 40 && store.getSnapshot().obs!.page === "fight"; i++) {
      store.settleNow();
      const o = store.getSnapshot().obs!, hit = o.hand.find((h) => h.card === "hit");
      store.press(store.getSnapshot().legal.find((l) => (l.key as string).startsWith(hit !== undefined ? `play:${hit.uid}` : o.pile > 0 ? "draw" : "end"))!.key);
    }
    expect(keys(store.getSnapshot().offered)).not.toContain("take:hit");
    turned = true;
    store.setStatus(null);
    const now = store.getSnapshot();
    expect(now.shell.busy).toBe(true);
    expect(keys(now.offered)).toEqual(keys(now.legal));
    expect(keys(now.model.legal)).toContain("take:hit");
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
    expect(store.getSnapshot().shell.save).toEqual({ kind: "ok", variant: "base", at: "In fight 1" });
    // Another game's save in this game's slot is refused.
    const raw = JSON.parse(storage.getItem(storageKey(store.game.ns, "save"))!) as Record<string, unknown>;
    storage.setItem(storageKey(store.game.ns, "save"), JSON.stringify({ ...raw, game: "other" }));
    store.send({ kind: "title" });
    expect(store.getSnapshot().shell.save.kind).toBe("stale");
    expect(store.send({ kind: "continue" })).toBe("no save to continue");
  });

  // What the stage goes by, so that a fight's figures do not walk in a second time (StageProps.stands).
  it("knows a run taken up from one just begun, until something is done in it", () => {
    const { store, clock } = testStore({ storage: memoryStore() });
    store.send({ kind: "newRun", difficulty: "regular", variant: null });
    expect(store.takenUp()).toBe(false);
    expect(store.press("end")).toBeNull();
    clock.advance(INERT_MS + 1);
    store.send({ kind: "title" });
    expect(store.send({ kind: "continue" })).toBeNull();
    expect(store.takenUp()).toBe(true);
    expect(store.press("end")).toBeNull();
    expect(store.takenUp()).toBe(false);
  });

  // Ask T7-title-pages (the second game's slice, 2026-12-09): after a lost run, the title offered CONTINUE, which opened
  // the loss page again, whose only control went back to the title. A run that has ended is not offered; its profile is.
  it("offers no CONTINUE for a run lost on Hard, and keeps its profile for the next", () => {
    const storage = memoryStore();
    const { store, clock } = testStore({ storage });
    store.send({ kind: "newRun", difficulty: "hard", variant: null });
    for (let i = 0; i < 100 && store.getSnapshot().obs?.page !== "over"; i++) {
      expect(store.press("end")).toBeNull();
      clock.advance(INERT_MS + 1);
    }
    expect(store.getSnapshot().obs?.result).toBe("lost");
    store.send({ kind: "title" });
    expect(store.getSnapshot().shell.save).toEqual({ kind: "none" });
    expect(store.send({ kind: "continue" })).toBe("no save to continue");
    // The lost run counts in the next run's profile, as a fresh one's would not ({ runs: 1 }).
    store.send({ kind: "newRun", difficulty: "hard", variant: null });
    expect(store.currentSession()?.profile).toEqual({ runs: 2, wins: 0 });
  });

  it("goes on with a run lost on Regular on the page of its loss, which UNDO leads back out of", () => {
    const storage = memoryStore();
    const { store, clock } = testStore({ storage });
    store.send({ kind: "newRun", difficulty: "regular", variant: null });
    for (let i = 0; i < 100 && store.getSnapshot().obs?.page !== "over"; i++) {
      expect(store.press("end")).toBeNull();
      clock.advance(INERT_MS + 1);
    }
    store.send({ kind: "title" });
    expect(store.getSnapshot().shell.save).toMatchObject({ kind: "ok", lost: true });
    expect(store.send({ kind: "continue" })).toBeNull();
    expect(store.getSnapshot().obs?.result).toBe("lost");
    expect(store.send({ kind: "undo" })).toBeNull();
    expect(store.getSnapshot().obs?.page).not.toBe("over");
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
});
