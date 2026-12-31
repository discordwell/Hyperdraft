// What the game opens with, once, as its page is loaded. The owner, 2026-12-31 (BRIEF 5.268): "it should open with the "In the grim
// darkness of the far future, there is" (with the aquila) and then the title screen with "only skating" spraypainted", and "the
// words show up and then they fade out, reasonably quickly, then it's the title screen. only happens when you reload the game".
//
// It is a sheet of black over the title, moved by the page's own style alone, so it stands with the first page, before the script has
// come; the shell has what moves go on where it was as the script's title takes over (app/early.ts `goOnMoving`). A press or a key
// ends it once the script is there; until then it takes the presses and ends by itself. Then the can writes the name (sprayed.tsx), pull by pull.

import { useEffect, useState } from "react";
import { EAGLE, WORDS } from "./opening-drawn.ts";
import { SPRAY_MS } from "./sprayed.tsx";

/** Ms from the page's coming: the words are there, begin to go, are gone; the black is gone; the can begins; the name is written. */
const COME = 600, GO = 2050, GONE = 2450, LIFTED = 2800, SPRAYS = 2650, ALL = SPRAYS + SPRAY_MS;
const share = (ms: number, of: number): string => `${((ms / of) * 100).toFixed(1)}%`;

const GOLD = "#d8b25a", BONE = "#e6dcc0", BLACK = "#050507";
/** Only what an address may not hold is written otherwise: with everything, it is half as long again, and it stands in the first page. */
const address = (svg: string): string => `data:image/svg+xml,${svg.replace(/[%#<>]/g, encodeURIComponent)}`;
const drawing = (it: { readonly w: number; readonly h: number; readonly is: string }, ink: string): string =>
  `width: 100%; aspect-ratio: ${it.w} / ${it.h}; background: url("${address(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${it.w} ${it.h}'><g fill='${ink}' fill-rule='evenodd'>${it.is}</g></svg>`)}") center / contain no-repeat`;

/** Its part of the skin's sheet (sheet.ts), which the title before the script has too. */
export const OPENING_SHEET = `
[data-opening] { position: absolute; inset: 0; z-index: 9; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 5.5%; background: ${BLACK}; box-shadow: 0 0 0 100vmax ${BLACK}; animation: skate-black ${LIFTED}ms linear both; }
[data-opening] i { flex: none; animation: skate-words ${GONE}ms ease-in-out both; }
[data-opening] i:first-of-type { max-width: 46%; ${drawing(EAGLE, GOLD)}; }
[data-opening] i:last-of-type { max-width: 56%; ${drawing(WORDS, BONE)}; }
[data-form="phone"] [data-opening] i:first-of-type { max-width: 44%; }
[data-form="phone"] [data-opening] i:last-of-type { max-width: 66%; }
@keyframes skate-black { 0%, ${share(GONE, LIFTED)} { opacity: 1; visibility: visible; } 100% { opacity: 0; visibility: hidden; } }
@keyframes skate-words { 0%, 5% { opacity: 0; } ${share(COME, GONE)}, ${share(GO, GONE)} { opacity: 1; } 100% { opacity: 0; } }
[data-opens] [data-sprayed] path { stroke-dasharray: 1.05 2; animation: skate-pull var(--for) linear calc(${SPRAYS}ms + var(--from)) both; }
@keyframes skate-pull { 0% { stroke-dashoffset: 1.05; opacity: 0; } 1% { opacity: 1; } 100% { stroke-dashoffset: 0; opacity: 1; } }
/* The page's first moment, with the title still on its way, is as black as what comes: the game's name and its line only where that takes long. */
#root > [data-loading-page][style*="fixed"] { background: ${BLACK} !important; }
#root > [data-loading-page][style*="fixed"] > span { animation: skate-late 1200ms step-end both; }
/* The line that says the game is on its way waits until the words are gone. */
body:has([data-opens]) [data-loading] { animation: skate-late ${LIFTED}ms step-end both; }
@keyframes skate-late { 0% { opacity: 0; } 100% { opacity: 1; } }
/* The page came for a run asked for on the one before it: the title as it stands. */
[data-early]:has([data-kept-press]) [data-opening] { display: none; }
[data-early]:has([data-kept-press]) [data-sprayed] path { animation: none; stroke-dasharray: none; }
/* Where nothing moves, the words stand their time and are gone at once. */
[data-early-still] :is([data-opening], [data-opening] i, [data-opens] [data-sprayed] path) { animation-timing-function: step-end; }`;

/** The title has been left since the page was loaded, or this was seen to its end: it is not seen again. */
let seen = false;
/** Whether the page opens with it now. `still`: nothing moves here, or the page is held for a picture. The title before the script is drawn where there is no document, and always has it. */
export function useOpens(still: boolean): readonly [opens: boolean, end: () => void] {
  const [opens, setOpens] = useState(() => (typeof document === "undefined" || (!seen && !still)));
  useEffect(() => {
    if (!opens) return void (seen = true);
    const end = (): void => { seen = true; setOpens(false); };
    const timer = setTimeout(end, ALL + 200), keys = new AbortController();
    addEventListener("keydown", end, { signal: keys.signal, capture: true });
    return () => { seen = true; clearTimeout(timer); keys.abort(); };
  }, [opens]);
  return [opens, () => setOpens(false)];
}

export function Opening(props: { readonly onEnd: () => void }) {
  return (
    <div data-opening="" aria-hidden="true" onPointerDown={props.onEnd}>
      <i />
      <i />
    </div>
  );
}
