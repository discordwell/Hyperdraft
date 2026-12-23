// How the drift looks, and all the pages where her own hands stand for what can be done (asked for so, 2026-12-23).
export const LOOK_DRIFT_CSS = `
.hf:has(.lk-rise) { --good: #a9e3d3; --bad: #ff9c8a; } .hf:has(.lk-rise) .hf-tendon { display: none; }
/* Far behind her and dark; it goes by, slower than one sees. */
.lk-cloud { position: absolute; left: 20%; top: 5%; width: 80%; height: auto; opacity: .4; pointer-events: none; animation: lk-by 90s ease-in-out infinite alternate; } @keyframes lk-by { from { transform: translateX(3%); } to { transform: translateX(-5%); } } @media (prefers-reduced-motion: reduce) { .lk-cloud { animation: none; } }
.lk-laid { position: absolute; left: 0; top: 0; transform-origin: 0 0; max-width: none; opacity: 0; } .hf .lk-rise .hf-part { cursor: grab; } .lk-rise [data-is="pulled"] .hf-part { cursor: grabbing; } .hf .lk-rise .hf-part:disabled { cursor: default; } .lk-rise .hf-hold-told small { display: block; font-size: 1em; } .lk-rise .lk-why { color: var(--bad); }
.lk-good { display: inline-flex; align-items: center; gap: 5px; color: var(--good); font-weight: 700; }
.lk-days { position: absolute; left: calc(50% + 4.6em); display: flex; align-items: center; gap: .32em; line-height: 1; text-shadow: 0 0 3px #0d0310, 0 0 9px #0d0310; white-space: nowrap; } .lk-days > i { width: .62em; height: .62em; background: #fbe9c8; box-shadow: 0 0 .5em .1em rgba(255, 214, 150, .55); } .lk-days > b { margin-left: 3px; font: inherit; font-weight: 700; }
/* What a hand can become stands behind it. */
.hf-hold-hand > img[data-ghost] { opacity: .3; }
.lk-days[data-of="heal"] { left: auto; right: calc(50% + 8.6em); } .hf[data-form="phone"] .lk-days[data-of="heal"] { right: calc(50% + 6.4em); } .hf .lk-rise .hf-part:active { scale: none; translate: none; transform: none; } .lk-rise [data-is] .hf-hold-told { color: var(--game-white); }
/* The lights it costs go dark one after the other when it is done; while it is only lifted they flicker. */
.lk-days > i { transition: background .3s, box-shadow .3s; } [data-is="done"] .lk-days > i { background: #2c3a3c; box-shadow: none; } [data-is="lifted"] .lk-days > i { animation: lk-flickers .7s ease-in-out infinite alternate; } @keyframes lk-flickers { to { opacity: .35; } }
.lk-rise [data-can="false"] :is(.hf-hold-told, .lk-days) { opacity: .7; }
`;
