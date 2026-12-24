// The page sounds by itself where the browser lets it: one lets no page sound before a press but from whoever plays here
// often, or has just been here. Where it does not, the first press anywhere begins it (the shell's `windowPresses`).

import { quiet } from "../../../../packages/shell/src/art/coming.ts";

/** Whether a page may sound now, unasked: a context made without a press runs, or stays shut. */
async function allowed(): Promise<boolean> {
  const says = (navigator as { getAutoplayPolicy?: (what: "audiocontext") => string }).getAutoplayPolicy?.("audiocontext");
  if (says !== undefined) return says === "allowed";
  const tried = new AudioContext();
  const runs = tried.state === "running" || (await Promise.race([new Promise<boolean>((go) => tried.addEventListener("statechange", () => go(tried.state === "running"), { once: true })), new Promise<boolean>((go) => setTimeout(() => go(false), 400))]));
  void tried.close();
  return runs;
}

let asked = false;
/** Once the page has its pictures and is looked at, it begins, as if a finger had been lifted from nothing on it: the shell has no other way in. */
export function soundsByItself(): void {
  if (asked || typeof document === "undefined" || typeof AudioContext === "undefined") return;
  asked = true;
  void begins();
}

async function begins(): Promise<void> {
  await quiet();
  if (document.visibilityState === "hidden") await new Promise<void>((go) => document.addEventListener("visibilitychange", () => go(), { once: true }));
  if (await allowed().catch(() => false)) window.dispatchEvent(new Event("touchend"));
}
