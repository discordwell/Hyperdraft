import { PAGE_KINDS } from "../../../../packages/shell/src/page.ts";
import { ART } from "../shape.tsx";
import type { Move } from "../turns.ts";
import { moveOf } from "../turns.ts";

// What the two pages do as one becomes the next (turns.ts). The shell lays the page he leaves over the one he comes to and
// says which two they are on the root (`data-turn-from`, `data-turn-to`). A turn lasts as long as the shell is told: no
// rule here gives a time, so a faster setting makes every one of them shorter and drops none.

/** What the page he leaves (`old`) and the page he comes to (`new`) do in each move, and which of them is on top. */
const MOVES: Readonly<Record<Move, { readonly top: "old" | "new"; readonly ease: string; readonly old: string; readonly new: string }>> = {
  // The two pages side by side, and the view goes from one to the other: slow, very fast, slow, and a hair too far.
  swing: {
    top: "new", ease: "linear",
    old: "0% { transform: none; filter: none; animation-timing-function: cubic-bezier(.6, 0, 1, .7); } 50% { transform: translateX(-62%); filter: blur(7px); animation-timing-function: linear; } 72%, 100% { transform: translateX(-101%); }",
    new: "0% { transform: translateX(100%); filter: none; animation-timing-function: cubic-bezier(.6, 0, 1, .7); } 50% { transform: translateX(38%); filter: blur(7px); animation-timing-function: linear; } 72% { transform: translateX(-1.2%); filter: blur(1px); animation-timing-function: ease-out; } 100% { transform: none; filter: none; }",
  },
  back: {
    top: "new", ease: "linear",
    old: "0% { transform: none; filter: none; animation-timing-function: cubic-bezier(.6, 0, 1, .7); } 50% { transform: translateX(62%); filter: blur(7px); animation-timing-function: linear; } 72%, 100% { transform: translateX(101%); }",
    new: "0% { transform: translateX(-100%); filter: none; animation-timing-function: cubic-bezier(.6, 0, 1, .7); } 50% { transform: translateX(-38%); filter: blur(7px); animation-timing-function: linear; } 72% { transform: translateX(1.2%); filter: blur(1px); animation-timing-function: ease-out; } 100% { transform: none; filter: none; }",
  },
  // Its two leaves meet in the middle over the old page and part over the new.
  shutter: {
    top: "new", ease: "linear",
    old: "0% { clip-path: inset(0); animation-timing-function: ease-in; } 40%, 100% { clip-path: inset(50% 0); }",
    new: "0%, 44% { clip-path: inset(50% 0); animation-timing-function: cubic-bezier(.2, .8, .3, 1); } 100% { clip-path: inset(0); }",
  },
  // Dark, on, one dip, on: the strip lights of the room he shut them in.
  lights: {
    top: "new", ease: "linear",
    old: "0%, 100% { opacity: 0; }",
    new: "0%, 22% { filter: brightness(.14); } 24% { filter: brightness(1.2); } 40%, 50% { filter: brightness(.5); } 54% { filter: brightness(1.15); } 100% { filter: brightness(1); }",
  },
  // The page he comes to is seen through the lens as it opens.
  opens: {
    top: "new", ease: "cubic-bezier(.3, 0, .2, 1)",
    old: "0% { filter: none; } 60%, 100% { filter: brightness(.3); }",
    new: "0% { clip-path: circle(0% at 50% 46%); } 100% { clip-path: circle(76% at 50% 46%); }",
  },
  // It tips out of his hand and goes down past the foot of the page; the one under it jumps as it lands.
  falls: {
    top: "old", ease: "linear",
    old: "0% { transform: none; animation-timing-function: ease-out; } 20% { transform: translateY(-1%) rotate(-2.5deg); animation-timing-function: cubic-bezier(.5, 0, 1, .6); } 64%, 100% { transform: translateY(128%) rotate(-16deg); }",
    new: "0%, 63% { transform: none; } 70% { transform: translateY(1.6%); } 80% { transform: translateY(-.7%); } 90% { transform: translateY(.3%); } 100% { transform: none; }",
  },
  shuts: {
    top: "old", ease: "linear",
    old: "0% { clip-path: circle(76% at 50% 46%); animation-timing-function: cubic-bezier(.5, 0, .8, .4); } 58%, 100% { clip-path: circle(0% at 50% 46%); }",
    new: "0%, 58% { opacity: 0; } 100% { opacity: 1; }",
  },
};

/** The turns as the page's style: what stands on both pages stays where it is, and each pair of pages has its move. */
export function turnsCss(): string {
  const frames = Object.entries(MOVES).map(([m, x]) => `@keyframes beast-${m}-old { ${x.old} } @keyframes beast-${m}-new { ${x.new} }`);
  const dress = (at: string, m: Move): string => {
    const x = MOVES[m], part = (p: "old" | "new"): string => `${at}::view-transition-${p}(root) { animation-name: beast-${m}-${p}; animation-timing-function: ${x.ease}; animation-fill-mode: both; mix-blend-mode: normal; z-index: ${x.top === p ? 1 : 0}; }`;
    return part("old") + part("new");
  };
  // Every pair of pages with a move, by its move; the run's bad end is told by its picture.
  const at = new Map<Move, string[]>();
  for (const from of PAGE_KINDS)
    for (const to of PAGE_KINDS)
      for (const lost of [false, true]) {
        const m = moveOf(from, to, lost);
        if (m === null || (lost && m === moveOf(from, to))) continue;
        at.set(m, [...(at.get(m) ?? []), `[data-turn-from="${from}"][data-turn-to="${to}"]${lost ? `:has([data-art="${ART.lost}"])` : ""}`]);
      }
  const dressed = [...at].map(([m, pages]) => dress(`html:is(${pages.join(", ")})`, m));
  return `html[data-turn-to]::view-transition { background: var(--stage-dark); pointer-events: none; }
[data-region="run-bar"] { view-transition-name: run-bar; }
html[data-turn-to]::view-transition-group(run-bar) { z-index: 2; }
html[data-turn-to]::view-transition-old(run-bar) { animation: none; opacity: 0; }
html[data-turn-to]::view-transition-new(run-bar) { animation: none; }
@keyframes beast-bar-goes { to { opacity: 0; } }
html[data-turn-to]::view-transition-old(run-bar):only-child { animation-name: beast-bar-goes; animation-timing-function: linear; animation-duration: inherit; opacity: 1; }
${frames.join("\n")}
${dressed.join("\n")}`;
}
