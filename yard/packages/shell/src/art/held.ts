// The game's own pictures a drawing made in code stands in its scene: a story picture nobody has painted yet, such as
// one figure at a desk with another before it, made of a place's painting and two figures'. A drawing is shown as a
// picture, and a picture loads no file but one it holds, so each file the drawing names (`<image href="...">`) is read
// here and written into it whole. Until they are here the drawing stands without them. Held in the game's script
// instead, four such files were 195 KB of one game's first page and eleven were 858 KB of another's, before their
// titles could show, on a line that brings 60 to 90 KB a second (2026-12-22).

import { useEffect, useState } from "react";
import { again } from "./again.ts";
import { askFor } from "./coming.ts";
import { heldIn } from "./held-file.ts";

/** An image of a drawing that names a file rather than holding it. */
const NAMED = /(<image\b[^>]*?\shref=")(?!data:)([^"]+)("[^>]*>)/g;

/** The files a drawing names, in its order. */
export const namedIn = (svg: string): readonly string[] => [...svg.matchAll(NAMED)].map((m) => m[2]!);

/** The files read so far, each as an address that holds it whole. */
const read = new Map<string, string>();
/** What stands for each file in a drawing made for the page before the script (`heldAs`). */
let named: ((url: string) => string) | null = null;
/** Draws with every file that a drawing names held in it by this name: the page before the script puts the file there itself (app/early-story.ts). */
export function heldAs<T>(name: (url: string) => string, draw: () => T): T {
  named = name;
  try {
    return draw();
  } finally {
    named = null;
  }
}
/** Those on their way. */
const reading = new Map<string, Promise<void>>();

/** The drawing with each file it names held in it, the ones not read yet left out, and which those are. */
export function holding(svg: string): { readonly svg: string; readonly waits: readonly string[] } {
  const waits: string[] = [];
  const whole = svg.replace(NAMED, (_all, open: string, url: string, close: string) => {
    const held = named?.(url) ?? read.get(url);
    if (held === undefined) waits.push(url);
    return held === undefined ? "" : `${open}${held}${close}`;
  });
  return { svg: whole, waits };
}

async function wholeOf(url: string): Promise<string> {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${r.status}`);
  return heldIn(await r.blob());
}

/** Reads each file once, as a picture the page waits for; one that does not come is left out of its drawing, and read anew by the next to ask. */
export function readFiles(urls: readonly string[]): Promise<void> {
  return Promise.all(
    urls.map((url) => {
      if (read.has(url)) return undefined;
      let p = reading.get(url);
      if (p === undefined) {
        const over = askFor(url);
        p = wholeOf(url)
          .then(
            (whole) => void read.set(url, whole),
            () => {},
          )
          .finally(() => {
            over();
            reading.delete(url);
          });
        reading.set(url, p);
      }
      return p;
    }),
  ).then(() => undefined);
}

/** Reads the files a drawing on the page still waits for, and draws the page again once they are here; one that does not come is asked for again (again.ts). */
export function useHeld(waits: readonly string[]): void {
  const [, draw] = useState(0);
  const files = waits.join(" ");
  useEffect(() => {
    if (files === "") return;
    const asks: (() => void)[] = [];
    let shown = true;
    const get = (urls: readonly string[]): void =>
      void readFiles(urls).then(() => {
        if (!shown) return;
        for (const url of urls) if (!read.has(url)) asks.push(again(url, () => get([url])));
        draw((n) => n + 1);
      });
    get(files.split(" "));
    return () => {
      shown = false;
      for (const stop of asks) stop();
    };
  }, [files]);
}

/** Forgets what was read, for tests. */
export function forgetHeld(): void {
  read.clear();
  reading.clear();
}
