// The game's own pictures a drawing made in code stands in its scene: a story picture nobody has painted yet, such as
// one figure at a desk with another before it, made of a place's painting and two figures'. A drawing is shown as a
// picture, and a picture loads no file but one it holds, so each file the drawing names (`<image href="...">`) is read
// here and written into it whole. Until they are here the drawing stands without them. Held in the game's script
// instead, four such files were 195 KB of one game's first page and eleven were 858 KB of another's, before their
// titles could show, on a line that brings 60 to 90 KB a second (2026-12-22).

import { useEffect, useState } from "react";
import { askFor } from "./coming.ts";

/** An image of a drawing that names a file rather than holding it. */
const NAMED = /(<image\b[^>]*?\shref=")(?!data:)([^"]+)("[^>]*>)/g;

/** The files a drawing names, in its order. */
export const namedIn = (svg: string): readonly string[] => [...svg.matchAll(NAMED)].map((m) => m[2]!);

/** The files read so far, each as an address that holds it whole; empty for one that would not come. */
const read = new Map<string, string>();
const reading = new Map<string, Promise<void>>();

/** The drawing with each file it names held in it, the ones not read yet left out, and which those are. */
export function holding(svg: string): { readonly svg: string; readonly waits: readonly string[] } {
  const waits: string[] = [];
  const whole = svg.replace(NAMED, (_all, open: string, url: string, close: string) => {
    const held = read.get(url);
    if (held === undefined) waits.push(url);
    return held === undefined || held === "" ? "" : `${open}${held}${close}`;
  });
  return { svg: whole, waits };
}

async function wholeOf(url: string): Promise<string> {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${r.status}`);
  const file = await r.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error("not read"));
    reader.readAsDataURL(file);
  });
}

/** Reads each file once, as a picture the page waits for; one that does not come is left out of its drawing for good. */
export function readFiles(urls: readonly string[]): Promise<void> {
  return Promise.all(
    urls.map((url) => {
      let p = reading.get(url);
      if (p === undefined) {
        const over = askFor(url);
        p = wholeOf(url)
          .then(
            (whole) => void read.set(url, whole),
            () => void read.set(url, ""),
          )
          .finally(over);
        reading.set(url, p);
      }
      return p;
    }),
  ).then(() => undefined);
}

/** Reads the files a drawing on the page still waits for, and draws the page again once they are here. */
export function useHeld(waits: readonly string[]): void {
  const [, draw] = useState(0);
  const files = waits.join(" ");
  useEffect(() => {
    if (files === "") return;
    let shown = true;
    void readFiles(files.split(" ")).then(() => {
      if (shown) draw((n) => n + 1);
    });
    return () => {
      shown = false;
    };
  }, [files]);
}

/** Forgets what was read, for tests. */
export function forgetHeld(): void {
  read.clear();
  reading.clear();
}
