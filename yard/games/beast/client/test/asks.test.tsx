// No size a phone is held at shows the Beast an ask that tells the player to do what they have done (the YARD kit,
// ADDENDUM-5 of beast-wiki, 2026-12-20): held on its side at 844x390 or 932x430 the game is drawn in the phone form and
// no ask stands over it; held upright, the one ask is "Turn the phone.", over the page or alone on a first load. The
// whole App is rendered to markup in Node with the window given (the shell's test/ask-over.test.tsx does the same for
// its fixture game). Run from yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/asks.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import type { GameShape, StageProps } from "../../../../packages/shell/src/game.ts";
import { App, ASK_WORDS } from "../../../../packages/shell/src/app/App.tsx";
import { PartsContext, StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { script } from "../facts.tsx";
import client from "../index.tsx";
import type { BeastState, Shape } from "../shape.tsx";

const was = (globalThis as { window?: unknown }).window;
afterEach(() => {
  (globalThis as { window?: unknown }).window = was;
});

let played: ReturnType<typeof script>["frames"] | null = null;
const frame = (id: string): BeastState => {
  played ??= script(null).frames;
  const f = played.find((x) => x.id === id);
  if (f === undefined || f.save === null) throw new Error(`no frame ${id}`);
  return f.save as BeastState;
};

/** A stage that says which form it is drawn in (the real one draws on a canvas, which Node has none of). */
const StandIn = (props: StageProps) => createElement("div", { "data-standin-stage": props.form ?? "desk" });

function storeOn(state: BeastState | null): Store<GameShape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  if (state !== null) {
    store.loadFixture(state);
    store.settleNow();
  }
  return store as unknown as Store<GameShape>;
}

/** The app's markup in a phone's window: one a finger can touch, which is what the shell asks to turn. */
function appAt(store: Store<GameShape>, w: number, h: number): string {
  (globalThis as { window?: unknown }).window = { innerWidth: w, innerHeight: h, devicePixelRatio: 3, matchMedia: (q: string) => ({ matches: q === "(any-pointer: coarse)" }) };
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(PartsContext.Provider, { value: { Stage: StandIn } }, createElement(App))));
}

const tags = (markup: string, attr: string): string[] => [...markup.matchAll(/<[a-z][^>]*>/g)].map((m) => m[0]).filter((t) => t.includes(attr));
const ALL_ASKS = Object.values(ASK_WORDS);

describe("the window's asks on a phone", () => {
  const pages: readonly [string, string | null][] = [["the title", null], ["the plan", "run-1a"], ["a fight", "fight"], ["a reward", "reward"], ["the shop", "shop"]];

  it.each([[844, 390], [932, 430]])("draws every page in the phone form with no ask at %ix%i", (w, h) => {
    for (const [, id] of pages) {
      const drawn = appAt(storeOn(id === null ? null : frame(id)), w, h);
      expect(tags(drawn, 'data-region="app"').filter((t) => t.includes('data-form="phone"'))).toHaveLength(1);
      expect(tags(drawn, "data-ask=")).toEqual([]);
      for (const words of ALL_ASKS) expect(drawn).not.toContain(words);
    }
  });

  it("asks only to turn the phone when it is held upright, over a page drawn before or alone on a first load", () => {
    for (const [, id] of pages) {
      const store = storeOn(id === null ? null : frame(id));
      // A first load upright: the ask alone.
      const first = appAt(storeOn(id === null ? null : frame(id)), 390, 844);
      expect(tags(first, "data-ask=")).toEqual([expect.stringContaining('data-ask="turn"')]);
      expect(first).toContain(`>${ASK_WORDS.turn}</div>`);
      expect(first).not.toContain('data-region="app"');
      // Turned upright after it was drawn on its side: the page stays, inert, under the one ask.
      appAt(store, 844, 390);
      const upright = appAt(store, 390, 844);
      expect(tags(upright, "data-ask=")).toEqual([expect.stringContaining('data-ask="turn"')]);
      expect(tags(upright, 'data-region="app"')[0]).toContain("inert");
      for (const words of ALL_ASKS.filter((x) => x !== ASK_WORDS.turn)) expect(upright).not.toContain(words);
    }
    expect(ASK_WORDS.turn).toBe("Turn the phone.");
  });
});
