// How the last page looks in the new look (ending.tsx).
const phone = '.hf[data-form="phone"]', DARK = '0 0 3px #0d0310, 0 0 9px #0d0310';
export const LOOK_ENDING_CSS = `
.lk-adrift { position: absolute; inset: 0; } .lk-limbs { position: absolute; inset: 0; filter: brightness(.66) saturate(.8); opacity: 0; transition: opacity calc(1.6s * var(--pace, 1)) ease-out; } .lk-limbs[data-stands] { opacity: 1; }
/* The light of the city comes on her with its lights. */
.lk-shine { position: absolute; left: 0; top: 0; transform-origin: 0 0; opacity: 0; transition: opacity calc(1.5s * var(--pace, 1)) calc(.6s * var(--pace, 1)) ease-out; } .lk-shine[data-stands] { opacity: 1; }
/* Where she has arrived nothing goes dark, and they are seen as soon as they are there. */
.lk-limbs[data-won][data-ends] { transition: opacity calc(.14s * var(--pace, 1)) ease-out !important; }
/* As she dies they lose their light with her (dims in ship/dead.ts), and are seen by the time those of the fight are not. */
.lk-limbs[data-won], .lk-limbs[data-ends]:not([data-lies]) { filter: none; } .lk-limbs[data-ends][data-goes] { transition: opacity calc(.4s * var(--pace, 1)) calc(.5s * var(--pace, 1)) ease-out, filter 1.2s cubic-bezier(.4, 0, .7, 1); } .lk-limbs[data-ends][data-goes]:not([data-lies], [data-won]) { filter: brightness(.4) saturate(.6); }
.lk-end { position: absolute; inset: calc(-1 * var(--bar)) 0 0; pointer-events: none; color: #fbefe3; text-shadow: ${DARK}; --pale: #cdb3b4; } .lk-end :is(.lk-passed, .lk-loose, .lk-guest) { pointer-events: auto; }
.lk-end > * { position: absolute; } .lk-end p { margin: 0; font-size: 18px; white-space: nowrap; } .lk-end p > b { font-family: var(--font-display); font-size: 32px; line-height: 1; margin-right: 2px; }
.lk-words { left: 3.4%; top: 6.6%; } .lk-words > h1 { margin: 0; font-size: 50px; line-height: 1; } .lk-words small { display: block; font-family: var(--font-body); font-size: 19px; font-weight: 400; line-height: 1.34; color: var(--pale); } .lk-words small:first-of-type { margin-top: 11px; }
.lk-far .hf-city { left: 0; top: 0; animation: none; } .lk-end > .lk-lights { translate: -50% 0; margin-top: 2px; }
/* The city she has come to: it is there as she comes, and its quarters light up from the heart out. */
.lk-city { position: absolute; inset: 0; } .lk-city .hf-city { z-index: auto; } .lk-city canvas[data-lit="true"] { transition-delay: 0s; animation: lk-seen calc(.7s * var(--pace, 1)) calc((.5s + .07s * var(--nth, 0)) * var(--pace, 1)) ease-out backwards; }
.lk-road { inset: 0; } .lk-road > svg { position: absolute; inset: 0; overflow: visible; } .lk-road > svg > path { fill: none; stroke-linecap: round; } .lk-road :is(.case, .body, .light) { stroke-dasharray: 1; animation: lk-draws calc(1.1s * var(--pace, 1)) calc(.35s * var(--pace, 1)) cubic-bezier(.4, .1, .4, 1) backwards; } @keyframes lk-draws { from { stroke-dashoffset: 1; } }
.lk-road .case { stroke: #5b2433; stroke-width: 6.4; } .lk-road .body { stroke: #a2505a; stroke-width: 4.6; } .lk-road .light { stroke: #cf8580; stroke-width: 1.2; translate: 0 -1.1px; } .lk-road .ahead { stroke: #8d5f6d; stroke-width: 2; stroke-dasharray: 1 9; } .lk-road > svg circle { fill: #f2907f; stroke: #fbe6d2; stroke-width: 2.4; }
.lk-passed { position: absolute; animation: lk-seen calc(.3s * var(--pace, 1)) calc((.35s + 1.05s * var(--wait)) * var(--pace, 1)) ease-out backwards; } @keyframes lk-seen { from { opacity: 0; } } .lk-passed > svg { overflow: visible; display: block; } .lk-passed { --disc: #2a1328; --rim: #cdb3b4; --red: #f2907f; --redShade: #c25a52; --slate: #dfd3dd; --slateShade: #a497ad; --melk: #d08a63; --bitaxi: #58bd8b; --court: #dcb94e; }
.lk-road { filter: brightness(.86) saturate(.85); } .lk-road > p { position: absolute; font-size: 17px; } .lk-road > p > b { font-size: 25px; } .hf:has(.lk-end) .hf-bar { background: none; }
.lk-loose { position: absolute; } .lk-loose > .hf-tile-at, .lk-loose i { position: absolute; inset: 0; } .lk-loose > b[data-hangs] { translate: -50% 0; } .lk-loose > b { position: absolute; translate: -50% -100%; font-family: var(--font-body); font-weight: 400; font-size: 17px; line-height: 1.1; white-space: nowrap; color: #f0ddd4; animation: lk-seen calc(.9s * var(--pace, 1)) calc(3s * var(--pace, 1)) ease-out backwards; }
.lk-guests { display: grid; justify-content: start; gap: 10px 8px; margin-top: 16px; } .lk-guest { display: grid; justify-items: center; align-content: start; gap: 6px; } .lk-guest > .hf-photo { border-radius: 50%; background: #1c0d20; border: none; box-shadow: none; } .lk-guest > b { font-family: var(--font-body); font-weight: 400; font-size: 16.5px; line-height: 1.12; text-align: center; text-wrap: balance; color: #f0ddd4; }
/* No frame and no line round anybody (asked for so, 2026-12-23): won, they have arrived, and it is the light in their pictures that says so. */
.lk-end[data-won="true"] .lk-guests { margin-top: 8px; } .lk-end[data-won="true"] .lk-road { filter: none; } .lk-end[data-won="true"] > .lk-cargo { translate: -100% 0; }
.hf .hf-foot .hf-undo { position: static; } .hf .lk-quiet { background: rgba(20, 6, 22, .62); color: #fbefe3; border: 1.5px solid #8d7480; box-shadow: none; } .hf .lk-quiet:is(:hover, :focus-visible) { border-color: #fbefe3; }
${phone} .lk-words { left: 14px; top: 8px; } ${phone} .lk-words > h1 { font-size: 25px; } ${phone} .lk-words small { font-size: 12.5px; } ${phone} .lk-words small:first-of-type { margin-top: 3px; } ${phone} .lk-end p { font-size: 12.5px; } ${phone} .lk-end p > b { font-size: 18px; }
${phone} .lk-road .case { stroke-width: 5; } ${phone} .lk-road .body { stroke-width: 3.6; } ${phone} .lk-road .light { stroke-width: 1; } ${phone} :is(.lk-loose, .lk-guest) > b { font-size: 12.2px; } ${phone} .lk-guests { gap: 4px 5px; margin-top: 7px; } ${phone} .lk-guest { gap: 2px; }
/* There their windows stand beside the word, so that her raised hands have the room under them. */
${phone} .lk-end[data-won="true"] > .lk-words { display: flex; gap: 22px; } ${phone} .lk-end[data-won="true"] .lk-guests { margin-top: 0; }
/* Higher than on other pages: at 844 by 390 the browser leaves out what the quiet buttons have below 381 px. */
${phone}:has(.lk-end[data-won="true"]) .hf-foot { bottom: 14px; }
/* On the title the ship of the last run lies far off in the empty dark between her and the buttons, astern of her, and not by the letters (asked for so, 2026-12-23). */
[data-look="new"] .hf .hf-last { left: 9%; top: 83.5%; width: 7%; filter: brightness(.8) saturate(.7); }
@media (prefers-reduced-motion: reduce) { .lk-end *, .lk-city *, .lk-limbs, .lk-shine { animation: none !important; transition: none !important; } }
`;
