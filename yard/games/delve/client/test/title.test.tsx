// The title (ADDENDUM-18 and -19; the owner, 2026-12-20, LN670): game.json is its one home, and he expects to change it
// again. So this names no title: it holds only that every place a player or visitor reads the title reads the
// manifest's. The client's words (which the credits and the new-run page draw), the title page's heading, the page's
// <title>, the shelf's entry, and the wiki's file where the game has one (delve has none yet: no terms file, no wiki
// page). The build hands the manifest's title to the page and to the phone's home screen (packages/shell/vite.config.ts).
// Run from yard/:
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/title.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { shelfEntry } from "../../../../harness/cmd/shelf-build.ts";
import { readManifest } from "../../../../packages/core/node/manifest.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { pageTitle } from "../../../../packages/shell/src/app/variant.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { askFor } from "../../../../packages/wiki/bin/ask.ts";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";

/** The title page's headings. */
function titlePageHeadings(): string[] {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.toTitle();
  store.settleNow();
  const b = boxFor({ w: 1440, h: 900 });
  if (!b.ok) throw new Error("no box");
  const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
  return [...html.matchAll(/<h1[^>]*>([^<]*)<\/h1>/g)].map((m) => m[1]!);
}

it("is read from the manifest wherever a player or visitor reads it (LN670)", async () => {
  const m = readManifest("delve");
  const html = (s: string) => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll("'", "&#x27;").replaceAll('"', "&quot;");
  expect(client.words.title).toBe(m.title);
  expect(titlePageHeadings()).toEqual([html(m.title)]);
  expect(pageTitle(client.words.title, null, null)).toBe(m.title);
  expect(shelfEntry(m, { game: m.id, format: { key: "", storage: "", contentHash: "" }, screen: null, cover: null }).title).toBe(m.title);
  expect((await askFor(m))?.title ?? m.title).toBe(m.title);
});
