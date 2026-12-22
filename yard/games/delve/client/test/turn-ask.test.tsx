// The turn ask on delve (delve-merge, ADDENDUM-5 item 3; yard-kit 868ff0a06, shell 7c136e549): a phone held on its side
// draws the game in the phone form with no ask over it; held upright, the one ask over the page is "Turn the phone.",
// under the game's name and its picture, the page still drawn under them. Rendered through the shell's App with the window given, at the title
// and mid-fight. Run from yard/:
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/turn-ask.test.tsx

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
import type { DelveState, Shape } from "../shape.tsx";

const was = (globalThis as { window?: unknown }).window;
afterEach(() => {
  (globalThis as { window?: unknown }).window = was;
});

/**
 * The window the app reads (shell app/viewport.ts), as a phone reports it: a finger can touch it (shell theme/touch.ts
 * `fingerCanTouch`, which the shell's ask reads since shell-mend: a desk's tall window asks for landscape instead).
 */
function windowAt(w: number, h: number): void {
  (globalThis as { window?: unknown }).window = { innerWidth: w, innerHeight: h, devicePixelRatio: 3, matchMedia: () => ({ matches: true }) };
}

/** A stage that says it is drawn, in place of the voxel theatre (no WebGL in Node). */
const StandIn = (props: StageProps) => createElement("div", { "data-standin-stage": props.form ?? "desk" });

function appAt(store: Store<Shape>, w: number, h: number): string {
  windowAt(w, h);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(PartsContext.Provider, { value: { Stage: StandIn } }, createElement(App))));
}

function storeAt(save: DelveState | null): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  if (save !== null) {
    store.loadFixture(save);
    store.settleNow();
  }
  return store;
}

// The script plays every act to reach its frames, seconds a call: made once here, and each test takes its own copy of a save.
let staged: ReturnType<typeof script>["frames"] | undefined;
const fight = (): DelveState => {
  const f = (staged ??= script(null).frames).find((x) => x.id === "fight");
  if (f === undefined || f.save === null) throw new Error("no fight frame");
  return structuredClone(f.save) as DelveState;
};

/** The opening tags of the window's asks (App.tsx `AskLayer`): `data-ask` on each. */
const asks = (markup: string): string[] => [...markup.matchAll(/<[a-z]+[^>]* data-ask="[^"]*"[^>]*>/g)].map((m) => m[0]);
/** The one line that asks, in the page that opens with `tag` (shell app/Upright.tsx): round it stand the game's name and its picture. */
const askWords = (markup: string, tag: string): string => {
  const from = markup.indexOf('role="alert"', markup.indexOf(tag));
  return markup.slice(markup.indexOf(">", from) + 1, markup.indexOf("</p>", from)).replace(/<[^>]*>/g, "");
};

describe("the turn ask on delve (delve-merge)", () => {
  for (const [what, save] of [["the title", null], ["a fight", fight()]] as const) {
    it(`draws ${what} in the phone form with no ask at 844x390 and 932x430`, () => {
      for (const [w, h] of [[844, 390], [932, 430]] as const) {
        const page = appAt(storeAt(save), w, h);
        expect(page, `${w}x${h}`).toMatch(/data-region="app"[^>]*data-form="phone"|data-form="phone"[^>]*data-region="app"/);
        expect(asks(page), `${w}x${h}`).toEqual([]);
        for (const words of Object.values(ASK_WORDS)) expect(page, `${w}x${h}`).not.toContain(words);
      }
    });

    it(`asks "Turn the phone." and nothing else of a player over ${what} held upright at 390x844 and 430x932`, () => {
      for (const [w, h] of [[390, 844], [430, 932]] as const) {
        const store = storeAt(save);
        appAt(store, h, w);
        const page = appAt(store, w, h);
        const shown = asks(page);
        expect(shown.length, `${w}x${h}`).toBe(1);
        expect(shown[0], `${w}x${h}`).toContain('data-ask="turn"');
        expect(askWords(page, shown[0]!), `${w}x${h}`).toBe("Turn the phone.");
        for (const words of [ASK_WORDS.landscape, ASK_WORDS.small]) expect(page, `${w}x${h}`).not.toContain(words);
        // The page stays drawn under it, in the phone form.
        expect(page, `${w}x${h}`).toMatch(/data-region="app"[^>]*data-form="phone"|data-form="phone"[^>]*data-region="app"/);
      }
    });
  }

  it("asks a phone upright for the turn on a first load too, in the same words", () => {
    for (const [w, h] of [[390, 844], [430, 932]] as const) {
      const page = appAt(storeAt(null), w, h);
      const shown = asks(page);
      expect(shown.length, `${w}x${h}`).toBe(1);
      expect(askWords(page, shown[0]!), `${w}x${h}`).toBe("Turn the phone.");
    }
  });
});
