// The title's ways to begin (title-ways.tsx; as asked, 2026-12-24): REGULAR, HARD and TUTORIAL, one press each, and
// CONTINUE before them over a run that waits; which one is lit; the question before a run is given up;
// and for a player who is offered his sponsors' contracts, those as the first page of a run on Hard (cover.tsx).
// From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/title-ways.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { DEALS_OFFERED } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { useStarts } from "../../../../packages/shell/src/app/Starts.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { Difficulty, GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor, boxOf } from "../../../../packages/shell/src/layout/screens.ts";
import type { KeyValueStore } from "../../../../packages/shell/src/session/save.ts";
import { memoryStore, writeLast } from "../../../../packages/shell/src/session/save.ts";
import { type TextSize, textPx } from "../../../../packages/shell/src/theme/text.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import { RECORD_NOTICE } from "../../../../packages/protocol/src/runlog/words.ts";
import { game } from "../../content/index.ts";
import { DEALS } from "../../deals/index.ts";
import { TERMS } from "../deals.tsx";
import client from "../index.tsx";
import { phoneTitleLayout } from "../phone/pages.tsx";
import type { Shape } from "../shape.tsx";
import { Ways } from "../title-ways.tsx";

/** As long as the words the built page has (a build writes them in: here the client's own are its id and none). */
const TITLE = "Everybody Back In", HOOK = "You're the Beast of a video site, and a mass breach just ruined day 99 of \"100 Days Inside a Top-Secret Facility.\"";
const DESK = boxFor({ w: 1440, h: 900 });
const PHONE = boxOf({ w: 750, h: 340 }, ["phone"], undefined, true);

const storeOn = (storage: KeyValueStore | null): Store<Shape> => new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage, replayer: fakeReplayer });
/** A device that holds a run on its way, left on the title. */
function withRun(difficulty: Difficulty = "regular"): Store<Shape> {
  const storage = memoryStore(), first = storeOn(storage);
  first.setSettings({ speed: "instant" });
  first.newRun(difficulty, { seed: 7 });
  first.settleNow();
  const store = storeOn(storage);
  store.toTitle();
  return store;
}
const drawn = (store: Store<Shape>, on: typeof DESK): string => {
  if (!on.ok) throw new Error("no box");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: on.box }, createElement(Page, { box: on.box }))));
};
const controls = (html: string): string[] => [...html.matchAll(/data-control="([^"]*)"/g)].map((m) => m[1]!);
const words = (html: string): string => html.replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]*>/g, "\n").replace(/&#x27;/g, "'");

/** The ways as the title has them, mounted, and what each press sends. */
async function mountedOn(store: Store<Shape>) {
  const send = vi.spyOn(store, "send").mockImplementation(() => undefined as never);
  for (const what of ["addEventListener", "removeEventListener"]) vi.stubGlobal(what, () => undefined);
  const On = () => createElement(Ways, { starts: useStarts() });
  const page = await mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(On)));
  return { page, send, press: async (control: string) => (await page.point("data-control", control), page.click()) };
}
const litOn = (html: string): string[] => [...html.matchAll(/<button[^>]*data-lit[^>]*>/g)].map((m) => /data-control="([^"]*)"/.exec(m[0])![1]!);

describe("the title's ways to begin", () => {
  it("light the tutorial for who never played, the run that waits, and else what was played last", () => {
    const storage = memoryStore(), store = storeOn(storage);
    store.toTitle();
    expect(litOn(drawn(store, DESK))).toEqual(["lesson"]);
    store.openTutorial();
    store.leaveTutorial();
    expect([store.getSnapshot().shell.screen, litOn(drawn(store, DESK))]).toEqual(["title", ["new-regular"]]);
    writeLast(storage, client.ns, "hard");
    const again = storeOn(storage);
    again.toTitle();
    expect(litOn(drawn(again, DESK))).toEqual(["new-hard"]);
    const waits = drawn(withRun(), DESK);
    expect([litOn(waits), controls(waits).slice(0, 4)]).toEqual([["continue"], ["continue", "new-regular", "new-hard", "lesson"]]);
  });

  it("begin a run by one press, on the one that is pressed", async () => {
    for (const [control, difficulty] of [["new-regular", "regular"], ["new-hard", "hard"]] as const) {
      const { send, press } = await mountedOn(storeOn(memoryStore()));
      await press(control);
      expect(send.mock.calls).toEqual([[expect.objectContaining({ kind: "newRun", difficulty })]]);
    }
  });

  it("over a run that waits, ask in the pressed one's own place before anything is given up", async () => {
    const store = withRun(), { page, send, press } = await mountedOn(store);
    const asks = () => page.of("button").filter((b) => "data-asking" in b).map((b) => b["data-control"]);
    expect(asks()).toEqual([]);
    await press("new-hard");
    expect([asks(), send.mock.calls]).toEqual([["new-hard"], []]);
    const Asked = () => {
      const starts = useStarts();
      return createElement(Ways, { starts: { ...starts, hard: { ...starts.hard, asking: true } } });
    };
    const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Asked)));
    expect(words(html).split("Press again to give it up")).toHaveLength(2);
  });
});

// As asked, 2026-12-24: what Hard does ran on under TUTORIAL and read as said of that, and his mouth was covered.
describe("the ways on a phone", () => {
  const sizes = [[712, 331], [712, 353], [750, 340], [844, 340], [844, 390], [932, 430]] as const;

  // Regression (712 by 300, 2026-12-24): with the words at their largest what Hard does ran off the page's foot.
  it.each([[712, 300], ...sizes] as const)("at %i by %i have the words as large as the player wants, as far as all of them stay on the page", (w, h) => {
    for (const saved of [false, true])
      for (const ran of [false, true]) {
        const of = (text: TextSize) => phoneTitleLayout({ w, h }, { keys: [], ran, title: TITLE, hook: HOOK, saved, notice: ran || saved ? null : RECORD_NOTICE }, (px) => textPx(px, text));
        const way = (l: ReturnType<typeof of>) => l.parts.find((p) => p.name === "REGULAR")!.r, usual = way(of("normal"));
        for (const text of ["large", "largest"] as const) {
          const l = of(text), says = l.parts.filter((p) => ["title", "line", "hook"].includes(p.name));
          expect(Math.max(...l.parts.map((p) => p.r.y + p.r.h)), `${text}: the foot`).toBeLessThanOrEqual(h);
          expect(Math.max(...says.map((p) => p.r.y + p.r.h)), `${text}: over the ways`).toBeLessThanOrEqual(way(l).y);
          expect(way(l).w, `${text}: a way`).toBeGreaterThanOrEqual(usual.w * 0.85 - 1);
          expect(l.parts.find((p) => p.name === "hook")!.px!).toBeGreaterThanOrEqual(of("normal").parts.find((p) => p.name === "hook")!.px!);
        }
      }
  });
});

describe("the contracts before a run on Hard", () => {
  /** The title of a player who has won on Hard, with HARD pressed. */
  const signs = (on: typeof DESK, text: TextSize = "normal"): string => {
    const store = storeOn(memoryStore());
    store.setSettings({ text });
    store.toTitle();
    store.openDeals(true);
    store.openNewRun();
    return drawn(store, on);
  };

  it("are where HARD leads who is offered some, and nobody else", async () => {
    const store = storeOn(memoryStore());
    store.openDeals(true);
    const { send, press } = await mountedOn(store);
    await press("new-hard");
    expect(send.mock.calls).toEqual([[{ kind: "newRunPage", difficulty: "hard" }]]);
    // The page itself, asked for by one who is offered none, is the title.
    const none = storeOn(memoryStore());
    none.openNewRun();
    expect(controls(drawn(none, DESK)).slice(0, 3)).toEqual(["new-regular", "new-hard", "lesson"]);
  });

  it.each([["the desk", DESK], ["a phone", PHONE]] as const)("lie on %s each as a way to begin, and one with none beside them, with the way back and nothing to pick", (_, box) => {
    const html = signs(box), deals = client.engine.deals!.list.slice(0, DEALS_OFFERED).map((d) => `deal-${d.id}`);
    expect([...controls(html)].sort()).toEqual(["back", "start", ...deals].sort());
    expect(html).not.toContain("data-setting=");
    expect(words(html)).not.toMatch(/^\s*start\s*$/im);
  });

  // The coordinator, 2026-12-23: what each deal gives and takes is plain before the first press, in signs, a line of words each.
  it("says what each contract gives and what it takes, in signs and one short line each", () => {
    expect(Object.keys(TERMS)).toEqual(Object.keys(DEALS));
    for (const [id, terms] of Object.entries(TERMS)) for (const { signs: of, line } of [terms.gives, terms.takes]) expect([of.length > 1, line.length <= 32], `${id}: ${line}`).toEqual([true, true]);
    for (const box of [DESK, PHONE]) for (const side of ["gives", "takes"]) expect(signs(box).split(`data-side="${side}"`)).toHaveLength(DEALS_OFFERED + 1);
  });
});

