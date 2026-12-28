// The last page (ending.tsx).

const phone = '.hf[data-form="phone"]';
export const ENDING_CSS = `
/* Where the run has ended the sky lies still: her road is drawn along the edge of the planet in it. */
.hf-water:is([data-place="arrived"], [data-place="dark"]) .hf-sky { inset: 0; animation: none; }
[data-place="arrived"] :is(.hf-light, .hf-shade) { background: linear-gradient(180deg, rgb(6 11 15 / .34), rgb(6 11 15 / .1) 50%, rgb(5 9 12 / .66) 70%, rgb(5 9 12 / .9)); }
[data-place="dark"] :is(.hf-light, .hf-shade) { background: linear-gradient(180deg, rgb(4 7 12 / .72), rgb(4 7 12 / .6) 50%, rgb(4 7 12 / .9) 74%); } [data-place="dark"] .hf-sky { filter: grayscale(.7); }
[data-place="end"] :is(.hf-light, .hf-shade) { background: linear-gradient(180deg, rgb(6 10 13 / .62), rgb(6 10 13 / .5) 45%, rgb(5 8 11 / .92) 78%); }
.hf-city { position: absolute; z-index: 1; animation: hf-in-water calc(1.2s * var(--pace, 1)) backwards; } .hf-city > canvas { position: absolute; opacity: 0; transition: opacity calc(.7s * var(--pace, 1)) cubic-bezier(.2, .9, .3, 1); } .hf-city > canvas[data-lit="true"] { opacity: 1; }

.hf-bar[data-last="true"] { justify-content: flex-end; background: none; }
.hf-end { position: absolute; inset: calc(-1 * var(--bar)) 0 0; pointer-events: none; text-shadow: 0 1px 10px #060b0ecc; } .hf-end > * { position: absolute; pointer-events: auto; }
.hf-end > h1 { left: 5%; top: 7.4%; margin: 0; font-size: 72px; line-height: 1; } .hf-end > h1 small { display: block; font-family: var(--font-body); font-size: 20px; font-weight: 400; line-height: 1.3; opacity: .88; } .hf-end > h1 small:first-of-type { margin-top: 14px; }
.hf-end > .hf-sums { list-style: none; margin: 0; padding: 0; left: 5%; top: 19%; display: flex; gap: 38px; } .hf-end[data-won="false"] > .hf-sums { top: 27%; } .hf-sums li { display: flex; align-items: baseline; gap: 9px; } .hf-sums li > b { font-family: var(--font-display); font-size: 42px; line-height: 1; } .hf-sums li > span { font-size: 17px; }
.hf-landed { left: 5%; } .hf-landed > img { max-width: none; }

.hf-before { margin: 0; left: 1.6%; width: 14.6%; text-align: center; } .hf-before > img { display: block; width: 100%; filter: saturate(.7) brightness(.92); } .hf-before > figcaption { margin-top: -2px; font-family: var(--font-display); font-style: italic; font-size: 17px; }
.hf-road { inset: 0; pointer-events: none !important; } .hf-road > svg { position: absolute; inset: 0; overflow: visible; } .hf-road path { fill: none; }
.hf-road .hf-gone { stroke: #dfe9df; stroke-width: 2.4; stroke-dasharray: 1; stroke-dashoffset: 1; } .hf-road .hf-left { stroke: #c4d2cb; stroke-width: 2; stroke-dasharray: 2 9; stroke-linecap: round; opacity: 0; transition: opacity .6s calc(1.4s * var(--pace, 1)); }
.hf-road[data-told="true"] .hf-gone { stroke-dashoffset: 0; transition: stroke-dashoffset calc(1.4s * var(--pace, 1)) cubic-bezier(.45, .05, .4, 1); } .hf-road[data-told="true"] .hf-left { opacity: .55; }
.hf-made { position: absolute; pointer-events: auto; opacity: 0; transform: scale(.5); --ring: 1.4px; } .hf-road[data-told="true"] .hf-made { opacity: 1; transform: none; transition: opacity calc(.2s * var(--pace, 1)) calc(1.34s * var(--pace, 1) * var(--wait)), transform calc(.34s * var(--pace, 1)) calc(1.34s * var(--pace, 1) * var(--wait)) cubic-bezier(.3, 1.6, .5, 1); }
.hf-made > span { display: grid !important; } .hf-made[data-end="true"] { border-radius: 50%; box-shadow: 0 0 0 4px #d4301f, 0 0 26px 6px #d4301f88; }
.hf-road > p { position: absolute; margin: 0; white-space: nowrap; font-size: 17px; transform: translateX(-50%); opacity: 0; } .hf-road > p[data-won="true"] { transform: translateX(-100%); } .hf-road > p > b { font-family: var(--font-display); font-size: 26px; } .hf-road[data-told="true"] > p { opacity: 1; transition: opacity calc(.4s * var(--pace, 1)) calc(1.3s * var(--pace, 1)); }

.hf-became { left: 5%; right: 5%; bottom: 98px; display: flex; align-items: center; justify-content: space-between; gap: 40px; } .hf-had { display: flex; flex-wrap: wrap; gap: 8px; } .hf-had .hf-stamp > b { display: none; }
.hf-had > span { position: relative; } .hf-had small { position: absolute; right: 3px; bottom: 3px; padding: 0 4px; border-radius: 6px; background: #10181bd9; font-size: max(var(--least, 0px), 12px); } .hf-had > span, .hf-became > .hf-still-aboard { opacity: 0; transform: translateY(8px); }
.hf-became[data-told="true"] :is(.hf-had > span, .hf-still-aboard) { opacity: 1; transform: none; transition: opacity calc(.3s * var(--pace, 1)) calc(28ms * var(--pace, 1) * var(--i, 12)), transform calc(.3s * var(--pace, 1)) calc(28ms * var(--pace, 1) * var(--i, 12)) ease-out; }
.hf-still-aboard { flex: none; display: flex; align-items: center; gap: 6px; font-size: 17px; }

${phone} .hf-end > h1 { left: 14px; top: 6px; font-size: 27px; } ${phone} .hf-end > h1 small { font-size: 12px; } ${phone} .hf-end > h1 small:first-of-type { margin-top: 3px; } ${phone} .hf-end > .hf-sums { left: 14px; top: 38px; gap: 14px; } ${phone} .hf-end[data-won="false"] > .hf-sums { top: 74px; } ${phone} .hf-sums li { gap: 5px; } ${phone} .hf-sums li > b { font-size: 19px; } ${phone} .hf-sums li > span { font-size: 12px; }
${phone} .hf-landed { left: 14px; } ${phone} .hf-before { left: 8px; width: 17%; } ${phone} .hf-before > figcaption { font-size: 11px; } ${phone} .hf-road > p { font-size: 11.5px; } ${phone} .hf-road > p > b { font-size: 15px; }
${phone} .hf-became { left: 14px; right: 14px; bottom: 48px; gap: 12px; } ${phone} .hf-had { gap: 3px 4px; } ${phone} .hf-still-aboard { font-size: 11.5px; gap: 5px; } ${phone} .hf-made[data-end="true"] { box-shadow: 0 0 0 2px #d4301f, 0 0 12px 3px #d4301f88; }
/* On the title: the last one, far off in the haze. */
.hf .hf-last { position: absolute; left: 83.5%; top: 10%; width: 10%; padding: 0; border: none; background: none; color: inherit; } .hf-last > img { animation: hf-far 90s ease-in-out infinite alternate, hf-far-in 1.8s ease-out backwards; } @keyframes hf-far-in { from { opacity: 0; } } @keyframes hf-far { from { transform: translate(-6%, 0); } to { transform: translate(8%, 5%); } } ${phone} .hf-last { top: 20%; }

@media (prefers-reduced-motion: reduce) { .hf-city, .hf-city > canvas, .hf-end *, .hf-road[data-told] * { transition: none !important; } }
`;
