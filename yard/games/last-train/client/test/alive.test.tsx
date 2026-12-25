// What moves in the story's paintings (alive.tsx, alive/): every page of it has a life, a train goes whole or not at all, and
// nothing of it is there with the motion off. How it looks is not these tests' to show. From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/alive.test.tsx

/// <reference path="../../../../packages/shell/node_modules/vite/client.d.ts" />
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import type { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import type { Area, Part } from "../alive/shot.ts";
import { SHOTS } from "../alive/shots/all.ts";
import { Front, Moving, painted } from "../staged.tsx";
import { drawnAt } from "./page-at.tsx";

const PAINTED = Object.keys(import.meta.glob("../../../../../art-runs/yard-last-train/final/night-line/panel.*.webp")).map((f) => f.slice(f.lastIndexOf("/") + 1, -".webp".length).replace(".", "/"));
/** The paintings that are no page: Daisy's jaw at the barbecue, and those no page of the game shows. */
const NO_PAGE: readonly string[] = ["bbq_chew_1", "bbq_chew_2", "a1_call", "a2_call", "a3_call", "devil_desk", "intro_road"].map((k) => `panel/${k}`);

const shots = Object.entries(SHOTS).map(([key, shot]) => [key, shot ?? []] as const);
const areasOf = (p: Part): readonly Area[] => (p.kind === "sparks" ? [] : p.kind === "cut" ? [p.of] : p.in === undefined ? [] : [p.in]);

describe("what moves in the story's paintings", () => {
  it("is told for every painting that is a page of it, and for no other", () => {
    expect(Object.keys(SHOTS).sort()).toEqual(PAINTED.filter((k) => !NO_PAGE.includes(k)).sort());
  });

  it("lies in its painting, and what moves is no more than its parts", () => {
    for (const [key, shot] of shots) {
      expect(shot.length, key).toBeGreaterThan(0);
      for (const p of shot)
        for (const a of areasOf(p)) {
          expect(a.at.length, `${key}, ${p.kind}`).toBeGreaterThan(2);
          expect(a.at.some(([x, y]) => x > 0 && x < 1672 && y > 0 && y < 941) || p.kind === "run", `${key}, ${p.kind}`).toBe(true);
        }
    }
  });

  // Act 2's middle is seen from above, over plain ground: there is nothing on it to go by.
  it("has the wheels of a train turn only where its land goes by", () => {
    for (const [key, shot] of shots) if (key !== "panel/a2_mid" && shot.some((p) => p.kind === "wheel")) expect(shot.some((p) => p.kind === "run" && (p.churn ?? 0) === 0), key).toBe(true);
  });

  it("puts what is behind a thing there before that thing goes away", () => {
    for (const [key, shot] of shots) for (const [i, p] of shot.entries()) if (p.kind === "cut") expect(p.behind !== undefined || shot.slice(0, i).some((q) => q.kind === "patch" || q.kind === "run" || q.kind === "wheel"), `${key}, part ${i + 1}`).toBe(true);
  });

  it("is laid over a painting where the page moves, and is not there with the motion off", () => {
    const { store } = drawnAt("intro", { w: 1440, h: 900 }, "desk");
    const page = (moves: boolean) => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Moving.Provider, { value: moves }, createElement(Front, { s: painted("panel/a1_points") }))));
    expect(page(true)).toContain('data-alive="panel/a1_points"');
    expect(page(false)).not.toContain("data-alive");
  });
});
