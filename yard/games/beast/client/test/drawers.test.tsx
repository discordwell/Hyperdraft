// The deck, and the draw and discard piles of a fight, opened over the page (list.tsx `DrawerList`; phone/views.tsx
// `PhoneCardTabs`): every card read without pointing, equal ones once, and the one pointed at large beside the list with
// the card it would be made better (as asked, 2026-12-23).
// From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/drawers.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { CardId, GameState } from "../../../../packages/core/src/index.ts";
import { newRun, seed } from "../../../../packages/core/src/index.ts";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { listLay } from "../../../../packages/shell/src/ui/CardList.tsx";
import { wideDrawer } from "../../../../packages/shell/src/ui/Drawer.tsx";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import { SIGNS_H } from "../corners.ts";
import { SIZE_GRID } from "../../../../harness/targets.ts";
import { game } from "../../content/index.ts";
import { STARTER, kindId } from "../../mechanics/cage/cards.ts";
import client from "../index.tsx";
import { LIST } from "../list.tsx";
import { drawerPanel, saidTabs } from "../phone/pages.tsx";
import { PHONE_SIZES, SAID_TAB, TAP } from "../phone/rect.tsx";
import { raisedOf } from "../raised.tsx";
import type { BeastState, Shape } from "../shape.tsx";
import { DRAWER } from "../shape.tsx";
import { faceOf } from "../table.tsx";
import { deckGroups } from "../views.tsx";

const PACK: readonly CardId[] = Object.values(game.content.cards).flatMap((c) => (c.type === "junk" ? [] : [c.id]));

function boxAt(w: number, h: number, form: "desk" | "phone" = "desk") {
  const b = boxFor({ w, h }, form, client.fillsWindow);
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return b.box;
}
/** His deck of these cards, opened over the page of a new run. */
function deckPage(cards: readonly CardId[], box = boxAt(1728, 934), raised = false) {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(structuredClone(newRun(game, { seed: seed(7), difficulty: "regular", deck: cards.map((card) => ({ card, upgraded: false })) })) as GameState as BeastState);
  const model = { ...store.getSnapshot().model!, raised }, o = model.obs!;
  return { o, page: createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, createElement(client.views.drawers[DRAWER.deck]!, { box, model, send: () => {} } as never))) };
}
function deckOf(...of: Parameters<typeof deckPage>) {
  const { o, page } = deckPage(...of), markup = renderToStaticMarkup(page);
  const [list, large] = markup.split("data-drawer-large=") as [string, string];
  return { o, groups: deckGroups(o.run.deck), markup, list, large };
}
const text = (x: string): string => x.replace(/<[^>]*>/g, "").replaceAll("\u00a0", " ").replaceAll("&#x27;", "'").replaceAll("&amp;", "&");
const sizes = (markup: string, zone: string) => [...markup.matchAll(new RegExp(`data-card-zone="${zone}"[^>]*style="([^"]*)"`, "g"))].map((m) => ({ w: Number(/(?:^|;)width:(\d+)px/.exec(m[1]!)![1]), h: Number(/(?:^|;)height:(\d+)px/.exec(m[1]!)![1]) }));
const rules = (markup: string): readonly string[] => [...markup.matchAll(/data-words="rules"[^>]*>([\s\S]*?)<\/(?:div|span)>/g)].map((m) => text(m[1]!).trim()).filter((x) => x !== "");

describe("the deck on a desk", () => {
  it("lists each card once, its words on it, as large however many there are, and scrolls past the drawer's foot", () => {
    for (const [w, h] of [[1728, 934], [1440, 900], [1024, 768]] as const) {
      const few = deckOf(PACK.slice(0, 4), boxAt(w, h)), many = deckOf(PACK.slice(0, 40), boxAt(w, h));
      const [card] = sizes(few.list, "deck");
      expect(card!.w, `${w}`).toBeGreaterThanOrEqual(LIST.listed.least);
      expect(sizes(few.list, "deck"), `${w}`).toHaveLength(4);
      for (const s of [...sizes(few.list, "deck"), ...sizes(many.list, "deck")]) expect(s, `${w}`).toEqual(card);
      expect(rules(many.list), `${w}`).toHaveLength(many.groups.length);
      expect([few, many].map((d) => d.list.includes("overflow-y:auto")), `${w}`).toEqual([false, true]);
    }
    const starter = deckOf(STARTER.map(kindId));
    expect(starter.groups.length).toBeLessThan(STARTER.length);
    expect([...starter.list.matchAll(/data-copies="(\d+)"/g)].map((m) => Number(m[1]))).toEqual(starter.groups.map((g) => g.n));
  });

  it("shows one large in a place of its own, over the card it would be made better with what is new marked", () => {
    const { o, groups, list, large } = deckOf(STARTER.map(kindId)), on = groups[0]!.card;
    expect(large.startsWith(`"${on.uid}"`)).toBe(true);
    const better = raisedOf(on, on.uid, o)!;
    expect(text(large)).toContain(faceOf(on, on.uid, o).title);
    expect(text(large.split("data-drawer-better=")[1]!)).toContain(better.face.title);
    expect(large.split("data-drawer-better=").map((x) => x.includes("card-new"))).toEqual([false, true]);
    expect(list).not.toContain("card-new");
  });

  it("holds the two large ones whole in every window, and never fewer than two cards to a row beside them", () => {
    for (const [w, h] of SIZE_GRID) {
      const box = boxFor({ w, h }, "desk", client.fillsWindow);
      if (!box.ok) continue;
      const room = wideDrawer(box.box.size, SIGNS_H), lay = listLay(room, LIST, 1);
      const [now, then] = ["now", "then"].map((z) => sizes(deckOf(STARTER.map(kindId), box.box).large, z)[0]!) as [{ w: number; h: number }, { w: number; h: number }];
      expect(now, `${w} by ${h}`).toEqual(then);
      expect(now.w, `${w} by ${h}`).toBeGreaterThanOrEqual(LIST.listed.least);
      expect(2 * (now.h + LIST.apart.y), `${w} by ${h}`).toBeLessThanOrEqual(room.h);
      expect(lay.perRow, `${w} by ${h}`).toBeGreaterThanOrEqual(2);
      expect(lay.perRow * (lay.card.w + LIST.apart.x) + LIST.aside + lay.side, `${w} by ${h}`).toBeLessThanOrEqual(room.w + LIST.apart.x);
    }
  });
});

// Regression (2026-12-24): the shell's arrow keys went among buttons alone, and a card of his deck, which is only looked at, is none.
it("each card of the list is one an arrow key can go to", () => {
  const { list, groups } = deckOf(STARTER.map(kindId));
  expect([...list.matchAll(/data-list-card=""[^>]*><[a-z]+[^>]*tabindex="0"/gi)]).toHaveLength(groups.length);
});

it("a click holds a card large while the pointer crosses others on its way to it, until another is clicked or the pointer comes back to the list", async () => {
  const { o, page } = deckPage(STARTER.map(kindId)), [first, second, third] = deckGroups(o.run.deck).map((g) => String(g.card.uid)) as [string, string, string];
  const at = await mounted(page), large = () => at.of("div").find((d) => d["data-drawer-large"] !== undefined)!["data-drawer-large"];
  const on = (uid: string) => at.point("data-card-uid", uid);
  await on(second);
  expect(large(), "pointed at").toBe(second);
  await at.click();
  await on(third);
  expect(large(), "crossed").toBe(second);
  await at.point("data-drawer-large", second);
  expect(large(), "on the large card").toBe(second);
  await on(first);
  expect(large(), "back in the list").toBe(first);
  await at.click();
  await on(third);
  await at.click();
  expect(large(), "another clicked").toBe(third);
});

describe("the deck on a phone", () => {
  it("says every card's words, each a finger's size and pressed to be read large, in every phone's drawer", () => {
    const said = PACK.map((id) => ({ title: game.content.cards[id]!.name, text: "Gain 5 Block. Gain 2 Hype, plus the panic in the cage. Calm the cage. Quiet." }));
    for (const size of PHONE_SIZES) {
      const w = drawerPanel(size).w - 26, { tabs, h } = saidTabs(said, w);
      expect(tabs).toHaveLength(said.length);
      for (const r of tabs) expect([r.x >= 0, r.x + r.w <= w, r.h >= TAP, r.w >= Math.min(w, SAID_TAB.least), r.y + r.h <= h], `${size.w}`).toEqual([true, true, true, true, true]);
    }
    const { o, groups, markup } = deckOf(STARTER.map(kindId), boxAt(844, 390, "phone"));
    for (const g of groups) expect(text(markup)).toContain(faceOf(g.card, g.card.uid, o).text);
    expect([...markup.matchAll(/<button[^>]*data-card-uid="(\d+)"/g)].map((m) => Number(m[1]))).toEqual(groups.map((g) => g.card.uid));
  });

  it("shows them made better on the toggle", () => {
    const { o, groups, markup } = deckOf(STARTER.map(kindId), boxAt(844, 390, "phone"), true);
    for (const g of groups) expect(text(markup)).toContain((raisedOf(g.card, g.card.uid, o)?.face ?? faceOf(g.card, g.card.uid, o)).text);
  });
});
