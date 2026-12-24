// The four signs in the upper right corner of every page of a run, and the act's chart that opens over it (chart.tsx
// `RunCorner`, `MapOver`): the page under it stands as it was, whichever way it is shut.

import { createElement, useSyncExternalStore } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DrawerLayer, Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { setInputKind } from "../../../../packages/shell/src/app/input.ts";
import type { KeyPress } from "../../../../packages/shell/src/app/keys.ts";
import { routeKey } from "../../../../packages/shell/src/app/keys.ts";
import type { Store } from "../../../../packages/shell/src/app/store.ts";
import { standing } from "../../../../packages/shell/src/app/turn.ts";
import type { GameShape, Size } from "../../../../packages/shell/src/game.ts";
import type { Form } from "../../../../packages/shell/src/layout/screens.ts";
import { CornerLayer } from "../../../../packages/shell/src/ui/Corner.tsx";
import { TAKE_OUT } from "../../../../packages/shell/src/ui/TakeOut.tsx";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import client from "../index.tsx";
import type { Model, Shape } from "../shape.tsx";
import { pageObs } from "../shape.tsx";
import { boxAt, drawnAt, frameOf, redrawOver, scripted, tagsWith } from "./page-at.tsx";

beforeEach(() => {
  // What the pages call of a browser as they stand, past what `mounted` has.
  vi.stubGlobal("Element", class {});
  for (const name of ["requestAnimationFrame", "cancelAnimationFrame", "addEventListener", "removeEventListener"]) vi.stubGlobal(name, () => 0);
});
afterEach(() => setInputKind("mouse", undefined));

const DESK = ["desk", { w: 1728, h: 934 }] as const;
const PHONE = ["phone", { w: 844, h: 390 }] as const;
const FORMS: readonly (readonly [Form, Size])[] = [DESK, PHONE];
const FOUR = ["deck", "map", "rules", "settings"];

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
  it("is the deck, the map, the rules and the menu on every kind of page, on both forms, with what she holds to its left", () => {
    expect([...pages.keys()]).toEqual(expect.arrayContaining(["fight", "ending", "reward", "run", "run:stop", "rest", "service:fence", "service:study", "service:station"]));
    expect([...pages.keys()].some((k) => k.startsWith("over:"))).toBe(true);
    for (const [kind, id] of pages)
      for (const [form, size] of FORMS) {
        const markup = redrawOver(drawnAt(id, size, form).store, size, form);
        // UNDO stands before them where the page has none of its own.
        expect(signsIn(markup).filter((c, i) => i > 0 || c !== "undo"), `${kind} (${id}) on a ${form}`).toEqual(FOUR);
        expect(cornerIn(markup).slice(0, 80), kind).not.toContain("inert");
        // The bar keeps the corner's place at its end, after the last thing she holds.
        const bar = markup.slice(markup.lastIndexOf('data-region="run-bar"'), markup.lastIndexOf('data-region="corner"'));
        expect(Math.max(bar.lastIndexOf('data-region="relics"'), bar.lastIndexOf('data-held="rider/')), kind).toBeLessThan(bar.indexOf("data-corner-room"));
      }
  });

  // Regression (2026-12-24): the shell laid its corner on a run's last page too, and the bar there had a deck's sign of its own beside it.
  it("is on the ending too, each of its signs once", () => {
    const ended = scripted.filter((f) => f.save !== null && client.views.route(modelOf(drawnAt(f.id, DESK[1], DESK[0]).store) as never, {} as never).view === "ending");
    expect(ended.map((f) => f.id)).toContain("ending-lost");
    for (const [form, size] of FORMS) {
      const markup = redrawOver(drawnAt("ending-lost", size, form).store, size, form);
      expect(signsIn(markup).filter((c) => c !== "undo")).toEqual(FOUR);
      for (const control of FOUR) expect(tagsWith(markup, { "data-control": control }), control).toHaveLength(1);
    }
  });

  // Regression (2026-12-24): a merge left UNDO beside the corner while the deck or the map lay over the page it would take back.
  it("has UNDO beside it between fights, and not while the deck or the map lies over the page", () => {
    const { store } = drawnAt(pages.get("run:stop")!, DESK[1], DESK[0]);
    const drawn = () => signsIn(redrawOver(store, DESK[1], DESK[0])).includes("undo");
    expect(drawn()).toBe(true);
    for (const drawer of ["deck", "map"] as const) expect((store.openDrawer(drawer), drawn()), drawer).toBe(false);
  });

  it("has the map's sign pressed where the chart is the page, and nowhere else", () => {
    for (const [kind, id] of pages) {
      const { store } = drawnAt(id, DESK[1], DESK[0]);
      const sign = tagsWith(cornerIn(redrawOver(store, DESK[1], DESK[0])), { "data-control": "map" })[0]!;
      expect(sign.includes("aria-pressed"), `${kind} (${id})`).toBe(["run", "rest"].includes(kind));
    }
  });
});

describe("the act's chart over a page", () => {
  const over = (id: string, [form, size]: readonly [Form, Size], alone = false) => {
    const { store } = drawnAt(id, size, form);
    store.openDrawer("map");
    return { store, page: createElement(OverPage, { store, box: boxAt(size, form), alone }) };
  };

  it.each(FORMS)("says what every stop is, where she is and who waits, and takes no press, on a %s", async (...at) => {
    const { store, page } = over(pages.get("fight")!, at);
    const shown = await mounted(page);
    const run = pageObs(modelOf(store))!.inner.run;
    const drawn = shown.of("div").filter((d) => d["data-stop"] !== undefined);
    expect(drawn.map((d) => d["data-stop"]).sort()).toEqual(run.map!.stops.map((s) => s.id as string).sort());
    expect(drawn.every((d) => (d["data-tip"] ?? "") !== "" && d["role"] === "img")).toBe(true);
    expect(drawn.find((d) => d["aria-current"] === "location")?.["data-stop"]).toBe(run.map!.at);
    expect(drawn.filter((d) => d["data-stop-state"] === "open").map((d) => d["data-stop"]).sort()).toEqual([...run.map!.next].map(String).sort());
    // Nothing it says of a stop is about a press.
    expect(drawn.map((d) => `${d["data-tip-line"]} ${d["aria-label"]}`).filter((x) => /\bpress\b|\bgo to\b/i.test(x))).toEqual([]);
  });

  // Regression (a player's look, 2026-12-24): over a stop with a choice, a wreck and a pick-up, whose choices are weighed
  // against what comes next, no way ahead was lit.
  it.each([...pages, ["a choice", "run-stop"], ["a wreck", "run-wreck"], ["a pick-up", "run-pickup"]])("lights the stops she can go to from here over %s (%s)", async (_, id) => {
    const { store, page } = over(id, DESK, true);
    const map = pageObs(modelOf(store))!.inner.run.map!;
    const ahead = map.stops.filter((s) => s.been === undefined && (map.at === null ? s.row === 0 : map.paths.some(([a, b]) => a === map.at && b === s.id)));
    // At the act's last stop, where a run may end, there is none.
    const last = Math.max(...map.stops.map((s) => s.row));
    if (map.stops.find((s) => s.id === map.at)?.row !== last) expect(ahead.length).toBeGreaterThan(0);
    const lit = (await mounted(page)).of("div").filter((d) => d["data-stop-state"] === "open");
    expect(lit.map((d) => d["data-stop"]).sort()).toEqual(ahead.map((s) => String(s.id)).sort());
  });

  const pressMap = async (page: Awaited<ReturnType<typeof mounted>>): Promise<unknown> => (await page.point("data-control", "map"), page.click());
  /** The three ways it is shut. */
  const SHUT: readonly (readonly [string, (page: Awaited<ReturnType<typeof mounted>>, store: Store<Shape>) => Promise<unknown>])[] = [
    ["the same sign", pressMap],
    ["Escape", (page, store) => page.after(() => routeKey(store, letter("Escape")))],
    ["a press beside it", async (page) => (await page.point("data-drawer-beside"), page.click())],
  ];

  it.each(SHUT)("leaves the card picked in the shop picked, shut by %s", async (_, shut) => {
    const [form, size] = DESK;
    const { store } = drawnAt("shop-remove", size, form);
    const page = await mounted(createElement(OverPage, { store, box: boxAt(size, form) }));
    const cards = () => page.of("button").filter((b) => (b["data-control"] ?? "").startsWith(TAKE_OUT.pick(0).slice(0, -1)));
    const picked = () => cards().filter((b) => b["aria-pressed"] === "true").map((b) => b["data-control"]);
    const its = cards().at(-1)!["data-control"]!;
    await page.point("data-control", its);
    await page.click();
    expect(picked()).toEqual([its]);
    await pressMap(page);
    expect(store.getSnapshot().shell.drawer).toBe("map");
    await shut(page, store);
    expect(store.getSnapshot().shell.drawer).toBeNull();
    expect(picked()).toEqual([its]);
    expect(modelOf(store).removing).toBeDefined();
  });

  it.each(SHUT)("leaves a card held in a fight held, shut by %s", async (_, shut) => {
    const [form, size] = DESK;
    const { store } = drawnAt("fight-aim", size, form);
    const { aim } = modelOf(store);
    expect(aim).not.toBeNull();
    const at = store.getSnapshot().shell.revision;
    const page = await mounted(createElement(OverPage, { store, box: boxAt(size, form), alone: true }));
    await pressMap(page);
    expect(store.getSnapshot().shell.drawer).toBe("map");
    await shut(page, store);
    expect(store.getSnapshot().shell).toMatchObject({ drawer: null, revision: at });
    expect(modelOf(store).aim).toBe(aim);
  });
});

it("has no sign for the map in a start's one fight, which is no part of an act", () => {
  const { store } = drawnAt("fight-slag", DESK[1], DESK[0], "mouse", (at) => at.loadFixture({ ...frameOf("fight-slag").save!, start: { id: "slag", opened: true } }));
  expect(modelOf(store).obs?.start?.at).toBe("fight");
  expect(signsIn(redrawOver(store, DESK[1], DESK[0]))).toEqual(["deck", "rules", "settings"]);
});

/** The page, the corner and the drawer over it (`alone`: without the page). */
function OverPage(props: { readonly store: Store<Shape>; readonly box: ReturnType<typeof boxAt>; readonly alone?: boolean }) {
  const store = props.store as unknown as Store<GameShape>;
  const { drawer } = useSyncExternalStore(store.subscribe, store.getSnapshot).shell;
  return createElement(
    StoreContext.Provider,
    { value: store },
    createElement(BoxContext.Provider, { value: props.box }, createElement(CornerLayer, { box: props.box, fight: false, panel: null, inert: false }), drawer === null ? null : createElement(DrawerLayer, { box: props.box, name: drawer }), props.alone === true ? null : createElement(Page, { box: props.box })),
  );
}
