// The + behind the name of a card made better (plus.tsx), as asked, 2026-12-24: on every scripted page and in every drawer,
// on a desk and on a phone, each better card has it wherever its name is written, and no other card has one.

import { createElement } from "react";
import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import type { GameShape, Size } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { setInputKind } from "../../../../packages/shell/src/app/input.ts";
import { Store, sendOf } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { frames } from "../facts.tsx";
import client from "../index.tsx";
import type { BeastObs, Shape } from "../shape.tsx";
import { DRAWER } from "../shape.tsx";
import { script } from "./scripted.ts";

afterEach(() => setInputKind("mouse", undefined));

// Two names no sentence of the game holds: whatever writes a card's name writes one of them.
const BETTER = "Yes Better", SAME = "Not Better";
/** Every other card of what a page is shown made better, each named by whether it is; none can be made better still, so no page shows it so. */
function halfBetter<T>(seen: T): T {
  let n = 0;
  const known = new Map<unknown, boolean>();
  const walk = (x: unknown): unknown => {
    if (Array.isArray(x)) return x.map(walk);
    if (typeof x !== "object" || x === null || Object.getPrototypeOf(x) !== Object.prototype) return x;
    const o = Object.fromEntries(Object.entries(x).map(([k, v]) => [k, walk(v)]));
    if (!("tierMark" in x)) return o;
    const key = "uid" in x ? x.uid : `offered ${n++}`;
    if (!known.has(key)) known.set(key, known.size % 2 === 0);
    const better = known.get(key)!;
    return { ...o, name: better ? BETTER : SAME, tier: better ? 1 : 0, upgraded: better, tierMark: { word: null, plus: better ? 1 : 0 }, upgrade: null };
  };
  return walk(seen) as T;
}
const observe = client.engine.observe;
const game = { ...client, engine: { ...client.engine, observe: (s: Parameters<typeof observe>[0]): BeastObs => halfBetter(observe(s)) } };

const DESK: Size = { w: 1728, h: 934 }, PHONE: Size = { w: 844, h: 390 };
const boxAt = (size: Size) => {
  const b = boxFor(size, size === PHONE ? "phone" : "desk", client.fillsWindow);
  if (!b.ok) throw new Error(`no box at ${size.w} by ${size.h}`);
  return b.box;
};
type Frame = ReturnType<typeof script>["frames"][number];
function framed(f: Frame, size: Size): Store<Shape> {
  setInputKind(size === PHONE ? "touch" : "mouse", undefined);
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(f.save as never);
  store.settleNow();
  frames.place(f.tags, store.send);
  return store;
}
const drawn = (store: Store<Shape>, size: Size, el: (box: ReturnType<typeof boxAt>) => ReactElement): string => {
  const box = boxAt(size);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, el(box))));
};

/** What stands on a page and is said on it, without the marks a script finds a card or a control by and the one line that says a card becomes better, which a card already so never has. */
const said = (html: string): string => html.replace(/ data-(?:control|card)="[^"]*"/g, "").replace(new RegExp(`(?:${BETTER} )?becomes (?:${BETTER}|${SAME})\\+`, "g"), "");
/** What follows a name, up to the first letter that is seen: the + is an element of its own on a face, and a letter in a line. */
const MARKED = String.raw`(?:<[^>]*>)*\u2060?\+`;
const without = (html: string): number => [...said(html).matchAll(new RegExp(`${BETTER}(?!${MARKED})`, "g"))].length;
const wrongly = (html: string): number => [...said(html).matchAll(new RegExp(`${SAME}(?=${MARKED})`, "g"))].length;

describe("the + of a card made better", () => {
  it.each([["a desk", DESK], ["a phone", PHONE]] as const)("stands behind its name on every page and in every drawer of %s, and behind no other card's", { timeout: 300_000 }, (_, size) => {
    const seen = new Map<string, number>(), wrong: string[] = [];
    const look = (what: string, html: string) => {
      seen.set(what, html.split(BETTER).length - 1);
      const [none, some] = [without(html), wrongly(html)];
      if (none + some > 0) wrong.push(`${what}: ${none} without, ${some} with one they have not`);
    };
    for (const f of script().frames) {
      if (f.save === null) continue;
      const store = framed(f, size);
      look(f.id, drawn(store, size, (box) => createElement(Page, { box })));
      // The drawers of a fight, and of the next one where the better card was dealt to the hand and none is left to draw.
      if (!f.id.startsWith("fight") || (seen.get(DRAWER.draw) ?? 0) > 0) continue;
      for (const name of [DRAWER.deck, DRAWER.draw, DRAWER.discard])
        look(name, drawn(store, size, (box) => createElement(client.views.drawers[name]!, { box, model: store.getSnapshot().model, send: sendOf(store as unknown as Store<GameShape>) } as never)));
    }
    expect(wrong).toEqual([]);
    // The pages that show cards did show some, so that a page that names them otherwise is not passed over.
    for (const id of ["fight", "fight-aim", "fight-name", "reward", "shop", "study", DRAWER.deck, DRAWER.draw]) expect([id, seen.get(id)! > 0]).toEqual([id, true]);
  });
});
