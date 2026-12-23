// How many times the page's fonts have finished loading. A face loads when text first uses it, after the first
// paint, so a card face or a row of chips fitted before then is fitted again when this changes. The skin loads every
// face it draws with before the first layout (game.ts `FontSet.load`): a layout measured on a fallback face moved chips
// 2 to 4 px from one page load to the next (the late notes, 2026-12-07).

import { useSyncExternalStore } from "react";

let loads = 0;
const waiters = new Set<() => void>();
const bump = (): void => {
  loads += 1;
  for (const fn of waiters) fn();
};
if (typeof document !== "undefined" && document.fonts !== undefined) {
  document.fonts.addEventListener("loadingdone", bump);
  void document.fonts.ready.then(bump);
}

/** Changes each time fonts finish loading; part of a fit's key. */
export function useFontsIn(): number {
  return useSyncExternalStore(
    (fn) => {
      waiters.add(fn);
      return () => waiters.delete(fn);
    },
    () => loads,
    () => 0,
  );
}

/**
 * Loads each face before the first layout and waits for the set: what a skin's `FontSet.load` calls with its faces
 * (CSS font shorthands, `400 20px "Some Face"`). A face that fails to load leaves the fallback.
 */
export function loadFaces(fonts: FontFaceSet, faces: readonly string[]): Promise<void> {
  return Promise.all(faces.map((f) => fonts.load(f, "Aa0").catch(() => []))).then(() => fonts.ready.then(() => undefined));
}

/** A face by what tells it from another, as both engines write it: a page's own rule and the script's `FontFace` are one. */
const nameOf = (f: Pick<FontFace, "family" | "weight" | "style" | "unicodeRange">): string =>
  [f.family.replace(/["']/g, ""), ({ normal: "400", bold: "700" } as Readonly<Record<string, string>>)[f.weight] ?? f.weight, f.style, f.unicodeRange].join(" ");

/** A sheet's rules; none of one whose rules the page may not read (an extension's). */
function rulesOf(sheet: CSSStyleSheet): readonly CSSRule[] {
  try {
    return [...sheet.cssRules];
  } catch {
    return [];
  }
}

/**
 * Takes out of each sheet the faces a sheet before it declares: the first of a name is the one that has loaded (as
 * `withPageFaces`). For the sheets a game's modules put in as they are read, before the page is painted again.
 */
export function facesOnce(sheets: Iterable<CSSStyleSheet>): void {
  const had = new Set<string>();
  for (const sheet of sheets) {
    const own: string[] = [];
    const rules = rulesOf(sheet);
    // From its last rule, so that each stands where it was counted as another goes.
    for (let i = rules.length - 1; i >= 0; i--) {
      const rule = rules[i]!;
      if (!(rule instanceof CSSFontFaceRule)) continue;
      const name = ["font-family", "font-weight", "font-style", "unicode-range"].map((x) => rule.style.getPropertyValue(x).replace(/["']/g, "")).join(" ");
      if (had.has(name)) sheet.deleteRule(i);
      else own.push(name);
    }
    for (const name of own) had.add(name);
  }
}

/**
 * The page's faces as a skin adds to them. One the page has by its own rule already (the title that stands before the
 * script: node/early.ts) goes in no second time: a face declared anew has yet to come, and every word on the page was gone
 * for a frame or two as the script took the title over (filmed 2026-12-23).
 */
export function withPageFaces(fonts: FontFaceSet): FontFaceSet {
  const add = (face: FontFace): FontFaceSet => {
    for (const had of fonts) if (had.status !== "error" && nameOf(had) === nameOf(face)) return fonts;
    return fonts.add(face);
  };
  return new Proxy(fonts, {
    get: (set, key) => {
      const own = key === "add" ? add : (Reflect.get(set, key, set) as unknown);
      return typeof own === "function" && own !== add ? own.bind(set) : own;
    },
  });
}
