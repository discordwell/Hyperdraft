// What a press does on a page, when it can be taken back, and what is offered on it (app/store.ts).

import { describe, expect, it } from "vitest";
import { INERT_MS } from "../src/app/store.ts";
import type { GameClient } from "../src/game.ts";
import { memoryStore } from "../src/session/save.ts";
import type { TinyShape } from "./fixture/engine.ts";
import { newRun } from "./fixture/engine.ts";
import { driveTo, tiny } from "./fixture/game.tsx";
import { paged, render, testStore } from "./helpers.ts";

type Page = ReturnType<typeof testStore>;
const keys = (of: readonly { readonly key: unknown }[]): readonly string[] => of.map((l) => l.key as string);
/** Fights on by what kills quickest until the fight's last blow has been struck, and what was on the page before it. */
function lastBlow({ store }: Page): readonly string[] {
  for (let i = 0; i < 60; i++) {
    store.settleNow();
    const o = store.obs()!, had = keys(store.getSnapshot().legal), hit = o.hand.find((h) => h.card === "hit");
    store.press(had.find((k) => k.startsWith(hit !== undefined ? `play:${hit.uid}` : o.pile > 0 ? "draw" : "end"))!);
    if (store.obs()!.page !== "fight") return had;
  }
  throw new Error("the foe did not fall");
}
/** Ends every turn until the run is lost. */
function lose({ store, clock }: Page): void {
  for (let i = 0; i < 100 && store.obs()?.page !== "over"; i++) {
    store.press("end");
    clock.advance(INERT_MS + 1);
  }
  expect(store.obs()!.result).toBe("lost");
}

describe("a press", () => {
  it("in the foes' turn hurries it, then ends it, and is none on a card; the controls hold a moment after it", () => {
    const { store, clock } = testStore({ speed: "normal" });
    store.newRun("regular", { seed: 1, mode: "fixture" });
    store.press("end");
    const [next] = keys(store.getSnapshot().legal) as [string];
    expect([store.press(next), store.getSnapshot().shell.busy]).toEqual(["skipped", true]);
    expect([store.press(next), store.getSnapshot().shell.busy]).toEqual(["skipped", false]);
    expect(store.press(next)).toBe("inert");
    clock.advance(INERT_MS + 1);
    expect(store.press(next)).toBeNull();
  });

  it("while his own card is still played plays the next one", () => {
    const { store } = testStore({ speed: "normal" });
    store.newRun("regular", { seed: 1, mode: "fixture" });
    const [one, two] = keys(store.getSnapshot().legal).filter((k) => k.startsWith("play:")) as [string, string];
    expect([store.press(one), store.getSnapshot().shell.busy, store.press(two)]).toEqual([null, true, null]);
    expect(store.obs()!.hand.map((h) => `play:${h.uid}`)).not.toContain(two);
  });

  // A game's lead, 2026-12-23: one 0.3 to 0.6 s after a page had come did nothing, and one before that or after it was taken.
  it("is taken on a page that has stood for that moment, whatever still plays out behind it", () => {
    const { store, clock } = testStore();
    store.loadFixture(driveTo(newRun({ seed: 1, difficulty: "regular", variant: null }), "reward"));
    store.setSettings({ speed: "normal" });
    store.press("take:hit");
    while (store.getSnapshot().model.shown?.page === "reward") clock.advance(10);
    const came = clock.now();
    while (store.getSnapshot().shell.busy) clock.advance(10);
    clock.advance(Math.max(0, came + INERT_MS - clock.now()));
    expect(store.press("end")).toBeNull();
  });

  it("that does nothing says why", () => {
    const { store } = testStore();
    store.newRun("regular", { seed: 1, mode: "fixture" });
    store.send({ kind: "act", key: "take:hit" as never });
    expect(store.getSnapshot().shell.status).toBe("That is no longer possible.");
  });

  it("on Escape shuts what is open, then lets go of a card, then ends what is played", () => {
    const { store } = testStore({ speed: "normal" });
    store.newRun("regular", { seed: 1, mode: "fixture" });
    const seen = () => [store.getSnapshot().shell.drawer, store.getSnapshot().model.picked, store.getSnapshot().shell.busy], { uid } = store.obs()!.hand[0]!;
    store.send({ kind: "local", msg: { t: "pick", uid } });
    store.openDrawer("deck");
    store.send({ kind: "cancel" });
    expect(seen()).toEqual([null, uid, false]);
    store.send({ kind: "cancel" });
    expect(seen()).toEqual([null, null, false]);
    store.press("end");
    store.send({ kind: "cancel" });
    expect(seen()).toEqual([null, null, false]);
  });

  // A player's films of ten games, 2026-12-23: START came back up at once and stood there until the run came.
  it("on START is at work until the run is there, or is taken back", () => {
    let here = (): void => {};
    const { store } = testStore({ newest: (_, then) => ((here = then), () => {}) }), start = () => store.send({ kind: "newRun", difficulty: "regular", variant: null });
    store.openNewRun();
    start();
    expect(store.atWork()).toBe(true);
    here();
    expect([store.getSnapshot().shell.screen, store.atWork()]).toEqual(["game", false]);
    store.openNewRun();
    start();
    store.toTitle();
    expect(store.atWork()).toBe(false);
  });
});

describe("what a page offers", () => {
  // A player's film and four games' leads, 2026-12-23: for 70 to 480 ms a page that was being left drew the next page's moves
  // as plain buttons, the reward's Skip as "Go to the Fight"; and with those kept off it, its own went pale.
  it("is its own until the picture changes, and then the next page's", () => {
    const page = testStore({ speed: "normal" }), { store, clock } = page;
    store.newRun("regular", { seed: 1, mode: "fixture" });
    const had = lastBlow(page), falls = store.getSnapshot();
    expect([falls.shown!.page, keys(falls.legal).includes("take:hit")]).toEqual(["fight", true]);
    expect(keys(falls.offered)).toEqual(had);
    while (store.getSnapshot().shown!.page === "fight") clock.advance(10);
    expect(keys(store.getSnapshot().offered)).toEqual(keys(store.getSnapshot().legal));
  });

  // A game's reward, 2026-12-23: it comes as the last foe falls, and its cards took no press until the cut.
  it("is all of a page the game has turned to before the picture's cut", () => {
    let turned = false;
    const page = testStore({ speed: "normal", game: { ...tiny, slice: { ...tiny.slice, turned: () => turned } } }), { store } = page;
    store.newRun("regular", { seed: 1, mode: "fixture" });
    lastBlow(page);
    turned = true;
    store.setStatus(null);
    expect(store.getSnapshot().shell.busy).toBe(true);
    expect(keys(store.getSnapshot().offered)).toContain("take:hit");
  });
});

describe("UNDO", () => {
  // Two bugs. 2026-12-19: it brought back the engine's state and kept what the page held, so a fight's opening scene was drawn
  // over it again. 2026-12-22: the card came back picked up, with its places lit, and the next click on the table played it.
  it("gives the page back as it stood before the play, and the card back in the hand and not picked up", () => {
    const { cancel: _, ...counts } = tiny.slice;
    for (const [slice, held] of [[tiny.slice, null], [counts, 1]] as const) {
      const { store } = testStore({ game: { ...tiny, slice } as GameClient<TinyShape> });
      store.newRun("regular", { seed: 1, mode: "fixture" });
      const before = store.obs();
      store.send({ kind: "local", msg: { t: "pick", uid: 1 } });
      store.press(keys(store.getSnapshot().legal).find((k) => k.startsWith("play:"))!);
      store.send({ kind: "undo" });
      expect([store.obs(), store.getSnapshot().model.picked]).toEqual([before, held]);
    }
  });

  // Ruling 5.145.
  it("leads back out of a run lost on Regular, over the title too; one lost on Hard is over, and is not offered", () => {
    for (const difficulty of ["regular", "hard"] as const) {
      const page = testStore({ storage: memoryStore() }), { store } = page;
      store.newRun(difficulty);
      lose(page);
      store.toTitle();
      store.send({ kind: "continue" });
      if (difficulty === "hard") {
        expect(store.getSnapshot().shell.screen).toBe("title");
        continue;
      }
      expect(store.obs()!.result).toBe("lost");
      store.send({ kind: "undo" });
      expect(store.obs()!.page).not.toBe("over");
    }
  });
});

describe("the title", () => {
  // The films of every game, 2026-12-23: CONTINUE said nothing but its word, in nine games of ten.
  it("says where the run to go on with stands, and the new-run page that a new one gives it up", () => {
    const { store } = testStore({ storage: memoryStore(), game: paged() });
    store.openNewRun();
    expect(render(store)).not.toContain('data-region="replaces-save"');
    store.newRun("regular");
    store.toTitle();
    expect(render(store)).toMatch(/data-region="goes-on"[^>]*>In fight 1</);
    store.openNewRun();
    expect(render(store)).toContain('data-region="replaces-save"');
  });
});

it("what a player has set, and what he has been shown once, holds for his next run and his next visit", () => {
  type Local = ReturnType<typeof tiny.slice.init> & { readonly told?: boolean };
  const device = { write: (l: Local) => ({ told: l.told === true || l.picked !== null }), read: (raw: unknown, l: Local) => ({ ...l, ...(raw as object) }) };
  const storage = memoryStore(), game = { ...tiny, slice: { ...tiny.slice, device } } as unknown as GameClient<TinyShape>, first = testStore({ storage, game }).store;
  first.setSettings({ labels: true });
  first.newRun("regular");
  first.send({ kind: "local", msg: { t: "pick", uid: 1 } });
  const { store } = testStore({ storage, game });
  store.newRun("regular");
  expect(store.getSnapshot().shell.settings.labels).toBe(true);
  expect((store as unknown as { readonly local: Local }).local.told).toBe(true);
});
