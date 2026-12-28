// The two piles beside her hand, opened (pile.tsx, card-drawers.tsx): each shows as many cards as its number says, the draw
// pile's in no order of theirs, and to look changes nothing of the fight. Regression (ADDENDUM-261, 2026-12-23): a pile was a
// picture with a number, and a press on it did nothing.

import { expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { DrawerLayer, Page } from "../../../../packages/shell/src/app/App.tsx";
import type { KeyPress } from "../../../../packages/shell/src/app/keys.ts";
import { routeKey } from "../../../../packages/shell/src/app/keys.ts";
import type { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { CornerLayer } from "../../../../packages/shell/src/ui/Corner.tsx";
import { game } from "../../content/index.ts";
import { STARTER, fight } from "../../content/keys.ts";
import { edit, fightOf } from "../../test/helpers/fight.ts";
import type { Shape } from "../shape.tsx";
import { CONTROL, DRAWER } from "../shape.tsx";
import type { Form } from "./page.tsx";
import { FORMS, boxAt, elements, markup, storeAt } from "./page.tsx";

/** A fight with cards in both piles, the draw pile the other way up where `turned`, and a card for nobody of theirs picked up. */
function fought(turned = false): Store<Shape> {
  const store = storeAt(edit(game, fightOf(game, fight("a1-knees"), STARTER), ({ enc: { piles } }) => {
    const p = piles as unknown as { readonly unseen: number[]; readonly discard: number[] };
    p.discard.push(...p.unseen.splice(0, 3));
    if (turned) p.unseen.reverse();
  }));
  store.send({ kind: "local", msg: { t: "aim", card: (store.getSnapshot().model.legal.find(({ action: a }) => a.t === "play" && a.target === null)!.action as unknown as { card: number }).card } });
  return store;
}
const drawn = (store: Store<Shape>, form: Form) => {
  const box = boxAt(form), { drawer } = store.getSnapshot().shell;
  return { page: markup(store, box, <><Page box={box} /><CornerLayer box={box} panel={null} inert={false} fight={false} /></>), drawer: drawer === null ? "" : markup(store, box, <DrawerLayer box={box} name={drawer} />) };
};
const press = (store: Store<Shape>, key: string) => routeKey(store as unknown as Store<GameShape>, { key, repeat: false, metaKey: false, altKey: false, ctrlKey: false, shiftKey: false, target: null, preventDefault: () => {} } as KeyPress);
const listed = (html: string): readonly string[] => elements(html).flatMap((e) => e.attrs["data-pile"]?.split(" ") ?? []);

it.each(FORMS.flatMap((form) => ([["a", DRAWER.draw, CONTROL.draw, "draw"], ["s", DRAWER.discard, CONTROL.discard, "discard"]] as const).map((pile) => [form, ...pile] as const)))("%s: %s opens as many cards as the pile's number says and shuts again, the hand and the card picked up as they were", (form, key, name, control, field) => {
  const store = fought(), before = drawn(store, form), { obs, legal } = store.getSnapshot(), on = elements(before.page);
  expect(on.some((e) => e.attrs["data-control"] === control)).toBe(true);
  const n = Number(on.find((e) => e.attrs["data-value-of"] === field)!.text);
  for (const [open, shut] of [[() => press(store, key), () => press(store, key)], [() => store.send({ kind: "drawer", open: name }), () => press(store, "Escape")]] as const) {
    open();
    expect([store.getSnapshot().shell.drawer, listed(drawn(store, form).drawer).length]).toEqual([name, n]);
    shut();
    expect(drawn(store, form)).toEqual(before);
  }
  expect([store.getSnapshot().obs === obs, store.getSnapshot().legal === legal]).toEqual([true, true]);
});

it("the draw pile opened is the same however its cards lie", () => {
  const [a, b] = [false, true].map((turned) => {
    const store = fought(turned);
    store.openDrawer(DRAWER.draw);
    return drawn(store, "desk");
  });
  expect(listed(a!.drawer).length).toBeGreaterThan(1);
  expect(b).toEqual(a);
});

// Regression (seen on the page at 1728 by 934, 2026-12-24): the stage takes the press that plays a card picked up, and a
// press on the deck's sign played the card.
it("the signs lie over the stage while a card is picked up", () => {
  const LAYER: Readonly<Record<string, number>> = { live: 10, inspect: 30, dialog: 40 }, on = elements(drawn(fought(), "desk").page);
  const over = (attr: string, value: string): number => (([, name, more]) => LAYER[name!]! + Number(more ?? 0))(/z-index:[^;]*var\(--z-(\w+)\)(?: \+ (\d+))?/.exec(on.find((e) => e.attrs[attr] === value)!.attrs["style"]!)!);
  expect(over("data-region", "corner")).toBeGreaterThan(over("data-control", CONTROL.playHere));
});

// Regression (played by hand, 2026-12-28): ten cards kept in a Scry were in no pile, neither in its number nor in what it opened.
it.each(FORMS)("%s: the cards a Scry left on top are in the draw pile, by its number and as it is opened", (form) => {
  const all = fightOf(game, fight("a1-knees"), STARTER), kept = edit(game, all, ({ enc: { piles } }) => {
    const p = piles as unknown as { readonly unseen: number[]; readonly window: number[] };
    p.window.push(...p.unseen.splice(0, 3));
  });
  const [had, has] = [all, kept].map((s) => {
    const store = storeAt(s), n = elements(drawn(store, form).page).find((e) => e.attrs["data-value-of"] === "draw")!.text;
    store.openDrawer(DRAWER.draw);
    return [Number(n), listed(drawn(store, form).drawer).length];
  });
  expect(has).toEqual(had);
});
