import { ART } from "../shape.tsx";
import type { End, Move } from "../turns.ts";
import { ENDS, moveOf } from "../turns.ts";

// What the two pages do as one becomes the next (turns.ts), on the names the shell gives both ends on the root while a page
// turns (docs/yard/shell/turns.md). The page he leaves (`old`) is a picture over the page he comes to (`new`), which is live
// and moves by nothing but what costs no drawing. Between the two is the dark of a room with its lights off.
const DARK = "#07120f";
const MOVES: Readonly<Record<Move, { readonly ease: string; readonly old: string; readonly new: string }>> = {
  // The two pages side by side, and the view goes from one to the other: slow, very fast, slow, and a hair too far.
  swing: {
    ease: "linear",
    old: "0% { transform: none; filter: none; animation-timing-function: cubic-bezier(.6, 0, 1, .7); } 50% { transform: translateX(-62%); filter: blur(7px); animation-timing-function: linear; } 72%, 100% { transform: translateX(-101%); }",
    new: "0% { translate: 100vw 0; animation-timing-function: cubic-bezier(.6, 0, 1, .7); } 50% { translate: 38vw 0; animation-timing-function: linear; } 72% { translate: -1.2vw 0; animation-timing-function: ease-out; } 100% { translate: 0 0; }",
  },
  back: {
    ease: "linear",
    old: "0% { transform: none; filter: none; animation-timing-function: cubic-bezier(.6, 0, 1, .7); } 50% { transform: translateX(62%); filter: blur(7px); animation-timing-function: linear; } 72%, 100% { transform: translateX(101%); }",
    new: "0% { translate: -100vw 0; animation-timing-function: cubic-bezier(.6, 0, 1, .7); } 50% { translate: -38vw 0; animation-timing-function: linear; } 72% { translate: 1.2vw 0; animation-timing-function: ease-out; } 100% { translate: 0 0; }",
  },
  // Its two leaves meet in the middle over the old page and part over the new.
  shutter: {
    ease: "linear",
    old: "0% { clip-path: inset(0); animation-timing-function: ease-in; } 40%, 100% { clip-path: inset(50% 0); }",
    new: "0%, 44% { clip-path: inset(50% 0); animation-timing-function: cubic-bezier(.2, .8, .3, 1); } 100% { clip-path: inset(0); }",
  },
  // They go down once over the page he leaves and come up once on the next (2026-12-23, as asked: a light that comes on
  // between two darks stays for 120 ms at the least, or it does not come on). They stuttered, dark, on for 40 ms, dim and
  // on, and on film that one bright frame was read as a fault of the page.
  lights: {
    ease: "linear",
    old: "0% { opacity: 1; animation-timing-function: ease-in; } 40%, 100% { opacity: 0; }",
    new: "0%, 40% { opacity: 0; animation-timing-function: ease-out; } 100% { opacity: 1; }",
  },
  // The same picture on both: what was over it goes, and what comes over it comes.
  freezes: {
    ease: "ease-out",
    old: "0% { opacity: 1; } 100% { opacity: 0; }",
    new: "0%, 100% { opacity: 1; }",
  },
  // The old page goes dark, and the page he comes to is seen through the lens as it opens.
  opens: {
    ease: "linear",
    old: "0% { opacity: 1; } 30%, 100% { opacity: 0; }",
    new: "0%, 22% { clip-path: circle(0% at 50% 46%); animation-timing-function: cubic-bezier(.3, 0, .2, 1); } 100% { clip-path: circle(76% at 50% 46%); }",
  },
  // It tips out of his hand and goes down past the foot of the page; the one under it jumps as it lands.
  falls: {
    ease: "linear",
    old: "0% { transform: none; animation-timing-function: ease-out; } 20% { transform: translateY(-1%) rotate(-2.5deg); animation-timing-function: cubic-bezier(.5, 0, 1, .6); } 64%, 100% { transform: translateY(128%) rotate(-16deg); }",
    new: "0%, 63% { translate: 0 0; } 70% { translate: 0 1.6vh; } 80% { translate: 0 -.7vh; } 90% { translate: 0 .3vh; } 100% { translate: 0 0; }",
  },
  shuts: {
    ease: "linear",
    old: "0% { clip-path: circle(76% at 50% 46%); animation-timing-function: cubic-bezier(.5, 0, .8, .4); } 58%, 100% { clip-path: circle(0% at 50% 46%); }",
    new: "0%, 58% { opacity: 0; } 100% { opacity: 1; }",
  },
  // From its foot up. The two sheets are of two heights: faded one into the other, every word on them stood there twice.
  leaf: {
    ease: "cubic-bezier(.3, 0, .3, 1)",
    old: "from { clip-path: inset(0 0 4% 0); } to { clip-path: inset(0 0 100% 0); }",
    new: "from { translate: none; } to { translate: none; }",
  },
};

/** The most cards a won fight's page lays in its row that come in by themselves. */
const GIFTS = 6;

/**
 * The cards a fight gave come up from under the window's foot, one after the other, whole from their first frame and in
 * front of the picture that goes, and the last is at rest as the turn ends (2026-12-23, as asked). They faded in where
 * they lay, and the thing in its cage was seen through them. Each has a name of its own on the page that comes only, so
 * the browser lays it over the picture; it is told by how many there are, which the pictures do not inherit.
 */
function giftsCss(root: string): readonly string[] {
  const each = 0.58;
  const all = Array.from({ length: GIFTS }, (_, i) => i + 1).flatMap((of) => Array.from({ length: of }, (_, i) => ({ of, nth: i + 1, name: `beast-gift-${of}-${i + 1}` })));
  return [
    "@keyframes beast-gift { from { transform: translateY(100vh); } to { transform: none; } }",
    ...all.map((x) => `${root} [data-zone="reward"] > :nth-child(${x.nth}):nth-last-child(${x.of - x.nth + 1}) { view-transition-name: ${x.name}; }`),
    ...all.map((x) => `::view-transition-new(${x.name}) { animation: beast-gift calc(var(--turn-ms) * ${each}) cubic-bezier(.2, .8, .3, 1) calc(var(--turn-ms) * ${x.of === 1 ? 0 : (((1 - each) * (x.nth - 1)) / (x.of - 1)).toFixed(3)}) both; mix-blend-mode: normal; }`),
  ];
}

/** The turns as the page's style: each two ends with a move of their own, by that move. */
export function turnsCss(): string {
  const frames = Object.entries(MOVES).map(([m, x]) => `@keyframes beast-${m}-old { ${x.old} } @keyframes beast-${m}-new { ${x.new} }`);
  const at = new Map<Move, string[]>();
  const ends = Object.keys(ENDS) as End[];
  const named = (which: "from" | "to", e: End): string => {
    const all = ENDS[e].map((is) => `[data-turn-${which}${is}]`);
    return all.length === 1 ? all[0]! : `:is(${all.join(", ")})`;
  };
  for (const from of ends)
    for (const to of ends)
      // A run's bad end is told by its picture.
      for (const lost of to === "ending" ? [false, true] : [false]) {
        const m = moveOf(from, to, lost);
        if (m !== null) at.set(m, [...(at.get(m) ?? []), `${named("from", from)}${named("to", to)}${to !== "ending" ? "" : lost ? `:has([data-art="${ART.lost}"])` : `:not(:has([data-art="${ART.lost}"]))`}`]);
      }
  const dressed = [...at].map(([m, pages]) => {
    const root = `html:is(${pages.join(", ")})`, by = (p: "old" | "new"): string => `beast-${m}-${p} var(--turn-ms) ${MOVES[m].ease} both`;
    return `${root}::view-transition-old(root) { animation: ${by("old")}; mix-blend-mode: normal; }\n${root} [data-region="app"] { animation: ${by("new")}; }\n${root} body { background: ${DARK}; }${m === "freezes" ? `\n${giftsCss(root).join("\n")}` : ""}`;
  });
  return [...frames, ...dressed].join("\n");
}

/** Lays the turns' sheet in the page, once. */
export function wearTurns(doc: Document): void {
  if (doc.getElementById("beast-turns") !== null) return;
  const el = doc.createElement("style");
  el.id = "beast-turns";
  el.textContent = turnsCss();
  doc.head.appendChild(el);
}
