// A first visit on a slow line: what is asked for before what, and what a page waits for (first.ts, tune.ts, laid.tsx,
// next.ts, under.ts); site.test.ts has the bodies the first fight waits for. That the story's pictures come before all of
// this is the shell's (packages/shell/src/main.tsx).
// Regressions, all measured on lines of 75 to 130 KB a second, 2026-12-24, and one on the owner's Mac.

import { afterEach, expect, it, vi } from "vitest";
import { createElement } from "react";
import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { ViewProps } from "../../../../packages/shell/src/game.ts";
import { useSnap, useStore } from "../../../../packages/shell/src/app/context.tsx";
import { art } from "../art.tsx";
import { Fight } from "../fight.tsx";
import client from "../index.tsx";
import { KERB_PIECES } from "../kerb.tsx";
import { nextPictures } from "../next.ts";
import { PhoneFight } from "../phone/fight.tsx";
import type { Shape, SkateObs } from "../shape.tsx";
import { ART } from "../shape.tsx";
import { FORMS, boxAt, live, storeAt } from "./page.tsx";

afterEach(() => void vi.useRealTimers());

// The fight opened on a kerb with holes in it, and a foe only the tutorial has came before her first hand: that one and the
// title's whole copy of her were 1270 KB before the reward's own pictures.
it("the first fight has the whole kerb before a foe, those before her cards, and then the line is free for what comes after it", async () => {
  vi.resetModules();
  const asked: string[] = [], ask = (what: string): void => void asked.push(what);
  vi.stubGlobal("Image", class { onload = () => {}; decode = () => Promise.resolve(); complete = false; set src(url: string) { ask(url); setTimeout(() => this.onload(), 0); } });
  vi.doMock("../../../../packages/shell/src/cinema/available.ts", async (real) => ({ ...(await real<object>()), ownStage: () => true, unavailable: () => false }));
  vi.doMock("../../../../packages/shell/src/art/line.ts", () => ({ slowLine: () => true }));
  vi.doMock("../skin/city.ts", () => {
    const file = (kind: string) => async (id: string) => (ask(`${kind}${id}`), {});
    return { drawn: () => true, fetchSet: file("set "), fetchBody: file("all of "), fetchFirstCopy: file(""), cameOver: (_: string, read: Promise<unknown>) => read, fetchHer: async () => file("her ")("pictures"), Theatre: () => null, CoverPicture: () => "she rides" };
  });
  const { storyFrom } = await import("../newcomer.ts");
  await import("../first.ts");
  // Somebody new pressed REGULAR on the page before the script was here.
  storyFrom({ story: false, inTutorial: () => null, getSnapshot: () => ({ shell: { screen: "game", intro: true, introAt: 0 } }) } as unknown as Parameters<typeof storyFrom>[0]);
  void (await import("../skin/site.tsx")).Theatre.part.want();
  const at = (name: string): number => { const i = asked.findIndex((a) => a.includes(name.replace("/", "."))); return i < 0 ? Infinity : i; };
  await vi.waitFor(() => expect(at("card.")).toBeLessThan(Infinity));
  for (let n = -1; n !== asked.length; ) (n = asked.length), await new Promise((r) => setTimeout(r, 20));
  for (const piece of KERB_PIECES) expect(at(piece), piece).toBeLessThan(at("set stair"));
  // Whoever fights there comes with the place he fights in, painted.
  expect(at("set stair")).toBeLessThan(at("card."));
  // Regression (2026-12-31): painted, she had no body to fetch any more, which the title waited for, so she stood still on it for ever.
  expect(at("her pictures")).toBeLessThan(at("card."));
  expect(renderToStaticMarkup(createElement((await import("../skin/site.tsx")).CoverPicture as ComponentType))).toContain("she rides");
  for (const later of ["set nave", "all of "]) expect(at(later), later).toBe(Infinity);
});

// The whole track, 2.9 MB, was fetched beside the story and the first fight's bodies, a third of all that came before her first hand.
it("her track plays by its lean copy through the first fight, and by the whole one from the page after it on and on every later visit", async () => {
  const kept = new Map<string, string>();
  vi.stubGlobal("localStorage", { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v) });
  /** Which copy is heard on each page in turn. */
  const visit = async (slow: boolean, pages: readonly ("title" | "fight" | "reward")[]): Promise<readonly string[]> => {
    vi.resetModules();
    vi.doMock("../../../../packages/shell/src/art/line.ts", () => ({ slowLine: () => slow }));
    const { tuneOf } = await import("../tune.ts"), t = tuneOf({ passenger: { files: ["whole"] } }, { passenger: { files: ["lean"] } }, () => true);
    return pages.map((p) => {
      const heard = t.beds[t.plays(p, p === "reward") ?? ""], comes = t.fetches(p).length > 0 ? ", and the whole one comes" : "";
      return `${heard === undefined ? "none" : "files" in heard ? "whole" : "lean"}${comes}`;
    });
  };
  expect(await visit(true, ["title"])).toEqual(["lean"]);
  expect(await visit(true, ["title", "fight", "reward", "fight"])).toEqual(["lean", "lean, and the whole one comes", "whole", "whole"]);
  expect(await visit(true, ["title", "fight"])).toEqual(["whole", "whole"]);
  kept.clear();
  expect(await visit(false, ["title", "fight", "reward"])).toEqual(["whole", "whole", "whole"]);
});

it("a page between two fights, which comes behind the title, is waited for by whoever goes to it, and stands there once it is here", async () => {
  vi.resetModules();
  let come = (): void => undefined;
  const way = new Promise<void>((ok) => (come = ok)), names = ["run", "reward", "rest", "fence", "study", "ending", "deck", "map"], all = (what: string) => Object.fromEntries(names.map((n) => [n, () => createElement("i", null, what)]));
  vi.doMock("../between.ts", async () => (await way, { DESK_PAGES: all("a desk's"), PHONE_PAGES: all("a phone's"), PhoneFight: () => null }));
  const { pageNeeds, viewsOf } = await import("../laid.tsx"), { run } = viewsOf(null);
  vi.stubGlobal("document", { querySelector: () => null });
  const drawn = (form: string): string => renderToStaticMarkup(createElement(run as ComponentType<ViewProps<Shape>>, { model: { obs: null, shown: null, legal: [], scene: 0 }, send: () => undefined, box: { form } } as unknown as ViewProps<Shape>));
  for (const page of ["title", "newRun", "fight"]) expect(pageNeeds(page), page).toBeNull();
  const waits = pageNeeds("reward:trophy");
  expect([waits === null, drawn("desk")]).toEqual([false, ""]);
  come();
  await waits;
  expect([pageNeeds("run"), drawn("desk"), drawn("phone")]).toEqual([null, "<i>a desk&#x27;s</i>", "<i>a phone&#x27;s</i>"]);
  vi.doUnmock("../between.ts");
});

// The cards a won fight offers come lying on their faces, so the page that was to come whole said that nothing was lacking, and
// they turned over blurred; and the wall came a second and a half after everything else.
it("as a fight is won the cards it offers come before anything else, and the page they lie on waits for them and for what it stands on", () => {
  const options = ["body_varial", "hang_on", "mixtape"].map((card) => ({ card })), pictures = options.map((c) => art.picture(ART.card(c.card)));
  const won = { screen: { view: "reward", choice: { choice: "card", options } }, run: { act: 1, relics: [], deck: [{ card: "ollie" }] } } as unknown as SkateObs;
  expect(pictures).not.toContain(null);
  expect(nextPictures(won).slice(0, 3)).toEqual(pictures);
  expect(client.needs!("reward", won, { model: {} as never, box: null })).toEqual(expect.arrayContaining([...pictures, art.picture("thing/wall"), art.picture("thing/her_board")]));
});

// The owner's Mac, 2026-12-25: "At the press on HARD on the title: 2.3 seconds in which no picture is drawn." The browser
// painted the whole of the fight's page for the first time in the picture the story came with, which covers it.
it.each(FORMS)("the first fight's page is not painted with the story that covers it, and is whole once the story is over or has stood a while (%s)", async (form) => {
  vi.useFakeTimers();
  vi.stubGlobal("requestAnimationFrame", (then: () => void) => setTimeout(then, 16));
  /** `clip` is all the browser is told not to paint. */
  const begun = async () => {
    const store = storeAt(null);
    store.newRun("hard");
    expect(store.getSnapshot().shell.intro).toBe(true);
    const Page = () => createElement(form === "desk" ? Fight : PhoneFight, { box: boxAt(form), model: useSnap().model, send: useStore().send } as unknown as ViewProps<Shape>), on = await live(store, form, createElement(Page));
    return { store, on, clip: () => on.of("div").find((d) => d["data-region"] === "fight")!["style clip"] };
  };
  const slow = await begun();
  expect(slow.clip()).toBe("rect(0px 0px auto 0px)");
  await slow.on.after(() => vi.advanceTimersByTime(60_000));
  expect([slow.store.getSnapshot().shell.intro, slow.clip()]).toEqual([true, undefined]);
  const quick = await begun();
  await quick.on.after(() => quick.store.closeIntro());
  expect(quick.clip()).toBeUndefined();
});
