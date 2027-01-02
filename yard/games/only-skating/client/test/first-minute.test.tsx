// A first visit on a slow line: what is asked for before what, and what a page waits for (first.ts, tune.ts, laid.tsx,
// next.ts, under.ts); site.test.ts has what a fight waits for. That the story's pictures come before all of
// this is the shell's (packages/shell/src/main.tsx).
// Regressions, all measured on lines of 75 to 130 KB a second, 2026-12-24, and one on the owner's Mac.

import { readFileSync } from "node:fs";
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
import { SONGS as CUTS } from "../songs.gen.ts";
import { ALL, lists } from "../tune.ts";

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
    return { fetchSet: file("set "), fetchPeople: file("people "), peopleHere: () => true, fetchHer: async () => file("her ")("pictures"), CoverPicture: () => "she rides" };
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
  await vi.waitFor(() => expect(at("her pictures")).toBeLessThan(Infinity));
  expect(renderToStaticMarkup(createElement((await import("../skin/site.tsx")).CoverPicture as ComponentType))).toContain("she rides");
  expect(at("set nave")).toBe(Infinity);
});

// A song's table and its file are made together (audio/songs.ts), and another take is one file laid over the last.
it("every song has a name in the lists, and its pieces fill its two files to the byte", () => {
  for (const [song, { cuts }] of Object.entries(CUTS)) for (const kind of ["webm", "m4a"] as const) {
    expect(ALL).toContain(song);
    const file = readFileSync(new URL(`../../../../../art-runs/yard-only-skating/final/music/${song}.${kind}`, import.meta.url));
    expect(cuts.reduce((at, c) => (expect(c[kind][0]).toBe(at), at + c[kind][1]), 0), `${song}.${kind}`).toBe(file.length);
    // Each piece begins as a whole file does.
    for (const c of cuts) expect(file.subarray(c[kind][0], c[kind][0] + 8).toString("latin1"), `${song}.${kind}`).toMatch(kind === "webm" ? /^\x1aE\xdf\xa3/ : /ftyp$/);
  }
});

// The owner, 2027-01-02: "maybe like 2 upbeat 1 grimdark per biome".
it("an act's songs come one after another, none twice in a row, and the grim one as it gets hard", () => {
  const of = (here: (song: string) => boolean) => {
    let n = 0, turned = 0;
    const tune = lists({ here, chance: () => (n = (n * 7 + 3) % 10) / 10 });
    tune.onTurn(() => turned++);
    return { ...tune, turned: () => turned, on: (page: "title" | "fight" | "run" | "reward" | "rest", act: number | null, stop: string | null, more: object = {}) => tune.hears({ page, act, stop, hard: false, boss: false, nears: null, ...more }) };
  };
  const all = of(() => true), up = /^city-[12]$/, grim = "city-3", hard = { hard: true };
  expect([all.on("title", null, null), all.on("fight", 1, "a"), all.on("reward", 1, "a"), all.on("run", 1, "a")]).toEqual(["title", "act1", "act1", "act1"]);
  const heard = Array.from({ length: 4 }, () => { const next = all.next("act1"), song = all.begins("act1"); return [next, song]; });
  for (const [i, [next, song]] of heard.entries()) expect([song, song === heard[i - 1]?.[1], next]).toEqual([expect.stringMatching(up), false, song]);
  // The song that is heard makes way for it, once.
  expect([all.on("fight", 1, "b", hard), all.turned(), all.next("act1")]).toEqual(["act1", 1, grim]);
  expect([all.begins("act1"), all.begins("act1"), all.begins("act1")]).toEqual([grim, expect.stringMatching(up), grim]);
  expect([all.on("fight", 1, "c", hard), all.turned()]).toEqual(["act1", 1]);
  expect([all.on("rest", 1, "d"), all.on("fight", 1, "e", { hard: true, boss: true }), all.on("fight", 4, "a")]).toEqual(["rest", "boss", "act4"]);
  // The one song that is here before it is wanted: of the place she comes to next, which is the one that is heard there then.
  const soon = (page: "title" | "fight" | "run" | "reward" | "rest", act: number | null, more: object = {}) => all.soon({ page, act, stop: null, hard: false, boss: false, nears: null, ...more });
  expect([soon("run", 1, { nears: "boss" }), soon("run", 1, { nears: "rest" }), soon("fight", 1, { nears: "rest" }) === all.next("act1")]).toEqual(["boss-1", "rest-1", true]);
  const [first, later] = [soon("title", null), soon("reward", 1, { nears: "act" })];
  expect([first, later]).toEqual([expect.stringMatching(/^city-/), expect.stringMatching(/^battlefield-[12]$/)]);
  expect([all.begins("act1"), all.begins("act2")]).toEqual([first, later]);
  // One that is alone goes round, and the last park, while it has none, has the museum's.
  const few = of((song) => /^(title|city|museum)-1$/.test(song));
  expect([few.on("fight", 1, "a", hard), few.begins("act1"), few.next("act1"), few.turned(), few.on("rest", 1, "b"), few.on("fight", 1, "c", { boss: true }), few.on("fight", 4, "a")]).toEqual(["act1", "city-1", null, 0, "act1", "act1", "act3"]);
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
