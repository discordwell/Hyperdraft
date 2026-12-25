// KEEP THIS RUN on Delve!'s endings (the owner, 2026-12-24: "we should store run histories locally but only on demand"): it
// stands on a lost run's page and on a won one's, its summary and its credits; one press keeps the run and the same place
// opens it; it is quiet stone, for one block of a page is yellow; and where the browser has no room, its place is the file's.

import { createElement } from "react";
import { describe, expect, it, vi } from "vitest";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import type { Store } from "../../../../packages/shell/src/app/store.ts";
import { keptIn } from "../../../../packages/shell/src/kept/shelf.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { endedRun } from "../../../../packages/shell/test/ended-run.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import { QUIET_STONE } from "../blocks.ts";
import client from "../index.tsx";
import type { DelveState, Shape } from "../shape.tsx";
import { FRAME } from "../shape.tsx";
import { script } from "./scripted.ts";

// A picture is painted a while after it is asked for, which here is after the page has gone.
vi.mock("../skin/stills.ts", async (real) => ({ ...(await real<typeof import("../skin/stills.ts")>()), askStill: () => {} }));

const frames = script(null).frames, frame = (id: string): DelveState => frames.find((f) => f.id === id)!.save as DelveState;
const hard = (s: DelveState): DelveState => ({ ...s, inner: { ...s.inner, run: { ...s.inner.run, difficulty: "hard" } } }) as DelveState;
const SIZES = [[1728, 934], [844, 390], [667, 331]] as const;

type Page = Awaited<ReturnType<typeof mounted>>;
async function pageOf(store: Store<Shape>, [w, h]: readonly [number, number]) {
  const b = boxFor({ w, h }, h < 500 ? "phone" : "desk", true);
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, createElement(Page, { box: b.box }))));
}
/** The one button of this name that can be pressed, and what it stands in. */
function one(page: Page, control: string) {
  const all = page.pressable().filter((k) => k.attrs.get("data-control") === control);
  expect(all.length, control).toBe(1);
  return all[0]!;
}
const none = (page: Page, control: string) => expect(page.pressable().filter((k) => k.attrs.get("data-control") === control).length, control).toBe(0);

const ENDS = [
  ["a lost run", "lost", () => endedRun(client, frame("ending-lost"), "lost")],
  ["a run lost in Act 3, its wager laid out", "lost", () => endedRun(client, frame("ending-lost-wager"), "lost", { difficulty: "hard" })],
  ["a won run's summary", "won", () => endedRun(client, frame(FRAME.summary), "won")],
  ["a won run's summary on Hard", "won", () => endedRun(client, hard(frame(FRAME.summary)), "won", { difficulty: "hard" })],
  ["a won run's credits", "won", () => { const s = endedRun(client, frame(FRAME.summary), "won"); s.send({ kind: "local", msg: { t: "credits" } }); return s; }],
] as const;

describe("keep this run", () => {
  for (const [name, result, made] of ENDS)
    for (const size of SIZES)
      it(`${name}, ${size[0]} by ${size[1]}: one press keeps it, and the same place opens it`, async () => {
        const store = made(), page = await pageOf(store, size), key = one(page, "keep-run"), place = key.parentNode!;
        expect(key.textContent).toBe("KEEP THIS RUN");
        expect(place.closest('[data-region="ways"]') !== null).toBe(true);
        expect(key.style["background"]).toBe(QUIET_STONE.background);
        await page.pressOn(key, size[1] < 500 ? "touch" : "mouse");
        expect(store.shelf.runs()).toMatchObject([{ result }]);
        none(page, "keep-run");
        const opens = one(page, "kept-open");
        expect(opens.parentNode === place).toBe(true);
        expect(opens.textContent).toBe("OPEN THIS RUN");
        await page.pressOn(opens, size[1] < 500 ? "touch" : "mouse");
        expect(keptIn(store.getSnapshot().model.shell.drawer ?? "")).toBe(store.shelf.runs()[0]!.runId);
      });

  // His mark opens it from the title as well, which a phone's title had no room for beside a saved run's button (2026-12-25).
  for (const [w, h] of SIZES)
    it(`a run kept is opened from the title too, with another one begun or none, ${w} by ${h}`, async () => {
      const store = endedRun(client, frame("ending-lost"), "lost");
      store.shelf.keep(store.endedRun()!.lines);
      const mark = `kept-${store.shelf.runs()[0]!.runId}`;
      for (const begun of [false, true]) {
        if (begun) store.newRun("regular", { seed: 5, intro: false });
        store.toTitle();
        store.settleNow();
        const page = await pageOf(store, [w, h]);
        await page.pressOn(one(page, mark), h < 500 ? "touch" : "mouse");
        expect(keptIn(store.getSnapshot().model.shell.drawer ?? "")).toBe(store.shelf.runs()[0]!.runId);
        await page.away();
      }
    });

  it("a frame's page, which is nobody's run, has none", async () => {
    const store = endedRun(client, frame("ending-lost"), "lost");
    store.loadFixture(frame("ending-lost"));
    const page = await pageOf(store, SIZES[0]);
    none(page, "keep-run");
    one(page, "again");
  });

  it("with no room in the browser says so once, and the button is the file's", async () => {
    for (const size of SIZES) {
      const storage = memoryStore(), store = endedRun(client, frame("ending-lost"), "lost", { storage }), set = storage.setItem;
      storage.setItem = (k, v) => { if (v.includes('"t":"end"')) throw new DOMException("full", "QuotaExceededError"); set(k, v); };
      const page = await pageOf(store, size), key = one(page, "keep-run"), place = key.parentNode!;
      await page.pressOn(key, "mouse");
      expect(store.shelf.runs()).toEqual([]);
      expect(one(page, "kept-file").closest('[data-region="keep-refused"]')!.parentNode === place).toBe(true);
      expect(page.of("p").filter((a) => a["role"] === "status")).toHaveLength(1);
      await page.away();
    }
  });
});
