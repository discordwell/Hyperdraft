// The title from its first frame, on a page that has a stage. (page-at.tsx draws the other pages.)
// From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/title.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { PartsContext, StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { asksBack } from "../back.ts";
import { boxAt, drawnAt } from "./page-at.tsx";

describe("the title", () => {
  // Regression (2026-12-23, filmed on a slow line): as the script took the page over, the painted place and engine went
  // and flat bands and boxes stood there until the stage's own pictures had come.
  it("keeps its painted place and engine over a stage that has not drawn yet, on both forms", () => {
    for (const [form, size] of [["desk", { w: 1728, h: 934 }], ["phone", { w: 844, h: 390 }]] as const) {
      const { store } = drawnAt("title", size, form);
      const box = boxAt(size, form);
      const page = createElement(BoxContext.Provider, { value: box }, createElement(Page, { box }));
      const markup = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as never }, createElement(PartsContext.Provider, { value: { Stage: () => null } }, page)));
      const poster = /<div data-poster="stands"[\s\S]*?data-region="title-head"/.exec(markup)?.[0] ?? "";
      for (const key of ["land/1-sky", "land/1-floor", "page/moon", "char/engine/idle", "page/menu_car"]) expect(poster, `${form}: ${key}`).toContain(key);
    }
  });

  // Regression (a look at the pages, 2026-12-23): Escape did nothing on the new-run page and at the Slag Run's door.
  it("goes back on Escape from a page of its own, and never from under what is open over it", () => {
    const key = { key: "Escape", repeat: false, defaultPrevented: false };
    const open = { closest: () => null };
    const under = { closest: () => ({}) as Element } as unknown as Pick<Element, "closest">;
    expect(asksBack(key, open)).toBe(true);
    expect([asksBack({ ...key, key: "Enter" }, open), asksBack({ ...key, repeat: true }, open), asksBack({ ...key, defaultPrevented: true }, open), asksBack(key, under), asksBack(key, null)]).toEqual([false, false, false, false, false]);
  });
});
