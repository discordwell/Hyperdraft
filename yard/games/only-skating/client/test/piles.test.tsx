// The two piles beside her hand, opened (pile.tsx, card-drawers.tsx): each shows as many cards as its number says, the draw
// pile's in no order of theirs, and to look changes nothing of the fight. Regression (ADDENDUM-261, 2026-12-23): a pile was a
// picture with a number, and a press on it did nothing. From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/piles.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { DrawerLayer, Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import type { KeyPress } from "../../../../packages/shell/src/app/keys.ts";
import { routeKey } from "../../../../packages/shell/src/app/keys.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { CornerLayer } from "../../../../packages/shell/src/ui/Corner.tsx";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { STARTER, fight } from "../../content/keys.ts";
import { game } from "../../content/index.ts";
import { edit, fightOf } from "../../test/helpers/fight.ts";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";
import { CONTROL, DRAWER } from "../shape.tsx";

const PAGES = [[1728, 934], [1440, 900], [844, 390]] as const;
type Piles = { unseen: number[]; discard: number[]; hand: { uid: number }[] };

/** A fight with cards in both piles, the draw pile the other way up where `turned`. */
function fought(o: { readonly turned?: boolean; readonly spent?: number } = {}): GameState {
  return edit(game, fightOf(game, fight("a1-knees"), STARTER), (es) => {
    const p = es.enc.piles as unknown as Piles;
    p.discard.push(...p.unseen.splice(0, o.spent ?? 3));
    if (o.turned === true) p.unseen.reverse();
  });
}
function opened(s: GameState): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s as Shape["state"]);
  store.settleNow();
  return store;
}
function drawn(store: Store<Shape>, [w, h]: readonly [number, number]): { readonly page: string; readonly drawer: string } {
  const b = boxFor({ w, h }, h < 500 ? "phone" : "desk");
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  const { shell } = store.getSnapshot();
  const html = (el: ReturnType<typeof createElement>) => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, el));
  return { page: html(createElement(Page, { box: b.box })) + html(createElement(CornerLayer, { box: b.box, panel: null, inert: false, fight: false })), drawer: shell.drawer === null ? "" : html(createElement(DrawerLayer, { box: b.box, name: shell.drawer })) };
}
const press = (key: string) => ({ key, repeat: false, metaKey: false, altKey: false, ctrlKey: false, shiftKey: false, target: null, preventDefault: () => {} }) as KeyPress;
const listed = (html: string): number[] => [...html.matchAll(/data-pile="([^"]*)"/g)].flatMap((m) => m[1]!.split(" ").map(Number));
const says = (html: string, field: string): number => Number(new RegExp(`data-value-of="${field}"[^>]*>(\\d+)`).exec(html)![1]);
const PILES = [["a", DRAWER.draw, CONTROL.draw, "draw"], ["s", DRAWER.discard, CONTROL.discard, "discard"]] as const;

describe.each(PAGES)("the piles at %i by %i", (w, h) => {
  it.each(PILES)("%s opens as many cards as its number says and shuts again, the hand and the card lifted as they were", (key, name, control, field) => {
    const store = opened(fought()), card = store.getSnapshot().model.legal.find((l) => l.action.t === "play")!.action as unknown as { card: number };
    store.send({ kind: "local", msg: { t: "aim", card: card.card } });
    const before = drawn(store, [w, h]), { obs, legal } = store.getSnapshot();
    expect(before.page).toContain(`data-control="${control}"`);
    const ways: readonly [open: () => unknown, shut: () => unknown][] = [
      [() => routeKey(store, press(key)), () => routeKey(store, press(key))],
      [() => store.send({ kind: "drawer", open: name }), () => routeKey(store, press("Escape"))],
      [() => store.send({ kind: "drawer", open: name }), () => store.openDrawer(null)],
    ];
    for (const [open, shut] of ways) {
      open();
      expect(store.getSnapshot().shell.drawer).toBe(name);
      const { drawer, page } = drawn(store, [w, h]);
      expect(listed(drawer)).toHaveLength(says(page, field));
      shut();
      expect(store.getSnapshot().shell.drawer).toBeNull();
      expect(drawn(store, [w, h])).toEqual(before);
    }
    expect(store.getSnapshot().obs).toBe(obs);
    expect(store.getSnapshot().legal).toBe(legal);
  });
});

describe("the draw pile opened", () => {
  it("is the same however its cards lie", () => {
    const [a, b] = [false, true].map((turned) => {
      const store = opened(fought({ turned }));
      store.openDrawer(DRAWER.draw);
      return drawn(store, [1728, 934]);
    });
    expect(listed(a!.drawer).length).toBeGreaterThan(1);
    expect(b).toEqual(a);
  });
});

// Regression (seen on the page at 1728 by 934, 2026-12-24): the stage takes the press that plays a card picked up, and a
// press on the deck's sign played the card.
it("the signs lie over the stage while a card is picked up", () => {
  const LAYER: Readonly<Record<string, number>> = { live: 10, inspect: 30, dialog: 40 };
  const over = (z: string | undefined): number => {
    const [, name, more] = /var\(--z-(\w+)\)(?: \+ (\d+))?/.exec(z ?? "")!;
    return LAYER[name!]! + Number(more ?? 0);
  };
  const store = opened(fought()), free = store.getSnapshot().model.legal.find((l) => l.action.t === "play" && l.action.target === null)!.action as unknown as { card: number };
  store.send({ kind: "local", msg: { t: "aim", card: free.card } });
  const { page } = drawn(store, [1728, 934]), z = (tag: string): string | undefined => /z-index:([^;"]+)/.exec(new RegExp(`<${tag}[^>]*>`).exec(page)![0])?.[1];
  expect(over(z('div data-region="corner"'))).toBeGreaterThan(over(z(`button[^>]*data-control="${CONTROL.playHere}"`)));
});

// Regression (filmed, 2026-12-24): as a fight ended the board under her hand left by the bottom edge, and the hand, the
// wheel, the piles and RIDE ON stood on where they were, over her health that had come down to the page's foot.
it.each(PAGES)("goes off the page with all that lies on her board as a fight ends, at %i by %i", (w, h) => {
  const { page } = drawn(opened(fought()), [w, h]), inside: string[] = [], stays: string[] = [], hers = /data-(?:energy|undo|tail|hand-place|pile-thick)=/;
  const goes = (tag: string): boolean => /data-goes=""|data-region="band"/.test(tag);
  let seen = 0;
  for (const [tag, ends, , alone] of page.matchAll(/<(\/?)([\w-]+)[^>]*?(\/?)>/g)) {
    if (ends !== "") inside.pop();
    else {
      if (hers.test(tag)) (seen++, [...inside, tag].some(goes) || stays.push(tag.slice(0, 120)));
      if (alone === "" && !/^<(?:img|br|input|hr)\b/.test(tag)) inside.push(tag);
    }
  }
  expect(seen).toBeGreaterThan(8);
  expect(stays).toEqual([]);
});

describe("an empty pile", () => {
  it("does not open", () => {
    const store = opened(fought({ spent: 0 }));
    expect(drawn(store, [1728, 934]).page).not.toContain(`data-control="${CONTROL.discard}"`);
    routeKey(store, press("s"));
    expect(store.getSnapshot().shell.drawer).toBeNull();
  });
});
