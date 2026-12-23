// One page gives way to the next as a leaf is turned (packages/shell/src/app/turn.ts keeps a picture of the page that
// goes): it is taken by its outer edge, lifted, and goes over the spine at the left, darker the more it stands on edge,
// and its shade runs before it over the page that lies there already and takes a press. Drawers and small panels keep the
// shell's short fade; between the title and the new run nothing turns, since they are one leaf (title.tsx).

import { INK } from "../skin.tsx";

/** How long a leaf takes, ms at normal speed: from place to place, and to the end of a run and the title. */
export const LEAF_MS = 400, LAST_LEAF_MS = 620;

/** What lies over a page and is a page itself: the story, and what an event answered. */
const STORY = "over:scene", ANSWER = "over:came";
const small = (name: string): boolean => /^(drawer|over):/.test(name) && !name.startsWith(STORY) && name !== ANSWER;
const FRONT = ["title", "newRun"];

export function turn(from: string, to: string): { readonly ms: number } | null | undefined {
  // From one picture of the story to the next the leaf stays, and what is in its frame changes (scene.tsx).
  if (from.startsWith(STORY) && to.startsWith(STORY)) return null;
  if (small(from) || small(to) || (FRONT.includes(from) && FRONT.includes(to))) return undefined;
  return { ms: to === "ending" || to === "title" ? LAST_LEAF_MS : LEAF_MS };
}

/** How far off the eye is, in widths of the page: near enough that the edge comes at it, not so near that the leaf hides the page till the last. */
const EYE = 4.5, STEPS = 16, LIFT = 0.16;
/** How far over the leaf is at `t` of its time, 0 to 1: lifted by the edge, swung, so that by the half of it a third of the page that comes is in sight, and laid down. */
const over = (t: number): number => (t < LIFT ? 0.12 * Math.sin((t / LIFT) * (Math.PI / 2)) : 0.12 + 0.88 * (1 - (1 - (t - LIFT) / (1 - LIFT)) ** 1.7));
const frames = (at: (turned: number, t: number) => string): string => Array.from({ length: STEPS + 1 }, (_, i) => `${((100 * i) / STEPS).toFixed(2)}% { ${at(over(i / STEPS), i / STEPS)} }`).join(" ");
/** Where the leaf's edge then stands over the page, in hundredths of its width; at last its shade goes off the page after it. */
const edge = (turned: number): number => { const a = (turned * Math.PI) / 2; return (100 * Math.cos(a) * EYE) / (EYE - Math.sin(a)) - 18 * turned ** 12; };

const either = (is: (end: "from" | "to") => string): string => `${is("from")}, ${is("to")}`;
const NOT_SMALL = `:not(${either((end) => `[data-turn-${end}^="drawer:"]`)}, ${either((end) => `[data-turn-${end}^="over:"]:not([data-turn-${end}^="${STORY}"], [data-turn-${end}="${ANSWER}"])`)})`;
const NOT_FRONT = `:not(${FRONT.flatMap((a) => FRONT.map((b) => `[data-turn-from="${a}"][data-turn-to="${b}"]`)).join(", ")})`;
const LEAF = `html[data-turn-from]${NOT_SMALL}${NOT_FRONT}`;
/** Between the title and the new run only the words change: the ones go, and then the others are there. */
const WORDS = `html[data-turn-from="${FRONT[0]}"][data-turn-to="${FRONT[1]}"], html[data-turn-from="${FRONT[1]}"][data-turn-to="${FRONT[0]}"]`;

export const LEAF_CSS = `
@property --m-edge { syntax: "<percentage>"; inherits: false; initial-value: 110%; }
${LEAF}::view-transition-old(root) { transform-origin: 0 50%; backface-visibility: hidden; animation: m-leaf var(--turn-ms) linear both; }
${LEAF}::view-transition { background: linear-gradient(90deg, ${INK.iron}66 var(--m-edge), ${INK.iron}2e calc(var(--m-edge) + 5%), transparent calc(var(--m-edge) + 17%)); animation: m-shade var(--turn-ms) linear both; }
html:is(${WORDS})::view-transition-old(root) { animation: m-off var(--turn-ms) linear both; }
/* Not those of the page that goes: it has these names on it before its picture is taken. */
html[data-turn-from="title"] [data-region="new-run"] .m-side, html[data-turn-from="newRun"] [data-region="title"] .m-side { animation: m-is-there calc(.6 * var(--turn-ms)) calc(.4 * var(--turn-ms)) ease-out both; }
@keyframes m-off { 45%, to { opacity: 0; } } @keyframes m-is-there { from { opacity: 0; } }
@keyframes m-leaf { ${frames((turned, t) => `transform: perspective(${EYE * 100}vw) rotateY(${(-90 * turned).toFixed(2)}deg) skewY(${(-2.6 * Math.sin(Math.PI * t)).toFixed(2)}deg); filter: brightness(${(1 - 0.4 * turned ** 1.4).toFixed(3)});`)} }
@keyframes m-shade { ${frames((turned) => `--m-edge: ${edge(turned).toFixed(1)}%;`)} }
`;
