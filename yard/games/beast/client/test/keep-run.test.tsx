// KEEP THIS RUN on the Beast's endings (the owner, 2026-12-24: "we should store run histories locally but only on demand"):
// it stands on the last page of a lost run and on the end card of a won one, he walked from the open door or came out of
// SCP-3125's room; one press keeps the run and the same place opens it; it has the look of his other keys, for the white face
// is the next run's alone; and where the browser has no room, its place is the file's.

import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import type { Store } from "../../../../packages/shell/src/app/store.ts";
import { keptIn } from "../../../../packages/shell/src/kept/shelf.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { Settling, wouldTake } from "../../../../packages/shell/src/ui/settle.ts";
import { endedRun } from "../../../../packages/shell/test/ended-run.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import { flagId } from "../../../../packages/core/src/index.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import { KEY_FACE } from "../keys.ts";
import type { BeastState, Shape } from "../shape.tsx";
import { endingPagesOf } from "../views.tsx";
import { finished } from "./scripted.ts";

const state = (how: "lost" | "won"): BeastState => finished(how) as BeastState;
const hard = (s: BeastState): BeastState => ({ ...s, run: { ...s.run, difficulty: "hard" } });
/** Won with SCP-3125 shut in its room, whose pages are other ones than those of a run that walked away from the open door. */
const shutIn = (s: BeastState): BeastState => ({ ...s, run: { ...s.run, flags: [...s.run.flags, flagId("beast_a3_script_won")] } });
const SIZES = [[1728, 934], [844, 390], [667, 331]] as const;

type Page = Awaited<ReturnType<typeof mounted>>;
/** The last page of its ending, gone through to it. */
async function pageOf(store: Store<Shape>, [w, h]: readonly [number, number]) {
  const b = boxFor({ w, h }, h < 500 ? "phone" : "desk", true);
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  store.send({ kind: "local", msg: { t: "scene", to: 99 } });
  return mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, createElement(Page, { box: b.box }))));
}
/** The one key of this name that can be pressed, and what it stands in. */
function one(page: Page, control: string) {
  const all = page.pressable().filter((k) => k.attrs.get("data-control") === control);
  expect(all.length, control).toBe(1);
  return all[0]!;
}
const none = (page: Page, control: string) => expect(page.pressable().filter((k) => k.attrs.get("data-control") === control).length, control).toBe(0);

const ENDS = [
  ["a lost run", "lost", () => endedRun(client, state("lost"), "lost")],
  ["a won run that walked away", "won", () => endedRun(client, state("won"), "won")],
  ["a won run out of SCP-3125's room", "won", () => endedRun(client, shutIn(state("won")), "won")],
  ["a won run on Hard", "won", () => endedRun(client, hard(state("won")), "won", { difficulty: "hard" })],
] as const;

afterEach(() => vi.unstubAllGlobals());

describe("keep this run", () => {
  it("the two won endings are two", () => {
    const [away, shut] = [state("won"), shutIn(state("won"))].map((s) => endingPagesOf(engine.observe(s)).map((p) => p.picture));
    expect(away).toContain("scene/a3-end-room-open");
    expect(shut).toContain("scene/a3-end-room-shut");
  });

  for (const [name, result, made] of ENDS)
    for (const size of SIZES)
      it(`${name}, ${size[0]} by ${size[1]}: one press keeps it, and the same place opens it`, async () => {
        const store = made(), page = await pageOf(store, size), key = one(page, "keep-run"), place = key.parentNode!, by = size[1] < 500 ? "touch" : "mouse";
        expect(key.textContent).toBe("KEEP THIS RUN");
        // In one row with the other ways on.
        expect(place.parentNode === one(page, "again").parentNode).toBe(true);
        expect(key.style["background"]).toBe(KEY_FACE.background);
        await page.pressOn(key, by);
        expect(store.shelf.runs()).toMatchObject([{ result }]);
        none(page, "keep-run");
        const opens = one(page, "kept-open");
        expect(opens.parentNode === place).toBe(true);
        expect(opens.textContent).toBe("OPEN THIS RUN");
        await page.pressOn(opens, by);
        expect(keptIn(store.getSnapshot().model.shell.drawer)).toBe(store.shelf.runs()[0]!.runId);
      });

  // On a desk it comes up where CONTINUE stood on the page before (seen 2026-12-24), and a run is kept only on demand.
  it("the second click of a double click on CONTINUE does not keep the run", async () => {
    const page = await pageOf(endedRun(client, state("lost"), "lost"), SIZES[0]), key = one(page, "keep-run") as unknown as Element, settling = new Settling(client.settleMs as number);
    settling.came(key, 1000);
    expect(wouldTake(settling, key, 1200)).toBe(false);
    expect(wouldTake(settling, key, 1600)).toBe(true);
  });

  // His mark opens it from the title as well, which a phone's title had no room for beside a saved run's button (2026-12-25).
  for (const [w, h] of SIZES)
    it(`a run kept is opened from the title too, with another one begun or none, ${w} by ${h}`, async () => {
      // The line on the title lets its next frame go as the page goes.
      vi.stubGlobal("cancelAnimationFrame", () => undefined);
      const store = endedRun(client, state("lost"), "lost"), b = boxFor({ w, h }, h < 500 ? "phone" : "desk", true);
      if (!b.ok) throw new Error("no box");
      store.shelf.keep(store.endedRun()!.lines);
      const mark = `kept-${store.shelf.runs()[0]!.runId}`;
      for (const begun of [false, true]) {
        if (begun) store.newRun("regular", { seed: 5, intro: false });
        store.toTitle();
        store.settleNow();
        const page = await mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, createElement(Page, { box: b.box }))));
        await page.pressOn(one(page, mark), h < 500 ? "touch" : "mouse");
        expect(keptIn(store.getSnapshot().model.shell.drawer)).toBe(store.shelf.runs()[0]!.runId);
        await page.away();
      }
    });

  it("a frame's page, which is nobody's run, has none", async () => {
    const store = endedRun(client, state("lost"), "lost");
    store.loadFixture(state("lost"));
    const page = await pageOf(store, SIZES[0]);
    none(page, "keep-run");
    one(page, "again");
  });

  it("with no room in the browser says so once, and the key is the file's", async () => {
    for (const size of SIZES) {
      const storage = memoryStore(), store = endedRun(client, state("lost"), "lost", { storage }), set = storage.setItem;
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
