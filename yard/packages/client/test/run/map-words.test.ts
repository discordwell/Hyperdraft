// The pages between cases say what they say in pictures and numbers, as a fight's does (encounter/icons.test.ts; the owner,
// 2026-12-23: "an icon with numbers is all you need"): no sentence on the map, a street or the case file that is not a
// name's, a button's or the story's, and every picture explained.

import { beforeAll, describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import type { Store } from "../../src/shared/app/store.ts";
import { exampleSession } from "../../src/shared/hooks/fixtures.ts";
import type { Stands } from "../shared/markup.ts";
import { inAttr, inClass, picturesOf, placeOf, textsOf } from "../shared/markup.ts";
import { assets, frameAt, phoneFrame, render } from "../encounter/helpers.ts";
import { testStore } from "../shared/store-runs.ts";

/** A morning with a board to choose from, however the run of the example came to it. */
function morning(): Store {
  for (let i = 0; i < 80; i++) {
    const t = testStore();
    t.store.load(exampleSession(noir, "a-full-board", i));
    t.clock.advance(400);
    t.store.timeline.finish();
    t.clock.advance(400);
    if (t.store.getSnapshot().obs!.screen.view === "board") return t.store;
  }
  throw new Error("no board");
}

const allowed = (s: Stands): boolean =>
  inAttr(s, "data-card") || inAttr(s, "data-relic-face") || inAttr(s, "data-words", "story") || inAttr(s, "data-words", "line") || inAttr(s, "data-hook") ||
  inAttr(s, "data-district-name") || inAttr(s, "role", "tooltip") || inClass(s, "name-under", "lead-title", "ahead-name", "hot-label", "job-stamp", "door-glass", "keycap") ||
  s.up.some((t) => t.name === "button" || t.name === "h1" || t.name === "h2" || t.name === "h3");

const list = (all: readonly Stands[]): string[] => [...new Set(all.map((s) => `${s.text}  [${placeOf(s)}]`))];

const FRAMES = [["the desk", frameAt(1728, 934)], ["a phone", phoneFrame()]] as const;
const DISTRICTS = ["flats", "narrows", "lantern_row", "cut", "crown_hill"] as const;

describe("the pages between cases", () => {
  beforeAll(assets);

  it.each(FRAMES)("have no sentence that is not a name's, a button's or the story's, and explain every picture, on %s", (_, frame) => {
    const store = morning();
    const places = [{ at: "map" } as const, { at: "file" } as const, ...DISTRICTS.map((district) => ({ at: "district", district }) as const)];
    const said: string[] = [];
    const bare: string[] = [];
    for (const place of places) {
      store.goHub(place);
      const markup = render(store, frame);
      said.push(...list(textsOf(markup).filter((s) => !allowed(s))));
      bare.push(...list(picturesOf(markup).filter((p) => !inAttr(p, "data-tip") && !p.up.some((t) => t.name === "button"))));
    }
    expect([...new Set(said)]).toEqual([]);
    expect([...new Set(bare)]).toEqual([]);
  });
});
