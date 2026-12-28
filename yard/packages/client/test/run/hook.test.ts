// The run's hook is told in every run, once. The owner, 2026-12-20: the hook is told every run in one line, and 1931 is
// the only year spoken. Regression (2026-12-24): a run begun from the end of the last, as most are, never told it. There
// Augie says it over the first case, which is dealt and answers as it always was; the first press folds it away.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeAll, describe, expect, it } from "vitest";
import { noir, noirStory } from "@yard/content-noir";
import { Prologue } from "../../src/run/hub/Prologue.tsx";
import { StoreContext } from "../../src/shared/app/context.tsx";
import { legalOf } from "../../src/shared/app/legal.ts";
import { beginLeft } from "../../src/shared/app/newest.ts";
import type { Store } from "../../src/shared/app/store.ts";
import { memoryStore } from "../../src/shared/session/save.ts";
import { KEY, namespaceOf, storageKey } from "../../../shell/src/game.ts";
import { assets, render } from "../encounter/helpers.ts";
import { lose, win } from "../shared/ends.ts";
import { testStore } from "../shared/store-runs.ts";

beforeAll(assets);

const open = (storage = memoryStore()) => ({ ...testStore(noir, storage), storage });
type Page = ReturnType<typeof open>;

/** How often the hook stands on the page as it is now. */
function told({ store }: Page): number {
  const { prologue } = store.getSnapshot();
  const over = prologue === null ? "" : renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(Prologue, { p: prologue })));
  return `${render(store)}${over}`.replaceAll("&#x27;", "'").split(`<span>${noirStory.opening.line}</span>`).length - 1 + (prologue?.phase === "black" ? 1 : 0);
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

const by = (begin: (s: Store) => void, before: (p: Page) => void = () => {}) => (): Page => {
  const p = open();
  before(p);
  begin(p.store);
  return p;
};
const wins = (p: Page) => win(p, p.storage);
const WAYS: readonly (readonly [string, () => Page])[] = [
  ["REGULAR on the title", by((s) => s.startRun("regular"))],
  ["Dot Pruitt on the title", by((s) => s.callWitness("deal-dot"))],
  ["AGAIN after a loss", by((s) => s.again(), (p) => (p.store.startRun("hard"), lose(p)))],
  ["HARD after a win", by((s) => s.next("hard"), wins)],
  // Her run opens on the pages his deck is picked from; its first case is a day later.
  ["June Lacey, who begins with no case, after a win", by((s) => s.callWitness("deal-june"), wins)],
  ["AGAIN where a newer build stands", by((s) => {
    const tab = memoryStore();
    tab.setItem(storageKey(namespaceOf("noir"), KEY.next), JSON.stringify({ difficulty: "hard", variant: null, again: true, at: Date.now() }));
    expect(beginLeft(s, tab)).toBe(true);
  })],
];

describe("the hook", () => {
  it.each(WAYS)("is on the page once, and the first hand is played while it stands: %s", (_, begin) => {
    const p = begin();
    const pages = begun(p);
    expect(pages.filter((n) => n > 0)).toEqual([1]);
    const { store, clock } = p;
    // Where it is told over the case, no time takes it away, and nothing waits for it.
    clock.advance(60000);
    expect(told(p)).toBe(pages.at(-1));
    expect(store.press(legalOf(store.getSnapshot().obs!, "play")[0]!.key)).toBeNull();
    clock.advance(400);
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

  it("comes before the case's own first line, which comes up at the press that folds it", () => {
    const p = open();
    p.store.newRun("hard", { seed: 3, coldOpen: "night_court", straight: true });
    const own = noir.content.cases["night_court" as keyof typeof noir.content.cases]!.opening!.says;
    const says = () => render(p.store).replaceAll("&#x27;", "'").includes(`<span>${own}</span>`);
    expect([told(p), says()]).toEqual([1, false]);
    p.store.foldHook();
    expect([told(p), says()]).toEqual([0, true]);
  });
});
