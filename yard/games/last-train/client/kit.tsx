// The game's kit: what a player presses, pays and is told, in one hand on every page (the letters: letters.ts). A thing
// to press, a price and a count are cut at the letters' own lean, 11 degrees, with plum round them and under them; what
// is read (a card, a plate, a speech, a fitting with its sentence) stands upright.
//
// - lemon is what can be done now: the way on, a price that can be paid; bone is a choice; deep plum is the way back,
//   and with dim words what is not to be had;
// - the lower right corner moves on, the lower left goes back.
//
// Every plain button of the shell's takes the shape by itself: `KIT_CSS` is the skin's (skin.tsx `css`), so it stands
// from the page's first frame. A button that gives itself a ground or a border in its own style or has a class, or that
// holds a card, is left as it draws itself. To say what one does: `{...press("next")}`, or `attrs={press("next")}` where
// the shell's button takes them so; its size is its type's (`style={{ fontSize, width, height }}`).

import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { WORDS_HEAVY } from "./letters.ts";

/** What a button does: moves on, is one of several, goes back. */
export type Press = "next" | "choice" | "back";

/** What a button does, as the attribute its look is read from. One without it is a choice. */
export const press = (as: Press): { readonly "data-press": Press } => ({ "data-press": as });

/** A thing to press that is lettered on what is painted, with no ground of its own: `lit` is the first of them, what can be done now. Its room is all pressed. */
export const lettered = (style: CSSProperties, lit = false) => ({ "data-lettered": lit ? "lit" : "", style: { background: "none", ...style } }) as const;

type Span = Omit<HTMLAttributes<HTMLSpanElement>, "children">;

/** A small leaning tag: what is asked or said of the thing it stands at. `can` false: deep plum and dim, for what is not to be had now. */
export function Tag({ can = true, children, ...rest }: Span & { readonly can?: boolean; readonly children: ReactNode }) {
  return (
    <span {...rest} data-tag={can ? "can" : "not"} className="display">
      <span>{children}</span>
    </span>
  );
}

const GOLD: CSSProperties = { width: ".85em", height: ".85em" };

/** A price: lemon while it can be paid. What it is said of and its tooltip come with `rest`. */
export function PriceTag({ n, ...rest }: Span & { readonly n: number; readonly can: boolean }) {
  return (
    <Tag {...rest}>
      <Glyph name="gold" style={GOLD} />
      {n}
    </Tag>
  );
}

/** How many of one there are: "×4", at the corner of the thing. Nothing for a single one. */
export function Count({ n, ...rest }: Span & { readonly n: number }) {
  return n < 2 ? null : (
    <span {...rest} data-count={n} className="display">
      <span>×{n}</span>
    </span>
  );
}

/** A title's words over the land: the paper's ink, with the night's round it. */
export const OVER: CSSProperties = { color: "var(--paper)", textShadow: "0 1px 0 var(--game-ink-plum-deep), 0 0 4px var(--game-ink-plum-deep), 0 0 10px var(--game-ink-plum-deep)" };

/**
 * Letters straight on a painting, with the logo's plum round them: a page's title, or a line of the story as it is
 * written (`own`: no capitals). `px`: how tall the type is; the words wrap where their box ends.
 */
export function CutTitle(props: { readonly children: ReactNode; readonly px: number; readonly as?: "h1" | "h2" | "p" | "span"; readonly own?: boolean; readonly style?: CSSProperties }) {
  const As = props.as ?? "h2";
  const cut = `lt-cut-${Math.round(props.px * 10)}`;
  return (
    <>
      <As data-cut={props.own === true ? "own" : ""} className="display" style={{ fontSize: props.px, textShadow: "none", filter: `url(#${cut})`, ...props.style }}>
        {props.children}
      </As>
      <CutEdge id={cut} px={props.px} />
    </>
  );
}

/**
 * One edge round all of a title's letters, and under them: their own shape drawn down, spread, and cut off where it has
 * thinned to a line `round` from them. Regression (a look at a won run's page, 2026-12-23): copies of the letters laid
 * round them as shadows each stood on a whole pixel, and their edges together were ragged.
 */
function CutEdge(props: { readonly id: string; readonly px: number }) {
  const round = Math.max(2.5, props.px * 0.1);
  const under = Math.max(2, props.px * 0.085);
  // A straight edge spread by as much as the line stands from it is thinned there to 0.159, and thins on by 0.242 / round a px.
  const slope = round / 0.242;
  const steps = [1, 2, 3, 4];
  return (
    <svg aria-hidden="true" width={0} height={0} style={{ position: "absolute" }}>
      <filter id={props.id} x="-15%" y="-35%" width="130%" height="180%" colorInterpolationFilters="sRGB">
        {steps.map((n) => (
          <feOffset key={n} in="SourceAlpha" dy={(under * n) / steps.length} result={`down${n}`} />
        ))}
        <feMerge>
          <feMergeNode in="SourceAlpha" />
          {steps.map((n) => (
            <feMergeNode key={n} in={`down${n}`} />
          ))}
        </feMerge>
        <feGaussianBlur stdDeviation={round} />
        <feComponentTransfer result="edge">
          <feFuncA type="linear" slope={slope} intercept={0.5 - 0.159 * slope} />
        </feComponentTransfer>
        <feFlood style={{ floodColor: DEEP }} />
        <feComposite operator="in" in2="edge" />
        <feMerge>
          <feMergeNode />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </svg>
  );
}

/**
 * Somebody speaks: a deep plum plate with a corner of it drawn out toward the mouth. `mouth`: on which side of the plate
 * it is, how far along that side the corner stands (px from the plate's left, or its top), and toward which end of itself it points.
 * None: it is told, and nobody says it.
 */
export function Say(props: { readonly children: ReactNode; readonly mouth?: { readonly side: "above" | "below" | "left" | "right"; readonly at: number; readonly toward?: "left" | "right" }; readonly style?: CSSProperties }) {
  const { side = "", at = 0, toward = "left" } = props.mouth ?? {};
  return (
    <div data-say={side} data-toward={toward} style={{ ...({ "--mouth": `${at}px` } as CSSProperties), ...props.style }}>
      {props.children}
    </div>
  );
}

// ---- how they look --------------------------------------------------------------------------------------------------

const ink = (name: string): string => `var(--game-ink-${name})`;
const [PLUM, DEEP, BONE, DIM, LEMON, WHITE] = ["plum", "plum-deep", "bone", "bone-dim", "lemon", "white"].map(ink) as [string, string, string, string, string, string];

/** The lean of the cut letters, and of every edge cut to go with them. */
export const LEAN = -11;

/** A plain button: none that draws itself, by a ground, a border or a class of its own or a card in it. */
const PLAIN = `button:where(:not([class], [style*="background"], [style*="border:"], [style*="border-style"], :has([data-card])))`;
/** What a button of the shell's own does, by its name, where the page does not say it. */
const named = (names: readonly string[]): string => `:not([data-press]):is(${names.map((n) => `[data-control="${n}"]`).join(", ")})`;
/** Lemon: what moves on, and what warns; plum: the way back, and the one of several that is not the chosen one. */
const LIT = `:is([data-press="next"], [data-danger="true"], ${named(["continue", "start", "again", "intro-continue", "scene-continue"])})`;
const SHADE = `:is([data-press="back"], [role="radio"][aria-checked="false"], ${named(["back", "intro-skip"])})`;

/** The plum round cut letters: their own shape, once round and once more under it, each a touch soft, or their edges together make steps. */
const ROUND = (() => {
  const of = 16;
  const at = (i: number, down: string) => `calc(var(--round) * ${Math.cos((2 * Math.PI * i) / of).toFixed(3)}) calc(var(--round) * ${Math.sin((2 * Math.PI * i) / of).toFixed(3)}${down})`;
  const ring = Array.from({ length: of }, (_, i) => at(i, ""));
  const under = Array.from({ length: of / 2 + 1 }, (_, i) => at(i, " + var(--under)"));
  return [...ring, ...under].map((o) => `${o} .018em ${DEEP}`).join(", ");
})();

export const KIT_CSS = `
:root { --track-display: .005em; }
/* No press and no drag selects a page's words or pictures; the wiki is there to be read, and copied from.
   Regressions: a drag from the gap between two hand cards selected the page's text (T7 r1 p1, first-timer 18); a double
   click on REMOVE A CARD painted the whole page in the browser's blue (the look at the stops, 2026-12-23). */
[data-region="app"] { -webkit-user-select: none; user-select: none; }
[data-region="app"] :is(input, textarea, [contenteditable="true"], [data-region="wiki"]) { -webkit-user-select: text; user-select: text; }
/* Letters that lean and stand close want their words a little farther apart than their own space sets them. */
.display { word-spacing: .08em; }
${PLAIN} { position: relative; isolation: isolate; background: none; border-color: transparent; color: ${PLUM}; --edge: 3.5px; --under: 5px; --corner: 6px; --ground: ${BONE}; --lean: ${LEAN}deg; line-height: 1; padding: 7px 18px; word-spacing: .08em; }
${PLAIN}::before { content: ""; position: absolute; inset: 0; z-index: -1; transform: skewX(var(--lean)); background: var(--ground); border: var(--edge) solid ${DEEP}; border-radius: var(--corner); box-shadow: 0 var(--under) 0 ${DEEP}; transition: background-color 80ms ease-out, translate 80ms ease-out, box-shadow 80ms ease-out; }
${PLAIN}${LIT} { --ground: ${LEMON}; --edge: 4.5px; --under: 7px; --corner: 8px; }
${PLAIN}${SHADE} { --ground: ${DEEP}; color: ${BONE}; }
[data-form="phone"] ${PLAIN} { --edge: 2.5px; --under: 3px; --corner: 4px; padding: 7px 12px; }
[data-form="phone"] ${PLAIN}${LIT} { --edge: 3px; --under: 4px; }
/* One that holds a sentence to read (a fitting she sells) stands upright, its words in the words' own letters. */
${PLAIN}:has([data-words="rules"]) { --lean: 0deg; }
${PLAIN} [data-words="rules"] { font-family: var(--font-body); font-weight: ${WORDS_HEAVY.plain}; text-transform: none; word-spacing: normal; }
/* A word at the plate's foot, under its picture, goes with the lean: 9 px down is 1.75 across. It ran over the edge. */
${PLAIN}[data-control="undo"] > span { translate: -1.75px 0; }
/* Pointed at, it comes up toward the pointer and its ground lights. How it goes down under a press is the shell's (theme/css.ts): it stands on its own place again for it. */
@media (hover: hover) {
  ${PLAIN}:hover:not(:disabled) { outline: none; }
  ${PLAIN}:hover:not(:disabled)::before { --ground: ${WHITE}; }
  ${PLAIN}:hover:not(:disabled, :active, [data-down])::before { translate: 0 -2px; box-shadow: 0 calc(var(--under) + 2px) 0 ${DEEP}; }
  ${PLAIN}${LIT}:hover:not(:disabled)::before { --ground: color-mix(in srgb, ${LEMON} 55%, ${WHITE}); }
  ${PLAIN}${SHADE}:hover:not(:disabled)::before { --ground: ${ink("plum-light")}; }
}
/* What the shell gives a chosen, a warning and a disabled button is its own plain box. */
${PLAIN}:is([data-selected="true"], [data-danger="true"]) { background: none; border-width: var(--stroke-hair); color: ${PLUM}; outline: none; }
${PLAIN}:focus-visible { outline: none; box-shadow: none; }
${PLAIN}:focus-visible::before { outline: 3px solid var(--focus); outline-offset: 3px; }
/* Not to be had now: flat, dark, its words still read. */
${PLAIN}:disabled:disabled { opacity: 1; background: none; color: ${DIM}; --ground: ${DEEP}; }
${PLAIN}:disabled::before { box-shadow: none; opacity: .8; }
[data-lettered] { pointer-events: auto; border: 0; padding: 0; color: ${BONE}; display: flex; flex-direction: column; align-items: flex-start; justify-content: center; gap: .1em; text-align: left; white-space: nowrap; line-height: .95; word-spacing: .08em; text-shadow: 0 .035em 0 ${DEEP}; }
[data-lettered="lit"], [data-lettered]:focus-visible { color: ${LEMON}; }
@media (hover: hover) { [data-lettered]:hover { color: ${LEMON}; } [data-lettered="lit"]:hover { color: ${WHITE}; } }
[data-lettered] small { font-family: var(--font-body); font-weight: ${WORDS_HEAVY.own}; letter-spacing: normal; word-spacing: normal; text-transform: none; line-height: 1.1; color: ${BONE}; display: flex; align-items: center; gap: .7em; }
[data-lettered] small > span { display: flex; align-items: center; gap: .25em; }
/* PLAN A RUN stands on the title's own car, as RULES does (the shell's sheet has that one's rule). */
body[data-page-kind="title"]:has([data-lettered][data-control="plan"]) [data-region="page-rules"] { display: none; }
[data-tag], [data-count] { position: relative; isolation: isolate; display: inline-grid; place-items: center; line-height: 1; white-space: nowrap; color: ${PLUM}; height: 36px; padding: 0 14px; font-size: 24px; }
[data-tag] > span { display: flex; align-items: center; gap: .25em; }
[data-tag]::before, [data-count]::before { content: ""; position: absolute; inset: 0; z-index: -1; transform: skewX(${LEAN}deg); background: ${LEMON}; border: 3px solid ${DEEP}; border-radius: 5px; box-shadow: 0 3px 0 ${DEEP}; }
[data-tag="not"], [data-count] { color: ${DIM}; }
[data-tag="not"]::before, [data-count]::before { background: ${DEEP}; }
[data-count] { color: ${BONE}; height: 34px; padding: 0 9px; }
[data-count]::before { border: 0; box-shadow: none; }
[data-form="phone"] :is([data-tag], [data-count]) { height: 24px; padding: 0 8px; font-size: 15.5px; }
[data-form="phone"] [data-tag]::before { border-width: 2px; border-radius: 3px; box-shadow: 0 2px 0 ${DEEP}; }
[data-form="phone"] [data-count] { height: 19px; padding: 0 5px; font-size: 14px; }
[data-cut] { margin: 0; color: ${BONE}; line-height: 1.04; letter-spacing: .012em; --round: max(2.5px, .1em); --under: max(2px, .085em); text-shadow: ${ROUND}; }
[data-cut="own"] { text-transform: none; }
[data-say] { position: relative; box-sizing: border-box; width: max-content; background: ${DEEP}; color: ${BONE}; font-family: var(--font-body); font-size: 26px; line-height: 1.2; letter-spacing: normal; padding: 12px 18px 14px; border-radius: 6px; }
[data-say]::after { content: ""; position: absolute; left: var(--mouth); width: 26px; height: 24px; background: inherit; }
[data-say=""]::after { content: none; }
[data-say="below"]::after { top: calc(100% - 1px); clip-path: polygon(0 0, 100% 0, 0 100%); }
[data-say="below"][data-toward="right"]::after { clip-path: polygon(0 0, 100% 0, 100% 100%); }
[data-say="above"]::after { bottom: calc(100% - 1px); clip-path: polygon(0 100%, 100% 100%, 0 0); }
[data-say="above"][data-toward="right"]::after { clip-path: polygon(0 100%, 100% 100%, 100% 0); }
[data-say="left"]::after, [data-say="right"]::after { left: auto; top: calc(var(--mouth) - 12px); height: 24px; width: 24px; }
[data-say="left"]::after { right: calc(100% - 1px); clip-path: polygon(100% 0, 100% 100%, 0 50%); }
[data-say="right"]::after { left: calc(100% - 1px); clip-path: polygon(0 0, 0 100%, 100% 50%); }
/* The settings' sign on a bar: three lines as heavy as the letters beside it. */
[data-region="run-bar"] [data-control="settings"]:not(:has(*)) { font-size: 0 !important; }
[data-region="run-bar"] [data-control="settings"]:not(:has(*))::before { content: ""; display: block; width: 17px; height: 13px; margin: auto; background: repeating-linear-gradient(currentColor 0 2.6px, transparent 2.6px 5.2px); }
[data-form="phone"] [data-say] { font-size: 13.5px; padding: 6px 10px 7px; border-radius: 4px; }
[data-form="phone"] [data-say]::after { width: 14px; height: 13px; }
[data-form="phone"] :is([data-say="left"], [data-say="right"])::after { top: calc(var(--mouth) - 6.5px); width: 13px; height: 13px; }
`;
