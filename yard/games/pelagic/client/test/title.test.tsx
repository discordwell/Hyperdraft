// The title's three starts. The owner, 2026-12-24, for every game: "every game should have a "Regular" and a "Hard"
// difficulty options, as well as a tutorial that you can click on", with no page between a start and its run. That a
// press gets there is seen in a browser (turns.browser.ts).
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { quietMarkup } from "../../../../packages/shell/node/early.ts";
import type { GameShape, ViewProps } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { askLesson, lessonDue } from "../../../../packages/shell/src/lesson/play.ts";
import { ManualClock } from "../../../../packages/shell/src/stage/clock.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { Front, answered, startRun } from "../front.tsx";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";
import { Title } from "../title.tsx";

/** A browser and what it keeps, opened on the title as often as asked. */
function browser(): () => Store<GameShape> {
  const kept = new Map<string, string>();
  const storage = { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v), removeItem: (k: string) => void kept.delete(k) };
  return () => new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage, replayer: createReplayer }) as unknown as Store<GameShape>;
}
/** The controls on the title in order, and which is lit. */
function title(store: Store<GameShape>): { readonly controls: readonly string[]; readonly lit: readonly string[] } {
  const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(Front, { phone: false, size: { w: 1665, h: 900 }, browser: true })));
  const all = html.match(/<button[^>]*>/g) ?? [], name = (b: string) => /data-control="([^"]*)"/.exec(b)![1]!;
  return { controls: all.map(name), lit: all.filter((b) => b.includes("data-lit")).map(name) };
}

describe("the title", () => {
  it.each([["desk", 1728, 934], ["phone", 844, 390]] as const)("has Maren on it before the script, on a %s", (form, w, h) => {
    // Regression (a stranger, 2026-12-24): half the first page was empty water till the script and what draws her were here.
    const box = { form, size: { w, h }, scale: 1, offset: { x: 0, y: 0 } } as unknown as ViewProps<Shape>["box"];
    const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: browser()() }, createElement(Title, { box } as ViewProps<Shape>)));
    const { text, drawings } = quietMarkup(html);
    const hers = /<div data-her-still=""[^>]*url\(&quot;\ue001(\d+)\ue002&quot;\)/.exec(text);
    expect(drawings[Number(hers?.[1])]).toMatch(/^data:image\/webp;base64,/);
  });

  it.each(["regular", "hard"] as const)("has the tutorial lit for one who never played, and %s begins with no lesson over it", (difficulty) => {
    const store = browser()();
    expect(title(store)).toEqual({ controls: ["new-regular", "new-hard", "lesson", "settings", "rules"], lit: ["lesson"] });
    startRun(store, difficulty);
    expect([store.getSnapshot().shell.screen, store.lastDifficulty, lessonDue(store, store.obs()!)]).toEqual(["game", difficulty, false]);
  });

  it("has a run lit once the tutorial was left", () => {
    const store = browser()();
    askLesson(store);
    store.lesson()!.buttons.find((b) => b.is === "skip")!.go();
    expect([store.getSnapshot().shell.screen, title(store).lit]).toEqual(["title", ["new-regular"]]);
  });

  it("has CONTINUE first over a run that waits, and nothing else lit", () => {
    const open = browser();
    startRun(open(), "hard");
    expect(title(open())).toEqual({ controls: ["continue", "new-regular", "new-hard", "lesson", "settings", "rules"], lit: [] });
  });

  it("gives up a run that waits only at a second press on the same start, which is no double click", () => {
    expect(answered(null, "hard", 1000, false)).toBe("begins");
    const asked = answered(null, "hard", 1000, true);
    expect(asked).toEqual({ on: "hard", at: 1000 });
    if (asked === "begins") throw new Error("it began");
    expect(answered(asked, "hard", 1200, true)).toBe(asked);
    expect(answered(asked, "regular", 3000, true)).toEqual({ on: "regular", at: 3000 });
    expect(answered(asked, "hard", 3000, true)).toBe("begins");
  });
});
