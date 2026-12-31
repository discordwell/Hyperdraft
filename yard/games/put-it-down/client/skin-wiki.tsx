// Put It Down in the wiki every game has (packages/shell/src/wiki/frame/): black piano lacquer, the shelf at its left a
// keyboard stood on its side, gold for what is lit and for a page's name, as on the maker's board (front.tsx). A person's
// page shows how far the piano hangs when he slides. It comes with the wiki and not before it (index.tsx).

import type { WikiFrame } from "../../../packages/shell/src/game.ts";
import { KINDS } from "../fight/foes.ts";
import { slidesOf } from "../wiki/pages.ts";
import { HUE, INK, MAKER } from "./skin.tsx";

/** What a key of ivory is made of, its front edge in the shade (key.tsx). */
const IVORY = `linear-gradient(90deg, ${INK.bone} 0, ${INK.ivory} 14%, ${INK.ivory} 88%, ${INK.bone} 100%)`;
const CSS = `
.wk {
  --w-leaf: ${INK.lacquer}; --w-deep: ${INK.hole}; --w-raise: ${INK.earth}; --w-line: ${INK.stone}; --w-ink: ${INK.ivory}; --w-ink-2: ${INK.bone};
  --w-paper: ${INK.ivory}; --w-paper-2: ${INK.bone}; --w-paper-ink: ${INK.lacquer}; --w-hot: ${INK.lamp}; --w-hot-ink: ${INK.lacquer};
  --w-bad: ${INK.lamp}; --w-badge: ${HUE[0]}; --w-badge-ink: ${INK.ivory}; --w-link: ${INK.lamp}; --w-veil: ${INK.hole}; --w-veil-o: .72;
  --w-common: ${INK.bone}; --w-starter: ${INK.bone}; --w-uncommon: ${HUE[1]}; --w-rare: ${HUE[0]}; --w-boss: ${INK.lamp}; --w-special: ${INK.plum};
  --w-head-weight: 700; --w-head-space: .02em; --w-r: 4px;
}
.wk-root :is(h1, h2) { font-family: ${MAKER}; font-weight: 900; letter-spacing: .01em; text-transform: none; color: ${INK.lamp}; }
/* What was found lies on paper, where gold can't be read. */
.wk-root :is(.wk-shown, .wk-peek) :is(h1, h2) { color: ${INK.lacquer}; }
.wk-root .wk-tabs { justify-content: stretch; gap: 2px; padding: 2px 0; }
.wk-root .wk-tab { flex: 1 1 0; margin: 0 6px 0 0; padding-bottom: 5px; border-radius: 0 7px 7px 0; background: ${IVORY}; box-shadow: inset 0 -3px 0 #b9ac93; color: ${INK.lacquer}; }
.wk-root .wk-tab b { font-size: 15px; letter-spacing: 0; }
.wk-root .wk-tab .wk-pic { filter: none; }
.wk-root .wk-tab .wk-glyph { color: ${INK.lacquer}; }
.wk-root .wk-tab-cards .wk-pic { box-shadow: 0 0 0 2px ${INK.lacquer}, 7px 5px 0 -1px ${INK.bone}, 7px 5px 0 1px ${INK.lacquer}; }
.wk-root .wk-tab.wk-on { background: ${INK.lamp}; box-shadow: inset 0 3px 6px rgb(23 22 27 / .5); }
.wk-root .wk-tab.wk-on::before { display: none; }
.wk-root .wk-tab:not(:last-child, :nth-child(3))::after { content: ""; position: absolute; z-index: 1; left: 0; bottom: -10px; width: 30%; height: 18px; border-radius: 0 4px 4px 0; background: linear-gradient(180deg, #34323c, ${INK.lacquer} 70%); }
@media (hover: hover) { .wk-root .wk-tab:hover { color: ${INK.lacquer}; } }
.wk-root .wk-act h2 small, .wk-peek h4:has(~ .wk-few) small, .wk-left p > span:has(> .wk-hp:empty), .wk-left p > span:not(:has(> .wk-hp)), .wk-root .wk-eyes > p { display: none; }
.wk-left p > span:has(> .wk-hp) { font-size: 0; }
.wk-left p > span:has(> .wk-hp)::before { content: "Wants it "; font-size: 21px; }
/* Whoever stands there stands before the wall, and his name is read over it. */
.wk-root .wk-act .wk-ground { opacity: .55; }
.wk-root .wk-foe { max-width: 124px; }
.wk-root .wk-foe b { min-height: 3.4em; font-size: 14px; line-height: 1.1; letter-spacing: 0; text-wrap: balance; }
.wk-root .wk-foe::before { bottom: calc(14px * 3.4 - 6px); }
[data-form="phone"].wk-root .wk-tab { padding-bottom: 2px; }
[data-form="phone"].wk-root .wk-tab b { font-size: 11.5px; letter-spacing: -.01em; text-transform: none; }
[data-form="phone"].wk-root .wk-tab:not(:last-child, :nth-child(3))::after { width: 14px; height: 10px; bottom: -6px; }
[data-form="phone"].wk-root .wk-tab .wk-pic { zoom: .74; }
/* On a phone the answer to a lit person has room only over him, and it opens as the finger's press begins: until the press is over it lets it through, or the press ends on the answer, which shuts it. */
@keyframes pid-opens { from, 99% { opacity: 1; pointer-events: none; } }
[data-form="phone"].wk-root .wk-peek { animation: pid-opens .3s; }
/* A step's picture is a moment of the game, and seen whole. Whoever stands in one without a picture stands before the wall of a landing. */
.wk-root .wk-steps:has(.wk-ph-scene) .wk-ph.wk-ph { min-height: 0; }
.wk-root .wk-ph:not(.wk-ph-scene) { background: linear-gradient(${INK.wall} 0 30%, ${INK.linen} 30% 32%, ${INK.band} 32% 84%, ${INK.slab} 84%); }
/* A name in a list of names is one, and never goes on in the next column. */
.wk-root .wk-allw a { break-inside: avoid; }
/* A rule's picture stands beside it and is not the page, and the landing of some floors stays in sight beside whoever is met there. */
.wk-root .wk-pictured > .wk-pic { width: 300px !important; height: 190px !important; margin-top: 8px; }
.wk-root .wk-pictured > .wk-glyph svg { width: 120px; height: 120px; color: ${INK.lamp}; }
[data-form="phone"].wk-root .wk-pictured > .wk-pic { width: 190px !important; height: 120px !important; }
[data-form="phone"].wk-root .wk-pictured > .wk-glyph svg { width: 80px; height: 80px; }
.wk-root:not([data-form="tall"]) .wk-one-event > .wk-scenic { position: sticky; top: 0; }
.wk-root .wk-way .wk-rl { margin-top: 8px; }
/* Upright the keys of the shelf stand side by side, each as wide as its name. */
[data-form="tall"].wk-root .wk-tab { flex: 1 0 auto; min-width: 60px; margin: 4px 1px 0; padding: 0 6px 5px; border-radius: 0 0 7px 7px; }
[data-form="tall"].wk-root .wk-tab b { font-size: 12.5px; text-transform: none; }
[data-form="tall"].wk-root .wk-tab::after { display: none; }
.pid-slope { display: flex; align-items: center; gap: 18px; font-size: 19px; line-height: 1.3; }
.pid-slope svg { flex: none; width: 300px; height: auto; }
[data-form="phone"].wk-root .pid-slope { gap: 12px; font-size: 15px; }
[data-form="phone"].wk-root .pid-slope svg { width: 170px; }
[data-form="tall"].wk-root .pid-slope { gap: 12px; font-size: 16px; }
[data-form="tall"].wk-root .pid-slope svg { width: 200px; }
[data-form="phone"].wk-root .wk-left p > span:has(> .wk-hp)::before { font-size: 15px; }
`;

/** How the piano hangs when he slides: his end so many rungs lower than the other, each of them lit. */
const RUNG = 11, TOP = 16, RUNGS = 6, LEFT = 22, RIGHT = 298;
/** `aims` holds the one it is about (../wiki/book.ts). */
function Eyes({ aims }: { readonly aims: readonly string[] }) {
  const k = KINDS[aims[0] ?? ""];
  if (k === undefined || k.way === "lift") return null;
  const low = TOP + k.grip * RUNG, at = 0.42, x = LEFT + (RIGHT - LEFT) * at, y = low + (TOP - low) * at, turn = (Math.atan2(TOP - low, RIGHT - LEFT) * 180) / Math.PI;
  return (
    <div className="pid-slope">
      <svg viewBox={`0 0 320 ${TOP + RUNGS * RUNG + 8}`} aria-hidden="true">
        {[LEFT, RIGHT].map((post, e) => (
          <g key={post} stroke={HUE[e]} strokeWidth="4" strokeLinecap="round">
            <path d={`M${post - 9} ${TOP - 6}V${TOP + RUNGS * RUNG + 4}M${post + 9} ${TOP - 6}V${TOP + RUNGS * RUNG + 4}`} />
            {Array.from({ length: RUNGS }, (_, i) => ((lit) => <path key={i} d={`M${post - 9} ${TOP + (i + 1) * RUNG}h18`} stroke={lit ? INK.lamp : INK.stone} strokeWidth={lit ? 5 : 3} data-lit={lit ? "" : undefined} />)(e === 0 && i < k.grip))}
          </g>
        ))}
        <path d={`M${LEFT} ${low}L${RIGHT} ${TOP}`} stroke={INK.ivory} strokeWidth="12" strokeLinecap="round" />
        <path d={`M${LEFT} ${low}L${RIGHT} ${TOP}`} stroke={INK.lacquer} strokeWidth="7" strokeLinecap="round" />
        <g transform={`translate(${x} ${y}) rotate(${turn})`} fill={INK.ivory}>
          <circle cx="0" cy="-32" r="6" />
          <path d="M-7 -7v-12q0 -5 7 -5t7 5v12Z" />
          <path d="M-20 -14h-26m9 -8l-10 8l10 8" fill="none" stroke={INK.lamp} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </svg>
      <span>{slidesOf(k)}</span>
    </div>
  );
}

export const DRESS: WikiFrame = { css: CSS, Eyes };
