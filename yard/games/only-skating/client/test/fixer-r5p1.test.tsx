// T7 r5 p1 fixer (2026-12-21): what this round's three lookers found by playing the slice, each held here so it fails
// without its fix. From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/fixer-r5p1.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { DesignBox, FrameRecord, GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { LINE, LINE_EV } from "../../mechanics/types.ts";
import { ENDING_TAG } from "../facts.tsx";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";
import { endingOf } from "../diary.ts";
import { bibleScene } from "../slice.tsx";
import { overPictures, storyEnding, toldAs } from "../over.tsx";

const desk = (w = 1024, h = 768): DesignBox => {
  const b = boxFor({ w, h });
  if (!b.ok) throw new Error("no desk box");
  return b.box;
};
const phoneBox = (w: number, h: number): DesignBox => {
  const b = boxFor({ w, h }, "phone");
  if (!b.ok) throw new Error(`${w}x${h} draws no phone box`);
  return b.box;
};

const scripted = client.frames.scripted();
const frameOf = (id: string): FrameRecord => {
  const f = scripted.find((x) => x.id === id);
  if (f === undefined || f.save === null) throw new Error(`no scripted frame ${id}`);
  return f;
};

/** A state loaded into the shell's store, its frame tags placed as the graphics loop places them. */
function storeOf(state: GameState, tags: readonly string[] = []): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state as Shape["state"]);
  store.settleNow();
  client.frames.place(tags, (i) => store.send(i));
  store.settleNow();
  return store;
}
const pageOf = (state: GameState, box: DesignBox, tags: readonly string[] = []): string =>
  renderToStaticMarkup(createElement(StoreContext.Provider, { value: storeOf(state, tags) as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(Page, { box }))));

// ---- looker-rules 4, looker-screen 2: a run won by Skate with her ended on a bare "You won" ---------------------------

describe("the story's ending a Last Park win plays (LN613, LN622)", () => {
  it("is the secret one where the line skated with Velvet, else Down at Last, and none off the park", () => {
    const last = frameOf("last").save as GameState;
    const obs = client.engine.observe(last);
    const won = frameOf("ending-secret").save as GameState;
    const after = client.engine.observe(won);
    expect(after.screen.view).toBe("over");
    const skated = [{ e: "mech", by: LINE, ev: LINE_EV.skated, n: 1 }] as never;
    expect(endingOf({ before: obs as never, after: after as never, shown: skated })).toBe("a4-free");
    expect(endingOf({ before: obs as never, after: after as never, shown: [] as never })).toBe("a4-down");
    const plain = frameOf("ending-won").save as GameState;
    expect(endingOf({ before: client.engine.observe(plain) as never, after: client.engine.observe(plain) as never, shown: skated })).toBeNull();
  });

  it("plays the ending's pictures and the last page over the won page, its frames scripted", () => {
    const won = client.engine.observe(frameOf("ending-secret").save as GameState);
    const free = storyEnding(won, "a4-free");
    expect(free[0]!.picture).toBe("scene/a4-free");
    expect(free.at(-1)!.picture).toBe("scene/a4-page");
    expect(free.length).toBe(bibleScene("a4-free").length + bibleScene("a4-page").length);
    expect(storyEnding(won, null)).toEqual([]);
    const f = frameOf("ending-secret");
    expect(f.tags).toContain(`${ENDING_TAG}:a4-free`);
    const m = storeOf(f.save as GameState, f.tags).getSnapshot().model;
    expect(m.ending).toBe("a4-free");
    expect(overPictures(m)[0]!.picture).toBe("scene/a4-free");
    expect(scripted.some((x) => x.id === "ending-down" && x.tags.includes(`${ENDING_TAG}:a4-down`))).toBe(true);
    // The won page comes up after the last picture; under a picture it is its place alone, its words not counted under the
    // panel (the ending's word budget).
    const lastPage = scripted.find((x) => x.id === `ending-secret-${free.length + 1}`)!;
    for (const box of [desk(), phoneBox(844, 390)]) {
      expect(pageOf(lastPage.save as GameState, box, lastPage.tags), box.form).toContain('data-control="to-title"');
      const under = pageOf(f.save as GameState, box, f.tags);
      expect(under, box.form).not.toContain('data-control="to-title"');
      expect(under, box.form).toContain('data-region="ending-page"');
    }
  });

  it("is told once in a browser on the road, and every time a run is won", () => {
    const at = (id: string, told: ReadonlySet<string>) => {
      const f = frameOf(id), m = storeOf(f.save as GameState, f.tags).getSnapshot().model;
      return overPictures({ ...m, shell: { told } });
    };
    const none = new Set<string>();
    const road = at("scene-a1-home", none), won = at("ending-secret", none);
    expect([road.length > 0, won.length > 0]).toEqual([true, true]);
    const told = new Set([...road, ...won].map(toldAs));
    expect(at("scene-a1-home", told)).toEqual([]);
    expect(at("ending-secret", told)).toEqual(won);
  });
});
