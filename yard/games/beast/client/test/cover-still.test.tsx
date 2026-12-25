// The title's before-and-after picture (title-line.tsx): what it shows, and that it stands still with calm pictures.
// And the cover's PAST VIDEOS and THE BOOK (G2, the history unit, 2026-12-17): each drawn only once the device holds
// something for it, with its tooltip.
// From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/cover-still.test.tsx
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store, sendOf } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { Cover } from "../cover.tsx";
import type { History } from "../shape.tsx";
import type { Shape } from "../shape.tsx";
import { ART, CONTROL } from "../shape.tsx";
import { reachOn } from "../title-lies.ts";

/** A clock the browser runs: time moves by itself. */
class RunningClock extends ManualClock {
  override frozen(): boolean {
    return false;
  }
}

/** The cover's markup on a clock, at a motion setting, over a device holding `history` where given. */
async function coverOn(clock: ManualClock, motion: "full" | "reduced", history?: History): Promise<string> {
  const client = (await import("../index.tsx")).default;
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, replayer: fakeReplayer, storage: null });
  store.setSettings({ motion });
  store.toTitle();
  store.settleNow();
  if (history !== undefined) store.send({ kind: "local", msg: { t: "history", history } });
  const b = boxFor({ w: 1440, h: 900 });
  if (!b.ok) throw new Error("no box at 1440 by 900");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Cover, { box: b.box, model: store.getSnapshot().model, send: sendOf(store as unknown as Store<GameShape>) })));
}

/** What the picture says of itself: that it moves by itself, and that the line comes over it as the page opens. */
const says = (html: string): readonly string[] => ["data-moves", "data-opens"].filter((mark) => new RegExp(`data-line=""[^>]* ${mark}=""`).test(html));

describe("the title's picture", () => {
  it("moves, in the page before the script too, which is drawn on a held clock, and stands still with calm pictures", async () => {
    for (const clock of [new RunningClock(), new ManualClock()]) expect(says(await coverOn(clock, "full"))).toEqual(["data-moves", "data-opens"]);
    expect(says(await coverOn(new RunningClock(), "reduced"))).toEqual([]);
    // Before the script a player's own wish is told by the page alone (the shell's node/early.ts), of what is marked so.
    const html = await coverOn(new RunningClock(), "full");
    for (const moving of ["beast-lamp", "beast-side", "beast-body", "beast-hangs", "beast-iris", "beast-lids", "beast-rule"]) expect(new RegExp(`class="${moving}"[^>]* data-breathes=""`).test(html), moving).toBe(true);
  });
  // Regression (2026-12-23): three pictures of him stood there one after another on a slow line, each in a hall of its own.
  it("is one hall and both of him, and no painting of another", async () => {
    const html = await coverOn(new RunningClock(), "full");
    expect(new Set([...html.matchAll(/data-art="([^"]+)"/g)].map((m) => m[1]!).filter((k) => /^(bg|char)\//.test(k)))).toEqual(new Set([ART.title]));
    for (const art of [ART.titleHost, ART.titleBeast, ART.titleBag, ART.titleCage]) expect(html).toContain(`data-art="${art}"`);
  });
  it("shows the hall, and no drawing, where one of him is not here yet", async () => {
    const { art } = await import("../art.tsx");
    expect(art.standIn(ART.titleBeast)({ w: 100, h: 100 })).not.toMatch(/<(path|rect|circle|ellipse)/);
  });
  // Regression (2026-12-23): at 1024 by 768 his open hand was cut off by the right edge.
  it("has the cage whole in every window", () => {
    for (const [w, h] of [[1024, 768], [1152, 864], [1280, 960], [1280, 800], [1440, 900], [1728, 934], [2560, 1200]] as const) expect(reachOn({ w, h }, false).cage, `${w} by ${h}`).toBeLessThanOrEqual(w);
    for (const [w, h] of [[712, 331], [712, 430], [750, 340], [844, 390], [932, 430]] as const) expect(reachOn({ w, h }, true).cage, `${w} by ${h}`).toBeLessThanOrEqual(w);
  });
});

describe("the cover's past videos and the Site's book", () => {
  const control = (html: string, name: string): string | undefined => new RegExp(`<button[^>]*data-control="${name}"[^>]*>`).exec(html)?.[0];

  it("draws neither on a device that has kept nothing", async () => {
    const html = await coverOn(new ManualClock(), "full");
    expect(control(html, CONTROL.videos)).toBeUndefined();
    expect(control(html, CONTROL.book)).toBeUndefined();
  });

  it("draws each once the device holds something for it, with its tooltip", async () => {
    const { historyOf } = await import("../history.tsx");
    const { finished } = await import("./scripted.ts");
    // A lost run that shut nothing in: its video, and no page of the book yet.
    const lostOnly = await coverOn(new ManualClock(), "full", historyOf([finished("lost")]));
    expect(control(lostOnly, CONTROL.videos)).toMatch(/data-tip="Past videos"/);
    expect(control(lostOnly, CONTROL.book)).toBeUndefined();
    const both = await coverOn(new ManualClock(), "full", historyOf([finished("lost"), finished("won")]));
    expect(control(both, CONTROL.videos)).toMatch(/data-tip="Past videos"/);
    expect(control(both, CONTROL.book)).toMatch(/data-tip="The Site&#x27;s book"/);
  });
});
