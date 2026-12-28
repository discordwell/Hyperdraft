// The four signs in the upper right corner of every page of a run, and the act's chart that opens over it (chart.tsx
// `RunCorner`, `MapOver`): the page under it stands as it was, whichever way it is shut.

import { createElement, useSyncExternalStore } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DrawerLayer } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { setInputKind } from "../../../../packages/shell/src/app/input.ts";
import type { KeyPress } from "../../../../packages/shell/src/app/keys.ts";
import { routeKey } from "../../../../packages/shell/src/app/keys.ts";
import type { Store } from "../../../../packages/shell/src/app/store.ts";
import { standing } from "../../../../packages/shell/src/app/turn.ts";
import type { GameShape, Size } from "../../../../packages/shell/src/game.ts";
import type { Form } from "../../../../packages/shell/src/layout/screens.ts";
import { CORNER_SIGNS, CornerLayer } from "../../../../packages/shell/src/ui/Corner.tsx";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import client from "../index.tsx";
import type { Model, Shape } from "../shape.tsx";
import { boxAt, drawnAt, redrawOver, scripted } from "./page-at.tsx";

beforeEach(() => {
  // What the pages call of a browser as they stand, past what `mounted` has.
  vi.stubGlobal("Element", class {});
  for (const name of ["requestAnimationFrame", "cancelAnimationFrame", "addEventListener", "removeEventListener"]) vi.stubGlobal(name, () => 0);
});
afterEach(() => setInputKind("mouse", undefined));

const DESK = ["desk", { w: 1728, h: 934 }] as const;
const PHONE = ["phone", { w: 844, h: 390 }] as const;
const FORMS: readonly (readonly [Form, Size])[] = [DESK, PHONE];
const SIGNS = ["deck", "map", "rules", "sound", "settings"];

const modelOf = (store: Store<Shape>): Model => store.getSnapshot().model as unknown as Model;
/** The corner in a page's markup, the last thing drawn on it. */
const cornerIn = (markup: string): string => markup.slice(markup.lastIndexOf('data-region="corner"'));
const signsIn = (markup: string): readonly string[] => [...cornerIn(markup).matchAll(/data-control="([^"]+)"/g)].map((m) => m[1]!);
const letter = (key: string): KeyPress => ({ key, repeat: false, metaKey: false, altKey: false, ctrlKey: false, shiftKey: false, target: null, preventDefault: () => undefined });

/** A frame of each kind of page a run has, its ending among them, and of what stands over one with the bar on it; the story's whole pictures have none. */
const pages = (() => {
  const by = new Map<string, string>();
  for (const f of scripted) {
    if (f.save === null || f.tags.some((t) => /^(intro|drawer)/.test(t))) continue;
    const { store } = drawnAt(f.id, DESK[1], DESK[0]);
    const { page, over } = standing(client.views, store.getSnapshot());
    const [m, kind] = [modelOf(store), over ?? page];
    if (over !== null && client.views.over?.(m as never)?.bar !== true) continue;
    if (m.obs?.start === undefined && !by.has(kind)) by.set(kind, f.id);
  }
  return by;
})();

describe("the corner of a run's page", () => {
  // 23 December: a page with the bar on it had no way to the deck, and one had each sign twice.
  it("is the deck, the map, the rules, the sound and the menu on every kind of page, the ending too, each sign once, on both forms", () => {
    expect([...pages.keys()]).toEqual(expect.arrayContaining(["fight", "ending", "reward", "run", "run:stop", "rest", "service:fence", "service:study", "service:station"]));
    expect([...pages.keys()].some((k) => k.startsWith("over:"))).toBe(true);
    for (const [kind, id] of pages)
      for (const [form, size] of FORMS) {
        const markup = redrawOver(drawnAt(id, size, form).store, size, form);
        // UNDO stands before them where the page has none of its own.
        expect(signsIn(markup).filter((c, i) => i > 0 || c !== "undo"), `${kind} (${id}) on a ${form}`).toEqual(SIGNS);
        for (const control of SIGNS) expect(markup.split(`data-control="${control}"`), `${control}, ${kind} on a ${form}`).toHaveLength(2);
      }
    // A phone's words end before UNDO by this count (phone/fight.tsx `BAR_PARTS`). 27 December: the sound was the fifth, and the opening line lay over UNDO.
    expect(CORNER_SIGNS).toBe(SIGNS.length);
  });
});

// 23 December, a player: the map looked at with a card held, and shut, had put the card down.
it("shut by the same sign, by Escape and by a press beside it, the map leaves a card held in a fight held", async () => {
  const [form, size] = DESK;
  const pressMap = async (page: Awaited<ReturnType<typeof mounted>>): Promise<unknown> => (await page.point("data-control", "map"), page.click());
  const shuts: readonly ((page: Awaited<ReturnType<typeof mounted>>, store: Store<Shape>) => Promise<unknown>)[] = [
    pressMap,
    (page, store) => page.after(() => routeKey(store, letter("Escape"))),
    async (page) => (await page.point("data-drawer-beside"), page.click()),
  ];
  for (const shut of shuts) {
    const { store } = drawnAt("fight-aim", size, form);
    const { aim } = modelOf(store);
    expect(aim).not.toBeNull();
    const page = await mounted(createElement(OverPage, { store, box: boxAt(size, form) }));
    await pressMap(page);
    expect(store.getSnapshot().shell.drawer).toBe("map");
    await shut(page, store);
    expect(store.getSnapshot().shell.drawer).toBeNull();
    expect(modelOf(store).aim).toBe(aim);
  }
});

/** The corner and the drawer over a page. */
function OverPage(props: { readonly store: Store<Shape>; readonly box: ReturnType<typeof boxAt> }) {
  const store = props.store as unknown as Store<GameShape>;
  const { drawer } = useSyncExternalStore(store.subscribe, store.getSnapshot).shell;
  return createElement(
    StoreContext.Provider,
    { value: store },
    createElement(BoxContext.Provider, { value: props.box }, createElement(CornerLayer, { box: props.box, fight: false, panel: null, inert: false }), drawer === null ? null : createElement(DrawerLayer, { box: props.box, name: drawer })),
  );
}
