// The title's ways to begin (title-ways.tsx; as asked, 2026-12-24): REGULAR, HARD and TUTORIAL, one press each, and
// CONTINUE before them over a run that waits; which one is lit; the question before a run is given up;
// and for a player who is offered his sponsors' contracts, those as the first page of a run on Hard (cover.tsx).
// From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/title-ways.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { DEALS_OFFERED, stateUnder } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { useStarts } from "../../../../packages/shell/src/app/Starts.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { REGULAR_UNDO } from "../../../../packages/shell/src/app/starts.ts";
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
import { largerTitle } from "../cover.tsx";
import { lostAtGate } from "../facts.tsx";
import { ON_HARD } from "../hard.ts";
import client from "../index.tsx";
import { SPARE } from "../letters.ts";
import { phoneTitleLayout } from "../phone/pages.tsx";
import { wrap } from "../phone/rect.tsx";
import type { Shape } from "../shape.tsx";
import { reachOn } from "../title-lies.ts";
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
  it.each([["the desk", DESK], ["a phone", PHONE]] as const)("are three on %s, with how far back UNDO goes under Regular and what Hard does under Hard, each once", (_, box) => {
    const store = storeOn(memoryStore());
    store.toTitle();
    const html = drawn(store, box);
    expect(controls(html).slice(0, 3)).toEqual(["new-regular", "new-hard", "lesson"]);
    const said = (from: string, to: string): string => /class="beast-way-says">([^<]*)</.exec(html.slice(html.indexOf(`data-of="${from}"`), html.indexOf(`data-of="${to}"`)))![1]!.replace(/&#x27;/g, "'");
    expect([said("regular", "hard"), said("hard", "tutorial")]).toEqual([REGULAR_UNDO, ON_HARD]);
    for (const line of [REGULAR_UNDO, ON_HARD]) expect(words(html).split(line)).toHaveLength(2);
    expect(words(html)).not.toMatch(/new run|start$/im);
  });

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
  it.each(sizes)("at %i by %i keep each line in its own width, Hard's in three at the most, and stand clear of his mouth", (w, h) => {
    const { mouth } = reachOn({ w, h }, true);
    for (const saved of [false, true])
      for (const ran of [false, true]) {
        const { parts } = phoneTitleLayout({ w, h }, { keys: [], ran, title: client.words.title, hook: client.words.hook ?? "", saved, notice: ran || saved ? null : RECORD_NOTICE });
        const at = (name: string) => parts.find((p) => p.name === name)!.r;
        for (const [way, line] of [["REGULAR", "how far back UNDO goes"], ["HARD", "what Hard does"]] as const) expect([at(line).x, at(line).w]).toEqual([at(way).x, at(way).w]);
        expect(wrap(ON_HARD, 12, at("HARD").w * SPARE).lines).toBeLessThanOrEqual(3);
        expect(wrap(REGULAR_UNDO, 12, at("REGULAR").w).lines).toBeLessThanOrEqual(3);
        for (const way of ["REGULAR", "HARD", "TUTORIAL"]) expect(at(way).x + at(way).w <= mouth.x || at(way).y >= mouth.y, `${way}${saved ? ", a run that waits" : ""}`).toBe(true);
      }
  });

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

// Regression (1024 by 768, 2026-12-24): with the words at their largest EVERYBODY stood under SETTINGS.
describe("the title on a desk with larger words", () => {
  const name = (w: number, h: number, px: number, text: TextSize): number => {
    const edge = Math.round(w * 0.03), around = reachOn({ w, h }, false).money - h * 0.02 - edge;
    return largerTitle({ w, h }, { title: TITLE, hook: HOOK, px, around, edge, ran: false, saved: false, said: null, notice: RECORD_NOTICE }, (of) => textPx(of, text)).px;
  };

  it("has a smaller name where the lines under it take its room, and the same one where they do not", () => {
    expect(name(1024, 768, 70, "normal")).toBe(70);
    expect(name(1024, 768, 70, "largest")).toBeLessThan(70);
    expect(name(1728, 934, 140, "largest")).toBe(140);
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

  // Regression (1024 by 768 and 1728 by 934, 2026-12-24): with larger words his lines ran off the papers at both sides and the
  // foot, and BACK out of its button. A desk's papers take a line in two rows and grow with it.
  it("keep their words on the paper at every size of text", () => {
    const h = 280, rows = (html: string) => new Set([...html.matchAll(/data-side="[^"]*".*?<\/span><span style="[^"]*white-space:(\w+)/g)].map((m) => m[1]));
    const paper = (html: string) => /data-region="deals" style="([^"]*)"/.exec(html)![1]!, back = (html: string) => /data-control="back"[^>]*style="([^"]*)"/.exec(html)?.[1] ?? "";
    expect([rows(signs(DESK)), paper(signs(DESK)), back(signs(DESK))]).toEqual([new Set(["nowrap"]), expect.stringMatching(`;height:${h}px`), ""]);
    for (const text of ["large", "largest"] as const) expect([rows(signs(DESK, text)), paper(signs(DESK, text)), back(signs(DESK, text))], text).toEqual([new Set(["normal"]), expect.stringMatching(`;min-height:${h}px`), "flex:none"]);
    // A phone's hold no second row: a line grows as far as the longest of them fits in one.
    for (const text of ["normal", "largest"] as const) expect([...signs(PHONE, text).matchAll(/font-size:max\(12px, min\([^"]*cqw/g)], text).toHaveLength(2 * DEALS_OFFERED);
  });

  // The coordinator, 2026-12-23: what each deal gives and takes is plain before the first press, in signs, a line of words each.
  it("says what each contract gives and what it takes, in signs and one short line each", () => {
    expect(Object.keys(TERMS)).toEqual(Object.keys(DEALS));
    for (const [id, terms] of Object.entries(TERMS)) for (const { signs: of, line } of [terms.gives, terms.takes]) expect([of.length > 1, line.length <= 32], `${id}: ${line}`).toEqual([true, true]);
    for (const box of [DESK, PHONE]) for (const side of ["gives", "takes"]) expect(signs(box).split(`data-side="${side}"`)).toHaveLength(DEALS_OFFERED + 1);
  });
});

// The coordinator, 2026-12-23: a run lost in Act 3 on Hard brings one contract, beside the way to the next run with none.
describe("the ending of a run lost in Act 3", () => {
  const lost = lostAtGate(null);
  const drawn = (difficulty: Difficulty, on: typeof DESK, page: number, text: TextSize = "normal"): string => {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: memoryStore(), replayer: fakeReplayer });
    store.setSettings({ text });
    store.loadFixture(stateUnder(game, lost, null, difficulty));
    store.settleNow();
    store.openDeals("lost");
    for (let i = 0; i < page; i++) store.send({ kind: "local", msg: { t: "scene" } });
    if (!on.ok) throw new Error("no box");
    return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: on.box }, createElement(Page, { box: on.box }))));
  };
  const contracts = (html: string): string[] => controls(html).filter((c) => c.startsWith("deal-"));

  it.each([["the desk", DESK], ["a phone", PHONE]] as const)("lays the first contract on %s, on each of its pages, and the way on with none says what it said", (_, box) => {
    for (const page of [0, 1]) {
      const html = drawn("hard", box, page);
      expect(contracts(html)).toEqual([`deal-${Object.keys(DEALS)[0]!}`]);
      expect(words(html)).toContain("Shoot it again, on Hard");
    }
    expect(contracts(drawn("regular", box, 0))).toEqual([]);
  });

  // Regression (712 by 300, 2026-12-24): beside larger words his picture is narrower, and the second line ran off the paper.
  it.each([["the desk", DESK], ["a phone", PHONE]] as const)("lets a contract's lines on %s stand in two rows where the words are larger", (_, box) => {
    const rows = (text: TextSize) => [...drawn("hard", box, 0, text).matchAll(/data-side="[^"]*".*?<\/span><span style="[^"]*white-space:(\w+)/g)].map((m) => m[1]);
    expect([rows("normal"), rows("large"), rows("largest")]).toEqual([["nowrap", "nowrap"], ["normal", "normal"], ["normal", "normal"]]);
  });
});
