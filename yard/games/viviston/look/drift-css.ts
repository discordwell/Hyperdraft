// How the drift looks, and all the pages where her own hands stand for what can be done (asked for so, 2026-12-23).
export const LOOK_DRIFT_CSS = `
.hf:has(.lk-rise) { --good: #a9e3d3; --bad: #ff9c8a; } .hf:has(.lk-rise) .hf-tendon { display: none; } .hf[data-form="phone"]:has(.lk-rise) .hf-foot { left: auto; right: 14px; bottom: 12px; }
/* Dust, wider than the page, goes by slower than one sees; what is before her goes the other way. The stop as it is painted for the chart is small and clear of words. */
.lk-cloud { position: absolute; right: 1.2%; top: 11%; width: 15%; height: auto; opacity: .62; pointer-events: none; }
.lk-dust { position: absolute; left: -8%; top: 0; width: 116%; height: 100%; object-fit: cover; pointer-events: none; animation: lk-by 80s ease-in-out infinite alternate; } .lk-dust[data-front] { top: auto; bottom: 0; height: auto; object-fit: initial; animation-direction: alternate-reverse; animation-duration: 56s; } @keyframes lk-by { from { transform: translateX(3.4%); } to { transform: translateX(-3.4%); } } @media (prefers-reduced-motion: reduce) { .lk-dust { animation: none; } }
.lk-laid { position: absolute; left: 0; top: 0; transform-origin: 0 0; max-width: none; opacity: 0; }
.hf .lk-rise .hf-part { cursor: grab; } .lk-rise [data-is="pulled"] .hf-part { cursor: grabbing; } .hf .lk-rise .hf-part:disabled { cursor: default; } .hf .lk-rise .hf-part:active { scale: none; translate: none; transform: none; }
.lk-rise .hf-hold-told { top: auto; text-wrap: balance; } .lk-rise .hf-hold-told small { display: block; font-size: 1em; line-height: 1.2; } .lk-rise .lk-why { color: var(--bad); } .lk-rise [data-is] .hf-hold-told { color: var(--game-white); }
.lk-good { display: inline-flex; align-items: center; gap: 5px; color: var(--good); font-weight: 700; }
/* The days are lights of the city, as on the bar. */
.hf .lk-days { display: flex; align-items: center; gap: .32em; line-height: 1.2; white-space: nowrap; } .lk-days > i { width: .66em; height: .66em; background: #fbe9c8; box-shadow: 0 0 .5em .1em rgba(255, 214, 150, .55); transition: background .3s, box-shadow .3s; } .hf .lk-days > b { margin-left: .2em; font: 700 1em/1.2 var(--font-body); }
/* They go dark when it is done; while it is only lifted they flicker. */
[data-is="done"] .lk-days > i { background: #2c3a3c; box-shadow: none; } [data-is="lifted"] .lk-days > i { animation: lk-flickers .7s ease-in-out infinite alternate; } @keyframes lk-flickers { to { opacity: .35; } }
.lk-grip { position: absolute; } .lk-grip .hf-grip-of { position: static; color: #f6f1e8; } .lk-grip b { text-shadow: 0 0 .1em #0d0310, 0 0 .2em #0d0310, 0 0 .34em #0d0310; } .lk-grip .hf-grip-of > span { filter: drop-shadow(0 0 2px #0d0310); }
/* It stands under the rack that will be used, on her. */
.lk-rack { position: absolute; left: 0; top: 0; margin: 0; width: 0; height: 0; pointer-events: none; opacity: 0; transition: opacity .18s; color: #ffe2b0; text-shadow: 0 0 3px #0d0310, 0 1px 7px #0d0310, 0 0 14px #0d0310; } .lk-rack[data-on="true"] { opacity: 1; } .lk-rack > span { position: absolute; top: 2.2em; translate: -50% 0; white-space: nowrap; }
/* What a hand can become stands behind it. */
.hf-hold-hand > img[data-ghost] { opacity: .3; }
.lk-rise [data-can="false"] .hf-hold-told { opacity: .7; }
`;
