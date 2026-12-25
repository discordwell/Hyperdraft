// What moves in the story's paintings (alive.tsx, alive/): every page of it has a life, and
// nothing of it is there with the motion off. How it looks is not these tests' to show. From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/alive.test.tsx

/// <reference path="../../../../packages/shell/node_modules/vite/client.d.ts" />
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import type { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { SHOTS } from "../alive/shots/all.ts";
import { Front, Moving, painted } from "../staged.tsx";
import { drawnAt } from "./page-at.tsx";

const PAINTED = Object.keys(import.meta.glob("../../../../../art-runs/yard-last-train/final/night-line/panel.*.webp")).map((f) => f.slice(f.lastIndexOf("/") + 1, -".webp".length).replace(".", "/"));
/** The paintings that are no page: Daisy's jaw at the barbecue, and those no page of the game shows. */
const NO_PAGE: readonly string[] = ["bbq_chew_1", "bbq_chew_2", "a1_call", "a2_call", "a3_call", "devil_desk", "intro_road"].map((k) => `panel/${k}`);

describe("what moves in the story's paintings", () => {
  // The owner, 13 December (own.md): the train should be animated. A painting that becomes a page needs a life of its own.
  it("is told for every painting that is a page of it, and for no other", () => {
    expect(Object.keys(SHOTS).sort()).toEqual(PAINTED.filter((k) => !NO_PAGE.includes(k)).sort());
  });

  it("is laid over a painting where the page moves, and is not there with the motion off", () => {
    const { store } = drawnAt("intro", { w: 1440, h: 900 }, "desk");
    const page = (moves: boolean) => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Moving.Provider, { value: moves }, createElement(Front, { s: painted("panel/a1_points") }))));
    expect(page(true)).toContain('data-alive="panel/a1_points"');
    expect(page(false)).not.toContain("data-alive");
  });
});
