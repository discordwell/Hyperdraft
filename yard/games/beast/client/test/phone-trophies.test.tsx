// A trophy's wiki page on a phone (the owner, LN496, 2026-12-19: "hovering over something should bring up a tooltip and
// clicking should bring up the wiki"): each trophy the phone's pages draw names its page (`data-thing`), which the WIKI
// on its popout opens (the shell's: packages/shell/test/explain.test.ts). Regression (beast-wiki verify r2, 2026-12-20): the held chip, the reward's trophy rows and the shop's
// trophies opened words with no way on, so a trophy's page could be reached on a phone only by typing its name.
// From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/phone-trophies.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import type { GameShape, Size } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { setInputKind } from "../../../../packages/shell/src/app/input.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { wiki } from "../../../../packages/shell/src/wiki/store.ts";
import { shellAskFile } from "../../../../packages/wiki/src/ask.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { relicsOffered } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { terms } from "../../wiki/terms.ts";
import { frames } from "../facts.tsx";
import client from "../index.tsx";
import { PHONE_SIZES } from "../phone/rect.tsx";
import { heldWords } from "../phone/trophies.tsx";
import type { BeastObs, Shape } from "../shape.tsx";
import { trophyPage } from "../wiki.tsx";
import { script } from "./scripted.ts";

afterEach(() => {
  setInputKind("mouse", undefined);
  wiki.close();
});

let made: ReturnType<typeof script> | null = null;
const record = (id: string) => {
  made ??= script(null);
  const f = made.frames.find((x) => x.id === id);
  if (f === undefined) throw new Error(`no frame ${id}`);
  return f;
};

/** A store on the frame `id` as the shell places it (its save, its tags), under a finger. */
function framed(id: string): Store<Shape> {
  setInputKind("touch", undefined);
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  const f = record(id);
  if (f.save === null) store.toTitle();
  else store.loadFixture(f.save as never);
  store.settleNow();
  frames.place(f.tags, store.send);
  return store;
}

/** The page over `store` on a phone's box of `size`, as App draws it. */
function drawn(store: Store<Shape>, size: Size): string {
  const b = boxFor(size, "phone");
  if (!b.ok || b.box.form !== "phone") throw new Error(`no phone box at ${size.w} by ${size.h}`);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, createElement(Page, { box: b.box }))));
}

const obsOf = (store: Store<Shape>): BeastObs => store.getSnapshot().obs as BeastObs;
/** The opening tags in markup that carry `k` (any value), with that value. */
const tagsOf = (markup: string, k: string): { readonly tag: string; readonly v: string }[] => [...markup.matchAll(new RegExp(`<[a-z][^>]* ${k}="([^"]*)"[^>]*>`, "g"))].map((m) => ({ tag: m[0], v: m[1]! }));

describe("a trophy's wiki page", () => {
  it("is the page wiki/ask.json holds for each trophy of the pack, and none for an id the pack lacks", () => {
    const held = new Set(shellAskFile(game, "beast", client.words.title, terms).pages.map((p) => p.id));
    for (const id of Object.keys(game.content.relics)) expect(held.has(trophyPage(id) ?? ""), id).toBe(true);
    expect(trophyPage("beast_nothing")).toBeNull();
  });

  // One way to a page on a popout: with one trophy the chip names its page and the popout's own WIKI opens it (the drawn
  // chip, below). Regression (2026-12-22): a "More" stood under it as well, to the same page.
  it("is a press on from the held chip's words: the popout's WIKI with one trophy, a WIKI on each trophy's row with several", () => {
    const [a, b] = Object.values(game.content.relics).map((d) => ({ relic: d.id as string, name: d.name, text: `${d.name} works.` }));
    expect(heldWords([a!])).toEqual({ title: a!.name, line: `${a!.name} works.` });
    const two = heldWords([a!, b!]);
    // Never the desk's "+N" chip's title: the phone's chip lists every trophy, its picture and "+1" for two.
    expect(two.title).toBe("2 trophies");
    const rows = renderToStaticMarkup(createElement("div", null, two.extra?.node));
    expect(tagsOf(rows, "data-trophy-page").map((x) => x.v)).toEqual([`r:${a!.relic}`, `r:${b!.relic}`]);
    expect([...rows.matchAll(/<button[^>]*>([^<]*)</g)].map((m) => m[1])).toEqual(["WIKI", "WIKI"]);
  });
});

describe("each trophy a phone draws names its page", () => {
  it("on a reward's trophy rows", () => {
    for (const id of ["reward-trophy", "boss-trophies"]) {
      const store = framed(id);
      const o = obsOf(store);
      const offered = o.screen.view === "reward" ? relicsOffered(o.screen.choice).map((r) => r.relic as string) : [];
      expect(offered.length, id).toBeGreaterThan(0);
      for (const size of PHONE_SIZES) {
        // Each stands in a locker, and what he holds a finger on there is the offer itself, under the row (storeroom.tsx).
        const rows = tagsOf(drawn(store, size), "data-offer");
        expect(rows.map((r) => r.v), `${id} ${size.w}x${size.h}`).toEqual(offered.map((r) => `relic/${r}`));
        for (const [i, r] of rows.entries()) expect(r.tag, `${id} ${size.w}x${size.h}`).toContain(`data-thing="r:${offered[i]}"`);
      }
    }
  });

  it("on the shop's trays", () => {
    const store = framed("shop");
    const o = obsOf(store);
    const sold = o.screen.view === "fence" ? o.screen.relics.filter((r) => !r.sold).map((r) => r.relic as string) : [];
    expect(sold.length).toBeGreaterThan(0);
    for (const size of PHONE_SIZES) {
      const trays = tagsOf(drawn(store, size), "data-tray").filter((x) => sold.includes(x.v));
      expect(trays.map((x) => x.v), `${size.w}x${size.h}`).toEqual(sold);
      for (const x of trays) expect(x.tag).toContain(`data-thing="r:${x.v}"`);
    }
  });

  it("on the held chip in the bar, where it holds one trophy", () => {
    const counts: number[] = [];
    for (const id of ["run-1a", "trophy-taken", "shelf-run"]) {
      const store = framed(id);
      const relics = obsOf(store).run.relics.map((r) => r.relic as string);
      expect(relics.length, id).toBeGreaterThan(0);
      const chips = tagsOf(drawn(store, { w: 844, h: 390 }), "data-held-more");
      expect(chips.map((c) => c.v), id).toEqual([String(relics.length)]);
      if (relics.length === 1) expect(chips[0]!.tag).toContain(`data-thing="r:${relics[0]}"`);
      else expect(chips[0]!.tag).not.toContain("data-thing=");
      counts.push(relics.length);
    }
    // One frame holds one trophy and one holds several, so both ways are read.
    expect(counts.includes(1) && counts.some((n) => n > 1), counts.join(",")).toBe(true);
  });
});
