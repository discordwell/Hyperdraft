// What the slice's round 2 lookers found, held (T7 r2 p0 fixer, 2026-12-16; runs/only-skating/results/T7/r2/p0/
// looker-rules.md, looker-screen.md, looker-first-timer.md). Each test names the finding it holds, and fails with its fix
// taken out:
//
// - the act seams drawn over the page, and the heal between acts shown in the run bar (rules 1);
// - a foe's traits said in its plate's tooltip and in its hits' (rules 2, first-timer 2); the Pay Wagon's call by its
//   own glyph (rules 3); a hit's glyph never its party's move's (rules 17);
// - the owner's line held long enough to read (rules 5); a card that gives no Block never wears the Block shield
//   (rules 6, first-timer 10); a Hold said to keep the line through their turn (rules 11);
// - the Stash's title with no cross (rules 15, screen 11); the stash's people named, the gods' line its speaker's
//   (first-timer 4); the gods' answer drawn in the band once the offer closes (rules 13, first-timer 9);
// - a Bailiff told on the bail while she owes, and a debt's line kept through their turn (first-timer 9);
// - the line drawn lost from the bail, and the coin as the replay folds it (screen 2); a foe that comes in laid out
//   from its arrival (screen 3); a line of five tricks with its numbers at 1024 by 768 (screen 4);
// - an end that loses the run says so (first-timer 8); with the sticker off, how the turn ends (first-timer 7).
//
// From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/looked-r2.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { filesOf } from "../../../../packages/shell/src/art/resolve.ts";
import { art } from "../art.tsx";
import { script } from "../facts.tsx";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";
import { overNeeds } from "../over.tsx";
import { seamFromContent } from "../slice.tsx";

const boxOf = (w: number, h: number, form: "desk" | "phone" = "desk") => {
  const b = boxFor({ w, h }, form);
  if (!b.ok) throw new Error(`${w}x${h} has no box`);
  return b.box;
};
const box1024 = boxOf(1024, 768);

function storeOf(state: GameState): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state as Shape["state"]);
  store.settleNow();
  return store;
}
const wrap = (store: Store<Shape>, el: ReturnType<typeof createElement>): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, el));
const unescape = (s: string): string => s.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
const words = (m: string): string => unescape(m.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim());
const frame = (id: string): GameState => {
  const f = script().frames.find((x) => x.id === id);
  if (f === undefined) throw new Error(`no frame ${id}`);
  return f.save as GameState;
};

// ---- the seams between acts ---------------------------------------------------------------------------------------------

describe("the seams between acts", () => {

  it("are drawn over the page the step came to, one picture at a time, and done once gone through", () => {
    const seam = seamFromContent(1)!;
    expect(seam.length).toBeGreaterThanOrEqual(2);
    expect(script().frames.some((f) => f.id === "seam-1")).toBe(true);
    const store = storeOf(frame("seam-1"));
    store.send({ kind: "local", msg: { t: "seamOf", act: 1 } });
    const first = seam[0]!.lines[0]!.text;
    const over = () => {
      const m = store.getSnapshot().model;
      const o = client.views.over(m);
      return o === null ? null : { name: o.name, words: words(wrap(store, createElement(o.view, { model: m, send: () => undefined, box: box1024 }))) };
    };
    expect(over()).toMatchObject({ name: "scene:1" });
    expect(over()!.words).toContain(first);
    // What the page waits for: the painting of the one that comes, and none of the others'.
    expect(overNeeds("over:scene:2", store.getSnapshot().model)).toEqual(filesOf(art, seam[1]!.picture!));
    expect(overNeeds("over:rested", store.getSnapshot().model)).toEqual([]);
    for (let k = 0; k < seam.length; k++) store.send({ kind: "local", msg: { t: "scene" } });
    expect(store.getSnapshot().model.seam).toBeNull();
    expect(over()?.words ?? "").not.toContain(first);
  });
});
