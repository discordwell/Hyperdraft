// What a won fight pays is the end screen of his video (end-screen.tsx; as asked, 2026-12-23): the picture he won in stands
// still behind it as he won it, the cards are stills over it, SKIP stands at the lower right, and there is no headline.
//
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/end-screen.test.tsx

import { act, createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { StoreContext, useSnap } from "../../../../packages/shell/src/app/context.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { DesignBox, GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { edit, putIn } from "../../test/helpers/cage-fixture.ts";
import { audio } from "../audio.ts";
import client from "../index.tsx";
import { besideHim } from "../end-screen.tsx";
import type { Shape } from "../engine.tsx";
import { wonAct } from "../last-door.ts";
import { stageScene, wonModel } from "../room-behind.tsx";
import type { Model } from "../shape.tsx";
import { HERO } from "../shape.tsx";
import { sceneOf } from "../table.tsx";
import { moveOf } from "../turns.ts";
import { usePurseWaits } from "../views.tsx";
import { openDocument } from "./small-dom.ts";

const boxOf = (w: number, h: number, form: "desk" | "phone"): DesignBox => {
  const b = boxFor({ w, h }, form, true);
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return b.box;
};
const BOXES = { desk: boxOf(1728, 934, "desk"), phone: boxOf(844, 390, "phone") } as const;

/** Act 1's moths, all of them behind the bars: the door pressed next wins it. */
function paid(clock = new ManualClock()): Store<Shape> {
  const frame = client.frames.scripted(null).find((x) => x.id === "encounter-beast_moths");
  const state = edit(structuredClone(frame!.save) as GameState, (es, c) => {
    c.bars = 90;
    for (const e of es.enc.enemies) putIn(es, c, e.uid);
  }, game);
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state as Shape["state"]);
  store.settleNow();
  expect(store.send({ kind: "act", key: "endTurn:press" as never })).toBeNull();
  store.settleNow();
  return store;
}
const pageOf = (store: Store<Shape>, box: DesignBox): string =>
  renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(Page, { box }))));
const actions = (markup: string): string[] => [...markup.matchAll(/data-action-key="([^"]*)"/g)].map((m) => m[1]!);

describe("the end screen of a won fight", () => {
  for (const [form, box] of Object.entries(BOXES))
    it(`offers the cards and the way on, and says nothing over them: ${form}`, () => {
      const store = paid();
      const legal = store.obs()!.legal.map((l) => l.key);
      const markup = pageOf(store, box);
      const page = markup.slice(markup.indexOf('data-region="reward"'));
      expect(legal).toContain("skipCard");
      expect(actions(page)).toEqual(expect.arrayContaining(form === "desk" ? legal : ["skipCard"]));
      expect(page.replace(/<[^>]*>/g, " ")).not.toMatch(/pick a card|take a card/i);
      // SKIP wears the arrow and the bar.
      expect(page).toMatch(/data-action-key="skipCard"[^]*?Skip[^]*?<svg/i);
      if (form === "desk") expect(page.match(/data-next-still=""/g)).toHaveLength(legal.length - 1);
    });

  it("lies over the fight's last picture, which stands still, and leaves him clear at a desk", () => {
    const m = paid().getSnapshot().model;
    const won = wonModel(m)!;
    const behind = stageScene(m, BOXES.desk, "reward")!, last = sceneOf(won, BOXES.desk)!;
    expect(behind.rect).toEqual(last.rect);
    expect(behind.figures.map((f) => [f.id, f.feet])).toEqual(last.figures.map((f) => [f.id, f.feet]));
    expect(behind.quiet?.alive).toEqual([]);
    const him = last.figures.find((f) => f.id === HERO)!;
    expect(besideHim(won, BOXES.desk, { x: 0, y: 0, w: 1728, h: 934 })).toBeGreaterThan(last.rect.x + him.feet.x);
  });

  it("has his thumb up for a boss alone, and for any other fight does what the fight gives him to do", () => {
    const o = (hp: number, ...cells: number[]) => ({ run: { hp, maxHp: 70 }, paid: { pay: 1, cells: cells.map((heads) => ({ heads, pays: heads * heads })) } }) as unknown as Parameters<typeof wonAct>[1];
    expect(wonAct("boss", o(5, 1))).toBe("won_thumb");
    const plain = [o(20, 4), o(60, 1), o(60, 2, 1), o(60, 2, 2), o(60, 3, 3), o(60, 3), o(60, 2), o(60, 1, 1), o(60), null].map((x) => wonAct("plain", x));
    expect(plain).toEqual(["won_wipes", "won_tall", "won_3", "won_4", "won_5", "won_there", "won_leans", "won_leans", "won_leans", "won_leans"]);
  });

  // Regression (filmed on a Mac, 2026-12-23): nothing played from the door that won the fight until a card was taken.
  it.each(["full", "reduced"] as const)("is quiet while its pay is counted, and has the act's music back once that has rung out: motion %s", async (motion) => {
    const clock = new ManualClock(), store = paid(clock);
    store.setSettings({ motion });
    const quiet = (): boolean => { const { model } = store.getSnapshot(); return audio.hush!("reward", model.obs, model) > 0; };
    expect(quiet()).toBe(true);
    const page = openDocument();
    const { createRoot } = await import("react-dom/client");
    const root = createRoot(page as never);
    const Purse = () => createElement("p", null, usePurseWaits(useSnap().model as Model) ? "as it was" : "paid");
    await act(async () => root.render(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Purse))));
    const told: string[] = [];
    for (let ms = 0; ms <= 1500; ms += 50) {
      told.push(`${page.textContent}, ${quiet() ? "alone" : "with music"}`);
      await act(async () => clock.advance(50));
    }
    await act(async () => root.unmount());
    expect([...new Set(told)]).toEqual(motion === "reduced" ? ["paid, with music"] : ["as it was, alone", "paid, alone", "paid, with music"]);
  });

  it("comes up over the fight without a swing, and so do its cards after its trophies", () => {
    for (const [from, to] of [["fight", "reward"], ["fight", "lockers"], ["lockers", "reward"]] as const) expect(moveOf(from, to)).toBe("freezes");
  });
});

describe("a run's last page", () => {
  it("has the corner's signs, each once: the shell lays none there, and its own key to the rules stands down beside his bar", () => {
    const frames = client.frames.scripted(null);
    for (const id of ["ending-lost", "ending-won"])
      for (const [form, box] of Object.entries(BOXES)) {
        const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
        store.loadFixture(structuredClone(frames.find((f) => f.id === id)!.save) as Shape["state"]);
        store.settleNow();
        // The story's pages come before it.
        store.send({ kind: "local", msg: { t: "scene", to: 99 } });
        const markup = pageOf(store, box);
        for (const sign of ["map", "rules", "settings"]) expect(markup.split(`data-control="${sign}"`).length - 1, `${id}, ${form}: ${sign}`).toBe(1);
        expect(markup, `${id}, ${form}: nothing goes back from here`).not.toContain('data-control="undo"');
      }
  });
});
