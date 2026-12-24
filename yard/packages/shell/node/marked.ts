// vite's plugins for a game loaded in Node to be read (harness/met/): its overlays are drawn in their place, and each of its
// functions marks that it ran. What never ran here (a canvas's drawing, an effect, a press's answer) says nothing of a
// line it holds, and `pnpm yard met` puts such a line under a heading of its own.

import { createRequire } from "node:module";
import type { Plugin } from "vite";
import type { Node, Parse } from "./ast.ts";
import { under } from "./ast.ts";

/** A function by its file and where it begins there, as harness/met/flow.ts names it too. */
export const siteOf = (path: string, at: number | null): string => `${path}#${at ?? ""}`;

/**
 * Lets a page be drawn that reads a store of its own with no word of what the server's drawing would read of it: it reads
 * the same. Called before anything loads React, whose names are taken from it once.
 */
export function readsStores(): void {
  const react = createRequire(import.meta.url)("react") as { useSyncExternalStore: (sub: unknown, get: unknown, server?: unknown) => unknown };
  const own = react.useSyncExternalStore;
  react.useSyncExternalStore = (sub, get, server) => own(sub, get, server ?? get);
}

/** The props of each button that has been drawn since the list was last emptied, its press among them. */
export type Buttons = Record<string, unknown>[];

/** Keeps the buttons a page draws where a caller finds them (`globalThis.__yardButtons`): the page is a string, which nobody can press. */
export function presses(): void {
  const buttons: Buttons = [];
  (globalThis as { __yardButtons?: Buttons }).__yardButtons = buttons;
  const require = createRequire(import.meta.url);
  type Make = (type: unknown, props: Record<string, unknown> | null, ...rest: readonly unknown[]) => unknown;
  for (const [module, names] of [["react/jsx-runtime", ["jsx", "jsxs"]], ["react/jsx-dev-runtime", ["jsxDEV"]], ["react", ["createElement"]]] as const) {
    const made = require(module) as Record<string, Make | undefined>;
    for (const name of names) {
      const own = made[name];
      if (own === undefined) continue;
      made[name] = (type, props, ...rest) => {
        if (type === "button" && typeof props?.["onClick"] === "function") buttons.push(props);
        return own(type, props, ...rest);
      };
    }
  }
}

/** What is drawn into another place of the page is drawn where it is asked for: Node's drawing has no other place. */
export function portals(): Plugin {
  const ID = "virtual:yard-react-dom";
  return {
    name: "yard-portals",
    enforce: "pre",
    // An alias: vite leaves a package by its own name to Node, and asks no plugin.
    config: () => ({ resolve: { alias: [{ find: /^react-dom$/, replacement: ID }] } }),
    resolveId: (id) => (id === ID ? `\0${ID}` : null),
    load: (id) => (id === `\0${ID}` ? "export const createPortal = (children) => children;\nexport const flushSync = (f) => f();\nexport default { createPortal, flushSync };\n" : null),
  };
}

/** Marks each function of the modules `own` names as it runs: `ran()` gives those that have, by `siteOf`. */
export function marks(parse: Parse, own: (path: string) => boolean): { readonly plugin: Plugin; readonly ran: () => string[] } {
  const sites: string[] = [];
  const hits: number[] = [];
  (globalThis as { __yardRan?: number[] }).__yardRan = hits;
  return {
    ran: () => sites.filter((_, i) => hits[i] === 1),
    plugin: {
      name: "yard-marks",
      enforce: "pre",
      transform(code, id) {
        const path = id.split("?")[0]!;
        if (!own(path) || !/\.tsx?$/.test(path) || id.includes("?raw") || id.includes("?url")) return null;
        const put: { readonly at: number; readonly text: string }[] = [];
        const walk = (n: Node): void => {
          const body = n["body"] as Node | null | undefined;
          if (/^(?:FunctionDeclaration|FunctionExpression|ArrowFunctionExpression)$/.test(n.type) && body != null) {
            const mark = `__yardRan[${sites.length}]=1`;
            sites.push(siteOf(path, n.start));
            if (body.type === "BlockStatement") put.push({ at: body.start + 1, text: `${mark};` });
            else put.push({ at: body.start, text: `(${mark},(` }, { at: body.end, text: "))" });
          }
          under(n, walk);
        };
        walk(parse(path, code));
        let out = "";
        let from = 0;
        // Where two stand at one place, the outer function's is first at its start and last at its end: the order they were met in, turned round for the ends.
        const order = put.map((p, i) => ({ ...p, i })).sort((a, b) => a.at - b.at || (a.text === "))" ? 0 : 1) - (b.text === "))" ? 0 : 1) || a.i - b.i);
        for (const p of order) {
          out += code.slice(from, p.at) + p.text;
          from = p.at;
        }
        return { code: out + code.slice(from), map: null };
      },
    },
  };
}
