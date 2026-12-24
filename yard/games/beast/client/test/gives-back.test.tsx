// A page that stands on after something was done at it gives back all that the doing changed (stop-moves.ts). Regression (his run
// filmed, 2026-12-24): of PICK 2 CARDS, the cards he had not taken with the first pick lay dark through the second.
// From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/gives-back.test.tsx

import { act, createElement } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import type { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { useCardComes } from "../stop-moves.ts";
import type { Stop } from "../stops.ts";
import { STOPS } from "../stops.ts";
import { openDocument } from "./small-dom.ts";

afterEach(() => void vi.unstubAllGlobals());

/** An element's own style, as a browser keeps it: a property is one by either of its names. */
function sheet(own: Map<string, string>) {
  const name = (p: string): string => p.replace(/[A-Z]/g, (x) => `-${x.toLowerCase()}`);
  const put = (p: string, v: string): void => void (v === "" ? own.delete(name(p)) : own.set(name(p), v));
  return new Proxy({}, {
    get: (_, p) => (p === "getPropertyValue" ? (x: string) => own.get(name(x)) ?? "" : p === "setProperty" ? put : (own.get(name(String(p))) ?? "")),
    set: (_, p, v) => (put(String(p), String(v)), true),
  });
}

class Thing {
  readonly own: Map<string, string>;
  readonly style: object;
  readonly offsetWidth = 200;
  readonly children: readonly Thing[];
  constructor(children: readonly Thing[] = [], own: readonly (readonly [string, string])[] = []) {
    this.children = children;
    this.own = new Map(own);
    this.style = sheet(this.own);
  }
  matches(): boolean {
    return this.children.length > 0;
  }
  getBoundingClientRect() {
    return { left: 0, top: 0, width: 200, height: 280 };
  }
}

it("has every card of the row as it stood once the one he took has gone to his deck", async () => {
  const root = openDocument();
  vi.stubGlobal("Element", Thing);
  const cards = [new Thing(), new Thing([], [["opacity", "0.9"], ["z-index", "2"]]), new Thing([], [["transform", "rotate(1deg)"]])];
  const row = new Thing(cards), all = [row, ...cards];
  const stood = all.map((x) => new Map(x.own));
  let t = 0;
  const loops: (() => boolean)[] = [];
  const store = { clock: { loop: (f: () => boolean) => void loops.push(f) }, replayer: { progress: () => ({ t, factor: 1 }) } } as unknown as Store<GameShape>;
  const host = { current: row as unknown as HTMLElement };
  const Row = (props: { readonly stop: Stop | null }) => (useCardComes(host, props.stop), null);
  const { createRoot } = await import("react-dom/client");
  const drawn = createRoot(root as never);
  const shows = (stop: Stop | null) => act(async () => drawn.render(createElement(StoreContext.Provider, { value: store }, createElement(Row, { stop }))));

  await shows({ on: "keeps", nth: 1 } as Stop);
  for (; t <= STOPS.keeps.lands + 100; t += 50) for (const f of loops) f();
  expect(all.map((x) => x.own), "it moved them").not.toEqual(stood);
  await shows(null);
  expect(all.map((x) => x.own)).toEqual(stood);
  await act(async () => drawn.unmount());
});
