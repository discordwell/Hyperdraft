// How the drift looks, and all the pages where her own hands stand for what can be done (asked for so, 2026-12-23).
export const LOOK_DRIFT_CSS = `
.hf[data-made="rise"] { --good: #a9e3d3; --bad: #ff9c8a; } .hf[data-made="rise"] .hf-tendon { display: none; } .hf.hf[data-made="rise"] .hf-foot { left: auto; right: 34px; } .hf[data-form="phone"][data-made="rise"] .hf-foot { left: auto; right: 14px; bottom: 12px; }
/* Dust, wider than the page: what is behind her has its moon at the right, clear of words; what is before her lies over her belly, dark enough for the words at the foot. Both go by slower than one sees, one against the other (asked for so, 2026-12-23). */
.lk-dust { position: absolute; left: -33.4vw; top: calc(38vh - 11.8vw); width: 150vw; height: auto; max-width: none; opacity: .5; pointer-events: none; animation: lk-by 90s ease-in-out infinite alternate; } .lk-dust[data-front] { left: -15vw; top: 82vh; width: 130vw; opacity: .92; filter: brightness(.45) saturate(1.7); animation: lk-back 70s ease-in-out infinite alternate; }
@keyframes lk-by { from { transform: translateX(1.4%); } to { transform: translateX(-1.4%); } } @keyframes lk-back { from { transform: translateX(-5%); } to { transform: translateX(5%); } } @media (prefers-reduced-motion: reduce) { .lk-dust { animation: none !important; } }
/* Whole, as it is painted, with nothing over it. */ .lk-home { position: absolute; z-index: 1; max-width: none; pointer-events: none; }
.lk-laid { position: absolute; left: 0; top: 0; transform-origin: 0 0; max-width: none; opacity: 0; }
.hf .lk-rise .hf-part { cursor: pointer; } .lk-rise [data-is="pulled"] .hf-part { cursor: grabbing; } .hf .lk-rise .hf-part:disabled { cursor: default; } .hf .lk-rise .hf-part:active { scale: none; translate: none; transform: none; }
/* The dark behind the words is the dark of the page: the old one was seen on it as a green stain. */
.lk-rise .hf-hold-told { top: auto; text-wrap: balance; text-shadow: 0 0 3px #0d0310, 0 1px 7px #0d0310, 0 0 18px rgb(13 3 16 / .8); } .lk-rise .hf-hold-told::before { background: radial-gradient(closest-side, rgb(13 3 16 / .58), rgb(13 3 16 / .4) 55%, transparent); } .lk-rise .hf-hold-told small { display: block; font-size: 1em; line-height: 1.2; } .lk-rise .lk-why { color: var(--bad); } .lk-rise [data-is] .hf-hold-told { color: var(--game-white); }
.lk-good { display: inline-flex; align-items: center; gap: 5px; color: var(--good); font-weight: 700; }
/* The days are lights of the city, as on the bar. */
.hf .lk-days { display: flex; align-items: center; gap: .32em; line-height: 1.2; white-space: nowrap; } .lk-days > i { width: .66em; height: .66em; background: #fbe9c8; box-shadow: 0 0 .5em .1em rgba(255, 214, 150, .55); transition: background .3s, box-shadow .3s; } .hf .lk-days > b { margin-left: .2em; font: 700 1em/1.2 var(--font-body); }
/* They go dark when it is done; while it is only lifted they flicker. */
[data-is="done"] .lk-days > i { background: #2c3a3c; box-shadow: none; } [data-is="lifted"] .lk-days > i { animation: lk-flickers .7s ease-in-out infinite alternate; } @keyframes lk-flickers { to { opacity: .35; } }
.lk-grip { position: absolute; } .lk-grip[data-by] { position: static; display: inline-block; margin-right: .4em; vertical-align: -.06em; } .lk-grip .hf-grip-of { position: static; color: #f6f1e8; } .lk-grip b { text-shadow: 0 0 .1em #0d0310, 0 0 .2em #0d0310, 0 0 .34em #0d0310; } .lk-grip .hf-grip-of > span { filter: drop-shadow(0 0 2px #0d0310); }
/* It stands on her strip, in two lines where that is high enough. */
.lk-rack { position: absolute; left: 0; top: 0; margin: 0; width: 0; height: 0; pointer-events: none; opacity: 0; transition: opacity .18s; color: #ffe2b0; text-shadow: 0 0 3px #0d0310, 0 1px 7px #0d0310, 0 0 14px #0d0310; } .lk-rack[data-on="true"] { opacity: 1; } .lk-rack > span { position: absolute; left: 0; top: 0; translate: 0 -50%; white-space: nowrap; line-height: 1.2; } .hf[data-form="desk"] .lk-rack > span > span { display: block; }
/* What is asked stands at the upper left as a signal's title does. */
.lk-asking { position: absolute; left: 54px; top: 6px; width: 440px; pointer-events: none; text-shadow: 0 0 3px #0d0310, 0 1px 7px #0d0310; } .lk-asking h1 { margin: 0 0 4px; font: 700 28px/1.08 var(--font-display); text-wrap: balance; } .lk-asking p { margin: 0; font-size: 18px; line-height: 1.28; text-wrap: pretty; }
.lk-asking[data-line] { display: flex; align-items: baseline; gap: 18px; width: auto; white-space: nowrap; }
.hf[data-form="phone"] .lk-asking { left: 14px; top: 2px; width: 208px; } .hf[data-form="phone"] .lk-asking h1 { font-size: 15px; margin: 0; } .hf[data-form="phone"] .lk-asking p { font-size: 11.5px; line-height: 1.18; } .hf[data-form="phone"] .lk-asking[data-line] { gap: 8px; width: auto; } .hf[data-form="phone"] .lk-asking[data-line] h1 { font-size: 14px; }
/* What is new in the words of a part is marked, here as on its card. */
.lk-rise .hf-hold-told em { font-style: normal; color: var(--good); } .lk-grip .hf-grip-of[data-changed="true"] { color: var(--good) !important; }
/* The arms that are a boss's reward: their words at one height, over all of them. */
.lk-arm-told { position: absolute; left: 0; right: 0; top: 0; text-align: center; text-wrap: balance; line-height: 1.26; color: var(--on); text-shadow: 0 0 3px #0d0310, 0 1px 7px #0d0310; transition: opacity .16s; } .lk-arm-told > b { display: block; font: 700 1.5em/1.12 var(--font-display); margin-bottom: 3px; } .lk-lifts { transition: filter .16s; } .lk-lifts[data-quiet="true"] { filter: brightness(.6) saturate(.7); }
.lk-hers .lk-close { position: absolute; right: 30px; top: 16px; z-index: 5; } .hf[data-form="phone"].lk-hers .lk-close { right: 10px; top: 6px; } .hf.lk-hers .lk-cell { cursor: default; outline: none; }
/* The two ways of a part: ours is warm, the metal's is cold. */
.hf[data-form="phone"][data-page="further"] .lk-dust[data-front] { top: 102vh; } /* she lies lower there */ .lk-way { font: italic 400 1em/1.1 var(--font-display); color: #ffb79f; } .lk-way[data-way="metal"] { color: #b4d8ea; } .lk-way[data-way="now"] { color: #d9c9cf; } .hf-hold-told > .lk-named { color: var(--good); } /* What it is now is only looked at. */ .lk-now { transition: opacity .16s; } .lk-now > .hf-hold-told { opacity: .8; }
/* Once one is taken nothing more is said of the others. */
.lk-rise [data-deed] { transition: opacity .25s; } .lk-rise:has([data-is="done"]):not(:has(.lk-days)) [data-deed]:not([data-is="done"]) { opacity: 0; }
/* What a hand can become stands behind it. */
.hf-hold-hand > img[data-ghost] { opacity: .3; }
.lk-rise [data-can="false"] .hf-hold-told { opacity: .7; }
`;
