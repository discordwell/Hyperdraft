// A page stands whole in its first frame: what it shows is here and unpacked before it comes, and the page before it
// stands until then. A picture not here yet was an empty frame on a reward, and a blur under ACT TWO for a second and more.

import { useEffect, useRef, useState } from "react";
import { pageHeld } from "../app/pace.ts";
import { picture } from "./retry.ts";

/** Longest a page waits for its pictures (ms): then it comes with what there is. */
const PATIENCE_MS = 2500;
/** The same of a beat of the run's opening, which is nothing without its picture; what stands meanwhile says that it is coming (run/hub/Prologue.tsx). */
export const STORY_PATIENCE_MS = 5000;

/** Each picture that is ready, held so that the browser keeps it unpacked; null for one that cannot be had. */
const ready = new Map<string, HTMLImageElement | null>();
const coming = new Map<string, Promise<void>>();

/** Whether a picture is here and unpacked, or cannot be had. */
export const isReady = (url: string): boolean => ready.has(url);
/** Whether a page has asked for a picture: it is here, or on its way. */
export const isAsked = (url: string): boolean => coming.has(url);

/** Fetches a picture before anything that is only fetched ahead, and unpacks it. One that cannot be had holds nobody up. */
export function makeReady(url: string): Promise<void> {
  const was = coming.get(url);
  if (was !== undefined) return was;
  const here = picture(url, { fetchPriority: "high" }).then(
    (img) => img.decode().catch(() => {}).then(() => void ready.set(url, img)),
    () => void ready.set(url, null),
  );
  coming.set(url, here);
  return here;
}

/** These have been waited for long enough: the page that wants them comes with what there is. */
export function waitedFor(urls: readonly string[]): void {
  for (const url of urls) if (!ready.has(url)) ready.set(url, null);
}

/** Whether these pictures are ready, or have been waited for long enough. Asked again with others, it begins again. */
export function useReady(urls: readonly string[], ms = PATIENCE_MS): boolean {
  const key = urls.join(" ");
  const [enough, setEnough] = useState<string | null>(null);
  const is = enough === key || typeof Image === "undefined" || pageHeld() || urls.every((u) => ready.has(u));
  useEffect(() => {
    if (is) return;
    let live = true;
    const go = () => {
      if (live) setEnough(key);
    };
    const patience = setTimeout(go, ms);
    void Promise.all(key.split(" ").map(makeReady)).then(go);
    return () => {
      live = false;
      clearTimeout(patience);
    };
  }, [key, is, ms]);
  return is;
}

/** What to show of `next`: itself once its pictures are ready, and until then what stood before it, if anything did; `before`: what stood before the first. */
export function useStanding<T>(next: T, urls: readonly string[], ms = PATIENCE_MS, before: T = next): T {
  const here = useReady(urls, ms);
  const stood = useRef(before);
  const shown = here ? next : (stood.current ?? next);
  stood.current = shown;
  return shown;
}
