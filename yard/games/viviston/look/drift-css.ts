// How the drift looks, and all the pages where her own hands stand for what can be done (asked for so, 2026-12-23).
export const LOOK_DRIFT_CSS = `
.hf:has(.lk-rise) { --good: #a9e3d3; --bad: #ff9c8a; } .hf:has(.lk-rise) .hf-tendon { display: none; } .hf.hf:has(.lk-rise) .hf-foot { left: auto; right: 34px; } .hf[data-form="phone"]:has(.lk-rise) .hf-foot { left: auto; right: 14px; bottom: 12px; }
/* Dust, wider than the page: what is behind her has its moon at the right, clear of words; what is before her lies over her belly, dark enough for the words at the foot. Both go by slower than one sees, one against the other (asked for so, 2026-12-23). */
.lk-dust { position: absolute; left: -33.4vw; top: calc(38vh - 11.8vw); width: 150vw; height: auto; max-width: none; opacity: .5; pointer-events: none; animation: lk-by 90s ease-in-out infinite alternate; } .lk-dust[data-front] { left: -15vw; top: 82vh; width: 130vw; opacity: .92; filter: brightness(.45) saturate(1.7); animation: lk-back 70s ease-in-out infinite alternate; }
@keyframes lk-by { from { transform: translateX(1.4%); } to { transform: translateX(-1.4%); } } @keyframes lk-back { from { transform: translateX(-5%); } to { transform: translateX(5%); } } @media (prefers-reduced-motion: reduce) { .lk-dust { animation: none !important; } }
.lk-laid { position: absolute; left: 0; top: 0; transform-origin: 0 0; max-width: none; opacity: 0; }
.hf .lk-rise .hf-part { cursor: grab; } .lk-rise [data-is="pulled"] .hf-part { cursor: grabbing; } .hf .lk-rise .hf-part:disabled { cursor: default; } .hf .lk-rise .hf-part:active { scale: none; translate: none; transform: none; }
.lk-rise .hf-hold-told { top: auto; text-wrap: balance; } .lk-rise .hf-hold-told small { display: block; font-size: 1em; line-height: 1.2; } .lk-rise .lk-why { color: var(--bad); } .lk-rise [data-is] .hf-hold-told { color: var(--game-white); }
.lk-good { display: inline-flex; align-items: center; gap: 5px; color: var(--good); font-weight: 700; }
/* The days are lights of the city, as on the bar. */
.hf .lk-days { display: flex; align-items: center; gap: .32em; line-height: 1.2; white-space: nowrap; } .lk-days > i { width: .66em; height: .66em; background: #fbe9c8; box-shadow: 0 0 .5em .1em rgba(255, 214, 150, .55); transition: background .3s, box-shadow .3s; } .hf .lk-days > b { margin-left: .2em; font: 700 1em/1.2 var(--font-body); }
/* They go dark when it is done; while it is only lifted they flicker. */
[data-is="done"] .lk-days > i { background: #2c3a3c; box-shadow: none; } [data-is="lifted"] .lk-days > i { animation: lk-flickers .7s ease-in-out infinite alternate; } @keyframes lk-flickers { to { opacity: .35; } }
.lk-grip { position: absolute; } .lk-grip[data-by] { position: static; display: inline-block; margin-right: .4em; vertical-align: -.06em; } .lk-grip .hf-grip-of { position: static; color: #f6f1e8; } .lk-grip b { text-shadow: 0 0 .1em #0d0310, 0 0 .2em #0d0310, 0 0 .34em #0d0310; } .lk-grip .hf-grip-of > span { filter: drop-shadow(0 0 2px #0d0310); }
/* It stands under the rack that will be used, on her. */
.lk-rack { position: absolute; left: 0; top: 0; margin: 0; width: 0; height: 0; pointer-events: none; opacity: 0; transition: opacity .18s; color: #ffe2b0; text-shadow: 0 0 3px #0d0310, 0 1px 7px #0d0310, 0 0 14px #0d0310; } .lk-rack[data-on="true"] { opacity: 1; } .lk-rack > span { position: absolute; top: 2.2em; translate: -50% 0; white-space: nowrap; }
/* What is asked: at the foot under her where each hand has all its words, else over them all, in the one place in which the words of the one pointed at stand then. */
.lk-asks { position: absolute; left: 0; right: 0; margin: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: .15em; text-align: center; text-wrap: balance; pointer-events: none; color: var(--on); text-shadow: 0 0 3px #0d0310, 0 1px 7px #0d0310; line-height: 1.24; } .lk-asks > b, .lk-one > b { font: 700 1.36em/1.1 var(--font-display); display: block; } .lk-asks > b { font-size: 1.6em; }
.lk-asks[data-low] { left: 16%; right: 16%; bottom: 14px; flex-direction: row; align-items: baseline; gap: 1em; font-size: 18px; } .hf[data-form="phone"] .lk-asks[data-low] { font-size: 12px; bottom: 6px; }
.lk-one { margin: 0; } .lk-one > span, .lk-one > small { display: block; font-size: 1em; } .lk-one > b > i { margin-left: .5em; font: italic 400 .76em/1 var(--font-display); color: var(--good); }
/* What is new in the words of a part is marked, here as on its card; and the question makes way for the two ways of the one that is pointed at. */
.lk-asks em, .lk-rise .hf-hold-told em { font-style: normal; color: var(--good); } .lk-grip .hf-grip-of[data-changed="true"] { color: var(--good) !important; } .hf:has(.hf-further) .lk-asks[data-low] { visibility: hidden; }
.lk-named > b { font-size: 1.1em !important; white-space: nowrap; } .lk-named small, .lk-rise b > small { font: 400 .86em/1 var(--font-body); display: inline !important; opacity: .85; } .lk-shown { display: block; height: 100%; position: relative; opacity: .8; }
.hf-hold-hand > img, .hf-hold-hand > .hf-hold-seen { z-index: 1; } .hf-hold-hand[data-far] > img, .hf-hold-hand[data-far] > .hf-hold-seen { z-index: 0; } .hf-hold-hand[data-far] { filter: brightness(.82) saturate(.9); } .hf-hold-hand[data-far][data-lit] { filter: none; }
/* What goes is seen where it goes to, small and faint, before it is let go of. */
.lk-away { position: absolute; translate: -50% -50%; rotate: -24deg; opacity: .34; pointer-events: none; animation: lk-off 5s ease-in-out infinite alternate, hf-in .2s; } .lk-away > img { width: 100%; height: 100%; object-fit: contain; } @keyframes lk-off { to { rotate: -34deg; translate: -58% -46%; } } @media (prefers-reduced-motion: reduce) { .lk-away { animation: none; } }
/* The two ways of a part: ours is warm, the metal's is cold. */
.lk-becomes { position: absolute; max-width: none; pointer-events: none; transition: opacity .16s; } .lk-becomes[data-way="own"] { filter: drop-shadow(0 0 14px rgb(255 142 110 / .55)); } .lk-becomes[data-way="metal"] { filter: saturate(.35) drop-shadow(0 0 14px rgb(150 200 230 / .55)); }
.lk-way { font: italic 400 1em/1.1 var(--font-display); color: #ffb79f; } .lk-way[data-way="metal"] { color: #b4d8ea; } .lk-mid { cursor: grab; } .lk-mid:active { cursor: grabbing; }
/* Once one is taken nothing more is said of the others. */
.lk-rise [data-deed] { transition: opacity .25s; } .lk-rise:has([data-is="done"]):not(:has(.lk-days)) [data-deed]:not([data-is="done"]) { opacity: 0; }
/* What a hand can become stands behind it. */
.hf-hold-hand > img[data-ghost] { opacity: .3; }
.lk-rise [data-can="false"] .hf-hold-told { opacity: .7; }
`;
