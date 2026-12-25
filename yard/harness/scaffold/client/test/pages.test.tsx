// Every page this client draws of its pack (packages/shell/node/sweep.tsx draws and reads them). From yard/:
//   node_modules/.bin/vitest run --config <the client's folder>/vitest.config.ts

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { atLine, sweep } from "../../../../packages/shell/node/sweep.tsx";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store, sendOf } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import type { Shape } from "../engine.tsx";
import client from "../index.tsx";

it("every card is drawn in the hand, played and offered, and what a page says that something does or costs is so", () => {
  const out = sweep(client, game);
  expect([out.blind, out.kinds > 4, out.claims.read > 0]).toEqual([null, true, true]);
  expect(out.renders.map((f) => `${atLine(f)}: ${f.fault}: ${f.message}`)).toEqual([]);
  expect(out.says.map((f) => `${atLine(f)}: ${f.message}`)).toEqual([]);
});

// The pictures of a game are taken page by page by these names; a name met twice stopped them all (2026-12-11).
it("no two pages that are pictured have one name", () => {
  const ids = client.frames.scripted().map((f) => f.id);
  expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
});

type El = { readonly tag: string; readonly attrs: string; readonly parent: El | null; readonly kids: El[] };
/** The elements of React's markup. The leaves of a drawing are closed though they hold nothing, and open nothing here. */
function elements(markup: string): readonly El[] {
  const leaf = /^(area|br|col|hr|img|input|link|meta|path|circle|rect|ellipse|line|polyline|polygon|use|stop)$/i, out: El[] = [];
  let at: El | null = null;
  for (const [, close, tag, attrs, self] of markup.matchAll(/<(\/?)([a-zA-Z][\w-]*)([^>]*?)(\/?)>/g)) {
    if (leaf.test(tag!) && close === "/") continue;
    if (close === "/") at = (at as El | null)?.parent ?? null;
    else {
      const el: El = { tag: tag!, attrs: attrs!, parent: at, kids: [] };
      at?.kids.push(el);
      out.push(el);
      if (!leaf.test(tag!) && self !== "/") at = el;
    }
  }
  return out;
}

// Ruling 5.4, the owner: "Then you can hover over and it gives a slight tooltip."
it("every control on every page says what it does when it is pointed at", () => {
  const tipped = (e: El): boolean => / data-tip="[^"]*\S/.test(e.attrs), box = boxFor({ w: 1440, h: 900 });
  if (!box.ok) throw new Error("no box");
  // By itself, by what stands round it, or by the one thing that fills it (a card's face on the button that plays it).
  const round = (e: El | null): boolean => e !== null && (tipped(e) || round(e.parent)), within = (e: El): boolean => tipped(e) || (e.kids.length === 1 && within(e.kids[0]!));
  let read = 0;
  const bare = client.frames.scripted().flatMap((f) => {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
    store.setSettings({ speed: "instant" });
    if (f.save === null) store.toTitle();
    else store.loadFixture(f.save as Shape["state"]);
    client.frames.place(f.tags, (i) => store.send(i));
    store.settleNow();
    const { model, shell } = store.getSnapshot(), send = sendOf(store as unknown as Store<GameShape>), over = shell.screen === "game" ? client.views.over(model) : null, open = client.views.drawers[f.tags.find((t) => t.startsWith("drawer:"))?.slice(7) ?? ""];
    const layers = [createElement(Page, { key: "page", box: box.box }), over === null ? null : createElement(over.view, { key: "over", box: box.box, model, send }), open === undefined ? null : createElement(open, { key: "drawer", box: box.box, model, send })];
    const controls = elements(renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, ...layers))).filter((e) => e.tag === "button" || / (data-control|data-move-on|href)=/.test(e.attrs));
    read += controls.length;
    return controls.filter((e) => !round(e) && !within(e)).map((e) => `${f.id}: ${/ (?:data-control|data-action-key|aria-label)="([^"]*)"/.exec(e.attrs)?.[1] ?? e.tag}`);
  });
  expect(read).toBeGreaterThan(50);
  expect([...new Set(bare)]).toEqual([]);
});
