// How a run starts (title.tsx): the title's three things to press, the wagers' page a run on Hard may begin with, and the
// ending's ways on. Both pages stand in the mine entrance's voxel scene (skin/theatre.tsx `Descent`) and hold LN9: no warm
// or near-black lead in the scene, and no fill over it orange or near-black.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { KEY, storageKey } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { NO_PAST, withRun } from "../../../../packages/shell/src/session/past.ts";
import type { KeyValueStore } from "../../../../packages/shell/src/session/save.ts";
import { memoryStore, writePast } from "../../../../packages/shell/src/session/save.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import { game } from "../../content/index.ts";
import { DEALS } from "../../deals/index.ts";
import { lostInAct3 } from "../facts.tsx";
import client from "../index.tsx";
import { INK } from "../skin.tsx";
import { mineStyle } from "../skin/theatre.tsx";
import { titleSheet } from "../skin/title-page.ts";
import { entrance } from "../skin/world.ts";
import type { Shape } from "../shape.tsx";
import { TitlePage, WagersPage } from "../title.tsx";
import { nearBlack, redOrOrange, shares } from "./palette.ts";

const SIZES = [[1440, 900], [1024, 768], [844, 480]] as const;

function page(screen: "title" | "wagers", w: number, h: number, storage: KeyValueStore | null = null): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.toTitle();
  if (screen === "wagers") (store.openDeals(true), store.openNewRun());
  store.settleNow();
  const b = boxFor({ w, h });
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
}

const HARD = "Wounds heal slower. In Acts 2 and 3 more come in, and the wall behind you opens.";
const saysWithoutHtml = (m: string, at: string) => new RegExp(`<button[^>]*data-control="${at}"[^>]*>(.*?)</button>`).exec(m)![1]!.replace(/<[^>]*>/g, "");

describe("the title's three things to start", () => {
  // As asked, 2026-12-24: one press begins, and no page with a second START stands behind the title.
  it("has REGULAR, HARD and TUTORIAL on every page size, each its own button, and no page behind them", () => {
    expect(client.views.newRun).toBeUndefined();
    for (const [w, h] of SIZES) {
      const m = page("title", w, h);
      expect([...m.matchAll(/<button[^>]*class="display way"[^>]*data-control="([^"]*)"|<button[^>]*data-control="([^"]*)"[^>]*class="display way"/g)].map((x) => x[1] ?? x[2])).toEqual(["new-regular", "new-hard", "lesson"]);
      expect(["new-regular", "new-hard", "lesson"].map((at) => saysWithoutHtml(m, at))).toEqual(["Regular", "Hard", "Tutorial"]);
      expect(m).not.toContain('data-control="new-run"');
      expect(m).not.toContain('data-control="start"');
    }
  });

  // As asked, 2026-12-23 and 2026-12-24, word for word: under HARD's own button what Hard does, under REGULAR's how far UNDO goes back.
  it("has one line under REGULAR and one under HARD, each once, and none under TUTORIAL", () => {
    for (const [w, h] of SIZES) {
      const m = page("title", w, h);
      expect([...m.matchAll(/<p data-does="([^"]*)">([^<]*)<\/p>/g)].map((x) => [x[1], x[2]]), `${w}x${h}`).toEqual([["regular", "Undo as far back as the last boss."], ["hard", HARD]]);
      expect(m.split(HARD).length).toBe(2);
    }
  });

  // The owner's fresh player, 2026-12-22: nothing said what Hard changes. The pack's own numbers say it, as HARD is pointed at.
  it("says the numbers of Hard to whoever points at it", () => {
    const said = /<button[^>]*data-tip-line="([^"]*)"[^>]*data-control="new-hard"/.exec(page("title", 1440, 900))![1]!;
    expect(said).toBe("Foes hit harder from Act two on. A won fight gives back 6 health, not 18. Your deck starts with Rubble, a card you can never lay.");
  });

  // Regression (a fresh player, 2026-12-22): six unknown marks in a panel, each "Not met yet", were the widest thing on the page.
  it("says in the tooltip of one mark what a win on Hard opens, once a run has ended here, and draws no wall of wagers not met", () => {
    const ended = memoryStore();
    writePast(ended, client.ns, withRun(NO_PAST, { won: false, difficulty: "regular", at: null, where: null, by: null }).past);
    for (const [w, h] of SIZES)
      for (const storage of [null, ended]) {
        const m = page("title", w, h, storage);
        expect(m.includes('aria-label="Wagers. Win on Hard and your next run can take a wager."')).toBe(storage !== null);
        expect(m).not.toContain(">Win on Hard and your next run");
        expect(m).not.toContain("data-deal-mark");
      }
  });
});

describe("the wagers' page, the first of a run on Hard", () => {
  it("lays them out in the title's scene under its name, with a way back, no difficulty to pick and no START", () => {
    for (const [w, h] of SIZES) {
      const [title, wagers] = [page("title", w, h), page("wagers", w, h)];
      expect([...wagers.matchAll(/data-control="deal-([^"]*)"/g)].length, `${w}x${h}`).toBeGreaterThan(1);
      expect(wagers).toContain('data-cinema="title"');
      expect(wagers).toContain('data-control="back"');
      expect(wagers).not.toContain("data-setting=");
      expect(wagers).not.toContain(">START<");
      // 2026-12-23, as asked: "DELVE! of blocks stays standing on its ledge".
      const name = (html: string) => /:is\(\.mine-title \[data-region=title\] h1,\.mine-title \[data-region=new-run\]>h2\)\{[^}]*\}/.exec(html)?.[0];
      expect(name(title)).toContain("image-rendering:pixelated");
      expect(name(wagers)).toBe(name(title));
    }
  });

  it("opens by one press on HARD over a saved run too, says there what is given up, and gives nothing up until a wager is taken", async () => {
    const storage = memoryStore(), saved = storageKey(client.ns, KEY.save);
    const open = () => new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage, replayer: fakeReplayer });
    open().newRun("regular", { seed: 5 });
    const store = open(), kept = storage.getItem(saved), b = boxFor({ w: 1440, h: 900 });
    if (!b.ok) throw new Error("no box");
    store.openDeals(true);
    const at = await mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(TitlePage, { box: b.box })));
    await at.point("data-control", "new-hard");
    await at.click({ timeStamp: 1000 });
    expect(store.getSnapshot().shell.screen).toBe("newRun");
    expect(renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(WagersPage, { box: b.box })))).toContain("A new one gives it up");
    expect(kept).not.toBeNull();
    expect(storage.getItem(saved)).toBe(kept);
  });
});

describe("the entrance's inks (LN9)", () => {
  it("keeps LN9 in the scene it paints at every page size, and in its own fills", () => {
    for (const [w, h] of SIZES) {
      // As skin/theatre.tsx `Scenery` paints it: 168 rows tall, as wide as the page's shape.
      const r = entrance(Math.round((168 * w) / h), 168);
      const counts = new Map<string, number>();
      for (const ink of r.pixels) counts.set(ink, (counts.get(ink) ?? 0) + 1);
      const { failed, report } = shares(counts);
      expect(failed, `${w}x${h} ${report}`).toBe(false);
    }
    // The ground under the canvas is coal, which the scene covers. Every fill, text ink and shadow the style lays over
    // the scene is neither orange nor near-black; the buttons' 2px brass keyline is the title's accent, as LN9 lets one be.
    const fills = [...(mineStyle(false) + titleSheet(false)).matchAll(/(?<![-\w])(?:background|color|text-shadow):[^;{}]*?(#[0-9A-Fa-f]{6})\b/g)].map((m) => m[1]!.toUpperCase());
    const over = [...new Set(fills)].filter((ink) => ink !== INK.coal.toUpperCase());
    expect(over.length).toBeGreaterThan(3);
    for (const ink of over) expect(nearBlack(ink) || redOrOrange(ink), ink).toBe(false);
  });
});

// The coordinator, 2026-12-23: a run lost in Act 3 on Hard lays out one wager, beside the way to the next run with none.
describe("the ending of a run lost in Act 3", () => {
  const lost = lostInAct3();
  const drawn = (difficulty: "regular" | "hard", w: number, h: number): string => {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.loadFixture({ ...lost, inner: { ...lost.inner, run: { ...lost.inner.run, difficulty } } });
    store.settleNow();
    store.openDeals("lost");
    const b = boxFor({ w, h });
    if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
    return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
  };
  const wagers = (m: string): string[] => [...m.matchAll(/data-control="(deal-[^"]*)"/g)].map((x) => x[1]!);

  it("lays the first wager after the ways on, the other difficulty among them by its name", () => {
    for (const [w, h] of SIZES) {
      const m = drawn("hard", w, h);
      expect(wagers(m)).toEqual([`deal-${Object.keys(DEALS)[0]!}`]);
      expect(m.indexOf('data-control="again"')).toBeLessThan(m.indexOf('data-control="deal-'));
      expect(m.indexOf('data-control="new-regular"')).toBeGreaterThan(-1);
      expect(m.indexOf('data-control="new-regular"')).toBeLessThan(m.indexOf('data-control="deal-'));
    }
    expect(wagers(drawn("regular", 1440, 900))).toEqual([]);
  });
});
