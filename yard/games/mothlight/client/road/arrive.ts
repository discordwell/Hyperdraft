// The last page as it comes: over the fight's own water, with every lamp of the way alight (way-line.tsx). The light sinks
// along it to where the run ended. It was there between one frame and the next (filmed 2026-12-23).
// After a run won the picture has the page to itself first: the ferry comes in, Pip's lamp calls and hers answers, and
// then the words say so (2026-12-23).
// Nothing waits for it: every button works from the first frame, and a press anywhere has all of it stand at once.

import type { RefObject } from "react";
import { useLayoutEffect, useRef } from "react";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import { paceOf } from "../pace.ts";
import { CALLS, HERS_AT, PIPS } from "./home.ts";

/** In ms at the plain speed: when the words come, when the lamps of a run won begin, one after another, and the most they take together. */
const WORDS = 420, WAY = 900, STOP = 75, WALKED = 1700;
/** From the first to the last of the four notes that fall as a run is lost (audio/light.ts `run.lost`). */
const SINKS = { from: 300, to: 2550 } as const;

/** She is in when her lamp is lit, from `FROM` px of the picture away; the shade comes for the words, and who was beaten with them. */
const GLIDES = 4100, FROM = -640, SHADE = 700;

const each = (root: ParentNode, what: string): HTMLElement[] => [...root.querySelectorAll<HTMLElement>(what)].filter((x) => typeof x.animate === "function");

/** Has the ferry come in over the picture in `page`, her lamp dark until it answers Pip's, and what is said wait for her: every move of it, or none where the run was lost. On the sea itself (skin/scenes/end.ts) she comes in by herself, as long. */
export function sails(page: ParentNode, pace: number): readonly Animation[] {
  const [ferry] = each(page, ".ferry"), [lamp] = each(page, ".ferry-lamp");
  if (page.querySelector(".way-line[data-won]") === null) return [];
  const at = (x: HTMLElement, delay: number, duration: number, frames: Keyframe[], easing = "ease-out"): Animation => x.animate(frames, { delay: delay * pace, duration: duration * pace, easing, fill: "backwards" });
  const flares = (of: string, delay: number, ms: number): Animation[] => each(page, `[data-flare="${of}"]`).slice(0, CALLS.length).map((x, i) => at(x, delay + (of === "beacon" ? CALLS[i]! : 0), ms, [{ opacity: 0, scale: 0.4 }, { opacity: 0.85, scale: 1, offset: 0.22 }, { opacity: 0, scale: 1.3 }]));
  return [
    ...(ferry === undefined ? [] : [at(ferry, 0, GLIDES, [{ translate: `${FROM}px 0` }, { translate: "0 0" }], "cubic-bezier(0.22, 0.5, 0.36, 1)")]),
    ...(lamp === undefined ? [] : [at(lamp, HERS_AT, 420, [{ opacity: 0 }, { opacity: 1 }])]),
    ...each(page, "[data-shade], [data-late]").map((x) => at(x, HERS_AT, SHADE, [{ opacity: 0 }, { opacity: 1 }], "ease-in-out")),
    ...flares("beacon", 0, 900), ...flares("pip", PIPS, 1000), ...flares("ferry", HERS_AT, 1100),
  ];
}

/** Has the page under `root` come in, `after` ms from now, and gives what of it is still to come. */
export function arrive(root: HTMLElement, pace: number, after = 0): readonly Animation[] {
  const all: Animation[] = [];
  const goes = (x: HTMLElement, at: number, ms: number, frames: Keyframe[], easing = "ease-in-out"): void => void all.push(x.animate(frames, { delay: (after + at) * pace, duration: ms * pace, easing, fill: "backwards" }));
  each(root, "h1, h1 ~ *").forEach((x, i) => goes(x, WORDS + 170 * i, 460, [{ opacity: 0, translate: "0 14px" }, {}], "cubic-bezier(0.2, 0.8, 0.3, 1)"));
  const lamps = each(root, ".way-lamp"), won = root.querySelector(".way-line[data-won]") !== null, lights = (x: HTMLElement) => each(x, ".way-lit, .way-glow, .way-wet");
  lamps.forEach((x, i) => {
    const last = i === lamps.length - 1, along = i / Math.max(1, lamps.length - 1);
    if (won) return lights(x).forEach((l) => goes(l, WAY + Math.min(WALKED, STOP * lamps.length) * along, 380, [{ opacity: 0 }, {}]));
    // All of them burn; then the dark comes along the line, a quarter of it to each note, and is at the last with the last.
    const at = SINKS.from + (SINKS.to - SINKS.from) * along;
    lights(x).forEach((l) => goes(l, at, last ? 520 : 460, last ? [{ opacity: 1 }, { opacity: 0.35, offset: 0.3 }, { opacity: 0.95, offset: 0.55 }, { opacity: 0 }] : [{ opacity: 1 }, {}]));
    if (last) each(x, ".way-smoke, .way-out").forEach((l) => goes(l, at + 300, 500, [{ opacity: 0 }, {}]));
  });
  return all;
}

/** The last page's own part of the page, which comes in as it is first drawn. */
export function useArrival(): RefObject<HTMLDivElement | null> {
  const ref = useRef<HTMLDivElement>(null), pace = paceOf(useStore().getSnapshot());
  useLayoutEffect(() => {
    const root = ref.current;
    if (root === null || pace === 0) return;
    const ferry = sails(root.closest('[data-region="ending"]') ?? root, pace), all = [...ferry, ...arrive(root, pace, ferry.length === 0 ? 0 : HERS_AT - WORDS + 100)], stand = (): void => { for (const a of all) a.finish(); };
    window.addEventListener("pointerdown", stand, { once: true, capture: true });
    return () => window.removeEventListener("pointerdown", stand, { capture: true });
  }, []);
  return ref;
}
