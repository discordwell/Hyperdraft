// The run's hook is told in every run, once. The owner, 2026-12-20: the hook is told every run in one line, and 1931 is
// the only year spoken. Regression (2026-12-24): a run begun from the end of the last, as most are, never told it. There
// Augie says it over the first case, which is dealt and answers as it always was; the first press folds it away.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeAll, describe, expect, it } from "vitest";
import { noir, noirStory } from "@yard/content-noir";
import { legalActions, parseSpendPayload, step } from "@yard/core";
import { SILENCE, talk, waits } from "../../src/encounter/said.ts";
import type { Said } from "../../src/encounter/said.ts";
import { Prologue } from "../../src/run/hub/Prologue.tsx";
import { StoreContext } from "../../src/shared/app/context.tsx";
import { legalOf } from "../../src/shared/app/legal.ts";
import { beginLeft } from "../../src/shared/app/newest.ts";
import { Store } from "../../src/shared/app/store.ts";
import { endingState } from "../../src/shared/hooks/fixtures.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import type { KeyValueStore } from "../../src/shared/session/save.ts";
import { memoryStore } from "../../src/shared/session/save.ts";
import { Session } from "../../src/shared/session/session.ts";
import { ManualClock } from "../../src/shared/timeline/clock.ts";
import { KEY, namespaceOf, storageKey } from "../../../shell/src/game.ts";

import { assets, render } from "../encounter/helpers.ts";

beforeAll(assets);

type Page = { readonly store: Store; readonly clock: ManualClock; readonly storage: KeyValueStore };

/** The page over what the browser keeps, as a reload makes it. */
function open(storage: KeyValueStore = memoryStore()): Page {
  const clock = new ManualClock();
  const store = new Store({ game: noir, clock, storage, strict: true, randomSeed: () => 1 });
  store.setSettings({ speed: "instant" });
  return { store, clock, storage };
}

/** Loses the run on the page: every turn ends with nothing spent. */
function lost(p: Page = open(), begin: (s: Store) => void = (s) => s.startRun("hard")): Page {
  const { store, clock } = p;
  begin(store);
  for (let i = 0; i < 5; i++) store.advancePrologue(true);
  for (let i = 0; i < 3000 && store.getSnapshot().screen !== "room9"; i++) {
    clock.advance(400);
    const o = store.getSnapshot().obs!;
    const key = legalOf(o, "endTurn").find((l) => parseSpendPayload(l.action.payload)!.spend.length === 0)?.key ?? legalOf(o, "follow")[0]?.key ?? legalOf(o, "takeCard")[0]?.key ?? o.legal[0]!.key;
    expect(store.press(key)).toBeNull();
  }
  expect(store.getSnapshot().screen).toBe("room9");
  return p;
}

/** Wins the run on the page, by the blow it stands one before. */
function won(): Page {
  const p = open();
  const state = endingState(noir, 30);
  p.store.load(new Session(noir, state, { mode: "run", store: p.storage, profile: NEW_CLIENT_PROFILE }));
  const blow = legalActions(noir, state).find((l) => {
    const r = step(noir, structuredClone(state), l.action);
    return r.ok && r.state.screen.screen === "over";
  })!;
  p.clock.advance(1000);
  expect(p.store.press(blow.key)).toBeNull();
  p.clock.advance(1000);
  expect(p.store.getSnapshot().obs!.screen).toMatchObject({ view: "over", result: "won" });
  return p;
}

const LINE = noirStory.opening.line;
/** How often the hook stands on the page as it is now. */
function told({ store }: Page): number {
  const { prologue } = store.getSnapshot();
  const over = prologue === null ? "" : renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(Prologue, { p: prologue })));
  return `${render(store)}${over}`.replaceAll("&#x27;", "'").split(`<span>${LINE}</span>`).length - 1 + (prologue?.phase === "black" ? 1 : 0);
}

/** From the press that begins the run to its first case with his hand before him: what each page on the way tells. */
function begun(p: Page): number[] {
  const { store, clock } = p;
  const pages: number[] = [told(p)];
  for (let i = 0; i < 40 && (store.getSnapshot().prologue !== null || store.getSnapshot().screen !== "encounter"); i++) {
    if (store.getSnapshot().prologue !== null) store.advancePrologue();
    else {
      clock.advance(400);
      const o = store.getSnapshot().obs!;
      expect(store.press((legalOf(o, "follow")[0] ?? o.legal[0]!).key)).toBeNull();
      clock.advance(400);
    }
    pages.push(told(p));
  }
  expect(store.getSnapshot().screen).toBe("encounter");
  return pages;
}

const WAYS: readonly (readonly [string, () => Page])[] = [
  ["REGULAR on the title", () => ((p) => (p.store.startRun("regular"), p))(open())],
  ["HARD on the title", () => ((p) => (p.store.startRun("hard"), p))(open())],
  ["Dot Pruitt on the title", () => ((p) => (p.store.callWitness("deal-dot"), p))(open())],
  ["June Lacey on the title, who begins with no case", () => ((p) => (p.store.callWitness("deal-june"), p))(open())],
  ["AGAIN after a loss", () => ((p) => (p.store.again(), p))(lost())],
  ["REGULAR after a loss on Hard", () => ((p) => (p.store.next("regular"), p))(lost())],
  ["HARD after a loss", () => ((p) => (p.store.next("hard"), p))(lost())],
  ["AGAIN after a loss as a witness told it", () => ((p) => (p.store.again(), p))(lost(open(), (s) => s.callWitness("deal-dot")))],
  ["AGAIN after a win", () => ((p) => (p.store.again(), p))(won())],
  ["HARD after a win", () => ((p) => (p.store.next("hard"), p))(won())],
  ["the next witness after a win", () => ((p) => (p.store.callWitness("deal-sorkin"), p))(won())],
  // Her run opens on the pages his deck is picked from; its first case is a day later.
  ["June Lacey, who begins with no case", () => ((p) => (p.store.callWitness("deal-june"), p))(won())],
  ["AGAIN where a newer build stands", () => {
    const tab = memoryStore();
    tab.setItem(storageKey(namespaceOf("noir"), KEY.next), JSON.stringify({ difficulty: "hard", variant: null, again: true, at: Date.now() }));
    const p = open();
    expect(beginLeft(p.store, tab)).toBe(true);
    return p;
  }],
];

describe("the hook", () => {
  it.each(WAYS)("is on the page once, and the first hand is played while it stands: %s", (_, begin) => {
    const p = begin();
    const pages = begun(p);
    expect(pages.filter((n) => n > 0)).toEqual([1]);
    const { store, clock } = p;
    // Where it is told over the case, no time takes it away, and nothing waits for it.
    const over = pages.at(-1) === 1;
    clock.advance(60000);
    expect(told(p)).toBe(over ? 1 : 0);
    const first = legalOf(store.getSnapshot().obs!, "play")[0]!;
    expect(store.press(first.key)).toBeNull();
    clock.advance(400);
    expect(told(p)).toBe(0);
    store.undo();
    expect(told(p)).toBe(0);
    // The page loaded anew goes on with the run, and has nothing to tell.
    const later = open(p.storage);
    expect(later.store.continueRun()).toBe(true);
    expect(told(later)).toBe(0);
  });

  it("is still to come for whoever loads the page anew before June Lacey's first case", () => {
    const p = open();
    p.store.callWitness("deal-june");
    const later = open(p.storage);
    expect(later.store.continueRun()).toBe(true);
    expect(begun(later).filter((n) => n > 0)).toEqual([1]);
  });

  it("is said as the hand is dealt: a card is played in the middle of the deal", () => {
    const { store, clock } = lost();
    store.setSettings({ speed: "normal" });
    clock.advance(1000);
    store.again();
    clock.advance(50);
    expect(store.getSnapshot()).toMatchObject({ busy: true, hook: true });
    expect(store.press(legalOf(store.getSnapshot().obs!, "play")[0]!.key)).toBeNull();
  });

  it("comes before the case's own first line, which comes up at the press that folds it", () => {
    for (const coldOpen of ["night_court", "box_forty_one"]) {
      const p = open();
      p.store.newRun("hard", { seed: 3, coldOpen, straight: true });
      const own = noir.content.cases[coldOpen as keyof typeof noir.content.cases]!.opening!.says;
      const says = () => render(p.store).replaceAll("&#x27;", "'").includes(`<span>${own}</span>`);
      expect([told(p), says()], coldOpen).toEqual([1, false]);
      p.store.foldHook();
      expect([told(p), says()], coldOpen).toEqual([0, true]);
    }
  });

  it("leaves that line its time where the press that folds it plays a card at once", () => {
    const own: Said = { who: { by: "augie" }, name: "Augie", says: "Good evening." };
    const held = waits([own]);
    expect(held.on).toBeNull();
    const after = talk(held, [], 1000);
    expect(after.on).toEqual(own);
    expect(talk(after, [], after.until - 1).on).toEqual(own);
    expect(talk(after, [], after.until).on).toBeNull();
    expect(talk(waits([]), [], 1000).on).toEqual(SILENCE.on);
  });
});
