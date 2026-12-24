// Where a script has the pointer so that what it holds lies over a point of the window (src/ui/drag.ts): a thing is put where
// its own middle is, never by the spot at which it was taken. Asked once it is in the air, after the first moves of the drag.

import type { Page } from "@playwright/test";
import type { ShellHooks } from "../src/page.ts";

type Point = { readonly x: number; readonly y: number };

/** `to` itself on a page of before the rule, on one without the hooks, and with nothing in the air. Always on the page: a pointer that leaves it holds nothing. */
export const holding = (page: Pick<Page, "evaluate">, to: Point): Promise<Point> =>
  page.evaluate((to) => {
    const p = (window as unknown as { readonly __yard?: Partial<ShellHooks> }).__yard?.holding?.(to) ?? to;
    return { x: Math.max(1, Math.min(innerWidth - 2, p.x)), y: Math.max(1, Math.min(innerHeight - 2, p.y)) };
  }, { x: to.x, y: to.y });
