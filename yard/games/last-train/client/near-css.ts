// How the things on the flatcar close by (near.tsx) answer a pointer, and how whoever stands beside them breathes: rules of
// the skin's own sheet, in a file with no picture in it, as the skin is read before there are any.

/** With the motion off nothing slides to where a pointer sends it: it is there (way.tsx puts this on every page with the way on). */
export const STILL_CSS = `[data-brought], [data-ware] > [data-forward], .lever .notch, .lever .latch { transition: none !important; }`;

export const NEAR_CSS = `
@keyframes lt-breathes { from { transform: none; } to { transform: scale(.997, 1.012); } }
[data-breathes] { transform-origin: 50% 100%; animation: lt-breathes 1.9s ease-in-out infinite alternate; }
[data-breathes="0.6"] { animation-delay: -.6s; }
[data-breathes="1.3"] { animation-delay: -1.3s; }
/* What can be taken comes forward under the pointer, edged in lemon; the control under it stays where it is. */
[data-ware] > [data-forward] { display: block; transition: translate 110ms cubic-bezier(.2, .9, .3, 1); }
[data-ware][aria-pressed="true"] > [data-forward] { translate: 0 var(--rises, -20px); }
@media (hover: hover) { [data-ware]:hover:not(:disabled) > [data-forward] { translate: 0 var(--rises, -20px); } }
[data-ware]:focus-visible > [data-forward] { translate: 0 var(--rises, -20px); }
[data-ware]:is([aria-pressed="true"], :focus-visible) [data-ticket] [data-glow] { opacity: 1; }
@media (hover: hover) { [data-ware]:hover:not(:disabled) [data-ticket] [data-glow] { opacity: 1; } }
[data-ware]:is(:hover, :focus-visible, [aria-pressed="true"]) { z-index: 2; }
[data-picking] [data-ware][aria-pressed="false"]:not(:hover, :focus-visible) > [data-forward] { filter: brightness(.5); }
[data-ware]:is(:hover, :focus-visible):not(:disabled) { outline: none; box-shadow: none; }
/* Her goods roll off as they stood, though none can be pressed (theme/css.ts draws a control that takes no press faint). */
[data-goods][inert] button { opacity: 1; }
/* A price hangs on two bolts. Pressed while it can't be paid, one lets go: the tag swings down on the other, hangs, and snaps back; nothing else moves (the shell's shake of the whole thing: theme/css.ts). */
:is([data-ware], span[data-why-not]) > [data-tag]::after { content: ""; position: absolute; inset: 0; background: radial-gradient(circle at 7px 50%, var(--game-ink-steel) 0 2px, var(--game-ink-plum-deep) 2.4px 3.4px, transparent 3.8px), radial-gradient(circle at calc(100% - 7px) 50%, var(--game-ink-steel) 0 2px, var(--game-ink-plum-deep) 2.4px 3.4px, transparent 3.8px); }
[data-form="phone"] :is([data-ware], span[data-why-not]) > [data-tag]::after { background: radial-gradient(circle at 5.5px 50%, var(--game-ink-steel) 0 1.4px, var(--game-ink-plum-deep) 1.8px 2.4px, transparent 2.8px), radial-gradient(circle at calc(100% - 5.5px) 50%, var(--game-ink-steel) 0 1.4px, var(--game-ink-plum-deep) 1.8px 2.4px, transparent 2.8px); }
[data-form="phone"] :is([data-ware], span[data-why-not]) > [data-tag] { padding: 0 12px; }
@keyframes lt-tag-swings { 0% { rotate: 0deg; } 24% { rotate: 27deg; } 40% { rotate: 17deg; } 54% { rotate: 22deg; } 70% { rotate: 20deg; animation-timing-function: cubic-bezier(.6, 0, 1, .6); } 90% { rotate: -2.5deg; } 100% { rotate: 0deg; } }
[data-refused]:has([data-tag="not"]) { animation: none; }
[data-refused] [data-tag="not"] { transform-origin: 7px 50%; animation: lt-tag-swings 320ms ease-out; }
/* What stands on his car while its offer is open (offer.tsx): lemon round the corners of each thing, the whole of the one pointed at. While the way on is pointed at, all he brought stands dim and a little farther back. */
[data-corners] { transition: opacity 100ms ease-out; }
[data-ware=""]:is(:focus-visible) [data-corners], [data-dropped] [data-corners] { opacity: 0; }
@media (hover: hover) { [data-ware=""]:hover:not(:disabled) [data-corners] { opacity: 0; } }
[data-forward]:has([data-took]) [data-corners] { opacity: 0; transition: none; }
/* An offered card's sign for what it works with (needs.tsx): the thing solid on paper where her deck has the other side, its outline alone where it has not. */
[data-need] { color: var(--game-ink-plum-deep); }
[data-need="draws"][data-lit="yes"] [data-glyph] path { fill: currentColor; }
[data-need][data-lit="no"] { color: var(--game-ink-bone); }
[data-need][data-lit="no"] [data-glyph] path { fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linejoin: round; }
[data-brought] { transition: translate 160ms ease-out, filter 160ms ease-out; }
[data-brought][data-dropped] { translate: var(--back) 0; filter: brightness(.55) saturate(.75); }
/* The station: the tower and the shed come forward from their feet, their words lit under them on the platform's side. */
[data-ware="way"] > [data-forward] { transform-origin: 50% 100%; transition: scale 110ms cubic-bezier(.2, .9, .3, 1); translate: none !important; }
[data-ware="way"]:is(:focus-visible, :active) > [data-forward] { scale: 1.05; }
@media (hover: hover) { [data-ware="way"]:hover:not(:disabled) > [data-forward] { scale: 1.05; } }
[data-way-plate] { box-sizing: border-box; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: .08em; padding: 0 8px; border: 3px solid var(--game-ink-plum-deep); border-radius: 7px; line-height: 1.1; text-align: center; white-space: nowrap; background: var(--game-ink-lemon); color: var(--game-ink-plum); }
[data-way-plate="not"] { background: var(--game-ink-plum); color: var(--game-ink-bone); }
[data-ware="way"]:focus-visible > [data-way-plate] { outline: 3px solid var(--game-ink-white); outline-offset: 2px; }
/* What has no use there lies a step quieter than the two that have. */
[data-aside] { filter: brightness(.88) saturate(.86); }
[data-reader="lit"] [data-lamp] { fill: var(--game-paint-jade); }
/* Her card: put up to the reader as it is lit, and there as the platform rolls off (going.ts goes on from where it is). */
[data-taps] { opacity: 0; }
[data-reader="lit"] ~ [data-taps] { opacity: 1; animation: lt-taps 90ms ease-out both; }
@keyframes lt-taps { from { translate: 30% 130%; rotate: 14deg } to { translate: 0 0; rotate: -6deg } }
`;
