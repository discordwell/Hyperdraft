// The last page as it comes: over the fight's own water, its words first, then the way walked again from the first stop
// to where it ended, and the deck laid out under it. It was there between one frame and the next (filmed 2026-12-23).
// After a run won the picture has the page to itself first: the ferry comes in, Pip's lamp calls and hers answers, and
// then the words say so (2026-12-23).
// Nothing waits for it: every button works from the first frame, and a press anywhere has all of it stand at once.

import type { RefObject } from "react";
import { useLayoutEffect, useRef } from "react";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import { paceOf } from "../pace.ts";

/** In ms at the plain speed: when the words, the way and the deck begin, a stop of the way, the most the way takes, and one card after another. */
const WORDS = 420, WAY = 900, STOP = 75, WALKED = 1700, DECK = 1150, CARD = 45;

/** As the sound of a run won has it (audio/light.ts `run.won`, that begins a moment after the page): when each beacon calls, then Pip's lamp, and when hers answers. */
const CALLS = [250, 1450, 2650], PIPS = 3300, HERS = 3950;
/** She is in when her lamp is lit, from `FROM` px of the picture away; the shade comes for the words, and who was beaten with them. */
const GLIDES = 4100, FROM = -640, SHADE = 700;

const each = (root: ParentNode, what: string): HTMLElement[] => [...root.querySelectorAll<HTMLElement>(what)].filter((x) => typeof x.animate === "function");

/** Has the ferry come in over the picture in `page`, her lamp dark until it answers Pip's: every move of it, or none where there is no ferry. */
export function sails(page: ParentNode, pace: number): readonly Animation[] {
  const [ferry] = each(page, ".ferry"), [lamp] = each(page, ".ferry-lamp");
  if (ferry === undefined) return [];
  const at = (x: HTMLElement, delay: number, duration: number, frames: Keyframe[], easing = "ease-out"): Animation => x.animate(frames, { delay: delay * pace, duration: duration * pace, easing, fill: "backwards" });
  const flares = (of: string, delay: number, ms: number): Animation[] => each(page, `[data-flare="${of}"]`).slice(0, CALLS.length).map((x, i) => at(x, delay + (of === "beacon" ? CALLS[i]! : 0), ms, [{ opacity: 0, scale: 0.4 }, { opacity: 0.85, scale: 1, offset: 0.22 }, { opacity: 0, scale: 1.3 }]));
  return [
    at(ferry, 0, GLIDES, [{ translate: `${FROM}px 0` }, { translate: "0 0" }], "cubic-bezier(0.22, 0.5, 0.36, 1)"),
    ...(lamp === undefined ? [] : [at(lamp, HERS, 420, [{ opacity: 0 }, { opacity: 1 }])]),
    ...each(page, "[data-shade], [data-late]").map((x) => at(x, HERS, SHADE, [{ opacity: 0 }, { opacity: 1 }], "ease-in-out")),
    ...flares("beacon", 0, 900), ...flares("pip", PIPS, 1000), ...flares("ferry", HERS, 1100),
  ];
}

/** Has the page under `root` come in, `after` ms from now, and gives what of it is still to come. `mark` is what stands for a stop of the way, `card` for a card of the deck. */
export function arrive(root: HTMLElement, pace: number, mark: string, card: string, after = 0): readonly Animation[] {
  const all: Animation[] = [];
  const comes = (x: HTMLElement, at: number, from: Keyframe, ms: number, easing = "cubic-bezier(0.2, 0.8, 0.3, 1)"): void => {
    all.push(x.animate([{ opacity: 0, ...from }, {}], { delay: (after + at) * pace, duration: ms * pace, easing, fill: "backwards" }));
  };
  each(root, "h1, h1 ~ *").forEach((x, i) => comes(x, WORDS + 170 * i, { translate: "0 14px" }, 460));
  const stops = each(root, mark), walked = Math.min(WALKED, STOP * stops.length), line = root.querySelector('[data-region="way"] > svg'), end = stops.at(-1);
  // The line comes as far as the stop that comes with it: it is drawn on a ground as wide as the page.
  const beyond = line === null || end === undefined ? 0 : Math.max(0, 100 * (1 - (end.offsetLeft + end.offsetWidth / 2) / Math.max(1, line.clientWidth)));
  if (line !== null && typeof line.animate === "function") all.push(line.animate([{ clipPath: "inset(-20% 100% -20% 0)" }, { clipPath: `inset(-20% ${beyond}% -20% 0)` }], { delay: (after + WAY) * pace, duration: walked * pace, easing: "linear", fill: "backwards" }));
  stops.forEach((x, i) => {
    const last = i === stops.length - 1, at = WAY + (walked * i) / Math.max(1, stops.length - 1);
    comes(x, last ? at + 140 : at, { scale: last ? 2.6 : 0.2 }, last ? 340 : 300, last ? "cubic-bezier(0.5, 0, 0.9, 0.5)" : "cubic-bezier(0.3, 1.7, 0.5, 1)");
  });
  each(root, card).forEach((x, i) => comes(x, DECK + CARD * i, { translate: "0 26px" }, 380));
  return all;
}

/** The last page's own part of the page, which comes in as it is first drawn. */
export function useArrival(mark: string, card: string): RefObject<HTMLDivElement | null> {
  const ref = useRef<HTMLDivElement>(null), pace = paceOf(useStore().getSnapshot());
  useLayoutEffect(() => {
    const root = ref.current;
    if (root === null || pace === 0) return;
    const ferry = sails(root.closest('[data-region="ending"]') ?? root, pace), all = [...ferry, ...arrive(root, pace, mark, card, ferry.length === 0 ? 0 : HERS - WORDS + 100)], stand = (): void => { for (const a of all) a.finish(); };
    window.addEventListener("pointerdown", stand, { once: true, capture: true });
    return () => window.removeEventListener("pointerdown", stand, { capture: true });
  }, []);
  return ref;
}
