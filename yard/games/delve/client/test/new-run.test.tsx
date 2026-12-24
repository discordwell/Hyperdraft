// ADDENDUM 10 item 6b (2026-12-19): the difficulty page is dressed as the title is, in the mine entrance's voxel scene
// (skin/theatre.tsx `Descent`) and its palette, and still holds LN9: no warm or near-black lead in the scene it paints,
// and none of its own fills over the scene orange or near-black.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { NO_PAST, withRun } from "../../../../packages/shell/src/session/past.ts";
import type { KeyValueStore } from "../../../../packages/shell/src/session/save.ts";
import { memoryStore, writeLast, writePast } from "../../../../packages/shell/src/session/save.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { DEALS } from "../../deals/index.ts";
import { lostInAct3 } from "../facts.tsx";
import client from "../index.tsx";
import { INK } from "../skin.tsx";
import { mineStyle } from "../skin/theatre.tsx";
import { entrance } from "../skin/world.ts";
import type { Shape } from "../shape.tsx";
import { nearBlack, redOrOrange, shares } from "./palette.ts";

const SIZES = [[1440, 900], [1024, 768], [844, 480]] as const;

function page(screen: "title" | "newRun", w: number, h: number, storage: KeyValueStore | null = null): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.toTitle();
  if (screen === "newRun") store.openNewRun();
  store.settleNow();
  const b = boxFor({ w, h });
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
}

describe("the difficulty page (ADDENDUM 10 item 6b)", () => {
  // The owner's fresh player, 2026-12-22: nothing said what Hard changes. The pack's own numbers say it.
  it("says what Hard does: the healing it takes and the card it adds, by the pack's own numbers", () => {
    const said = page("newRun", 1440, 900).match(/aria-label="HARD: ([^"]*)"/)![1]!;
    // 2026-12-23: the same in every act (content/index.ts `HARD_HEALS`).
    expect(said).toContain("A won fight gives back 6 health, not 18.");
    expect(said).toContain("Rubble");
    // Act one is on Hard as Regular has it (content/hard.ts), so the line may not say otherwise.
    expect(said).toContain("Foes hit harder from Act two on.");
    // As asked, 2026-12-23, word for word (content/second.ts).
    expect(said).toContain("Wounds heal slower. In Acts 2 and 3 more come in, and the wall behind you opens.");
  });

  // 2026-12-23, as asked: "in a line of its own what Hard does ... without pointing at anything".
  // 2026-12-24, as asked: under HARD's own button and nowhere else, whichever is picked.
  it("says what Hard does under HARD's own button, before Hard is picked, and nothing under REGULAR", () => {
    const says = "Wounds heal slower. In Acts 2 and 3 more come in, and the wall behind you opens.";
    for (const [w, h] of SIZES) {
      const m = page("newRun", w, h);
      expect(m).toMatch(new RegExp(`<div data-does="hard"><button[^>]*data-setting="difficulty-hard"[^>]*>HARD</button><p>${says.replaceAll(".", "\\.")}</p></div>`));
      expect(m).toMatch(/<div data-does="regular"><button[^>]*>REGULAR<\/button><\/div>/);
      expect(m.split(`<p>${says}`).length).toBe(2);
    }
  });

  // Regression (a fresh player, 2026-12-22): six unknown marks in a panel, each "Not met yet", were the widest thing on the page.
  it("says in the tooltip of one mark what a win on Hard opens, once a run has ended here, and draws no wall of wagers not met", () => {
    const ended = memoryStore();
    writePast(ended, client.ns, withRun(NO_PAST, { won: false, difficulty: "regular", at: null, where: null, by: null }).past);
    // Hard is picked, as it was last: on Regular the mark keeps its room and is not seen.
    writeLast(ended, client.ns, "hard");
    for (const [w, h] of SIZES)
      for (const storage of [null, ended]) {
        const m = page("newRun", w, h, storage);
        expect(m.includes('aria-label="Wagers. Win on Hard and your next run can take a wager."')).toBe(storage !== null);
        expect(m).not.toContain(">Win on Hard and your next run");
        expect(m).not.toContain("data-deal-mark");
      }
  });

  it("stands in the title's voxel scene, with the choice of Regular or Hard over it", () => {
    for (const [w, h] of SIZES) {
      const newRun = page("newRun", w, h);
      expect(newRun).toContain('data-region="new-run"');
      expect(newRun).toContain('class="mine-title"');
      expect(newRun).toContain('data-cinema="title"');
      expect(newRun).toContain('data-setting="difficulty-regular"');
      expect(newRun).toContain('data-setting="difficulty-hard"');
      expect(newRun).toContain(".mine-title h2{");
      // The same scene and the same style as the title.
      const title = page("title", w, h);
      expect(title).toContain('data-cinema="title"');
      expect(title).toContain(".mine-title h2{");
    }
  });

  // 2026-12-23, as asked: "DELVE! of blocks stays standing on its ledge", "START the yellow block NEW RUN was".
  it("has the title's name where the title has it, and START in the title's yellow", () => {
    for (const [w, h] of SIZES) {
      const [title, newRun] = [page("title", w, h), page("newRun", w, h)];
      const name = (html: string) => /:is\(\.mine-title \[data-region=title\] h1,\.mine-title \[data-region=new-run\]>h2\)\{[^}]*\}/.exec(html)?.[0];
      expect(name(title), `${w}x${h}`).toContain("image-rendering:pixelated");
      expect(name(newRun), `${w}x${h}`).toBe(name(title));
      expect(newRun).toContain("[data-region=new-run]>.row>button[data-control=start]");
    }
  });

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
    const fills = [...mineStyle.matchAll(/(?<![-\w])(?:background|color|text-shadow):[^;{}]*?(#[0-9A-Fa-f]{6})\b/g)].map((m) => m[1]!.toUpperCase());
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

  it("lays the first wager after the ways on, the other difficulty among them", () => {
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
