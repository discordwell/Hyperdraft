// How the name of what is picked is the button (`client/picked.tsx`), and how all else on the page steps back for it: a third darker (asked for so, 2026-12-23).
const PLUM = 'color: var(--game-chalk); background: radial-gradient(120% 160% at 30% 0%, #c25a77, #842649 46%, #551a37); box-shadow: inset 0 1.5px 0 rgb(255 190 180 / .5), inset 0 -4px 9px rgb(60 14 40 / .75), 0 3px 12px rgb(10 3 14 / .7)';
export const LOOK_PICKED_CSS = `
.hf-named { position: relative; display: inline-block; isolation: isolate; } .hf-named[data-picked="deed"] > .hf-named-is { visibility: hidden; } .hf-named[data-picked] { z-index: 3; color: var(--game-chalk); }
.hf-press { box-sizing: border-box; pointer-events: none; font-style: normal; font-weight: 700; ${PLUM}; border-radius: 20px 17px 21px 16px / 19px 21px 16px 20px; text-shadow: none; animation: hf-picks .16s ease-out; } @keyframes hf-picks { from { opacity: 0; } }
.hf-named[data-picked="deed"] > .hf-press { position: absolute; left: 50%; top: 50%; translate: -50% calc(-50% - var(--up, 3px)); display: flex; align-items: center; gap: .4em; padding: .16em .72em .2em; line-height: 1.1; white-space: nowrap; } .hf-press > i { display: none; font-style: normal; } .hf-press[data-short] > i { display: inline; } .hf-named > .hf-press[data-short] > span { display: none; } .hf-press > svg { flex: none; }
/* A name that is itself what is done stands where it stood, and only its ground comes. */
.hf-named[data-picked="name"] > .hf-press { position: absolute; z-index: -1; inset: -.24em -2.1em -.16em -.66em; } .hf-named[data-picked="name"] > .hf-press > svg { position: absolute; right: .62em; top: 50%; translate: 0 -50%; } .hf-named[data-picked="name"] > .hf-press[data-short] { right: -.5em; } .hf-named[data-picked="name"] > .hf-press[data-short] > svg { display: none; }
.hf[data-form="phone"] .hf-named[data-picked="deed"] > .hf-press { --up: 1px; padding: .06em .7em .1em; } .hf[data-form="phone"] .hf-named[data-picked="name"] > .hf-press { top: -.06em; bottom: -.14em; }
/* Over the name stand the hands that it takes. */ .hf .lk-answer { --up: 0px; }
/* Where words begin at the left, so does it. */
:where(.lk-answer, .hf[data-form="phone"] .lk-offer) .hf-named[data-picked="deed"] > .hf-press { left: -.5em; translate: 0 calc(-50% - var(--up, 3px)); } .lk-find .lk-answer .hf-named[data-picked="deed"] > .hf-press { left: 50%; translate: -50% calc(-50% - var(--up, 3px)); }
.hf .hf-foot button, .hf .lk-place, .hf .lk-spine, .hf .lk-answer { transition: filter .2s, opacity .2s; }
.hf:has(.hf-named[data-picked]) .hf-foot button, .lk-dock:has(.hf-named[data-picked]) :is(.lk-place:not(:has(.hf-named[data-picked])), .lk-spine) { filter: brightness(.67); } .lk-place:has(.hf-named[data-picked]) { z-index: 3; }
:is(.lk-field, .lk-call):has(.hf-named[data-picked]) .lk-answer:not(:has(.hf-named[data-picked])), .lk-rise:has(.hf-named[data-picked]) [data-deed]:not(:has(.hf-named[data-picked])) { opacity: .67; }
/* What a part can grow further into lies over her where she stands low: on a soft dark of its own, or her strip and her containers are read with it. */
.hf .hf-further::before { content: ""; position: absolute; z-index: -1; inset: 2px 4px -2px 34px; border-radius: 40px; background: rgb(13 3 16 / .84); filter: blur(12px); }
/* Where there are two of them each is a button of its own. */ .hf .hf-outs .hf-press { ${PLUM}; border-radius: 20px 17px 21px 16px / 19px 21px 16px 20px; }
/* What a press has done, over the very place that was pressed, on whatever page has come under it meanwhile (client/move/did.ts): it is there with the press, and does not fade in; as wide as what was pressed, or the next name looks out beside it. */
.hf-did { position: fixed; z-index: 60; translate: -50% -50%; padding: .16em .9em .2em; text-align: center; white-space: nowrap; animation: none; }
@media (prefers-reduced-motion: reduce) { .hf-press { animation: none; } }
`;
