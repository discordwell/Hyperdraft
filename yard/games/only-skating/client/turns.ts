// How one page gives way to the next (packages/shell/src/app/turn.ts keeps the picture of the page that goes over the page
// that comes, which is live). She rides past the pages: what is over goes off to the left and what comes rides in from the
// right, and going back runs the other way. Each turn's time is here and its look; the times are ms at Normal.

import type { GameClient } from "../../../packages/shell/src/game.ts";
import { CURVE } from "./pace.ts";
import type { Shape } from "./shape.tsx";

/** Some of a turn's own time, so that a faster setting makes all of it shorter. */
const part = (ms: number, of: number): string => `calc(var(--turn-ms) * ${(ms / of).toFixed(4)})`;
const turning = (from: string, to: string): string => `html[data-turn-from="${from}"][data-turn-to="${to}"]`;

/** From the title to the new-run page and back: her name goes to its other place, the old words leave to the left, and the new ones ride in after them. */
const WORDS_MS = 340;
const words = (from: string, to: string, went: string, comes: string, each: string): string => {
  const at = turning(from, to);
  return `
${at} [data-sprayed] { view-transition-name: skate-name; }
${at} [data-region="${went}"] { view-transition-name: skate-words; }
${at}::view-transition-old(root) { animation: none; opacity: 0; }
${at}::view-transition-group(skate-name) { animation-duration: ${part(200, WORDS_MS)}; animation-timing-function: ${CURVE.ride}; }
${at}::view-transition-old(skate-name) { animation: none; opacity: 0; }
${at}::view-transition-new(skate-name) { animation: none; width: 100%; height: 100%; }
${at}::view-transition-old(skate-words) { animation: skate-leaves ${part(120, WORDS_MS)} ${CURVE.ride} both; }
${at} [data-region="${comes}"] ${each} { animation: skate-rides-in ${part(160, WORDS_MS)} ${CURVE.ride} both; }
${[2, 3, 4, 5, 6].map((n) => `${at} [data-region="${comes}"] ${each}:nth-child(${n}) { animation-delay: ${part(35 * (n - 1), WORDS_MS)}; }`).join("\n")}`;
};

/** She has ridden out to the right, and the first picture comes from behind her: the page that goes is taken off from its left. */
const BEHIND_MS = 240;
const behindHer = ["intro", "fight", "run"].map((to) => `${turning("newRun", to)}::view-transition-old(root)`).join(", ");

export const TURNS = `
@keyframes skate-leaves { to { opacity: 0; translate: -72px 0; } }
@keyframes skate-rides-in { from { opacity: 0; translate: -48px 0; } }
@keyframes skate-behind-her { from { mask-position: 100% 0; } to { mask-position: 0 0; } }
${behindHer} { mask: linear-gradient(to right, transparent 45%, black 55%) 0 0 / 220% 100% no-repeat; animation: skate-behind-her var(--turn-ms) linear both; }
[data-leaves] > * { transition: translate var(--short) var(--ride-ease), opacity var(--short) linear; translate: -72px 0; opacity: 0; }
${words("title", "newRun", "title", "new-run", "> *")}
${words("newRun", "title", "new-run", "title", ":is(p, button)")}
`;

export const turn: NonNullable<Exclude<GameClient<Shape>["turn"], false>> = (from, to) => {
  if ((from === "title" && to === "newRun") || (from === "newRun" && to === "title")) return { ms: WORDS_MS };
  if (from === "newRun") return { ms: BEHIND_MS };
  return undefined;
};
