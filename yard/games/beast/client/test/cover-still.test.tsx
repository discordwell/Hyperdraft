// The title's before-and-after picture (title-line.tsx): what it shows, and that it stands still with calm pictures.
// And the cover's PAST VIDEOS and THE BOOK (G2, the history unit, 2026-12-17): each drawn only once the device holds
// something for it, with its tooltip.
// From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/cover-still.test.tsx
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store, sendOf } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { Cover } from "../cover.tsx";
import type { History } from "../shape.tsx";
import type { Shape } from "../shape.tsx";
import { CONTROL } from "../shape.tsx";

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
});

describe("the cover's past videos and the Site's book", () => {
  const control = (html: string, name: string): string | undefined => new RegExp(`<button[^>]*data-control="${name}"[^>]*>`).exec(html)?.[0];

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
