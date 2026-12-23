// How what she holds after a fight is written and drawn in the new look (`hold.tsx`).

const T = (ink: string, share: number): string => `color-mix(in srgb, var(--game-${ink}) ${share}%, transparent)`;

export const HELD_CSS = `
.hf-hold-layer { position: absolute; inset: 0; }
.hf-hold-seen { position: absolute; left: 0; top: 0; filter: drop-shadow(0 6px 7px ${T("abyss", 60)}); transition: opacity .2s; } .hf-hold-seen > * { display: block; width: 100% !important; height: 100% !important; object-fit: contain; }
.hf-hold-seen > * { scale: var(--more, 1); } .hf-hold-hand > img { position: absolute; left: 0; top: 0; transform-origin: 0 0; max-width: none; } .hf-hold-hand[data-off] { filter: brightness(calc(1 - .4 * var(--dims, 1))) saturate(calc(1 - .3 * var(--dims, 1))); } .hf-hold-hand[data-quiet] { filter: brightness(calc(1 - .2 * var(--dims, 1))) saturate(calc(1 - .15 * var(--dims, 1))); } .hf-hold-hand { transition: filter .2s; }
.hf-hold { position: absolute; inset: calc(-1 * var(--bar)) 0 0 0; }
.hf-hold .hf-wreck { display: contents; }
.hf-hold .hf-thing-at { position: absolute; touch-action: none; }
.hf-hold .hf-choice { display: block; }
.hf .hf-hold .hf-part { display: block; position: relative; width: 100%; height: 100%; padding: 0; text-align: center; color: var(--on); background: none; box-shadow: none; cursor: grab; }
.hf .hf-hold .hf-part:focus-visible { outline: none; } /* what is pressed is in her hand, and its words stay where they are */ .hf .hf-hold :is(.hf-part, .hf-one):is(:active, [data-down]) { translate: none; scale: none; transform: none; filter: none; } .hf-part:focus-visible .hf-hold-told > b { text-decoration: underline; text-underline-offset: 4px; }
.hf-hold[data-lifted], .hf-hold[data-lifted] * { cursor: grabbing !important; } /* It goes along under the pointer, which is for the place then. */ .hf-hold[data-lifted]:not([data-pulled]) .hf-thing-at[data-up] { pointer-events: none; }
.hf-hold-find { position: absolute; display: block; opacity: 0; } /* On a phone the page of cards shows no wreck (css.ts); here it is one of the things to take. */ .hf[data-form="phone"] .hf-hold .hf-held { display: block; } .hf-hold-find > img { display: block; width: 100%; height: 100%; object-fit: contain; }
.hf-hold-told { position: absolute; left: 0; right: 0; top: 0; display: flex; flex-direction: column; align-items: center; gap: 3px; line-height: 1.26; text-align: center; text-shadow: 0 0 3px ${T("abyss", 95)}, 0 1px 7px ${T("abyss", 95)}, 0 0 18px ${T("abyss", 80)}; transition: opacity .2s; }
.hf-hold-told::before { content: ""; position: absolute; z-index: -1; inset: -26px -34px -30px; border-radius: 50%; background: radial-gradient(closest-side, ${T("abyss", 58)}, ${T("abyss", 40)} 55%, transparent); }
.hf-hold-told > b { font: 700 1.36em/1.08 var(--font-display); }
.hf-hold-told > span { font-family: var(--font-body); font-weight: 400; }
.hf-hold-grip { position: absolute; z-index: 1; } .hf-hold-grip .hf-grip-of { position: static; color: #f6f1e8; } .hf-hold-grip b { text-shadow: 0 0 .1em #0a0e10, 0 0 .2em #0a0e10, 0 0 .34em #0a0e10; } .hf-hold-grip .hf-grip-of > span { filter: drop-shadow(0 0 2px #0a0e10); } .hf-hold-grip [data-changed="true"] { color: #a9e3d3; } .hf-hold[data-lifted] .hf-hold-grip { opacity: 0; }
/* What is up in her hand and pulled is lit, as on a wreck field (found-css.ts). */
.hf-hold-seen[data-lit] { filter: drop-shadow(0 0 2px var(--game-lamp)) drop-shadow(0 0 16px rgb(255 214 140 / .75)); }
.hf-hold-told > i { font: italic 400 1em/1.1 var(--font-display); }
.hf-part:hover .hf-hold-told, .hf-part:focus-visible .hf-hold-told { color: var(--game-white); }
/* What is not pulled can still be read (asked for so, 2026-12-23). */
.hf-thing-at[data-off] .hf-hold-told { opacity: .6; }
/* The three places on her (asked for so, 2026-12-23): what is pressed is the place itself, and nothing is drawn round it. */
.hf-goes { position: absolute; left: 0; top: 0; width: 0; height: 0; pointer-events: none; opacity: 0; transition: opacity .18s; }
.hf-goes[data-shows] { opacity: 1; }
.hf-goes > b { position: absolute; left: 0; top: calc(var(--h) * .13); translate: -50% 0; display: flex; align-items: center; gap: 7px; padding: 4px 14px 6px; border-radius: 12px; background: ${T("abyss", 66)}; font: 700 21px/1.15 var(--font-body); text-shadow: 0 1px 6px ${T("abyss", 95)}; white-space: nowrap; transition: background .14s, color .14s, top .18s; }
/* What is up hangs before the place, and the words stand under it. */
.hf-goes[data-lifted] > b { top: calc(var(--h) * .43); } .hf-goes[data-of="ribs"] > b { flex-direction: column; gap: 1px; font-family: var(--font-display); } .hf-goes > b > small { font: 700 17px/1.15 var(--font-body); }
.hf-goes[data-hot] > b { background: ${T("abyss", 90)}; color: var(--game-white); } .hf-goes[data-none] > b { font-size: 17px; opacity: .8; } .hf-goes u { text-decoration: none; color: #a9e3d3; }
.hf .hf-goes .hf-put { position: absolute; left: calc(var(--w) / -2); top: calc(var(--h) / -2); width: var(--w); height: var(--h); min-width: 0; min-height: 0; padding: 0; background: none; border: 0; box-shadow: none; outline: none; visibility: hidden; cursor: pointer; } .hf .hf-goes .hf-put[data-on] { visibility: visible; pointer-events: auto; } .hf-hold[data-pulled] .hf-put { pointer-events: none !important; }
.hf .hf-waits { position: absolute; padding: 0; min-height: 44px; min-width: 44px; background: none; box-shadow: none; color: var(--on); display: flex; flex-direction: column; justify-content: center; align-items: flex-start; gap: 3px; padding-left: calc(var(--wide) + 20px); font: 700 17px/1.1 var(--font-display); text-shadow: 0 0 3px ${T("abyss", 95)}, 0 1px 7px ${T("abyss", 95)}; white-space: nowrap; cursor: pointer; transition: opacity .2s; } .hf-waits:hover b { color: var(--game-white); text-decoration: underline; } .hf-waits[data-off] { opacity: .6; } .hf .hf-waits[data-end="stern"] { align-items: flex-end; padding: 0 calc(var(--wide) + 20px) 0 0; }
.hf-worth { display: inline-flex; align-items: center; gap: 5px; font: 700 17px/1.15 var(--font-body); font-style: normal; } .hf-worth > i { font: 400 1em/1 var(--font-body); opacity: .85; margin: 0 2px; } .hf[data-form="phone"] .hf-worth { font-size: 12px; gap: 3px; }
.hf-pull { position: absolute; left: 0; right: 0; bottom: 26px; text-align: center; pointer-events: none; font-size: 18px; text-shadow: 0 1px 8px ${T("abyss", 95)}; } .hf:has(.hf-further) .hf-pull { visibility: hidden; } .hf-pull { transition: opacity .16s; } .hf-hold[data-lifted] .hf-pull { opacity: 0; }
/* Whoever would come aboard (aboard.tsx): their picture ends in the dark behind her palm. */
.hf-hold-hand[data-palm] .hf-hold-seen > * { mask-image: radial-gradient(76% 62% at 46% 38%, #000 88%, transparent); object-position: 50% 100%; } .hf-hold-hand[data-palm] .hf-hold-seen[data-lit] { filter: drop-shadow(0 6px 7px ${T("abyss", 60)}); }
.hf .hf-one { position: absolute; inset: 0; padding: 0; min-height: 0; color: var(--on); background: none; box-shadow: none; text-align: left; pointer-events: none; cursor: grab; touch-action: none; } .hf-one > * { pointer-events: auto; } .hf-one:focus-visible { outline: none; } .hf-one[data-up] > .hf-hold-find { pointer-events: none; }
.hf-one-says { position: absolute; display: grid; gap: 4px; font: 400 21px/1.36 var(--font-body); text-shadow: 0 1px 7px ${T("abyss", 95)}; transition: opacity .2s; } .hf-one[data-off] .hf-one-says { opacity: .6; }
.hf-one-says > b { font: 700 46px/1.06 var(--font-display); } .hf-one:focus-visible .hf-one-says > b { text-decoration: underline; text-underline-offset: 5px; } .hf-one-says > small { font-size: 1em; opacity: .82; margin-bottom: .7em; }
.hf-one-says > span { display: grid; grid-template-columns: 3.4em 1fr; } .hf-one-says i { font-style: normal; font-weight: 700; color: var(--good); } .hf-one-says > .hf-costs { margin-top: .35em; } .hf-one-says > .hf-costs i { color: var(--bad); }
.hf-asks:not([data-n="1"]) .hf-one-says { font-size: 17px; line-height: 1.3; gap: 2px; } .hf-asks:not([data-n="1"]) .hf-one-says > b { font-size: 28px; } .hf-asks:not([data-n="1"]) .hf-one-says > small { margin-bottom: .2em; } .hf-asks:not([data-n="1"]) .hf-one-says > .hf-costs { margin-top: 0; }
.hf-goes[data-of="side"] > b { font-family: var(--font-display); }
.hf-nobody { position: absolute; left: 50%; bottom: 18px; translate: -50% 0; display: grid; justify-items: center; text-align: center; transition: opacity .16s; } .hf-hold[data-lifted] .hf-nobody { pointer-events: none; } .hf .hf-nobody[data-hot] .hf-word { color: var(--game-white); text-decoration: underline; text-underline-offset: 5px; } .hf-nobody > p { margin: 0; font-size: 17px; opacity: .82; }
.hf .hf-nobody .hf-word { min-height: 44px; padding: 4px 22px; color: var(--on); background: none; box-shadow: none; font: 700 26px/1.1 var(--font-display); } .hf .hf-nobody .hf-word:is(:hover, :focus-visible) { color: var(--game-white); text-decoration: underline; text-underline-offset: 5px; }
.hf[data-form="phone"] .hf-waits { font-size: 12px; gap: 1px; padding-left: calc(var(--wide) + 9px); } .hf[data-form="phone"] .hf-waits[data-end="stern"] { padding: 0 calc(var(--wide) + 9px) 0 0; } .hf[data-form="phone"] .hf-pull { font-size: 12.5px; line-height: 1.2; bottom: 5px; left: 50%; right: auto; width: 350px; translate: -50% 0; } .hf[data-form="phone"] .hf-pull[data-aside] { left: auto; right: 8px; width: 216px; translate: none; text-align: right; }
.hf[data-form="phone"] .hf-goes > b { padding: 1px 8px 2px; font-size: 13px; gap: 4px; } .hf[data-form="phone"] .hf-goes > b > small { font-size: 12px; }
.hf[data-form="phone"] .hf-one-says { font-size: 14px; line-height: 1.25; gap: 2px; } .hf[data-form="phone"] .hf-one-says > b { font-size: 26px; } .hf[data-form="phone"] .hf-asks:not([data-n="1"]) .hf-one-says { font-size: 12px; line-height: 1.18; gap: 1px; } .hf[data-form="phone"] .hf-asks:not([data-n="1"]) .hf-one-says > b { font-size: 16px; } .hf[data-form="phone"] .hf-one-says > span { grid-template-columns: 3.1em 1fr; } .hf[data-form="phone"] .hf-asks:not([data-n="1"]) .hf-one-says > span { display: block; } .hf[data-form="phone"] .hf-asks:not([data-n="1"]) .hf-one-says i { margin-right: .5em; }
.hf[data-form="phone"] .hf-nobody { bottom: 4px; } .hf[data-form="phone"] .hf-nobody > p { font-size: 12px; } .hf[data-form="phone"] .hf-nobody .hf-word { font-size: 17px; min-height: 40px; padding: 8px 18px 2px; }
.hf[data-form="phone"] .hf-hold-told { gap: 1px; line-height: 1.16; } .hf[data-form="phone"] .hf-hold-told > b { gap: 4px; }
`;
