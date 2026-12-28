// The sheet of the wiki's frame, the same in every game: places and sizes, and its own properties with what they are where
// a game says nothing, made of the skin's inks (theme/css.ts `skinVars`). A game's dress sets them anew on `.wk`
// (game.ts `WikiFrame.css`), and that is all most dresses are. Every class of the frame begins with `wk-`.
//
// It follows the first of two designs, which the owner has seen (2026-12-24): "yeah, solid".

import { ROOM } from "../room.ts";
import { APART } from "./bits.tsx";

const D = ROOM.desk, P = ROOM.phone, T = ROOM.tall;

/** What is set in the letters of the game's heads. */
const HEADS = ".wk-h, .wk-root h1, .wk-root h2, .wk-peek h4, .wk-shown h4, .wk-tab b, .wk-btn, .wk-switch button, .wk-chip, .wk-tag, .wk-sg b, .wk-hp, .wk-lab, .wk-foe b, .wk-nf-name b, .wk-evt b, .wk-first b, .wk-step b, .wk-stop b, .wk-wrong b, .wk-num";

/** A phone, however it is held. */
const SMALL = `:is([data-form="phone"], [data-form="tall"])`;

export const FRAME_CSS = `
.wk {
  --w-leaf: var(--ground); --w-deep: color-mix(in srgb, var(--ground) 72%, var(--shadow)); --w-raise: color-mix(in srgb, var(--paper) 11%, var(--ground)); --w-line: color-mix(in srgb, var(--paper) 32%, var(--ground));
  --w-ink: var(--paper); --w-ink-2: color-mix(in srgb, var(--paper) 76%, var(--ground));
  --w-paper: var(--tip); --w-paper-ink: var(--on-tip); --w-paper-2: color-mix(in srgb, var(--on-tip) 15%, var(--tip));
  --w-hot: var(--hot); --w-hot-ink: var(--on-hot); --w-bad: var(--hot); --w-badge: var(--hot); --w-badge-ink: var(--on-hot); --w-link: var(--focus);
  --w-veil: var(--ground); --w-veil-o: .78; --w-shade: color-mix(in srgb, var(--shadow) 62%, transparent); --w-faint: color-mix(in srgb, var(--paper) 7%, transparent);
  --w-head: var(--font-display); --w-head-weight: 400; --w-head-case: uppercase; --w-head-space: var(--track-display); --w-head-line: 1; --w-k: 1;
  --w-body: var(--font-body); --w-body-weight: 500; --w-r: 6px; --w-lean: 0deg;
  --w-common: var(--rarity-common); --w-uncommon: var(--rarity-uncommon); --w-rare: var(--rarity-rare); --w-boss: var(--rarity-special); --w-special: var(--rarity-special); --w-starter: var(--rarity-starter);
}
.wk-root { position: absolute; inset: 0; pointer-events: none; container-type: inline-size; text-align: left; color: var(--w-ink); font: var(--w-body-weight) 17px/1.35 var(--w-body); -webkit-font-smoothing: antialiased; }
/* The shelf's width: room.ts \`railOf\`. */
.wk-root { --w-rail: calc(${D.rail}px * (1 + var(--text-more, 0))); } .wk-root[data-form="phone"] { --w-rail: calc(${P.rail}px * (1 + var(--text-more, 0))); }
.wk-root.wk-grounded { background: var(--w-leaf); }
.wk-root > * { pointer-events: auto; }
.wk-root [hidden] { display: none; }
:where(.wk-root) button { font: inherit; color: inherit; letter-spacing: normal; text-transform: none; text-align: inherit; background: none; border: 0; border-radius: 0; padding: 0; min-width: 0; min-height: 0; box-shadow: none; cursor: pointer; -webkit-user-select: none; user-select: none; }
:where(.wk-root) a { color: inherit; }
:where(.wk-root) :is(h1, h2, h3, h4, p, ol, ul, dl, dd, figure, blockquote) { margin: 0; padding: 0; }
:where(.wk-root) :is(ol, ul) { list-style: none; }
:where(.wk-root) :is(b, strong) { font-weight: 700; }
.wk-root :focus-visible { outline: 3px solid var(--w-hot); outline-offset: 2px; }
.wk-root .wk-leaf:focus-visible { outline: none; }
${HEADS} { font-family: var(--w-head); font-weight: var(--w-head-weight); text-transform: var(--w-head-case); letter-spacing: var(--w-head-space); font-style: normal; }
.wk-pic { display: block; position: relative; flex: none; overflow: hidden; }
.wk-pic.wk-glyph { overflow: visible; display: grid; place-items: center; }
.wk-fig { overflow: visible; }
.wk-k { color: inherit; text-decoration: underline dotted; text-decoration-thickness: 1.5px; text-decoration-color: color-mix(in srgb, currentColor 50%, transparent); text-underline-offset: 4px; }
.wk-big { font-size: 24px; line-height: 1.35; text-wrap: pretty; }
.wk-quiet { color: var(--w-ink-2); font-size: 16px; }
.wk-prose { max-width: 880px; }
.wk-prose > p { margin: 0 0 12px; font-size: 19px; }
.wk-prose > .wk-big { font-size: 24px; }
.wk-pictured > .wk-pic { float: right; margin: 0 0 12px 28px; max-width: 46%; }
.wk-smalls { margin: 0 0 26px; }
.wk-prose .wk-smalls { margin-top: 26px; }
.wk-smalls > p { margin: 0 0 8px; font-size: 19px; }
.wk-pages { display: grid; gap: 4px; margin-top: 20px; }
@media (hover: hover) { .wk-k:hover { color: var(--w-link); text-decoration-color: currentColor; } .wk-peek .wk-k:hover, .wk-shown .wk-k:hover { color: inherit; } :where(.wk-root) button:hover:not(:disabled) { outline: none; } }

/* the shelf */
.wk-rail { position: absolute; left: 0; top: 0; bottom: 0; width: var(--w-rail); display: flex; flex-direction: column; padding: ${D.back.y}px 0 6px; background: var(--w-deep); }
.wk-back { display: block; position: relative; width: ${D.back.w}px; margin: 0 auto 6px calc((var(--w-rail) - ${D.back.w}px) / 2); text-align: center; }
.wk-hole { display: block; border-radius: 4px; box-shadow: 0 0 0 3px var(--w-paper); background: var(--w-raise); }
/* A sheet with its own ink: a dress may set the shelf's ink anew, and not the plate it would stand on. (Regression, 2026-12-24.) */
.wk-aslist .wk-hole { display: grid; place-items: center; background: var(--w-paper); color: var(--w-paper-ink); }
.wk-lab { display: block; font-size: 17px; line-height: 1; padding: 9px 0 0; }
.wk-asks { display: inline-block; margin-right: 5px; padding: 1px 5px; border-radius: 2px; background: var(--w-paper); color: var(--w-paper-ink); font-style: normal; }
.wk-tabs { flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: space-evenly; }
.wk-tab { position: relative; isolation: isolate; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; min-height: 0; padding-bottom: 3px; text-decoration: none; color: var(--w-ink-2); }
/* A dark picture stands out from the dark shelf by a thin light round it. */
.wk-tab .wk-pic { transition: transform .12s; filter: saturate(.85) brightness(.92) drop-shadow(0 0 1.5px color-mix(in srgb, var(--w-ink) 55%, transparent)); }
.wk-tab-cards .wk-pic { filter: saturate(.85) brightness(.92); }
.wk-tab .wk-glyph { color: var(--w-hot); }
.wk-tab b { font-size: var(--w-tab, 17px); line-height: 1.05; padding: 2px 0 1px; white-space: nowrap; }
.wk-tab-cards .wk-pic { border-radius: 4px; box-shadow: 0 0 0 2px var(--w-paper), 7px 5px 0 -1px var(--w-line), 7px 5px 0 1px var(--w-paper); margin: 0 7px 8px 0; }
.wk-tab.wk-on { color: var(--w-hot-ink); }
.wk-tab.wk-on::before { content: ""; position: absolute; left: 6px; right: 6px; bottom: 0; height: calc(23px + 16px * var(--text-more, 0)); background: var(--w-hot); border-radius: 4px; transform: skewX(var(--w-lean)); z-index: -1; }
/* With no picture over it a name may stand in two lines, and what marks the chosen one is as high as its row. */
.wk-tabs[data-wk-bare] .wk-tab { flex: 1; justify-content: center; padding: 0; } .wk-tabs[data-wk-bare] .wk-tab b { max-width: calc(100% - 14px); white-space: normal; text-align: center; line-height: 1.05; padding: 0; } [data-form="phone"] .wk-tabs[data-wk-bare] .wk-tab b { max-width: calc(100% - 8px); } .wk-tabs[data-wk-bare] .wk-tab.wk-on::before { top: 1px; bottom: 1px; height: auto; }
.wk-tab.wk-on .wk-pic { transform: scale(1.08) translateY(-2px); filter: none; }
@media (hover: hover) { .wk-tab:hover { color: var(--w-ink); } .wk-tab.wk-on:hover { color: var(--w-hot-ink); } .wk-tab:hover .wk-pic { transform: scale(1.08) translateY(-2px); filter: none; } .wk-back:hover .wk-hole { box-shadow: 0 0 0 4px var(--w-hot); } }

/* the line that is asked */
.wk-line { position: absolute; left: var(--w-rail); right: 0; top: 0; height: ${D.line}px; padding: 10px calc(var(--corner-w, 0px) + 24px) 0 ${D.gut}px; display: flex; align-items: center; gap: 16px; }
.wk-ask { position: relative; flex: 1; min-width: 0; max-width: 900px; height: 48px; display: flex; align-items: center; gap: 12px; padding: 0 16px; background: var(--w-paper); color: var(--w-paper-ink); border-radius: var(--w-r); cursor: text; }
.wk-ask > svg { opacity: .75; }
.wk-prev { display: grid; place-items: center; width: 44px; height: 44px; margin: 0 -10px 0 -9px; }
.wk-ask:focus-within { box-shadow: 0 0 0 3px var(--w-hot); }
.wk-q { flex: 1; min-width: 0; height: 100%; border: 0; background: none; color: inherit; font: var(--w-body-weight) 24px/1 var(--w-body); }
.wk-root .wk-q:focus-visible { outline: none; }
.wk-ghost { position: absolute; left: 53px; right: 50px; overflow: hidden; font-size: 24px; line-height: 1.2; opacity: .55; pointer-events: none; white-space: nowrap; }
.wk-qx { display: grid; place-items: center; width: 40px; height: 40px; margin-right: -10px; }
.wk-shut { margin-left: auto; display: grid; place-items: center; width: 44px; height: 44px; border-radius: 50%; background: var(--w-raise); }
.wk-sound { flex: none; padding: 0; color: inherit; } .wk-sound svg { width: 23px; height: 23px; } .wk-sound + .wk-shut { margin-left: -4px; }
.wk-leaf { position: absolute; left: var(--w-rail); right: var(--w-right, 0px); top: ${D.line}px; bottom: 0; overflow: auto; overscroll-behavior: contain; touch-action: var(--pan-y, pan-y); outline: none; padding: 10px ${D.gut}px 60px; scrollbar-color: var(--w-line) transparent; }
.wk-tray-on .wk-leaf { padding-bottom: 330px; }
@keyframes wk-in { from { opacity: 0; } }

/* the page one was on, with the light down */
.wk-table { position: absolute; z-index: 1; }
.wk-table > svg { position: absolute; inset: 0; border-radius: 10px; animation: wk-in .18s .1s both; }
.wk-veil { fill: var(--w-veil); opacity: var(--w-veil-o); }
.wk-lit { position: absolute; display: block; animation: wk-in .16s .14s both; transition: box-shadow .1s; cursor: pointer; }
.wk-root .wk-lit { border-radius: 12px; }
.wk-root .wk-lit.wk-small { border-radius: 7px; }
.wk-root .wk-lit.wk-on { box-shadow: 0 0 0 4px var(--w-hot); }
.wk-part { position: absolute; pointer-events: auto; } .wk-part ~ .wk-tag { pointer-events: auto; }
.wk-tag { position: absolute; left: 0; top: 100%; padding: 4px 10px; font-size: 17px; line-height: 1; border-radius: 4px; white-space: nowrap; background: var(--w-paper); color: var(--w-paper-ink); }
.wk-lit-foe .wk-tag { font-size: 22px; padding: 5px 12px; }
.wk-lit.wk-on .wk-tag { background: var(--w-hot); color: var(--w-hot-ink); }
.wk-some .wk-lit:not(.wk-on) .wk-tag { opacity: .6; }

/* what stands beside a thing that is pointed at */
.wk-peek { position: absolute; z-index: 70; width: max-content; max-width: 410px; max-height: calc(100% - 16px); overflow: auto; padding: 16px 18px 14px; background: var(--w-paper); color: var(--w-paper-ink); border-radius: calc(var(--w-r) + 4px); box-shadow: 0 10px 34px var(--w-shade), 0 0 0 3px var(--w-paper-ink); animation: wk-in .08s; }
:is(.wk-peek, .wk-shown) h4 { margin: 0 0 8px; font-size: calc(25px * var(--w-k)); line-height: var(--w-head-line); display: flex; align-items: center; gap: 8px; }
:is(.wk-peek, .wk-shown) h4 small { margin-left: auto; padding-left: 20px; font: 600 16px/1 var(--w-body); text-transform: none; letter-spacing: normal; opacity: .85; }
.wk-peek p { margin: 0 0 8px; text-wrap: pretty; }
.wk-peek p.wk-now { font-weight: 650; white-space: pre-line; }
.wk-go { display: inline-block; margin-top: 2px; font-weight: 700; text-underline-offset: 3px; }
.wk-peek dl dt { display: flex; align-items: center; gap: 7px; margin-top: 8px; font-weight: 700; }
.wk-peek dl dd { margin: 0 0 4px; }
.wk-pk-card { margin: 0 0 10px; }
.wk-pk-card + p.wk-now { max-width: 270px; }
.wk-pk-side { display: flex; gap: 14px; }
.wk-few { display: grid; gap: 4px; margin: 0 0 10px; }
.wk-few li { display: flex; align-items: center; gap: 10px; }
.wk-few em { flex: none; width: 44px; font: 600 16px/1 var(--w-body); opacity: .75; }
.wk-few li.wk-now em { opacity: 1; font-weight: 700; }
.wk-few span.wk-signs { display: flex; flex-wrap: wrap; align-items: center; gap: 5px; }
.wk-few .wk-signs i { margin: 0 4px; font: 600 16px/1 var(--w-body); opacity: .75; }
.wk-sg { display: inline-flex; align-items: center; gap: 4px; height: 30px; padding: 0 8px; border-radius: 5px; background: var(--w-deep); color: var(--w-ink); font-size: 18px; line-height: 1; cursor: help; }
.wk-sg b { font-size: 20px; line-height: 1; }
.wk-sg i { font-style: normal; }
.wk-sg > i { font: 500 15px/1 var(--w-body); }
.wk-sg-hurts { color: var(--w-bad); }
.wk-sg-quiet { opacity: .8; }
.wk-door { display: flex; align-items: center; gap: 12px; }
.wk-door span:last-child { font-style: italic; }
.wk-peek .wk-door { border-top: 2px solid var(--w-paper-2); padding-top: 8px; margin-top: 10px; }
.wk-say { position: absolute; z-index: 80; max-width: 330px; padding: 8px 12px; font: 600 16px/1.3 var(--w-body); background: var(--w-paper); color: var(--w-paper-ink); border-radius: var(--w-r); box-shadow: 0 4px 16px var(--w-shade); }
.wk-root > .wk-say { pointer-events: none; }

/* what was found */
.wk-found { position: absolute; z-index: 40; left: calc(var(--w-rail) + ${D.gut}px); top: ${D.line + 2}px; min-height: min(620px, calc(100% - ${D.line + 18}px)); max-height: calc(100% - ${D.line + 18}px); max-width: calc(100% - var(--w-rail) - ${2 * D.gut}px); width: 1080px; overflow: hidden; display: grid; grid-template: minmax(0, 1fr) / minmax(0, 560px) minmax(0, 1fr); background: var(--w-paper); color: var(--w-paper-ink); border-radius: calc(var(--w-r) + 4px); box-shadow: 0 16px 50px var(--w-shade); }
.wk-reasons { display: flow-root; list-style: none; margin: 0 0 12px; padding: 10px 14px; border-left: 4px solid var(--w-hot); background: var(--w-paper-2); color: var(--w-paper-ink); font-size: 19px; line-height: 1.36; } .wk-reasons li { display: flex; gap: 10px; } .wk-reasons em { flex: none; font-style: normal; font-weight: 700; }
.wk-found.wk-wide { right: ${D.gut}px; width: auto; }
.wk-hits { overflow: auto; overscroll-behavior: contain; padding: 18px 14px 14px; touch-action: var(--pan-y, pan-y); }
.wk-wide .wk-hits { columns: 2; column-gap: 18px; }
.wk-hits section { break-inside: avoid; margin-bottom: 12px; }
.wk-hits .wk-asked { column-span: all; }
.wk-hits h3 { display: flex; justify-content: space-between; margin: 0 0 4px; font: 700 16px/1.2 var(--w-body); text-transform: none; letter-spacing: normal; opacity: .75; }
/* The answer stands first and the lists after it. How high the box is is the lists' to say: it keeps its size while one goes through them. Only an event's ways may make it higher. */
.wk-shown { display: flow-root; height: 0; min-height: 100%; overflow: auto; overscroll-behavior: contain; padding: 26px 28px; border-right: 2px solid var(--w-paper-2); touch-action: var(--pan-y, pan-y); }
.wk-shown.wk-grows { height: auto; }
.wk-root .wk-shown h2 { margin: 2px 0 12px; font-size: calc(38px * var(--w-k)); }
.wk-root .wk-shown h4 { font-size: calc(38px * var(--w-k)); }
.wk-shown p { margin: 0 0 10px; font-size: 19px; }
.wk-shown .wk-answer { font-size: 25px; line-height: 1.36; text-wrap: pretty; }
.wk-shows { display: flex; align-items: flex-start; gap: 12px; width: fit-content; max-width: 100%; margin: 18px 0; }
.wk-shows > :first-child { min-width: 0; }
.wk-shows .wk-placed { width: 460px; max-width: 100%; margin: 0; }
.wk-shows .wk-scenic { width: 460px; max-width: 100%; aspect-ratio: 16 / 9; border-radius: 8px; }
.wk-shows > .wk-gl { flex: none; padding: 8px; box-sizing: content-box; border-radius: 8px; background: var(--w-deep); color: var(--w-hot); }
.wk-leads { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 22px; margin-top: 20px; }
.wk-leads .wk-go { margin: 0; }
/* What an answer leads to stays in sight at its foot, however long the answer is: SEE IT lay under the box's edge at 1728 by 934. */
[data-form="desk"] .wk-shown:not(.wk-alone) .wk-leads { position: sticky; bottom: -26px; margin: 36px 0 -26px; padding: 4px 0 26px; background: var(--w-paper); }
/* The line it stands over fades out, as far up as the bare room over it at the end: cut in the middle it was read as the last (two players by hand, 2026-12-28). */
[data-form="desk"] .wk-shown:not(.wk-alone) .wk-leads::before { content: ""; position: absolute; left: 0; right: 0; bottom: 100%; height: 36px; background: linear-gradient(transparent, var(--w-paper)); pointer-events: none; }
.wk-shown .wk-sq { border-top: 2px solid var(--w-paper-2); padding-top: 10px; margin: 10px 0 0; }
.wk-shown .wk-sq p { font-size: 17px; }
.wk-shown.wk-alone { height: auto; min-height: 0; overflow: visible; padding: 0; border: 0; }
.wk-alone .wk-sq { border-color: var(--w-line); }
.wk-stand { display: grid; place-items: center; margin-bottom: 14px; }
.wk-wtop { display: flex; align-items: center; gap: 14px; margin-bottom: 10px; }
.wk-shown .wk-wtop h2 { margin: 0; }
.wk-two { display: flex; flex-wrap: wrap; gap: 14px; }
.wk-none { padding: 24px; font-size: 20px; }
.wk-none p { margin: 6px 0 0; }
.wk-tries { column-span: all; display: flex; flex-wrap: wrap; gap: 2px 28px; padding: 8px; }
.wk-tries h3 { flex: 0 0 100%; margin-bottom: 4px; }
.wk-try { min-height: 44px; font-size: 20px; text-decoration: underline dotted; text-decoration-thickness: 1.5px; text-underline-offset: 4px; }
.wk-row { display: flex; align-items: center; gap: 12px; min-height: 58px; padding: 6px 8px; border-radius: 6px; text-decoration: none; cursor: pointer; }
.wk-row .wk-pic { border-radius: 4px; }
.wk-row b { display: block; font-weight: 700; font-size: 18px; }
.wk-apart { margin-left: 9px; font-style: normal; font-weight: 500; font-size: 16px; opacity: .85; }
.wk-row i { display: block; font-style: normal; font-size: 16px; line-height: 1.25; opacity: .88; text-wrap: pretty; }
.wk-row.wk-on { background: var(--w-hot); color: var(--w-hot-ink); }
.wk-question b { font-weight: 650; }
.wk-whole { margin-top: 6px; border-top: 2px solid var(--w-paper-2); border-radius: 0; }
.wk-pages .wk-row { background: var(--w-faint); }

/* a page */
.wk-head { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 10px 26px; margin: 4px 0 18px; }
.wk-root h1 { font-size: calc(62px * var(--w-k)); line-height: calc(.9 * var(--w-head-line)); }
.wk-head p { margin: 0 0 3px; font-size: 20px; color: var(--w-ink-2); }
.wk-root h2 { display: flex; align-items: baseline; gap: 14px; margin: 34px 0 14px; font-size: calc(36px * var(--w-k)); line-height: var(--w-head-line); }
.wk-root h2 small { font: 500 19px/1.2 var(--w-body); text-transform: none; letter-spacing: normal; color: var(--w-ink-2); }
.wk-root h2 em { margin-left: auto; font: 600 19px/1 var(--w-body); text-transform: none; letter-spacing: normal; color: var(--w-ink-2); }
.wk-root h3 { margin: 0 0 10px; font: 700 20px/1.2 var(--w-body); text-transform: none; letter-spacing: normal; }
.wk-btn { position: relative; isolation: isolate; display: inline-block; padding: 12px 20px; font-size: 21px; line-height: 1; text-decoration: none; }
.wk-root .wk-btn { color: var(--w-hot-ink); }
.wk-btn::before, .wk-switch button::before, .wk-chip::before { content: ""; position: absolute; inset: 0; z-index: -1; border-radius: var(--w-r); transform: skewX(var(--w-lean)); }
.wk-btn::before { background: var(--w-hot); }
.wk-copy { display: inline-flex; align-items: center; gap: 7px; padding: 6px 0; font: 600 16px/1 var(--w-body); }
.wk-root .wk-copy { color: var(--w-ink-2); }
.wk-switch { display: flex; gap: 6px; }
.wk-switch button { position: relative; isolation: isolate; padding: 9px 15px; font-size: 19px; line-height: 1; }
.wk-root .wk-switch button { color: var(--w-ink-2); }
.wk-switch button::before { background: var(--w-raise); }
.wk-root .wk-switch button[aria-pressed="true"] { color: var(--w-hot-ink); }
.wk-switch button[aria-pressed="true"]::before { background: var(--w-hot); }
.wk-switch-low { flex-wrap: wrap; align-items: center; }
.wk-switch-low button { padding: 7px 11px; font-size: 16px; }
.wk-rar { display: inline-block; flex: none; width: 13px; height: 13px; margin-right: 8px; border-radius: 3px; transform: rotate(45deg) scale(.8); background: var(--w-common); }
.wk-rar-starter { background: var(--w-starter); } .wk-rar-uncommon { background: var(--w-uncommon); } .wk-rar-rare { background: var(--w-rare); } .wk-rar-boss { background: var(--w-boss); } .wk-rar-special { background: var(--w-special); }
@media (hover: hover) { .wk-root .wk-copy:hover { color: var(--w-ink); } .wk-chip:hover::before { box-shadow: inset 0 0 0 2px var(--w-hot); } .wk-switch button:not([aria-pressed="true"]):hover { color: var(--w-ink); } }

/* cards */
/* Between two rows the button that holds a card has its place, clear of every word on the cards. */
.wk-cg { display: flex; flex-wrap: wrap; gap: 28px ${APART.cards}px; }
.wk-both .wk-cg { gap: 28px ${APART.pairs}px; }
.wk-pairbox { display: flex; gap: ${APART.pair}px; }
.wk-cardbox { position: relative; flex: none; cursor: pointer; border-radius: var(--radius-card); transition: transform .1s; }
.wk-root .wk-cardbox:focus-visible { outline-offset: 3px; }
.wk-hold { position: absolute; right: 6px; top: calc(100% - 3px); z-index: 6; display: none; align-items: center; gap: 4px; padding: 7px 12px 7px 9px; font: 700 15px/1 var(--w-body); border-radius: 20px; }
.wk-root .wk-hold { background: var(--w-hot); color: var(--w-hot-ink); border-radius: 20px; }
.wk-hold:focus-visible, .wk-hold[aria-pressed="true"] { display: flex; }
@media (hover: hover) { .wk-cg .wk-cardbox:hover { transform: translateY(-4px); z-index: 2; } .wk-cardbox:hover .wk-hold { display: flex; } }
.wk-plain { display: flex; flex-direction: column; height: 100%; overflow: hidden; border-radius: var(--radius-card); border: 3px solid var(--w-common); background: var(--card); color: var(--on-card); padding: 10px 12px; font-size: 15px; line-height: 1.25; }
.wk-plain b { font: var(--w-head-weight) 19px/1 var(--w-head); text-transform: var(--w-head-case); display: flex; justify-content: space-between; gap: 8px; margin-bottom: 8px; }
.wk-plain p { margin: 0 0 6px; }
.wk-plain-small { padding: 7px 8px; } .wk-plain-small b { font-size: 15px; } .wk-plain-small .wk-plain-art { margin: 0 -8px 6px; }
.wk-plain-art { display: block; margin: 0 -12px 8px; overflow: hidden; }
.wk-plain .wk-stats { display: flex; flex-wrap: wrap; gap: 2px 12px; margin-top: auto; }
.wk-plain .wk-flavor { font-style: italic; opacity: .8; } .wk-from { margin: 18px 0 0; opacity: .8; }
.wk-filters { position: sticky; top: -10px; z-index: 12; margin-bottom: 4px; padding: 6px 0 10px; background: var(--w-leaf); }
.wk-ways, .wk-more, .wk-fg { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.wk-more { gap: 8px 26px; margin-top: 8px; }
.wk-fg > i { font-style: normal; color: var(--w-ink-2); margin-right: 2px; }
.wk-chip { position: relative; isolation: isolate; display: inline-flex; align-items: center; padding: 7px 12px; font-size: 18px; line-height: 1; }
.wk-root .wk-chip { color: var(--w-ink); }
.wk-chip::before { background: var(--w-raise); }
.wk-more .wk-chip { font: 600 16px/1 var(--w-body); text-transform: none; letter-spacing: normal; padding: 7px 9px; }
.wk-more .wk-chip::before { background: none; box-shadow: inset 0 0 0 1.5px var(--w-line); }
.wk-root .wk-chip[aria-pressed="true"] { color: var(--w-hot-ink); }
.wk-chip[aria-pressed="true"]::before { background: var(--w-hot); }
.wk-sorter { margin-left: auto; color: var(--w-ink-2); }
/* Drawn here and not by the browser, whose own ground lies white under a night's pale letters (a phone, 2026-12-24). */
.wk-sorter select { appearance: none; -webkit-appearance: none; min-height: 34px; padding: 6px 30px 6px 10px; font: 500 16px/1.2 var(--w-body); color: var(--w-ink); background-color: var(--w-raise); border: 0; border-radius: var(--w-r); }
.wk-sorter { position: relative; }
.wk-sorter::after { content: ""; position: absolute; right: 11px; top: 50%; width: 8px; height: 8px; margin-top: -7px; border: solid var(--w-ink); border-width: 0 2.5px 2.5px 0; transform: rotate(45deg); pointer-events: none; }
.wk-sorter option { color: var(--w-paper-ink); background: var(--w-paper); }
.wk-count { margin: 10px 0 0; font-size: 19px; }
.wk-count button { margin-left: 12px; font-weight: 650; text-decoration: underline; }
.wk-grp h2 { margin: 22px 0 12px; }
.wk-tray { position: absolute; z-index: 26; left: var(--w-rail); right: 0; bottom: 0; display: flex; align-items: center; gap: 22px; padding: 14px ${D.gut}px 12px; background: var(--w-deep); box-shadow: 0 -8px 30px var(--w-shade); }
.wk-held { display: flex; gap: 12px; }
.wk-hc { position: relative; }
.wk-hc > button { position: absolute; right: -8px; top: -8px; z-index: 8; display: grid; place-items: center; width: 30px; height: 30px; }
.wk-root .wk-hc > button { border-radius: 50%; background: var(--w-paper); color: var(--w-paper-ink); }
.wk-tb { display: grid; gap: 14px; justify-items: start; font-size: 19px; }
.wk-tb button { font-weight: 600; text-decoration: underline; }
.wk-sbs { display: flex; flex-wrap: wrap; gap: 34px; }
.wk-sbs > div { display: grid; gap: 14px; align-content: start; }

/* one thing */
.wk-onetop { display: flex; align-items: flex-start; gap: 40px; margin-top: 8px; }
.wk-lc { flex: none; min-width: 0; }
.wk-pair { display: flex; align-items: center; }
.wk-tier { display: flex; align-items: center; }
.wk-arrow { width: 40px; display: grid; place-items: center; color: var(--w-hot); }
.wk-side { flex: 1; min-width: 0; max-width: 680px; }
.wk-side h1 { margin-bottom: 12px; }
.wk-sort { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 18px; margin: 0 0 16px; font-size: 18px; color: var(--w-ink-2); }
.wk-sort > span { display: inline-flex; align-items: center; }
.wk-wd dt { float: left; clear: left; width: 150px; padding: 5px 0; font-weight: 700; }
.wk-wd dt a { display: inline-flex; align-items: center; gap: 8px; text-decoration: none; }
.wk-wd dd { margin: 0 0 0 160px; padding: 5px 0 9px; line-height: 1.32; }
.wk-gl { display: inline-grid; place-items: center; flex: none; }
.wk-placed { margin: 16px 0 0; }
.wk-under { margin-top: 26px; clear: both; }
.wk-friends { margin: 0 0 26px; }
.wk-friends h3 { display: flex; gap: 14px; font-size: 22px; }
.wk-cols { display: flex; flex-wrap: wrap; align-items: flex-start; gap: 20px 60px; }
.wk-cols > * { flex: 1 1 380px; max-width: 720px; }
.wk-sq { margin: 0 0 14px; }
.wk-sq b { font-size: 19px; }
.wk-sq p { margin: 2px 0 0; }
.wk-sq.wk-asked-for b { color: var(--w-hot); }
.wk-more-to { font-weight: 700; text-decoration: underline; }
.wk-exact { font-size: 16.5px; }
.wk-exact p { margin: 0 0 9px; color: var(--w-ink-2); text-wrap: pretty; }
.wk-chance { margin-top: 20px; }
.wk-chance ol { display: flex; gap: 18px; margin: 0 0 10px; }
.wk-chance li { flex: 1; }
.wk-num { font-size: calc(40px * var(--w-k)); line-height: 1; display: block; }
.wk-num i { font-size: .5em; font-style: normal; }
.wk-chance span { font-size: 16px; color: var(--w-ink-2); }
.wk-chance u { display: block; height: 7px; margin-top: 6px; border-radius: 4px; text-decoration: none; background: linear-gradient(90deg, var(--w-hot) var(--p, 0%), var(--w-raise) 0); }
@media (hover: hover) { .wk-wd dt a:hover { color: var(--w-hot); } }

/* foes */
.wk-act { position: relative; isolation: isolate; overflow: hidden; margin: 0 -${D.gut}px; padding: 20px ${D.gut}px 26px; }
.wk-ground { position: absolute; inset: 0; z-index: -1; opacity: .8; }
.wk-ground::after { content: ""; position: absolute; inset: 0; background: linear-gradient(var(--w-deep), transparent 90px, transparent 70%, var(--w-deep)); }
.wk-act h2 { margin: 0 0 8px; text-shadow: 0 2px 8px var(--w-shade); }
.wk-act h2 small { color: var(--w-ink); }
.wk-gangs { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 14px 8px; }
.wk-gang { position: relative; display: flex; align-items: flex-end; padding: 10px 14px 12px; border-radius: 10px; }
.wk-foe { position: relative; display: block; text-align: center; text-decoration: none; }
.wk-foe::before { content: ""; position: absolute; left: 12%; right: 12%; bottom: 34px; height: 18px; border-radius: 50%; background: var(--w-shade); filter: blur(4px); }
.wk-foe .wk-pic { margin: 0 auto; transition: transform .12s; }
.wk-foe b { display: block; min-height: 40px; padding: 6px 5px 0; font-size: 17px; line-height: 1.1; text-shadow: 0 1px 3px var(--w-shade), 0 0 8px var(--w-shade); }
.wk-foe b i { font-style: normal; opacity: .9; }
.wk-foe .wk-apart { display: block; margin: 3px 0 0; font-size: 15px; opacity: 1; }
.wk-gang em { position: absolute; left: 50%; top: calc(100% - 10px); transform: translateX(-50%); padding: 4px 9px; font: 700 15px/1 var(--w-body); border-radius: 4px; white-space: nowrap; background: var(--w-badge); color: var(--w-badge-ink); }
.wk-dark .wk-pic { filter: brightness(0) opacity(.75); }
.wk-act .wk-open { position: absolute; right: ${D.gut}px; top: 20px; font-size: 22px; padding: 10px 20px; }
.wk-spoil { padding: 14% 0; text-align: center; }
.wk-spoil p { margin: 14px 0 22px; font-size: 22px; }
.wk-scene { position: relative; isolation: isolate; overflow: hidden; margin: -10px -${D.gut}px 0; }
.wk-scene .wk-ground { opacity: 1; }
.wk-scene .wk-ground::after { background: linear-gradient(transparent 60%, var(--w-shade)), linear-gradient(90deg, var(--w-shade), transparent 55%); }
.wk-figs { position: absolute; right: 7%; bottom: 14px; display: flex; flex-direction: row-reverse; align-items: flex-end; gap: 10px; }
.wk-figs .wk-pic { filter: drop-shadow(0 8px 7px var(--w-shade)); }
.wk-left { position: absolute; left: ${D.gut + 34}px; right: calc(7% + var(--foe) + 12px); top: 24px; bottom: 16px; display: flex; flex-direction: column; justify-content: space-between; text-shadow: 0 2px 6px var(--w-shade), 0 0 14px var(--w-shade); }
.wk-left h1 { font-size: calc(74px * var(--w-k)); }
.wk-left .wk-eyes { max-width: calc(100% - var(--beside)); }
.wk-left p { display: flex; flex-wrap: wrap; align-items: baseline; gap: 2px 18px; margin: 12px 0 6px; font-size: 21px; }
.wk-left .wk-copy { color: var(--w-ink); }
.wk-hp { font-size: calc(34px * var(--w-k)); line-height: 1; margin-right: 7px; }
.wk-left .wk-eyes p { margin: 8px 0 0; font-size: 19px; display: block; }
.wk-step { position: absolute; top: 50%; z-index: 2; width: 44px; padding: 8px 0; transform: translateY(-50%); display: grid; place-items: center; opacity: .75; }
.wk-step-back { left: 4px; } .wk-step-back svg { transform: scaleX(-1); } .wk-step-on { right: 4px; }
.wk-rule { display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr); gap: 40px; align-items: center; padding: 18px 0 12px; }
.wk-rule .wk-big { font-size: 25px; }
.wk-rule .wk-door { font-size: 21px; }
.wk-trh { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 20px; }
.wk-trh h2 { margin: 8px 0 10px; }
.wk-tn, .wk-trow, .wk-tsum { display: grid; grid-template-columns: 178px repeat(var(--w-turns, 8), minmax(0, 1fr)); }
.wk-tn { position: relative; margin-bottom: 6px; }
.wk-tn::before { content: ""; position: absolute; left: 190px; right: 0; top: 13px; height: 4px; background: var(--w-line); }
.wk-tn b { justify-self: start; z-index: 1; display: grid; place-items: center; width: 30px; height: 30px; margin-left: 10px; border-radius: 50%; font: 700 18px/1 var(--w-body); background: var(--w-paper); color: var(--w-paper-ink); }
.wk-trow { margin-bottom: 6px; border-radius: 8px; background: var(--w-faint); }
.wk-trow.wk-me { background: var(--w-raise); }
.wk-tw { display: flex; align-items: center; gap: 8px; padding: 6px 8px; min-width: 0; color: inherit; text-decoration: none; }
.wk-tw b { font-size: 16px; line-height: 1.15; min-width: 0; }
.wk-tw i { display: block; font-style: normal; font-weight: 500; opacity: .85; }
.wk-tc { display: flex; flex-wrap: wrap; align-content: flex-start; gap: 4px; padding: 9px 6px 8px 10px; border-left: 1.5px solid var(--w-faint); }
.wk-tc > i { flex-basis: 100%; padding-top: 2px; font-style: normal; font-size: 15px; line-height: 1.15; color: var(--w-ink-2); }
.wk-tc .wk-sg { gap: 3px; padding: 0 6px; }
.wk-any { grid-column: span var(--w-any); align-items: center; gap: 4px 20px; } .wk-any > p { flex-basis: 100%; margin: 0; font-size: 15px; line-height: 1.15; color: var(--w-ink-2); }
.wk-any > span { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 6px; font-size: 16px; } .wk-any > span > b { font-size: 16px; color: var(--w-ink-2); }
.wk-tc.wk-nowt { background: color-mix(in srgb, var(--w-hot) 20%, transparent); }
.wk-tsum span { padding: 6px 8px; font-size: 16px; color: var(--w-ink-2); }
.wk-tsum b { padding: 4px 10px; font-size: 24px; line-height: 1.1; }
.wk-tsum b i { display: block; font: 500 15px/1.1 var(--w-body); color: var(--w-ink-2); }
.wk-then { margin-top: 10px; }
.wk-then ul { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 6px; }
.wk-then li { display: flex; align-items: center; gap: 8px; padding: 6px 10px; border-radius: 8px; background: var(--w-faint); }
.wk-one-foe .wk-cols { margin-top: 22px; }
.wk-fightline { margin: 10px 0 0; font-size: 18px; }
.wk-told { max-width: 760px; margin-top: 30px; font-size: 19px; }
.wk-told p { margin: 0 0 12px; text-wrap: pretty; }
@media (hover: hover) { .wk-gang:hover { background: var(--w-faint); } .wk-foe:hover .wk-pic { transform: scale(1.08); } .wk-step:hover { opacity: 1; color: var(--w-hot); } }

/* relics and events */
.wk-rg { display: grid; grid-template-columns: repeat(auto-fill, minmax(330px, 1fr)); gap: 6px 22px; }
.wk-relic { display: flex; align-items: flex-start; gap: 14px; padding: 6px 8px; border-radius: 8px; cursor: pointer; }
.wk-relic .wk-pic { filter: drop-shadow(0 4px 3px var(--w-shade)); }
.wk-relic b { display: block; margin-top: 6px; font-size: 20px; }
.wk-relic p { margin: 2px 0 0; font-size: 16.5px; line-height: 1.28; }
.wk-shelf { flex: none; filter: drop-shadow(0 14px 12px var(--w-shade)); }
.wk-rl { display: flex; flex-wrap: wrap; gap: 10px 18px; }
.wk-rl a { display: flex; align-items: center; gap: 10px; text-decoration: none; font-weight: 700; }
.wk-stops { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 14px; }
.wk-stop { text-align: center; text-decoration: none; }
.wk-stop .wk-pic { margin: 0 auto; color: var(--w-hot); }
.wk-stop b { display: block; margin: 8px 0 5px; font-size: 23px; line-height: 1; }
.wk-stop p { font-size: 16px; line-height: 1.28; color: var(--w-ink-2); text-wrap: balance; }
.wk-hs { align-self: center; color: var(--w-hot); }
.wk-eg { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 16px; align-items: start; }
.wk-evt { position: relative; display: block; overflow: hidden; border-radius: 8px; text-decoration: none; background: var(--w-raise); }
.wk-evt .wk-scenic { aspect-ratio: 16 / 9; transition: transform .2s; }
.wk-evt b { display: block; padding: 10px 12px 11px; font-size: 22px; line-height: 1; }
.wk-evt p { padding: 0 12px 12px; margin-top: -4px; font-size: 16px; line-height: 1.28; }
.wk-evt-bare { padding: 8px 4px 6px; }
.wk-note { margin-top: 14px; }
.wk-one-event { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); gap: 40px; align-items: start; margin-top: 8px; }
.wk-one-event.wk-bare { grid-template-columns: minmax(0, 1fr); max-width: 900px; }
.wk-one-event .wk-scenic { aspect-ratio: 16 / 9; border-radius: 10px; background: var(--w-raise); }
.wk-scenic { display: block; position: relative; overflow: hidden; }
.wk-root blockquote { margin: 0 0 20px; font-size: 25px; line-height: 1.3; font-style: italic; }
.wk-root blockquote cite { display: block; margin-top: 4px; font-size: 17px; font-style: normal; color: var(--w-ink-2); }
.wk-waysof { display: grid; gap: 12px; }
.wk-way { padding: 14px 18px; border-radius: 8px; background: var(--w-raise); }
/* what it asks stands at the right of its name, and under it where that is a whole sentence */
.wk-way header { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 6px 12px; }
.wk-way b { font-size: 22px; } .wk-way.wk-asked-for { box-shadow: inset 5px 0 0 var(--w-hot); }  .wk-waysof + .wk-big { margin-top: 22px; }
.wk-way p { margin: 5px 0 0; font-size: 19px; }
.wk-asks { padding: 3px 9px; font-style: normal; font-weight: 650; font-size: 16px; border-radius: 4px; background: var(--w-badge); color: var(--w-badge-ink); }
.wk-root .wk-waylines { list-style: none; margin: 0 0 8px; padding: 0; } .wk-waylines li { display: flow-root; padding: 7px 0; border-top: 2px solid var(--w-paper-2); text-wrap: pretty; }
.wk-waylines li > b { margin-right: 4px; } .wk-root .wk-waylines .wk-asks { margin: 0 4px 0 0; padding: 1px 8px; font-size: .92em; -webkit-box-decoration-break: clone; box-decoration-break: clone; }
.wk-root .wk-waylines > [hidden] { display: none; } [data-form="desk"] .wk-shown .wk-waylines { font-size: 19px; }
.wk-also { margin-top: 40px; }
.wk-fewcards { display: flex; flex-wrap: wrap; gap: 12px; margin: 10px 0 14px; } .wk-fewcards a { text-decoration: none; }
@media (hover: hover) { .wk-relic:hover { background: var(--w-raise); } .wk-evt:hover .wk-scenic { transform: scale(1.05); } .wk-stop:hover b, .wk-rl a:hover { color: var(--w-hot); } }

/* words */
.wk-firsts { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px 30px; }
.wk-first { display: grid; grid-template-columns: 50px 1fr; column-gap: 14px; align-content: start; padding: 9px 0; text-decoration: none; }
.wk-first .wk-gl { grid-row: span 2; align-self: start; color: var(--w-hot); }
.wk-first b { font-size: 25px; line-height: 1; }
.wk-first p { margin: 5px 0 0; font-size: 17px; line-height: 1.32; }
/* The game's own pages at the end of how to play: a picture where a first word has its sign. */
.wk-firsts.wk-owns { grid-template-columns: repeat(2, minmax(0, 1fr)); } .wk-owns .wk-first { grid-template-columns: auto 1fr; } .wk-owns .wk-pic { grid-row: span 2; }
.wk-signs2 { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 4px 18px; }
.wk-sign { display: flex; align-items: center; gap: 12px; padding: 6px 0; cursor: help; }
.wk-sign .wk-gl { box-sizing: content-box; padding: 7px; background: var(--w-deep); border-radius: 6px; }
.wk-sign b { font-weight: 600; font-size: 17px; line-height: 1.15; } .wk-sign b i { display: block; margin-top: 3px; font-weight: 400; font-style: normal; font-size: 16px; line-height: 1.3; }
.wk-allw { columns: 6; column-gap: 26px; }
.wk-allw section { break-inside: avoid; margin-bottom: 18px; }
.wk-allw h3 { margin-bottom: 4px; color: var(--w-hot); }
.wk-allw a { display: flex; align-items: center; gap: 8px; padding: 4px 0; font-size: 18px; text-decoration: none; }
.wk-allw .wk-gl { opacity: .85; }
.wk-wordtop { display: flex; align-items: center; gap: 34px; margin: 14px 0 28px; }
.wk-wordtop > div { min-width: 0; }
.wk-bigsign { flex: none; color: var(--w-hot); } .wk-shown .wk-bigsign { color: inherit; }
.wk-wordtop .wk-big { max-width: 900px; margin: 12px 0 8px; font-size: 28px; }
.wk-one-word .wk-friends { margin-top: 30px; }
@media (hover: hover) { .wk-first:hover b, .wk-allw a:hover { color: var(--w-hot); } }

/* how to play, hints, plan */
.wk-steps { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px; }
.wk-ph { position: relative; display: flex; align-items: center; justify-content: center; --ph: 236px; height: var(--ph); padding: 12px 16px; overflow: hidden; border-radius: 8px; background: var(--w-deep); }
.wk-ph-row { flex: none; display: flex; align-items: center; gap: 22px; }
.wk-ph .wk-glyph { color: var(--w-ink); }
/* A picture is seen whole, the steps beside it have places as high as its own, and none is lower than what stands in it. */
.wk .wk-steps:has(.wk-ph-scene) .wk-ph { height: auto; box-sizing: border-box; width: 100%; min-height: var(--ph); aspect-ratio: 2 / 1; } .wk .wk-ph.wk-ph-scene { padding: 0; } .wk-ph-scene .wk-scenic { width: 100%; height: 100%; }
.wk-ph > em { position: absolute; left: 10px; top: 10px; z-index: 3; }
.wk-step2 em { flex: none; display: grid; place-items: center; width: 42px; height: 42px; border-radius: 50%; font: 800 25px/1 var(--w-body); background: var(--w-hot); color: var(--w-hot-ink); }
.wk-step2 figcaption { padding: 10px 2px 0; }
.wk-told-only figcaption { display: flex; align-items: flex-start; gap: 14px; padding-top: 0; }
.wk-step2 figcaption b { display: block; font: var(--w-head-weight) calc(25px * var(--w-k))/1 var(--w-head); text-transform: var(--w-head-case); letter-spacing: var(--w-head-space); }
.wk-step2 p { margin: 5px 0 0; font-size: 18px; line-height: 1.35; text-wrap: pretty; }
.wk-hards { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px; }
.wk-hards > div { display: flex; align-items: center; gap: 16px; }
.wk-hards .wk-glyph { color: var(--w-bad); }
.wk-hards b { font-size: 21px; }
.wk-hards p { margin: 3px 0 0; font-size: 18px; }
.wk-abouts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 26px 44px; }
.wk-aboutc { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; gap: 14px 22px; align-items: center; }
.wk-begin { display: flex; flex-wrap: wrap; gap: 10px; }
.wk-aboutc h3 { margin-bottom: 6px; font: var(--w-head-weight) calc(28px * var(--w-k))/1 var(--w-head); text-transform: var(--w-head-case); letter-spacing: var(--w-head-space); }
.wk-aboutc p { margin: 0 0 4px; font-size: 18px; }
.wk-aboutc p + p:not(.wk-from) { color: var(--w-ink-2); font-style: italic; }
.wk-from { font-size: 16px; }
/* what stands on the page now */
.wk-nfs { display: grid; grid-template-columns: repeat(auto-fill, minmax(430px, 1fr)); gap: 18px 26px; }
.wk-nf { display: flex; align-items: flex-start; gap: 18px; padding: 12px 14px; border-radius: 10px; background: var(--w-raise); }
.wk-nf > a { flex: none; } .wk-nf > div { flex: 1; min-width: 0; }
.wk-nf-name { display: flex; flex-wrap: wrap; align-items: baseline; gap: 2px 14px; margin: 2px 0 10px; text-decoration: none; color: inherit; } .wk-nf-name b { font-size: calc(27px * var(--w-k)); line-height: 1; } .wk-nf-name b i { font-style: normal; } .wk-nf-name span { font-size: 20px; font-weight: 700; }
.wk-nf .wk-few, .wk-nf > div > p { margin: 0; }
.wk-hangs { gap: 8px; margin: 8px 0 0 -8px; padding: 4px 8px; } .wk-hangs b { margin-top: 1px; font-size: 18px; } .wk-hangs p { font-size: 16px; }
.wk-relic b i { margin-left: 9px; font-style: normal; }
.wk-many { position: relative; }
.wk-many > b { position: absolute; right: -8px; bottom: -12px; z-index: 5; padding: 5px 9px; font-size: 17px; line-height: 1; border-radius: 14px; background: var(--w-deep); color: var(--w-ink); }
.wk-wrongs { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px 44px; }
.wk-wrong { display: flex; align-items: center; gap: 18px; }
.wk-wrong .wk-pic { border-radius: 6px; }
.wk-wrong b { font-size: 23px; line-height: 1.05; }
:is(.wk-wrong, .wk-aboutc, .wk-sign).wk-asked-for { border-radius: 4px; box-shadow: 0 0 0 9px var(--w-leaf), 0 0 0 12px var(--w-hot); }
.wk-wrong p { margin: 4px 0 0; font-size: 17px; line-height: 1.35; }
.wk-planned { position: absolute; inset: 0 0 0 ${D.gut - 6}px; }
.wk-planned iframe { display: block; width: 100%; height: 100%; border: 0; }

@container (max-width: 1400px) {
  .wk-tag { font-size: 15px; padding: 3px 8px; } .wk-lit-foe .wk-tag { font-size: 17px; padding: 3px 9px; } .wk-left h1 { font-size: calc(54px * var(--w-k)); } .wk-side h1 { font-size: calc(46px * var(--w-k)); }
  .wk-wd dt { width: 118px; } .wk-wd dd { margin-left: 126px; } .wk-arrow { width: 32px; } .wk-onetop { gap: 28px; } .wk-firsts { grid-template-columns: repeat(3, minmax(0, 1fr)); } .wk-allw { columns: 5; } .wk-tn, .wk-trow, .wk-tsum { grid-template-columns: 150px repeat(var(--w-turns, 8), minmax(0, 1fr)); } .wk-tn::before { left: 162px; }
  .wk-tc { padding: 8px 4px 7px 7px; } .wk-tc .wk-sg { padding: 0 5px; } .wk-ph { --ph: 200px; } .wk-abouts, .wk-wrongs { gap: 20px 30px; }
}
@container (max-width: 1150px) { .wk-firsts, .wk-steps, .wk-hards { grid-template-columns: repeat(2, minmax(0, 1fr)); } .wk-allw { columns: 4; } .wk-abouts { grid-template-columns: minmax(0, 1fr); } .wk-aboutc { grid-template-columns: auto minmax(0, 1fr); } .wk-found, .wk-found.wk-wide { grid-template-columns: minmax(0, 440px) minmax(0, 1fr); right: ${D.gut}px; width: auto; } .wk-wide .wk-hits { columns: 1; } .wk-root h1 { font-size: calc(50px * var(--w-k)); } }

/* a phone, and first what only its side lying down has */
.wk-root${SMALL} { font-size: 16px; }
[data-form="phone"] .wk-rail { padding: ${P.back.y}px 0 2px; }
[data-form="phone"] .wk-back { width: ${P.back.w}px; margin: 0 0 5px calc((var(--w-rail) - ${P.back.w}px) / 2); }
[data-form="phone"] .wk-hole { box-shadow: 0 0 0 2px var(--w-paper); }
[data-form="phone"] .wk-lab { font-size: 13px; padding-top: 4px; }
[data-form="phone"] .wk-tab { padding-bottom: 1px; } [data-form="phone"] .wk-tab b { font-size: var(--w-tab, 13px); line-height: 1; padding: 1px 0 2px; }
[data-form="phone"] .wk-tab.wk-on::before { height: calc(17px + 13px * var(--text-more, 0)); left: 2px; right: 2px; } [data-form="phone"] .wk-tab-cards .wk-pic { margin: 0 4px 4px 0; box-shadow: 0 0 0 1.5px var(--w-paper), 4px 3px 0 0 var(--w-line); }
[data-form="phone"] .wk-line { height: ${P.line}px; padding: 7px calc(var(--corner-w, 0px) + 12px) 0 ${P.gut}px; gap: 10px; }
${SMALL} .wk-ask { height: 44px; padding: 0 12px; gap: 8px; } ${SMALL} .wk-prev { margin: 0 -12px; } ${SMALL} .wk-q, ${SMALL} .wk-ghost { font-size: 18px; } ${SMALL} .wk-ghost { left: 43px; }
[data-form="phone"] .wk-leaf { top: ${P.line}px; padding: 6px ${P.gut}px 40px; }
${SMALL} .wk-tag { font-size: 13px; padding: 2px 6px; width: max-content; max-width: 116px; white-space: normal; text-align: center; } ${SMALL} .wk-lit-foe .wk-tag { font-size: 14px; } ${SMALL} .wk-hold { display: none; }
${SMALL} .wk-peek { max-width: 340px; font-size: 16px; padding: 12px 14px; }
${SMALL} .wk-peek-c { max-width: 480px; display: grid; grid-template: auto auto auto auto minmax(0, 1fr) / auto minmax(0, 260px); column-gap: 16px; } ${SMALL} .wk-peek-c > * { grid-column: 2; } ${SMALL} .wk-peek-c > .wk-pk-card { grid-area: 1 / 1 / span 5; margin: 0; } ${SMALL} .wk-peek h4 { font-size: calc(21px * var(--w-k)); } ${SMALL} .wk-go, ${SMALL} .wk-more-to { display: inline-flex; align-items: center; min-height: 44px; }
${SMALL} .wk-found, ${SMALL} .wk-found.wk-wide { left: var(--w-rail); right: var(--w-right, 0px); top: ${P.line}px; bottom: 0; width: auto; max-width: none; max-height: none; display: block; overflow: auto; border-radius: 0; box-shadow: none; } ${SMALL} .wk-hits { columns: 2; padding: 8px; overflow: visible; }
${SMALL} .wk-shown { height: auto; min-height: 0; overflow: visible; padding: 12px ${P.gut}px 10px; border-right: 0; border-bottom: 2px solid var(--w-paper-2); } ${SMALL}.wk-root .wk-shown :is(h2, h4) { margin: 0 0 6px; font-size: calc(24px * var(--w-k)); }
${SMALL} .wk-shows { float: right; margin: 0 6px 6px 16px; } ${SMALL} .wk-shows .wk-placed, ${SMALL} .wk-shows .wk-scenic { width: 210px; } ${SMALL} .wk-shows > .wk-gl { padding: 5px; }
${SMALL} .wk-shown .wk-waylines li:last-child { padding: 0; } ${SMALL} .wk-leads { margin: 8px 0 0; } ${SMALL} .wk-leads .wk-btn { padding: 14px 18px; font-size: 18px; } ${SMALL} .wk-shown.wk-alone { padding: 0; border: 0; }
${SMALL} .wk-prose > p, ${SMALL} .wk-told, ${SMALL} .wk-shown p, ${SMALL} .wk-smalls > p { font-size: 17px; } ${SMALL} .wk-prose > .wk-big, ${SMALL} .wk-shown .wk-answer { font-size: 19px; } ${SMALL} .wk-reasons { padding: 6px 10px; font-size: 17px; }
${SMALL} .wk-head { gap: 6px 14px; margin-bottom: 12px; } ${SMALL}.wk-root h1 { font-size: calc(38px * var(--w-k)); } ${SMALL} .wk-head p { font-size: 16px; } ${SMALL}.wk-root h2 { font-size: calc(27px * var(--w-k)); margin: 22px 0 10px; } ${SMALL}.wk-root h2 small { font-size: 16px; } ${SMALL} .wk-big { font-size: 19px; }
${SMALL} .wk-cg, ${SMALL} .wk-both .wk-cg { row-gap: 14px; } ${SMALL} .wk-sorter select { min-height: 40px; } ${SMALL} .wk-chip { font-size: 16px; min-height: 40px; } ${SMALL} .wk-more .wk-chip { min-height: 40px; } ${SMALL} .wk-filters { position: static; } ${SMALL} .wk-ways, ${SMALL} .wk-more { flex-wrap: nowrap; overflow-x: auto; touch-action: var(--pan-x, pan-x); margin-right: -${P.gut}px; scrollbar-width: none; } ${SMALL} .wk-more .wk-fg { flex-wrap: nowrap; } ${SMALL} .wk-more .wk-fg, ${SMALL} .wk-chip { flex: none; }
${SMALL} .wk-switch button { min-height: 40px; padding: 8px 12px; font-size: 16px; white-space: nowrap; }
${SMALL} .wk-act, ${SMALL} .wk-scene { margin-left: -${P.gut}px; margin-right: -${P.gut}px; } ${SMALL} .wk-act { padding: 12px ${P.gut}px 20px; } ${SMALL} .wk-act .wk-open { right: ${P.gut}px; top: 8px; font-size: 18px; padding: 8px 14px; } [data-form="tall"] .wk-act .wk-open { position: static; margin-top: 6px; } ${SMALL} .wk-foe b { font-size: 15px; min-height: 34px; } ${SMALL} .wk-figs { right: 5%; } ${SMALL} .wk-left { width: 47%; } ${SMALL} .wk-gang { padding: 6px 6px 12px; }
${SMALL} .wk-left { left: ${P.gut + 34}px; top: 12px; bottom: 8px; } ${SMALL}.wk-root .wk-left h1 { font-size: calc(36px * var(--w-k)); } ${SMALL} .wk-left p { font-size: 16px; margin: 6px 0; } ${SMALL} .wk-hp { font-size: calc(24px * var(--w-k)); } ${SMALL} .wk-left .wk-eyes p { font-size: 15px; margin-top: 4px; }
${SMALL} .wk-rule { gap: 18px; padding: 12px 0 8px; } ${SMALL} .wk-rule .wk-big { font-size: 18px; } ${SMALL} .wk-rule .wk-door { font-size: 16px; }
${SMALL} .wk-tn, ${SMALL} .wk-trow, ${SMALL} .wk-tsum { grid-template-columns: 100px repeat(var(--w-turns, 8), minmax(0, 1fr)); } ${SMALL} .wk-tn::before { left: 112px; } ${SMALL} .wk-tw .wk-pic { display: none; } ${SMALL} .wk-tc { padding: 5px 3px 5px 5px; gap: 2px; } ${SMALL} .wk-any { gap: 2px 14px; } ${SMALL} .wk-tsum .wk-from { padding: 4px 2px; font-size: 17px; line-height: 1.4; } ${SMALL} .wk-tc .wk-sg { height: 25px; padding: 0 4px; font-size: 14px; } ${SMALL} .wk-tc .wk-sg b { font-size: 16px; } ${SMALL} .wk-tc > i { display: none; } ${SMALL} .wk-tw b { font-size: 14px; } ${SMALL} .wk-tsum span { font-size: 13px; }
${SMALL} .wk-onetop { gap: 18px; } [data-form="phone"] .wk-below { display: block; } ${SMALL} .wk-below .wk-pair { flex-wrap: wrap; row-gap: 10px; } ${SMALL} .wk-below .wk-side { max-width: none; margin-top: 14px; } [data-form="phone"] .wk-below .wk-arrow { width: 36px; } ${SMALL} .wk-side h1 { margin-bottom: 8px; } ${SMALL} .wk-wd dt { width: 112px; } ${SMALL} .wk-wd dd { margin-left: 120px; } ${SMALL} .wk-cols { gap: 18px 24px; } ${SMALL} .wk-cols > * { flex-basis: 280px; }
${SMALL} .wk-side .wk-wd dt { float: none; width: auto; padding: 4px 0 0; } ${SMALL} .wk-side .wk-wd dd { margin-left: 0; padding: 2px 0 8px; }
${SMALL} .wk-steps, ${SMALL} .wk-firsts, ${SMALL} .wk-hards { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; } ${SMALL} .wk-ph { --ph: 150px; } ${SMALL} .wk-ph > em { left: 6px; top: 6px; width: 30px; height: 30px; font-size: 19px; } ${SMALL} .wk-ph-row { gap: 12px; } ${SMALL} .wk-step2 p, ${SMALL} .wk-hards p { font-size: 16px; } ${SMALL} .wk-first .wk-gl { padding: 0; }
${SMALL} .wk-abouts, ${SMALL} .wk-wrongs { grid-template-columns: minmax(0, 1fr); } ${SMALL} .wk-aboutc { grid-template-columns: auto minmax(0, 1fr); } ${SMALL} .wk-allw { columns: 4; } ${SMALL} .wk-allw a { min-height: 40px; } ${SMALL} .wk-rg { grid-template-columns: repeat(2, minmax(0, 1fr)); } ${SMALL} .wk-stops { grid-template-columns: repeat(4, minmax(0, 1fr)); } ${SMALL} .wk-eg { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; } ${SMALL} .wk-evt b { font-size: 17px; } ${SMALL}.wk-root blockquote { font-size: 19px; }
[data-form="phone"] .wk-planned { left: ${P.gut - 6}px; } ${SMALL} .wk-wordtop { gap: 16px; margin: 6px 0 16px; } ${SMALL} .wk-wordtop .wk-big { font-size: 19px; }
${SMALL} .wk-nfs { grid-template-columns: repeat(auto-fill, minmax(290px, 1fr)); gap: 10px; } ${SMALL} .wk-nf { gap: 12px; padding: 9px 10px; } ${SMALL} .wk-nf-name { margin-bottom: 6px; } ${SMALL} .wk-nf-name b { font-size: calc(22px * var(--w-k)); } ${SMALL} .wk-nf-name span { font-size: 17px; }
/* a phone held upright: the line over the whole width, the shelf along the foot, and between them one column */
[data-form="tall"] .wk-line { left: 0; height: ${T.line}px; padding: 8px calc(var(--corner-w, 0px) + 10px) 0 10px; gap: 6px; }
[data-form="tall"] .wk-leaf { left: 0; top: ${T.line}px; bottom: ${T.foot}px; padding: 6px ${T.gut}px 30px; }
[data-form="tall"] .wk-rail { top: auto; right: 0; bottom: 0; width: auto; height: ${T.foot}px; flex-direction: row; padding: 0; z-index: 41; }
[data-form="tall"] .wk-back { flex: none; align-self: flex-start; width: auto; margin: ${T.back.y}px 0 0 ${T.back.x}px; padding-right: 8px; } [data-form="tall"] .wk-hole { box-shadow: 0 0 0 2px var(--w-paper); }
[data-form="tall"] .wk-aslist { align-self: stretch; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; padding: 0 10px 5px; color: var(--w-ink); } [data-form="tall"] .wk-aslist .wk-lab { padding: 6px 0 2px; font-size: 15px; white-space: nowrap; }
[data-form="tall"] .wk-tabs { position: relative; min-width: 0; flex-direction: row; justify-content: flex-start; overflow: auto hidden; overscroll-behavior: contain; touch-action: var(--pan-x, pan-x); scrollbar-width: none; }
[data-form="tall"] .wk-tabs::-webkit-scrollbar { display: none; }
[data-form="tall"] .wk-tabs { --w-to: 0px; --w-on: 0px; -webkit-mask: linear-gradient(90deg, transparent, var(--w-ink) var(--w-to), var(--w-ink) calc(100% - var(--w-on)), transparent); mask: linear-gradient(90deg, transparent, var(--w-ink) var(--w-to), var(--w-ink) calc(100% - var(--w-on)), transparent); }
[data-form="tall"] .wk-tabs[data-wk-before] { --w-to: 40px; } [data-form="tall"] .wk-tabs[data-wk-after] { --w-on: 40px; }
[data-form="tall"] .wk-tab { flex: 1 0 auto; min-width: 58px; height: 100%; padding: 0 9px 7px; } [data-form="tall"] .wk-tab b { font-size: 15px; line-height: 1; padding: 4px 0 1px; }
[data-form="tall"] .wk-tab.wk-on::before { height: calc(21px + 15px * var(--text-more, 0)); left: 3px; right: 3px; bottom: 5px; } [data-form="tall"] .wk-tab-cards .wk-pic { margin: 0 4px 2px 0; box-shadow: 0 0 0 1.5px var(--w-paper), 4px 3px 0 0 var(--w-line); } [data-form="tall"] .wk-tab.wk-on .wk-pic { transform: none; }
[data-form="tall"] .wk-ghost { right: 6px; font-size: 17px; }
[data-form="tall"] .wk-tag, [data-form="tall"] .wk-lit-foe .wk-tag { font-size: 15px; }
[data-form="tall"] .wk-peek { width: 100%; max-width: none; overscroll-behavior: contain; touch-action: var(--pan-y, pan-y); padding: 16px ${T.gut}px 0; border-radius: calc(var(--w-r) + 8px) calc(var(--w-r) + 8px) 0 0; } [data-form="tall"] .wk-peek[data-wk-hangs] { border-radius: 0 0 calc(var(--w-r) + 8px) calc(var(--w-r) + 8px); }
[data-form="tall"] .wk-peek > .wk-go { position: sticky; bottom: 0; display: flex; padding-bottom: 6px; background: var(--w-paper); }
[data-form="tall"] .wk-peek-c { grid-template-columns: auto minmax(0, 1fr); } [data-form="tall"] .wk-peek-c h4 { flex-wrap: wrap; gap: 2px 12px; }
[data-form="tall"] .wk-found, [data-form="tall"] .wk-found.wk-wide { left: 0; top: ${T.line}px; bottom: ${T.foot}px; } [data-form="tall"] .wk-hits { columns: 1; }
[data-form="tall"] .wk-shown { display: flex; flex-direction: column; align-items: flex-start; } [data-form="tall"] .wk-shown > * { max-width: 100%; } [data-form="tall"] .wk-shown > :is(ol, .wk-waylines) { align-self: stretch; }
[data-form="tall"] .wk-shows { order: -1; float: none; align-self: center; margin: 0 0 12px; } [data-form="tall"] .wk-shows .wk-placed, [data-form="tall"] .wk-shows .wk-scenic { width: 300px; }
[data-form="tall"] .wk-head p { font-size: 16px; } [data-form="tall"] .wk-head .wk-switch { flex-wrap: wrap; } [data-form="tall"].wk-root h2 { flex-wrap: wrap; gap: 2px 12px; } [data-form="tall"].wk-root h2 small { order: 1; flex: 0 0 100%; }
[data-form="tall"] :is(.wk-steps, .wk-hards, .wk-firsts, .wk-abouts, .wk-wrongs, .wk-rg, .wk-eg, .wk-rule, .wk-one-event) { grid-template-columns: minmax(0, 1fr); } [data-form="tall"] .wk-steps { gap: 22px; } [data-form="tall"] .wk-one-event { gap: 14px; }
[data-form="tall"] .wk-ph { --ph: 170px; } [data-form="tall"] .wk-aboutc { grid-template-columns: minmax(0, 1fr); gap: 10px; }
[data-form="tall"] .wk-stops { grid-template-columns: repeat(2, minmax(0, 1fr)); } [data-form="tall"] .wk-allw { columns: 2; } [data-form="tall"] .wk-signs2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
[data-form="tall"] .wk-onetop { flex-direction: column; gap: 16px; } [data-form="tall"] .wk-side { align-self: stretch; max-width: none; } [data-form="tall"] .wk-arrow { width: 26px; } [data-form="tall"] .wk-shelf { align-self: center; } [data-form="tall"] .wk-cols > * { flex-basis: 100%; }
[data-form="tall"] .wk-gangs { justify-content: center; } [data-form="tall"] .wk-gang { flex-wrap: wrap; justify-content: center; gap: 8px 10px; }
[data-form="tall"] .wk-left { left: ${T.gut}px; right: ${T.gut}px; } [data-form="tall"] .wk-figs { right: 50%; transform: translateX(50%); } [data-form="tall"] .wk-one-foe > .wk-eyes { display: flex; align-items: center; gap: 12px; margin: 12px 0 0; }
/* The turns of a foe stand under each other, and whoever stands beside it has a column. */
[data-form="tall"] .wk-tr { display: grid; grid-auto-flow: column; grid-template: auto repeat(var(--w-turns), auto) / 30px repeat(var(--w-lines), minmax(74px, 1fr)); grid-auto-columns: 50px; gap: 4px; overflow-x: auto; overscroll-behavior-x: contain; }
[data-form="tall"] :is(.wk-tn, .wk-trow, .wk-tsum) { display: contents; } [data-form="tall"] .wk-tn::before { display: none; }
[data-form="tall"] .wk-tn b { height: auto; margin: 0; border-radius: 0; isolation: isolate; } [data-form="tall"] .wk-tn b::before { content: ""; position: absolute; z-index: -1; left: 0; top: calc(50% - 15px); width: 30px; height: 30px; border-radius: 50%; background: var(--w-paper); } [data-form="tall"] .wk-tw { flex-direction: column; justify-content: flex-end; gap: 4px; padding: 4px 2px; text-align: center; } [data-form="tall"] .wk-tw .wk-pic { display: block; } [data-form="tall"] .wk-tw b { font-size: 15px; }
[data-form="tall"] .wk-tc { min-height: 44px; align-content: center; padding: 6px 8px; border: 0; border-radius: 6px; background: var(--w-faint); gap: 4px; } [data-form="tall"] .wk-me .wk-tc { background: var(--w-raise); } [data-form="tall"] .wk-tc.wk-nowt { background: color-mix(in srgb, var(--w-hot) 20%, transparent); }
[data-form="tall"] .wk-tc .wk-sg { height: 28px; padding: 0 6px; font-size: 15px; } [data-form="tall"] .wk-tc > i { display: block; } [data-form="tall"] .wk-any { grid-area: span var(--w-any) / auto; align-content: start; }
[data-form="tall"] .wk-tsum span { align-content: end; padding: 0 0 4px; font-size: 15px; line-height: 1.1; text-align: center; } [data-form="tall"] .wk-tsum b { padding: 0; text-align: center; font-size: 21px; } [data-form="tall"] .wk-tsum .wk-from { padding: 0; font-size: 17px; line-height: 1.1; }
/* Where more stand there than have room, the row slides between its numbers and what it comes to. */
[data-form="tall"] :is(.wk-tn, .wk-tsum) > * { position: sticky; left: 0; z-index: 1; align-self: stretch; background: var(--w-leaf); } [data-form="tall"] .wk-tsum > * { left: auto; right: 0; display: grid; align-content: center; }
[data-form="tall"] .wk-tray { left: 0; bottom: ${T.foot}px; padding: 10px ${T.gut}px 8px; gap: 12px; } [data-form="tall"] .wk-planned { inset: 0 0 0 ${T.gut - 6}px; }
:root[data-input="touch"] .wk-hold { display: none; }
`;
