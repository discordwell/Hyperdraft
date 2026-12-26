// The page of a store as a browser keeps it (the shell's `mounted`), for what a press, a move or a while does to it.

import type { ReactNode } from "react";
import { vi } from "vitest";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import type { Store } from "../../../../packages/shell/src/app/store.ts";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import type { DesignBox } from "../../../../packages/shell/src/layout/screens.ts";
import { Knot, mounted } from "../../../../packages/shell/test/mounted.ts";
import type { Shape } from "../shape.tsx";

export type At = { readonly x: number; readonly y: number };
/** What a browser says of a mouse, or of a finger, at a place of the page. */
export const mouse = ({ x, y }: At, more: object = {}) => ({ pointerId: 1, isPrimary: true, pointerType: "mouse", button: 0, buttons: 0, clientX: x, clientY: y, movementX: 9, movementY: 0, timeStamp: performance.now(), detail: 1, ...more });
export const finger = (at: At, more: object = {}) => mouse(at, { pointerId: 5, pointerType: "touch", buttons: 1, ...more });

const px = (k: Knot, side: string): number => Number.parseFloat(String(k.style[side] ?? 0)) || 0;
/** From here on the elements of the page stand where their own styles and those they stand in put them, and are found by their attributes, for what asks a page where its parts are. Until `vi.restoreAllMocks`. */
export function layOut(): void {
  vi.spyOn(Knot.prototype, "getBoundingClientRect").mockImplementation(function (this: Knot) {
    let left = 0, top = 0;
    for (let k: Knot | null = this; k !== null; k = k.parentNode) [left, top] = [left + px(k, "left"), top + px(k, "top") + (k === this ? 0 : px(k, "paddingTop"))];
    const width = px(this, "width"), height = px(this, "height");
    return { left, top, width, height, x: left, y: top, right: left + width, bottom: top + height };
  });
  const found = (of: Knot, q: string): Knot[] => {
    const asked = [...q.matchAll(/\[([\w-]+)(?:="?([^"\]]*)"?)?\]/g)];
    if (asked.length === 0 || /[, ]/.test(q)) return [];
    return of.all().slice(1).filter((k) => asked.every(([, name, is]) => k.attrs.has(name!) && (is === undefined || k.attrs.get(name!) === is))).map((k) => Object.assign(k, { dataset: Object.fromEntries([...k.attrs].filter(([a]) => a.startsWith("data-")).map(([a, v]) => [a.slice(5).replace(/-(\w)/g, (_, c: string) => c.toUpperCase()), v])) }));
  };
  vi.spyOn(Knot.prototype, "querySelectorAll").mockImplementation(function (this: Knot, q?: string) { return found(this, q!) as never; });
  const body = document.body as unknown as Knot;
  vi.stubGlobal("getComputedStyle", () => ({ overflowX: "visible", overflowY: "visible", getPropertyValue: () => "" }));
  Object.assign(document, { querySelectorAll: (q: string) => found(body, q), querySelector: (q: string) => found(body, q)[0] ?? null });
}

export async function stand(store: Store<Shape>, box: DesignBox, of: ReactNode = <Page box={box} />) {
  const frames: (() => void)[] = [];
  const has = { requestAnimationFrame: (f: () => void) => frames.push(f), cancelAnimationFrame: (n: number) => void (frames[n - 1] = () => {}) };
  for (const [name, does] of Object.entries(has)) vi.stubGlobal(name, does);
  const page = await mounted(<StoreContext.Provider value={store as unknown as Store<GameShape>}><BoxContext.Provider value={box}><div data-region="app" style={{ width: box.size.w, height: box.size.h }}>{of}</div></BoxContext.Provider></StoreContext.Provider>, has);
  const having = (attr: string, value?: string): readonly Knot[] => (document.body as unknown as Knot).all().filter((k) => (value === undefined ? k.attrs.has(attr) : k.attrs.get(attr) === value));
  return {
    ...page,
    /** The elements with this attribute, in the page's order. */
    having,
    /** The frames asked for so far are drawn. */
    frame: () => page.after(() => frames.splice(0).forEach((f) => f())),
    /** A click of the mouse on the first element with this attribute, at a place of the page. */
    clickOn: async (attr: string, value: string, at: At = { x: 0, y: 0 }) => {
      await page.point(attr, value, mouse(at));
      await page.click(mouse(at));
    },
  };
}
